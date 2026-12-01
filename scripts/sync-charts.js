/**
 * BLACKPINK CRAVE — Automated Daily Chart & Milestone Sync
 * Pulls live Spotify and YouTube streaming data directly from Kworb.net
 * Updates js/data.js automatically.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataFilePath = path.join(__dirname, '../js/data.js');

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
};

async function fetchHtml(url) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  return await res.text();
}

function parseNumber(str) {
  if (!str) return 0;
  const clean = str.replace(/[^0-9]/g, '');
  return parseInt(clean, 10) || 0;
}

async function scrapeKworb() {
  console.log('🔄 Fetching live data from Kworb.net for BLACKPINK...');

  // 1. BLACKPINK Spotify
  const bpSpotifyHtml = await fetchHtml('https://kworb.net/spotify/artist/41MozSoPIsD1dJM0CLPjZF_songs.html');
  const bpRows = bpSpotifyHtml.match(/<tr[\s\S]*?<\/tr>/g) || [];
  
  // Row 1 has Total Streams: <tr><td>Streams</td><td>18,093,776,213</td>...
  const bpStreamsCells = (bpRows[1] || '').match(/<td[^>]*>(.*?)<\/td>/g) || [];
  const bpTotalStreams = parseNumber(bpStreamsCells[1]);

  // Row 2 has Daily Streams: <tr><td>Daily</td><td>3,884,675</td>...
  const bpDailyCells = (bpRows[2] || '').match(/<td[^>]*>(.*?)<\/td>/g) || [];
  const bpDailyStreams = parseNumber(bpDailyCells[1]);

  console.log(`✅ BLACKPINK Spotify: Total = ${bpTotalStreams.toLocaleString()}, Daily = +${bpDailyStreams.toLocaleString()}`);

  // 2. BLACKPINK YouTube
  const bpYtHtml = await fetchHtml('https://kworb.net/youtube/artist/blackpink.html');
  const ytRows = bpYtHtml.match(/<tr[\s\S]*?<\/tr>/g) || [];
  
  // Row 0 has Total Views: 32,266,963,293
  const ytTotalViews = parseNumber((ytRows[0] || '').replace(/<[^>]+>/g, ' '));
  // Row 1 has Current daily avg: 4,985,569
  const ytDailyViews = parseNumber((ytRows[1] || '').replace(/<[^>]+>/g, ' '));

  console.log(`✅ BLACKPINK YouTube: Total = ${ytTotalViews.toLocaleString()}, Daily = +${ytDailyViews.toLocaleString()}`);

  // 3. Member Spotify Stats
  const membersConfig = [
    { key: 'JENNIE', url: 'https://kworb.net/spotify/artist/250b0Wlc5Vk0CoUsaCY84M_songs.html' },
    { key: 'LISA', url: 'https://kworb.net/spotify/artist/5L1lO4eRHmJ7a0Q6csE5cT_songs.html' },
    { key: 'ROSÉ', url: 'https://kworb.net/spotify/artist/3eVa5w3URK5duf6eyVDbu9_songs.html' },
    { key: 'JISOO', url: 'https://kworb.net/spotify/artist/6UZ0ba50XreR4TM8u322gs_songs.html' }
  ];

  const memberStats = {};
  for (const m of membersConfig) {
    try {
      const html = await fetchHtml(m.url);
      const rows = html.match(/<tr[\s\S]*?<\/tr>/g) || [];
      const streamsCells = (rows[1] || '').match(/<td[^>]*>(.*?)<\/td>/g) || [];
      const dailyCells = (rows[2] || '').match(/<td[^>]*>(.*?)<\/td>/g) || [];
      
      memberStats[m.key] = {
        totalStreams: parseNumber(streamsCells[1]),
        dailyGain: parseNumber(dailyCells[1])
      };
      console.log(`✅ ${m.key}: Total = ${memberStats[m.key].totalStreams.toLocaleString()}, Daily = +${memberStats[m.key].dailyGain.toLocaleString()}`);
    } catch (e) {
      console.warn(`⚠️ Warning fetching ${m.key}:`, e.message);
    }
  }

  // 4. Update js/data.js
  if (!fs.existsSync(dataFilePath)) {
    throw new Error(`Data file not found at ${dataFilePath}`);
  }

  let fileContent = fs.readFileSync(dataFilePath, 'utf-8');

  // Format numbers for default config
  const formatB = (num) => (num / 1000000000).toFixed(2) + ' B';
  const formatM = (num) => '+' + (num / 1000000).toFixed(2) + ' M';

  // Update BLACKPINK profile
  if (bpTotalStreams > 0) {
    fileContent = fileContent.replace(
      /("BLACKPINK":\s*\{[\s\S]*?totalStreams:\s*)\d+([\s\S]*?dailyGain:\s*)\d+/,
      `$1${bpTotalStreams}$2${bpDailyStreams}`
    );
  }

  // Update Members profiles
  for (const [key, stats] of Object.entries(memberStats)) {
    if (stats.totalStreams > 0) {
      const regex = new RegExp(`("${key}":\\s*\\{[\\s\\S]*?totalStreams:\\s*)\\d+([\\s\\S]*?dailyGain:\\s*)\\d+`);
      fileContent = fileContent.replace(regex, `$1${stats.totalStreams}$2${stats.dailyGain}`);
    }
  }

  // Update DEFAULT_CONFIG charts totals
  if (bpTotalStreams > 0) {
    fileContent = fileContent.replace(
      /(charts:\s*\{[\s\S]*?totalStreams:\s*)"[^"]+"([\s\S]*?dailyGain:\s*)"[^"]+"/,
      `$1"${formatB(bpTotalStreams)}"$2"${formatM(bpDailyStreams)}"`
    );
  }

  // Add lastSynced timestamp
  const now = new Date().toISOString();
  if (fileContent.includes('lastSynced:')) {
    fileContent = fileContent.replace(/lastSynced:\s*"[^"]*"/, `lastSynced: "${now}"`);
  } else {
    fileContent = fileContent.replace('window.BP_DATA = {', `window.BP_DATA = {\n  lastSynced: "${now}",\n  youtube: {\n    totalViews: ${ytTotalViews},\n    dailyAvg: ${ytDailyViews}\n  },`);
  }

  fs.writeFileSync(dataFilePath, fileContent, 'utf-8');
  console.log(`\n🎉 Sync successfully completed! Data saved to js/data.js at ${now}`);
}

scrapeKworb().catch(err => {
  console.error('❌ Error running Kworb sync:', err);
  process.exit(1);
});
