import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChordLine } from '../components/ChordLine';
import { ChordSheetModal } from '../components/ChordSheetModal';
import { PracticeBar } from '../components/PracticeBar';
import { formatCapo, formatTuningShort, StatusBadge } from '../components/SongCard';
import { ROUTES } from '../lib/routes';
import { getSongBySlug } from '../lib/songs';
import { NotFoundPage } from './NotFoundPage';

export function SongDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const song = getSongBySlug(slug);
  const [selectedChord, setSelectedChord] = useState<string | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const handleCloseModal = useCallback(() => setSelectedChord(null), []);

  useEffect(() => {
    setSelectedChord(null);
    setNotesOpen(false);
    if (song) {
      document.title = `${song.title} — yaga.xyz`;
    }
  }, [song]);

  if (!song) {
    return <NotFoundPage />;
  }

  const hasPracticeCard = Boolean(song.strumming) || song.notes.length > 0;

  return (
    <>
      <main className="max-w-2xl mx-auto px-4 pt-5 pb-32 space-y-6">
        <div className="space-y-3">
          <Link
            to={ROUTES.songbook}
            className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded"
          >
            ← Songbook
          </Link>

          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="font-serif-notebook text-2xl sm:text-3xl font-bold text-[var(--text)] leading-tight break-words">
                {song.title}
              </h1>
              <p className="text-base text-[var(--muted)] mt-0.5">{song.artist}</p>
            </div>
            <StatusBadge status={song.status} />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="px-2.5 py-1 rounded-lg bg-[var(--surface-alt)] border border-[var(--border)] text-[var(--text)]">
              {formatCapo(song.capo)}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[var(--surface-alt)] border border-[var(--border)] text-[var(--text)]">
              {formatTuningShort(song.tuning)}
            </span>
            {song.bpm !== undefined && (
              <span className="px-2.5 py-1 rounded-lg bg-[var(--surface-alt)] border border-[var(--border)] text-[var(--text)]">
                ~{song.bpm} BPM
              </span>
            )}
          </div>
        </div>

        {/* Chords Used Strip */}
        <section className="space-y-2" aria-label="Chords used in this song">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            Chords (tap for diagram)
          </h2>
          <div className="flex flex-wrap gap-2">
            {song.chords.map((chord) => (
              <button
                key={chord}
                type="button"
                onClick={() => setSelectedChord(chord)}
                className="font-mono-chord min-h-[44px] px-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--accent-bg)] text-[var(--accent-text)] text-sm font-bold cursor-pointer hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                {chord}
              </button>
            ))}
          </div>
        </section>

        {/* Practice Notes Box */}
        {hasPracticeCard && (
          <section
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-2.5"
            aria-label="Practice notes"
          >
            {song.strumming && (
              <div className="rounded-lg bg-[var(--surface-alt)] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="font-semibold text-[var(--muted)]">Strumming</span>
                <span className="font-mono-chord font-bold text-[var(--text)]">
                  {song.strumming}
                </span>
              </div>
            )}

            {song.notes.length > 0 && (
              <div>
                <button
                  type="button"
                  onClick={() => setNotesOpen((open) => !open)}
                  aria-expanded={notesOpen}
                  aria-controls="song-practice-notes-list"
                  className="w-full min-h-[44px] flex items-center justify-between gap-2 text-sm font-semibold text-[var(--text)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-lg"
                >
                  <span>Practice Notes ({song.notes.length})</span>
                  <span aria-hidden="true" className="text-xs text-[var(--muted)]">
                    {notesOpen ? '▲ Hide' : '▼ Show'}
                  </span>
                </button>

                {notesOpen && (
                  <ul
                    id="song-practice-notes-list"
                    className="mt-2 pt-2 border-t border-[var(--border)] space-y-1.5 text-sm text-[var(--text)] list-disc pl-5"
                  >
                    {song.notes.map((note, idx) => (
                      <li key={`note-${idx}`}>{note}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        )}

        {/* Chord & Cue Sheet */}
        <section
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 space-y-3"
          aria-label="Song chart"
        >
          {song.body.map((node, idx) => {
            if (node.kind === 'blank') {
              return <div key={`node-${idx}`} className="h-2" aria-hidden="true" />;
            }
            if (node.kind === 'section') {
              return (
                <h2
                  key={`node-${idx}`}
                  className="pt-2 first:pt-0 text-xs font-bold uppercase tracking-wider text-[var(--muted)] border-b border-[var(--border)] pb-1"
                >
                  {node.title}
                </h2>
              );
            }
            if (node.kind === 'cue') {
              return (
                <p key={`node-${idx}`} className="text-sm italic text-[var(--muted)]">
                  {node.text}
                </p>
              );
            }
            return (
              <ChordLine
                key={`node-${idx}`}
                segments={node.segments}
                onSelectChord={(chord) => setSelectedChord(chord)}
              />
            );
          })}
        </section>

        {/* Favorite Tutorials */}
        {song.tutorials.length > 0 && (
          <section className="space-y-3" aria-label="Favorite tutorials">
            <h2 className="font-serif-notebook text-lg font-bold text-[var(--text)]">
              Tutorials
            </h2>
            <div className="space-y-2.5">
              {song.tutorials.map((tut, idx) => (
                <a
                  key={`tut-${idx}`}
                  href={tut.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] flex items-center justify-between gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-3.5 hover:bg-[var(--surface-alt)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[var(--text)]">
                        {tut.title}
                      </span>
                      {tut.kind === 'search' && (
                        <span className="px-2 py-0.5 rounded text-xs font-semibold bg-[var(--surface-alt)] text-[var(--muted)] border border-[var(--border)]">
                          YouTube Search
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--muted)]">{tut.channel}</p>
                    {tut.note && (
                      <p className="text-xs text-[var(--text)]/90">{tut.note}</p>
                    )}
                  </div>
                  <span className="px-3 py-2 rounded-lg bg-[var(--accent-bg)] text-[var(--accent-text)] text-xs font-bold shrink-0">
                    YouTube ↗
                  </span>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>

      <PracticeBar key={song.slug} modalOpen={selectedChord !== null} />
      <ChordSheetModal
        chordName={selectedChord}
        onClose={handleCloseModal}
      />
    </>
  );
}
