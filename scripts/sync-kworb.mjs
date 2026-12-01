// ==========================================================================
// BLACKPINK CRAVE — Kworb Spotify Live Sync Script
// Pulls real Total Streams, Daily Streams, Monthly Listeners, and Top Songs
// for BLACKPINK, JISOO, JENNIE, ROSÉ, and LISA.
// Preserves previous verified values on transient failures (never writes 0).
// ==========================================================================

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_FILE = path.join(ROOT_DIR, 'public', 'data', 'spotify-live.json');
const ENV_FILE = path.join(ROOT_DIR, '.env');

function loadLocalEnv() {
  if (!fs.existsSync(ENV_FILE)) return;
  const lines = fs.readFileSync(ENV_FILE, 'utf-8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = val;
  }
}

loadLocalEnv();

const ARTISTS = [
  {
    key: 'group',
    name: 'BLACKPINK',
    spotifyId: '41MozSoPIsD1dJM0CLPjZF',
    playlistId: '37i9dQZF1DX8kP0ioXjxIA',
    fallbackListeners: '49,240,838',
    fallbackFollowers: '54,100,000'
  },
  {
    key: 'jisoo',
    name: 'JISOO',
    spotifyId: '6UZ0ba50XreR4TM8u322gs',
    playlistId: '4klBnQcZlJ0vzDuGdbbQ5K',
    fallbackListeners: '8,450,120',
    fallbackFollowers: '6,800,000'
  },
  {
    key: 'jennie',
    name: 'JENNIE',
    spotifyId: '250b0Wlc5Vk0CoUsaCY84M',
    playlistId: '37i9dQZF1DWT43b6u5hZFk',
    fallbackListeners: '34,810,490',
    fallbackFollowers: '14,200,000'
  },
  {
    key: 'rose',
    name: 'ROSÉ',
    spotifyId: '3eVa5w3URK5duf6eyVDbu9',
    playlistId: '37i9dQZF1DZ06evO1Sq3v3',
    fallbackListeners: '58,190,400',
    fallbackFollowers: '15,900,000'
  },
  {
    key: 'lisa',
    name: 'LISA',
    spotifyId: '5L1lO4eRHmJ7a0Q6csE5cT',
    playlistId: '37i9dQZF1DX6Qxp9oxHPEB',
    fallbackListeners: '24,890,300',
    fallbackFollowers: '13,400,000'
  }
];

function decodeHtmlEntities(str) {
  return (str || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/<[^>]+>/g, '')
    .trim();
}

function parseNumber(str) {
  const cleaned = String(str || '').replace(/[^0-9]/g, '');
  return cleaned ? Number(cleaned) : 0;
}

function loadPrevious() {
  if (!fs.existsSync(OUTPUT_FILE)) return null;
  try {
    return JSON.parse(fs.readFileSync(OUTPUT_FILE, 'utf-8'));
  } catch {
    return null;
  }
}

async function fetchListenersMap() {
  const map = new Map();
  try {
    const res = await fetch('https://kworb.net/spotify/listeners.html', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    if (!res.ok) return map;
    const html = await res.text();
    const rowRegex = /<tr><td>(\d+)<\/td><td class="text"><div><a href="[^"]*artist\/([a-zA-Z0-9]+)_songs\.html">[^<]*<\/a><\/div><\/td><td>([\d,]+)<\/td><td>([+-]?[\d,]+)<\/td><td>(\d+)<\/td><td[^>]*>([\d,]+)<\/td>/gi;
    let m;
    while ((m = rowRegex.exec(html)) !== null) {
      map.set(m[2], {
        globalRank: m[1],
        monthlyListeners: m[3],
        dailyChange: m[4],
        peakRank: m[5],
        peakListeners: m[6]
      });
    }
  } catch (e) {
    console.warn('⚠️ Could not fetch Kworb listeners.html:', e.message);
  }
  return map;
}

async function fetchSpotifyFollowersMap() {
  const map = new Map();
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!clientId || !clientSecret || clientId.includes('your_')) return map;

  try {
    const tokenRes = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: 'Basic ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64')
      },
      body: 'grant_type=client_credentials'
    });
    if (!tokenRes.ok) return map;
    const { access_token } = await tokenRes.json();

    const ids = ARTISTS.map(a => a.spotifyId).join(',');
    const artRes = await fetch(`https://api.spotify.com/v1/artists?ids=${ids}`, {
      headers: { Authorization: `Bearer ${access_token}` }
    });
    if (!artRes.ok) return map;
    const data = await artRes.json();
    for (const a of data.artists || []) {
      if (a?.id && a?.followers?.total) {
        map.set(a.id, Number(a.followers.total).toLocaleString('en-US'));
      }
    }
  } catch (e) {
    console.warn('⚠️ Spotify Web API followers skipped:', e.message);
  }
  return map;
}

async function fetchArtistCountryPeaks(spotifyId) {
  const countryPeaks = {};
  try {
    const res = await fetch(`https://kworb.net/spotify/artist/${spotifyId}.html`, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    if (!res.ok) return countryPeaks;
    const html = await res.text();

    const thMatch = html.match(/<thead><tr>([\s\S]*?)<\/tr><\/thead>/i);
    if (!thMatch) return countryPeaks;
    const headers = [];
    const thRegex = /<th[^>]*>([\s\S]*?)<\/th>/gi;
    let m;
    while ((m = thRegex.exec(thMatch[1])) !== null) {
      headers.push(decodeHtmlEntities(m[1]));
    }
    // headers: ['Peak Date', 'Title', 'Streams', 'Global', 'PH', 'ID', ...]
    const countryCols = headers.slice(3);

    const tbodyMatch = html.match(/<tbody>([\s\S]*?)<\/tbody>/i);
    if (!tbodyMatch) return countryPeaks;
    const rowRegex = /<tr>([\s\S]*?)<\/tr>/gi;
    let rm;
    while ((rm = rowRegex.exec(tbodyMatch[1])) !== null) {
      const cells = [];
      const tdRegex = /<td[^>]*>([\s\S]*?)<\/td>/gi;
      let cm;
      while ((cm = tdRegex.exec(rm[1])) !== null) {
        cells.push(cm[1]);
      }
      if (cells.length < 4) continue;
      const peakDate = decodeHtmlEntities(cells[0]);
      const trackMatch = cells[1].match(/track\/([a-zA-Z0-9]+)\.html[^>]*>([\s\S]*?)<\/a>/i);
      const trackId = trackMatch ? trackMatch[1] : null;
      const title = trackMatch ? decodeHtmlEntities(trackMatch[2]) : decodeHtmlEntities(cells[1]);
      const chartStreams = decodeHtmlEntities(cells[2]);

      for (let i = 0; i < countryCols.length; i++) {
        const country = countryCols[i];
        const rawRank = decodeHtmlEntities(cells[3 + i] || '');
        const rankNum = parseInt(rawRank, 10);
        if (!country || Number.isNaN(rankNum) || rankNum <= 0) continue;
        if (!countryPeaks[country]) countryPeaks[country] = [];
        countryPeaks[country].push({
          rank: `#${rankNum}`,
          numericRank: rankNum,
          title,
          trackId,
          spotifyUrl: trackId ? `https://open.spotify.com/track/${trackId}` : null,
          totalStreams: `${chartStreams} chart streams · Peak ${peakDate}`,
          dailyStreams: `#${rankNum} Peak`
        });
      }
    }

    for (const c of Object.keys(countryPeaks)) {
      countryPeaks[c].sort((a, b) => a.numericRank - b.numericRank);
    }
  } catch (e) {
    console.warn(`⚠️ Country peaks skipped for ${spotifyId}:`, e.message);
  }
  return countryPeaks;
}

async function fetchArtistKworb(artist, listenersMap, followersMap, prevArtistData) {
  const url = `https://kworb.net/spotify/artist/${artist.spotifyId}_songs.html`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();

  const updatedMatch = html.match(/Last updated:\s*(\d{4}\/\d{2}\/\d{2})/i);
  const lastUpdated = updatedMatch ? updatedMatch[1].replace(/\//g, '-') : new Date().toISOString().slice(0, 10);

  // Summary table: Streams row & Daily row
  const streamsRowMatch = html.match(/<tr><td[^>]*>Streams<\/td><td>([\d,]+)<\/td>/i);
  const dailyRowMatch = html.match(/<tr><td[^>]*>Daily<\/td><td>([\d,]+)<\/td>/i);

  const totalStreamsNum = streamsRowMatch ? parseNumber(streamsRowMatch[1]) : 0;
  const dailyStreamsNum = dailyRowMatch ? parseNumber(dailyRowMatch[1]) : 0;

  if (totalStreamsNum === 0) {
    throw new Error('Parsed 0 total streams from Kworb HTML');
  }

  // Songs table rows
  const songsTableMatch = html.match(/<table[^>]*class="addpos sortable"[^>]*>([\s\S]*?)<\/table>/i);
  const songs = [];
  if (songsTableMatch) {
    const tbody = songsTableMatch[1];
    const trRegex = /<tr><td class="text"><div><a href="https:\/\/open\.spotify\.com\/track\/([a-zA-Z0-9]+)"[^>]*>([\s\S]*?)<\/a><\/div><\/td><td>([\d,]+)<\/td><td>([\d,-]+)<\/td><\/tr>/gi;
    let m;
    while ((m = trRegex.exec(tbody)) !== null) {
      const trackId = m[1];
      const title = decodeHtmlEntities(m[2]);
      const total = parseNumber(m[3]);
      const daily = parseNumber(m[4]);
      if (title && total > 0) {
        songs.push({
          trackId,
          title,
          totalNum: total,
          dailyNum: daily,
          totalFormatted: total.toLocaleString('en-US'),
          dailyFormatted: daily > 0 ? daily.toLocaleString('en-US') : '—'
        });
      }
    }
  }

  // Sort by Daily Streams descending (falling back to Total Streams) for the Daily Songs Chart
  songs.sort((a, b) => (b.dailyNum - a.dailyNum) || (b.totalNum - a.totalNum));

  const listenerInfo = listenersMap.get(artist.spotifyId);
  const monthlyListeners =
    listenerInfo?.monthlyListeners ||
    prevArtistData?.artistStats?.monthlyListeners ||
    'Unavailable';

  const listenersStatus = listenerInfo
    ? `${listenerInfo.dailyChange} Daily · #${listenerInfo.globalRank} Global`
    : 'Live';

  const hasApiFollowers = followersMap.has(artist.spotifyId);
  const totalFollowers = hasApiFollowers
    ? followersMap.get(artist.spotifyId)
    : listenerInfo?.peakListeners || prevArtistData?.artistStats?.totalFollowers || 'Unavailable';

  const followersLabel = hasApiFollowers ? 'Total Followers' : 'Peak Monthly Listeners';
  const followersStatus = hasApiFollowers
    ? 'LIVE'
    : listenerInfo
    ? `Peak #${listenerInfo.peakRank} Global`
    : 'Verified';

  const countryPeaks = await fetchArtistCountryPeaks(artist.spotifyId);

  return {
    lastUpdated,
    totalStreamsNum,
    dailyStreamsNum,
    artistStats: {
      monthlyListeners,
      listenersStatus,
      totalFollowers,
      followersLabel,
      followersStatus,
      totalStreams: totalStreamsNum.toLocaleString('en-US'),
      streamsToday: `+${dailyStreamsNum.toLocaleString('en-US')} Today`
    },
    dailySongs: songs.slice(0, 25).map((s, idx) => ({
      rank: `#${idx + 1}`,
      title: s.title,
      trackId: s.trackId,
      spotifyUrl: `https://open.spotify.com/track/${s.trackId}`,
      totalStreams: `${s.totalFormatted} total streams`,
      dailyStreams: s.dailyFormatted
    })),
    allSongs: songs.map((s) => ({
      title: s.title,
      trackId: s.trackId,
      spotifyUrl: `https://open.spotify.com/track/${s.trackId}`
    })),
    countryPeaks
  };
}

async function main() {
  console.log('▶ Starting BLACKPINK CRAVE Kworb Spotify Sync...');
  const prev = loadPrevious();
  const [listenersMap, followersMap] = await Promise.all([
    fetchListenersMap(),
    fetchSpotifyFollowersMap()
  ]);

  const spotifyDailyCharts = {};
  let latestDate = '';

  for (const artist of ARTISTS) {
    const prevArtistData = prev?.spotifyDailyCharts?.[artist.key];
    try {
      const data = await fetchArtistKworb(artist, listenersMap, followersMap, prevArtistData);
      spotifyDailyCharts[artist.key] = {
        artistStats: data.artistStats,
        dailySongs: data.dailySongs,
        allSongs: data.allSongs,
        countryPeaks: data.countryPeaks,
        lastUpdated: data.lastUpdated,
        playlistId: artist.playlistId,
        spotifyArtistId: artist.spotifyId
      };
      if (data.lastUpdated > latestDate) latestDate = data.lastUpdated;
      console.log(
        `  ✅ ${artist.name}: ${data.artistStats.totalStreams} total (${data.artistStats.streamsToday}) | ` +
        `Listeners: ${data.artistStats.monthlyListeners} | ${data.dailySongs.length} daily tracks (${data.lastUpdated})`
      );
    } catch (err) {
      console.error(`  ⚠️ ${artist.name} Kworb sync failed:`, err.message);
      if (prevArtistData) {
        spotifyDailyCharts[artist.key] = prevArtistData;
      }
    }
  }

  const groupChart = spotifyDailyCharts.group;
  const payload = {
    meta: {
      observedAt: new Date().toISOString(),
      kworbUpdatedDate: latestDate || new Date().toISOString().slice(0, 10),
      status: 'verified'
    },
    summary: groupChart ? {
      totalSpotifyStreams: `${(parseNumber(groupChart.artistStats.totalStreams) / 1e9).toFixed(2)} B`,
      dailyGainSpotify: `+${(parseNumber(groupChart.artistStats.streamsToday) / 1e6).toFixed(2)} M`,
      monthlyListeners: groupChart.artistStats.monthlyListeners
    } : null,
    spotifyDailyCharts
  };

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(payload, null, 2));
  console.log(`\n🎉 Saved live Kworb Spotify data to ${OUTPUT_FILE}`);
}

main().catch(err => {
  console.error('❌ Kworb sync failed:', err);
  process.exit(1);
});
