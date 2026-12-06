import { parseSongMarkdown, type Song, type SongStatus } from './songParser';

const rawModules = import.meta.glob('../content/songs/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const STATUS_PRIORITY: Record<SongStatus, number> = {
  'working-on': 0,
  'want-to-learn': 1,
  'can-play': 2,
};

function loadAllSongs(): Song[] {
  const songs: Song[] = [];
  const seenSlugs = new Set<string>();

  for (const [filePath, rawContent] of Object.entries(rawModules)) {
    const fileName = filePath.split('/').pop() ?? '';
    const slug = fileName.replace(/\.md$/, '');
    if (seenSlugs.has(slug)) {
      throw new Error(`Duplicate song slug detected: "${slug}"`);
    }
    seenSlugs.add(slug);
    songs.push(parseSongMarkdown(rawContent, slug));
  }

  return songs.sort((a, b) => {
    const priorityDiff = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
    if (priorityDiff !== 0) return priorityDiff;
    return a.title.localeCompare(b.title);
  });
}

export const ALL_SONGS: Song[] = loadAllSongs();

export function getSongBySlug(slug: string | undefined): Song | undefined {
  if (!slug) return undefined;
  return ALL_SONGS.find((song) => song.slug === slug);
}
