import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthService } from '../../data/auth.js';
import { db } from '../../data/db.js';
import { TOUR_MAP_STOPS } from '../../data/tourMapData.js';
import { VERIFIED_RECORDS } from '../../data/recordsData.js';
import { useYoutubeLiveData, useSpotifyLiveData, useArchiveLiveData, useMagazinesLiveData } from '../../data/liveData.js';

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  backgroundColor: '#1b161d',
  border: '1px solid #382c36',
  borderRadius: '6px',
  color: '#ffffff',
  fontSize: '13px',
  outline: 'none'
};

const labelStyle = {
  display: 'block',
  fontSize: '10px',
  fontWeight: 700,
  letterSpacing: '.1em',
  color: 'var(--pink)',
  textTransform: 'uppercase',
  marginBottom: '6px'
};

function extractYoutubeId(urlOrId) {
  const s = (urlOrId || '').trim();
  const m = s.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : s;
}

function extractSpotifyTrackId(urlOrId) {
  const s = (urlOrId || '').trim();
  const m = s.match(/track\/([a-zA-Z0-9]+)/);
  return m ? m[1] : s;
}

export default function AdminDashboardPage() {
  const [session, setSession] = useState(null);
  const [activeTab, setActiveTab] = useState('banner');
  const [notification, setNotification] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [metrics, setMetrics] = useState(null);
  const navigate = useNavigate();

  const ytLive = useYoutubeLiveData();
  const spLive = useSpotifyLiveData();
  const arLive = useArchiveLiveData();
  const magLive = useMagazinesLiveData();

  const loadMetrics = async (s) => {
    try {
      const res = await fetch('/api/metrics', {
        headers: { 'X-Admin-Key': s?.adminKey || 'crave2026' },
        cache: 'no-store'
      });
      if (res.ok) {
        const data = await res.json();
        setMetrics(data);
      }
    } catch {}
  };

  useEffect(() => {
    const s = AuthService.getSession();
    if (!s) {
      navigate('/admin/login');
    } else {
      setSession(s);
      db.fetchRemoteQueries().then(() => setRefreshTick(t => t + 1));
      loadMetrics(s);
    }
  }, [navigate]);

  const remoteStatus = db.getRemoteStatus();

  const handleManualCloudSync = async () => {
    const ok = await db.syncStateToRemote();
    await db.fetchRemoteQueries();
    await loadMetrics(session);
    reload();
    showMsg(ok ? 'Synced all changes to global database.' : 'Global database not bound yet — saved locally.', !ok);
  };

  const reload = () => setRefreshTick(t => t + 1);
  const showMsg = (text, isError = false) => {
    setNotification({ text, isError });
    setTimeout(() => setNotification(null), 4000);
  };

  if (!session) return null;

  const isOwner = session.role === 'admin' || session.role === 'owner';
  const isEditor = isOwner || session.role === 'editor';

  const TABS = [
    { id: 'banner', label: 'Premiere Pop-up' },
    { id: 'artists', label: 'Artists & Profiles' },
    { id: 'songs', label: 'Music & Songs' },
    { id: 'media', label: 'Media Videos' },
    { id: 'archive', label: 'Photo & Era Archive' },
    { id: 'magazines', label: 'Magazines & Brands' },
    { id: 'records', label: 'Records & Awards' },
    { id: 'tour', label: 'Tour Map Cities' },
    { id: 'charts', label: 'Charts & Stats' },
    { id: 'projects', label: 'Fan Projects' },
    { id: 'queries', label: `User Queries (${db.getQueries().length})` },
    { id: 'backup', label: 'Backup & Audit' }
  ];

  return (
    <div style={{ padding: '36px 6% 80px', maxWidth: '1320px', margin: '0 auto' }} key={refreshTick}>

      <div style={{
        backgroundColor: '#141115',
        border: '1px solid var(--line)',
        borderRadius: '8px',
        padding: '18px 24px',
        marginBottom: '28px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span className="wordmark" style={{ fontSize: '22px' }}>BLACKPINK CRAVE</span>
            <span style={{
              fontSize: '10px',
              letterSpacing: '.14em',
              fontWeight: 700,
              padding: '3px 9px',
              borderRadius: '4px',
              backgroundColor: 'var(--pink)',
              color: '#141115',
              textTransform: 'uppercase'
            }}>
              ADMIN
            </span>
          </div>
          <span style={{ fontSize: '12px', color: '#c9bfc6', display: 'block', marginTop: '4px' }}>
            Admin Page · Signed in as {session.email}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={handleManualCloudSync}
            className="button button-outline"
            style={{
              padding: '8px 14px',
              fontSize: '11px',
              borderColor: remoteStatus.connected ? '#1ed760' : '#4a3d49',
              color: remoteStatus.connected ? '#1ed760' : '#c9bfc6'
            }}
            title="Sync Admin changes with global Cloudflare D1 database"
          >
            {remoteStatus.connected ? 'Cloud Sync: Connected' : 'Cloud Sync: Local'}
          </button>
          <Link to="/" className="button button-outline" style={{ padding: '8px 14px', fontSize: '11px' }}>
            View Site <span>↗</span>
          </Link>
          <button
            onClick={() => { AuthService.logout(); navigate('/admin/login'); }}
            className="button button-outline"
            style={{ padding: '8px 14px', fontSize: '11px' }}
          >
            Sign Out
          </button>
        </div>
      </div>

      {metrics && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '12px',
          marginBottom: '24px'
        }}>
          {[
            { label: 'Total Site Visits', value: metrics.totalVisits ?? 0 },
            { label: "Today's Visits", value: metrics.todayVisits ?? 0 },
            { label: 'App Installs', value: metrics.appInstalls ?? 0 },
            { label: 'App Opens (Installed)', value: metrics.standaloneOpens ?? 0 }
          ].map(card => (
            <div key={card.label} style={{
              backgroundColor: '#141115',
              border: '1px solid var(--line)',
              borderRadius: '8px',
              padding: '14px 18px'
            }}>
              <span style={{ fontSize: '10px', letterSpacing: '.1em', color: '#9a8e96', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                {card.label}
              </span>
              <span style={{ fontFamily: 'var(--serif)', fontSize: '26px', color: '#ffffff', fontWeight: 600 }}>
                {Number(card.value).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}

      {notification && (
        <div style={{
          padding: '12px 18px',
          backgroundColor: notification.isError ? 'rgba(239,68,68,0.16)' : 'rgba(30,215,96,0.14)',
          border: `1px solid ${notification.isError ? '#f87171' : '#1ed760'}`,
          color: notification.isError ? '#f87171' : '#1ed760',
          borderRadius: '6px',
          fontSize: '13px',
          fontWeight: 600,
          marginBottom: '20px'
        }}>
          {notification.text}
        </div>
      )}

      <div className="admin-split">

        <div className="admin-sidebar">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '11px 16px',
                textAlign: 'left',
                fontSize: '12px',
                fontWeight: activeTab === tab.id ? 700 : 500,
                backgroundColor: activeTab === tab.id ? '#211921' : '#141115',
                color: activeTab === tab.id ? 'var(--pink)' : '#c9bfc6',
                border: '1px solid',
                borderColor: activeTab === tab.id ? 'var(--pink)' : 'var(--line)',
                borderRadius: '6px'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', borderRadius: '8px', padding: '24px', minWidth: '0' }}>
          {activeTab === 'banner' && <BannerTab session={session} isEditor={isEditor} showMsg={showMsg} reload={reload} />}
          {activeTab === 'artists' && <ArtistsTab session={session} isEditor={isEditor} showMsg={showMsg} reload={reload} />}
          {activeTab === 'songs' && <SongsTab session={session} isEditor={isEditor} spLive={spLive} showMsg={showMsg} reload={reload} />}
          {activeTab === 'media' && <MediaTab session={session} isEditor={isEditor} ytLive={ytLive} showMsg={showMsg} reload={reload} />}
          {activeTab === 'archive' && <ArchiveTab session={session} isEditor={isEditor} arLive={arLive} showMsg={showMsg} reload={reload} />}
          {activeTab === 'magazines' && <MagazinesTab session={session} isEditor={isEditor} magLive={magLive} showMsg={showMsg} reload={reload} />}
          {activeTab === 'records' && <RecordsTab session={session} isEditor={isEditor} showMsg={showMsg} reload={reload} />}
          {activeTab === 'tour' && <TourTab session={session} isEditor={isEditor} showMsg={showMsg} reload={reload} />}
          {activeTab === 'charts' && <ChartsTab session={session} isEditor={isEditor} showMsg={showMsg} reload={reload} />}
          {activeTab === 'projects' && <ProjectsTab session={session} isEditor={isEditor} showMsg={showMsg} reload={reload} />}
          {activeTab === 'queries' && <QueriesTab session={session} isEditor={isEditor} showMsg={showMsg} reload={reload} />}
          {activeTab === 'backup' && <BackupTab session={session} isOwner={isOwner} showMsg={showMsg} reload={reload} />}
        </div>
      </div>
    </div>
  );
}

function BannerTab({ session, isEditor, showMsg, reload }) {
  const active = db.getActiveAnnouncement() || db.getAllAnnouncements()[0] || {};
  const [popupType, setPopupType] = useState(active.popupType || 'comeback');
  const [headline, setHeadline] = useState(active.headline || '');
  const [summary, setSummary] = useState(active.summary || '');
  const [spotifyEmbedId, setSpotifyEmbedId] = useState(active.spotifyUrl || active.spotifyEmbedId || '');
  const [appleMusicUrl, setAppleMusicUrl] = useState(active.appleMusicUrl || '');
  const [mvUrl, setMvUrl] = useState(active.mvUrl || '');
  const [flashImage, setFlashImage] = useState(active.flashImage || '');
  const [ctaLabel, setCtaLabel] = useState(active.ctaLabel || 'Play Quiz Now →');
  const [ctaUrl, setCtaUrl] = useState(active.ctaUrl || '/quiz');
  const [status, setStatus] = useState(active.status || 'active');

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setFlashImage(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    try {
      const rawSpotify = (spotifyEmbedId || '').trim();
      const cleanSpotifyId = extractSpotifyTrackId(rawSpotify);
      const cleanSpotifyUrl = rawSpotify.startsWith('http')
        ? rawSpotify
        : (cleanSpotifyId ? `https://open.spotify.com/track/${cleanSpotifyId}` : '');
      const cleanAppleUrl = (appleMusicUrl || '').trim();
      const cleanMvUrl = (mvUrl || '').trim();
      db.saveAnnouncement(
        {
          ...active,
          popupType,
          headline,
          summary,
          spotifyEmbedId: cleanSpotifyId,
          spotifyUrl: cleanSpotifyUrl,
          appleMusicUrl: cleanAppleUrl,
          mvUrl: cleanMvUrl,
          flashImage: (flashImage || '').trim(),
          ctaLabel: (ctaLabel || '').trim() || 'Open Feature →',
          ctaUrl: (ctaUrl || '').trim() || '/quiz',
          primaryActionUrl: cleanMvUrl || active.primaryActionUrl,
          status,
          displayRules: {
            ...(active.displayRules || {}),
            showHeroBanner: false,
            showModalPopup: status === 'active'
          }
        },
        session
      );
      reload();
      showMsg('Home pop-up updated & synced!');
    } catch (err) {
      showMsg(err.message, true);
    }
  };

  return (
    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <h2 style={{ fontFamily: 'var(--serif)', fontSize: '24px', color: '#ffffff', margin: 0 }}>Home Pop-up (CRAVE FIRST)</h2>
        <div className="filter-tabs">
          <button
            type="button"
            className={`filter-tab ${popupType === 'comeback' ? 'selected' : ''}`}
            onClick={() => setPopupType('comeback')}
          >
            Comeback / Release
          </button>
          <button
            type="button"
            className={`filter-tab ${popupType === 'flash' ? 'selected' : ''}`}
            onClick={() => setPopupType('flash')}
          >
            Flash News / Feature
          </button>
        </div>
      </div>

      <div>
        <label style={labelStyle}>Headline</label>
        <input style={inputStyle} value={headline} onChange={e => setHeadline(e.target.value)} placeholder={popupType === 'flash' ? 'Play the BLACKPINK Quiz Arena!' : 'BLACKPINK — New Release'} required />
      </div>
      <div>
        <label style={labelStyle}>Summary / Message</label>
        <input style={inputStyle} value={summary} onChange={e => setSummary(e.target.value)} placeholder={popupType === 'flash' ? 'Challenge friends in real time or climb the leaderboard across 3 levels.' : ''} />
      </div>

      {popupType === 'comeback' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
          <div>
            <label style={labelStyle}>YouTube Video / MV URL</label>
            <input style={inputStyle} value={mvUrl} onChange={e => setMvUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." />
          </div>
          <div>
            <label style={labelStyle}>Spotify Track Link or ID</label>
            <input style={inputStyle} value={spotifyEmbedId} onChange={e => setSpotifyEmbedId(e.target.value)} placeholder="https://open.spotify.com/track/..." />
          </div>
          <div>
            <label style={labelStyle}>Apple Music Link</label>
            <input style={inputStyle} value={appleMusicUrl} onChange={e => setAppleMusicUrl(e.target.value)} placeholder="https://music.apple.com/..." />
          </div>
          <div>
            <label style={labelStyle}>Visibility</label>
            <select style={inputStyle} value={status} onChange={e => setStatus(e.target.value)}>
              <option value="active">Active (Pop-up on Home)</option>
              <option value="archived">Hidden (Off)</option>
            </select>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
          <div>
            <label style={labelStyle}>Upload Promo Image (or paste URL below)</label>
            <input type="file" accept="image/*" onChange={handleImageUpload} style={{ ...inputStyle, padding: '8px' }} />
          </div>
          <div>
            <label style={labelStyle}>Image URL (optional)</label>
            <input style={inputStyle} value={flashImage} onChange={e => setFlashImage(e.target.value)} placeholder="https://... or /assets/..." />
          </div>
          <div>
            <label style={labelStyle}>Button Label</label>
            <input style={inputStyle} value={ctaLabel} onChange={e => setCtaLabel(e.target.value)} placeholder="Play Quiz Now →" />
          </div>
          <div>
            <label style={labelStyle}>Button Link</label>
            <input style={inputStyle} value={ctaUrl} onChange={e => setCtaUrl(e.target.value)} placeholder="/quiz or https://..." />
          </div>
          <div>
            <label style={labelStyle}>Visibility</label>
            <select style={inputStyle} value={status} onChange={e => setStatus(e.target.value)}>
              <option value="active">Active (Pop-up on Home)</option>
              <option value="archived">Hidden (Off)</option>
            </select>
          </div>
          {flashImage && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img src={flashImage} alt="Preview" style={{ height: '54px', borderRadius: '6px', border: '1px solid #30262e' }} />
              <button type="button" onClick={() => setFlashImage('')} style={{ fontSize: '11px', color: '#f87171', border: '1px solid #592626', padding: '4px 10px', borderRadius: '4px' }}>
                Remove Image
              </button>
            </div>
          )}
        </div>
      )}

      {isEditor && <button type="submit" className="button button-pink" style={{ alignSelf: 'flex-start' }}>Save Pop-up</button>}
    </form>
  );
}

function ArtistsTab({ session, isEditor, showMsg, reload }) {
  const artists = db.getArtists();
  const [selectedId, setSelectedId] = useState(artists[0]?.id || 'group');
  const current = artists.find(a => a.id === selectedId) || artists[0];

  const [bio, setBio] = useState(current.bio || '');
  const [agency, setAgency] = useState(current.agency || current.label || '');
  const [debutDate, setDebutDate] = useState(current.debutDate || '');
  const [profileImage, setProfileImage] = useState(current.profileImage || '');
  const [factsText, setFactsText] = useState((current.facts || []).join('\n'));

  const selectArtist = (id) => {
    setSelectedId(id);
    const a = artists.find(x => x.id === id);
    if (a) {
      setBio(a.bio || '');
      setAgency(a.agency || a.label || '');
      setDebutDate(a.debutDate || '');
      setProfileImage(a.profileImage || '');
      setFactsText((a.facts || []).join('\n'));
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    try {
      const facts = factsText.split('\n').map(l => l.trim()).filter(Boolean);
      db.saveArtist({ ...current, bio, agency, label: agency, debutDate, profileImage, facts }, session);
      reload();
      showMsg(`Saved profile for ${current.name}!`);
    } catch (err) {
      showMsg(err.message, true);
    }
  };

  return (
    <div>
      <h2 style={{ fontFamily: 'var(--serif)', fontSize: '24px', color: '#ffffff', margin: '0 0 16px' }}>Artists &amp; Profiles</h2>
      <div className="filter-tabs" style={{ marginBottom: '20px' }}>
        {artists.map(a => (
          <button key={a.id} type="button" className={`filter-tab ${selectedId === a.id ? 'selected' : ''}`} onClick={() => selectArtist(a.id)}>
            {a.name}
          </button>
        ))}
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
          <div>
            <label style={labelStyle}>Agency / Label</label>
            <input style={inputStyle} value={agency} onChange={e => setAgency(e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Debut Date</label>
            <input style={inputStyle} value={debutDate} onChange={e => setDebutDate(e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Profile Image Path / URL</label>
            <input style={inputStyle} value={profileImage} onChange={e => setProfileImage(e.target.value)} />
          </div>
        </div>
        <div>
          <label style={labelStyle}>Biography</label>
          <textarea rows={4} style={inputStyle} value={bio} onChange={e => setBio(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Facts (One fact per line — {factsText.split('\n').filter(Boolean).length} facts)</label>
          <textarea rows={8} style={inputStyle} value={factsText} onChange={e => setFactsText(e.target.value)} />
        </div>
        {isEditor && <button type="submit" className="button button-pink" style={{ alignSelf: 'flex-start' }}>Save {current.name} Profile</button>}
      </form>
    </div>
  );
}

function SongsTab({ session, isEditor, spLive, showMsg, reload }) {
  const [editId, setEditId] = useState(null);
  const [title, setTitle] = useState('');
  const [artistId, setArtistId] = useState('group');
  const [filterArtist, setFilterArtist] = useState('group');
  const [searchQuery, setSearchQuery] = useState('');
  const [spotifyInput, setSpotifyInput] = useState('');

  const customSongs = db.getCustomSongs();
  const hiddenIds = new Set(db.getHiddenIds().songs || []);

  const artistNames = { group: 'BLACKPINK', jisoo: 'JISOO', jennie: 'JENNIE', rose: 'ROSÉ', lisa: 'LISA' };

  const handleSave = (e) => {
    e.preventDefault();
    try {
      const trackId = extractSpotifyTrackId(spotifyInput);
      db.saveCustomSong({
        id: editId,
        title,
        artistId,
        artistName: artistNames[artistId] || 'BLACKPINK',
        trackId,
        spotifyUrl: trackId ? `https://open.spotify.com/track/${trackId}` : spotifyInput
      }, session);
      setEditId(null);
      setTitle('');
      setSpotifyInput('');
      setFilterArtist(artistId);
      reload();
      showMsg('Song saved to Music catalogue!');
    } catch (err) {
      showMsg(err.message, true);
    }
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredCustomSongs = customSongs.filter(s =>
    (filterArtist === 'all' || s.artistId === filterArtist) &&
    (!q || s.title.toLowerCase().includes(q) || (s.artistName || '').toLowerCase().includes(q))
  );

  const liveSongs = [];
  const keysToLoad = filterArtist === 'all' ? ['group', 'jisoo', 'jennie', 'rose', 'lisa'] : [filterArtist];
  for (const key of keysToLoad) {
    for (const s of (spLive?.spotifyDailyCharts?.[key]?.allSongs || [])) {
      const id = `${key}-${s.trackId}`;
      if (!hiddenIds.has(id) && !hiddenIds.has(s.trackId)) {
        if (!q || s.title.toLowerCase().includes(q) || (artistNames[key] || '').toLowerCase().includes(q)) {
          liveSongs.push({ id, artistId: key, artistName: artistNames[key], title: s.title, spotifyUrl: s.spotifyUrl });
        }
      }
    }
  }

  return (
    <div>
      <h2 style={{ fontFamily: 'var(--serif)', fontSize: '24px', color: '#ffffff', margin: '0 0 16px' }}>Music &amp; Songs Manager</h2>
      {isEditor && (
        <form onSubmit={handleSave} style={{ backgroundColor: '#1a151b', border: '1px solid #30262e', padding: '18px', borderRadius: '6px', marginBottom: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', alignItems: 'end' }}>
          <div>
            <label style={labelStyle}>Song Title</label>
            <input style={inputStyle} value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. JUMP" required />
          </div>
          <div>
            <label style={labelStyle}>Artist</label>
            <select style={inputStyle} value={artistId} onChange={e => { setArtistId(e.target.value); setFilterArtist(e.target.value); }}>
              <option value="group">BLACKPINK</option>
              <option value="jisoo">JISOO</option>
              <option value="jennie">JENNIE</option>
              <option value="rose">ROSÉ</option>
              <option value="lisa">LISA</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Spotify Track URL or ID</label>
            <input style={inputStyle} value={spotifyInput} onChange={e => setSpotifyInput(e.target.value)} placeholder="https://open.spotify.com/track/..." required />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="submit" className="button button-pink">{editId ? 'Update Song' : '+ Add Song'}</button>
            {editId && <button type="button" className="button button-outline" onClick={() => { setEditId(null); setTitle(''); setSpotifyInput(''); }}>Cancel</button>}
          </div>
        </form>
      )}

      <div className="filter-tabs" style={{ marginBottom: '18px' }}>
        {[
          { id: 'group', label: 'BLACKPINK' },
          { id: 'jisoo', label: 'JISOO' },
          { id: 'jennie', label: 'JENNIE' },
          { id: 'rose', label: 'ROSÉ' },
          { id: 'lisa', label: 'LISA' },
          { id: 'all', label: 'All' }
        ].map(t => (
          <button
            key={t.id}
            type="button"
            className={`filter-tab ${filterArtist === t.id ? 'selected' : ''}`}
            onClick={() => {
              setFilterArtist(t.id);
              if (t.id !== 'all') setArtistId(t.id);
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filteredCustomSongs.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '14px', color: 'var(--pink)', margin: '0 0 10px' }}>Custom Added Songs ({filteredCustomSongs.length})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {filteredCustomSongs.map(s => (
              <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: '#19141a', border: '1px solid #2e242d', borderRadius: '6px', gap: '10px', flexWrap: 'wrap' }}>
                <div>
                  <strong style={{ color: '#ffffff', fontSize: '14px' }}>{s.title}</strong>
                  <span style={{ color: 'var(--pink)', fontSize: '11px', marginLeft: '10px' }}>{s.artistName}</span>
                </div>
                {isEditor && (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" onClick={() => { setEditId(s.id); setTitle(s.title); setArtistId(s.artistId); setSpotifyInput(s.spotifyUrl); }} style={{ fontSize: '11px', color: '#ffffff', border: '1px solid #3a2e38', padding: '4px 10px', borderRadius: '4px' }}>Edit</button>
                    <button type="button" onClick={() => { db.deleteCustomSong(s.id, session); reload(); showMsg('Song removed.'); }} style={{ fontSize: '11px', color: '#f87171', border: '1px solid #592626', padding: '4px 10px', borderRadius: '4px' }}>Delete</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '10px' }}>
        <h3 style={{ fontSize: '14px', color: '#c9bfc6', margin: 0 }}>
          {filterArtist === 'all' ? 'All Songs' : `${artistNames[filterArtist]} Songs`} ({liveSongs.length})
        </h3>
        <input
          style={{ ...inputStyle, maxWidth: '260px', padding: '7px 12px', fontSize: '12px' }}
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search songs..."
        />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '420px', overflowY: 'auto' }}>
        {liveSongs.map(s => (
          <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: '#161217', border: '1px solid #282128', borderRadius: '6px' }}>
            <div>
              <strong style={{ color: '#ffffff', fontSize: '13px' }}>{s.title}</strong>
              <span style={{ color: '#a79ca3', fontSize: '11px', marginLeft: '10px' }}>{s.artistName}</span>
            </div>
            {isEditor && (
              <button type="button" onClick={() => { db.deleteCustomSong(s.id, session); reload(); showMsg('Song hidden from catalogue.'); }} style={{ fontSize: '11px', color: '#f87171', border: '1px solid #592626', padding: '4px 10px', borderRadius: '4px' }}>Delete</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function MediaTab({ session, isEditor, ytLive, showMsg, reload }) {
  const [editId, setEditId] = useState(null);
  const [title, setTitle] = useState('');
  const [artistId, setArtistId] = useState('group');
  const [category, setCategory] = useState('Music Video');
  const [youtubeInput, setYoutubeInput] = useState('');
  const [duration, setDuration] = useState('3:00');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterArtist, setFilterArtist] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [visibleLimit, setVisibleLimit] = useState(40);

  const hiddenIds = new Set(db.getHiddenIds().media || []);
  const customMedia = db.getMediaItems().filter(m => !hiddenIds.has(m.id));
  const artistNames = { group: 'BLACKPINK', jisoo: 'JISOO', jennie: 'JENNIE', rose: 'ROSÉ', lisa: 'LISA' };

  const handleSave = (e) => {
    e.preventDefault();
    try {
      const ytId = extractYoutubeId(youtubeInput);
      db.saveMediaItem({
        id: editId,
        title,
        artistId,
        artistName: artistNames[artistId] || 'BLACKPINK',
        category,
        youtubeId: ytId,
        youtubeEmbedId: ytId,
        sourceChannel: artistNames[artistId] || 'BLACKPINK',
        sourceUrl: `https://www.youtube.com/watch?v=${ytId}`,
        thumbnailUrl: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
        duration,
        publishedAt: new Date().toISOString().slice(0, 10),
        status: 'published'
      }, session);
      setEditId(null); setTitle(''); setYoutubeInput('');
      reload();
      showMsg('Video saved to Media Library!');
    } catch (err) {
      showMsg(err.message, true);
    }
  };

  const liveMedia = (ytLive?.mediaItems || []).filter(m => !hiddenIds.has(m.id) && !hiddenIds.has(m.youtubeId));
  const customByKey = new Map();
  for (const cm of customMedia) {
    customByKey.set(cm.id, cm);
    if (cm.youtubeId) customByKey.set(cm.youtubeId, cm);
  }
  const seenKeys = new Set();
  const mergedMedia = [];
  for (const cm of customMedia) {
    const k = cm.youtubeId || cm.id;
    if (!seenKeys.has(k)) {
      seenKeys.add(k);
      mergedMedia.push(cm);
    }
  }
  for (const lm of liveMedia) {
    const k = lm.youtubeId || lm.id;
    if (!seenKeys.has(k) && !customByKey.has(lm.id) && !customByKey.has(lm.youtubeId)) {
      seenKeys.add(k);
      mergedMedia.push(lm);
    }
  }

  const q = searchQuery.trim().toLowerCase();
  const filteredMedia = mergedMedia.filter(m => {
    if (filterArtist !== 'all') {
      const matchesArtist = m.artistId === filterArtist || (Array.isArray(m.relatedArtists) && m.relatedArtists.includes(filterArtist));
      if (!matchesArtist) return false;
    }
    if (filterCategory !== 'all' && !(m.category || '').toLowerCase().includes(filterCategory.toLowerCase())) {
      return false;
    }
    if (q && !(
      (m.title || '').toLowerCase().includes(q) ||
      (m.sourceChannel || '').toLowerCase().includes(q) ||
      (m.artistName || '').toLowerCase().includes(q)
    )) {
      return false;
    }
    return true;
  });

  const shownMedia = filteredMedia.slice(0, visibleLimit);

  return (
    <div>
      <h2 style={{ fontFamily: 'var(--serif)', fontSize: '24px', color: '#ffffff', margin: '0 0 16px' }}>Media Videos Manager</h2>
      {isEditor && (
        <form onSubmit={handleSave} style={{ backgroundColor: '#1a151b', border: '1px solid #30262e', padding: '18px', borderRadius: '6px', marginBottom: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', alignItems: 'end' }}>
          <div>
            <label style={labelStyle}>Video Title</label>
            <input style={inputStyle} value={title} onChange={e => setTitle(e.target.value)} placeholder="BLACKPINK - 'GO' Live Stage" required />
          </div>
          <div>
            <label style={labelStyle}>Artist</label>
            <select style={inputStyle} value={artistId} onChange={e => setArtistId(e.target.value)}>
              <option value="group">BLACKPINK</option>
              <option value="jisoo">JISOO</option>
              <option value="jennie">JENNIE</option>
              <option value="rose">ROSÉ</option>
              <option value="lisa">LISA</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Category</label>
            <select style={inputStyle} value={category} onChange={e => setCategory(e.target.value)}>
              <option value="Music Video">Music Video</option>
              <option value="Dance Practice">Dance Practice</option>
              <option value="Live Performance">Live Performance</option>
              <option value="Behind the Scenes">Behind the Scenes</option>
              <option value="Interview">Interview</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>YouTube URL or Video ID</label>
            <input style={inputStyle} value={youtubeInput} onChange={e => setYoutubeInput(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." required />
          </div>
          <div>
            <label style={labelStyle}>Duration</label>
            <input style={inputStyle} value={duration} onChange={e => setDuration(e.target.value)} placeholder="3:15" />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="submit" className="button button-pink">{editId ? 'Update Video' : '+ Add Video'}</button>
            {editId && <button type="button" className="button button-outline" onClick={() => { setEditId(null); setTitle(''); setYoutubeInput(''); }}>Cancel</button>}
          </div>
        </form>
      )}

      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '14px' }}>
        <input
          style={{ ...inputStyle, flex: '1 1 220px', padding: '8px 12px', fontSize: '12px' }}
          value={searchQuery}
          onChange={e => { setSearchQuery(e.target.value); setVisibleLimit(40); }}
          placeholder="Search all videos by title or channel..."
        />
        <select style={{ ...inputStyle, width: 'auto', padding: '8px 12px', fontSize: '12px' }} value={filterArtist} onChange={e => { setFilterArtist(e.target.value); setVisibleLimit(40); }}>
          <option value="all">All Artists</option>
          <option value="group">BLACKPINK</option>
          <option value="jisoo">JISOO</option>
          <option value="jennie">JENNIE</option>
          <option value="rose">ROSÉ</option>
          <option value="lisa">LISA</option>
        </select>
        <select style={{ ...inputStyle, width: 'auto', padding: '8px 12px', fontSize: '12px' }} value={filterCategory} onChange={e => { setFilterCategory(e.target.value); setVisibleLimit(40); }}>
          <option value="all">All Categories</option>
          <option value="Music Video">Music Video</option>
          <option value="Dance Practice">Dance Practice</option>
          <option value="Live Performance">Live Performance</option>
          <option value="Behind the Scenes">Behind the Scenes</option>
          <option value="Interview">Interview</option>
        </select>
        <span style={{ fontSize: '11px', color: '#a79ca3' }}>
          {filteredMedia.length} videos
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '480px', overflowY: 'auto' }}>
        {shownMedia.map(m => (
          <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: '#161217', border: '1px solid #282128', borderRadius: '6px', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ minWidth: 0, flex: '1 1 260px' }}>
              <strong style={{ color: '#ffffff', fontSize: '13px' }}>{m.title}</strong>
              <span style={{ color: 'var(--pink)', fontSize: '11px', marginLeft: '10px' }}>{m.category}</span>
              {m.sourceChannel && (
                <span style={{ color: '#8f838b', fontSize: '11px', marginLeft: '8px' }}>· {m.sourceChannel}</span>
              )}
            </div>
            {isEditor && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" onClick={() => { setEditId(m.id); setTitle(m.title); setArtistId(m.artistId || 'group'); setCategory(m.category); setYoutubeInput(m.youtubeId || m.youtubeEmbedId || ''); setDuration(m.duration || '3:00'); }} style={{ fontSize: '11px', color: '#ffffff', border: '1px solid #3a2e38', padding: '4px 10px', borderRadius: '4px' }}>Edit</button>
                <button type="button" onClick={() => { db.deleteMediaItem(m.youtubeId || m.id, session); if (m.youtubeId && m.id !== m.youtubeId) db.deleteMediaItem(m.id, session); reload(); showMsg('Video removed.'); }} style={{ fontSize: '11px', color: '#f87171', border: '1px solid #592626', padding: '4px 10px', borderRadius: '4px' }}>Delete</button>
              </div>
            )}
          </div>
        ))}
      </div>
      {filteredMedia.length > visibleLimit && (
        <button
          type="button"
          onClick={() => setVisibleLimit(v => v + 60)}
          className="button button-outline"
          style={{ marginTop: '12px', fontSize: '11px', padding: '7px 14px' }}
        >
          Show More ({filteredMedia.length - visibleLimit} remaining)
        </button>
      )}
    </div>
  );
}

function ArchiveTab({ session, isEditor, arLive, showMsg, reload }) {
  const [editId, setEditId] = useState(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [artistTag, setArtistTag] = useState('BLACKPINK');
  const [imageUrl, setImageUrl] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(40);

  const hiddenIds = new Set(db.getHiddenIds().archive || []);
  const customArchive = db.getCustomArchive().filter(i => !hiddenIds.has(i.id));
  const customIds = new Set(customArchive.map(i => i.id));
  const liveArchive = (arLive?.items || []).filter(i => !hiddenIds.has(i.id) && !customIds.has(i.id));
  const q = searchQuery.trim().toLowerCase();
  const allArchive = [...customArchive, ...liveArchive].filter(item =>
    !q || (item.title || '').toLowerCase().includes(q) || (item.artistTag || '').toLowerCase().includes(q)
  );

  const handleSave = (e) => {
    e.preventDefault();
    try {
      db.saveArchiveItem({
        id: editId,
        title,
        date,
        year: date.slice(0, 4),
        artistTag,
        category: 'Archive Entry',
        imageUrl,
        excerpt,
        sourceLabel: 'Official Release',
        sourceUrl: sourceUrl || '#'
      }, session);
      setEditId(null); setTitle(''); setImageUrl(''); setExcerpt(''); setSourceUrl('');
      reload();
      showMsg('Archive entry saved!');
    } catch (err) {
      showMsg(err.message, true);
    }
  };

  return (
    <div>
      <h2 style={{ fontFamily: 'var(--serif)', fontSize: '24px', color: '#ffffff', margin: '0 0 16px' }}>Photo &amp; Era Archive Manager</h2>
      {isEditor && (
        <form onSubmit={handleSave} style={{ backgroundColor: '#1a151b', border: '1px solid #30262e', padding: '18px', borderRadius: '6px', marginBottom: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
          <div>
            <label style={labelStyle}>Title</label>
            <input style={inputStyle} value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. BLACKPINK — Concept Teaser" required />
          </div>
          <div>
            <label style={labelStyle}>Date (YYYY-MM-DD)</label>
            <input style={inputStyle} value={date} onChange={e => setDate(e.target.value)} required />
          </div>
          <div>
            <label style={labelStyle}>Member / Group Tag</label>
            <select style={inputStyle} value={artistTag} onChange={e => setArtistTag(e.target.value)}>
              <option value="BLACKPINK">BLACKPINK</option>
              <option value="JISOO">JISOO</option>
              <option value="JENNIE">JENNIE</option>
              <option value="ROSÉ">ROSÉ</option>
              <option value="LISA">LISA</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Image URL</label>
            <input style={inputStyle} value={imageUrl} onChange={e => setImageUrl(e.target.value)} placeholder="https://..." required />
          </div>
          <div>
            <label style={labelStyle}>Link URL</label>
            <input style={inputStyle} value={sourceUrl} onChange={e => setSourceUrl(e.target.value)} placeholder="https://..." />
          </div>
          <div>
            <label style={labelStyle}>Short Description</label>
            <input style={inputStyle} value={excerpt} onChange={e => setExcerpt(e.target.value)} placeholder="Brief note..." />
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button type="submit" className="button button-pink">{editId ? 'Update Entry' : '+ Add Archive Entry'}</button>
            {editId && <button type="button" className="button button-outline" onClick={() => { setEditId(null); setTitle(''); setImageUrl(''); setExcerpt(''); }}>Cancel</button>}
          </div>
        </form>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
        <span style={{ fontSize: '12px', color: '#c9bfc6' }}>{allArchive.length} archive entries</span>
        <input
          style={{ ...inputStyle, maxWidth: '260px', padding: '7px 12px', fontSize: '12px' }}
          value={searchQuery}
          onChange={e => { setSearchQuery(e.target.value); setVisibleLimit(40); }}
          placeholder="Search archive entries..."
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '460px', overflowY: 'auto' }}>
        {allArchive.slice(0, visibleLimit).map(item => (
          <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: '#161217', border: '1px solid #282128', borderRadius: '6px', gap: '12px', flexWrap: 'wrap' }}>
            <div>
              <strong style={{ color: '#ffffff', fontSize: '13px' }}>{item.title}</strong>
              <span style={{ color: 'var(--pink)', fontSize: '11px', marginLeft: '10px' }}>{item.date}</span>
            </div>
            {isEditor && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" onClick={() => { setEditId(item.id); setTitle(item.title); setDate(item.date); setArtistTag(item.artistTag); setImageUrl(item.imageUrl); setExcerpt(item.excerpt || ''); setSourceUrl(item.sourceUrl || ''); }} style={{ fontSize: '11px', color: '#ffffff', border: '1px solid #3a2e38', padding: '4px 10px', borderRadius: '4px' }}>Edit</button>
                <button type="button" onClick={() => { db.deleteArchiveItem(item.id, session); reload(); showMsg('Archive entry removed.'); }} style={{ fontSize: '11px', color: '#f87171', border: '1px solid #592626', padding: '4px 10px', borderRadius: '4px' }}>Delete</button>
              </div>
            )}
          </div>
        ))}
      </div>
      {allArchive.length > visibleLimit && (
        <button
          type="button"
          onClick={() => setVisibleLimit(v => v + 60)}
          className="button button-outline"
          style={{ marginTop: '12px', fontSize: '11px', padding: '7px 14px' }}
        >
          Show More ({allArchive.length - visibleLimit} remaining)
        </button>
      )}
    </div>
  );
}

function TourTab({ session, isEditor, showMsg, reload }) {
  const [editId, setEditId] = useState(null);
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [region, setRegion] = useState('Asia');
  const [venue, setVenue] = useState('');
  const [lng, setLng] = useState('126.9780');
  const [lat, setLat] = useState('37.5665');
  const [eventTitle, setEventTitle] = useState('');
  const [eventYear, setEventYear] = useState('2026');

  const hiddenIds = new Set(db.getHiddenIds().tour || []);
  const customStops = db.getCustomTourStops().filter(s => !hiddenIds.has(s.id));
  const baseStops = TOUR_MAP_STOPS.filter(s => !hiddenIds.has(s.id));

  const handleSave = (e) => {
    e.preventDefault();
    try {
      db.saveTourStop({
        id: editId,
        city,
        country,
        region,
        coords: [parseFloat(lng) || 0, parseFloat(lat) || 0],
        artists: ['group'],
        venue,
        events: [{ title: eventTitle || `${city} Tour Stop`, year: eventYear, artist: 'BLACKPINK' }],
        videoKeywords: [city.toLowerCase()]
      }, session);
      setEditId(null); setCity(''); setCountry(''); setVenue(''); setEventTitle('');
      reload();
      showMsg('Tour city saved!');
    } catch (err) {
      showMsg(err.message, true);
    }
  };

  return (
    <div>
      <h2 style={{ fontFamily: 'var(--serif)', fontSize: '24px', color: '#ffffff', margin: '0 0 16px' }}>World Tour Map Cities</h2>
      {isEditor && (
        <form onSubmit={handleSave} style={{ backgroundColor: '#1a151b', border: '1px solid #30262e', padding: '18px', borderRadius: '6px', marginBottom: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
          <div><label style={labelStyle}>City</label><input style={inputStyle} value={city} onChange={e => setCity(e.target.value)} placeholder="e.g. Toronto" required /></div>
          <div><label style={labelStyle}>Country</label><input style={inputStyle} value={country} onChange={e => setCountry(e.target.value)} placeholder="e.g. Canada" required /></div>
          <div><label style={labelStyle}>Venue</label><input style={inputStyle} value={venue} onChange={e => setVenue(e.target.value)} placeholder="e.g. Rogers Centre" required /></div>
          <div><label style={labelStyle}>Longitude (lng)</label><input style={inputStyle} value={lng} onChange={e => setLng(e.target.value)} required /></div>
          <div><label style={labelStyle}>Latitude (lat)</label><input style={inputStyle} value={lat} onChange={e => setLat(e.target.value)} required /></div>
          <div><label style={labelStyle}>Tour / Festival Name</label><input style={inputStyle} value={eventTitle} onChange={e => setEventTitle(e.target.value)} placeholder="World Tour Stop" required /></div>
          <div><label style={labelStyle}>Year</label><input style={inputStyle} value={eventYear} onChange={e => setEventYear(e.target.value)} /></div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'end' }}>
            <button type="submit" className="button button-pink">{editId ? 'Update City' : '+ Add City Pin'}</button>
            {editId && <button type="button" className="button button-outline" onClick={() => setEditId(null)}>Cancel</button>}
          </div>
        </form>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {[...customStops, ...baseStops].map(s => (
          <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: '#161217', border: '1px solid #282128', borderRadius: '6px', gap: '10px', flexWrap: 'wrap' }}>
            <div>
              <strong style={{ color: '#ffffff', fontSize: '13px' }}>{s.city}, {s.country}</strong>
              <span style={{ color: '#a79ca3', fontSize: '11px', marginLeft: '10px' }}>{s.venue}</span>
            </div>
            {isEditor && (
              <button type="button" onClick={() => { db.deleteTourStop(s.id, session); reload(); showMsg('City pin removed.'); }} style={{ fontSize: '11px', color: '#f87171', border: '1px solid #592626', padding: '4px 10px', borderRadius: '4px' }}>Delete</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ChartsTab({ session, isEditor, showMsg, reload }) {
  const charts = db.getCharts();
  const [totalSpotifyStreams, setTotalSpotifyStreams] = useState(charts.summary.totalSpotifyStreams || '');
  const [dailyGainSpotify, setDailyGainSpotify] = useState(charts.summary.dailyGainSpotify || '');
  const [totalYoutubeViews, setTotalYoutubeViews] = useState(charts.summary.totalYoutubeViews || '');

  const handleSave = (e) => {
    e.preventDefault();
    try {
      db.saveChartSnapshot({ summary: { totalSpotifyStreams, dailyGainSpotify, totalYoutubeViews } }, session);
      reload();
      showMsg('Chart summary updated!');
    } catch (err) {
      showMsg(err.message, true);
    }
  };

  return (
    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <h2 style={{ fontFamily: 'var(--serif)', fontSize: '24px', color: '#ffffff', margin: 0 }}>Charts &amp; Stats Overrides</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
        <div><label style={labelStyle}>Total Spotify Streams</label><input style={inputStyle} value={totalSpotifyStreams} onChange={e => setTotalSpotifyStreams(e.target.value)} /></div>
        <div><label style={labelStyle}>Daily Spotify Gain</label><input style={inputStyle} value={dailyGainSpotify} onChange={e => setDailyGainSpotify(e.target.value)} /></div>
        <div><label style={labelStyle}>Total YouTube Views</label><input style={inputStyle} value={totalYoutubeViews} onChange={e => setTotalYoutubeViews(e.target.value)} /></div>
      </div>
      {isEditor && <button type="submit" className="button button-pink" style={{ alignSelf: 'flex-start' }}>Update Fallback Stats</button>}
    </form>
  );
}

function ProjectsTab({ session, isEditor, showMsg, reload }) {
  const comingSoon = db.getProjectsComingSoon();
  const projects = db.getProjects();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Spotify Milestone');
  const [currentMetric, setCurrentMetric] = useState('0');
  const [targetMetric, setTargetMetric] = useState('1000000');
  const [description, setDescription] = useState('');
  const [participationUrl, setParticipationUrl] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    try {
      db.saveProject({
        title,
        category,
        currentMetric: Number(currentMetric) || 0,
        targetMetric: Number(targetMetric) || 1,
        unit: 'streams',
        platform: 'Spotify',
        description,
        participationUrl
      }, session);
      setTitle(''); setDescription(''); setParticipationUrl('');
      reload();
      showMsg('Fan project added!');
    } catch (err) {
      showMsg(err.message, true);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <h2 style={{ fontFamily: 'var(--serif)', fontSize: '24px', color: '#ffffff', margin: 0 }}>Fan Projects Manager</h2>
        {isEditor && (
          <button
            type="button"
            className="button button-outline"
            onClick={() => { db.setProjectsComingSoon(!comingSoon, session); reload(); showMsg(comingSoon ? 'Live Projects enabled!' : 'Switched to Coming Soon mode.'); }}
          >
            Mode: {comingSoon ? 'Coming Soon (Click to Enable Live Projects)' : 'Live Projects Active (Click for Coming Soon)'}
          </button>
        )}
      </div>

      {isEditor && (
        <form onSubmit={handleAdd} style={{ backgroundColor: '#1a151b', border: '1px solid #30262e', padding: '18px', borderRadius: '6px', marginBottom: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
          <div><label style={labelStyle}>Project Title</label><input style={inputStyle} value={title} onChange={e => setTitle(e.target.value)} required /></div>
          <div><label style={labelStyle}>Category</label><input style={inputStyle} value={category} onChange={e => setCategory(e.target.value)} /></div>
          <div><label style={labelStyle}>Current Metric</label><input style={inputStyle} type="number" value={currentMetric} onChange={e => setCurrentMetric(e.target.value)} /></div>
          <div><label style={labelStyle}>Target Metric</label><input style={inputStyle} type="number" value={targetMetric} onChange={e => setTargetMetric(e.target.value)} /></div>
          <div><label style={labelStyle}>Link</label><input style={inputStyle} value={participationUrl} onChange={e => setParticipationUrl(e.target.value)} /></div>
          <div><label style={labelStyle}>Description</label><input style={inputStyle} value={description} onChange={e => setDescription(e.target.value)} /></div>
          <button type="submit" className="button button-pink" style={{ alignSelf: 'end' }}>+ Add Project</button>
        </form>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {projects.map(p => (
          <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', backgroundColor: '#161217', border: '1px solid #282128', borderRadius: '6px' }}>
            <div>
              <strong style={{ color: '#ffffff', fontSize: '14px' }}>{p.title}</strong>
              <span style={{ color: 'var(--pink)', fontSize: '11px', marginLeft: '10px' }}>{p.category}</span>
            </div>
            {isEditor && (
              <button type="button" onClick={() => { db.deleteProject(p.id, session); reload(); showMsg('Project deleted.'); }} style={{ fontSize: '11px', color: '#f87171', border: '1px solid #592626', padding: '4px 10px', borderRadius: '4px' }}>Delete</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function QueriesTab({ session, isEditor, showMsg, reload }) {
  const queries = db.getQueries();

  return (
    <div>
      <h2 style={{ fontFamily: 'var(--serif)', fontSize: '24px', color: '#ffffff', margin: '0 0 16px' }}>Submitted User Queries ({queries.length})</h2>
      {queries.length === 0 ? (
        <p style={{ color: '#c9bfc6', fontSize: '13px' }}>No queries submitted yet on this browser.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {queries.map(q => (
            <div key={q.id} style={{ backgroundColor: '#19141a', border: '1px solid #2e242d', borderRadius: '6px', padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: q.resolved ? '#1ed760' : 'var(--pink)' }}>
                  {q.resolved ? '✓ RESOLVED' : '● OPEN'} · {q.type} · {q.topic}
                </span>
                <span style={{ fontSize: '11px', color: '#8e818a' }}>{new Date(q.submittedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</span>
              </div>
              <p style={{ fontSize: '13px', color: '#ffffff', margin: '0 0 8px', lineHeight: 1.6 }}>{q.message}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <span style={{ fontSize: '11px', color: '#c9bfc6' }}>From: {q.name}</span>
                {isEditor && (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" onClick={() => { db.toggleQueryStatus(q.id, session); reload(); }} style={{ fontSize: '11px', color: '#ffffff', border: '1px solid #3a2e38', padding: '4px 10px', borderRadius: '4px' }}>
                      {q.resolved ? 'Reopen' : 'Mark Resolved'}
                    </button>
                    <button type="button" onClick={() => { db.deleteQuery(q.id, session); reload(); showMsg('Query deleted.'); }} style={{ fontSize: '11px', color: '#f87171', border: '1px solid #592626', padding: '4px 10px', borderRadius: '4px' }}>
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function BackupTab({ session, isOwner, showMsg, reload }) {
  const logs = db.getAuditLogs();

  const handleExport = () => {
    try {
      const backup = db.exportBackup(session);
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `blackpink-crave-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showMsg('Backup exported!');
    } catch (err) {
      showMsg(err.message, true);
    }
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const json = JSON.parse(String(reader.result));
        db.restoreBackup(json, session);
        reload();
        showMsg('Backup restored successfully!');
      } catch (err) {
        showMsg(err.message, true);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div>
      <h2 style={{ fontFamily: 'var(--serif)', fontSize: '24px', color: '#ffffff', margin: '0 0 16px' }}>Backup, Restore &amp; Audit Log</h2>
      {isOwner ? (
        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginBottom: '28px' }}>
          <button type="button" onClick={handleExport} className="button button-pink">Download Full JSON Backup ↓</button>
          <label className="button button-outline" style={{ cursor: 'pointer' }}>
            Restore from Backup File ↑
            <input type="file" accept="application/json" onChange={handleImport} style={{ display: 'none' }} />
          </label>
        </div>
      ) : (
        <p style={{ color: '#c9bfc6', fontSize: '12px', marginBottom: '20px' }}>Owner role required for backup/restore.</p>
      )}

      <h3 style={{ fontSize: '14px', color: 'var(--pink)', margin: '0 0 12px' }}>Recent Admin Actions ({logs.length})</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '300px', overflowY: 'auto' }}>
        {logs.slice(0, 25).map((l, i) => (
          <div key={i} style={{ fontSize: '12px', color: '#c9bfc6', padding: '8px 12px', backgroundColor: '#161217', border: '1px solid #282128', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
            <span><strong style={{ color: '#ffffff' }}>{l.action}</strong> · {l.collection} ({l.targetId})</span>
            <span style={{ color: '#8e818a' }}>{l.actorEmail} · {new Date(l.timestamp).toLocaleTimeString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function RecordsTab({ session, isEditor, showMsg, reload }) {
  const [editId, setEditId] = useState(null);
  const [artistId, setArtistId] = useState('group');
  const [category, setCategory] = useState('Billboard & UK');
  const [year, setYear] = useState('2026');
  const [metric, setMetric] = useState('');
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const artistNames = { group: 'BLACKPINK', jisoo: 'JISOO', jennie: 'JENNIE', rose: 'ROSÉ', lisa: 'LISA' };
  const hidden = new Set(db.getHiddenIds().records || []);
  const custom = db.getCustomRecords().filter(r => !hidden.has(r.id));
  const customById = new Map(custom.map(c => [c.id, c]));
  const base = VERIFIED_RECORDS.filter(r => !hidden.has(r.id)).map(r => customById.get(r.id) || r);
  const extras = custom.filter(c => !VERIFIED_RECORDS.some(r => r.id === c.id));
  const q = searchQuery.trim().toLowerCase();
  const allRecords = [...extras, ...base].filter(r =>
    !q || (r.title || '').toLowerCase().includes(q) || (r.artistName || '').toLowerCase().includes(q) || (r.metric || '').toLowerCase().includes(q)
  );

  const handleSave = (e) => {
    e.preventDefault();
    try {
      db.saveRecord({
        id: editId,
        artistId,
        artistName: artistNames[artistId] || 'BLACKPINK',
        category,
        year,
        metric,
        title,
        detail
      }, session);
      setEditId(null); setMetric(''); setTitle(''); setDetail('');
      reload();
      showMsg('Record saved & synced!');
    } catch (err) {
      showMsg(err.message, true);
    }
  };

  return (
    <div>
      <h2 style={{ fontFamily: 'var(--serif)', fontSize: '24px', color: '#ffffff', margin: '0 0 16px' }}>Records &amp; Awards Manager</h2>
      {isEditor && (
        <form onSubmit={handleSave} style={{ backgroundColor: '#1a151b', border: '1px solid #30262e', padding: '18px', borderRadius: '6px', marginBottom: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
          <div>
            <label style={labelStyle}>Artist</label>
            <select style={inputStyle} value={artistId} onChange={e => setArtistId(e.target.value)}>
              <option value="group">BLACKPINK</option>
              <option value="jisoo">JISOO</option>
              <option value="jennie">JENNIE</option>
              <option value="rose">ROSÉ</option>
              <option value="lisa">LISA</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Category</label>
            <select style={inputStyle} value={category} onChange={e => setCategory(e.target.value)}>
              <option value="Billboard & UK">Billboard &amp; UK</option>
              <option value="Awards & Trophies">Awards &amp; Trophies</option>
              <option value="Apple Music & iTunes">Apple Music &amp; iTunes</option>
              <option value="YouTube & Guinness">YouTube &amp; Guinness</option>
              <option value="Spotify & Streaming">Spotify &amp; Streaming</option>
              <option value="Historic Firsts">Historic Firsts</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Year</label>
            <input style={inputStyle} value={year} onChange={e => setYear(e.target.value)} required />
          </div>
          <div>
            <label style={labelStyle}>Metric / Peak</label>
            <input style={inputStyle} value={metric} onChange={e => setMetric(e.target.value)} placeholder="#1 Billboard 200" required />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Headline Title</label>
            <input style={inputStyle} value={title} onChange={e => setTitle(e.target.value)} required />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Description</label>
            <input style={inputStyle} value={detail} onChange={e => setDetail(e.target.value)} required />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="submit" className="button button-pink">{editId ? 'Update Record' : '+ Add Record'}</button>
            {editId && <button type="button" className="button button-outline" onClick={() => { setEditId(null); setMetric(''); setTitle(''); setDetail(''); }}>Cancel</button>}
          </div>
        </form>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
        <span style={{ fontSize: '12px', color: '#c9bfc6' }}>{allRecords.length} records</span>
        <input style={{ ...inputStyle, maxWidth: '260px', padding: '7px 12px', fontSize: '12px' }} value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search records..." />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '460px', overflowY: 'auto' }}>
        {allRecords.map(rec => (
          <div key={rec.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: '#161217', border: '1px solid #282128', borderRadius: '6px', gap: '12px', flexWrap: 'wrap' }}>
            <div>
              <strong style={{ color: '#ffffff', fontSize: '13px' }}>{rec.title}</strong>
              <span style={{ color: 'var(--pink)', fontSize: '11px', marginLeft: '10px' }}>{rec.artistName} · {rec.metric}</span>
            </div>
            {isEditor && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" onClick={() => { setEditId(rec.id); setArtistId(rec.artistId); setCategory(rec.category); setYear(rec.year); setMetric(rec.metric); setTitle(rec.title); setDetail(rec.detail); }} style={{ fontSize: '11px', color: '#ffffff', border: '1px solid #3a2e38', padding: '4px 10px', borderRadius: '4px' }}>Edit</button>
                <button type="button" onClick={() => { db.deleteRecord(rec.id, session); reload(); showMsg('Record removed.'); }} style={{ fontSize: '11px', color: '#f87171', border: '1px solid #592626', padding: '4px 10px', borderRadius: '4px' }}>Delete</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function MagazinesTab({ session, isEditor, magLive, showMsg, reload }) {
  const [editId, setEditId] = useState(null);
  const [type, setType] = useState('Magazine');
  const [artistTag, setArtistTag] = useState('BLACKPINK');
  const [publication, setPublication] = useState('Vogue');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [imageUrl, setImageUrl] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [visibleLimit, setVisibleLimit] = useState(40);

  const hidden = new Set(db.getHiddenIds().magazines || []);
  const custom = db.getCustomMagazines().filter(m => !hidden.has(m.id));
  const customById = new Map(custom.map(c => [c.id, c]));
  const live = (magLive?.items || []).filter(m => !hidden.has(m.id)).map(m => customById.get(m.id) || m);
  const extras = custom.filter(c => !(magLive?.items || []).some(m => m.id === c.id));
  const q = searchQuery.trim().toLowerCase();
  const allItems = [...extras, ...live].filter(item =>
    (filterType === 'ALL' || (item.type || 'Magazine') === filterType) &&
    (!q || (item.title || '').toLowerCase().includes(q) || (item.publication || '').toLowerCase().includes(q) || (item.artistTag || '').toLowerCase().includes(q))
  );

  const handleSave = (e) => {
    e.preventDefault();
    try {
      db.saveMagazineItem({
        id: editId,
        type,
        artistTag,
        publication,
        title,
        date,
        year: date.slice(0, 4),
        imageUrl,
        sourceUrl: sourceUrl || '#',
        sourceLabel: 'Editorial'
      }, session);
      setEditId(null); setTitle(''); setImageUrl(''); setSourceUrl('');
      reload();
      showMsg('Magazine / Brand item saved!');
    } catch (err) {
      showMsg(err.message, true);
    }
  };

  return (
    <div>
      <h2 style={{ fontFamily: 'var(--serif)', fontSize: '24px', color: '#ffffff', margin: '0 0 16px' }}>Magazines &amp; Endorsements Manager</h2>
      {isEditor && (
        <form onSubmit={handleSave} style={{ backgroundColor: '#1a151b', border: '1px solid #30262e', padding: '18px', borderRadius: '6px', marginBottom: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
          <div>
            <label style={labelStyle}>Type</label>
            <select style={inputStyle} value={type} onChange={e => setType(e.target.value)}>
              <option value="Magazine">Magazine Cover</option>
              <option value="Endorsement">Endorsement / Brand</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Member / Group</label>
            <select style={inputStyle} value={artistTag} onChange={e => setArtistTag(e.target.value)}>
              <option value="BLACKPINK">BLACKPINK</option>
              <option value="JISOO">JISOO</option>
              <option value="JENNIE">JENNIE</option>
              <option value="ROSÉ">ROSÉ</option>
              <option value="LISA">LISA</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Publication / Brand</label>
            <input style={inputStyle} value={publication} onChange={e => setPublication(e.target.value)} placeholder="Vogue, Chanel, Dior..." required />
          </div>
          <div>
            <label style={labelStyle}>Date (YYYY-MM-DD)</label>
            <input style={inputStyle} value={date} onChange={e => setDate(e.target.value)} required />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Title</label>
            <input style={inputStyle} value={title} onChange={e => setTitle(e.target.value)} required />
          </div>
          <div>
            <label style={labelStyle}>Cover Image URL</label>
            <input style={inputStyle} value={imageUrl} onChange={e => setImageUrl(e.target.value)} placeholder="https://..." required />
          </div>
          <div>
            <label style={labelStyle}>Source Link URL</label>
            <input style={inputStyle} value={sourceUrl} onChange={e => setSourceUrl(e.target.value)} placeholder="https://..." />
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'end' }}>
            <button type="submit" className="button button-pink">{editId ? 'Update Item' : '+ Add Cover / Campaign'}</button>
            {editId && <button type="button" className="button button-outline" onClick={() => { setEditId(null); setTitle(''); setImageUrl(''); setSourceUrl(''); }}>Cancel</button>}
          </div>
        </form>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <select style={{ ...inputStyle, width: 'auto', padding: '7px 12px', fontSize: '12px' }} value={filterType} onChange={e => { setFilterType(e.target.value); setVisibleLimit(40); }}>
            <option value="ALL">All Types</option>
            <option value="Magazine">Magazine Covers</option>
            <option value="Endorsement">Endorsements &amp; Brands</option>
          </select>
          <span style={{ fontSize: '12px', color: '#c9bfc6' }}>{allItems.length} items</span>
        </div>
        <input style={{ ...inputStyle, maxWidth: '260px', padding: '7px 12px', fontSize: '12px' }} value={searchQuery} onChange={e => { setSearchQuery(e.target.value); setVisibleLimit(40); }} placeholder="Search covers or brands..." />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '460px', overflowY: 'auto' }}>
        {allItems.slice(0, visibleLimit).map(item => (
          <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: '#161217', border: '1px solid #282128', borderRadius: '6px', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ minWidth: 0, flex: '1 1 260px' }}>
              <strong style={{ color: '#ffffff', fontSize: '13px' }}>{item.title}</strong>
              <span style={{ color: 'var(--pink)', fontSize: '11px', marginLeft: '10px' }}>{item.artistTag} · {item.publication}</span>
            </div>
            {isEditor && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" onClick={() => { setEditId(item.id); setType(item.type || 'Magazine'); setArtistTag(item.artistTag || 'BLACKPINK'); setPublication(item.publication || 'Editorial'); setTitle(item.title); setDate(item.date || '2026-01-01'); setImageUrl(item.imageUrl || ''); setSourceUrl(item.sourceUrl || ''); }} style={{ fontSize: '11px', color: '#ffffff', border: '1px solid #3a2e38', padding: '4px 10px', borderRadius: '4px' }}>Edit</button>
                <button type="button" onClick={() => { db.deleteMagazineItem(item.id, session); reload(); showMsg('Item removed.'); }} style={{ fontSize: '11px', color: '#f87171', border: '1px solid #592626', padding: '4px 10px', borderRadius: '4px' }}>Delete</button>
              </div>
            )}
          </div>
        ))}
      </div>
      {allItems.length > visibleLimit && (
        <button type="button" onClick={() => setVisibleLimit(v => v + 60)} className="button button-outline" style={{ marginTop: '12px', fontSize: '11px', padding: '7px 14px' }}>
          Show More ({allItems.length - visibleLimit} remaining)
        </button>
      )}
    </div>
  );
}
