import fs from 'node:fs';
import path from 'node:path';

const VERSION = process.env.FB_GRAPH_VERSION || 'v21.0';

/** Publica um vídeo local numa Página do Facebook. Devolve o id do vídeo/post. */
export async function postVideo({ pageId, token, file, description }) {
  const form = new FormData();
  form.append('access_token', token);
  form.append('description', description || '');
  form.append('source', new Blob([fs.readFileSync(file)]), path.basename(file));

  const res = await fetch(`https://graph-video.facebook.com/${VERSION}/${pageId}/videos`, {
    method: 'POST',
    body: form,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) {
    throw new Error(json.error?.message || `Facebook respondeu ${res.status}`);
  }
  return json.id;
}
