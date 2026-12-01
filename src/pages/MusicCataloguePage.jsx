import React, { useState, useMemo } from 'react';
import { OFFICIAL_SPOTIFY_PLAYLISTS, useSpotifyLiveData } from '../data/liveData.js';
import { db } from '../data/db.js';

const ARTIST_ORDER = [
  { id: 'group', name: 'BLACKPINK', url: 'https://open.spotify.com/artist/41MozSoPIsD1dJM0CLPjZF' },
  { id: 'jisoo', name: 'JISOO', url: 'https://open.spotify.com/artist/6UZ0ba50XreR4TM8u322gs' },
  { id: 'jennie', name: 'JENNIE', url: 'https://open.spotify.com/artist/250b0Wlc5Vk0CoUsaCY84M' },
  { id: 'rose', name: 'ROSÉ', url: 'https://open.spotify.com/artist/3eVa5w3URK5duf6eyVDbu9' },
  { id: 'lisa', name: 'LISA', url: 'https://open.spotify.com/artist/5L1lO4eRHmJ7a0Q6csE5cT' }
];

export default function MusicCataloguePage() {
  const [selectedArtist, setSelectedArtist] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePlaylistKey, setActivePlaylistKey] = useState('group');
  const [previewTrackId, setPreviewTrackId] = useState(null);

  const spLive = useSpotifyLiveData();

  const activePlaylist = OFFICIAL_SPOTIFY_PLAYLISTS.find(p => p.key === activePlaylistKey) || OFFICIAL_SPOTIFY_PLAYLISTS[0];

  // Combine all songs across BLACKPINK & all 4 soloists from their Spotify pages + Admin custom songs
  const allDiscographySongs = useMemo(() => {
    const charts = spLive?.spotifyDailyCharts || {};
    const hiddenSongs = new Set(db.getHiddenIds().songs || []);
    const customSongs = db.getCustomSongs();
    const list = [];

    for (const cs of customSongs) {
      if (!hiddenSongs.has(cs.id)) {
        list.push({
          id: cs.id,
          artistId: cs.artistId || 'group',
          artistName: cs.artistName || 'BLACKPINK',
          title: cs.title,
          trackId: cs.trackId || '',
          spotifyUrl: cs.spotifyUrl || (cs.trackId ? `https://open.spotify.com/track/${cs.trackId}` : 'https://open.spotify.com')
        });
      }
    }

    for (const art of ARTIST_ORDER) {
      const songs = charts[art.id]?.allSongs || charts[art.id]?.dailySongs || [];
      for (const s of songs) {
        const sid = `${art.id}-${s.trackId}`;
        if (hiddenSongs.has(sid) || hiddenSongs.has(s.trackId)) continue;
        list.push({
          id: sid,
          artistId: art.id,
          artistName: art.name,
          title: s.title,
          trackId: s.trackId,
          spotifyUrl: s.spotifyUrl || `https://open.spotify.com/track/${s.trackId}`
        });
      }
    }
    return list;
  }, [spLive]);

  const filteredSongs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allDiscographySongs.filter(s => {
      if (selectedArtist !== 'all' && s.artistId !== selectedArtist) return false;
      if (q && !(s.title.toLowerCase().includes(q) || s.artistName.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [allDiscographySongs, selectedArtist, searchQuery]);

  return (
    <div style={{ padding: '60px 8.5% 100px', maxWidth: '1240px', margin: '0 auto' }}>
      <div className="section-heading" style={{ marginBottom: '28px' }}>
        <div>
          <h2>Complete <em>Discography.</em></h2>
          <p style={{ fontSize: '13px', color: '#c9bfc6', margin: '8px 0 0' }}>
            All songs and official streaming playlists for BLACKPINK, JISOO, JENNIE, ROSÉ, and LISA.
          </p>
        </div>
      </div>

      {/* Official Spotify Playlists Bar */}
      <div style={{
        backgroundColor: '#141115',
        border: '1px solid var(--line)',
        borderRadius: '8px',
        padding: '24px',
        marginBottom: '36px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img
              src={activePlaylist.image}
              alt={activePlaylist.name}
              style={{ width: '44px', height: '44px', borderRadius: '6px', objectFit: 'cover', objectPosition: 'center 20%' }}
            />
            <div>
              <span style={{ fontSize: '10px', color: '#1ed760', fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', display: 'block' }}>
                OFFICIAL SPOTIFY PLAYLISTS
              </span>
              <h3 style={{ fontFamily: 'var(--serif)', fontSize: '20px', color: '#ffffff', margin: 0 }}>
                {activePlaylist.subtitle}
              </h3>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
            {OFFICIAL_SPOTIFY_PLAYLISTS.map(pl => (
              <button
                key={pl.key}
                onClick={() => setActivePlaylistKey(pl.key)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontWeight: 700,
                  backgroundColor: activePlaylistKey === pl.key ? '#1ed760' : '#1b161d',
                  color: activePlaylistKey === pl.key ? '#000000' : '#ffffff',
                  border: activePlaylistKey === pl.key ? '1px solid #1ed760' : '1px solid #352a34'
                }}
              >
                {pl.name}
              </button>
            ))}
            <a
              href={`https://open.spotify.com/playlist/${activePlaylist.playlistId}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '6px 12px',
                borderRadius: '4px',
                fontSize: '11px',
                fontWeight: 600,
                color: '#1ed760',
                border: '1px solid #2b4a35',
                marginLeft: '4px'
              }}
            >
              Open Playlist ↗
            </a>
          </div>
        </div>

        <iframe
          title={activePlaylist.subtitle}
          src={`https://open.spotify.com/embed/playlist/${activePlaylist.playlistId}?utm_source=generator&theme=0`}
          width="100%"
          height="152"
          style={{ border: 0, borderRadius: '8px' }}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        ></iframe>
      </div>

      {/* Filter Tabs & Search */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--line)',
        paddingBottom: '14px',
        marginBottom: '24px',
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
          ].map(btn => (
            <button
              key={btn.id}
              className={`filter-tab ${selectedArtist === btn.id ? 'selected' : ''}`}
              onClick={() => setSelectedArtist(btn.id)}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search any song..."
          style={{
            backgroundColor: '#161217',
            border: '1px solid var(--line)',
            color: '#ffffff',
            padding: '8px 14px',
            borderRadius: '6px',
            fontSize: '13px',
            minWidth: '240px',
            outline: 'none'
          }}
        />
      </div>

      {/* Inline Track Player when previewing a song */}
      {previewTrackId && (
        <div style={{ marginBottom: '22px', backgroundColor: '#161416', border: '1px solid #2a222a', borderRadius: '10px', padding: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#1ed760', letterSpacing: '.08em' }}>NOW PLAYING PREVIEW</span>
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

      {/* Song Count + Artist Page Links */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
        <span style={{ fontSize: '13px', color: '#c9bfc6' }}>
          Showing <strong style={{ color: '#ffffff' }}>{filteredSongs.length}</strong> songs
        </span>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {ARTIST_ORDER.map(art => (
            <a
              key={art.id}
              href={art.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontSize: '11px', color: 'var(--pink)', fontWeight: 600 }}
            >
              {art.name} Spotify ↗
            </a>
          ))}
        </div>
      </div>

      {/* Clean Text-Only Discography List (Song Titles & Links Only — No Pics or Captions) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {filteredSongs.map((song, idx) => (
          <div
            key={`${song.artistId}-${song.trackId}-${idx}`}
            style={{
              backgroundColor: '#151116',
              border: '1px solid #282128',
              borderRadius: '6px',
              padding: '13px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: '220px', flex: 1 }}>
              <span style={{ fontSize: '12px', color: '#8e818a', fontWeight: 700, minWidth: '28px' }}>
                {idx + 1}.
              </span>
              <span style={{ fontSize: '15px', fontWeight: 700, color: '#ffffff' }}>
                {song.title}
              </span>
              <span style={{
                fontSize: '10px',
                fontWeight: 700,
                color: 'var(--pink)',
                backgroundColor: '#211821',
                padding: '2px 8px',
                borderRadius: '4px',
                letterSpacing: '.06em'
              }}>
                {song.artistName}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {song.trackId && (
                <button
                  onClick={() => setPreviewTrackId(song.trackId)}
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#1ed760',
                    border: '1px solid #2b4a35',
                    padding: '5px 10px',
                    borderRadius: '4px'
                  }}
                >
                  ▶ Play
                </button>
              )}
              <a
                href={song.spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#ffffff',
                  border: '1px solid #3a2e38',
                  padding: '5px 12px',
                  borderRadius: '4px'
                }}
              >
                Spotify ↗
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
