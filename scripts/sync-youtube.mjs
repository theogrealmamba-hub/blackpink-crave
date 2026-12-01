// ==========================================================================
// BLACKPINK CRAVE — Official YouTube Data API v3 Sync Script
// Pulls:
//   1. User-specified Official MV Playlists (BLACKPINK, JISOO, ROSÉ, LISA)
//   2. All uploads from all 5 official channels (@BLACKPINK, @sooyaaa__,
//      @jennierubyjane, @roses_are_rosie, @wearelloud) including Jennie's MVs
//   3. Dance practices, live stages, behind the scenes & interviews across
//      YouTube channels featuring BLACKPINK or any member.
// ==========================================================================

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_FILE = path.join(ROOT_DIR, 'public', 'data', 'youtube-live.json');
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

const API_KEY = process.env.YOUTUBE_API_KEY;
if (!API_KEY) {
  console.error('❌ Missing YOUTUBE_API_KEY in .env or environment.');
  process.exit(1);
}

const OFFICIAL_MV_PLAYLISTS = [
  { artistId: 'group', artistName: 'BLACKPINK', playlistId: 'PL7aRhEMqaSuTFnmpKikvUZ_AHGQEe83dw' },
  { artistId: 'jisoo', artistName: 'JISOO', playlistId: 'PLkoE_pxi29cCMyQkFZB9sH0s0UkB14H-Y' },
  { artistId: 'rose', artistName: 'ROSÉ', playlistId: 'PL01yu2j2OZBblvhpeaL6IN0t-MD5NquMB' },
  { artistId: 'lisa', artistName: 'LISA', playlistId: 'PL5s8w937Vq664TUPmJC6wFpBnkm8491EM' }
];

const OFFICIAL_CHANNELS = [
  { artistId: 'group', artistName: 'BLACKPINK', handle: '@BLACKPINK', maxPages: 12 },
  { artistId: 'jisoo', artistName: 'JISOO', handle: '@sooyaaa__', maxPages: 5 },
  { artistId: 'jennie', artistName: 'JENNIE', handle: '@jennierubyjane', maxPages: 5 },
  { artistId: 'rose', artistName: 'ROSÉ', handle: '@roses_are_rosie', maxPages: 5 },
  { artistId: 'lisa', artistName: 'LISA', handle: '@wearelloud', maxPages: 5 }
];

// Targeted cross-channel queries for live stages, dance practices, interviews, and BTS
const CROSS_CHANNEL_QUERIES = [
  { q: 'BLACKPINK dance practice', artistId: 'group', artistName: 'BLACKPINK', forceCategory: 'Dance Practice', maxResults: 15 },
  { q: 'BLACKPINK live stage performance Coachella', artistId: 'group', artistName: 'BLACKPINK', forceCategory: 'Live Performance', maxResults: 15 },
  { q: 'BLACKPINK official interview', artistId: 'group', artistName: 'BLACKPINK', forceCategory: 'Interview', maxResults: 15 },
  { q: 'BLACKPINK behind the scenes making film', artistId: 'group', artistName: 'BLACKPINK', forceCategory: 'Behind the Scenes', maxResults: 12 },
  { q: 'JISOO live performance stage', artistId: 'jisoo', artistName: 'JISOO', forceCategory: 'Live Performance', maxResults: 10 },
  { q: 'JISOO interview', artistId: 'jisoo', artistName: 'JISOO', forceCategory: 'Interview', maxResults: 10 },
  { q: 'JENNIE live performance stage Coachella', artistId: 'jennie', artistName: 'JENNIE', forceCategory: 'Live Performance', maxResults: 12 },
  { q: 'JENNIE interview', artistId: 'jennie', artistName: 'JENNIE', forceCategory: 'Interview', maxResults: 10 },
  { q: 'ROSÉ live performance stage', artistId: 'rose', artistName: 'ROSÉ', forceCategory: 'Live Performance', maxResults: 12 },
  { q: 'ROSÉ interview', artistId: 'rose', artistName: 'ROSÉ', forceCategory: 'Interview', maxResults: 10 },
  { q: 'LISA live performance stage', artistId: 'lisa', artistName: 'LISA', forceCategory: 'Live Performance', maxResults: 12 },
  { q: 'LISA dance practice choreography', artistId: 'lisa', artistName: 'LISA', forceCategory: 'Dance Practice', maxResults: 10 },
  { q: 'LISA interview', artistId: 'lisa', artistName: 'LISA', forceCategory: 'Interview', maxResults: 10 }
];

let quotaUnitsUsed = 0;

async function ytFetch(endpoint, params, unitCost = 1) {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${endpoint}`);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  }
  url.searchParams.set('key', API_KEY);

  let attempt = 0;
  while (attempt < 3) {
    attempt++;
    const res = await fetch(url.toString());
    quotaUnitsUsed += unitCost;
    if (res.ok) return res.json();
    const errBody = await res.text();
    if (res.status >= 500 && attempt < 3) {
      await new Promise(r => setTimeout(r, 1000 * attempt));
      continue;
    }
    throw new Error(`YouTube API ${endpoint} failed (${res.status}): ${errBody.slice(0, 300)}`);
  }
}

function parseIsoDuration(iso) {
  if (!iso) return { formatted: '0:00', seconds: 0 };
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return { formatted: '0:00', seconds: 0 };
  const h = parseInt(m[1] || '0', 10);
  const min = parseInt(m[2] || '0', 10);
  const sec = parseInt(m[3] || '0', 10);
  const totalSec = h * 3600 + min * 60 + sec;
  const formatted = h > 0
    ? `${h}:${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
    : `${min}:${String(sec).padStart(2, '0')}`;
  return { formatted, seconds: totalSec };
}

function classifyVideo(title, durationSeconds, channelKey) {
  const t = title || '';
  const isShortClip = durationSeconds > 0 && durationSeconds <= 70;
  const isTeaserOrPromo = /teaser|highlight\s*clip|hits\s+\d|out\s+now|this\s+friday|b-cut|countdown|trailer|preview|#shorts|challenge/i.test(t);
  const isBehind = /behind\s+the\s+scenes|making\s+film|m\/v\s+behind|mv\s+behind|reaction|rehearsal|vlog|diary|episode|ep\.\s*\d|오늘의/i.test(t);
  const isDance = /dance\s+practice|dance\s+performance|choreography|moving\s+ver/i.test(t);
  const isLive = /live\s+stage|live\s+performance|coachella|tour|concert|fancam|in\s+concert|inkigayo|m\s+countdown|music\s+core|the\s+show|jimmy|fallon|kimmel|tiny\s+desk|vevo|acoustic|live\s+clip|special\s+stage|live\s+lounge/i.test(t);
  const isInterview = /interview|q&a|ask\s+anything|vogue|elle|bazaar|gq|rolling\s+stone|billboard|vanity\s+fair|wired|hot\s+ones|chicken\s+shop|puppy\s+interview/i.test(t);
  const isOfficialMv = /(\bm\/v\b|\bmv\b|official\s+(music\s+|short\s+film\s+)?video)/i.test(t) && !isTeaserOrPromo && !isBehind && !isShortClip;

  // Jennie's channel official MVs (e.g., "JENNIE - Mantra (Official Video)")
  if (channelKey === 'jennie' && isOfficialMv) return 'Music Video';
  if (isOfficialMv) return 'Music Video';
  if (isDance) return 'Dance Practice';
  if (isLive) return 'Live Performance';
  if (isInterview) return 'Interview';
  if (isBehind) return 'Behind the Scenes';
  return 'Teaser & Clips';
}

function inferArtist(title, defaultArtistId, defaultArtistName) {
  const related = new Set([defaultArtistId]);
  if (/^\s*JISOO\b|\bJISOO\b/i.test(title)) related.add('jisoo');
  if (/^\s*JENNIE\b|\bJENNIE\b/i.test(title)) related.add('jennie');
  if (/^\s*ROS[EÉ]\b|\bROS[EÉ]\b/i.test(title)) related.add('rose');
  if (/^\s*LISA\b|\bLISA\b/i.test(title)) related.add('lisa');
  if (/\bBLACKPINK\b/i.test(title)) related.add('group');

  let primaryId = defaultArtistId;
  let primaryName = defaultArtistName;
  if (defaultArtistId === 'group') {
    if (/^\s*JISOO\b/i.test(title)) { primaryId = 'jisoo'; primaryName = 'JISOO'; }
    else if (/^\s*JENNIE\b/i.test(title)) { primaryId = 'jennie'; primaryName = 'JENNIE'; }
    else if (/^\s*ROS[EÉ]\b/i.test(title)) { primaryId = 'rose'; primaryName = 'ROSÉ'; }
    else if (/^\s*LISA\b/i.test(title)) { primaryId = 'lisa'; primaryName = 'LISA'; }
  }
  return { artistId: primaryId, artistName: primaryName, relatedArtists: Array.from(related) };
}

async function fetchPlaylistVideoIds(playlistId, maxPages = 5) {
  const ids = [];
  let pageToken = undefined;
  let pages = 0;
  while (pages < maxPages) {
    const plData = await ytFetch('playlistItems', {
      part: 'contentDetails',
      playlistId,
      maxResults: 50,
      pageToken
    });
    for (const entry of plData.items || []) {
      const vid = entry.contentDetails?.videoId;
      if (vid) ids.push(vid);
    }
    pages++;
    pageToken = plData.nextPageToken;
    if (!pageToken) break;
  }
  return ids;
}

async function fetchVideosDetails(videoIds) {
  const results = [];
  for (let i = 0; i < videoIds.length; i += 50) {
    const batch = videoIds.slice(i, i + 50);
    const vData = await ytFetch('videos', {
      part: 'snippet,statistics,contentDetails',
      id: batch.join(',')
    });
    for (const v of vData.items || []) results.push(v);
  }
  return results;
}

function loadPreviousSnapshot() {
  if (!fs.existsSync(OUTPUT_FILE)) return null;
  try {
    return JSON.parse(fs.readFileSync(OUTPUT_FILE, 'utf-8'));
  } catch {
    return null;
  }
}

async function main() {
  console.log('▶ Starting BLACKPINK CRAVE YouTube Sync (Official Playlists + Channels + Cross-Channel)...');
  const prevSnapshot = loadPreviousSnapshot();
  const prevVideosMap = new Map();
  if (prevSnapshot?.mediaItems) {
    for (const pv of prevSnapshot.mediaItems) prevVideosMap.set(pv.youtubeId, pv);
  }

  const videoMetaOverride = new Map(); // youtubeId -> { artistId, artistName, forceCategory, relatedArtists }
  const orderedIds = [];
  const seenIds = new Set();

  const registerId = (id, meta) => {
    if (!id) return;
    if (!seenIds.has(id)) {
      seenIds.add(id);
      orderedIds.push(id);
    }
    const existing = videoMetaOverride.get(id) || { relatedArtists: [] };
    const mergedRelated = Array.from(new Set([...(existing.relatedArtists || []), ...(meta.relatedArtists || [meta.artistId])]));
    videoMetaOverride.set(id, {
      ...existing,
      ...meta,
      relatedArtists: mergedRelated
    });
  };

  // 1. Official MV Playlists provided by user
  for (const pl of OFFICIAL_MV_PLAYLISTS) {
    try {
      const ids = await fetchPlaylistVideoIds(pl.playlistId, 4);
      console.log(`  🎵 Playlist ${pl.artistName} (${pl.playlistId}): ${ids.length} Official MVs`);
      for (const id of ids) {
        registerId(id, {
          artistId: pl.artistId,
          artistName: pl.artistName,
          forceCategory: 'Music Video',
          relatedArtists: [pl.artistId],
          isPlaylistMv: true
        });
      }
    } catch (err) {
      console.error(`  ⚠️ Playlist ${pl.playlistId} failed:`, err.message);
    }
  }

  // 2. All 5 Official Channels
  const channels = {};
  for (const ch of OFFICIAL_CHANNELS) {
    try {
      const chData = await ytFetch('channels', {
        part: 'snippet,statistics,contentDetails',
        forHandle: ch.handle
      });
      const item = chData.items?.[0];
      if (!item) throw new Error(`Channel not found: ${ch.handle}`);

      const uploadsPlaylistId = item.contentDetails.relatedPlaylists.uploads;
      const subscriberCount = Number(item.statistics.subscriberCount || 0);
      const totalViewCount = Number(item.statistics.viewCount || 0);
      const totalVideoCount = Number(item.statistics.videoCount || 0);
      const prevCh = prevSnapshot?.channels?.[ch.artistId];
      const channelDailyGain = prevCh && prevCh.totalViewCount > 0 && totalViewCount >= prevCh.totalViewCount
        ? totalViewCount - prevCh.totalViewCount
        : null;

      const ids = await fetchPlaylistVideoIds(uploadsPlaylistId, ch.maxPages);
      for (const id of ids) {
        if (!videoMetaOverride.has(id)) {
          registerId(id, {
            artistId: ch.artistId,
            artistName: ch.artistName,
            channelKey: ch.artistId,
            relatedArtists: [ch.artistId]
          });
        } else {
          // Ensure channelKey is recorded
          const cur = videoMetaOverride.get(id);
          cur.channelKey = ch.artistId;
        }
      }

      channels[ch.artistId] = {
        artistId: ch.artistId,
        artistName: ch.artistName,
        handle: ch.handle,
        channelId: item.id,
        channelTitle: item.snippet.title,
        channelUrl: `https://www.youtube.com/${ch.handle}`,
        subscriberCount,
        totalViewCount,
        totalVideoCount,
        channelDailyGain,
        scannedVideosCount: ids.length
      };

      console.log(
        `  ✅ ${ch.artistName} (${ch.handle}): ${subscriberCount.toLocaleString('en-US')} subs | ` +
        `${totalViewCount.toLocaleString('en-US')} views | ${ids.length} uploads`
      );
    } catch (err) {
      console.error(`  ⚠️ Channel ${ch.handle} failed:`, err.message);
      if (prevSnapshot?.channels?.[ch.artistId]) {
        channels[ch.artistId] = prevSnapshot.channels[ch.artistId];
      }
    }
  }

  // 3. Cross-channel discovery for Live Stages, Dance Practices, Interviews, Behind the Scenes
  for (const cq of CROSS_CHANNEL_QUERIES) {
    try {
      const sData = await ytFetch('search', {
        part: 'snippet',
        q: cq.q,
        type: 'video',
        maxResults: cq.maxResults,
        order: 'relevance'
      }, 100);
      let added = 0;
      for (const item of sData.items || []) {
        const vid = item.id?.videoId;
        const title = item.snippet?.title || '';
        // Skip obvious fan-edits / reaction / unrelated spam if title doesn't even mention artist
        if (!vid || !/(blackpink|jisoo|jennie|ros[eé]|lisa)/i.test(title)) continue;
        if (!seenIds.has(vid)) {
          registerId(vid, {
            artistId: cq.artistId,
            artistName: cq.artistName,
            forceCategory: cq.forceCategory,
            relatedArtists: [cq.artistId]
          });
          added++;
        }
      }
      console.log(`  🔎 "${cq.q}" -> +${added} new cross-channel videos`);
    } catch (err) {
      console.error(`  ⚠️ Search "${cq.q}" failed:`, err.message);
    }
  }

  // 4. Hydrate full video details & stats in batches of 50
  console.log(`📦 Fetching full metadata & view counts for ${orderedIds.length} unique videos...`);
  const rawVideos = await fetchVideosDetails(orderedIds);

  const allVideos = [];
  for (const v of rawVideos) {
    const title = v.snippet?.title || '';
    const { formatted: duration, seconds: durationSeconds } = parseIsoDuration(v.contentDetails?.duration);
    // Filter out YouTube Shorts (< 61s) from cross-channel search noise unless it's from official MV playlist
    const override = videoMetaOverride.get(v.id) || {};
    if (!override.isPlaylistMv && !override.channelKey && durationSeconds > 0 && durationSeconds < 65) {
      continue;
    }

    const viewCount = Number(v.statistics?.viewCount || 0);
    const likeCount = Number(v.statistics?.likeCount || 0);
    const channelTitle = v.snippet?.channelTitle || '';
    const inferred = inferArtist(title, override.artistId || 'group', override.artistName || 'BLACKPINK');
    const relatedArtists = Array.from(new Set([...(override.relatedArtists || []), ...inferred.relatedArtists]));

    let category = override.forceCategory || classifyVideo(title, durationSeconds, override.channelKey);
    // If from official playlist, always keep as Music Video
    if (override.isPlaylistMv) category = 'Music Video';

    const thumbs = v.snippet?.thumbnails || {};
    const thumbnailUrl = thumbs.maxres?.url || thumbs.standard?.url || thumbs.high?.url || thumbs.medium?.url || '';
    const prevV = prevVideosMap.get(v.id);
    const dailyGain = prevV && prevV.viewCount > 0 && viewCount >= prevV.viewCount
      ? viewCount - prevV.viewCount
      : null;

    allVideos.push({
      id: `yt-${v.id}`,
      youtubeId: v.id,
      youtubeEmbedId: v.id,
      title,
      artistId: override.isPlaylistMv ? override.artistId : inferred.artistId,
      artistName: override.isPlaylistMv ? override.artistName : inferred.artistName,
      relatedArtists,
      channelKey: override.channelKey || null,
      isPlaylistMv: Boolean(override.isPlaylistMv),
      sourceChannel: channelTitle,
      sourceUrl: `https://www.youtube.com/watch?v=${v.id}`,
      thumbnailUrl,
      publishedAt: (v.snippet?.publishedAt || '').slice(0, 10),
      publishedTimestamp: v.snippet?.publishedAt || '',
      duration,
      durationSeconds,
      category,
      viewCount,
      likeCount,
      dailyGain,
      status: 'published'
    });
  }

  // Sort: Official playlist MVs & newest uploads first within categories, or by published date desc
  allVideos.sort((a, b) => new Date(b.publishedTimestamp || b.publishedAt) - new Date(a.publishedTimestamp || a.publishedAt));

  // Build YouTube Charts per artist
  const youtubeCharts = {};
  for (const artistKey of ['group', 'jisoo', 'jennie', 'rose', 'lisa']) {
    const ch = channels[artistKey];
    const artistVideos = allVideos
      .filter(v => v.artistId === artistKey || (v.relatedArtists || []).includes(artistKey))
      .filter(v => v.category === 'Music Video' || v.category === 'Dance Practice' || v.category === 'Live Performance')
      .sort((a, b) => b.viewCount - a.viewCount)
      .slice(0, 15);

    youtubeCharts[artistKey] = {
      artistStats: {
        monthlyListeners: ch ? ch.subscriberCount.toLocaleString('en-US') : 'N/A',
        listenersStatus: 'Subscribers',
        totalFollowers: ch ? `${ch.totalVideoCount.toLocaleString('en-US')} Videos` : 'Official Channel',
        followersStatus: ch?.channelTitle || 'OFFICIAL',
        totalStreams: ch ? ch.totalViewCount.toLocaleString('en-US') : 'N/A',
        streamsToday: ch?.channelDailyGain != null && ch.channelDailyGain > 0
          ? `+${ch.channelDailyGain.toLocaleString('en-US')} Today`
          : 'Total Views'
      },
      dailySongs: artistVideos.map((v, idx) => ({
        rank: `#${idx + 1}`,
        title: v.title,
        youtubeId: v.youtubeId,
        url: v.sourceUrl,
        category: v.category,
        totalStreams: `${v.viewCount.toLocaleString('en-US')} views · ${v.publishedAt}`,
        dailyStreams: v.dailyGain != null && v.dailyGain > 0
          ? `+${v.dailyGain.toLocaleString('en-US')}`
          : v.viewCount.toLocaleString('en-US')
      }))
    };
  }

  // Keep all Music Videos, Dance Practices, Live Performances, Interviews, Behind the Scenes (skip low-view promo teasers)
  const curatedMedia = allVideos.filter(
    v => v.category !== 'Teaser & Clips' || v.viewCount >= 1000000
  );

  const payload = {
    meta: {
      observedAt: new Date().toISOString(),
      quotaUnitsUsed,
      totalVideosSynced: curatedMedia.length,
      totalMusicVideos: curatedMedia.filter(v => v.category === 'Music Video').length
    },
    channels,
    youtubeCharts,
    mediaItems: curatedMedia
  };

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(payload, null, 2));

  console.log(`\n🎉 Synced ${curatedMedia.length} curated videos (${payload.meta.totalMusicVideos} Official MVs) using ${quotaUnitsUsed} / 10,000 quota units!`);
  console.log(`💾 Saved to ${OUTPUT_FILE}`);
}

main().catch(err => {
  console.error('❌ Sync failed:', err);
  process.exit(1);
});
