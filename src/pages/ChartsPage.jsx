import React, { useState, useMemo } from 'react';
import { db } from '../data/db.js';
import { useYoutubeLiveData, useSpotifyLiveData, useAppleLiveData, useMelonLiveData } from '../data/liveData.js';

export default function ChartsPage() {
  const [platform, setPlatform] = useState('spotify'); // 'spotify', 'apple', 'youtube', 'melon'
  const [artistKey, setArtistKey] = useState('group'); // 'group', 'jisoo', 'jennie', 'rose', 'lisa'
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [previewTrackId, setPreviewTrackId] = useState(null);

  const charts = db.getCharts();
  const ytLive = useYoutubeLiveData();
  const spLive = useSpotifyLiveData();
  const apLive = useAppleLiveData();
  const meLive = useMelonLiveData();

  let activePlatformData = null;
  let platformLabel = 'Spotify Data';
  let themeColor = '#1ed760';

  if (platform === 'spotify') {
    activePlatformData =
      spLive?.spotifyDailyCharts?.[artistKey] ||
      charts.spotifyDailyCharts?.[artistKey] ||
      charts.spotifyDailyCharts?.group;
    platformLabel = 'Spotify Data';
    themeColor = '#1ed760';
  } else if (platform === 'apple') {
    activePlatformData =
      apLive?.appleMusicDailyCharts?.[artistKey] ||
      charts.appleMusicDailyCharts?.[artistKey] ||
      charts.appleMusicDailyCharts?.group;
    platformLabel = 'Apple Music Data';
    themeColor = '#fa2d48';
  } else if (platform === 'melon') {
    activePlatformData = meLive?.melonDailyCharts?.[artistKey] || null;
    platformLabel = 'Melon Top 100';
    themeColor = '#00cd3c';
  } else {
    activePlatformData =
      ytLive?.youtubeCharts?.[artistKey] ||
      charts.youtubeDailyCharts?.[artistKey] ||
      charts.youtubeDailyCharts?.group;
    platformLabel = 'YouTube Data';
    themeColor = '#ff0000';
  }

  const updatedLabel =
    platform === 'youtube' && ytLive?.meta?.observedAt
      ? `Updated ${new Date(ytLive.meta.observedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}`
      : platform === 'spotify' && activePlatformData?.lastUpdated
      ? `Updated ${activePlatformData.lastUpdated}`
      : platform === 'apple' && apLive?.meta?.observedAt
      ? `Updated ${new Date(apLive.meta.observedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}`
      : platform === 'melon' && meLive?.meta?.chartTime
      ? `Updated ${meLive.meta.chartTime}`
      : null;

  const artistPhotos = {
    group: { src: 'https://dbkpop.com/wp-content/uploads/2022/09/Blackpink_Born_Pink_Shut_Down_teaser_all_group-768x1152.jpg', name: 'BLACKPINK' },
    jisoo: { src: 'https://dbkpop.com/wp-content/uploads/2023/03/blackpink_jisoo_me_flower_d-day_poster-768x1152.jpg', name: 'JISOO' },
    jennie: { src: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/97/4d/0e/974d0ed9-0c7b-59da-da0f-7a22ebfc1479/196872953367.jpg/600x600bb.jpg', name: 'JENNIE' },
    rose: { src: 'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e027be65ce6672ed7e5aac6e966', name: 'ROSÉ' },
    lisa: { src: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/88/f6/7f/88f67fd9-c010-e52a-d10e-f5781116b99a/196872937138.jpg/600x600bb.jpg', name: 'LISA' }
  };
  const currentArtistPhoto = artistPhotos[artistKey] || artistPhotos.group;

  const artistStats = activePlatformData?.artistStats || {
    monthlyListeners: '—',
    listenersStatus: 'Live',
    totalFollowers: '—',
    followersStatus: 'LIVE',
    totalStreams: '—',
    streamsToday: 'Live'
  };

  // Country-wise filtering for Spotify (76 countries) and Apple Music
  const regionNames = useMemo(() => {
    try {
      return new Intl.DisplayNames(['en'], { type: 'region' });
    } catch {
      return null;
    }
  }, []);

  const formatCountryLabel = (codeOrName) => {
    if (codeOrName === 'Global') return 'Global';
    if (/^[A-Z]{2}$/.test(codeOrName) && regionNames) {
      try {
        return regionNames.of(codeOrName) || codeOrName;
      } catch {
        return codeOrName;
      }
    }
    return codeOrName;
  };

  const artistCountries = useMemo(() => {
    if (platform === 'spotify') {
      const keys = Object.keys(activePlatformData?.countryPeaks || {});
      return keys.sort((a, b) => {
        if (a === 'Global') return -1;
        if (b === 'Global') return 1;
        return formatCountryLabel(a).localeCompare(formatCountryLabel(b));
      });
    }
    if (platform === 'apple') {
      const set = new Set();
      for (const s of activePlatformData?.dailySongs || []) {
        for (const c of s.countries || []) set.add(c.country);
      }
      return Array.from(set).sort();
    }
    return [];
  }, [platform, activePlatformData]);

  const dailySongs = useMemo(() => {
    const raw = activePlatformData?.dailySongs || [];
    if (platform === 'spotify' && selectedCountry !== 'all') {
      return activePlatformData?.countryPeaks?.[selectedCountry] || [];
    }
    if (platform === 'apple' && selectedCountry !== 'all') {
      return raw
        .map(s => {
          const match = (s.countries || []).find(c => c.country === selectedCountry);
          if (!match) return null;
          return {
            ...s,
            rank: `#${match.rank}`,
            numericRank: match.rank,
            totalStreams: `${match.store || 'Apple Music'} · ${selectedCountry}`,
            dailyStreams: match.change ? `${match.change}` : `#${match.rank}`
          };
        })
        .filter(Boolean)
        .sort((a, b) => a.numericRank - b.numericRank);
    }
    return raw;
  }, [platform, activePlatformData, selectedCountry]);

  return (
    <div style={{ padding: '50px 8.5% 100px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Platform & Artist Controls Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '32px' }}>
        {/* Platform Tabs */}
        <div style={{ display: 'flex', gap: '8px', backgroundColor: '#141115', padding: '6px', borderRadius: '8px', border: '1px solid var(--line)', flexWrap: 'wrap' }}>
          <button
            onClick={() => { setPlatform('spotify'); setSelectedCountry('all'); }}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 700,
              backgroundColor: platform === 'spotify' ? '#1ed760' : 'transparent',
              color: platform === 'spotify' ? '#000000' : '#ffffff',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span>●</span> Spotify
          </button>
          <button
            onClick={() => { setPlatform('apple'); setSelectedCountry('all'); }}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 700,
              backgroundColor: platform === 'apple' ? '#fa2d48' : 'transparent',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span>♫</span> Apple Music
          </button>
          <button
            onClick={() => { setPlatform('youtube'); setSelectedCountry('all'); }}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 700,
              backgroundColor: platform === 'youtube' ? '#ff0000' : 'transparent',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span>▶</span> YouTube
          </button>
          <button
            onClick={() => { setPlatform('melon'); setSelectedCountry('all'); }}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 700,
              backgroundColor: platform === 'melon' ? '#00cd3c' : 'transparent',
              color: platform === 'melon' ? '#000000' : '#ffffff',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            Melon
          </button>
        </div>

        {/* Member Selector Pills */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {[
            { key: 'group', label: 'BLACKPINK' },
            { key: 'jisoo', label: 'JISOO' },
            { key: 'jennie', label: 'JENNIE' },
            { key: 'rose', label: 'ROSÉ' },
            { key: 'lisa', label: 'LISA' }
          ].map(m => (
            <button
              key={m.key}
              onClick={() => { setArtistKey(m.key); setSelectedCountry('all'); }}
              style={{
                padding: '6px 14px',
                borderRadius: '4px',
                fontSize: '11px',
                fontWeight: 600,
                backgroundColor: artistKey === m.key ? 'var(--pink)' : '#181419',
                color: artistKey === m.key ? '#141115' : '#c9bfc6',
                border: artistKey === m.key ? '1px solid var(--pink)' : '1px solid #332731'
              }}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Heading + Selected Artist Portrait */}
      <div style={{ marginBottom: '28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '18px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
          <img
            src={currentArtistPhoto.src}
            alt={currentArtistPhoto.name}
            style={{
              width: '68px',
              height: '68px',
              borderRadius: '10px',
              objectFit: 'cover',
              objectPosition: 'center 20%',
              border: `2px solid ${themeColor}`
            }}
          />
          <div>
            <h1 style={{
              color: themeColor,
              fontFamily: 'var(--sans)',
              fontSize: '28px',
              fontWeight: 800,
              margin: '0 0 4px',
              letterSpacing: '-0.02em'
            }}>
              {platformLabel}
            </h1>
            <h2 style={{
              color: '#ffffff',
              fontFamily: 'var(--sans)',
              fontSize: '20px',
              fontWeight: 700,
              margin: 0
            }}>
              {currentArtistPhoto.name} — Artist Chart
            </h2>
            {updatedLabel && (
              <span style={{ fontSize: '11px', color: '#c9bfc6', display: 'block', marginTop: '4px' }}>
                {updatedLabel}
              </span>
            )}
          </div>
        </div>

        {/* Country Selector for Spotify & Apple Music */}
        {(platform === 'spotify' || platform === 'apple') && artistCountries.length > 0 && (
          <div>
            <label style={{ fontSize: '10px', color: '#a7a7a7', textTransform: 'uppercase', letterSpacing: '.08em', display: 'block', marginBottom: '6px' }}>
              Filter by Country
            </label>
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              style={{
                backgroundColor: '#161416',
                border: '1px solid #352a34',
                color: '#ffffff',
                padding: '8px 14px',
                borderRadius: '6px',
                fontSize: '13px',
                outline: 'none'
              }}
            >
              <option value="all">{platform === 'spotify' ? `Daily Streams (${artistCountries.length} Countries)` : `All Countries (${artistCountries.length})`}</option>
              {artistCountries.map(c => (
                <option key={c} value={c}>{formatCountryLabel(c)}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Top 3 Metric Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '18px',
        marginBottom: '40px'
      }}>
        <div style={{ backgroundColor: '#161416', border: '1px solid #282228', borderRadius: '10px', padding: '24px 28px' }}>
          <span style={{ fontSize: '13px', color: '#a7a7a7', fontWeight: 600, display: 'block', marginBottom: '10px' }}>
            {platform === 'spotify' ? 'Monthly Listeners' : platform === 'apple' ? 'Highest Country Peak' : platform === 'melon' ? 'Highest Chart Rank' : 'Subscribers'}
          </span>
          <div style={{ fontSize: '30px', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', marginBottom: '8px' }}>
            {artistStats.monthlyListeners}
          </div>
          <span style={{ fontSize: '13px', color: themeColor, fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
            ↑ {artistStats.listenersStatus}
          </span>
        </div>

        <div style={{ backgroundColor: '#161416', border: '1px solid #282228', borderRadius: '10px', padding: '24px 28px' }}>
          <span style={{ fontSize: '13px', color: '#a7a7a7', fontWeight: 600, display: 'block', marginBottom: '10px' }}>
            {platform === 'spotify' ? (artistStats.followersLabel || 'Total Followers') : platform === 'apple' ? 'Country Placements' : platform === 'melon' ? 'Charting Songs' : 'Channel Status'}
          </span>
          <div style={{ fontSize: '30px', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', marginBottom: '8px' }}>
            {artistStats.totalFollowers}
          </div>
          <span style={{ fontSize: '13px', color: themeColor, fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
            ↑ {artistStats.followersStatus}
          </span>
        </div>

        <div style={{ backgroundColor: '#161416', border: '1px solid #282228', borderRadius: '10px', padding: '24px 28px' }}>
          <span style={{ fontSize: '13px', color: '#a7a7a7', fontWeight: 600, display: 'block', marginBottom: '10px' }}>
            {platform === 'spotify' ? 'Total Streams' : platform === 'apple' ? 'Charting Releases' : platform === 'melon' ? 'Chart Scope' : 'Total Views'}
          </span>
          <div style={{ fontSize: '30px', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', marginBottom: '8px' }}>
            {artistStats.totalStreams}
          </div>
          <span style={{ fontSize: '13px', color: themeColor, fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
            ↑ {artistStats.streamsToday}
          </span>
        </div>
      </div>

      {/* Section 2: Daily Songs Chart */}
      <div>
        <h2 style={{
          color: '#ffffff',
          fontFamily: 'var(--sans)',
          fontSize: '20px',
          fontWeight: 700,
          margin: '0 0 20px'
        }}>
          {(platform === 'apple' || platform === 'spotify') && selectedCountry !== 'all'
            ? `${formatCountryLabel(selectedCountry)} — Peak Chart`
            : platform === 'melon'
            ? 'Melon Top 100 — Charting Tracks'
            : 'Daily Songs Chart'}
        </h2>

        {platform === 'spotify' && previewTrackId && (
          <div style={{ marginBottom: '20px', backgroundColor: '#161416', border: '1px solid #2a222a', borderRadius: '10px', padding: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#1ed760', letterSpacing: '.08em' }}>SPOTIFY PREVIEW</span>
              <button onClick={() => setPreviewTrackId(null)} style={{ fontSize: '12px', color: '#c9bfc6' }}>✕</button>
            </div>
            <iframe
              title="Spotify Track Preview"
              src={`https://open.spotify.com/embed/track/${previewTrackId}?utm_source=generator&theme=0`}
              width="100%"
              height="80"
              style={{ border: 0, borderRadius: '8px' }}
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            ></iframe>
          </div>
        )}

        {dailySongs.length === 0 ? (
          <div style={{ backgroundColor: '#161416', border: '1px solid #241e24', borderRadius: '8px', padding: '32px', textAlign: 'center', color: '#c9bfc6', fontSize: '14px' }}>
            No tracks currently charting in {platform === 'melon' ? 'Melon Top 100' : 'this view'} for {currentArtistPhoto.name}.
          </div>
        ) : (
          <>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '60px 1fr 160px',
              padding: '10px 20px',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '.08em',
              color: '#8e818a',
              textTransform: 'uppercase'
            }}>
              <span>RANK</span>
              <span>TRACK NAME</span>
              <span style={{ textAlign: 'right' }}>
                {platform === 'youtube' ? 'TOTAL VIEWS' : platform === 'apple' ? (selectedCountry === 'all' ? 'COUNTRIES' : '24H CHANGE') : platform === 'melon' ? 'POSITION' : 'DAILY STREAMS'}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {dailySongs.map((song, idx) => (
                <div
                  key={idx}
                  style={{
                    backgroundColor: '#161416',
                    border: '1px solid #241e24',
                    borderRadius: '8px',
                    padding: '16px 20px',
                    display: 'grid',
                    gridTemplateColumns: '60px 1fr 160px',
                    alignItems: 'center'
                  }}
                >
                  <span style={{ color: themeColor, fontWeight: 800, fontSize: '15px' }}>
                    {song.rank}
                  </span>

                  <div style={{ paddingRight: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      {song.trackId && platform === 'spotify' ? (
                        <button
                          onClick={() => setPreviewTrackId(song.trackId)}
                          style={{ color: '#ffffff', fontWeight: 700, fontSize: '15px', textAlign: 'left', padding: 0 }}
                          title="Play Spotify preview"
                        >
                          {song.title} <span style={{ color: '#1ed760', fontSize: '11px', marginLeft: '4px' }}>▶</span>
                        </button>
                      ) : (song.url || song.spotifyUrl) ? (
                        <a
                          href={song.url || song.spotifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#ffffff', fontWeight: 700, fontSize: '15px', display: 'inline-block' }}
                        >
                          {song.title} <span style={{ color: themeColor, fontSize: '12px' }}>↗</span>
                        </a>
                      ) : (
                        <div style={{ color: '#ffffff', fontWeight: 700, fontSize: '15px' }}>
                          {song.title}
                        </div>
                      )}
                    </div>
                    <div style={{ color: '#8e818a', fontSize: '12px', marginTop: '3px' }}>
                      {song.totalStreams}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', color: '#ffffff', fontWeight: 800, fontSize: '15px' }}>
                    {song.dailyStreams}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
