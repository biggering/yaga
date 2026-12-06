import { Link } from 'react-router-dom';
import { ROUTES } from '../lib/routes';
import type { Song, SongStatus } from '../lib/songParser';

const STATUS_META: Record<SongStatus, { label: string; bgVar: string; textVar: string }> = {
  'working-on': {
    label: 'Working On',
    bgVar: 'var(--status-working-bg)',
    textVar: 'var(--status-working-text)',
  },
  'can-play': {
    label: 'Can Play',
    bgVar: 'var(--status-ready-bg)',
    textVar: 'var(--status-ready-text)',
  },
  'want-to-learn': {
    label: 'Want to Learn',
    bgVar: 'var(--status-queue-bg)',
    textVar: 'var(--status-queue-text)',
  },
};

export function formatTuningShort(tuning: string): string {
  return tuning === 'Standard (E A D G B E)' ? 'Standard' : tuning;
}

export function formatCapo(capo: number): string {
  return capo === 0 ? 'No Capo' : `Capo ${capo}`;
}

export function StatusBadge({ status }: { status: SongStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className="px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0"
      style={{ backgroundColor: meta.bgVar, color: meta.textVar }}
    >
      {meta.label}
    </span>
  );
}

export function SongCard({ song }: { song: Song }) {
  const displayedChords = song.chords.slice(0, 6);
  const extraChordsCount = song.chords.length - displayedChords.length;

  return (
    <Link
      to={ROUTES.song(song.slug)}
      className="block rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs hover:border-[var(--border-strong)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-serif-notebook text-lg font-bold text-[var(--text)] leading-snug break-words">
            {song.title}
          </h2>
          <p className="text-sm text-[var(--muted)] mt-0.5">{song.artist}</p>
        </div>
        <StatusBadge status={song.status} />
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--muted)]">
        <span>{formatCapo(song.capo)}</span>
        <span aria-hidden="true">·</span>
        <span>{formatTuningShort(song.tuning)}</span>
        {song.bpm !== undefined && (
          <>
            <span aria-hidden="true">·</span>
            <span>~{song.bpm} BPM</span>
          </>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {displayedChords.map((chord) => (
          <span
            key={chord}
            className="font-mono-chord px-2 py-0.5 rounded-md text-xs font-bold"
            style={{
              backgroundColor: 'var(--accent-bg)',
              color: 'var(--accent-text)',
            }}
          >
            {chord}
          </span>
        ))}
        {extraChordsCount > 0 && (
          <span className="text-xs font-medium text-[var(--muted)] px-1">
            +{extraChordsCount}
          </span>
        )}
      </div>
    </Link>
  );
}
