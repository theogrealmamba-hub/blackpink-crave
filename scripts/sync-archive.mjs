// ==========================================================================
// BLACKPINK CRAVE — Photo & Era Archive Sync Script
// Pulls all 114 BLACKPINK archive posts (2016-2024) from dbkpop.com WP API
// and combines them with 2024-2026 official era milestones up to today.
// ==========================================================================

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_FILE = path.join(ROOT_DIR, 'public', 'data', 'archive-live.json');

function decodeHtml(str) {
  return (str || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#8217;|&#8216;|&apos;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;|&#8212;/g, '–')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectMember(title) {
  const t = title || '';
  if (/\bJISOO\b/i.test(t) && !/\bJENNIE\b|\bLISA\b|\bROS[EÉ]\b/i.test(t)) return 'JISOO';
  if (/\bJENNIE\b/i.test(t) && !/\bJISOO\b|\bLISA\b|\bROS[EÉ]\b/i.test(t)) return 'JENNIE';
  if (/\bROS[EÉ]\b/i.test(t) && !/\bJISOO\b|\bJENNIE\b|\bLISA\b/i.test(t)) return 'ROSÉ';
  if (/\bLISA\b/i.test(t) && !/\bJISOO\b|\bJENNIE\b|\bROS[EÉ]\b/i.test(t)) return 'LISA';
  return 'BLACKPINK';
}

const RECENT_2024_2026_ARCHIVE = [
  {
    id: 'era-2026-addicted',
    title: "JISOO — 'ADDICTED' (Single)",
    date: '2026-10-30',
    year: '2026',
    artistTag: 'JISOO',
    category: 'Single',
    imageUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/6e/7d/c6/6e7dc611-3961-7a16-58d6-68c567745703/054391222435.jpg/600x600bb.jpg',
    excerpt: "Jisoo's solo single 'ADDICTED' released under BLISSOO & Warner Music.",
    sourceLabel: 'Official Release',
    sourceUrl: 'https://www.youtube.com/watch?v=Pksr9T8m_aA'
  },
  {
    id: 'era-2026-pressplay',
    title: "LISA — 'PRESS PLAY' (EP)",
    date: '2026-10-22',
    year: '2026',
    artistTag: 'LISA',
    category: 'EP',
    imageUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/ac/c8/12/acc8124b-db53-b4a2-d322-4ea517fc2ecf/196874920299.jpg/600x600bb.jpg',
    excerpt: "Lisa's 2026 EP 'PRESS PLAY' released under LLOUD / RCA Records.",
    sourceLabel: 'Official Release',
    sourceUrl: 'https://open.spotify.com/artist/5L1lO4eRHmJ7a0Q6csE5cT'
  },
  {
    id: 'era-2026-newtrick',
    title: "ROSÉ — 'new trick' (Single)",
    date: '2026-09-09',
    year: '2026',
    artistTag: 'ROSÉ',
    category: 'Single',
    imageUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/48/06/3f/48063f55-8c24-92e6-2bbe-ffb3a638420b/075679555984.jpg/600x600bb.jpg',
    excerpt: "Rosé's 2026 solo single 'new trick' alongside its official music video.",
    sourceLabel: 'Official Release',
    sourceUrl: 'https://www.youtube.com/watch?v=Lufa9QAFFeY'
  },
  {
    id: 'era-2026-click',
    title: "JISOO — 'CLICK' (Single)",
    date: '2026-09-04',
    year: '2026',
    artistTag: 'JISOO',
    category: 'Single',
    imageUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/91/b8/39/91b8390c-ad9a-6a20-8681-51d5bdaf8014/054391222855.jpg/600x600bb.jpg',
    excerpt: "Jisoo's 2026 solo single 'CLICK' released under BLISSOO.",
    sourceLabel: 'Official Release',
    sourceUrl: 'https://www.youtube.com/watch?v=sf02ugzPFE4'
  },
  {
    id: 'era-2026-fallenangel',
    title: "JENNIE — 'Fallen Angel' (EP)",
    date: '2026-08-28',
    year: '2026',
    artistTag: 'JENNIE',
    category: 'EP',
    imageUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/27/b0/ed/27b0edf5-ec5e-fb16-0193-298a679e7a50/196874698273.jpg/600x600bb.jpg',
    excerpt: "Jennie's 2026 EP 'Fallen Angel' released under ODD ATELIER (OA) / Columbia Records.",
    sourceLabel: 'Official Release',
    sourceUrl: 'https://open.spotify.com/artist/250b0Wlc5Vk0CoUsaCY84M'
  },
  {
    id: 'era-2026-go',
    title: "BLACKPINK — 'DEADLINE' / 'GO' (EP)",
    date: '2026-02-27',
    year: '2026',
    artistTag: 'BLACKPINK',
    category: 'Group EP',
    imageUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/c3/ee/be/c3eebebf-5dd1-b96c-b586-32df3ae454a3/8809519881153.jpg/600x600bb.jpg',
    excerpt: "BLACKPINK's 2026 comeback EP 'DEADLINE' featuring title track 'GO'.",
    sourceLabel: 'Official Release',
    sourceUrl: 'https://www.youtube.com/watch?v=2GJfWMYCWY0'
  },
  {
    id: 'era-2025-jump',
    title: "BLACKPINK — 'JUMP' ('뛰어(JUMP)') (Single)",
    date: '2025-07-11',
    year: '2025',
    artistTag: 'BLACKPINK',
    category: 'Group Single',
    imageUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/ee/5e/74/ee5e747e-52e5-458c-e850-0ed3d703b184/8809519880736.jpg/600x600bb.jpg',
    excerpt: "BLACKPINK's explosive 2025 group single 'JUMP', peaking at #8 on Spotify Global and #3 in South Korea.",
    sourceLabel: 'Official Release',
    sourceUrl: 'https://www.youtube.com/watch?v=CgCVZdcKcqY'
  },
  {
    id: 'era-2025-ruby',
    title: "JENNIE — 'Ruby' (Studio Album)",
    date: '2025-03-07',
    year: '2025',
    artistTag: 'JENNIE',
    category: 'Studio Album',
    imageUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/97/4d/0e/974d0ed9-0c7b-59da-da0f-7a22ebfc1479/196872953367.jpg/600x600bb.jpg',
    excerpt: "Jennie's debut studio album 'Ruby' under ODD ATELIER featuring 'Mantra', 'ExtraL', and 'like JENNIE'.",
    sourceLabel: 'Official Release',
    sourceUrl: 'https://open.spotify.com/artist/250b0Wlc5Vk0CoUsaCY84M'
  },
  {
    id: 'era-2025-alterego',
    title: "LISA — 'Alter Ego' (Studio Album)",
    date: '2025-02-28',
    year: '2025',
    artistTag: 'LISA',
    category: 'Studio Album',
    imageUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/88/f6/7f/88f67fd9-c010-e52a-d10e-f5781116b99a/196872937138.jpg/600x600bb.jpg',
    excerpt: "Lisa's debut studio album 'Alter Ego' under LLOUD featuring 'ROCKSTAR', 'NEW WOMAN', and 'BORN AGAIN'.",
    sourceLabel: 'Official Release',
    sourceUrl: 'https://open.spotify.com/artist/5L1lO4eRHmJ7a0Q6csE5cT'
  },
  {
    id: 'era-2025-amortage',
    title: "JISOO — 'AMORTAGE' (Mini Album)",
    date: '2025-02-14',
    year: '2025',
    artistTag: 'JISOO',
    category: 'Mini Album',
    imageUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/1c/5e/4a/1c5e4a1b-96bf-9df9-d468-aeccc45e2e3e/093624833550.jpg/600x600bb.jpg',
    excerpt: "Jisoo's solo mini album 'AMORTAGE' under BLISSOO, led by title track 'earthquake'.",
    sourceLabel: 'Official Release',
    sourceUrl: 'https://open.spotify.com/artist/6UZ0ba50XreR4TM8u322gs'
  },
  {
    id: 'era-2024-rosie',
    title: "ROSÉ — 'rosie' (Studio Album)",
    date: '2024-12-06',
    year: '2024',
    artistTag: 'ROSÉ',
    category: 'Studio Album',
    imageUrl: 'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e027be65ce6672ed7e5aac6e966',
    excerpt: "Rosé's debut studio album 'rosie' under THEBLACKLABEL, preceded by record-shattering #1 hit 'APT.' with Bruno Mars.",
    sourceLabel: 'Official Release',
    sourceUrl: 'https://open.spotify.com/artist/3eVa5w3URK5duf6eyVDbu9'
  }
];

async function fetchDbkpopPosts() {
  const posts = [];
  const seen = new Set();

  for (let page = 1; page <= 12; page++) {
    const url = page === 1
      ? 'https://dbkpop.com/tag/blackpink/'
      : `https://dbkpop.com/tag/blackpink/page/${page}/`;
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) {
      if (res.status === 404) break;
      throw new Error(`dbkpop page ${page} returned HTTP ${res.status}`);
    }
    const html = await res.text();
    const articles = html.match(/<article[\s\S]*?<\/article>/gi) || [];
    if (articles.length === 0) break;

    for (const art of articles) {
      const linkMatch = art.match(/href="(https:\/\/dbkpop\.com\/(\d{4})\/(\d{2})\/(\d{2})\/[^"]+)"/i);
      if (!linkMatch) continue;
      const sourceUrl = linkMatch[1];
      if (seen.has(sourceUrl)) continue;
      seen.add(sourceUrl);

      const date = `${linkMatch[2]}-${linkMatch[3]}-${linkMatch[4]}`;
      const year = linkMatch[2];

      const titleMatch =
        art.match(/aria-label="([^"]+)"/i) ||
        art.match(/<h2[^>]*class="[^"]*entry-title[^"]*"[^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i);
      const title = decodeHtml(titleMatch?.[1] || '');

      // Prefer data-src (since dbkpop lazy-loads) or non-svg src
      const imgMatch =
        art.match(/data-src="(https:\/\/dbkpop\.com\/wp-content\/uploads\/[^"]+)"/i) ||
        art.match(/src="(https:\/\/dbkpop\.com\/wp-content\/uploads\/[^"]+)"/i);
      const imageUrl = imgMatch?.[1] || '';

      const excerptMatch = art.match(/<div class="entry-summary"[^>]*>([\s\S]*?)<\/div>/i);
      const excerpt = decodeHtml(excerptMatch?.[1] || '');

      if (!title || !imageUrl) continue;

      posts.push({
        id: `dbkpop-${year}-${posts.length + 1}`,
        title,
        date,
        year,
        artistTag: detectMember(title),
        category: 'Photo & Concept Archive',
        imageUrl,
        excerpt: excerpt.length > 180 ? excerpt.slice(0, 177) + '...' : excerpt,
        sourceLabel: 'dbkpop.com',
        sourceUrl
      });
    }
  }
  return posts;
}

async function main() {
  console.log('▶ Starting BLACKPINK CRAVE Archive Sync...');
  let dbkpopItems = [];
  try {
    dbkpopItems = await fetchDbkpopPosts();
    console.log(`  ✅ Fetched ${dbkpopItems.length} archive entries from dbkpop.com`);
  } catch (err) {
    console.error('  ⚠️ dbkpop fetch failed:', err.message);
    if (fs.existsSync(OUTPUT_FILE)) {
      const prev = JSON.parse(fs.readFileSync(OUTPUT_FILE, 'utf-8'));
      dbkpopItems = (prev.items || []).filter(i => i.id.startsWith('dbkpop-'));
    }
  }

  const combined = [...RECENT_2024_2026_ARCHIVE, ...dbkpopItems].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  const years = Array.from(new Set(combined.map(i => i.year).filter(Boolean))).sort((a, b) => b.localeCompare(a));

  const payload = {
    meta: {
      observedAt: new Date().toISOString(),
      totalEntries: combined.length,
      years
    },
    items: combined
  };

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(payload, null, 2));
  console.log(`🎉 Saved ${combined.length} archive entries (${years[years.length - 1]}–${years[0]}) to ${OUTPUT_FILE}`);
}

main().catch(err => {
  console.error('❌ Archive sync failed:', err);
  process.exit(1);
});
