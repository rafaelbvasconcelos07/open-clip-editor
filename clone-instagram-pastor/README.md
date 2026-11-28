# Clone do Instagram do Pastor

Roda local no seu computador. A cada 15 minutos (configurável) ele olha as páginas do
Instagram que você cadastrou, baixa os **vídeos novos** e posta o mesmo vídeo, sem edição,
na sua Página do Facebook.

## Requisitos
- Node 20+
- [`yt-dlp`](https://github.com/yt-dlp/yt-dlp#installation) e `ffmpeg` instalados (no PATH)
- Uma Página do Facebook sua + token de acesso da Página (veja abaixo)

## Rodando
```bash
cd clone-instagram-pastor
npm install
cp .env.example .env
npm start
```
Abra http://localhost:3000, cadastre a página (nome, link do Instagram, ID da sua Página
do Facebook e o token) e pronto. Deixe o computador ligado com o programa aberto.

- `npm run once` faz uma única verificação e sai.
- Na **primeira** verificação de cada página, os vídeos que já existem são ignorados
  (só os novos dali em diante são repostados).
- Se a postagem falhar (internet caiu, token vencido), o vídeo fica como `error` e é
  tentado de novo no próximo ciclo. Nunca posta o mesmo vídeo duas vezes.
- Os dados ficam em `data/` (banco SQLite). O painel só aceita acesso da própria máquina.

## Como pegar o ID e o token da Página do Facebook
1. Crie um app em https://developers.facebook.com (tipo "Empresa").
2. No Graph API Explorer, escolha seu app e gere um token de usuário com as permissões
   `pages_show_list`, `pages_read_engagement` e `pages_manage_posts`.
3. Chame `GET /me/accounts`: a resposta traz o `id` e o `access_token` de cada Página sua.
4. Para o token não vencer em poucas horas, troque o token de usuário por um de longa
   duração (`/oauth/access_token?grant_type=fb_exchange_token...`) **antes** de chamar
   `/me/accounts`; os tokens de Página vindos de um token longo não expiram.

## Instagram: pontos de atenção
- Sem API oficial para páginas de terceiros, o download usa `yt-dlp`. O Instagram às
  vezes pede login ou bloqueia. Se acontecer, exporte os cookies do seu navegador
  (formato Netscape) e aponte `YTDLP_COOKIES` no `.env`.
- Não reduza demais o intervalo; 15 min é um bom equilíbrio.
- Idealmente, use uma conta secundária para os cookies, não a sua principal.
