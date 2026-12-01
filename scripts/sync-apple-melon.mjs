// ==========================================================================
// BLACKPINK CRAVE — Live Apple Music (Country-Wise) & Melon Top 100 Sync
// Pulls:
//   1. Live Apple Music & iTunes Country-Wise chart placements per artist
//      (BLACKPINK, JISOO, JENNIE, ROSÉ, LISA)
//   2. Live Melon Top 100 (South Korea) real-time chart positions
// Preserves previous verified data on transient fetch failures.
// ==========================================================================

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const APPLE_OUTPUT = path.join(ROOT_DIR, 'public', 'data', 'apple-live.json');
const MELON_OUTPUT = path.join(ROOT_DIR, 'public', 'data', 'melon-live.json');

const ARTISTS = [
  { key: 'group', name: 'BLACKPINK', kworbSlug: 'blackpink' },
  { key: 'jisoo', name: 'JISOO', kworbSlug: 'jisoo' },
  { key: 'jennie', name: 'JENNIE', kworbSlug: 'jennie' },
  { key: 'rose', name: 'ROSÉ', kworbSlug: 'rose' },
  { key: 'lisa', name: 'LISA', kworbSlug: 'lisa' }
];

function decodeHtml(str) {
  return (str || '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;|&#39;/g, "'")
    .replace(/&Eacute;/g, 'É')
    .replace(/&eacute;/g, 'é')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/<[^>]+>/g, '')
    .trim();
}

function loadJson(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return null;
  }
}

function parseKworbAppleCell(cellHtml) {
  const titleMatch = cellHtml.match(/<div class="wrap"><b>([\s\S]*?)<\/b><\/div>/i);
  if (!titleMatch) return null;
  const rawTitle = decodeHtml(titleMatch[1]);
  const isAlbum = /^Album:\s*/i.test(rawTitle);
  const title = rawTitle.replace(/^Album:\s*/i, '').trim();

  const parseSection = (cls) => {
    const secMatch = cellHtml.match(new RegExp(`<div class="${cls}">([\\s\\S]*?)<\\/div><br><\\/div>|<div class="${cls}">([\\s\\S]*?)<\\/td>`, 'i'));
    // Extract all <div class="..."><a ...>#Rank Country</a> <span class="change24">(+10)</span></div>
    const blockStart = cellHtml.indexOf(`<div class="${cls}">`);
    if (blockStart === -1) return [];
    const otherStart = cellHtml.indexOf(`<div class="${cls === 'app' ? 'itu' : 'app'}">`, blockStart);
    const slice = otherStart !== -1 && otherStart > blockStart
      ? cellHtml.slice(blockStart, otherStart)
      : cellHtml.slice(blockStart);

    const entries = [];
    const entryRegex = /<a href="[^"]*">#(\d+)\s+([^<]+)<\/a>\s*(?:<span class="change24">([^<]*)<\/span>)?/gi;
    let m;
    while ((m = entryRegex.exec(slice)) !== null) {
      entries.push({
        rank: Number(m[1]),
        country: decodeHtml(m[2]),
        change: decodeHtml(m[3] || '')
      });
    }
    return entries;
  };

  const appleMusicCountries = parseSection('app');
  const itunesCountries = parseSection('itu');

  if (appleMusicCountries.length === 0 && itunesCountries.length === 0) return null;

  return {
    title,
    type: isAlbum ? 'Album' : 'Song',
    appleMusicCountries,
    itunesCountries
  };
}

async function syncAppleMusic() {
  console.log('▶ Syncing Live Apple Music Country-Wise Charts...');
  const prev = loadJson(APPLE_OUTPUT);
  const appleMusicDailyCharts = {};
  const allCountriesSet = new Set();

  for (const artist of ARTISTS) {
    try {
      const res = await fetch(`https://kworb.net/itunes/artist/${artist.kworbSlug}.html`, {
        headers: { 'User-Agent': 'Mozilla/5.0' }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();

      const cells = html.match(/<td valign=top width="200">[\s\S]*?<\/td>/gi) || [];
      const items = [];
      for (const cell of cells) {
        const parsed = parseKworbAppleCell(cell);
        if (parsed) items.push(parsed);
      }

      // Focus on Apple Music entries first, fall back to iTunes if none currently in Apple Music top 200
      const appleItems = items.filter(i => i.appleMusicCountries.length > 0);
      const totalAppleCountries = appleItems.reduce((acc, i) => acc + i.appleMusicCountries.length, 0);
      const totalItunesCountries = items.reduce((acc, i) => acc + i.itunesCountries.length, 0);

      let bestRank = null;
      let bestCountry = '';
      for (const it of appleItems) {
        for (const c of it.appleMusicCountries) {
          allCountriesSet.add(c.country);
          if (bestRank === null || c.rank < bestRank) {
            bestRank = c.rank;
            bestCountry = c.country;
          }
        }
      }
      for (const it of items) {
        for (const c of it.itunesCountries) allCountriesSet.add(c.country);
      }

      // Build flat country-wise rows & ranked song rows
      const dailySongs = items.map((it, idx) => {
        const countries = it.appleMusicCountries.length > 0 ? it.appleMusicCountries : it.itunesCountries;
        const sourceLabel = it.appleMusicCountries.length > 0 ? 'Apple Music' : 'iTunes';
        const sorted = [...countries].sort((a, b) => a.rank - b.rank);
        const top = sorted[0];
        const previewList = sorted.slice(0, 4).map(c => `#${c.rank} ${c.country}${c.change ? ` ${c.change}` : ''}`).join(' · ');
        return {
          rank: `#${top.rank}`,
          numericRank: top.rank,
          title: it.type === 'Album' ? `${it.title} (Album)` : it.title,
          type: it.type,
          platformBadge: sourceLabel,
          totalStreams: `${sourceLabel} · ${previewList}`,
          dailyStreams: `${sorted.length} ${sorted.length === 1 ? 'Country' : 'Countries'}`,
          countries: sorted.map(c => ({ ...c, store: sourceLabel }))
        };
      }).sort((a, b) => a.numericRank - b.numericRank);

      appleMusicDailyCharts[artist.key] = {
        artistStats: {
          monthlyListeners: bestRank !== null ? `#${bestRank} Peak` : `${items.length} Charting`,
          listenersStatus: bestCountry ? `Live in ${bestCountry}` : 'Global Storefronts',
          totalFollowers: `${totalAppleCountries} Placements`,
          followersLabel: 'Apple Music Countries',
          followersStatus: `${appleItems.length} Apple Music · ${totalItunesCountries} iTunes`,
          totalStreams: `${items.length} Releases`,
          streamsToday: 'Live Country-Wise'
        },
        dailySongs
      };

      console.log(`  ✅ ${artist.name}: ${appleItems.length} Apple Music items (${totalAppleCountries} country placements), ${items.length} total charting`);
    } catch (err) {
      console.error(`  ⚠️ ${artist.name} Apple Music sync failed:`, err.message);
      if (prev?.appleMusicDailyCharts?.[artist.key]) {
        appleMusicDailyCharts[artist.key] = prev.appleMusicDailyCharts[artist.key];
      }
    }
  }

  const payload = {
    meta: {
      observedAt: new Date().toISOString(),
      countriesCount: allCountriesSet.size,
      status: 'verified'
    },
    availableCountries: Array.from(allCountriesSet).sort(),
    appleMusicDailyCharts
  };

  fs.mkdirSync(path.dirname(APPLE_OUTPUT), { recursive: true });
  fs.writeFileSync(APPLE_OUTPUT, JSON.stringify(payload, null, 2));
  console.log(`💾 Saved Apple Music country-wise data to ${APPLE_OUTPUT}`);
}

async function syncMelon() {
  console.log('\n▶ Syncing Live Melon Top 100 (South Korea)...');
  const prev = loadJson(MELON_OUTPUT);

  try {
    const res = await fetch('https://www.melon.com/chart/index.htm', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'ko-KR,ko;q=0.9,en;q=0.8'
      }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();

    const dateMatch = html.match(/<span class="year">([\d.]+)<\/span>[\s\S]*?<span class="hour">([\d:]+)<\/span>/i);
    const chartTime = dateMatch ? `${dateMatch[1]} ${dateMatch[2]} KST` : new Date().toISOString().slice(0, 10);

    const rows = html.match(/<tr[^>]*class="lst(?:50|100)"[\s\S]*?<\/tr>/gi) || [];
    if (rows.length === 0) throw new Error('No Melon chart rows found');

    const allMatches = [];
    for (const r of rows) {
      const rank = r.match(/<span class="rank\s*">(\d+)<\/span>/i)?.[1];
      const songId = r.match(/data-song-no="(\d+)"/i)?.[1];
      const title = decodeHtml(r.match(/class="ellipsis rank01"[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i)?.[1]);
      const artist = decodeHtml(r.match(/class="ellipsis rank02"[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i)?.[1]);
      const album = decodeHtml(r.match(/class="ellipsis rank03"[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i)?.[1]);

      if (!artist || !rank) continue;

      let artistKey = null;
      if (/(BLACKPINK|블랙핑크)/i.test(artist)) artistKey = 'group';
      else if (/(JISOO|지수)/i.test(artist)) artistKey = 'jisoo';
      else if (/(JENNIE|제니)/i.test(artist)) artistKey = 'jennie';
      else if (/(ROS[EÉ]|로제)/i.test(artist)) artistKey = 'rose';
      else if (/(LISA|리사)/i.test(artist)) artistKey = 'lisa';

      if (artistKey) {
        allMatches.push({
          rank: Number(rank),
          songId,
          title,
          artist,
          album,
          artistKey,
          melonUrl: songId ? `https://www.melon.com/song/detail.htm?songId=${songId}` : 'https://www.melon.com/chart/index.htm'
        });
      }
    }

    const melonDailyCharts = {};
    for (const artist of ARTISTS) {
      const matched = artist.key === 'group'
        ? allMatches // Group view shows all BLACKPINK & member songs currently in Melon Top 100
        : allMatches.filter(m => m.artistKey === artist.key);

      const best = matched[0];
      melonDailyCharts[artist.key] = {
        chartTime,
        artistStats: {
          monthlyListeners: best ? `#${best.rank}` : 'Not in Top 100',
          listenersStatus: best ? `${best.title} · ${chartTime}` : chartTime,
          totalFollowers: `${matched.length} ${matched.length === 1 ? 'Track' : 'Tracks'}`,
          followersLabel: 'In Melon Top 100',
          followersStatus: 'South Korea Real-Time',
          totalStreams: 'Top 100 Chart',
          streamsToday: chartTime
        },
        dailySongs: matched.map(m => ({
          rank: `#${m.rank}`,
          title: `${m.title} — ${m.artist}`,
          url: m.melonUrl,
          totalStreams: `Album: ${m.album} · South Korea Melon Top 100`,
          dailyStreams: `#${m.rank} Peak`
        }))
      };
    }

    const payload = {
      meta: {
        observedAt: new Date().toISOString(),
        chartTime,
        totalRowsScanned: rows.length,
        matchedCount: allMatches.length,
        status: 'verified'
      },
      melonDailyCharts
    };

    fs.mkdirSync(path.dirname(MELON_OUTPUT), { recursive: true });
    fs.writeFileSync(MELON_OUTPUT, JSON.stringify(payload, null, 2));
    console.log(`  ✅ Melon Top 100 (${chartTime}): Scanned ${rows.length} rows -> ${allMatches.length} BLACKPINK/member songs charting!`);
    allMatches.forEach(m => console.log(`     #${m.rank} ${m.title} (${m.artist})`));
  } catch (err) {
    console.error('  ⚠️ Melon sync failed:', err.message);
    if (prev) console.log('  ↩️ Preserving previous verified Melon snapshot.');
  }
}

async function main() {
  await syncAppleMusic();
  await syncMelon();
}

main().catch(err => {
  console.error('❌ Sync failed:', err);
  process.exit(1);
});
