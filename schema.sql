-- BLACKPINK CRAVE — Cloudflare D1 Schema (Free Tier)
-- Tables are also auto-created on first API request if not yet initialized.

CREATE TABLE IF NOT EXISTS crave_kv (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS crave_queries (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  topic TEXT NOT NULL,
  message TEXT NOT NULL,
  resolved INTEGER NOT NULL DEFAULT 0,
  submitted_at TEXT NOT NULL
);
