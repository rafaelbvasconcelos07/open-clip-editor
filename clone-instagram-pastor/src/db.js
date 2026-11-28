import Database from 'better-sqlite3';
import fs from 'node:fs';

fs.mkdirSync('data/downloads', { recursive: true });
export const db = new Database('data/app.db');
db.pragma('journal_mode = WAL');

db.exec(`
create table if not exists pages (
  id integer primary key autoincrement,
  name text not null,
  instagram_url text not null,
  facebook_page_id text not null,
  facebook_token text not null,
  enabled integer not null default 1,
  baselined integer not null default 0,
  last_check text,
  last_error text,
  created_at text default (datetime('now'))
);
create table if not exists videos (
  id integer primary key autoincrement,
  page_id integer not null references pages(id) on delete cascade,
  ig_id text not null,
  ig_url text not null,
  title text,
  status text not null,            -- seen | pending | posted | error
  fb_post_id text,
  error text,
  created_at text default (datetime('now')),
  unique (page_id, ig_id)
);
`);
