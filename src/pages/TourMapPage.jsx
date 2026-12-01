import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import worldAtlas from 'world-atlas/countries-110m.json';
import { TOUR_MAP_STOPS } from '../data/tourMapData.js';
import { useYoutubeLiveData, formatCompactNumber } from '../data/liveData.js';
import { db } from '../data/db.js';

const MAP_WIDTH = 960;
const MAP_HEIGHT = 480;

export default function TourMapPage() {
  const [selectedArtist, setSelectedArtist] = useState('all');
  const [selectedStopId, setSelectedStopId] = useState('stop-coachella');
  const [hoveredStopId, setHoveredStopId] = useState(null);
  const [playingVideoId, setPlayingVideoId] = useState(null);

  const ytLive = useYoutubeLiveData();

  // Build static SVG country paths once
  const { countries, projection } = useMemo(() => {
    const geo = feature(worldAtlas, worldAtlas.objects.countries);
    const proj = geoNaturalEarth1().fitExtent([[18, 18], [MAP_WIDTH - 18, MAP_HEIGHT - 18]], geo);
    const pathGen = geoPath(proj);
    return {
      projection: proj,
      countries: geo.features.map((f, idx) => ({
        id: f.id || idx,
        d: pathGen(f) || ''
      }))
    };
  }, []);

  const allStops = useMemo(() => {
    const hiddenTour = new Set(db.getHiddenIds().tour || []);
    const custom = (db.getCustomTourStops() || []).filter(s => !hiddenTour.has(s.id));
    const base = TOUR_MAP_STOPS.filter(s => !hiddenTour.has(s.id));
    return [...custom, ...base];
  }, []);

  const filteredStops = useMemo(() => {
    if (selectedArtist === 'all') return allStops;
    return allStops.filter(s => s.artists.includes(selectedArtist));
  }, [allStops, selectedArtist]);

  const activeStop = useMemo(() => {
    return (
      filteredStops.find(s => s.id === selectedStopId) ||
      filteredStops[0] ||
      allStops[0]
    );
  }, [filteredStops, selectedStopId, allStops]);

  // Match real Live Performance / Tour videos from youtube-live.json for the selected city
  const matchedVideos = useMemo(() => {
    const allVids = ytLive?.mediaItems || [];
    if (!activeStop || allVids.length === 0) return [];

    const kws = (activeStop.videoKeywords || []).map(k => k.toLowerCase());
    const directMatches = allVids.filter(v => {
      const title = (v.title || '').toLowerCase();
      const artistMatch =
        selectedArtist === 'all' ||
        v.artistId === selectedArtist ||
        (v.relatedArtists || []).includes(selectedArtist);
      return artistMatch && kws.some(kw => title.includes(kw));
    });

    const sorted = directMatches.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
    if (sorted.length > 0) return sorted.slice(0, 6);

    // Fallback to top Live Performance videos for the selected artist
    return allVids
      .filter(v => v.category === 'Live Performance')
      .slice(0, 4);
  }, [ytLive, activeStop, selectedArtist]);

  const hoveredStop = hoveredStopId ? TOUR_MAP_STOPS.find(s => s.id === hoveredStopId) : null;

  return (
    <div style={{ padding: '50px 6.5% 100px', maxWidth: '1320px', margin: '0 auto' }}>
      {/* Header & Artist Filters */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '20px', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(34px, 4.5vw, 50px)', margin: '0 0 8px', color: '#ffffff' }}>
            World Tour &amp; <em>Festival Map.</em>
          </h1>
          <p style={{ fontSize: '14px', color: '#c9bfc6', margin: 0, maxWidth: '600px' }}>
            Click any city pin to explore landmark stadium tours, festival headliners, and live stage performances.
          </p>
        </div>

        <div className="filter-tabs">
          {[
            { id: 'all', label: 'All Shows' },
            { id: 'group', label: 'BLACKPINK' },
            { id: 'jisoo', label: 'JISOO' },
            { id: 'jennie', label: 'JENNIE' },
            { id: 'rose', label: 'ROSÉ' },
            { id: 'lisa', label: 'LISA' }
          ].map(tab => (
            <button
              key={tab.id}
              className={`filter-tab ${selectedArtist === tab.id ? 'selected' : ''}`}
              onClick={() => {
                setSelectedArtist(tab.id);
                setPlayingVideoId(null);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Layout: Interactive SVG Map + Selected City Drawer */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
        gap: '24px',
        alignItems: 'start'
      }}>
        {/* Left: Dark Editorial SVG World Map */}
        <div style={{
          gridColumn: 'span 1',
          backgroundColor: '#0e0c0f',
          border: '1px solid var(--line)',
          borderRadius: '10px',
          padding: '16px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', padding: '0 6px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--pink)', letterSpacing: '.12em', textTransform: 'uppercase' }}>
              {filteredStops.length} Global Cities
            </span>
            <span style={{ fontSize: '11px', color: '#8e818a' }}>
              Click any pink pin
            </span>
          </div>

          <svg
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            style={{ width: '100%', height: 'auto', display: 'block', backgroundColor: '#090809', borderRadius: '6px' }}
          >
            {/* Countries */}
            <g>
              {countries.map(c => (
                <path
                  key={c.id}
                  d={c.d}
                  fill="#19141a"
                  stroke="#2e242d"
                  strokeWidth={0.6}
                />
              ))}
            </g>

            {/* City Pins */}
            <g>
              {filteredStops.map(stop => {
                const pos = projection(stop.coords);
                if (!pos) return null;
                const [cx, cy] = pos;
                const isSelected = activeStop?.id === stop.id;
                const isHovered = hoveredStopId === stop.id;

                return (
                  <g
                    key={stop.id}
                    transform={`translate(${cx}, ${cy})`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setSelectedStopId(stop.id);
                      setPlayingVideoId(null);
                    }}
                    onMouseEnter={() => setHoveredStopId(stop.id)}
                    onMouseLeave={() => setHoveredStopId(null)}
                  >
                    {/* Outer Glow Ring for Active / Hovered Pin */}
                    {(isSelected || isHovered) && (
                      <circle
                        r={isSelected ? 13 : 10}
                        fill="rgba(241, 182, 204, 0.22)"
                        stroke="rgba(241, 182, 204, 0.7)"
                        strokeWidth={1}
                      />
                    )}
                    {/* Core Pin */}
                    <circle
                      r={isSelected ? 5.5 : 4.2}
                      fill={isSelected ? '#ffffff' : '#F1B6CC'}
                      stroke="#090809"
                      strokeWidth={1.2}
                    />
                    {/* City Label for Active Pin */}
                    {isSelected && (
                      <text
                        y={-12}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="11"
                        fontWeight="700"
                        style={{ textShadow: '0 2px 6px #000', pointerEvents: 'none' }}
                      >
                        {stop.city}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Hover Tooltip Bar */}
          {hoveredStop && (
            <div style={{
              marginTop: '10px',
              padding: '8px 12px',
              backgroundColor: '#161217',
              border: '1px solid #352a34',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#ffffff',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span><strong>{hoveredStop.city}</strong>, {hoveredStop.country}</span>
              <span style={{ color: 'var(--pink)', fontSize: '11px' }}>{hoveredStop.events[0]?.title}</span>
            </div>
          )}

          {/* Quick City Pills */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '14px' }}>
            {filteredStops.map(stop => (
              <button
                key={stop.id}
                onClick={() => {
                  setSelectedStopId(stop.id);
                  setPlayingVideoId(null);
                }}
                style={{
                  fontSize: '11px',
                  padding: '5px 10px',
                  borderRadius: '4px',
                  fontWeight: 600,
                  backgroundColor: activeStop?.id === stop.id ? 'var(--pink)' : '#171317',
                  color: activeStop?.id === stop.id ? '#141115' : '#c9bfc6',
                  border: activeStop?.id === stop.id ? '1px solid var(--pink)' : '1px solid #2e242d'
                }}
              >
                {stop.city}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Selected City Details & Stage Videos */}
        {activeStop && (
          <div style={{
            backgroundColor: '#141115',
            border: '1px solid var(--line)',
            borderRadius: '10px',
            padding: '26px'
          }}>
            <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '.14em', color: 'var(--pink)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
              {activeStop.region} · {activeStop.country}
            </span>
            <h2 style={{ fontFamily: 'var(--serif)', fontSize: '32px', color: '#ffffff', margin: '0 0 6px' }}>
              {activeStop.city}
            </h2>
            <p style={{ fontSize: '12px', color: '#c9bfc6', margin: '0 0 20px' }}>
              Venue(s): <strong style={{ color: '#ffffff' }}>{activeStop.venue}</strong>
            </p>

            {/* Landmark Shows List */}
            <div style={{ marginBottom: '24px' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '.12em', color: '#8e818a', textTransform: 'uppercase', display: 'block', marginBottom: '10px' }}>
                Landmark Performances
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {activeStop.events.map((ev, i) => (
                  <div key={i} style={{
                    backgroundColor: '#1b161d',
                    border: '1px solid #30262e',
                    borderRadius: '6px',
                    padding: '10px 14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px'
                  }}>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>{ev.title}</div>
                      <div style={{ fontSize: '11px', color: 'var(--pink)' }}>{ev.artist}</div>
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#c9bfc6' }}>{ev.year}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Inline Stage Videos from Official Channels */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '.12em', color: 'var(--pink)', textTransform: 'uppercase' }}>
                  Stage &amp; Tour Videos
                </span>
                <Link to="/media" style={{ fontSize: '11px', color: '#c9bfc6' }}>
                  Full Media Library ↗
                </Link>
              </div>

              {playingVideoId && (
                <div style={{ marginBottom: '16px', backgroundColor: '#000', borderRadius: '8px', overflow: 'hidden', border: '1px solid #382c36' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', backgroundColor: '#1a151b' }}>
                    <span style={{ fontSize: '11px', color: 'var(--pink)', fontWeight: 700 }}>NOW PLAYING</span>
                    <button onClick={() => setPlayingVideoId(null)} style={{ fontSize: '12px', color: '#ffffff' }}>✕</button>
                  </div>
                  <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
                    <iframe
                      title="Tour Stage Video"
                      src={`https://www.youtube-nocookie.com/embed/${playingVideoId}?autoplay=1&rel=0`}
                      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {matchedVideos.map(v => (
                  <div
                    key={v.id}
                    onClick={() => setPlayingVideoId(v.youtubeId)}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '96px 1fr',
                      gap: '12px',
                      alignItems: 'center',
                      backgroundColor: '#19141a',
                      border: '1px solid #2e242d',
                      borderRadius: '6px',
                      padding: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ position: 'relative', height: '56px', borderRadius: '4px', overflow: 'hidden', backgroundColor: '#000' }}>
                      <img src={v.thumbnailUrl} alt={v.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
                      <span style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'rgba(0,0,0,0.35)',
                        color: '#ffffff',
                        fontSize: '12px'
                      }}>▶</span>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#ffffff', lineHeight: 1.35, marginBottom: '3px' }}>
                        {v.title}
                      </div>
                      <div style={{ fontSize: '11px', color: '#a79ca3' }}>
                        {v.sourceChannel} · {v.duration}
                        {v.viewCount ? ` · ${formatCompactNumber(v.viewCount)} views` : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
