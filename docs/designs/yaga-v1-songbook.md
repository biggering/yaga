# `yaga.xyz` v1 Design Document — Guitar Songbook

**Status:** Draft (Elephant Phase Complete → Pending Goldfish Reviews)  
**Owner:** Caden (`cacaden2519`)  
**Domain:** `yaga.xyz`  
**Repository:** `biggering/yaga`  

---

## 1. Summary & Goals

`yaga.xyz` is Caden's personal website and sandbox for exploring agentic software development. The name **"Yaga"** comes from a playful term of affection coined by Caden's grandfather, jokingly meaning a young fool who loves golf, fishing, poker, and family hobbies.

For **v1**, `yaga.xyz` launches as a **mobile-first Guitar Songbook** (~90% phone usage while practicing guitar) with a minimal, clean aesthetic inspired by personal notebooks and small personal-app hubs. Songs are managed **chat-first** (stored as Markdown files in the GitHub repository and updated via AI agent commits), keeping v1 fast, database-free, and simple while leaving clean room to grow into a full personal homepage and `/apps/*` mini-apps shelf in later versions.

### Core Goals
1. **Instant Practice Access on Phone:** Open `yaga.xyz` straight into the Songbook Library (`/`), tap a song, and have chords, section progressions/cues, capo/tuning/strumming notes, and favorite YouTube tutorial links readable in one glance with zero horizontal scrolling.
2. **Five Practical v1 Practice Helpers:**
   - **Tap-a-chord fingering diagrams** (tap any chord pill or inline chord in a song to see an SVG fretboard diagram).
   - **Hands-free Auto-scroll** (smooth scrolling with adjustable speed while hands are on the guitar).
   - **Keep Screen Awake** (toggle using the browser Wake Lock API so the phone doesn't dim/lock mid-song).
   - **Practice Notes Box** (collapsible card for strumming pattern, tuning/capo reminders, and transition tips).
   - **Light/Dark Theme Toggle** (defaulting to warm **Paper Notebook** light mode, with an optional **Paper Notebook Night** dark mode persisted locally).
3. **Future-Proof Routing:** Landing at `/` on the Songbook in v1 must not lock us in—adding a personal Home page at `/` and moving the Songbook to `/songs` (or adding `/apps/<name>`) later should require only swapping routes and nav links, with zero changes to song files or components.

### Explicit Non-Goals (YAGNI for v1)
- No in-browser song creation/editing UI or CMS (chat-first via Markdown files in Git).
- No backend server, database, or user authentication.
- No embedded YouTube `<iframe>` players (tutorial cards open YouTube directly in a new tab/app for easy mobile scrubbing and fullscreen).
- No built-in audio tuner, metronome, or live chord transposition in v1.
- No external font CDNs or heavy third-party component libraries.

---

## 2. Privacy & Copyright Guardrails

1. **Strict Personal Privacy (from `AGENTS.md`):** Never publish Caden's last name, email address, school name, or physical location anywhere in the website UI, HTML metadata, or public repository files. Use only first name (`Caden`), GitHub handle (`cacaden2519`), and domain (`yaga.xyz`).
2. **Copyright-Safe Public Song Content:** Because `biggering/yaga` and `yaga.xyz` are public, seeded starter songs in the repo must **not** redistribute verbatim full copyrighted lyric sheets. Instead:
   - Starter songs store accurate chord progressions, section headings (`## Intro`, `## Verse`, `## Chorus`), capo/tuning/BPM metadata, strumming patterns, practice tips, and brief non-infringing section/cue lines (e.g., short 2–4 word anchor cues or beat bars).
   - The ChordPro-style renderer (`[Chord]text`) natively supports full lyrics whenever Caden uses public-domain songs, original songs, or personally supplied text.

---

## 3. Information Architecture & Static Routing

### Routes
| Path | Page | Purpose |
| :--- | :--- | :--- |
| `/` | `SongbookPage` | Default landing page in v1: search bar, status filter chips, and song cards. |
| `/songs/:slug` | `SongDetailPage` | Practice view: metadata, tappable chord strip, practice notes, aligned chords/lyrics, tutorials, and sticky practice bar. |
| `/about` | `AboutPage` | Short story of *Yaga* (`yaga.xyz`), how Caden uses the site, and a clean "Future Mini-Apps" placeholder. |
| `*` (unknown paths) | `NotFoundPage` | Friendly Paper Notebook 404 page with a single tap back to `/`. |

> **Future-proofing note:** If Caden later adds a personal Home page at `/`, `SongbookPage` can move to `/songs` (keeping `/songs/:slug` unchanged so bookmarks never break).

### Tech Stack
- **Framework & Build:** Vite + React 18+ + TypeScript (strict mode).
- **Routing:** `react-router-dom` (`BrowserRouter`) for clean URLs like `/songs/duvet` without `#` hashbangs.
- **Styling:** Tailwind CSS (CSS variables for Light/Dark Paper Notebook theme tokens).
- **Testing:** Vitest (unit & content-integrity tests).
- **Windows Tooling Note:** Local scripts/commands use `npm.cmd` (or standard package.json scripts) because PowerShell script execution policy may block `npm.ps1`.

### Static Hosting & Clean URL Support
- **Target Hosting:** GitHub Pages (with `public/CNAME` containing `yaga.xyz` and GitHub Actions workflow `.github/workflows/deploy.yml` deploying `dist/` on pushes to `main`), or any static host (Cloudflare Pages / Vercel).
- **Direct-Route Fallback Strategy:** Because GitHub Pages serves static files and returns 404 for unknown paths like `/songs/duvet` unless a file exists there:
  1. A post-build Node script (`scripts/generate-routes.mjs`, invoked automatically by `npm run build` via `vite build && node scripts/generate-routes.mjs`) reads all song slugs from `src/content/songs/*.md`, copies `dist/index.html` to `dist/songs/<slug>/index.html` and `dist/about/index.html`, and also writes `dist/404.html` as a copy of `dist/index.html`.
  2. Every valid route serves HTTP 200 directly with zero redirect flicker, and any unknown route falls back cleanly to React Router's `NotFoundPage`.

---

## 4. Visual Design System — Theme #1: Paper Notebook

### Color Tokens (Light & Dark)
Implemented via CSS custom properties on `:root` (light default) and `html.dark` (dark mode):

| Token | Light (`Paper Notebook`) | Dark (`Paper Notebook Night`) | Usage |
| :--- | :--- | :--- | :--- |
| `--bg` | `#FAF8F5` | `#171513` | Page background |
| `--surface` | `#FFFFFF` | `#221F1C` | Cards, sheet modal, sticky bar |
| `--surface-alt` | `#F3EFE8` | `#2C2824` | Metadata strips, strumming box, chord pill alt |
| `--text` | `#1C1917` | `#F5F2EB` | Primary ink / lyrics / headings |
| `--muted` | `#78716C` | `#A8A29E` | Artist names, timestamps, secondary labels |
| `--border` | `#E7E0D6` | `#38332E` | Subtle notebook borders & dividers |
| `--accent` | `#C2410C` | `#FB923C` | Inline chord text, active nav underline |
| `--accent-bg` | `#FFEDD5` | `#431A08` | Tappable chord pill background, active filter chip |
| `--accent-text` | `#9A3412` | `#FDBA74` | Text inside `--accent-bg` pills |
| `--status-working-bg` | `#FFEDD5` | `#431A08` | `Working On` pill background |
| `--status-working-text` | `#9A3412` | `#FDBA74` | `Working On` pill text |
| `--status-ready-bg` | `#DCFCE7` | `#064E3B` | `Can Play` pill background |
| `--status-ready-text` | `#166534` | `#6EE7B7` | `Can Play` pill text |
| `--status-queue-bg` | `#E7E5E4` | `#292524` | `Want to Learn` pill background |
| `--status-queue-text` | `#44403C` | `#D6D3D1` | `Want to Learn` pill text |

### Theme Persistence & Zero-Flash Boot
- Defaults to **Light (Paper Notebook)** on first visit (matching Caden's theme pick).
- Toggling Dark Mode saves `'light'` or `'dark'` in `localStorage` under key `yaga-theme`.
- A tiny inline blocking `<script>` in `index.html` `<head>` checks `localStorage.getItem('yaga-theme')` before React mounts and adds `class="dark"` to `<html>` if `'dark'` is stored, preventing any bright white flash on reload.

### Typography (System Stacks — Zero External Font Requests)
- **Headings (Site title, Song title, Section titles):** `Georgia, Cambria, 'Times New Roman', serif`
- **Body / Lyrics / UI:** `system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` (minimum `16px` for song body text on mobile, `>= 12px` for smallest labels)
- **Chords & Strumming Patterns:** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` (`14px` bold for inline chords so they stay readable at arm's length)

### Mobile-First Ergonomics (360px+ Viewport)
- Single-column reading layout (`max-w-2xl mx-auto px-4`).
- All interactive buttons, chips, and tutorial cards maintain a minimum `44px` touch target height (or `min-h-[44px]`).
- Horizontal overflow strictly prevented on `360px` screens: chord/lyric lines wrap cleanly at word boundaries using `inline-flex flex-col` tokens so a chord always stays glued above its target syllable/beat without breaking mid-chord.
- `SongDetailPage` includes generous bottom padding (`pb-28`) so the sticky bottom `PracticeBar` never covers the last lines or tutorial card.

### Top Navigation Shell
- Compact sticky header (`h-14`):
  - Left: **`yaga.xyz`** brand link (`/`)
  - Right: `Songs` (`/`), `About` (`/about`), and a 44×44px Sun/Moon icon button (`aria-label="Toggle dark mode"`).

---

## 5. Song Data Format & Parser (`src/content/songs/<slug>.md`)

Songs are stored as plain Markdown files with YAML-like frontmatter in `src/content/songs/<slug>.md` (where `<slug>` is lowercase kebab-case matching `[a-z0-9-]+`, e.g., `chamber-of-reflection.md`).

### Frontmatter Schema
```yaml
---
title: "Chamber of Reflection"
artist: "Mac DeMarco"
status: "working-on" # "working-on" | "can-play" | "want-to-learn"
capo: 0 # integer >= 0 (0 renders as "No Capo")
tuning: "Standard (E A D G B E)"
key: "Em" # optional string
bpm: 66 # optional positive integer
strumming: "Relaxed steady down-up groove (~66 BPM)" # optional string
chords:
  - Am7
  - Bm7
  - Cmaj7
  - Em
  - Em7
notes:
  - "Main keyboard riff translates well on guitar using Am7 -> Bm7 -> Cmaj7."
  - "Slide the Am7-style barre shape up 2 frets for a smooth Bm7 transition."
tutorials:
  - title: "Guitar Lessons with Stuart — Chamber of Reflection"
    channel: "Guitar Lessons with Stuart"
    url: "https://www.youtube.com/results?search_query=Chamber+of+Reflection+Mac+DeMarco+guitar+tutorial+Stuart"
    kind: "search" # "video" | "search"
    note: "Shows how to adapt the synth melody & chords to guitar"
---
```

### Body Format (ChordPro-Style Markdown)
Using Markdown `##` headings for sections guarantees zero ambiguity between section headers and `[Chord]` tokens:
- **Section Heading:** `## Intro`, `## Verse`, `## Chorus`, `## Bridge`, etc.
- **Inline Chord + Cue/Lyric Line:** `[Am7]Spend some [Bm7]time away, [Cmaj7]getting ready for...`
- **Instrumental / Bar-Line Progression:** `| [Am7]  [Bm7] | [Cmaj7] |`
- **Blank Line:** Separates stanzas/bars visually within a section.
- **Plain Note Line inside Body (optional):** Any line prefixed with `> ` renders as an italic performance cue inside that section (e.g., `> Palm-mute on the first pass`).

### Build-Time Loading & Browser-Safe Parsing
- `src/lib/songs.ts` loads all files via Vite's `import.meta.glob('../content/songs/*.md', { query: '?raw', import: 'default', eager: true })`.
- `src/lib/songParser.ts` is a small, zero-dependency, browser-safe frontmatter + ChordPro body parser (no Node `fs` or `gray-matter` dependency with Node `Buffer` polyfill issues):
  - Parses scalar strings, numbers, string arrays (`chords`, `notes`), and object arrays (`tutorials`).
  - Validates required fields (`title`, `artist`, `status`, `capo`, `tuning`, `chords`) and throws clear build/test errors on malformed files.
  - Parses each body line into structured tokens: `{ kind: 'section', title }` | `{ kind: 'cue', text }` | `{ kind: 'blank' }` | `{ kind: 'line', segments: Array<{ chord?: string; text: string }> }`.
- `src/lib/urlSafety.ts` enforces `https://` (or `http://` disallowed in favor of `https://`) URL validation so `javascript:` or malformed URLs are never rendered as clickable `href`s.

---

## 6. Feature Specifications

### 6.1 Songbook Library (`/`)
- **Search Input:** Instant case-insensitive filtering across `title`, `artist`, and `chords` (e.g., typing `Bm` surfaces *Duvet*). Includes a clear (`×`) button when non-empty.
- **Status Filter Chips:** Horizontally scrollable single row: `All`, `Working On`, `Can Play`, `Want to Learn` (with counts).
- **Song Cards:** Each card links to `/songs/:slug` and displays:
  - Song title (serif, bold) & artist
  - Status badge (`Working On`, `Can Play`, `Want to Learn`)
  - Compact meta line (`No Capo` / `Capo 2`, `Standard`, `~66 BPM`)
  - Up to 6 chord pills preview (with `+N` if a song has more)
- **Empty State:** Friendly message ("No songs match that filter") with a single-tap "Reset filters" button.

### 6.2 Song Practice Page (`/songs/:slug`)
1. **Header & Metadata:**
   - `← Songbook` back link (`/`)
   - Song title & artist + Status badge
   - Compact pill strip: `Capo` (`No Capo` or `Capo N`), `Tuning`, `Key` (if present), `BPM` (if present)
2. **Chords Used Strip:**
   - Interactive row of chord buttons (`Am7`, `Bm7`, etc.). Tapping any button opens the **Chord Diagram Sheet** for that chord.
3. **Practice Notes Box (Collapsible):**
   - Defaults to **expanded** on desktop and **collapsed-or-compact**? To keep song chords immediately visible on a phone without scrolling past a wall of text, default to **expanded if `strumming` + `notes` is short, or compact summary showing Strumming Pattern + "Notes (2) ▾" toggle**. Spec: show the **Strumming Pattern** always visible in a compact 1-line pill if present, and toggle the bulleted `notes` list open/closed with a 44px header tap target (default open so Caden sees his tips immediately, one tap to collapse).
4. **Chord & Lyric / Cue Sheet:**
   - Each `## Section` renders with a clean uppercase muted section label.
   - Each chord+text line renders inline-flex pairs: chord button directly above its lyric/bar text.
   - Tapping any inline `[Chord]` button also opens the **Chord Diagram Sheet** for that chord!
   - Bar-chart lines (`| [Am7] [Bm7] |`) preserve readable spacing with monospace chord buttons.
5. **Favorite Tutorials Section:**
   - Clean list of tutorial cards showing `title`, `channel`, optional `note`, and an external-link indicator (`Open on YouTube ↗`).
   - All links pass `isSafeHttpsUrl(url)` and render `<a href={url} target="_blank" rel="noopener noreferrer">`.
   - When `kind === 'search'`, display a subtle `YouTube Search` badge so Caden knows it's a starter search link ready to replace with his favorite exact video once he picks one.

### 6.3 Tap-a-Chord Fingering Diagrams (`src/data/chords.ts` + `ChordSheetModal.tsx`)
- **UI Presentation:** Bottom sheet sliding/anchoring at the bottom on mobile (`< 640px`), centered modal on desktop (`>= 640px`), closing via backdrop tap, `×` button, or `Escape` key (`role="dialog"`, `aria-modal="true"`).
- **Data Model:**
  ```ts
  export interface ChordVoicing {
    label?: string; // e.g. "Open Voicing" or "Barre (Fret 2)"
    baseFret: number; // 1 for open position; >= 2 shows fret number label
    frets: [number, number, number, number, number, number]; // Low E to High e; -1 = muted (X), 0 = open (O), >0 = fret relative to nut/baseFret?
    // IMPORTANT: To avoid off-by-one ambiguity, frets[] always stores ABSOLUTE fret numbers (e.g., [5, 7, 5, 5, 5, 5] or [-1, 2, 4, 2, 3, 2]), and baseFret determines the top fret shown in the 5-fret window!
    fingers?: [number, number, number, number, number, number]; // 0 = none, 1..4 = index..pinky
    barre?: { fret: number; fromString: number; toString: number }; // 1 = Low E .. 6 = High e, optional visual bar
  }
  ```
- **Preloaded Library (`src/data/chords.ts`):** Must include full voicings for all chords in the starter songs (`Am7`, `Bm7`, `Cmaj7`, `Em`, `Em7`, `Bm`, `Bmadd11`, `G`, `Gmaj7`, `A`) plus essential beginner chords (`C`, `D`, `E`, `F`, `Am`, `Dm`, `A7`, `D7`, `E7`, `G7`, `Cadd9`, `Dsus4`, `A7sus4`, `Fmaj7`).
- **Voicing Switcher:** When a chord has multiple voicings (e.g., open `Am7` `x02010` vs barre `Am7` `575555`), show small pills inside the sheet so Caden can toggle voicings.
- **Fallback:** If a song uses an unrecognized chord name (e.g., `F#m11`), the chord button still opens the sheet cleanly showing *"Diagram not in library yet for F#m11"* instead of crashing or silently doing nothing.

### 6.4 Sticky Bottom Practice Bar (`src/components/PracticeBar.tsx`)
Fixed at the bottom of `SongDetailPage` with `padding-bottom: env(safe-area-inset-bottom)` so it clears the iOS home indicator:
- **Auto-Scroll Control:**
  - `Play / Pause` toggle button (`▶ Scroll` / `⏸ Pause`).
  - Speed selector (`1x` to `5x` mapped to `12, 22, 34, 48, 64` px/sec).
  - Driven by `requestAnimationFrame` with `deltaTime` clamping (max `100ms` per frame to avoid tab-switch jumps) and a fractional pixel accumulator (`scrollAccumulator += px`) so slow speeds work smoothly even on browsers that truncate fractional `scrollBy` values.
  - **User-Friendly Interrupts:** Automatically pauses when the user manually touches/wheels (`touchstart`, `wheel`) so auto-scroll never fights manual scrolling, and automatically pauses when `window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2`.
- **Keep Screen Awake Control:**
  - `Screen Awake` toggle button (`Wake Lock API`: `navigator.wakeLock.request('screen')`).
  - When toggled ON, acquires the wake lock sentinel and stores it in a ref; automatically re-acquires on `document` `visibilitychange` (when `document.visibilityState === 'visible'`) because mobile browsers release wake locks when switching apps/tabs.
  - Releases the wake lock cleanly when toggled OFF or when navigating away (`useEffect` cleanup).
  - If `'wakeLock' in navigator` is false or the request rejects (e.g., low-power mode or unsupported browser), shows a clear non-intrusive status label (`"Awake N/A"` or subtle inline note) without throwing errors.

---

## 7. Starter Songs (v1 Seed Data)

### 7.1 `src/content/songs/chamber-of-reflection.md`
- **Title:** Chamber of Reflection
- **Artist:** Mac DeMarco
- **Status:** `working-on`
- **Capo:** `0` (No Capo)
- **Tuning:** `Standard (E A D G B E)`
- **Key:** `Em`
- **BPM:** `66`
- **Chords:** `Am7`, `Bm7`, `Cmaj7`, `Em`, `Em7`
- **Strumming:** `Relaxed down-up groove (~66 BPM)`
- **Progression Structure:**
  - Main repeating loop (Verse & Chorus): `| [Am7]  [Bm7] | [Cmaj7] |` followed by `| [Am7]  [Bm7] | [Em]  [Em7] |`
  - Includes short non-copyrighted cue markers showing where chord changes land.
- **Starter Tutorials:** Working `https://www.youtube.com/results?...` search links for *Guitar Lessons with Stuart — Chamber of Reflection* and *Chamber of Reflection Easy Guitar Tabs*.

### 7.2 `src/content/songs/duvet.md`
- **Title:** Duvet
- **Artist:** Bôa
- **Status:** `working-on`
- **Capo:** `0` (No Capo)
- **Tuning:** `Standard (E A D G B E)`
- **Key:** `Bm`
- **BPM:** `93`
- **Chords:** `G`, `Bm`, `Em`, `Bm7`, `Em7`
- **Strumming:** `D - D - D - DU - UD - D - DU (or quiet arpeggios on verse)`
- **Progression Structure:**
  - Intro / Verse / Pre-Chorus: `| [G]  [Bm] | [Em]  [Bm] |`
  - Chorus: `| [Em]  [Bm] | [G] |` (and `| [Em7]  [Bm7] | [G] |` variation)
  - Includes short non-copyrighted cue markers showing section transitions.
- **Starter Tutorials:** Working `https://www.youtube.com/results?...` search links for *Andy Hillier — Duvet Guitar Tutorial* and *Marin Music Center — Duvet (Chords & Solo)*.

---

## 8. Concrete File Plan & Verification Plan

### File Tree
```text
├── .github/workflows/deploy.yml       # Build, test & deploy dist/ to GitHub Pages
├── index.html                         # Zero-flash dark mode script + viewport meta
├── package.json                       # React, Vite, Tailwind, React Router, Vitest
├── public/
│   ├── CNAME                          # "yaga.xyz"
│   └── favicon.svg                    # Minimal terracotta notebook/pick SVG icon
├── scripts/
│   └── generate-routes.mjs            # Generates static /songs/<slug>/index.html, /about/index.html, /404.html
├── src/
│   ├── main.tsx                       # App mount + BrowserRouter
│   ├── App.tsx                        # Layout shell (Header + Routes)
│   ├── index.css                      # Tailwind directives + Paper Notebook light/dark CSS vars
│   ├── content/songs/
│   │   ├── chamber-of-reflection.md
│   │   └── duvet.md
│   ├── data/
│   │   └── chords.ts                  # SVG voicing dictionary (Starter + beginner chords)
│   ├── lib/
│   │   ├── songParser.ts              # Zero-dependency frontmatter + ChordPro parser
│   │   ├── songs.ts                   # import.meta.glob loader + lookup helpers
│   │   ├── theme.ts                   # Theme state + localStorage persistence
│   │   └── urlSafety.ts               # Strict https:// URL validator
│   ├── components/
│   │   ├── Header.tsx                 # yaga.xyz nav + dark mode toggle
│   │   ├── SongCard.tsx               # Mobile-friendly library card
│   │   ├── ChordDiagram.tsx           # 6x5 SVG fretboard renderer
│   │   ├── ChordSheetModal.tsx        # Mobile bottom sheet / desktop dialog
│   │   ├── ChordLine.tsx              # Inline-flex chord-over-text line renderer
│   │   └── PracticeBar.tsx            # Auto-scroll + Screen Wake Lock sticky bar
│   ├── pages/
│   │   ├── SongbookPage.tsx           # Search, filter chips, song list
│   │   ├── SongDetailPage.tsx         # Practice view
│   │   ├── AboutPage.tsx              # Yaga story & future mini-apps placeholder
│   │   └── NotFoundPage.tsx           # Friendly 404 fallback
│   └── test/
│       ├── songParser.test.ts         # Frontmatter, ChordPro, bar-lines, error cases
│       ├── chords.test.ts             # Voicing integrity (6 strings, valid frets)
│       ├── urlSafety.test.ts          # https allowed; javascript:, data:, http rejected
│       └── songsContent.test.ts       # Validates every .md file in src/content/songs/
├── tsconfig.json
└── vite.config.ts
```

### Verification Plan (Required Before Completing Phase 3)
1. **Automated Tests (`npm.cmd test`):**
   - `songParser.test.ts` passes all unit tests (valid song, missing required field throws, inline chords, bar lines, `##` sections, blank lines).
   - `chords.test.ts` verifies every chord in `CHORD_LIBRARY` has 6 frets and valid `baseFret` ranges.
   - `urlSafety.test.ts` confirms `https://` URLs pass while `javascript:`, `data:`, `http://`, and invalid strings are rejected.
   - `songsContent.test.ts` loads every `.md` file in `src/content/songs/`, verifies zero parse errors, verifies every chord listed in `chords` or inline `[Chord]` has a known diagram in `CHORD_LIBRARY`, and verifies every tutorial URL passes `isSafeHttpsUrl`.
2. **Production Build & Static Route Generation (`npm.cmd run build`):**
   - Succeeds cleanly with zero TypeScript errors (`tsc --noEmit` + `vite build` + `node scripts/generate-routes.mjs`).
   - Verify `dist/CNAME`, `dist/index.html`, `dist/404.html`, `dist/about/index.html`, `dist/songs/chamber-of-reflection/index.html`, and `dist/songs/duvet/index.html` all exist.
3. **Browser / Mobile Preview Verification:**
   - Launch Vite preview/dev server and inspect at `375×812` mobile viewport (or inspect DOM/computed layout & interactive flows):
     - `/` renders both songs, search/filter works, zero horizontal overflow.
     - `/songs/chamber-of-reflection` and `/songs/duvet` render chords, notes, tutorials, tap-a-chord SVG modal opens & closes via `Escape` and close button, Dark Mode toggles and persists across reload, Auto-scroll starts/pauses, Wake Lock handles supported/unsupported gracefully.
4. **Privacy Audit:** Scan `src/`, `index.html`, `public/`, and `docs/` to verify zero occurrences of sensitive personal info (last name, email, school name, or location).
