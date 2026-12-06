import type { ChordSegment } from '../lib/songParser';

interface ChordLineProps {
  segments: ChordSegment[];
  onSelectChord: (chord: string) => void;
}

interface AtomicPiece {
  chord?: string;
  text: string;
  isSpace: boolean;
  isEmptyChordOnly: boolean;
}

function tokenizeSegments(segments: ChordSegment[]): AtomicPiece[] {
  const pieces: AtomicPiece[] = [];

  for (const segment of segments) {
    if (segment.text === '') {
      if (segment.chord) {
        pieces.push({
          chord: segment.chord,
          text: '\u00A0',
          isSpace: false,
          isEmptyChordOnly: true,
        });
      }
      continue;
    }

    const parts = segment.text.split(/(\s+)/);
    let chordPlaced = false;

    for (const part of parts) {
      if (part === '') continue;
      const isSpace = /^\s+$/.test(part);
      const chordForPart = !chordPlaced ? segment.chord : undefined;
      if (chordForPart) {
        chordPlaced = true;
      }
      pieces.push({
        chord: chordForPart,
        text: part,
        isSpace,
        isEmptyChordOnly: false,
      });
    }
  }

  return pieces;
}

export function ChordLine({ segments, onSelectChord }: ChordLineProps) {
  const hasChords = segments.some((s) => Boolean(s.chord));
  const isBarLine = segments.some((s) => s.text.includes('|'));

  if (!hasChords) {
    const plain = segments.map((s) => s.text).join('');
    return (
      <div className="text-base leading-relaxed text-[var(--text)] whitespace-pre-wrap">
        {plain}
      </div>
    );
  }

  const pieces = tokenizeSegments(segments);

  // Group non-space non-empty-chord pieces together so mid-word chords never split a word across lines
  const groups: AtomicPiece[][] = [];
  let currentWord: AtomicPiece[] = [];

  for (const piece of pieces) {
    if (piece.isSpace || piece.isEmptyChordOnly) {
      if (currentWord.length > 0) {
        groups.push(currentWord);
        currentWord = [];
      }
      groups.push([piece]);
    } else {
      currentWord.push(piece);
    }
  }
  if (currentWord.length > 0) {
    groups.push(currentWord);
  }

  return (
    <div
      className={`flex flex-wrap items-end leading-relaxed ${
        isBarLine ? 'font-mono-chord text-sm' : 'text-base'
      }`}
    >
      {groups.map((group, groupIdx) => (
        <span key={`grp-${groupIdx}`} className="inline-flex flex-nowrap items-end">
          {group.map((piece, pieceIdx) => {
            const bottomText = piece.text === '' ? '\u00A0' : piece.text;
            const extraGap = piece.isEmptyChordOnly ? 'mr-2' : '';

            return (
              <span
                key={`pc-${groupIdx}-${pieceIdx}`}
                className={`inline-flex flex-col items-start justify-end ${extraGap}`}
              >
                {piece.chord ? (
                  <button
                    type="button"
                    onClick={() => onSelectChord(piece.chord!)}
                    className="font-mono-chord min-h-[28px] px-1.5 mb-0.5 rounded bg-[var(--accent-bg)] text-[var(--accent-text)] text-xs sm:text-sm font-bold leading-none inline-flex items-center cursor-pointer hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)]"
                  >
                    {piece.chord}
                  </button>
                ) : (
                  <span
                    className="min-h-[28px] mb-0.5 text-xs select-none"
                    aria-hidden="true"
                  >
                    {'\u00A0'}
                  </span>
                )}
                <span className="whitespace-pre text-[var(--text)]">{bottomText}</span>
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
}
