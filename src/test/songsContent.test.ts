import { describe, expect, it } from 'vitest';
import { getChordVoicings } from '../data/chords';
import { isSafeHttpsUrl } from '../lib/songParser';
import { ALL_SONGS } from '../lib/songs';

describe('Repository song files integrity', () => {
  it('loads starter songs cleanly with valid chords and safe HTTPS tutorial links', () => {
    expect(ALL_SONGS.length).toBeGreaterThanOrEqual(2);

    const slugs = ALL_SONGS.map((s) => s.slug);
    expect(slugs).toContain('chamber-of-reflection');
    expect(slugs).toContain('duvet');

    for (const song of ALL_SONGS) {
      expect(song.chords.length, `${song.slug} needs >= 1 chord`).toBeGreaterThan(0);

      for (const chord of song.chords) {
        expect(
          getChordVoicings(chord).length,
          `Missing CHORD_LIBRARY voicing for "${chord}" used in "${song.slug}"`
        ).toBeGreaterThan(0);
      }

      for (const tutorial of song.tutorials) {
        expect(
          isSafeHttpsUrl(tutorial.url),
          `Unsafe tutorial URL in "${song.slug}": ${tutorial.url}`
        ).toBe(true);
      }
    }
  });
});
