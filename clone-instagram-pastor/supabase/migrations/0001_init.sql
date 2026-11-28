create table profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null,
  avatar_url text,
  bio text,
  created_at timestamptz default now()
);

create table posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references profiles on delete cascade,
  image_url text not null,
  caption text,
  created_at timestamptz default now()
);

create table likes (
  post_id uuid references posts on delete cascade,
  user_id uuid references profiles on delete cascade,
  primary key (post_id, user_id)
);

create table comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts on delete cascade,
  author_id uuid not null references profiles on delete cascade,
  body text not null,
  created_at timestamptz default now()
);

alter table profiles enable row level security;
alter table posts enable row level security;
alter table likes enable row level security;
alter table comments enable row level security;

create policy "leitura publica" on profiles for select using (true);
create policy "leitura publica" on posts for select using (true);
create policy "leitura publica" on likes for select using (true);
create policy "leitura publica" on comments for select using (true);
create policy "dono edita perfil" on profiles for all using (auth.uid() = id);
create policy "dono gerencia posts" on posts for all using (auth.uid() = author_id);
create policy "dono gerencia likes" on likes for all using (auth.uid() = user_id);
create policy "dono gerencia comentarios" on comments for all using (auth.uid() = author_id);
