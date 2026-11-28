# Clone do Instagram do Pastor

Rede social estilo Instagram (feed, posts, stories, perfis) feita para a comunidade do pastor.

## Stack
- Next.js (App Router) + TypeScript
- Supabase (Auth, Postgres, Storage)

## Estrutura
- `src/app/` — páginas e rotas
- `src/components/` — componentes de UI
- `src/lib/` — cliente Supabase e utilitários
- `supabase/migrations/` — esquema do banco
- `public/` — arquivos estáticos

## Começando
```bash
cd clone-instagram-pastor
npm install
cp .env.example .env.local   # preencha as chaves do Supabase
npm run dev
```

## Roadmap
- [ ] Login/cadastro
- [ ] Perfil
- [ ] Criar post (foto + legenda)
- [ ] Feed
- [ ] Curtir e comentar
- [ ] Stories
