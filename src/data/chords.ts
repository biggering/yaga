export interface ChordVoicing {
  label?: string;
  baseFret: number; // integer >= 1
  frets: [number, number, number, number, number, number]; // Low E..High e; -1=mute, 0=open, >0=absolute fret
  fingers?: [number, number, number, number, number, number]; // 0=none, 1..4
  barre?: { fret: number; fromString: number; toString: number }; // 1..6
}

export const CHORD_LIBRARY: Record<string, ChordVoicing[]> = {
  // Starter Song Chords
  Am7: [
    {
      label: 'Open Voicing',
      baseFret: 1,
      frets: [-1, 0, 2, 0, 1, 0],
      fingers: [0, 0, 2, 0, 1, 0],
    },
    {
      label: 'Barre (Fret 5)',
      baseFret: 5,
      frets: [5, 7, 5, 5, 5, 5],
      fingers: [1, 3, 1, 1, 1, 1],
      barre: { fret: 5, fromString: 1, toString: 6 },
    },
  ],
  Bm7: [
    {
      label: 'A-Shape Barre (Fret 2)',
      baseFret: 2,
      frets: [-1, 2, 4, 2, 3, 2],
      fingers: [0, 1, 3, 1, 2, 1],
      barre: { fret: 2, fromString: 2, toString: 6 },
    },
    {
      label: 'E-Shape Barre (Fret 7)',
      baseFret: 7,
      frets: [7, 9, 7, 7, 7, 7],
      fingers: [1, 3, 1, 1, 1, 1],
      barre: { fret: 7, fromString: 1, toString: 6 },
    },
  ],
  Cmaj7: [
    {
      label: 'Open Voicing',
      baseFret: 1,
      frets: [-1, 3, 2, 0, 0, 0],
      fingers: [0, 3, 2, 0, 0, 0],
    },
  ],
  Em: [
    {
      label: 'Open Voicing',
      baseFret: 1,
      frets: [0, 2, 2, 0, 0, 0],
      fingers: [0, 2, 3, 0, 0, 0],
    },
  ],
  Em7: [
    {
      label: 'Standard Open',
      baseFret: 1,
      frets: [0, 2, 2, 0, 3, 0],
      fingers: [0, 2, 3, 0, 4, 0],
    },
    {
      label: '1-Finger Easy',
      baseFret: 1,
      frets: [0, 2, 0, 0, 0, 0],
      fingers: [0, 2, 0, 0, 0, 0],
    },
  ],
  G: [
    {
      label: 'Open Voicing',
      baseFret: 1,
      frets: [3, 2, 0, 0, 0, 3],
      fingers: [2, 1, 0, 0, 0, 3],
    },
  ],
  Bm: [
    {
      label: 'Barre (Fret 2)',
      baseFret: 2,
      frets: [-1, 2, 4, 4, 3, 2],
      fingers: [0, 1, 3, 4, 2, 1],
      barre: { fret: 2, fromString: 2, toString: 6 },
    },
    {
      label: 'Mini (No Barre)',
      baseFret: 2,
      frets: [-1, -1, 4, 4, 3, 2],
      fingers: [0, 0, 3, 4, 2, 1],
    },
  ],

  // Essential Companion Chords
  A: [
    {
      label: 'Open Voicing',
      baseFret: 1,
      frets: [-1, 0, 2, 2, 2, 0],
      fingers: [0, 0, 1, 2, 3, 0],
    },
  ],
  Am: [
    {
      label: 'Open Voicing',
      baseFret: 1,
      frets: [-1, 0, 2, 2, 1, 0],
      fingers: [0, 0, 2, 3, 1, 0],
    },
  ],
  Bmadd11: [
    {
      label: 'Open High-e',
      baseFret: 2,
      frets: [-1, 2, 4, 4, 3, 0],
      fingers: [0, 1, 3, 4, 2, 0],
    },
  ],
  C: [
    {
      label: 'Open Voicing',
      baseFret: 1,
      frets: [-1, 3, 2, 0, 1, 0],
      fingers: [0, 3, 2, 0, 1, 0],
    },
  ],
  Cadd9: [
    {
      label: 'Open Voicing',
      baseFret: 1,
      frets: [-1, 3, 2, 0, 3, 3],
      fingers: [0, 2, 1, 0, 3, 4],
    },
  ],
  D: [
    {
      label: 'Open Voicing',
      baseFret: 1,
      frets: [-1, -1, 0, 2, 3, 2],
      fingers: [0, 0, 0, 1, 3, 2],
    },
  ],
  Dm: [
    {
      label: 'Open Voicing',
      baseFret: 1,
      frets: [-1, -1, 0, 2, 3, 1],
      fingers: [0, 0, 0, 2, 3, 1],
    },
  ],
  Dsus4: [
    {
      label: 'Open Voicing',
      baseFret: 1,
      frets: [-1, -1, 0, 2, 3, 3],
      fingers: [0, 0, 0, 1, 3, 4],
    },
  ],
  E: [
    {
      label: 'Open Voicing',
      baseFret: 1,
      frets: [0, 2, 2, 1, 0, 0],
      fingers: [0, 2, 3, 1, 0, 0],
    },
  ],
  F: [
    {
      label: 'Full Barre (Fret 1)',
      baseFret: 1,
      frets: [1, 3, 3, 2, 1, 1],
      fingers: [1, 3, 4, 2, 1, 1],
      barre: { fret: 1, fromString: 1, toString: 6 },
    },
    {
      label: 'Mini F (4-String)',
      baseFret: 1,
      frets: [-1, -1, 3, 2, 1, 1],
      fingers: [0, 0, 3, 2, 1, 1],
      barre: { fret: 1, fromString: 5, toString: 6 },
    },
  ],
  Fmaj7: [
    {
      label: 'Open Voicing',
      baseFret: 1,
      frets: [-1, -1, 3, 2, 1, 0],
      fingers: [0, 0, 3, 2, 1, 0],
    },
  ],
  Gmaj7: [
    {
      label: 'Open Voicing',
      baseFret: 1,
      frets: [3, 2, 0, 0, 0, 2],
      fingers: [3, 2, 0, 0, 0, 1],
    },
  ],
};

export function getChordVoicings(chordName: string): ChordVoicing[] {
  const key = chordName.trim();
  return CHORD_LIBRARY[key] ?? [];
}
