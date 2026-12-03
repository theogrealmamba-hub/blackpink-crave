import React, { useState, useMemo } from 'react';
import { VERIFIED_RECORDS } from '../data/recordsData.js';
import { db } from '../data/db.js';
import { useYoutubeLiveData, useSpotifyLiveData, formatCompactNumber } from '../data/liveData.js';

const ARTIST_TABS = [
  { id: 'all', label: 'All' },
  { id: 'group', label: 'BLACKPINK' },
  { id: 'jisoo', label: 'JISOO' },
  { id: 'jennie', label: 'JENNIE' },
  { id: 'rose', label: 'ROSÉ' },
  { id: 'lisa', label: 'LISA' }
];

const CATEGORY_TABS = [
  'All Categories',
  'Billboard & UK',
  'Awards & Trophies',
  'Apple Music & iTunes',
  'YouTube & Guinness',
  'Spotify & Streaming',
  'Historic Firsts'
];

export default function RecordsPage() {
  const [selectedArtist, setSelectedArtist] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [searchQuery, setSearchQuery] = useState('');

  const ytLive = useYoutubeLiveData();
  const spLive = useSpotifyLiveData();

  const liveYoutubeBillionClub = useMemo(() => {
    const items = ytLive?.mediaItems || [];
    return items
      .filter(m => Number(m.viewCount || 0) >= 1_000_000_000)
      .sort((a, b) => Number(b.viewCount || 0) - Number(a.viewCount || 0));
  }, [ytLive]);

  const liveSpotifyBillionClub = useMemo(() => {
    const charts = spLive?.spotifyDailyCharts || {};
    const artistKeys = ['group', 'jisoo', 'jennie', 'rose', 'lisa'];
    const seen = new Set();
    const out = [];
    for (const key of artistKeys) {
      for (const song of (charts[key]?.dailySongs || [])) {
        const streams = Number(String(song.totalStreams || '0').replace(/[^0-9]/g, ''));
        if (streams >= 1_000_000_000 && !seen.has(song.trackId)) {
          seen.add(song.trackId);
          out.push({ ...song, artistId: key, numericStreams: streams });
        }
      }
    }
    return out.sort((a, b) => b.numericStreams - a.numericStreams);
  }, [spLive]);

  const filteredRecords = useMemo(() => {
    const hidden = new Set(db.getHiddenIds().records || []);
    const custom = (db.getCustomRecords() || []).filter(r => !hidden.has(r.id));
    const customById = new Map(custom.map(c => [c.id, c]));
    const base = VERIFIED_RECORDS
      .filter(r => !hidden.has(r.id))
      .map(r => customById.get(r.id) || r);
    const extras = custom.filter(c => !VERIFIED_RECORDS.some(r => r.id === c.id));
    const merged = [...extras, ...base];

    const q = searchQuery.trim().toLowerCase();
    return merged.filter(rec => {
      if (selectedArtist !== 'all' && rec.artistId !== selectedArtist) return false;
      if (selectedCategory !== 'All Categories' && rec.category !== selectedCategory) return false;
      if (q && !(
        rec.title.toLowerCase().includes(q) ||
        rec.detail.toLowerCase().includes(q) ||
        rec.metric.toLowerCase().includes(q) ||
        rec.artistName.toLowerCase().includes(q)
      )) {
        return false;
      }
      return true;
    });
  }, [selectedArtist, selectedCategory, searchQuery]);

  return (
    <div style={{ padding: '60px 8.5% 100px', maxWidth: '1240px', margin: '0 auto' }}>
      <div style={{ marginBottom: '36px' }}>
        <span style={{ fontSize: '10px', letterSpacing: '.18em', color: 'var(--pink)', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
          HALL OF MILESTONES
        </span>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(36px, 5vw, 56px)', margin: '0 0 12px', color: '#ffffff' }}>
          Records &amp; <em>Historic Firsts.</em>
        </h1>
        <p style={{ fontSize: '14px', color: '#c9bfc6', margin: 0, maxWidth: '680px', lineHeight: '1.65' }}>
          Verified US Billboard, UK Official Charts, Apple Music &amp; iTunes peaks, major Awards &amp; Trophies, Guinness World Records, and live 1B+ streaming milestones across BLACKPINK and all four soloists.
        </p>
      </div>

      {(liveYoutubeBillionClub.length > 0 || liveSpotifyBillionClub.length > 0) && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '16px',
          marginBottom: '36px'
        }}>
          <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', borderRadius: '8px', padding: '20px 22px' }}>
            <span style={{ fontSize: '10px', letterSpacing: '.14em', color: 'var(--pink)', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '10px' }}>
              YOUTUBE 1 BILLION+ CLUB ({liveYoutubeBillionClub.length})
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
              {liveYoutubeBillionClub.map(v => (
                <div key={v.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', fontSize: '12px', borderBottom: '1px solid #241d24', paddingBottom: '6px' }}>
                  <span style={{ color: '#eee9eb', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.title}</span>
                  <strong style={{ color: 'var(--pink)', flexShrink: 0 }}>{formatCompactNumber(v.viewCount)}</strong>
                </div>
              ))}
            </div>
          </div>

          <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', borderRadius: '8px', padding: '20px 22px' }}>
            <span style={{ fontSize: '10px', letterSpacing: '.14em', color: '#1ed760', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '10px' }}>
              SPOTIFY 1 BILLION+ CLUB ({liveSpotifyBillionClub.length})
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
              {liveSpotifyBillionClub.map(s => (
                <div key={s.trackId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', fontSize: '12px', borderBottom: '1px solid #241d24', paddingBottom: '6px' }}>
                  <span style={{ color: '#eee9eb', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.title}</span>
                  <strong style={{ color: '#1ed760', flexShrink: 0 }}>{formatCompactNumber(s.numericStreams)}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div className="filter-tabs">
            {ARTIST_TABS.map(tab => (
              <button
                key={tab.id}
                type="button"
                className={`filter-tab ${selectedArtist === tab.id ? 'selected' : ''}`}
                onClick={() => setSelectedArtist(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search Billboard, UK, APT., BORN PINK..."
            style={{
              padding: '9px 14px',
              backgroundColor: '#141115',
              border: '1px solid #382c36',
              borderRadius: '6px',
              color: '#ffffff',
              fontSize: '12px',
              minWidth: '240px',
              outline: 'none'
            }}
          />
        </div>

        <div className="filter-tabs">
          {CATEGORY_TABS.map(cat => (
            <button
              key={cat}
              type="button"
              className={`filter-tab ${selectedCategory === cat ? 'selected' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '16px' }}>
        {filteredRecords.map(rec => (
          <article
            key={rec.id}
            style={{
              backgroundColor: '#141115',
              border: '1px solid var(--line)',
              borderRadius: '8px',
              padding: '22px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '10px', letterSpacing: '.14em', color: 'var(--pink)', fontWeight: 700, textTransform: 'uppercase' }}>
                {rec.artistName} · {rec.year}
              </span>
              <span style={{ fontSize: '10px', color: '#9a8e96', border: '1px solid #30262e', padding: '2px 8px', borderRadius: '999px' }}>
                {rec.category}
              </span>
            </div>

            <div style={{ fontFamily: 'var(--serif)', fontSize: '20px', color: '#ffffff', lineHeight: '1.3' }}>
              {rec.title}
            </div>

            <div style={{ fontSize: '12px', fontWeight: 700, color: '#f4a7bb', letterSpacing: '.04em' }}>
              {rec.metric}
            </div>

            <p style={{ fontSize: '13px', color: '#c9bfc6', margin: 0, lineHeight: '1.6' }}>
              {rec.detail}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
