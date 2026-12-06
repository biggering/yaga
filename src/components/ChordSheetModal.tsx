import { useEffect, useRef, useState } from 'react';
import { getChordVoicings } from '../data/chords';
import { ChordDiagram } from './ChordDiagram';

interface ChordSheetModalProps {
  chordName: string | null;
  onClose: () => void;
}

export function ChordSheetModal({ chordName, onClose }: ChordSheetModalProps) {
  const [voicingIndex, setVoicingIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    setVoicingIndex(0);
  }, [chordName]);

  useEffect(() => {
    if (!chordName) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (!dialogRef.current.contains(document.activeElement)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
          return;
        }

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [chordName]);

  if (!chordName) return null;

  const voicings = getChordVoicings(chordName);
  const activeVoicing = voicings[voicingIndex] ?? voicings[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[1px] sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="chord-sheet-title"
        className="w-full sm:max-w-sm max-h-[90dvh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-5 shadow-xl space-y-4"
        style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2
              id="chord-sheet-title"
              className="font-mono-chord text-2xl font-bold text-[var(--accent)]"
            >
              {chordName}
            </h2>
            {activeVoicing?.label && (
              <p className="text-xs text-[var(--muted)] mt-0.5">{activeVoicing.label}</p>
            )}
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={`Close ${chordName} chord diagram`}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface-alt)] text-[var(--text)] text-lg font-semibold cursor-pointer hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            ×
          </button>
        </div>

        {activeVoicing ? (
          <>
            <div className="rounded-xl bg-[var(--bg)] border border-[var(--border)] py-3 px-2">
              <ChordDiagram chordName={chordName} voicing={activeVoicing} />
            </div>

            {voicings.length > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {voicings.map((v, idx) => {
                  const selected = idx === voicingIndex;
                  return (
                    <button
                      key={`${chordName}-voicing-${idx}`}
                      type="button"
                      onClick={() => setVoicingIndex(idx)}
                      aria-pressed={selected}
                      className={`min-h-[44px] px-3 rounded-lg border text-xs font-semibold cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                          : 'border-[var(--border-strong)] bg-[var(--surface-alt)] text-[var(--text)]'
                      }`}
                    >
                      {v.label ?? `Voicing ${idx + 1}`}
                    </button>
                  );
                })}
              </div>
            )}

            <p className="text-xs text-center text-[var(--muted)] font-mono-chord">
              Strings (E A D G B e):{' '}
              {activeVoicing.frets.map((f) => (f === -1 ? 'x' : String(f))).join(' ')}
            </p>
          </>
        ) : (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] p-4 text-sm text-[var(--muted)] text-center">
            Diagram not in library yet for <strong className="text-[var(--text)]">{chordName}</strong>.
          </div>
        )}
      </div>
    </div>
  );
}
