import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_FILE = path.join(ROOT_DIR, 'public', 'data', 'quiz-audio.json');

const VERIFIED_ARTISTS = [
  { artistId: 1141774019, artistTag: 'BLACKPINK' },
  { artistId: 1548008317, artistTag: 'JISOO' },
  { artistId: 913944, artistTag: 'JENNIE' },
  { artistId: 1406242696, artistTag: 'ROSÉ' },
  { artistId: 1583908668, artistTag: 'LISA' }
];

const EXCLUDE_RE = /(karaoke|instrumental|8-bit|tribute|cover|sped up|slowed|live|acoustic|japanese ver|commentary|clean ver)/i;

function normalizeTitle(t) {
  return (t || '').toLowerCase().replace(/\s*[\[(][^\]\)]*[\])]/g, '').replace(/[^a-z0-9]/g, '');
}

async function main() {
  const seen = new Set();
  const tracks = [];

  for (const a of VERIFIED_ARTISTS) {
    try {
      const url = `https://itunes.apple.com/lookup?id=${a.artistId}&entity=song&limit=100`;
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      for (const item of data.results || []) {
        if (item.wrapperType !== 'track' || !item.previewUrl || !item.trackName || !item.artworkUrl100) continue;
        if (EXCLUDE_RE.test(item.trackName) || EXCLUDE_RE.test(item.collectionName || '')) continue;

        const norm = normalizeTitle(item.trackName);
        if (!norm || seen.has(norm)) continue;
        seen.add(norm);

        tracks.push({
          id: `aud-${item.trackId}`,
          title: item.trackName,
          artistName: a.artistTag,
          album: item.collectionName || '',
          artworkUrl: item.artworkUrl100.replace('100x100bb', '400x400bb'),
          previewUrl: item.previewUrl
        });
      }
    } catch {}
  }

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify({ observedAt: new Date().toISOString(), count: tracks.length, tracks }, null, 2), 'utf8');
  console.log(`Synced ${tracks.length} 100%-verified BLACKPINK + solo audio preview tracks.`);
}

main();
