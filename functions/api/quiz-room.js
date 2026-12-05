const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store'
};

async function ensureTables(db) {
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS crave_quiz_rooms (
      code TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`
  ).run();
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS crave_quiz_leaderboard (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      level_id TEXT NOT NULL,
      quiz_type TEXT NOT NULL DEFAULT 'classic',
      mode TEXT NOT NULL,
      score INTEGER NOT NULL,
      correct_count INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      total_time_ms INTEGER NOT NULL,
      played_at TEXT NOT NULL
    )`
  ).run();
  try {
    await db.prepare("ALTER TABLE crave_quiz_leaderboard ADD COLUMN quiz_type TEXT NOT NULL DEFAULT 'classic'").run();
  } catch {}
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = (url.searchParams.get('code') || '').trim().toUpperCase();
  const leaderboardLevel = url.searchParams.get('leaderboard');

  if (!env.DB) {
    return new Response(JSON.stringify({ connected: false, room: null, entries: [] }), { status: 200, headers: JSON_HEADERS });
  }

  try {
    await ensureTables(env.DB);

    if (leaderboardLevel !== null) {
      const quizType = url.searchParams.get('quizType') || 'all';
      const mode = url.searchParams.get('mode') || 'all';
      const clauses = [];
      const bindings = [];
      if (leaderboardLevel !== 'all') {
        clauses.push('level_id = ?');
        bindings.push(leaderboardLevel);
      }
      if (quizType !== 'all') {
        clauses.push('quiz_type = ?');
        bindings.push(quizType);
      }
      if (mode !== 'all') {
        clauses.push('mode = ?');
        bindings.push(mode);
      }
      const whereSql = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
      const sql = `SELECT id, name, level_id, quiz_type, mode, score, correct_count, total_questions, total_time_ms, played_at FROM crave_quiz_leaderboard ${whereSql} ORDER BY score DESC, total_time_ms ASC LIMIT 30`;
      const stmt = bindings.length ? env.DB.prepare(sql).bind(...bindings) : env.DB.prepare(sql);

      const { results } = await stmt.all();
      const entries = (results || []).map(r => ({
        id: r.id,
        name: r.name,
        levelId: r.level_id,
        quizType: r.quiz_type || 'classic',
        mode: r.mode,
        score: r.score,
        correctCount: r.correct_count,
        totalQuestions: r.total_questions,
        totalTimeMs: r.total_time_ms,
        playedAt: r.played_at
      }));
      return new Response(JSON.stringify({ connected: true, entries }), { status: 200, headers: JSON_HEADERS });
    }

    if (code) {
      const row = await env.DB.prepare('SELECT data FROM crave_quiz_rooms WHERE code = ?').bind(code).first();
      return new Response(JSON.stringify({ connected: true, room: row ? JSON.parse(row.data) : null }), { status: 200, headers: JSON_HEADERS });
    }

    return new Response(JSON.stringify({ connected: true }), { status: 200, headers: JSON_HEADERS });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: err.message }), { status: 500, headers: JSON_HEADERS });
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) {
    return new Response(JSON.stringify({ connected: false }), { status: 200, headers: JSON_HEADERS });
  }

  try {
    await ensureTables(env.DB);
    const body = await request.json();
    const action = body?.action;
    const now = new Date().toISOString();

    if (action === 'create' && body.room?.code) {
      const code = String(body.room.code).toUpperCase();
      await env.DB.prepare(
        `INSERT INTO crave_quiz_rooms (code, data, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(code) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`
      ).bind(code, JSON.stringify(body.room), now).run();
      return new Response(JSON.stringify({ ok: true, room: body.room }), { status: 200, headers: JSON_HEADERS });
    }

    if (action === 'join' && body.code && body.player) {
      const code = String(body.code).toUpperCase();
      const row = await env.DB.prepare('SELECT data FROM crave_quiz_rooms WHERE code = ?').bind(code).first();
      if (!row) return new Response(JSON.stringify({ ok: false, error: 'Room not found' }), { status: 404, headers: JSON_HEADERS });
      const room = JSON.parse(row.data);
      if (room.status === 'finished') return new Response(JSON.stringify({ ok: false, error: 'Match finished' }), { status: 400, headers: JSON_HEADERS });
      room.players = [...(room.players || []), body.player];
      await env.DB.prepare('UPDATE crave_quiz_rooms SET data = ?, updated_at = ? WHERE code = ?').bind(JSON.stringify(room), now, code).run();
      return new Response(JSON.stringify({ ok: true, room }), { status: 200, headers: JSON_HEADERS });
    }

    if (action === 'start' && body.code) {
      const code = String(body.code).toUpperCase();
      const row = await env.DB.prepare('SELECT data FROM crave_quiz_rooms WHERE code = ?').bind(code).first();
      if (!row) return new Response(JSON.stringify({ ok: false, error: 'Room not found' }), { status: 404, headers: JSON_HEADERS });
      const room = JSON.parse(row.data);
      room.status = 'playing';
      room.startedAt = now;
      await env.DB.prepare('UPDATE crave_quiz_rooms SET data = ?, updated_at = ? WHERE code = ?').bind(JSON.stringify(room), now, code).run();
      return new Response(JSON.stringify({ ok: true, room }), { status: 200, headers: JSON_HEADERS });
    }

    if (action === 'progress' && body.code && body.playerId) {
      const code = String(body.code).toUpperCase();
      const row = await env.DB.prepare('SELECT data FROM crave_quiz_rooms WHERE code = ?').bind(code).first();
      if (!row) return new Response(JSON.stringify({ ok: false, error: 'Room not found' }), { status: 404, headers: JSON_HEADERS });
      const room = JSON.parse(row.data);
      room.players = (room.players || []).map(p =>
        p.id === body.playerId
          ? {
              ...p,
              score: Number(body.score || 0),
              correctCount: Number(body.correctCount || 0),
              answeredCount: Number(body.answeredCount || 0),
              totalTimeMs: Number(body.totalTimeMs || 0),
              finished: Boolean(body.finished)
            }
          : p
      );
      if (room.players.length > 0 && room.players.every(p => p.finished)) {
        room.status = 'finished';
      }
      await env.DB.prepare('UPDATE crave_quiz_rooms SET data = ?, updated_at = ? WHERE code = ?').bind(JSON.stringify(room), now, code).run();
      return new Response(JSON.stringify({ ok: true, room }), { status: 200, headers: JSON_HEADERS });
    }

    if (action === 'leaderboard' && body.entry) {
      const e = body.entry;
      await env.DB.prepare(
        `INSERT INTO crave_quiz_leaderboard (id, name, level_id, quiz_type, mode, score, correct_count, total_questions, total_time_ms, played_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        String(e.id),
        String(e.name).slice(0, 40),
        String(e.levelId),
        String(e.quizType || 'classic'),
        String(e.mode || 'solo'),
        Number(e.score || 0),
        Number(e.correctCount || 0),
        Number(e.totalQuestions || 0),
        Number(e.totalTimeMs || 0),
        String(e.playedAt || now)
      ).run();
      return new Response(JSON.stringify({ ok: true }), { status: 201, headers: JSON_HEADERS });
    }

    return new Response(JSON.stringify({ ok: false, error: 'Invalid action' }), { status: 400, headers: JSON_HEADERS });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: err.message }), { status: 500, headers: JSON_HEADERS });
  }
}
