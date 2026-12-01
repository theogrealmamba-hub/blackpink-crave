// Cloudflare Pages Function: /api/queries
// Public POST for /query submissions; Admin GET/PATCH/DELETE for /admin review.

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store'
};

async function ensureTable(db) {
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS crave_queries (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      topic TEXT NOT NULL,
      message TEXT NOT NULL,
      resolved INTEGER NOT NULL DEFAULT 0,
      submitted_at TEXT NOT NULL
    )`
  ).run();
}

function isAuthorized(request, env) {
  const expected = env.ADMIN_PASSWORD || 'crave2026';
  const provided = request.headers.get('X-Admin-Key') || '';
  return provided === expected;
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) {
    return new Response(JSON.stringify({ connected: false, queries: [] }), { status: 200, headers: JSON_HEADERS });
  }
  if (!isAuthorized(request, env)) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), { status: 401, headers: JSON_HEADERS });
  }

  try {
    await ensureTable(env.DB);
    const { results } = await env.DB.prepare(
      'SELECT id, type, name, topic, message, resolved, submitted_at FROM crave_queries ORDER BY submitted_at DESC LIMIT 250'
    ).all();

    const queries = (results || []).map(r => ({
      id: r.id,
      type: r.type,
      name: r.name,
      topic: r.topic,
      message: r.message,
      resolved: Boolean(r.resolved),
      submittedAt: r.submitted_at
    }));

    return new Response(JSON.stringify({ connected: true, queries }), { status: 200, headers: JSON_HEADERS });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: err.message }), { status: 500, headers: JSON_HEADERS });
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) {
    return new Response(JSON.stringify({ ok: false, error: 'D1 not bound' }), { status: 503, headers: JSON_HEADERS });
  }

  try {
    const body = await request.json();
    const message = String(body?.message || '').trim();
    if (!message) {
      return new Response(JSON.stringify({ ok: false, error: 'Message is required.' }), { status: 400, headers: JSON_HEADERS });
    }

    await ensureTable(env.DB);
    const entry = {
      id: String(body?.id || `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`),
      type: String(body?.type || 'General Query').slice(0, 80),
      name: String(body?.name || 'Anonymous BLINK').trim().slice(0, 80) || 'Anonymous BLINK',
      topic: String(body?.topic || 'General').trim().slice(0, 120) || 'General',
      message: message.slice(0, 4000),
      resolved: false,
      submittedAt: new Date().toISOString()
    };

    await env.DB.prepare(
      `INSERT INTO crave_queries (id, type, name, topic, message, resolved, submitted_at)
       VALUES (?, ?, ?, ?, ?, 0, ?)`
    ).bind(entry.id, entry.type, entry.name, entry.topic, entry.message, entry.submittedAt).run();

    return new Response(JSON.stringify({ ok: true, query: entry }), { status: 201, headers: JSON_HEADERS });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: err.message }), { status: 500, headers: JSON_HEADERS });
  }
}

export async function onRequestPatch({ request, env }) {
  if (!env.DB) {
    return new Response(JSON.stringify({ ok: false, error: 'D1 not bound' }), { status: 503, headers: JSON_HEADERS });
  }
  if (!isAuthorized(request, env)) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), { status: 401, headers: JSON_HEADERS });
  }

  try {
    const body = await request.json();
    const id = String(body?.id || '');
    if (!id) {
      return new Response(JSON.stringify({ ok: false, error: 'Query ID is required.' }), { status: 400, headers: JSON_HEADERS });
    }
    await ensureTable(env.DB);
    await env.DB.prepare(
      'UPDATE crave_queries SET resolved = CASE WHEN resolved = 1 THEN 0 ELSE 1 END WHERE id = ?'
    ).bind(id).run();

    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: err.message }), { status: 500, headers: JSON_HEADERS });
  }
}

export async function onRequestDelete({ request, env }) {
  if (!env.DB) {
    return new Response(JSON.stringify({ ok: false, error: 'D1 not bound' }), { status: 503, headers: JSON_HEADERS });
  }
  if (!isAuthorized(request, env)) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), { status: 401, headers: JSON_HEADERS });
  }

  try {
    const body = await request.json();
    const id = String(body?.id || '');
    if (!id) {
      return new Response(JSON.stringify({ ok: false, error: 'Query ID is required.' }), { status: 400, headers: JSON_HEADERS });
    }
    await ensureTable(env.DB);
    await env.DB.prepare('DELETE FROM crave_queries WHERE id = ?').bind(id).run();

    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: err.message }), { status: 500, headers: JSON_HEADERS });
  }
}
