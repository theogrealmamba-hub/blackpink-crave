import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { db } from '../data/db.js';
import { useYoutubeLiveData, formatCompactNumber } from '../data/liveData.js';

export default function MediaArchivePage() {
  const [searchParams] = useSearchParams();
  const initialVideoId = searchParams.get('video');

  const [selectedArtist, setSelectedArtist] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('music video');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(24);
  const [playingVideoId, setPlayingVideoId] = useState(initialVideoId || null);

  const ytLive = useYoutubeLiveData();
  const mediaItems = useMemo(() => {
    const hiddenMedia = new Set(db.getHiddenIds().media || []);
    const customMedia = (db.getMediaItems() || []).filter(m => !hiddenMedia.has(m.id) && !hiddenMedia.has(m.youtubeId));
    const liveMedia = (ytLive?.mediaItems || []).filter(m => !hiddenMedia.has(m.id) && !hiddenMedia.has(m.youtubeId));
    if (liveMedia.length === 0) return customMedia;

    const customByYoutubeId = new Map();
    for (const cm of customMedia) {
      if (cm.youtubeId) customByYoutubeId.set(cm.youtubeId, cm);
      if (cm.youtubeEmbedId) customByYoutubeId.set(cm.youtubeEmbedId, cm);
    }

    const seenYoutubeIds = new Set();
    const merged = [];
    for (const lm of liveMedia) {
      const override = customByYoutubeId.get(lm.youtubeId) || customMedia.find(c => c.id === lm.id);
      const item = override ? { ...lm, ...override } : lm;
      const ytKey = item.youtubeId || item.id;
      if (!seenYoutubeIds.has(ytKey)) {
        seenYoutubeIds.add(ytKey);
        merged.push(item);
      }
    }
    const extras = customMedia.filter(cm => !seenYoutubeIds.has(cm.youtubeId || cm.youtubeEmbedId || cm.id));
    return [...extras, ...merged];
  }, [ytLive]);

  useEffect(() => {
    if (initialVideoId) {
      setPlayingVideoId(initialVideoId);
      setSelectedCategory('all');
    }
  }, [initialVideoId]);

  const filteredMedia = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mediaItems.filter(m => {
      if (selectedArtist !== 'all') {
        const matchesArtist =
          m.artistId === selectedArtist ||
          (Array.isArray(m.relatedArtists) && m.relatedArtists.includes(selectedArtist));
        if (!matchesArtist) return false;
      }
      if (selectedCategory !== 'all' && !m.category.toLowerCase().includes(selectedCategory.toLowerCase())) {
        return false;
      }
      if (q && !(m.title.toLowerCase().includes(q) || (m.artistName || '').toLowerCase().includes(q) || (m.sourceChannel || '').toLowerCase().includes(q))) {
        return false;
      }
      return true;
    });
  }, [mediaItems, selectedArtist, selectedCategory, searchQuery]);

  const visibleMedia = filteredMedia.slice(0, visibleCount);
  const lastUpdated = ytLive?.meta?.observedAt
    ? new Date(ytLive.meta.observedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })
    : null;

  return (
    <div style={{ padding: '60px 8.5% 100px', maxWidth: '1240px', margin: '0 auto' }}>
      <div className="section-heading" style={{ marginBottom: '28px' }}>
        <div>
          <h2>The complete <em>video archive.</em></h2>
          <p style={{ fontSize: '13px', color: '#c9bfc6', margin: '8px 0 0' }}>
            Music videos, dance practices, live stages, behind-the-scenes, and interviews for BLACKPINK, JISOO, JENNIE, ROSÉ, and LISA.
            {lastUpdated && <span style={{ color: 'var(--pink)', marginLeft: '8px' }}>· Updated {lastUpdated}</span>}
          </p>
        </div>
      </div>

      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid var(--line)',
        paddingBottom: '16px',
        marginBottom: '28px',
        gap: '14px'
      }}>
        <div className="filter-tabs">
          {[
            { id: 'all', label: 'All Artists' },
            { id: 'group', label: 'BLACKPINK' },
            { id: 'jisoo', label: 'JISOO' },
            { id: 'jennie', label: 'JENNIE' },
            { id: 'rose', label: 'ROSÉ' },
            { id: 'lisa', label: 'LISA' }
          ].map(tab => (
            <button
              key={tab.id}
              className={`filter-tab ${selectedArtist === tab.id ? 'selected' : ''}`}
              onClick={() => { setSelectedArtist(tab.id); setVisibleCount(24); }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="filter-tabs">
          {[
            { id: 'music video', label: 'Music Videos' },
            { id: 'all', label: 'All Media' },
            { id: 'dance', label: 'Dance Practice' },
            { id: 'live', label: 'Live Stages' },
            { id: 'behind', label: 'Behind the Scenes' },
            { id: 'interview', label: 'Interviews' }
          ].map(cat => (
            <button
              key={cat.id}
              className={`filter-tab ${selectedCategory === cat.id ? 'selected' : ''}`}
              onClick={() => { setSelectedCategory(cat.id); setVisibleCount(24); }}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Filter videos by title, member, or channel..."
          style={{
            backgroundColor: '#161217',
            border: '1px solid var(--line)',
            color: '#ffffff',
            padding: '9px 14px',
            borderRadius: '6px',
            fontSize: '13px',
            minWidth: '280px',
            outline: 'none'
          }}
        />
        <span style={{ fontSize: '12px', color: '#c9bfc6' }}>
          Showing <strong style={{ color: '#ffffff' }}>{visibleMedia.length}</strong> of <strong style={{ color: 'var(--pink)' }}>{filteredMedia.length}</strong> videos
        </span>
      </div>

      <div className="media-grid">
        {visibleMedia.map((m, idx) => {
          const vidKey = m.youtubeId || m.id;
          const isPlaying = playingVideoId === vidKey || playingVideoId === m.id;

          return (
            <div
              key={m.id}
              className={`media-card ${idx === 0 && visibleMedia.length > 2 ? 'large' : ''}`}
              onClick={() => { if (!isPlaying) setPlayingVideoId(vidKey); }}
              style={{ cursor: isPlaying ? 'default' : 'pointer' }}
            >
              <div className="media-thumb" style={{ position: 'relative', backgroundColor: '#000' }}>
                {isPlaying ? (
                  <iframe
                    title={m.title}
                    src={`https://www.youtube-nocookie.com/embed/${m.youtubeId}?autoplay=1&rel=0`}
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <>
                    <img src={m.thumbnailUrl} alt={m.title} loading="lazy" />
                    <span className="play-icon">▶</span>
                    <span className="media-type">{m.category.toUpperCase()}</span>
                  </>
                )}
              </div>

              <div className="media-meta">
                <div>
                  <h3>{m.title}</h3>
                  <p>
                    {m.artistName} · {m.sourceChannel} ({m.duration})
                    {m.viewCount ? ` · ${formatCompactNumber(m.viewCount)} views` : ''}
                  </p>
                </div>
                {isPlaying ? (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setPlayingVideoId(null); }}
                    style={{
                      fontSize: '11px',
                      color: 'var(--pink)',
                      fontWeight: 700,
                      padding: '4px 8px',
                      border: '1px solid #3a2b36',
                      borderRadius: '4px'
                    }}
                    title="Close player"
                  >
                    ✕
                  </button>
                ) : (
                  <a
                    href={`https://www.youtube.com/watch?v=${m.youtubeId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="external"
                    title="Watch on YouTube"
                  >
                    ↗
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {visibleCount < filteredMedia.length && (
        <div style={{ textAlign: 'center', marginTop: '36px' }}>
          <button
            className="button button-outline"
            onClick={() => setVisibleCount(c => c + 24)}
          >
            Load more videos ({filteredMedia.length - visibleCount} remaining) ↓
          </button>
        </div>
      )}
    </div>
  );
}
