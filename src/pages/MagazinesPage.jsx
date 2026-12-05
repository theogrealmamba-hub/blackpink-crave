import React, { useState, useMemo } from 'react';
import { useMagazinesLiveData, useArchiveLiveData } from '../data/liveData.js';
import { db } from '../data/db.js';

const MEMBER_TABS = ['ALL', 'BLACKPINK', 'JISOO', 'JENNIE', 'ROSÉ', 'LISA'];
const TYPE_TABS = [
  { id: 'ALL', label: 'All' },
  { id: 'Magazine', label: 'Magazine Covers' },
  { id: 'Endorsement', label: 'Endorsements & Campaigns' }
];

const MAGAZINE_MATCH_RE = /(vogue|elle|bazaar|w korea|wkorea|dazed|rolling stone|marie claire|cosmopolitan|gq|allure|vanity fair|billboard|jalouse|esquire|nylon|grazia|l'officiel|variety|magazine)/i;

function inferPublication(text) {
  const t = (text || '').toLowerCase();
  if (t.includes('vogue')) return 'Vogue';
  if (t.includes('elle')) return 'ELLE';
  if (t.includes('bazaar')) return "Harper's BAZAAR";
  if (t.includes('w korea') || t.includes('wkorea')) return 'W Korea';
  if (t.includes('dazed')) return 'Dazed';
  if (t.includes('rolling stone')) return 'Rolling Stone';
  if (t.includes('vanity fair')) return 'Vanity Fair';
  if (t.includes('marie claire')) return 'Marie Claire';
  if (t.includes('cosmopolitan')) return 'Cosmopolitan';
  if (t.includes('billboard')) return 'Billboard';
  if (t.includes('allure')) return 'Allure';
  if (t.includes('jalouse')) return 'Jalouse';
  if (t.includes('gq')) return 'GQ';
  return 'Editorial';
}

export default function MagazinesPage() {
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedMember, setSelectedMember] = useState('ALL');
  const [selectedPublication, setSelectedPublication] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCover, setActiveCover] = useState(null);
  const [visibleCount, setVisibleCount] = useState(36);

  const magLive = useMagazinesLiveData();
  const arLive = useArchiveLiveData();

  const allMagazines = useMemo(() => {
    const hidden = new Set([...(db.getHiddenIds().magazines || []), ...(db.getHiddenIds().archive || [])]);
    const custom = (db.getCustomMagazines() || []).filter(i => !hidden.has(i.id));
    const customById = new Map(custom.map(c => [c.id, c]));
    const fromMagLive = (magLive?.items || [])
      .filter(i => !hidden.has(i.id))
      .map(i => customById.get(i.id) || i);
    const extras = custom.filter(c => !fromMagLive.some(m => m.id === c.id));

    if (fromMagLive.length > 0 || extras.length > 0) {
      return [...extras, ...fromMagLive].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    }

    return (arLive?.items || [])
      .filter(i => !hidden.has(i.id) && MAGAZINE_MATCH_RE.test(`${i.title} ${i.excerpt || ''}`))
      .map(i => ({ ...i, type: 'Magazine', publication: i.publication || inferPublication(i.title) }))
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [magLive, arLive]);

  const publications = useMemo(() => {
    const scoped = selectedType === 'ALL'
      ? allMagazines
      : allMagazines.filter(m => (m.type || 'Magazine') === selectedType);
    const set = new Set(scoped.map(m => m.publication).filter(Boolean));
    return ['All', ...Array.from(set).sort()];
  }, [allMagazines, selectedType]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allMagazines.filter(item => {
      if (selectedType !== 'ALL' && (item.type || 'Magazine') !== selectedType) return false;
      if (selectedMember !== 'ALL' && item.artistTag !== selectedMember) return false;
      if (selectedPublication !== 'All' && item.publication !== selectedPublication) return false;
      if (q && !(
        (item.title || '').toLowerCase().includes(q) ||
        (item.publication || '').toLowerCase().includes(q) ||
        (item.artistTag || '').toLowerCase().includes(q) ||
        (item.year || '').includes(q)
      )) {
        return false;
      }
      return true;
    });
  }, [allMagazines, selectedType, selectedMember, selectedPublication, searchQuery]);

  const shown = filtered.slice(0, visibleCount);

  return (
    <div style={{ padding: '60px 8.5% 100px', maxWidth: '1240px', margin: '0 auto' }}>
      <div style={{ marginBottom: '32px' }}>
        <span style={{ fontSize: '10px', letterSpacing: '.18em', color: 'var(--pink)', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
          EDITORIAL COVERS &amp; BRAND CAMPAIGNS
        </span>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(36px, 5vw, 56px)', margin: '0 0 12px', color: '#ffffff' }}>
          Magazines &amp; <em>Endorsements.</em>
        </h1>
        <p style={{ fontSize: '14px', color: '#c9bfc6', margin: 0, maxWidth: '680px', lineHeight: '1.65' }}>
          Magazine covers, fashion pictorials, and luxury brand campaigns for BLACKPINK, JISOO, JENNIE, ROSÉ, and LISA.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '28px' }}>
        <div className="filter-tabs">
          {TYPE_TABS.map(t => (
            <button
              key={t.id}
              type="button"
              className={`filter-tab ${selectedType === t.id ? 'selected' : ''}`}
              onClick={() => { setSelectedType(t.id); setSelectedPublication('All'); setVisibleCount(36); }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div className="filter-tabs">
            {MEMBER_TABS.map(m => (
              <button
                key={m}
                type="button"
                className={`filter-tab ${selectedMember === m ? 'selected' : ''}`}
                onClick={() => { setSelectedMember(m); setVisibleCount(36); }}
              >
                {m}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              value={selectedPublication}
              onChange={e => { setSelectedPublication(e.target.value); setVisibleCount(36); }}
              style={{
                padding: '9px 14px',
                backgroundColor: '#141115',
                border: '1px solid #382c36',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '12px',
                outline: 'none'
              }}
            >
              {publications.map(pub => (
                <option key={pub} value={pub}>
                  {pub === 'All' ? 'All Magazines & Brands' : pub}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setVisibleCount(36); }}
              placeholder="Search Vogue, Chanel, Dior..."
              style={{
                padding: '9px 14px',
                backgroundColor: '#141115',
                border: '1px solid #382c36',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '12px',
                minWidth: '210px',
                outline: 'none'
              }}
            />
          </div>
        </div>
      </div>

      {shown.length === 0 ? (
        <div style={{ padding: '48px 24px', textAlign: 'center', backgroundColor: '#141115', border: '1px solid var(--line)', borderRadius: '8px', color: '#9a8e96' }}>
          No magazine covers or campaigns matched your filter.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '18px' }}>
          {shown.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveCover(item)}
              style={{
                textAlign: 'left',
                backgroundColor: '#141115',
                border: '1px solid var(--line)',
                borderRadius: '8px',
                overflow: 'hidden',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                padding: 0
              }}
            >
              <div style={{ width: '100%', aspectRatio: '3 / 4', backgroundColor: '#0c090c', overflow: 'hidden' }}>
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
              <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '9px', letterSpacing: '.14em', color: 'var(--pink)', fontWeight: 700 }}>
                    {item.artistTag}
                  </span>
                  <span style={{ fontSize: '10px', color: '#9a8e96' }}>
                    {item.publication} · {item.year}
                  </span>
                </div>
                <div style={{ fontSize: '13px', color: '#ffffff', fontWeight: 600, lineHeight: '1.4' }}>
                  {item.title}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {filtered.length > visibleCount && (
        <div style={{ textAlign: 'center', marginTop: '32px' }}>
          <button
            type="button"
            className="button button-outline"
            onClick={() => setVisibleCount(v => v + 36)}
          >
            Load More ({filtered.length - visibleCount} remaining)
          </button>
        </div>
      )}

      {activeCover && (
        <div
          className="search-overlay open"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
          onClick={() => setActiveCover(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="search-panel"
            style={{ maxWidth: '720px', width: '100%', padding: '24px', margin: 0, maxHeight: '90vh', overflowY: 'auto' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span style={{ fontSize: '10px', letterSpacing: '.16em', color: 'var(--pink)', fontWeight: 700 }}>
                {activeCover.artistTag} · {activeCover.publication} · {activeCover.date}
              </span>
              <button
                type="button"
                onClick={() => setActiveCover(null)}
                style={{ fontSize: '14px', color: '#c9bfc6', padding: '4px 8px', cursor: 'pointer' }}
                aria-label="Close lightbox"
              >
                ✕
              </button>
            </div>

            <div style={{ maxHeight: '65vh', overflow: 'hidden', borderRadius: '6px', backgroundColor: '#0c090c', marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
              <img
                src={activeCover.imageUrl}
                alt={activeCover.title}
                style={{ maxHeight: '65vh', maxWidth: '100%', objectFit: 'contain', display: 'block' }}
              />
            </div>

            <h2 style={{ fontFamily: 'var(--serif)', fontSize: '22px', color: '#ffffff', margin: '0 0 8px' }}>
              {activeCover.title}
            </h2>

            {activeCover.excerpt && (
              <p style={{ fontSize: '13px', color: '#c9bfc6', margin: '0 0 16px', lineHeight: '1.6' }}>
                {activeCover.excerpt}
              </p>
            )}

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {activeCover.sourceUrl && (
                <a
                  href={activeCover.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button button-pink"
                >
                  View Full Post ({activeCover.sourceLabel || 'Source'}) <span>↗</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setActiveCover(null)}
                className="button button-outline"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
