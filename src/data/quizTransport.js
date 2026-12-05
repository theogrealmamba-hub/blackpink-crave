const ROOM_PREFIX = 'crave_quiz_room_v1_';
const LEADERBOARD_KEY = 'crave_quiz_leaderboard_v1';

const channel = typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined'
  ? new BroadcastChannel('crave_quiz_sync_v1')
  : null;

function broadcast(code) {
  if (channel) {
    try { channel.postMessage({ type: 'room_update', code }); } catch {}
  }
}

export function subscribeQuizSync(onUpdate) {
  const onMsg = (e) => {
    if (e?.data?.type === 'room_update') onUpdate(e.data.code);
  };
  const onStorage = (e) => {
    if (e.key && e.key.startsWith(ROOM_PREFIX)) {
      onUpdate(e.key.slice(ROOM_PREFIX.length));
    }
    if (e.key === LEADERBOARD_KEY) onUpdate('leaderboard');
  };
  if (channel) channel.addEventListener('message', onMsg);
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
  return () => {
    if (channel) channel.removeEventListener('message', onMsg);
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
}

export function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'BP';
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function readLocalRoom(code) {
  try {
    const raw = localStorage.getItem(`${ROOM_PREFIX}${code.toUpperCase()}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLocalRoom(room) {
  try {
    localStorage.setItem(`${ROOM_PREFIX}${room.code.toUpperCase()}`, JSON.stringify(room));
    broadcast(room.code);
  } catch {}
}

export async function createRoom({ hostName, levelId, quizType = 'classic', questionIds }) {
  const code = generateRoomCode();
  const hostId = `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const room = {
    code,
    levelId,
    quizType,
    status: 'waiting',
    hostId,
    questionIds,
    createdAt: new Date().toISOString(),
    startedAt: null,
    players: [
      { id: hostId, name: hostName.trim(), score: 0, correctCount: 0, answeredCount: 0, totalTimeMs: 0, finished: false }
    ]
  };
  writeLocalRoom(room);

  try {
    const res = await fetch('/api/quiz-room', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create', room })
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.room) writeLocalRoom(data.room);
    }
  } catch {}

  return { room, playerId: hostId };
}

export async function joinRoom({ code, playerName }) {
  const cleanCode = code.trim().toUpperCase();
  const playerId = `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const player = {
    id: playerId,
    name: playerName.trim(),
    score: 0,
    correctCount: 0,
    answeredCount: 0,
    totalTimeMs: 0,
    finished: false
  };

  try {
    const res = await fetch('/api/quiz-room', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'join', code: cleanCode, player })
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.room) {
        writeLocalRoom(data.room);
        return { room: data.room, playerId };
      }
    }
  } catch {}

  const local = readLocalRoom(cleanCode);
  if (!local) throw new Error('Room not found. Check the room code and try again.');
  if (local.status === 'finished') throw new Error('This match has already finished.');
  local.players = [...local.players, player];
  writeLocalRoom(local);
  return { room: local, playerId };
}

export async function fetchRoom(code) {
  const cleanCode = (code || '').trim().toUpperCase();
  if (!cleanCode) return null;
  try {
    const res = await fetch(`/api/quiz-room?code=${encodeURIComponent(cleanCode)}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data?.room) {
        writeLocalRoom(data.room);
        return data.room;
      }
    }
  } catch {}
  return readLocalRoom(cleanCode);
}

export async function startRoomGame(code) {
  const cleanCode = code.trim().toUpperCase();
  const local = readLocalRoom(cleanCode);
  if (local) {
    local.status = 'playing';
    local.startedAt = new Date().toISOString();
    writeLocalRoom(local);
  }
  try {
    const res = await fetch('/api/quiz-room', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'start', code: cleanCode })
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.room) writeLocalRoom(data.room);
    }
  } catch {}
  return readLocalRoom(cleanCode);
}

export async function submitRoomProgress({ code, playerId, score, correctCount, answeredCount, totalTimeMs, finished }) {
  const cleanCode = code.trim().toUpperCase();
  const local = readLocalRoom(cleanCode);
  if (local) {
    local.players = local.players.map(p =>
      p.id === playerId
        ? { ...p, score, correctCount, answeredCount, totalTimeMs, finished }
        : p
    );
    if (local.players.length > 0 && local.players.every(p => p.finished)) {
      local.status = 'finished';
    }
    writeLocalRoom(local);
  }

  try {
    const res = await fetch('/api/quiz-room', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'progress',
        code: cleanCode,
        playerId,
        score,
        correctCount,
        answeredCount,
        totalTimeMs,
        finished
      })
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.room) writeLocalRoom(data.room);
    }
  } catch {}

  return readLocalRoom(cleanCode);
}

export function sortScores(entries) {
  return [...entries].sort((a, b) => {
    if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
    return (a.totalTimeMs || 0) - (b.totalTimeMs || 0);
  });
}

export async function fetchLeaderboard({ levelId = 'all', quizType = 'classic', mode = 'all' } = {}) {
  try {
    const qs = `leaderboard=${encodeURIComponent(levelId)}&quizType=${encodeURIComponent(quizType)}&mode=${encodeURIComponent(mode)}`;
    const res = await fetch(`/api/quiz-room?${qs}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data?.connected && Array.isArray(data.entries)) {
        return sortScores(data.entries);
      }
    }
  } catch {}

  try {
    const list = JSON.parse(localStorage.getItem(LEADERBOARD_KEY) || '[]');
    const filtered = list.filter(e => {
      if (levelId !== 'all' && e.levelId !== levelId) return false;
      if (quizType !== 'all' && (e.quizType || 'classic') !== quizType) return false;
      if (mode !== 'all' && e.mode !== mode) return false;
      return true;
    });
    return sortScores(filtered).slice(0, 25);
  } catch {
    return [];
  }
}

export async function saveLeaderboardEntry(entry) {
  const cleanEntry = {
    id: `lb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: entry.name.trim(),
    levelId: entry.levelId,
    quizType: entry.quizType || 'classic',
    mode: entry.mode,
    score: entry.score,
    correctCount: entry.correctCount,
    totalQuestions: entry.totalQuestions,
    totalTimeMs: entry.totalTimeMs,
    playedAt: new Date().toISOString()
  };

  try {
    const existing = JSON.parse(localStorage.getItem(LEADERBOARD_KEY) || '[]');
    const updated = sortScores([cleanEntry, ...existing]).slice(0, 100);
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(updated));
    broadcast('leaderboard');
  } catch {}

  try {
    await fetch('/api/quiz-room', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'leaderboard', entry: cleanEntry })
    });
  } catch {}

  return cleanEntry;
}
