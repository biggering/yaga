import { describe, expect, it } from 'vitest';
import { CHORD_LIBRARY, getChordVoicings } from '../data/chords';

describe('CHORD_LIBRARY integrity', () => {
  it('validates every chord voicing fits a 6-string 5-fret diagram cleanly', () => {
    const entries = Object.entries(CHORD_LIBRARY);
    expect(entries.length).toBeGreaterThan(0);

    for (const [chordName, voicings] of entries) {
      expect(voicings.length, `${chordName} must have >= 1 voicing`).toBeGreaterThan(0);

      for (const v of voicings) {
        expect(v.frets.length, `${chordName} frets length`).toBe(6);
        expect(Number.isInteger(v.baseFret), `${chordName} baseFret integer`).toBe(true);
        expect(v.baseFret, `${chordName} baseFret >= 1`).toBeGreaterThanOrEqual(1);

        const fretted = v.frets.filter((f) => f > 0);
        for (const f of v.frets) {
          expect(Number.isInteger(f)).toBe(true);
          expect(f).toBeGreaterThanOrEqual(-1);
          expect(f).toBeLessThanOrEqual(24);
          if (f > 0) {
            expect(f, `${chordName} fret >= baseFret`).toBeGreaterThanOrEqual(v.baseFret);
            expect(f, `${chordName} fret <= baseFret + 4`).toBeLessThanOrEqual(v.baseFret + 4);
          }
        }

        if (v.baseFret > 1) {
          expect(fretted.some((f) => f === v.baseFret), `${chordName} baseFret used`).toBe(true);
        }

        if (v.fingers) {
          expect(v.fingers.length).toBe(6);
          v.fingers.forEach((finger, idx) => {
            expect(finger).toBeGreaterThanOrEqual(0);
            expect(finger).toBeLessThanOrEqual(4);
            if (v.frets[idx] <= 0) {
              expect(finger, `${chordName} open/muted string finger must be 0`).toBe(0);
            }
          });
        }

        if (v.barre) {
          expect(v.barre.fromString).toBeGreaterThanOrEqual(1);
          expect(v.barre.toString).toBeLessThanOrEqual(6);
          expect(v.barre.fromString).toBeLessThan(v.barre.toString);
          expect(v.barre.fret).toBeGreaterThanOrEqual(v.baseFret);
          expect(v.barre.fret).toBeLessThanOrEqual(v.baseFret + 4);
          for (let s = v.barre.fromString; s <= v.barre.toString; s++) {
            expect(
              v.frets[s - 1],
              `${chordName} barre string ${s} must be fretted >= barre.fret`
            ).toBeGreaterThanOrEqual(v.barre.fret);
          }
        }
      }
    }
  });

  it('returns voicings on exact trimmed lookup and [] for unknown chords', () => {
    expect(getChordVoicings(' Am7 ').length).toBe(2);
    expect(getChordVoicings('UnknownChord123')).toEqual([]);
  });
});
