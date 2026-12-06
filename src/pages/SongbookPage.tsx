import { useEffect, useMemo, useRef, useState } from 'react';
import { SongCard } from '../components/SongCard';
import type { SongStatus } from '../lib/songParser';
import { ALL_SONGS } from '../lib/songs';

type FilterValue = 'all' | SongStatus;

export function SongbookPage() {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterValue>('all');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.title = 'yaga.xyz — Guitar Songbook';
  }, []);

  const counts = useMemo(() => {
    let working = 0;
    let ready = 0;
    let queue = 0;
    for (const song of ALL_SONGS) {
      if (song.status === 'working-on') working++;
      else if (song.status === 'can-play') ready++;
      else if (song.status === 'want-to-learn') queue++;
    }
    return { all: ALL_SONGS.length, working, ready, queue };
  }, []);

  const filteredSongs = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return ALL_SONGS.filter((song) => {
      if (statusFilter !== 'all' && song.status !== statusFilter) {
        return false;
      }
      if (!normalized) return true;
      return (
        song.title.toLowerCase().includes(normalized) ||
        song.artist.toLowerCase().includes(normalized) ||
        song.chords.some((c) => c.toLowerCase().includes(normalized))
      );
    });
  }, [query, statusFilter]);

  const filterChips: Array<{ value: FilterValue; label: string; count: number }> = [
    { value: 'all', label: 'All', count: counts.all },
    { value: 'working-on', label: 'Working On', count: counts.working },
    { value: 'can-play', label: 'Can Play', count: counts.ready },
    { value: 'want-to-learn', label: 'Want to Learn', count: counts.queue },
  ];

  return (
    <main className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      <section className="space-y-1">
        <h1 className="font-serif-notebook text-2xl sm:text-3xl font-bold text-[var(--text)]">
          Guitar Songbook
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Caden&apos;s practice notebook — chords, progressions, and favorite tutorials.
        </p>
      </section>

      <section className="space-y-3" aria-label="Filter songs">
        <div className="relative flex items-center">
          <input
            ref={searchInputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search song, artist, or chord (e.g. Am7)..."
            aria-label="Search songs by title, artist, or chord"
            className="w-full min-h-[44px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] pl-3.5 pr-12 text-base text-[var(--text)] placeholder:text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          />
          {query !== '' && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                searchInputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute right-1 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-lg font-bold text-[var(--muted)] hover:text-[var(--text)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              ×
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
          {filterChips.map((chip) => {
            const active = statusFilter === chip.value;
            return (
              <button
                key={chip.value}
                type="button"
                onClick={() => setStatusFilter(chip.value)}
                aria-pressed={active}
                className={`min-h-[44px] px-3.5 rounded-full border text-xs sm:text-sm font-semibold cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                    : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {chip.label} ({chip.count})
              </button>
            );
          })}
        </div>
      </section>

      {filteredSongs.length > 0 ? (
        <section className="space-y-3" aria-label="Song list">
          {filteredSongs.map((song) => (
            <SongCard key={song.slug} song={song} />
          ))}
        </section>
      ) : (
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center space-y-3">
          <p className="text-sm text-[var(--muted)]">
            No songs match that filter yet.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setStatusFilter('all');
            }}
            className="min-h-[44px] px-4 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-alt)] text-sm font-semibold text-[var(--text)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            Reset filters
          </button>
        </section>
      )}
    </main>
  );
}
