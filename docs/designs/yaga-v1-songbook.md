# `yaga.xyz` v1 Design Document — Guitar Songbook

**Status:** Approved — Ready for Implementation  
**Owner:** Caden (`cacaden2519`)  
**Domain:** `yaga.xyz`  
**Repository:** `biggering/yaga`  

---

## 1. Summary & Goals

`yaga.xyz` is Caden's personal website and sandbox for exploring agentic software development. The name **"Yaga"** comes from a playful term of affection coined by Caden's grandfather, jokingly meaning a young fool who loves golf, fishing, poker, and family hobbies.

For **v1**, `yaga.xyz` launches as a **mobile-first Guitar Songbook** (~90% phone usage while practicing guitar) with a minimal, clean aesthetic inspired by personal notebooks and small personal-app hubs. Songs are managed **chat-first** (stored as Markdown files in the GitHub repository and updated via AI agent commits), keeping v1 fast, database-free, and simple while leaving clean room to grow into a full personal homepage and `/apps/*` mini-apps shelf in later versions.

### Core Goals
1. **Instant Practice Access on Phone:** Open `yaga.xyz` straight into the Songbook Library (`/`), tap a song, and have chords, section progressions/cues, capo/tuning/strumming notes, and favorite YouTube tutorial links readable in one glance with zero horizontal scrolling on `360px+` screens.
2. **Five Practical v1 Practice Helpers:**
   - **Tap-a-chord fingering diagrams** (tap any chord pill or inline chord in a song to see an SVG fretboard diagram).
   - **Hands-free Auto-scroll** (smooth scrolling with adjustable speed while hands are on the guitar).
   - **Keep Screen Awake** (toggle using the browser Wake Lock API so the phone doesn't dim/lock mid-song).
   - **Practice Notes Box** (strumming pattern + practice tips card).
   - **Light/Dark Theme Toggle** (defaulting to warm **Paper Notebook** light mode, with an optional **Paper Notebook Night** dark mode persisted locally).
3. **Future-Proof Routing:** Landing at `/` on the Songbook in v1 must not lock us in. All internal Songbook links route through a central `src/lib/routes.ts` (`ROUTES.songbook`, `ROUTES.song(slug)`, `ROUTES.about`), so adding a personal Home page at `/` and moving the Songbook to `/songs` (or adding `/apps/<name>`) later requires only updating `ROUTES` and `App.tsx`.

### Explicit Non-Goals (YAGNI for v1)
- No in-browser song creation/editing UI or CMS (chat-first via Markdown files in Git).
- No backend server, database, or user authentication.
- No embedded YouTube `<iframe>` players (tutorial cards open YouTube directly in a new tab/app for easy mobile scrubbing and fullscreen).
- No built-in audio tuner, metronome, or live chord transposition in v1.
- No external font CDNs or heavy third-party component libraries.

---

## 2. Privacy & Copyright Guardrails

1. **Strict Personal Privacy (from `AGENTS.md`):** Never publish Caden's last name, email address, school name, or physical location anywhere in the website UI, HTML metadata, `package.json`, scripts, workflows, or public repository files. Use only first name (`Caden`), GitHub handle (`cacaden2519`), and domain (`yaga.xyz`).
2. **Copyright-Safe Public Song Content:** Because `biggering/yaga` and `yaga.xyz` are public, seeded starter songs in the repo must **not** redistribute verbatim full copyrighted lyric sheets. Instead:
   - Starter songs store accurate chord progressions, section headings (`## Intro`, `## Verse`, `## Chorus`), capo/tuning/BPM metadata, strumming patterns, practice tips, and brief non-infringing section/cue lines (e.g., short structural cues or beat bars).
   - The ChordPro-style renderer (`[Chord]text`) natively supports full lyrics whenever Caden uses public-domain songs, original songs, or personally supplied text.

---

## 3. Information Architecture, Tech Stack & Static Hosting

### Routes (`src/lib/routes.ts`)
```ts
export const ROUTES = {
  songbook: "/",
  song: (slug: string) => `/songs/${slug}`,
  about: "/about",
} as const;
```

| Path | Page | Purpose |
| :--- | :--- | :--- |
| `/` | `SongbookPage` | Default landing page in v1: search bar, status filter chips, and song cards. |
| `/songs/:slug` | `SongDetailPage` | Practice view: metadata, tappable chord strip, practice notes, aligned chords/cues, tutorials, and sticky practice bar. If `getSongBySlug(slug)` is `undefined`, renders `<NotFoundPage />` directly. |
| `/about` | `AboutPage` | Three Paper Notebook cards: (1) *What is Yaga?* (grandfather origin story), (2) *How This Site Works* (mobile-first chat-first guitar hub), (3) *Future Mini-Apps* (coming soon note for `/apps/*`), plus `← Back to Songbook`. |
| `*` (unknown paths) | `NotFoundPage` | Friendly Paper Notebook 404 page with a single tap back to `ROUTES.songbook`. |

Each route updates `document.title` on mount (e.g., `yaga.xyz — Guitar Songbook`, `<Title> — yaga.xyz`, `About — yaga.xyz`).

### Tech Stack & Exact Config
- **Package Config (`package.json`):**
  - `"type": "module"`
  - `"scripts"`:
    - `"dev": "vite"`
    - `"build": "tsc --noEmit && vite build && node scripts/generate-routes.mjs"`
    - `"preview": "vite preview"`
    - `"test": "vitest run"`
  - `"dependencies"`: `"react": "^18.3.1"`, `"react-dom": "^18.3.1"`, `"react-router-dom": "^6.28.0"`
  - `"devDependencies"`: `"@tailwindcss/vite": "^4.0.0"`, `"@testing-library/react": "^16.1.0"`, `"@types/react": "^18.3.12"`, `"@types/react-dom": "^18.3.5"`, `"@vitejs/plugin-react": "^4.3.4"`, `"jsdom": "^25.0.1"`, `"tailwindcss": "^4.0.0"`, `"typescript": "^5.6.3"`, `"vitest": "^2.1.8"`
- **Vite (`vite.config.ts`):**
  - `base: '/'` (mandatory for custom domain `yaga.xyz` so root-relative `/assets/*` and `/favicon.svg` load on nested `/songs/<slug>` routes; note that previewing on `*.github.io/yaga/` without custom domain active is unsupported when `base: '/'`).
  - `plugins: [react(), tailwindcss()]`
  - `test: { environment: 'jsdom', globals: true }`
- **TypeScript (`tsconfig.json`):**
  - `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `jsx: "react-jsx"`, `module: "ESNext"`, `moduleResolution: "bundler"`, `noEmit: true`, `types: ["vite/client"]`, `include: ["src"]`.
- **Tailwind CSS v4 (`src/index.css`):**
  - Starts with `@import "tailwindcss";` and `@custom-variant dark (&:where(.dark, .dark *));`.
  - Components style light/dark colors primarily via CSS custom properties (`bg-[var(--surface)]`, `text-[var(--text)]`, etc.) defined on `:root` and `html.dark`.
- **Windows Tooling Note:** Local PowerShell commands use `npm.cmd` (or `node`) because `npm.ps1` may be blocked by Windows execution policy.

### Static Hosting & Clean URL Generation
- **Target Hosting:** GitHub Pages with custom domain `yaga.xyz` (`public/CNAME` containing single line `yaga.xyz`), deployed via `.github/workflows/deploy.yml`:
  - Triggers on `push` to `main` + `workflow_dispatch`.
  - `permissions: { contents: read, pages: write, id-token: write }`, `concurrency: { group: "pages", cancel-in-progress: false }`.
  - Uses `actions/checkout@v4`, `actions/setup-node@v4` (`node-version: 20`, `cache: 'npm'`), `npm ci`, `npm test`, `npm run build`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3` (`path: dist`), `actions/deploy-pages@v4`.
  - **Repo Setup Prerequisite (for HTTPS & Wake Lock):** GitHub Repo Settings → Pages must set Source to **GitHub Actions**, Custom domain to `yaga.xyz`, and **Enforce HTTPS** enabled (`navigator.wakeLock` requires a Secure Context `https://` in production; for local phone testing over LAN `http://`, use an HTTPS tunnel or expect `Awake N/A`).
- **Post-Build Route Script (`scripts/generate-routes.mjs`):**
  - Uses Node `path.resolve`, `path.join`, and `fs.mkdirSync(..., { recursive: true })` (cross-platform on Windows & Linux).
  - Verifies `dist/index.html` exists before reading (exits `1` if missing).
  - Reads `src/content/songs`, filters `.md` files, validates `slug` matches `/^[a-z0-9-]+$/` (exits `1` on invalid filename).
  - Generates **flat `.html` files** (`dist/songs/<slug>.html` for each song and `dist/about.html`, plus `dist/404.html`) as exact copies of `dist/index.html` so GitHub Pages serves `/songs/duvet` and `/about` directly with **HTTP 200 and zero `301` trailing-slash redirects**, while preserving `dist/CNAME` and `dist/assets/`.

---

## 4. Visual Design System — Theme #1: Paper Notebook

### Color Tokens (WCAG AA Verified)
Implemented via CSS custom properties on `:root` (light default) and `html.dark` (dark mode):

| Token | Light (`Paper Notebook`) | Dark (`Paper Notebook Night`) | Contrast / Usage |
| :--- | :--- | :--- | :--- |
| `--bg` | `#FAF8F5` | `#171513` | Page background |
| `--surface` | `#FFFFFF` | `#221F1C` | Cards, sheet modal, sticky bar |
| `--surface-alt` | `#F3EFE8` | `#2C2824` | Metadata strips, strumming box |
| `--text` | `#1C1917` | `#F5F2EB` | Primary ink / lyrics / headings |
| `--muted` | `#57534E` | `#A8A29E` | Artist names, labels (`6.6:1+` on `#F3EFE8`, `7.1:1+` on `#FAF8F5`) |
| `--border` | `#E7E0D6` | `#38332E` | Subtle decorative card dividers |
| `--border-strong` | `#A8A29E` | `#57534E` | Visible boundaries on inputs, buttons, and modal controls (`>= 3:1` UI contrast) |
| `--accent` | `#C2410C` | `#FB923C` | Inline chord text, focus-visible rings, active nav underline |
| `--accent-bg` | `#FFEDD5` | `#431A08` | Tappable chord pill background, active filter chip |
| `--accent-text` | `#9A3412` | `#FDBA74` | Text inside `--accent-bg` pills |
| `--status-working-bg` | `#FFEDD5` | `#431A08` | `Working On` pill background |
| `--status-working-text` | `#9A3412` | `#FDBA74` | `Working On` pill text |
| `--status-ready-bg` | `#DCFCE7` | `#064E3B` | `Can Play` pill background |
| `--status-ready-text` | `#166534` | `#6EE7B7` | `Can Play` pill text |
| `--status-queue-bg` | `#E7E5E4` | `#292524` | `Want to Learn` pill background |
| `--status-queue-text` | `#44403C` | `#D6D3D1` | `Want to Learn` pill text |

### Theme Persistence & Zero-Flash Boot
- Ignores OS `prefers-color-scheme` on initial load; defaults to **Light (Paper Notebook)** unless `localStorage.getItem('yaga-theme') === 'dark'`.
- All `localStorage` reads/writes (both in `index.html` inline `<head>` script and `src/lib/theme.ts`) are wrapped in `try { ... } catch {}` so strict privacy browsers never throw.

### Typography (System Stacks — Zero External Font Requests)
- **Headings (Site title, Song title, Section titles):** `Georgia, Cambria, 'Times New Roman', serif`
- **Body / Lyrics / UI:** `system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` (`>= 16px` for song body text and search `<input>` to prevent iOS Safari auto-zoom on input focus; `>= 12px` for smallest labels)
- **Chords & Strumming Patterns:** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` (`14px` bold for inline chords)

### Mobile-First Ergonomics (`360px+` Viewport)
- `index.html` includes `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />` so `env(safe-area-inset-bottom)` works on iOS Safari.
- Single-column reading layout (`max-w-2xl mx-auto px-4`).
- Primary UI controls (nav buttons, search clear button, filter chips, Chords Used strip, PracticeBar controls, tutorial cards) maintain `min-h-[44px]` touch targets. (Inline chord buttons inside lyrics use compact `min-h-[28px] px-1.5` sizing to keep lyrics readable on phones.)
- Visible `focus-visible:outline-2 focus-visible:outline-[var(--accent)]` focus rings on all interactive elements.
- `SongDetailPage` includes bottom clearance (`pb-32`) above the sticky `PracticeBar` so the last tutorial card and song lines are never obscured.

### Top Navigation Shell (`src/components/Header.tsx`)
- Compact sticky header (`h-14`):
  - Left: **`yaga.xyz`** brand link (`ROUTES.songbook`)
  - Right: `<NavLink>` for `Songs` (active on `/` or `/songs/*`) and `About` (`ROUTES.about`, active on `/about`), plus a `44×44px` Sun/Moon toggle button with dynamic `aria-label` (`"Switch to dark mode"` / `"Switch to light mode"`) and `aria-pressed`.

---

## 5. Song Data Format & Parser (`src/content/songs/<slug>.md`)

Songs live as Markdown files in `src/content/songs/<slug>.md`, where `slug` is derived strictly from the filename without `.md` and validated against `/^[a-z0-9-]+$/`.

### Frontmatter Schema
```yaml
---
title: "Chamber of Reflection"
artist: "Mac DeMarco"
status: "working-on" # "working-on" | "can-play" | "want-to-learn"
capo: 0 # integer >= 0 (0 renders as "No Capo")
tuning: "Standard (E A D G B E)"
bpm: 66 # optional positive integer
strumming: "Relaxed steady down-up groove (~66 BPM)" # optional string
notes:
  - "Main synth progression maps naturally to open/barre minor7 and maj7 shapes."
  - "Slide the Am7 barre shape up 2 frets for a smooth Bm7 transition."
tutorials:
  - title: "Guitar Lessons with Stuart — Chamber of Reflection"
    channel: "Guitar Lessons with Stuart"
    url: "https://www.youtube.com/results?search_query=Chamber+of+Reflection+Mac+DeMarco+guitar+tutorial+Stuart"
    kind: "search" # "video" | "search"
    note: "Breaks down how to adapt the synth melody & chords to guitar"
---
```
> **No redundant `chords:` field:** A song's `chords: string[]` list is automatically derived from unique inline `[Chord]` tokens in the Markdown body (preserving order of first appearance), eliminating frontmatter/body drift.

### Body Format (ChordPro-Style Markdown)
- **Section Heading:** `## Intro`, `## Verse`, `## Chorus`, etc. (Only lines starting with `## ` start a section; lines before the first `## ` belong to an implicit top section without a heading.)
- **Inline Chord + Cue/Lyric Line:** `[Am7]Hold four [Bm7]beats here, [Cmaj7]let chord ring...`
- **Instrumental / Bar-Line Progression:** `| [Am7]  [Bm7] | [Cmaj7] |`
- **Performance Cue Line:** Lines starting with `> ` render as plain italic performance cues without parsing `[Chord]` tokens.
- **Escaped Brackets:** `\[` and `\]` render as literal `[` and `]` characters (for annotations like `(x2)` or `\[x2]`).
- **Blank Line:** Separates stanzas/bars visually within a section.

### Parser & Loader Contract (`src/lib/songParser.ts` & `src/lib/songs.ts`)
- **Types:**
  ```ts
  export type SongStatus = "working-on" | "can-play" | "want-to-learn";
  export interface TutorialLink {
    title: string;
    channel: string;
    url: string;
    kind: "video" | "search";
    note?: string;
  }
  export interface ChordSegment {
    chord?: string;
    text: string;
  }
  export type SongBodyNode =
    | { kind: "section"; title: string }
    | { kind: "cue"; text: string }
    | { kind: "blank" }
    | { kind: "line"; segments: ChordSegment[] };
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
  ```
- **Parser Rules (`parseSongMarkdown(raw: string, slug: string): Song`):**
  1. Strip leading `\uFEFF` (UTF-8 BOM) and normalize `\r\n?` → `\n`.
  2. Validate `slug` matches `/^[a-z0-9-]+$/`.
  3. Require line 0 to be `---` and closing delimiter to be the first subsequent line matching `/^---\s*$/` (so `---` inside the body never splits frontmatter).
  4. Strip inline `#` comments only when preceded by whitespace and outside single/double quotes (preserving sharp chords and URL `#fragments`).
  5. Split `key: value` on the **first** `:` (`indexOf(':')`), unquoting matching `'...'` / `"..."` and unescaping `\"` / `\'`.
  6. Require 2-space indentation for array items (`  - ...`) and object array sub-keys (`    key: value`), accepting `tutorials` sub-keys in any order and supporting empty arrays (`[]`).
  7. Validate fields: non-empty `title`, `artist`, `tuning`; valid `status`; `Number.isInteger(capo) && capo >= 0` (never truthiness on `0`); if `bpm` present, `Number.isInteger(bpm) && bpm > 0`; `notes` defaults to `[]`; `tutorials` defaults to `[]` with every URL passing `isSafeHttpsUrl` (`new URL(raw.trim()).protocol === 'https:' && hostname.length > 0`).
  8. Parse body tokens with `/\\([\[\]])|\[([^\[\]\n]+)\]/g`, extracting unique chords into `song.chords` (throwing if `song.chords.length === 0`). Unclosed `[` or empty `[]` is preserved as literal text.
- **Loader (`src/lib/songs.ts`):**
  - Uses `import.meta.glob('../content/songs/*.md', { query: '?raw', import: 'default', eager: true })`.
  - Extracts `slug` from filename, checks for duplicates, exports `ALL_SONGS` (sorted by status priority `working-on` → `want-to-learn` → `can-play`, then alphabetical by `title`) and `getSongBySlug(slug)`.

---

## 6. Feature Specifications

### 6.1 Songbook Library (`/`)
- **Search Input (`text-base` / `16px`):** Instant case-insensitive filtering across `title`, `artist`, and `chords` (logical `AND` with active status filter). Includes a `44×44px` clear (`×`) button when non-empty.
- **Status Filter Chips:** Wrapped flex row (`flex-wrap gap-2`) so all chips remain visible on `360px` screens without horizontal clipping: `All`, `Working On`, `Can Play`, `Want to Learn` (with library totals).
- **Song Cards (`SongCard.tsx`):** Rendered as a `<Link to={ROUTES.song(song.slug)}>` containing non-interactive `<span>` chord pills:
  - Title (serif, bold), artist, read-only status badge.
  - Compact meta line: `Capo 0` → `"No Capo"`, `"Standard (E A D G B E)"` shortened to `"Standard"` (other tunings shown verbatim), `~${bpm} BPM` omitted when undefined.
  - Up to 6 chord pills, plus `+${chords.length - 6}` if more than 6.
- **Empty State:** Message + single-tap `"Reset filters"` button clearing search and setting status filter to `All`.

### 6.2 Song Practice Page (`/songs/:slug`)
1. **Header & Metadata:**
   - `← Songbook` link (`ROUTES.songbook`), song title, artist, read-only status badge.
   - Pill strip: `Capo` (`No Capo` / `Capo N`), `Tuning`, and `BPM` (if present).
2. **Chord Fingerings Grid:**
   - Responsive grid (`grid-cols-2 sm:grid-cols-3`) rendering every chord's SVG fingering diagram directly at the top of the song (with in-card `Alt voicing` cycling for multi-voicing chords like `Am7` and `Bm`) so Caden can see all finger placements at a glance without tapping first. Inline `[Chord]` buttons in the song chart still open `ChordSheetModal` when scrolled down.
3. **Practice Notes Box:**
   - If both `strumming` is undefined and `notes.length === 0`, omit the card.
   - If `strumming` is present, show it in a compact, always-visible strip.
   - If `notes.length > 0`, render a collapsible `Notes (N)` toggle (`min-h-[44px]`, `aria-expanded`, `aria-controls`), defaulting to **collapsed** (`aria-expanded="false"`) on initial load so chords start higher on mobile screens.
4. **Chord & Lyric / Cue Sheet (`ChordLine.tsx`):**
   - Renders `## Section` headers, italic `> ` cues, and aligned chord/text lines.
   - **360px Word-Boundary Wrapping:** Splits `segment.text` by word boundaries, binds chords to the following word rather than a leading space, keeps trailing bar `|` tokens attached, wraps words in `inline-flex flex-nowrap items-end` inside a `flex flex-wrap items-end` line, preserves spacing via `whitespace-pre` on bar lines, adds `mr-2` horizontal breathing room when adjacent chords have empty text (`[Am7][Bm7]`), and renders `\u00A0` in the bottom row when a trailing chord has empty text.
   - Tapping any inline `[Chord]` button opens `ChordSheetModal` (and pauses auto-scroll if active).
5. **Favorite Tutorials Section:**
   - Omitted if `tutorials.length === 0`.
   - Each card renders `<a href={url} target="_blank" rel="noopener noreferrer">` with `min-h-[44px]` tap area, `title`, `channel`, optional `note`, optional `YouTube Search` badge when `kind === 'search'`, and `Open on YouTube ↗`.

### 6.3 Tap-a-Chord Fingering Diagrams (`src/data/chords.ts` + `ChordSheetModal.tsx`)
- **UI & Accessibility:** Mobile bottom sheet (`< 640px`) / centered dialog (`>= 640px`) with `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `body` scroll lock while open, initial focus on the close button, `Tab`/`Shift+Tab` focus trap, focus restoration to the triggering chord button on close, and dismissal via backdrop click, `×` button (`44×44px`), or `Escape`.
- **SVG Fretboard Geometry (`ChordDiagram.tsx`):**
  - `role="img"` with descriptive `aria-label` (e.g., `"Am7 chord fingering: X, 0, 2, 0, 1, 0"`).
  - 6 vertical strings (`0` = Low E on left to `5` = High e on right) × 6 horizontal fret lines forming 5 fret spaces (`row = 1..5`).
  - `baseFret === 1`: thick top nut line; `baseFret >= 2`: thin top line + `${baseFret}fr` label beside row 1.
  - `0` (open `O`) and `-1` (muted `X`) always render above the top fret line.
  - Fretted note row: `row = frets[i] - baseFret + 1`.
  - Barre pill spans string indices `fromString - 1` to `toString - 1` at `row = barre.fret - baseFret + 1`.
- **Data Model & Exact v1 Voicings (`src/data/chords.ts`):**
  ```ts
  export interface ChordVoicing {
    label?: string;
    baseFret: number; // integer >= 1
    frets: [number, number, number, number, number, number]; // Low E..High e; -1=mute, 0=open, >0=absolute fret
    fingers?: [number, number, number, number, number, number]; // 0=none, 1..4
    barre?: { fret: number; fromString: number; toString: number }; // 1..6
  }
  export const CHORD_LIBRARY: Record<string, ChordVoicing[]> = { ... };
  export function getChordVoicings(chordName: string): ChordVoicing[];
  ```
  - **Starter Song Chords (7):**
    - `Am7`: Open `[-1,0,2,0,1,0]` (`baseFret: 1`, `fingers: [0,0,2,0,1,0]`) & Barre `[5,7,5,5,5,5]` (`baseFret: 5`, `barre: { fret: 5, fromString: 1, toString: 6 }`, `fingers: [1,3,1,1,1,1]`)
    - `Bm7`: A-Barre `[-1,2,4,2,3,2]` (`baseFret: 2`, `barre: { fret: 2, fromString: 2, toString: 6 }`, `fingers: [0,1,3,1,2,1]`) & E-Barre `[7,9,7,7,7,7]` (`baseFret: 7`, `barre: { fret: 7, fromString: 1, toString: 6 }`, `fingers: [1,3,1,1,1,1]`)
    - `Cmaj7`: `[-1,3,2,0,0,0]` (`baseFret: 1`, `fingers: [0,3,2,0,0,0]`)
    - `Em`: `[0,2,2,0,0,0]` (`baseFret: 1`, `fingers: [0,2,3,0,0,0]`)
    - `Em7`: `[0,2,2,0,3,0]` (`baseFret: 1`, `fingers: [0,2,3,0,4,0]`) & Easy Open `[0,2,0,0,0,0]` (`baseFret: 1`, `fingers: [0,2,0,0,0,0]`)
    - `G`: `[3,2,0,0,0,3]` (`baseFret: 1`, `fingers: [2,1,0,0,0,3]`)
    - `Bm`: Barre `[-1,2,4,4,3,2]` (`baseFret: 2`, `barre: { fret: 2, fromString: 2, toString: 6 }`, `fingers: [0,1,3,4,2,1]`) & Mini `[-1,-1,4,4,3,2]` (`baseFret: 2`, `fingers: [0,0,3,4,2,1]`)
  - **Essential Companion Chords (included in `CHORD_LIBRARY`):** `A` (`[-1,0,2,2,2,0]`), `Am` (`[-1,0,2,2,1,0]`), `Bmadd11` (`[-1,2,4,4,3,0]`), `C` (`[-1,3,2,0,1,0]`), `Cadd9` (`[-1,3,2,0,3,3]`), `D` (`[-1,-1,0,2,3,2]`), `Dm` (`[-1,-1,0,2,3,1]`), `Dsus4` (`[-1,-1,0,2,3,3]`), `E` (`[0,2,2,1,0,0]`), `F` (`[1,3,3,2,1,1]` + Mini `[-1,-1,3,2,1,1]`), `Fmaj7` (`[-1,-1,3,2,1,0]`), `Gmaj7` (`[3,2,0,0,0,2]`).
  - **Voicing Switcher:** When `voicings.length > 1`, show small `min-h-[44px]` voicing pills inside the sheet.
  - **Graceful Fallback:** Unknown chord names render *"Diagram not in library yet for `<chord>`"* cleanly without throwing.

### 6.4 Sticky Bottom Practice Bar (`src/components/PracticeBar.tsx`)
Keyed by `song.slug` (`<PracticeBar key={song.slug} ... />`) so state resets when switching songs; fixed bottom bar with `padding-bottom: env(safe-area-inset-bottom)` and `data-practice-bar="true"`:
- **Auto-Scroll:**
  - `Play / Pause` toggle (`min-h-[44px]`, `aria-pressed`) + compact `-` / `[2x]` / `+` speed stepper (`min-h-[44px] min-w-[44px]` buttons; levels `1x`–`5x` mapped to `12, 22, 34, 48, 64` px/sec; default `2x`) that fits cleanly on a single row at `360px`.
  - `requestAnimationFrame` with delta clamping (`<= 100ms`), fractional pixel accumulator reset to `0` on pause/resume, and `window.scrollBy({ top: step, behavior: 'auto' })`.
  - Pauses automatically on: (1) reaching bottom (`Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 2`), (2) opening `ChordSheetModal` (stays paused on close), or (3) manual `wheel`/`touchstart` (`{ passive: true }`) **ignoring** touches on interactive controls (`target.closest('button, a, input, select, [role="dialog"], [data-practice-bar]')`). No-op if `Play` is tapped when already at bottom.
- **Keep Screen Awake (`Screen Awake` toggle, `min-h-[44px]`, `aria-pressed`):**
  - Defaults to OFF. Tracks `desiredAwake` ref + `mounted` ref to prevent async unmount races (immediately calling `sentinel.release()` if unmounted/toggled off before resolution).
  - Attaches `sentinel.addEventListener('release', ...)` to keep UI state synced if the OS releases the lock (e.g., battery saver).
  - Re-acquires on `document` `visibilitychange` when `document.visibilityState === 'visible' && desiredAwake` wrapped in `try/catch`.
  - If `!('wakeLock' in navigator)` or `request('screen')` rejects, renders disabled/status label `Awake N/A` without throwing.

---

## 7. Starter Songs (v1 Seed Data)

### 7.1 `src/content/songs/chamber-of-reflection.md`
- **Title:** Chamber of Reflection | **Artist:** Mac DeMarco | **Status:** `working-on` | **Capo:** `0` | **Tuning:** `Standard (E A D G B E)` | **BPM:** `66`
- **Derived Chords:** `Am7`, `Bm7`, `Cmaj7`, `Em`, `Em7`
- **Strumming:** `Relaxed down-up groove (~66 BPM)`
- **Body:** Intro/Verse/Chorus chord bars `| [Am7]  [Bm7] | [Cmaj7] |` and `| [Am7]  [Bm7] | [Em]  [Em7] |` with brief non-copyrighted cue markers.
- **Starter Tutorials:** Working `https://www.youtube.com/results?...` search links for *Guitar Lessons with Stuart* and *Easy Guitar Tabs*.

### 7.2 `src/content/songs/duvet.md`
- **Title:** Duvet | **Artist:** Bôa | **Status:** `working-on` | **Capo:** `0` | **Tuning:** `Standard (E A D G B E)` | **BPM:** `93`
- **Derived Chords:** `G`, `Bm`, `Em`, `Bm7`, `Em7`
- **Strumming:** `D - D - D - DU - UD - D - DU (or quiet arpeggios on verse)`
- **Body:** Intro/Verse/Pre-Chorus (`| [G]  [Bm] | [Em]  [Bm] |`) and Chorus (`| [Em]  [Bm] | [G] |`, plus `Em7` / `Bm7` variation) with brief non-copyrighted cue markers.
- **Starter Tutorials:** Working `https://www.youtube.com/results?...` search links for *Andy Hillier* and *Marin Music Center*.

---

## 8. Concrete File Plan & Verification Plan

### File Tree
```text
├── .github/workflows/deploy.yml       # Build, test & deploy dist/ to GitHub Pages
├── index.html                         # Zero-flash dark mode script + viewport-fit=cover + /favicon.svg
├── package.json                       # React 18, Vite 5/6, Tailwind v4, React Router 6, Vitest 2 + Testing Library
├── public/
│   ├── CNAME                          # "yaga.xyz"
│   └── favicon.svg                    # Minimal terracotta notebook/pick SVG icon
├── scripts/
│   └── generate-routes.mjs            # Generates flat dist/songs/<slug>.html, dist/about.html, dist/404.html
├── src/
│   ├── main.tsx                       # App mount + BrowserRouter
│   ├── App.tsx                        # Layout shell (Header + Routes)
│   ├── index.css                      # Tailwind v4 @import + Paper Notebook light/dark CSS vars
│   ├── content/songs/
│   │   ├── chamber-of-reflection.md
│   │   └── duvet.md
│   ├── data/
│   │   └── chords.ts                  # CHORD_LIBRARY + getChordVoicings()
│   ├── lib/
│   │   ├── routes.ts                  # Central ROUTES helper
│   │   ├── songParser.ts              # Zero-dependency frontmatter + ChordPro parser + isSafeHttpsUrl
│   │   ├── songs.ts                   # import.meta.glob loader + ALL_SONGS + getSongBySlug
│   │   └── theme.ts                   # Theme state + safe localStorage persistence
│   ├── components/
│   │   ├── Header.tsx                 # yaga.xyz nav + dark mode toggle
│   │   ├── SongCard.tsx               # Mobile-friendly library card
│   │   ├── ChordDiagram.tsx           # 6x5 SVG fretboard renderer
│   │   ├── ChordSheetModal.tsx        # Accessible bottom sheet / dialog + focus trap
│   │   ├── ChordLine.tsx              # Word-boundary-safe inline-flex chord-over-text renderer
│   │   └── PracticeBar.tsx            # Auto-scroll + Screen Wake Lock sticky bar
│   ├── pages/
│   │   ├── SongbookPage.tsx           # Search, filter chips, song list
│   │   ├── SongDetailPage.tsx         # Practice view
│   │   ├── AboutPage.tsx              # Yaga story & future mini-apps placeholder
│   │   └── NotFoundPage.tsx           # Friendly 404 fallback
│   └── test/
│       ├── songParser.test.ts         # Frontmatter, CRLF, inline #, colon-in-quotes, ChordPro, URL safety
│       ├── chords.test.ts             # Voicing invariants (6 strings, 5-fret window, barre bounds)
│       ├── ChordSheetModal.test.tsx   # Fallback message for unknown chord + Escape/close
│       └── songsContent.test.ts       # Validates every .md file parses cleanly, >=1 chord, all chords in CHORD_LIBRARY, safe HTTPS URLs
├── tsconfig.json
└── vite.config.ts
```

### Verification Plan (Required Before Completing Phase 3)
1. **Automated Tests (`npm.cmd test`):**
   - All 4 Vitest suites pass (`songParser.test.ts`, `chords.test.ts`, `ChordSheetModal.test.tsx`, `songsContent.test.ts`).
2. **Production Build & Static Route Generation (`npm.cmd run build`):**
   - `tsc --noEmit`, `vite build`, and `node scripts/generate-routes.mjs` exit 0.
   - Verify `dist/CNAME`, `dist/index.html`, `dist/404.html`, `dist/about.html`, `dist/songs/chamber-of-reflection.html`, and `dist/songs/duvet.html` all exist.
3. **Rendered Headless Browser Verification (`npm.cmd run preview`):**
   - Verify in a real rendered browser at **`360×800`** (minimum mobile width) and **`1280×800`** (desktop):
     - Direct loads (`page.goto`) of `/`, `/songs/chamber-of-reflection`, `/songs/duvet`, and `/about` return HTTP `200`, and `/does-not-exist` renders `NotFoundPage`.
     - Zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`) across all routes and with `ChordSheetModal` open.
     - Interactive checks: search filter + clear `×`, status chips, chord tap -> SVG `<svg>` diagram + voicing toggle + `Escape` close + backdrop close, Dark Mode toggle + `localStorage` persistence across reload, Auto-scroll advances `window.scrollY` and pauses on manual wheel/touch + bottom, Wake Lock handles supported/unsupported without console errors.
4. **Privacy Audit:** Scan `src/`, `index.html`, `public/`, `docs/`, `scripts/`, `.github/`, `package.json`, and `dist/` to confirm zero occurrences of sensitive personal info (last name, email, school name, or location).

---

## Goldfish Review Log (Auto-Fixes Applied)
Four fresh, zero-context Goldfish reviewers audited the initial draft and caught the following issues, which were auto-fixed above:
1. **Static Route 301s & Vite `base`:** Switched `scripts/generate-routes.mjs` to emit flat `.html` files (`dist/songs/<slug>.html`, `dist/about.html`) to avoid GitHub Pages trailing-slash `301` redirects, pinned `base: '/'` in `vite.config.ts`, centralized `ROUTES` in `src/lib/routes.ts`, and documented GitHub Pages HTTPS prerequisites (required for Wake Lock).
2. **WCAG Contrast Failures:** Darkened Light `--muted` from `#78716C` (`4.19:1` fail on `#F3EFE8`) to `#57534E` (`6.6:1+`), and added `--border-strong` (`#A8A29E` / `#57534E`) + `focus-visible` outlines for interactive controls.
3. **iOS Safari & Mobile UX Traps:** Added `viewport-fit=cover` for `env(safe-area-inset-bottom)`, enforced `16px` (`text-base`) on Search `<input>` to stop iOS auto-zoom, changed filter chips to `flex-wrap` at `360px`, added word-boundary grouping in `ChordLine.tsx` so mid-word chords don't break words across lines, and compacted `PracticeBar` speed controls to fit `360px`.
4. **Auto-Scroll & Wake Lock Edge Cases:** Excluded interactive controls (`data-practice-bar`, buttons, links) from `touchstart` pause, paused auto-scroll when `ChordSheetModal` opens, reset fractional accumulator on pause/resume, guarded Wake Lock against async unmount races, and synced `'release'` events + `try/catch` `localStorage`.
5. **Parser, Schema & Readiness Hardening:** Removed duplicate `chords:` frontmatter (now derived automatically from `[Chord]` body tokens), dropped unused `key` field, folded `isSafeHttpsUrl` into `songParser.ts`, replaced a copyrighted example lyric in §5 with a generic cue, specified exact `ChordVoicing` coordinates + all chord voicings, and pinned `package.json` (Tailwind v4, React 18, Router v6, Vitest `jsdom`), `tsconfig.json`, `.github/workflows/deploy.yml`, and `360×800` rendered browser verification.
