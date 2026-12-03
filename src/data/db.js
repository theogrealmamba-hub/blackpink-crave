import {
  INITIAL_ARTISTS,
  INITIAL_RELEASES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_MEDIA,
  INITIAL_CHARTS,
  INITIAL_PROJECTS,
  INITIAL_ADMIN_USERS
} from './canonicalData.js';

const STORAGE_KEY = 'crave_db_store_v5';
const AUDIT_STORAGE_KEY = 'crave_audit_logs_v5';
const QUERIES_STORAGE_KEY = 'crave_user_queries_v1';

function getStoredAdminKey() {
  if (typeof window === 'undefined') return '';
  try {
    const raw = sessionStorage.getItem('crave_auth_session_v1');
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed?.adminKey || '';
  } catch {
    return '';
  }
}

class CraveDatabase {
  constructor() {
    this.subscribers = new Set();
    this.remoteStatus = { connected: false, lastSyncedAt: null, lastError: null };
    this.data = this.loadState();
  }

  subscribe(listener) {
    this.subscribers.add(listener);
    return () => this.subscribers.delete(listener);
  }

  notify() {
    this.subscribers.forEach(fn => {
      try { fn(this.data, this.remoteStatus); } catch {  }
    });
  }

  getRemoteStatus() {
    return this.remoteStatus;
  }

  async initRemote() {
    if (typeof window === 'undefined' || typeof fetch === 'undefined') return false;
    try {
      const res = await fetch('/api/state', { cache: 'no-store' });
      if (!res.ok) return false;
      const payload = await res.json();
      this.remoteStatus = {
        connected: Boolean(payload.connected),
        lastSyncedAt: payload.updatedAt || null,
        lastError: null
      };
      if (payload.state && typeof payload.state === 'object' && Array.isArray(payload.state.artists)) {
        this.data = payload.state;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(payload.state));
          if (Array.isArray(payload.auditLogs)) {
            localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(payload.auditLogs));
          }
        } catch {  }
      }
      this.notify();
      return Boolean(payload.connected);
    } catch {
      return false;
    }
  }

  async syncStateToRemote(state = this.data) {
    if (typeof window === 'undefined' || typeof fetch === 'undefined') return false;
    const adminKey = getStoredAdminKey();
    if (!adminKey) return false;
    try {
      const res = await fetch('/api/state', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Key': adminKey
        },
        body: JSON.stringify({ state, auditLogs: this.getAuditLogs() })
      });
      const payload = await res.json().catch(() => ({}));
      if (res.ok && payload.ok) {
        this.remoteStatus = {
          connected: true,
          lastSyncedAt: payload.updatedAt || new Date().toISOString(),
          lastError: null
        };
        this.notify();
        return true;
      }
      if (res.status !== 503) {
        this.remoteStatus = { ...this.remoteStatus, lastError: payload.error || 'Sync failed' };
        this.notify();
      }
    } catch (err) {
      this.remoteStatus = { ...this.remoteStatus, lastError: err.message };
    }
    return false;
  }

  loadState() {
    if (typeof window === 'undefined') {
      return this.getDefaultState();
    }
    try {

      localStorage.removeItem('crave_db_store_v1');
      localStorage.removeItem('crave_db_store_v2');
      localStorage.removeItem('crave_db_store_v3');
      localStorage.removeItem('crave_db_store_v4');
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);

        const hasValidArtists =
          parsed.artists &&
          parsed.artists[0]?.profileImage === '/assets/bp_jump.jpg' &&
          Array.isArray(parsed.artists[0]?.facts) &&
          parsed.artists[0].facts.length > 0 &&
          Array.isArray(parsed.artists[0]?.snsLinks) &&
          parsed.artists[0].snsLinks.length > 0;
        const hasValidProjects =
          parsed.projects &&
          typeof parsed.projects[0]?.currentMetric === 'number';
        if (hasValidArtists && hasValidProjects) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed reading CRAVE DB from storage, using canonical seed:', e);
    }
    const defaults = this.getDefaultState();
    this.persist(defaults);
    return defaults;
  }

  getDefaultState() {
    return {
      artists: [...INITIAL_ARTISTS],
      releases: [...INITIAL_RELEASES],
      announcements: [...INITIAL_ANNOUNCEMENTS],
      media: [...INITIAL_MEDIA],
      charts: JSON.parse(JSON.stringify(INITIAL_CHARTS)),
      projects: [...INITIAL_PROJECTS],
      adminUsers: [...INITIAL_ADMIN_USERS],
      customSongs: [],
      customArchive: [],
      customTourStops: [],
      customRecords: [],
      customMagazines: [],
      hiddenIds: { songs: [], media: [], archive: [], tour: [], records: [], magazines: [] },
      projectsComingSoon: true
    };
  }

  persist(state) {
    this.data = state;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {
        console.error('Failed persisting CRAVE DB:', e);
      }
      if (getStoredAdminKey()) {
        this.syncStateToRemote(state);
      }
    }
  }

  recordAudit(actor, action, entityTable, entityId, diffPayload = null) {
    if (typeof window === 'undefined') return;
    try {
      const existing = JSON.parse(localStorage.getItem(AUDIT_STORAGE_KEY) || '[]');
      const newEntry = {
        id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        actorEmail: actor?.email || 'system',
        actorRole: actor?.role || 'system',
        action,
        entityTable,
        entityId,
        diffPayload,
        timestamp: new Date().toISOString()
      };
      existing.unshift(newEntry);

      const trimmed = existing.slice(0, 200);
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(trimmed));
    } catch (e) {
      console.warn('Audit record error:', e);
    }
  }

  getAuditLogs() {
    if (typeof window === 'undefined') return [];
    try {
      return JSON.parse(localStorage.getItem(AUDIT_STORAGE_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  assertPermission(user, requiredRole) {
    if (!user) throw new Error('Authentication required.');
    if (user.role === 'admin') return;
    const roleHierarchy = { admin: 3, owner: 3, editor: 2, analyst: 1 };
    const userLevel = roleHierarchy[user.role] || 0;
    const requiredLevel = roleHierarchy[requiredRole] || 2;
    if (userLevel < requiredLevel) {
      throw new Error(`Insufficient privileges: Requires ADMIN access.`);
    }
  }

  getArtists() {
    return this.data.artists;
  }

  getArtistBySlug(slug) {
    return this.data.artists.find(a => a.slug === slug || a.id === slug) || null;
  }

  saveArtist(artist, user) {
    this.assertPermission(user, 'editor');
    const idx = this.data.artists.findIndex(a => a.id === artist.id);
    if (idx === -1) throw new Error('Artist not found');
    const updated = [...this.data.artists];
    updated[idx] = { ...updated[idx], ...artist, updatedAt: new Date().toISOString() };
    this.recordAudit(user, 'UPDATE', 'artists', artist.id, { name: artist.name });
    this.persist({ ...this.data, artists: updated });
    return true;
  }

  getReleases() {
    return this.data.releases;
  }

  getReleaseBySlug(slug) {
    return this.data.releases.find(r => r.slug === slug || r.id === slug) || null;
  }

  saveRelease(release, user) {
    this.assertPermission(user, 'editor');
    const existingIndex = this.data.releases.findIndex(r => r.id === release.id);
    let updated;
    if (existingIndex >= 0) {
      updated = [...this.data.releases];
      updated[existingIndex] = { ...release, updatedAt: new Date().toISOString() };
      this.recordAudit(user, 'UPDATE', 'releases', release.id, { title: release.title });
    } else {
      const newRelease = {
        ...release,
        id: release.id || `rel-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      updated = [newRelease, ...this.data.releases];
      this.recordAudit(user, 'CREATE', 'releases', newRelease.id, { title: newRelease.title });
    }
    this.persist({ ...this.data, releases: updated });
    return true;
  }

  getActiveAnnouncement() {
    const now = new Date();
    return this.data.announcements.find(ann => {
      if (ann.status !== 'active') return false;
      if (ann.publishAt && new Date(ann.publishAt) > now) return false;
      if (ann.expiresAt && new Date(ann.expiresAt) < now) return false;
      return true;
    }) || null;
  }

  getAllAnnouncements() {
    return this.data.announcements;
  }

  saveAnnouncement(announcement, user) {
    this.assertPermission(user, 'editor');
    const existingIndex = this.data.announcements.findIndex(a => a.id === announcement.id);
    let updated;
    if (existingIndex >= 0) {
      updated = [...this.data.announcements];
      updated[existingIndex] = { ...announcement, updatedAt: new Date().toISOString() };
      this.recordAudit(user, 'UPDATE', 'announcements', announcement.id, { headline: announcement.headline, status: announcement.status });
    } else {
      const newAnn = {
        ...announcement,
        id: announcement.id || `ann-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      updated = [newAnn, ...this.data.announcements];
      this.recordAudit(user, 'CREATE', 'announcements', newAnn.id, { headline: newAnn.headline });
    }
    this.persist({ ...this.data, announcements: updated });
    return true;
  }

  getMediaItems(filters = {}) {
    let items = [...this.data.media];
    if (filters.artist && filters.artist !== 'all') {
      items = items.filter(m => m.artistId === filters.artist);
    }
    if (filters.category && filters.category !== 'all') {
      items = items.filter(m => m.category.toLowerCase() === filters.category.toLowerCase());
    }
    if (filters.source && filters.source !== 'all') {
      items = items.filter(m => m.sourceType.toLowerCase() === filters.source.toLowerCase());
    }
    if (filters.search && filters.search.trim()) {
      const q = filters.search.toLowerCase().trim();
      items = items.filter(m =>
        m.title.toLowerCase().includes(q) ||
        m.artistName.toLowerCase().includes(q) ||
        m.sourceChannel.toLowerCase().includes(q)
      );
    }
    return items;
  }

  saveMediaItem(item, user) {
    this.assertPermission(user, 'editor');
    const existingIndex = this.data.media.findIndex(m => m.id === item.id);
    let updated;
    if (existingIndex >= 0) {
      updated = [...this.data.media];
      updated[existingIndex] = { ...item, updatedAt: new Date().toISOString() };
      this.recordAudit(user, 'UPDATE', 'media', item.id, { title: item.title });
    } else {
      const newItem = {
        ...item,
        id: item.id || `m-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      updated = [newItem, ...this.data.media];
      this.recordAudit(user, 'CREATE', 'media', newItem.id, { title: newItem.title });
    }
    this.persist({ ...this.data, media: updated });
    return true;
  }

  getCharts() {
    return this.data.charts;
  }

  saveChartSnapshot(updatePayload, user) {
    this.assertPermission(user, 'editor');
    const updated = {
      ...this.data.charts,
      ...updatePayload,
      summary: {
        ...this.data.charts.summary,
        ...(updatePayload.summary || {}),
        observedAt: new Date().toISOString(),
        validationStatus: 'verified'
      }
    };
    this.recordAudit(user, 'UPDATE', 'charts', 'snapshot', { summary: updated.summary });
    this.persist({ ...this.data, charts: updated });
    return true;
  }

  getProjects() {
    return this.data.projects;
  }

  saveProject(project, user) {
    this.assertPermission(user, 'editor');
    const existingIndex = this.data.projects.findIndex(p => p.id === project.id);
    let updated;
    if (existingIndex >= 0) {
      updated = [...this.data.projects];
      updated[existingIndex] = { ...project, updatedAt: new Date().toISOString() };
      this.recordAudit(user, 'UPDATE', 'projects', project.id, { title: project.title });
    } else {
      const newProj = {
        ...project,
        id: project.id || `proj-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      updated = [newProj, ...this.data.projects];
      this.recordAudit(user, 'CREATE', 'projects', newProj.id, { title: newProj.title });
    }
    this.persist({ ...this.data, projects: updated });
    return true;
  }

  deleteProject(id, user) {
    this.assertPermission(user, 'editor');
    const updated = this.data.projects.filter(p => p.id !== id);
    this.recordAudit(user, 'DELETE', 'projects', id, null);
    this.persist({ ...this.data, projects: updated });
    return true;
  }

  getProjectsComingSoon() {
    return this.data.projectsComingSoon !== false;
  }

  setProjectsComingSoon(flag, user) {
    this.assertPermission(user, 'editor');
    this.recordAudit(user, 'UPDATE', 'projects', 'comingSoonMode', { enabled: Boolean(flag) });
    this.persist({ ...this.data, projectsComingSoon: Boolean(flag) });
    return true;
  }

  deleteMediaItem(id, user) {
    this.assertPermission(user, 'editor');
    const updated = (this.data.media || []).filter(m => m.id !== id);
    const hidden = this.data.hiddenIds || { songs: [], media: [], archive: [], tour: [] };
    const nextMediaHidden = Array.from(new Set([...(hidden.media || []), id]));
    this.recordAudit(user, 'DELETE', 'media', id, null);
    this.persist({ ...this.data, media: updated, hiddenIds: { ...hidden, media: nextMediaHidden } });
    return true;
  }

  getCustomSongs() {
    return this.data.customSongs || [];
  }

  saveCustomSong(song, user) {
    this.assertPermission(user, 'editor');
    const list = this.data.customSongs || [];
    const idx = list.findIndex(s => s.id === song.id);
    let updated;
    if (idx >= 0) {
      updated = [...list];
      updated[idx] = { ...song, updatedAt: new Date().toISOString() };
      this.recordAudit(user, 'UPDATE', 'songs', song.id, { title: song.title });
    } else {
      const newSong = { ...song, id: song.id || `song-${Date.now()}` };
      updated = [newSong, ...list];
      this.recordAudit(user, 'CREATE', 'songs', newSong.id, { title: newSong.title });
    }
    this.persist({ ...this.data, customSongs: updated });
    return true;
  }

  deleteCustomSong(id, user) {
    this.assertPermission(user, 'editor');
    const updated = (this.data.customSongs || []).filter(s => s.id !== id);
    const hidden = this.data.hiddenIds || { songs: [], media: [], archive: [], tour: [] };
    const nextHidden = Array.from(new Set([...(hidden.songs || []), id]));
    this.recordAudit(user, 'DELETE', 'songs', id, null);
    this.persist({ ...this.data, customSongs: updated, hiddenIds: { ...hidden, songs: nextHidden } });
    return true;
  }

  getCustomArchive() {
    return this.data.customArchive || [];
  }

  saveArchiveItem(item, user) {
    this.assertPermission(user, 'editor');
    const list = this.data.customArchive || [];
    const idx = list.findIndex(a => a.id === item.id);
    let updated;
    if (idx >= 0) {
      updated = [...list];
      updated[idx] = { ...item, updatedAt: new Date().toISOString() };
      this.recordAudit(user, 'UPDATE', 'archive', item.id, { title: item.title });
    } else {
      const newItem = { ...item, id: item.id || `arch-${Date.now()}` };
      updated = [newItem, ...list];
      this.recordAudit(user, 'CREATE', 'archive', newItem.id, { title: newItem.title });
    }
    this.persist({ ...this.data, customArchive: updated });
    return true;
  }

  deleteArchiveItem(id, user) {
    this.assertPermission(user, 'editor');
    const updated = (this.data.customArchive || []).filter(a => a.id !== id);
    const hidden = this.data.hiddenIds || { songs: [], media: [], archive: [], tour: [] };
    const nextHidden = Array.from(new Set([...(hidden.archive || []), id]));
    this.recordAudit(user, 'DELETE', 'archive', id, null);
    this.persist({ ...this.data, customArchive: updated, hiddenIds: { ...hidden, archive: nextHidden } });
    return true;
  }

  getCustomTourStops() {
    return this.data.customTourStops || [];
  }

  saveTourStop(stop, user) {
    this.assertPermission(user, 'editor');
    const list = this.data.customTourStops || [];
    const idx = list.findIndex(t => t.id === stop.id);
    let updated;
    if (idx >= 0) {
      updated = [...list];
      updated[idx] = { ...stop, updatedAt: new Date().toISOString() };
      this.recordAudit(user, 'UPDATE', 'tour', stop.id, { city: stop.city });
    } else {
      const newStop = { ...stop, id: stop.id || `stop-${Date.now()}` };
      updated = [newStop, ...list];
      this.recordAudit(user, 'CREATE', 'tour', newStop.id, { city: newStop.city });
    }
    this.persist({ ...this.data, customTourStops: updated });
    return true;
  }

  deleteTourStop(id, user) {
    this.assertPermission(user, 'editor');
    const updated = (this.data.customTourStops || []).filter(t => t.id !== id);
    const hidden = this.data.hiddenIds || { songs: [], media: [], archive: [], tour: [] };
    const nextHidden = Array.from(new Set([...(hidden.tour || []), id]));
    this.recordAudit(user, 'DELETE', 'tour', id, null);
    this.persist({ ...this.data, customTourStops: updated, hiddenIds: { ...hidden, tour: nextHidden } });
    return true;
  }

  getHiddenIds() {
    return this.data.hiddenIds || { songs: [], media: [], archive: [], tour: [], records: [], magazines: [] };
  }

  getCustomRecords() {
    return this.data.customRecords || [];
  }

  saveRecord(record, user) {
    this.assertPermission(user, 'editor');
    const list = this.data.customRecords || [];
    const idx = list.findIndex(r => r.id === record.id);
    let updated;
    if (idx >= 0) {
      updated = [...list];
      updated[idx] = { ...record, updatedAt: new Date().toISOString() };
      this.recordAudit(user, 'UPDATE', 'records', record.id, { title: record.title });
    } else {
      const newRec = { ...record, id: record.id || `rec-${Date.now()}` };
      updated = [newRec, ...list];
      this.recordAudit(user, 'CREATE', 'records', newRec.id, { title: newRec.title });
    }
    this.persist({ ...this.data, customRecords: updated });
    return true;
  }

  deleteRecord(id, user) {
    this.assertPermission(user, 'editor');
    const updated = (this.data.customRecords || []).filter(r => r.id !== id);
    const hidden = this.getHiddenIds();
    const nextHidden = Array.from(new Set([...(hidden.records || []), id]));
    this.recordAudit(user, 'DELETE', 'records', id, null);
    this.persist({ ...this.data, customRecords: updated, hiddenIds: { ...hidden, records: nextHidden } });
    return true;
  }

  getCustomMagazines() {
    return this.data.customMagazines || [];
  }

  saveMagazineItem(item, user) {
    this.assertPermission(user, 'editor');
    const list = this.data.customMagazines || [];
    const idx = list.findIndex(m => m.id === item.id);
    let updated;
    if (idx >= 0) {
      updated = [...list];
      updated[idx] = { ...item, updatedAt: new Date().toISOString() };
      this.recordAudit(user, 'UPDATE', 'magazines', item.id, { title: item.title });
    } else {
      const newItem = { ...item, id: item.id || `mag-${Date.now()}` };
      updated = [newItem, ...list];
      this.recordAudit(user, 'CREATE', 'magazines', newItem.id, { title: newItem.title });
    }
    this.persist({ ...this.data, customMagazines: updated });
    return true;
  }

  deleteMagazineItem(id, user) {
    this.assertPermission(user, 'editor');
    const updated = (this.data.customMagazines || []).filter(m => m.id !== id);
    const hidden = this.getHiddenIds();
    const nextHidden = Array.from(new Set([...(hidden.magazines || []), id]));
    this.recordAudit(user, 'DELETE', 'magazines', id, null);
    this.persist({ ...this.data, customMagazines: updated, hiddenIds: { ...hidden, magazines: nextHidden } });
    return true;
  }

  getQueries() {
    if (typeof localStorage === 'undefined') return [];
    try {
      return JSON.parse(localStorage.getItem(QUERIES_STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }

  async submitPublicQuery(payload) {
    const fallbackEntry = {
      id: payload.id || `q-${Date.now()}`,
      type: payload.type || 'General Query',
      name: (payload.name || '').trim() || 'Anonymous BLINK',
      topic: (payload.topic || '').trim() || 'General',
      message: (payload.message || '').trim(),
      resolved: false,
      submittedAt: new Date().toISOString()
    };

    let savedEntry = fallbackEntry;
    if (typeof window !== 'undefined' && typeof fetch !== 'undefined') {
      try {
        const res = await fetch('/api/queries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fallbackEntry)
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.query) savedEntry = data.query;
        }
      } catch {

      }
    }

    if (typeof localStorage !== 'undefined') {
      try {
        const current = this.getQueries();
        const updated = [savedEntry, ...current.filter(q => q.id !== savedEntry.id)];
        localStorage.setItem(QUERIES_STORAGE_KEY, JSON.stringify(updated));
      } catch {  }
    }

    return savedEntry;
  }

  async fetchRemoteQueries() {
    if (typeof window === 'undefined' || typeof fetch === 'undefined') return this.getQueries();
    const adminKey = getStoredAdminKey();
    if (!adminKey) return this.getQueries();
    try {
      const res = await fetch('/api/queries', {
        headers: { 'X-Admin-Key': adminKey },
        cache: 'no-store'
      });
      if (!res.ok) return this.getQueries();
      const data = await res.json();
      if (data?.connected && Array.isArray(data.queries)) {
        try {
          localStorage.setItem(QUERIES_STORAGE_KEY, JSON.stringify(data.queries));
        } catch {  }
        return data.queries;
      }
    } catch {

    }
    return this.getQueries();
  }

  toggleQueryStatus(id, user) {
    this.assertPermission(user, 'editor');
    if (typeof localStorage === 'undefined') return [];
    const list = this.getQueries().map(q => q.id === id ? { ...q, resolved: !q.resolved } : q);
    localStorage.setItem(QUERIES_STORAGE_KEY, JSON.stringify(list));
    this.recordAudit(user, 'UPDATE', 'queries', id, null);
    const adminKey = getStoredAdminKey();
    if (adminKey && typeof fetch !== 'undefined') {
      fetch('/api/queries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Key': adminKey },
        body: JSON.stringify({ id })
      }).catch(() => {});
    }
    return list;
  }

  deleteQuery(id, user) {
    this.assertPermission(user, 'editor');
    if (typeof localStorage === 'undefined') return [];
    const list = this.getQueries().filter(q => q.id !== id);
    localStorage.setItem(QUERIES_STORAGE_KEY, JSON.stringify(list));
    this.recordAudit(user, 'DELETE', 'queries', id, null);
    const adminKey = getStoredAdminKey();
    if (adminKey && typeof fetch !== 'undefined') {
      fetch('/api/queries', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Key': adminKey },
        body: JSON.stringify({ id })
      }).catch(() => {});
    }
    return list;
  }

  exportBackup(user) {
    this.assertPermission(user, 'owner');
    this.recordAudit(user, 'EXPORT', 'system', 'database_backup', null);
    return {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      platform: 'BLACKPINK CRAVE',
      data: this.data,
      auditLogs: this.getAuditLogs()
    };
  }

  restoreBackup(backupJson, user) {
    this.assertPermission(user, 'owner');
    if (!backupJson || !backupJson.data || !backupJson.data.releases) {
      throw new Error('Invalid backup schema: missing core data tables.');
    }
    this.persist(backupJson.data);
    if (typeof localStorage !== 'undefined' && Array.isArray(backupJson.auditLogs)) {
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(backupJson.auditLogs));
    }
    this.recordAudit(user, 'RESTORE', 'system', 'database_restore', {
      exportedAt: backupJson.exportedAt,
      version: backupJson.version
    });
    return true;
  }

  resetToDefaults(user) {
    this.assertPermission(user, 'owner');
    const defaults = this.getDefaultState();
    this.persist(defaults);
    this.recordAudit(user, 'RESET', 'system', 'factory_defaults', null);
    return true;
  }
}

export const db = new CraveDatabase();
