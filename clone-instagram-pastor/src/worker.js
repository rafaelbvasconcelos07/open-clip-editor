import fs from 'node:fs';
import { db } from './db.js';
import { listRecent, download } from './instagram.js';
import { postVideo } from './facebook.js';

const RECENT = Number(process.env.RECENT_POSTS || 10);
let running = false;

const insertVideo = db.prepare(
  'insert or ignore into videos (page_id, ig_id, ig_url, title, status) values (?, ?, ?, ?, ?)',
);

async function processPage(page) {
  const recent = await listRecent(page.instagram_url, RECENT);

  // Primeira verificação: marca o que já existe como "visto" para não repostar o histórico.
  if (!page.baselined) {
    for (const v of recent) insertVideo.run(page.id, v.id, v.url, v.title, 'seen');
    db.prepare('update pages set baselined = 1 where id = ?').run(page.id);
    console.log(`[${page.name}] baseline: ${recent.length} vídeos existentes ignorados`);
    return;
  }

  for (const v of recent) insertVideo.run(page.id, v.id, v.url, v.title, 'pending');

  const pending = db
    .prepare("select * from videos where page_id = ? and status in ('pending','error') order by id")
    .all(page.id);

  for (const v of pending) {
    let file;
    try {
      console.log(`[${page.name}] baixando ${v.ig_url}`);
      file = await download({ id: v.ig_id, url: v.ig_url });
      console.log(`[${page.name}] postando no Facebook`);
      const fbId = await postVideo({
        pageId: page.facebook_page_id,
        token: page.facebook_token,
        file,
        description: v.title,
      });
      db.prepare("update videos set status='posted', fb_post_id=?, error=null where id=?").run(fbId, v.id);
      console.log(`[${page.name}] ✔ postado (${fbId})`);
    } catch (err) {
      db.prepare("update videos set status='error', error=? where id=?").run(String(err.message), v.id);
      console.error(`[${page.name}] ✖ ${err.message}`);
    } finally {
      if (file) fs.rm(file, { force: true }, () => {});
    }
  }
}

export async function runCycle() {
  if (running) return;
  running = true;
  try {
    for (const page of db.prepare('select * from pages where enabled = 1').all()) {
      try {
        await processPage(page);
        db.prepare("update pages set last_check = datetime('now'), last_error = null where id = ?").run(page.id);
      } catch (err) {
        db.prepare("update pages set last_check = datetime('now'), last_error = ? where id = ?").run(
          String(err.message),
          page.id,
        );
        console.error(`[${page.name}] erro ao verificar: ${err.message}`);
      }
    }
  } finally {
    running = false;
  }
}
