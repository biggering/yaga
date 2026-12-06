import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const songsDir = path.join(rootDir, 'src', 'content', 'songs');
const indexHtmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.error(`Missing built entry at ${indexHtmlPath}. Run vite build first.`);
  process.exit(1);
}

const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');

if (!fs.existsSync(songsDir)) {
  console.error(`Missing songs directory at ${songsDir}.`);
  process.exit(1);
}

const songFiles = fs
  .readdirSync(songsDir, { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith('.md'));

const slugPattern = /^[a-z0-9-]+$/;
const songsOutDir = path.join(distDir, 'songs');
fs.mkdirSync(songsOutDir, { recursive: true });

for (const entry of songFiles) {
  const slug = path.basename(entry.name, '.md');
  if (!slugPattern.test(slug)) {
    console.error(`Invalid song filename "${entry.name}". Expected lowercase kebab-case [a-z0-9-]+.md.`);
    process.exit(1);
  }
  const songHtmlPath = path.join(songsOutDir, `${slug}.html`);
  fs.writeFileSync(songHtmlPath, indexHtml, 'utf8');
}

fs.writeFileSync(path.join(distDir, 'about.html'), indexHtml, 'utf8');
fs.writeFileSync(path.join(distDir, '404.html'), indexHtml, 'utf8');

console.log(
  `Generated static routes: ${songFiles.length} song route(s), about.html, and 404.html.`
);
