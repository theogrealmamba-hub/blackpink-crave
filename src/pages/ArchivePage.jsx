import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useArchiveLiveData } from '../data/liveData.js';
import { db } from '../data/db.js';

export default function ArchivePage() {
  const archiveLive = useArchiveLiveData();
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedArtist, setSelectedArtist] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(24);

  const items = useMemo(() => {
    const hiddenArchive = new Set(db.getHiddenIds().archive || []);
    const custom = (db.getCustomArchive() || []).filter(i => !hiddenArchive.has(i.id));
    const live = (archiveLive?.items || []).filter(i => !hiddenArchive.has(i.id));
    return [...custom, ...live].sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [archiveLive]);

  const years = useMemo(() => {
    return Array.from(new Set(items.map(i => i.year).filter(Boolean))).sort((a, b) => b.localeCompare(a));
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter(item => {
      if (selectedYear !== 'all' && item.year !== selectedYear) return false;
      if (selectedArtist !== 'all' && item.artistTag !== selectedArtist) return false;
      if (q && !(item.title.toLowerCase().includes(q) || (item.excerpt || '').toLowerCase().includes(q))) {
        return false;
      }
      return true;
    });
  }, [items, selectedYear, selectedArtist, searchQuery]);

  const visibleItems = filteredItems.slice(0, visibleCount);

  return (
    <div style={{ padding: '60px 8.5% 100px', maxWidth: '1240px', margin: '0 auto' }}>
      <div className="section-heading" style={{ marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(36px, 4.5vw, 52px)', margin: '0 0 8px', color: '#ffffff' }}>
            The BLACKPINK <em>Archive.</em>
          </h1>
          <p style={{ fontSize: '14px', color: '#c9bfc6', margin: 0, maxWidth: '640px' }}>
            Concept photos, pictorials, teasers, and comeback eras from 2016 to today.
          </p>
        </div>
        <Link to="/media" className="button button-outline">
          Video Library <span>↗</span>
        </Link>
      </div>

      {/* Artist Filter Pills */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '14px',
        marginBottom: '16px'
      }}>
        <div className="filter-tabs">
          {['all', 'BLACKPINK', 'JISOO', 'JENNIE', 'ROSÉ', 'LISA'].map(tag => (
            <button
              key={tag}
              className={`filter-tab ${selectedArtist === tag ? 'selected' : ''}`}
              onClick={() => { setSelectedArtist(tag); setVisibleCount(24); }}
            >
              {tag === 'all' ? 'All Members' : tag}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search archive..."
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

      {/* Year Filter Pills */}
      <div className="filter-tabs" style={{ marginBottom: '28px', borderBottom: '1px solid var(--line)', paddingBottom: '14px' }}>
        <button
          className={`filter-tab ${selectedYear === 'all' ? 'selected' : ''}`}
          onClick={() => { setSelectedYear('all'); setVisibleCount(24); }}
        >
          All Years
        </button>
        {years.map(yr => (
          <button
            key={yr}
            className={`filter-tab ${selectedYear === yr ? 'selected' : ''}`}
            onClick={() => { setSelectedYear(yr); setVisibleCount(24); }}
          >
            {yr}
          </button>
        ))}
      </div>

      {/* Count */}
      <div style={{ marginBottom: '20px', fontSize: '12px', color: '#c9bfc6' }}>
        Showing <strong style={{ color: '#ffffff' }}>{visibleItems.length}</strong> of <strong style={{ color: 'var(--pink)' }}>{filteredItems.length}</strong> archive entries
      </div>

      {/* Photo & Era Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
        gap: '22px'
      }}>
        {visibleItems.map((item) => (
          <div
            key={item.id}
            style={{
              backgroundColor: '#141115',
              border: '1px solid var(--line)',
              borderRadius: '8px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div style={{ height: '220px', overflow: 'hidden', backgroundColor: '#0e0c0f', borderBottom: '1px solid var(--line)' }}>
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%', display: 'block' }}
                />
              </div>

              <div style={{ padding: '18px 20px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', gap: '8px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '.12em', color: 'var(--pink)', textTransform: 'uppercase' }}>
                    {item.artistTag}
                  </span>
                  <span style={{ fontSize: '11px', color: '#a79ca3' }}>{item.date}</span>
                </div>

                <h2 style={{ fontFamily: 'var(--serif)', fontSize: '19px', color: '#ffffff', margin: '0 0 10px', lineHeight: 1.35 }}>
                  {item.title}
                </h2>

                {item.excerpt && (
                  <p style={{ fontSize: '12px', color: '#c9bfc6', lineHeight: '1.6', margin: '0 0 16px' }}>
                    {item.excerpt}
                  </p>
                )}
              </div>
            </div>

            <div style={{ padding: '0 20px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: '11px', color: 'var(--pink)', fontWeight: 700 }}
              >
                View ↗
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {visibleCount < filteredItems.length && (
        <div style={{ textAlign: 'center', marginTop: '36px' }}>
          <button
            className="button button-outline"
            onClick={() => setVisibleCount(c => c + 24)}
          >
            Load more archive entries ({filteredItems.length - visibleCount} remaining) ↓
          </button>
        </div>
      )}

      {/* Single Attribution Footer in Bottom Corner */}
      <div style={{
        marginTop: '48px',
        paddingTop: '18px',
        borderTop: '1px solid var(--line)',
        display: 'flex',
        justifyContent: 'flex-end',
        fontSize: '11px',
        color: '#8e818a'
      }}>
        <span>
          Photo &amp; Concept Archive via:{' '}
          <a
            href="https://dbkpop.com/tag/blackpink/"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--pink)', fontWeight: 600, textDecoration: 'underline' }}
          >
            dbkpop.com ↗
          </a>
        </span>
      </div>
    </div>
  );
}
