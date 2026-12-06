import type { ChordVoicing } from '../data/chords';

interface ChordDiagramProps {
  chordName: string;
  voicing: ChordVoicing;
  className?: string;
}

const STRING_COUNT = 6;
const FRET_SPACES = 5;
const START_X = 38;
const STRING_GAP = 24;
const TOP_Y = 34;
const FRET_GAP = 26;

export function ChordDiagram({
  chordName,
  voicing,
  className = 'w-44 h-44 mx-auto select-none',
}: ChordDiagramProps) {
  const { frets, baseFret, fingers, barre } = voicing;
  const boardWidth = (STRING_COUNT - 1) * STRING_GAP;
  const boardHeight = FRET_SPACES * FRET_GAP;

  const accessibleFrets = frets
    .map((f) => (f === -1 ? 'X' : String(f)))
    .join(', ');

  return (
    <svg
      viewBox="0 0 192 184"
      className={className}
      role="img"
      aria-label={`${chordName} chord fingering: ${accessibleFrets}`}
    >
      {/* Fret position indicator when baseFret >= 2 */}
      {baseFret > 1 && (
        <text
          x={START_X - 8}
          y={TOP_Y + FRET_GAP * 0.65}
          textAnchor="end"
          fontSize="12"
          fontWeight="700"
          fill="var(--muted)"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {baseFret}fr
        </text>
      )}

      {/* Horizontal fret lines */}
      {Array.from({ length: FRET_SPACES + 1 }).map((_, fretIdx) => {
        const y = TOP_Y + fretIdx * FRET_GAP;
        const isNut = fretIdx === 0 && baseFret === 1;
        return (
          <line
            key={`fret-${fretIdx}`}
            x1={START_X}
            y1={y}
            x2={START_X + boardWidth}
            y2={y}
            stroke={isNut ? 'var(--text)' : 'var(--border-strong)'}
            strokeWidth={isNut ? 5 : 1.5}
            strokeLinecap="round"
          />
        );
      })}

      {/* Vertical string lines */}
      {Array.from({ length: STRING_COUNT }).map((_, strIdx) => {
        const x = START_X + strIdx * STRING_GAP;
        return (
          <line
            key={`string-${strIdx}`}
            x1={x}
            y1={TOP_Y}
            x2={x}
            y2={TOP_Y + boardHeight}
            stroke="var(--border-strong)"
            strokeWidth={1.5}
          />
        );
      })}

      {/* Open (O) and Muted (X) markers above top line */}
      {frets.map((fret, strIdx) => {
        const x = START_X + strIdx * STRING_GAP;
        if (fret === -1) {
          return (
            <text
              key={`marker-${strIdx}`}
              x={x}
              y={TOP_Y - 12}
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill="var(--muted)"
            >
              ×
            </text>
          );
        }
        if (fret === 0) {
          return (
            <circle
              key={`marker-${strIdx}`}
              cx={x}
              cy={TOP_Y - 16}
              r={5}
              fill="none"
              stroke="var(--text)"
              strokeWidth={1.8}
            />
          );
        }
        return null;
      })}

      {/* Optional Barre Pill */}
      {barre && (() => {
        const row = barre.fret - baseFret + 1;
        const cy = TOP_Y + (row - 0.5) * FRET_GAP;
        const x1 = START_X + (barre.fromString - 1) * STRING_GAP;
        const x2 = START_X + (barre.toString - 1) * STRING_GAP;
        return (
          <rect
            x={x1 - 8}
            y={cy - 8}
            width={x2 - x1 + 16}
            height={16}
            rx={8}
            fill="var(--accent)"
          />
        );
      })()}

      {/* Fretted Finger Dots */}
      {frets.map((fret, strIdx) => {
        if (fret <= 0) return null;
        const row = fret - baseFret + 1;
        const cx = START_X + strIdx * STRING_GAP;
        const cy = TOP_Y + (row - 0.5) * FRET_GAP;
        const finger = fingers?.[strIdx] ?? 0;
        const coveredByBarre =
          barre &&
          fret === barre.fret &&
          strIdx + 1 >= barre.fromString &&
          strIdx + 1 <= barre.toString;

        return (
          <g key={`dot-${strIdx}`}>
            <circle
              cx={cx}
              cy={cy}
              r={9}
              fill={coveredByBarre ? 'transparent' : 'var(--accent)'}
            />
            {finger > 0 && (!coveredByBarre || strIdx + 1 === barre?.fromString) && (
              <text
                x={cx}
                y={cy + 4}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="var(--accent-fg)"
              >
                {finger}
              </text>
            )}
          </g>
        );
      })}

      {/* String labels at bottom */}
      {['E', 'A', 'D', 'G', 'B', 'e'].map((label, strIdx) => (
        <text
          key={`lbl-${label}-${strIdx}`}
          x={START_X + strIdx * STRING_GAP}
          y={TOP_Y + boardHeight + 16}
          textAnchor="middle"
          fontSize="12"
          fill="var(--muted)"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {label}
        </text>
      ))}
    </svg>
  );
}
