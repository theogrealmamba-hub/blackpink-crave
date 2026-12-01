import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../../data/db.js';

export default function GlobalSearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      document.body.style.overflow = 'hidden';
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      document.body.style.overflow = '';
    }
  }, [isOpen]);

  // Keyboard shortcut listener: ESC to close, ⌘K to open/close
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const searchItems = useMemo(() => {
    const items = [
      { name: 'BLACKPINK (Group)', type: 'Artist', url: '/explore/blackpink', keywords: 'group members jisoo jennie rose lisa' },
      { name: 'JISOO', type: 'Artist', url: '/explore/jisoo', keywords: 'member solo me flower blissoo' },
      { name: 'JENNIE', type: 'Artist', url: '/explore/jennie', keywords: 'member solo mantra oa odd atelier' },
      { name: 'ROSÉ', type: 'Artist', url: '/explore/rose', keywords: 'member solo apt rosie theblacklabel' },
      { name: 'LISA', type: 'Artist', url: '/explore/lisa', keywords: 'member solo rockstar lloud money' },
      { name: 'Coachella 2023 Headliner', type: 'Performance', url: '/media', keywords: 'live stage concert headline' },
      { name: 'Music Video Collection', type: 'Media', url: '/media', keywords: 'music video mv official' },
      { name: 'Full Discography & Releases', type: 'Music', url: '/music', keywords: 'album single tracks' },
      { name: 'Charts & Statistics Register', type: 'Statistics', url: '/charts', keywords: 'spotify youtube apple melon streams numbers' },
      { name: 'Fan Goals & Milestones', type: 'Projects', url: '/projects', keywords: 'goals blinks streaming targets' }
    ];

    // Add individual releases to index
    db.getReleases().forEach(r => {
      items.push({
        name: `${r.title} — ${r.artistName}`,
        type: 'Release',
        url: `/music/${r.slug}`,
        keywords: `${r.title} ${r.artistName} ${r.releaseType} tracklist`
      });
    });

    return items;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return searchItems.filter(item =>
      `${item.name} ${item.type} ${item.keywords}`.toLowerCase().includes(q)
    );
  }, [query, searchItems]);

  if (!isOpen) return null;

  const handleSelect = (url) => {
    onClose();
    navigate(url);
  };

  return (
    <div
      className="search-overlay open"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search CRAVE"
    >
      <div className="search-panel" onClick={(e) => e.stopPropagation()}>
        <div className="search-head">
          <span className="wordmark">BLACKPINK CRAVE</span>
          <button onClick={onClose} aria-label="Close search">
            ESC ✕
          </button>
        </div>

        <label htmlFor="globalSearch">WHAT ARE YOU LOOKING FOR?</label>

        <div className="search-input-wrap">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.8" cy="10.8" r="6.8"></circle>
            <path d="m16 16 5 5"></path>
          </svg>
          <input
            id="globalSearch"
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search members, music, videos, charts..."
            autoComplete="off"
          />
        </div>

        <div className="search-hint">
          {query.trim() === ''
            ? 'TRY: JENNIE · ROSÉ · THE ALBUM · COACHELLA · CHARTS'
            : filtered.length > 0
              ? `${filtered.length} RESULT${filtered.length === 1 ? '' : 'S'} FOUND`
              : 'NO MATCHES IN CATALOGUE'}
        </div>

        {filtered.length > 0 && (
          <div className="search-results">
            {filtered.map((item, idx) => (
              <div
                key={idx}
                className="search-result"
                onClick={() => handleSelect(item.url)}
              >
                <span>{item.name}</span>
                <small>{item.type} ↗</small>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
