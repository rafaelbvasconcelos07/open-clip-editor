import express from 'express';
import { db } from './db.js';
import { runCycle } from './worker.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function startServer(port) {
  const app = express();
  app.use(express.urlencoded({ extended: false }));

  app.get('/', (_req, res) => {
    const pages = db.prepare('select * from pages order by id').all();
    const videos = db
      .prepare(
        `select v.*, p.name as page_name from videos v join pages p on p.id = v.page_id
         where v.status != 'seen' order by v.id desc limit 30`,
      )
      .all();
    res.send(`<!doctype html><html lang="pt-BR"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Clone do Instagram do Pastor</title>
<style>
body{font-family:system-ui,sans-serif;max-width:900px;margin:24px auto;padding:0 16px;color:#222}
table{width:100%;border-collapse:collapse;margin:8px 0 24px}td,th{padding:6px 8px;border-bottom:1px solid #ddd;text-align:left;font-size:14px}
input{padding:6px;margin:2px 0;width:100%;box-sizing:border-box}button{padding:6px 12px;cursor:pointer}
.err{color:#b00020}.ok{color:#0a7a2f}fieldset{margin-bottom:24px}
</style>
<h1>Clone do Instagram do Pastor</h1>
<form method="post" action="/run"><button>Verificar agora</button></form>

<h2>Páginas monitoradas</h2>
<table><tr><th>Nome</th><th>Instagram</th><th>Facebook (ID)</th><th>Última verificação</th><th></th></tr>
${pages.map((p) => `<tr><td>${esc(p.name)}</td><td>${esc(p.instagram_url)}</td><td>${esc(p.facebook_page_id)}</td>
<td>${esc(p.last_check || '—')}${p.last_error ? `<br><span class="err">${esc(p.last_error)}</span>` : ''}</td>
<td><form method="post" action="/pages/${p.id}/toggle" style="display:inline"><button>${p.enabled ? 'Pausar' : 'Ativar'}</button></form>
<form method="post" action="/pages/${p.id}/delete" style="display:inline" onsubmit="return confirm('Remover?')"><button>Remover</button></form></td></tr>`).join('') || '<tr><td colspan="5">Nenhuma página ainda.</td></tr>'}
</table>

<fieldset><legend>Adicionar página</legend>
<form method="post" action="/pages">
<input name="name" placeholder="Nome (ex.: Pastor Fulano)" required>
<input name="instagram_url" placeholder="Link do Instagram (https://www.instagram.com/usuario/)" required>
<input name="facebook_page_id" placeholder="ID da sua Página do Facebook" required>
<input name="facebook_token" placeholder="Token de acesso da Página (longa duração)" required>
<button>Adicionar</button></form>
<small>Na primeira verificação os vídeos que já existem são ignorados; só os novos são repostados.</small></fieldset>

<h2>Últimos vídeos</h2>
<table><tr><th>Página</th><th>Vídeo</th><th>Status</th></tr>
${videos.map((v) => `<tr><td>${esc(v.page_name)}</td><td><a href="${esc(v.ig_url)}" target="_blank">${esc(v.ig_id)}</a></td>
<td class="${v.status === 'posted' ? 'ok' : v.status === 'error' ? 'err' : ''}">${esc(v.status)}${v.error ? ` — ${esc(v.error)}` : ''}</td></tr>`).join('') || '<tr><td colspan="3">Nada ainda.</td></tr>'}
</table>`);
  });

  app.post('/pages', (req, res) => {
    const { name, instagram_url, facebook_page_id, facebook_token } = req.body;
    db.prepare('insert into pages (name, instagram_url, facebook_page_id, facebook_token) values (?,?,?,?)').run(
      name.trim(), instagram_url.trim(), facebook_page_id.trim(), facebook_token.trim(),
    );
    res.redirect('/');
  });
  app.post('/pages/:id/toggle', (req, res) => {
    db.prepare('update pages set enabled = 1 - enabled where id = ?').run(req.params.id);
    res.redirect('/');
  });
  app.post('/pages/:id/delete', (req, res) => {
    db.prepare('delete from pages where id = ?').run(req.params.id);
    res.redirect('/');
  });
  app.post('/run', (_req, res) => {
    runCycle();
    res.redirect('/');
  });

  // Só aceita conexões da própria máquina (o token da Página fica no banco local).
  app.listen(port, '127.0.0.1', () => console.log(`Painel: http://localhost:${port}`));
}
