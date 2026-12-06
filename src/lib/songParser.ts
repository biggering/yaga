export type SongStatus = 'working-on' | 'can-play' | 'want-to-learn';

export interface TutorialLink {
  title: string;
  channel: string;
  url: string;
  kind: 'video' | 'search';
  note?: string;
}

export interface ChordSegment {
  chord?: string;
  text: string;
}

export type SongBodyNode =
  | { kind: 'section'; title: string }
  | { kind: 'cue'; text: string }
  | { kind: 'blank' }
  | { kind: 'line'; segments: ChordSegment[] };

export interface Song {
  slug: string;
  title: string;
  artist: string;
  status: SongStatus;
  capo: number;
  tuning: string;
  bpm?: number;
  strumming?: string;
  chords: string[];
  notes: string[];
  tutorials: TutorialLink[];
  body: SongBodyNode[];
}

const VALID_STATUSES: ReadonlySet<SongStatus> = new Set([
  'working-on',
  'can-play',
  'want-to-learn',
]);

const VALID_TUTORIAL_KINDS: ReadonlySet<'video' | 'search'> = new Set([
  'video',
  'search',
]);

export function isSafeHttpsUrl(raw: string): boolean {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || /[\s\r\n\t]/.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

function stripInlineComment(line: string): string {
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === '\\' && i + 1 < line.length) {
        i++;
        continue;
      }
      if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '#' && i > 0 && /\s/.test(line[i - 1])) {
      return line.slice(0, i).trimEnd();
    }
  }
  return line;
}

function unquoteScalar(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length >= 2) {
    const first = trimmed[0];
    const last = trimmed[trimmed.length - 1];
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
      const inner = trimmed.slice(1, -1);
      if (first === '"') {
        return inner.replace(/\\"/g, '"').replace(/\\\\/g, '\\');
      }
      return inner.replace(/\\'/g, "'").replace(/\\\\/g, '\\');
    }
  }
  return trimmed;
}

function splitKeyValue(line: string, slug: string): [string, string] {
  const colonIdx = line.indexOf(':');
  if (colonIdx <= 0) {
    throw new Error(`Invalid frontmatter line in "${slug}": "${line}"`);
  }
  const key = line.slice(0, colonIdx).trim();
  const value = line.slice(colonIdx + 1).trim();
  return [key, value];
}

interface RawFrontmatter {
  scalars: Record<string, string>;
  lists: Record<string, string[]>;
  tutorials: Array<Record<string, string>>;
}

function parseFrontmatterLines(fmLines: string[], slug: string): RawFrontmatter {
  const scalars: Record<string, string> = {};
  const lists: Record<string, string[]> = {};
  const tutorials: Array<Record<string, string>> = [];

  let activeListKey: string | null = null;
  let activeTutorial: Record<string, string> | null = null;

  for (const rawLine of fmLines) {
    const cleaned = stripInlineComment(rawLine);
    if (!cleaned.trim() || cleaned.trim().startsWith('#')) {
      continue;
    }

    // Object property inside tutorials item: "    key: value"
    if (/^ {4}\S/.test(cleaned)) {
      if (activeListKey !== 'tutorials' || !activeTutorial) {
        throw new Error(`Unexpected nested property in "${slug}": "${cleaned}"`);
      }
      const [k, v] = splitKeyValue(cleaned.trim(), slug);
      activeTutorial[k] = unquoteScalar(v);
      continue;
    }

    // Array item: "  - ..."
    if (/^ {2}-(?:\s|$)/.test(cleaned)) {
      if (!activeListKey) {
        throw new Error(`Unexpected list item without key in "${slug}": "${cleaned}"`);
      }
      const itemBody = cleaned.slice(3).trim();
      if (activeListKey === 'tutorials') {
        const entry: Record<string, string> = {};
        if (itemBody) {
          const [k, v] = splitKeyValue(itemBody, slug);
          entry[k] = unquoteScalar(v);
        }
        tutorials.push(entry);
        activeTutorial = entry;
      } else {
        lists[activeListKey] ??= [];
        lists[activeListKey].push(unquoteScalar(itemBody));
      }
      continue;
    }

    // Top-level key: value
    if (/^\S/.test(cleaned)) {
      activeListKey = null;
      activeTutorial = null;
      const [key, rawVal] = splitKeyValue(cleaned, slug);
      if (rawVal === '') {
        activeListKey = key;
        if (key !== 'tutorials') {
          lists[key] ??= [];
        }
      } else if (rawVal === '[]') {
        if (key !== 'tutorials') {
          lists[key] = [];
        }
      } else {
        scalars[key] = unquoteScalar(rawVal);
      }
      continue;
    }

    throw new Error(`Invalid indentation in "${slug}" frontmatter: "${cleaned}"`);
  }

  return { scalars, lists, tutorials };
}

function parseBodyLines(bodyLines: string[]): { body: SongBodyNode[]; chords: string[] } {
  const body: SongBodyNode[] = [];
  const chords: string[] = [];
  const seenChords = new Set<string>();

  for (const line of bodyLines) {
    if (line.trim() === '') {
      body.push({ kind: 'blank' });
      continue;
    }

    if (line.startsWith('## ')) {
      const title = line.slice(3).trim();
      if (title) {
        body.push({ kind: 'section', title });
        continue;
      }
    }

    if (line.startsWith('> ')) {
      body.push({ kind: 'cue', text: line.slice(2).trim() });
      continue;
    }

    const segments: ChordSegment[] = [];
    const tokenRegex = /\\([[\]])|\[([^[\]\n]+)\]/g;
    let lastIndex = 0;
    let pendingChord: string | undefined;
    let plainBuffer = '';
    let match: RegExpExecArray | null;

    while ((match = tokenRegex.exec(line)) !== null) {
      const literalText = line.slice(lastIndex, match.index);
      plainBuffer += literalText;

      if (match[1] !== undefined) {
        // Escaped bracket \[ or \]
        plainBuffer += match[1];
      } else if (match[2] !== undefined) {
        const chordName = match[2].trim();
        if (!chordName) {
          plainBuffer += match[0];
        } else {
          if (pendingChord !== undefined || plainBuffer.length > 0) {
            segments.push(
              pendingChord !== undefined
                ? { chord: pendingChord, text: plainBuffer }
                : { text: plainBuffer }
            );
            plainBuffer = '';
          }
          pendingChord = chordName;
          if (!seenChords.has(chordName)) {
            seenChords.add(chordName);
            chords.push(chordName);
          }
        }
      }

      lastIndex = tokenRegex.lastIndex;
    }

    const trailingText = plainBuffer + line.slice(lastIndex);
    if (pendingChord !== undefined || trailingText.length > 0) {
      segments.push(
        pendingChord !== undefined
          ? { chord: pendingChord, text: trailingText }
          : { text: trailingText }
      );
    }

    body.push({ kind: 'line', segments });
  }

  // Trim leading/trailing blank nodes
  while (body.length > 0 && body[0].kind === 'blank') {
    body.shift();
  }
  while (body.length > 0 && body[body.length - 1].kind === 'blank') {
    body.pop();
  }

  return { body, chords };
}

export function parseSongMarkdown(raw: string, slug: string): Song {
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(`Invalid song slug "${slug}". Expected lowercase kebab-case [a-z0-9-]+.`);
  }

  const normalized = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');

  if (lines.length < 3 || lines[0].trim() !== '---') {
    throw new Error(`Song "${slug}" must start with YAML frontmatter "---".`);
  }

  let closingIndex = -1;
  for (let i = 1; i < lines.length; i++) {
    if (/^---\s*$/.test(lines[i])) {
      closingIndex = i;
      break;
    }
  }

  if (closingIndex === -1) {
    throw new Error(`Song "${slug}" has unclosed YAML frontmatter.`);
  }

  const fmLines = lines.slice(1, closingIndex);
  const bodyLines = lines.slice(closingIndex + 1);
  const { scalars, lists, tutorials: rawTutorials } = parseFrontmatterLines(fmLines, slug);

  const title = scalars.title?.trim();
  if (!title) {
    throw new Error(`Song "${slug}" is missing required field "title".`);
  }

  const artist = scalars.artist?.trim();
  if (!artist) {
    throw new Error(`Song "${slug}" is missing required field "artist".`);
  }

  const status = scalars.status as SongStatus;
  if (!VALID_STATUSES.has(status)) {
    throw new Error(
      `Song "${slug}" has invalid "status" (${scalars.status ?? 'missing'}). Expected working-on, can-play, or want-to-learn.`
    );
  }

  if (scalars.capo === undefined || scalars.capo === '') {
    throw new Error(`Song "${slug}" is missing required field "capo".`);
  }
  const capo = Number(scalars.capo);
  if (!Number.isInteger(capo) || capo < 0) {
    throw new Error(`Song "${slug}" has invalid "capo" (${scalars.capo}). Expected integer >= 0.`);
  }

  const tuning = scalars.tuning?.trim();
  if (!tuning) {
    throw new Error(`Song "${slug}" is missing required field "tuning".`);
  }

  let bpm: number | undefined;
  if (scalars.bpm !== undefined && scalars.bpm !== '') {
    const parsedBpm = Number(scalars.bpm);
    if (!Number.isInteger(parsedBpm) || parsedBpm <= 0) {
      throw new Error(`Song "${slug}" has invalid "bpm" (${scalars.bpm}). Expected positive integer.`);
    }
    bpm = parsedBpm;
  }

  const strumming = scalars.strumming?.trim() || undefined;
  const notes = (lists.notes ?? []).map((n) => n.trim()).filter(Boolean);

  const tutorials: TutorialLink[] = rawTutorials.map((item, idx) => {
    const tutTitle = item.title?.trim();
    const channel = item.channel?.trim();
    const url = item.url?.trim();
    const kind = item.kind as 'video' | 'search';
    const note = item.note?.trim() || undefined;

    if (!tutTitle) {
      throw new Error(`Song "${slug}" tutorial #${idx + 1} is missing "title".`);
    }
    if (!channel) {
      throw new Error(`Song "${slug}" tutorial #${idx + 1} is missing "channel".`);
    }
    if (!url || !isSafeHttpsUrl(url)) {
      throw new Error(`Song "${slug}" tutorial #${idx + 1} has invalid or non-HTTPS "url".`);
    }
    if (!VALID_TUTORIAL_KINDS.has(kind)) {
      throw new Error(
        `Song "${slug}" tutorial #${idx + 1} has invalid "kind" (${item.kind ?? 'missing'}).`
      );
    }

    return { title: tutTitle, channel, url, kind, note };
  });

  const { body, chords } = parseBodyLines(bodyLines);
  if (chords.length === 0) {
    throw new Error(`Song "${slug}" must contain at least one [Chord] token in its body.`);
  }

  return {
    slug,
    title,
    artist,
    status,
    capo,
    tuning,
    bpm,
    strumming,
    chords,
    notes,
    tutorials,
    body,
  };
}
