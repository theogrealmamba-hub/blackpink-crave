// Cloudflare Pages Function: /api/state
// Stores and serves the global BLACKPINK CRAVE CMS state in Cloudflare D1.

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store'
};

async function ensureTables(db) {
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS crave_kv (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`
  ).run();
}

function isAuthorized(request, env) {
  const expected = env.ADMIN_PASSWORD || 'crave2026';
  const provided = request.headers.get('X-Admin-Key') || '';
  return provided === expected;
}

export async function onRequestGet({ env }) {
  if (!env.DB) {
    return new Response(
      JSON.stringify({ connected: false, state: null, auditLogs: [] }),
      { status: 200, headers: JSON_HEADERS }
    );
  }

  try {
    await ensureTables(env.DB);
    const stateRow = await env.DB.prepare('SELECT value, updated_at FROM crave_kv WHERE key = ?').bind('state').first();
    const auditRow = await env.DB.prepare('SELECT value FROM crave_kv WHERE key = ?').bind('auditLogs').first();

    return new Response(
      JSON.stringify({
        connected: true,
        updatedAt: stateRow?.updated_at || null,
        state: stateRow ? JSON.parse(stateRow.value) : null,
        auditLogs: auditRow ? JSON.parse(auditRow.value) : []
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ connected: false, error: err.message }),
      { status: 500, headers: JSON_HEADERS }
    );
  }
}

export async function onRequestPut({ request, env }) {
  if (!env.DB) {
    return new Response(
      JSON.stringify({ ok: false, error: 'D1 database binding (DB) is not configured.' }),
      { status: 503, headers: JSON_HEADERS }
    );
  }

  if (!isAuthorized(request, env)) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Unauthorized admin request.' }),
      { status: 401, headers: JSON_HEADERS }
    );
  }

  try {
    const body = await request.json();
    if (!body || !body.state || typeof body.state !== 'object') {
      return new Response(
        JSON.stringify({ ok: false, error: 'Invalid state payload.' }),
        { status: 400, headers: JSON_HEADERS }
      );
    }

    await ensureTables(env.DB);
    const now = new Date().toISOString();

    await env.DB.prepare(
      `INSERT INTO crave_kv (key, value, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
    ).bind('state', JSON.stringify(body.state), now).run();

    if (Array.isArray(body.auditLogs)) {
      await env.DB.prepare(
        `INSERT INTO crave_kv (key, value, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
      ).bind('auditLogs', JSON.stringify(body.auditLogs.slice(0, 200)), now).run();
    }

    return new Response(
      JSON.stringify({ ok: true, updatedAt: now }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: err.message }),
      { status: 500, headers: JSON_HEADERS }
    );
  }
}
