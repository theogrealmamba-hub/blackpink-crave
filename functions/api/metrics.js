const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store'
};

async function ensureTable(db) {
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS crave_metrics (
      key TEXT PRIMARY KEY,
      count INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    )`
  ).run();
}

function isAuthorized(request, env) {
  const expected = env.ADMIN_PASSWORD || 'crave2026';
  const provided = request.headers.get('X-Admin-Key') || '';
  return provided === expected;
}

async function incrementKey(db, key, now) {
  await db.prepare(
    `INSERT INTO crave_metrics (key, count, updated_at)
     VALUES (?, 1, ?)
     ON CONFLICT(key) DO UPDATE SET count = count + 1, updated_at = excluded.updated_at`
  ).bind(key, now).run();
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) {
    return new Response(
      JSON.stringify({ connected: false, totalVisits: 0, todayVisits: 0, appInstalls: 0, standaloneOpens: 0 }),
      { status: 200, headers: JSON_HEADERS }
    );
  }
  if (!isAuthorized(request, env)) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), { status: 401, headers: JSON_HEADERS });
  }

  try {
    await ensureTable(env.DB);
    const todayKey = `visits_${new Date().toISOString().slice(0, 10)}`;
    const { results } = await env.DB.prepare(
      'SELECT key, count FROM crave_metrics WHERE key IN (?, ?, ?, ?)'
    ).bind('total_visits', todayKey, 'app_installs', 'standalone_opens').all();

    const map = Object.fromEntries((results || []).map(r => [r.key, Number(r.count) || 0]));

    return new Response(
      JSON.stringify({
        connected: true,
        totalVisits: map.total_visits || 0,
        todayVisits: map[todayKey] || 0,
        appInstalls: map.app_installs || 0,
        standaloneOpens: map.standalone_opens || 0
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: err.message }), { status: 500, headers: JSON_HEADERS });
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) {
    return new Response(JSON.stringify({ ok: false, connected: false }), { status: 200, headers: JSON_HEADERS });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const event = String(body?.event || '');
    const now = new Date().toISOString();
    await ensureTable(env.DB);

    if (event === 'visit') {
      const todayKey = `visits_${now.slice(0, 10)}`;
      await incrementKey(env.DB, 'total_visits', now);
      await incrementKey(env.DB, todayKey, now);
    } else if (event === 'install') {
      await incrementKey(env.DB, 'app_installs', now);
    } else if (event === 'standalone_open') {
      await incrementKey(env.DB, 'standalone_opens', now);
    } else {
      return new Response(JSON.stringify({ ok: false, error: 'Unknown event' }), { status: 400, headers: JSON_HEADERS });
    }

    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: err.message }), { status: 500, headers: JSON_HEADERS });
  }
}
