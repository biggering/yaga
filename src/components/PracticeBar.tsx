import { useCallback, useEffect, useRef, useState } from 'react';

interface PracticeBarProps {
  modalOpen: boolean;
}

const SPEED_LEVELS = [12, 22, 34, 48, 64] as const;

type WakeLockSentinelLike = {
  released?: boolean;
  release: () => Promise<void>;
  addEventListener: (type: 'release', listener: () => void) => void;
  removeEventListener: (type: 'release', listener: () => void) => void;
};

type NavigatorWithWakeLock = Navigator & {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>;
  };
};

export function PracticeBar({ modalOpen }: PracticeBarProps) {
  const [scrolling, setScrolling] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1); // Default 2x (index 1 = 22 px/sec)
  const [awakeActive, setAwakeActive] = useState(false);
  const [awakeUnavailable, setAwakeUnavailable] = useState(
    () => typeof navigator === 'undefined' || !('wakeLock' in navigator)
  );

  const barRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const accumulatorRef = useRef(0);
  const speedRef = useRef<number>(SPEED_LEVELS[1]);
  speedRef.current = SPEED_LEVELS[speedIdx];

  const desiredAwakeRef = useRef(false);
  const mountedRef = useRef(true);
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);
  const requestIdRef = useRef(0);

  const isAtBottom = useCallback(() => {
    return (
      Math.ceil(window.scrollY + window.innerHeight) >=
      document.documentElement.scrollHeight - 2
    );
  }, []);

  // Pause auto-scroll when ChordSheetModal opens
  useEffect(() => {
    if (modalOpen && scrolling) {
      setScrolling(false);
    }
  }, [modalOpen, scrolling]);

  // Auto-scroll rAF loop
  useEffect(() => {
    if (!scrolling) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastTimeRef.current = null;
      accumulatorRef.current = 0;
      return;
    }

    const tick = (now: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      }
      const deltaMs = Math.min(now - lastTimeRef.current, 100);
      lastTimeRef.current = now;

      accumulatorRef.current += (speedRef.current * deltaMs) / 1000;
      const step = Math.floor(accumulatorRef.current);
      if (step >= 1) {
        accumulatorRef.current -= step;
        window.scrollBy({ top: step, behavior: 'auto' });
      }

      if (isAtBottom()) {
        setScrolling(false);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastTimeRef.current = null;
      accumulatorRef.current = 0;
    };
  }, [scrolling, isAtBottom]);

  // Pause auto-scroll on external user touch/wheel interaction
  useEffect(() => {
    if (!scrolling) return;

    const handleUserScrollIntent = (event: Event) => {
      const targetEl =
        event.target instanceof Element
          ? event.target
          : event.target instanceof Node
            ? event.target.parentElement
            : null;
      if (
        targetEl &&
        (barRef.current?.contains(targetEl) ||
          targetEl.closest('button, a, input, select, [role="dialog"], [data-practice-bar]'))
      ) {
        return;
      }
      setScrolling(false);
    };

    window.addEventListener('touchstart', handleUserScrollIntent, { passive: true });
    window.addEventListener('wheel', handleUserScrollIntent, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleUserScrollIntent);
      window.removeEventListener('wheel', handleUserScrollIntent);
    };
  }, [scrolling]);

  const releaseWakeLock = useCallback(async () => {
    requestIdRef.current++;
    const sentinel = sentinelRef.current;
    sentinelRef.current = null;
    if (sentinel) {
      try {
        await sentinel.release();
      } catch {
        // Ignore release errors
      }
    }
    if (mountedRef.current) {
      setAwakeActive(false);
    }
  }, []);

  const requestWakeLock = useCallback(async () => {
    if (sentinelRef.current) return;
    const nav = navigator as NavigatorWithWakeLock;
    if (!nav.wakeLock) {
      if (mountedRef.current) {
        setAwakeUnavailable(true);
        setAwakeActive(false);
      }
      desiredAwakeRef.current = false;
      return;
    }

    const requestId = ++requestIdRef.current;
    try {
      const sentinel = await nav.wakeLock.request('screen');
      if (
        requestId !== requestIdRef.current ||
        !mountedRef.current ||
        !desiredAwakeRef.current ||
        sentinelRef.current !== null
      ) {
        await sentinel.release().catch(() => {});
        return;
      }

      sentinelRef.current = sentinel;
      const handleRelease = () => {
        sentinel.removeEventListener('release', handleRelease);
        if (sentinelRef.current === sentinel) {
          sentinelRef.current = null;
        }
        if (document.visibilityState === 'visible') {
          desiredAwakeRef.current = false;
        }
        if (mountedRef.current) {
          setAwakeActive(false);
        }
      };
      sentinel.addEventListener('release', handleRelease);
      setAwakeUnavailable(false);
      setAwakeActive(true);
    } catch {
      if (requestId === requestIdRef.current) {
        desiredAwakeRef.current = false;
        if (mountedRef.current) {
          setAwakeActive(false);
          setAwakeUnavailable(true);
        }
      }
    }
  }, []);

  // Re-acquire Wake Lock when returning to foreground if user toggled Awake ON
  useEffect(() => {
    mountedRef.current = true;

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === 'visible' &&
        desiredAwakeRef.current &&
        !sentinelRef.current
      ) {
        void requestWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      mountedRef.current = false;
      desiredAwakeRef.current = false;
      requestIdRef.current++;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      const sentinel = sentinelRef.current;
      sentinelRef.current = null;
      if (sentinel) {
        void sentinel.release().catch(() => {});
      }
    };
  }, [requestWakeLock]);

  const handleToggleScroll = () => {
    if (!scrolling && isAtBottom()) {
      return;
    }
    setScrolling((prev) => !prev);
  };

  const handleToggleAwake = () => {
    if (awakeUnavailable) return;
    if (awakeActive || sentinelRef.current) {
      desiredAwakeRef.current = false;
      void releaseWakeLock();
    } else {
      desiredAwakeRef.current = true;
      void requestWakeLock();
    }
  };

  return (
    <div
      ref={barRef}
      data-practice-bar="true"
      className="fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border-strong)] bg-[var(--surface)]/95 backdrop-blur-sm shadow-lg"
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
    >
      <div className="max-w-2xl mx-auto px-3 pt-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleToggleScroll}
          aria-pressed={scrolling}
          className={`min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
            scrolling
              ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
              : 'border-[var(--border-strong)] bg-[var(--surface-alt)] text-[var(--text)]'
          }`}
        >
          <span aria-hidden="true">{scrolling ? '⏸' : '▶'}</span>
          <span>{scrolling ? 'Pause' : 'Scroll'}</span>
        </button>

        <div className="inline-flex items-center gap-1" role="group" aria-label="Auto-scroll speed">
          <button
            type="button"
            onClick={() => setSpeedIdx((i) => Math.max(0, i - 1))}
            disabled={speedIdx === 0}
            aria-label="Decrease scroll speed"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface-alt)] text-[var(--text)] text-base font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            −
          </button>
          <span
            className="font-mono-chord min-w-[2.25rem] text-center text-xs sm:text-sm font-bold text-[var(--text)]"
            aria-live="polite"
          >
            {speedIdx + 1}x
          </span>
          <button
            type="button"
            onClick={() => setSpeedIdx((i) => Math.min(SPEED_LEVELS.length - 1, i + 1))}
            disabled={speedIdx === SPEED_LEVELS.length - 1}
            aria-label="Increase scroll speed"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface-alt)] text-[var(--text)] text-base font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            +
          </button>
        </div>

        <button
          type="button"
          onClick={handleToggleAwake}
          disabled={awakeUnavailable}
          aria-pressed={awakeActive}
          className={`min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center justify-center cursor-pointer transition-colors shrink-0 disabled:opacity-55 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
            awakeActive
              ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
              : 'border-[var(--border-strong)] bg-[var(--surface-alt)] text-[var(--text)]'
          }`}
        >
          {awakeUnavailable ? 'Awake N/A' : awakeActive ? 'Awake On' : 'Awake'}
        </button>
      </div>
    </div>
  );
}
