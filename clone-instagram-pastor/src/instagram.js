import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import fs from 'node:fs';

const run = promisify(execFile);
const YTDLP = process.env.YTDLP_PATH || 'yt-dlp';

function baseArgs() {
  const args = ['--no-warnings'];
  if (process.env.YTDLP_COOKIES) args.push('--cookies', process.env.YTDLP_COOKIES);
  return args;
}

/** Normaliza o link do perfil para a aba de reels/vídeos. */
function profileUrl(url) {
  const u = url.trim().replace(/\/+$/, '');
  return /instagram\.com\/[^/]+$/.test(u) ? `${u}/reels/` : u;
}

/** Lista os posts mais recentes do perfil (sem baixar). */
export async function listRecent(instagramUrl, limit = 10) {
  const { stdout } = await run(
    YTDLP,
    [...baseArgs(), '--flat-playlist', '--playlist-end', String(limit), '-J', profileUrl(instagramUrl)],
    { maxBuffer: 50 * 1024 * 1024, timeout: 120_000 },
  );
  const data = JSON.parse(stdout);
  return (data.entries || [])
    .filter((e) => e && e.id)
    .map((e) => ({
      id: String(e.id),
      url: e.url || e.webpage_url || `https://www.instagram.com/reel/${e.id}/`,
      title: e.title || e.description || '',
    }));
}

/** Baixa um vídeo e devolve o caminho do arquivo. */
export async function download(video) {
  const out = path.resolve('data/downloads', `${video.id}.%(ext)s`);
  await run(
    YTDLP,
    [...baseArgs(), '-f', 'mp4/best', '--merge-output-format', 'mp4', '-o', out, video.url],
    { maxBuffer: 10 * 1024 * 1024, timeout: 10 * 60_000 },
  );
  const file = fs.readdirSync('data/downloads').find((f) => f.startsWith(`${video.id}.`));
  if (!file) throw new Error('Download terminou, mas o arquivo não foi encontrado');
  return path.resolve('data/downloads', file);
}
