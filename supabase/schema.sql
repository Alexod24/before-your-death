-- ============================================================================
-- BEFORE-YOUR-DEATH (BYD) — Esquema Multi-Usuario + Listas Vinculadas
-- Ejecuta este script completo en el SQL Editor de tu proyecto en Supabase.
-- ============================================================================

-- 1. Tabla de Usuarios (Login ligero con credenciales predeterminadas y registro libre)
create table if not exists public.bucket_users (
  username text primary key,
  display_name text not null,
  password text not null,
  avatar_emoji text not null default '⚡',
  created_at timestamptz not null default now()
);

-- 2. Tabla de Listas (Bucket Lists personales y vinculadas)
create table if not exists public.bucket_lists (
  id text primary key,
  title text not null,
  description text not null default '',
  is_shared boolean not null default false,
  cover_emoji text not null default '❤️',
  theme_color text not null default 'coral',
  author_names text[] not null default array['Alex'],
  owner_username text not null default 'alex',
  member_usernames text[] not null default array['alex'],
  share_code text unique,
  created_at timestamptz not null default now()
);

-- Si la tabla ya existía de la versión anterior, añadimos las columnas nuevas
alter table public.bucket_lists add column if not exists owner_username text not null default 'alex';
alter table public.bucket_lists add column if not exists member_usernames text[] not null default array['alex'];
alter table public.bucket_lists add column if not exists share_code text;

create unique index if not exists idx_bucket_lists_share_code on public.bucket_lists(share_code) where share_code is not null;

-- 3. Tabla de Tareas / Deseos
create table if not exists public.bucket_tasks (
  id text primary key,
  list_id text not null references public.bucket_lists(id) on delete cascade,
  title text not null,
  description text,
  category text not null default 'couple',
  category_label text not null default 'Citas & Intimidad',
  completed boolean not null default false,
  completed_at text,
  completed_by text,
  created_at text not null,
  created_at_ts timestamptz not null default now(),
  created_by text default 'Alex',
  target_date text,
  priority text not null default 'medium',
  notes text
);

create index if not exists idx_bucket_tasks_list_id on public.bucket_tasks(list_id);

-- 4. Habilitar Row Level Security (RLS)
alter table public.bucket_users enable row level security;
alter table public.bucket_lists enable row level security;
alter table public.bucket_tasks enable row level security;

-- Políticas para bucket_users
drop policy if exists "Acceso publico lectura bucket_users" on public.bucket_users;
create policy "Acceso publico lectura bucket_users"
  on public.bucket_users for select using (true);

drop policy if exists "Acceso publico escritura bucket_users" on public.bucket_users;
create policy "Acceso publico escritura bucket_users"
  on public.bucket_users for insert with check (true);

drop policy if exists "Acceso publico actualizacion bucket_users" on public.bucket_users;
create policy "Acceso publico actualizacion bucket_users"
  on public.bucket_users for update using (true);

-- Políticas para bucket_lists
drop policy if exists "Acceso publico lectura bucket_lists" on public.bucket_lists;
create policy "Acceso publico lectura bucket_lists"
  on public.bucket_lists for select using (true);

drop policy if exists "Acceso publico escritura bucket_lists" on public.bucket_lists;
create policy "Acceso publico escritura bucket_lists"
  on public.bucket_lists for insert with check (true);

drop policy if exists "Acceso publico actualizacion bucket_lists" on public.bucket_lists;
create policy "Acceso publico actualizacion bucket_lists"
  on public.bucket_lists for update using (true);

drop policy if exists "Acceso publico eliminacion bucket_lists" on public.bucket_lists;
create policy "Acceso publico eliminacion bucket_lists"
  on public.bucket_lists for delete using (true);

-- Políticas para bucket_tasks
drop policy if exists "Acceso publico lectura bucket_tasks" on public.bucket_tasks;
create policy "Acceso publico lectura bucket_tasks"
  on public.bucket_tasks for select using (true);

drop policy if exists "Acceso publico escritura bucket_tasks" on public.bucket_tasks;
create policy "Acceso publico escritura bucket_tasks"
  on public.bucket_tasks for insert with check (true);

drop policy if exists "Acceso publico actualizacion bucket_tasks" on public.bucket_tasks;
create policy "Acceso publico actualizacion bucket_tasks"
  on public.bucket_tasks for update using (true);

drop policy if exists "Acceso publico eliminacion bucket_tasks" on public.bucket_tasks;
create policy "Acceso publico eliminacion bucket_tasks"
  on public.bucket_tasks for delete using (true);

-- 5. Habilitar Realtime
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'bucket_lists'
  ) then
    alter publication supabase_realtime add table public.bucket_lists;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'bucket_tasks'
  ) then
    alter publication supabase_realtime add table public.bucket_tasks;
  end if;
end $$;

-- 6. Usuarios predeterminados: Alex y Geraldine
insert into public.bucket_users (username, display_name, password, avatar_emoji)
values
  ('alex', 'Alex', 'alex', '⚡'),
  ('geraldine', 'Geraldine', 'geraldine', '❤️')
on conflict (username) do nothing;

-- Limpiar listas antiguas de prueba si existían
delete from public.bucket_lists where id in ('aventuras-geraldine-alex', 'mi-lista-personal');

-- 7. Buckets personales + Lista compartida vinculada
insert into public.bucket_lists (id, title, description, is_shared, cover_emoji, theme_color, author_names, owner_username, member_usernames, share_code)
values
  ('mi-lista-alex', 'Mi Bucket Personal (Alex)', 'Metas y sueños individuales de Alex antes de morir.', false, '⚡', 'volt', array['Alex'], 'alex', array['alex'], 'ALEX-01'),
  ('mi-lista-geraldine', 'Mi Bucket Personal (Geraldine)', 'Metas, gustos y sueños individuales de Geraldine.', false, '🌸', 'purple', array['Geraldine'], 'geraldine', array['geraldine'], 'GERA-01'),
  ('amor-contra-viento-y-marea', 'Amor contra viento y marea', 'Nuestra lista vinculada de momentos, citas románticas y locuras juntos.', true, '❤️✨', 'coral', array['Alex', 'Geraldine'], 'alex', array['alex', 'geraldine'], 'AMOR-2026')
on conflict (id) do update set
  owner_username = excluded.owner_username,
  member_usernames = excluded.member_usernames,
  share_code = excluded.share_code;

-- 8. Tareas iniciales
insert into public.bucket_tasks (id, list_id, title, description, category, category_label, completed, completed_at, completed_by, created_at, created_by, target_date, priority, notes)
values
  ('couple-ramen', 'amor-contra-viento-y-marea', 'Ir a comer ramen calientito en una noche lluviosa', 'Pedir dos bowls bien servidos con extra huevo y gyozas para compartir.', 'simple', 'Comida & Salidas', true, '15 de Noviembre', 'Geraldine', '10 de Noviembre, 2026', 'Geraldine', null, 'high', null),
  ('couple-cine', 'amor-contra-viento-y-marea', 'Ir al cine en la última función con palomitas grandes y besarnos en el fondo', 'Elegir una película de terror o estreno para acurrucarnos toda la función.', 'skills', 'Cine & Planes Caseros', false, null, null, '12 de Noviembre, 2026', 'Alex', 'Este fin de semana', 'high', null),
  ('couple-carro', 'amor-contra-viento-y-marea', 'Hacer el amor en el carro en un mirador con los vidrios empañados', 'Manejar de noche a un lugar tranquilo con buena música y dejarnos llevar sin prisa.', 'couple', 'Citas & Intimidad', false, null, null, '14 de Noviembre, 2026', 'Alex', 'Próxima escapada nocturna', 'high', null),
  ('couple-playa', 'amor-contra-viento-y-marea', 'Cenar pizza artesanal en la playa viendo el atardecer con velitas', 'Llevar una manta, nuestra música favorita y hablar durante horas.', 'couple', 'Citas & Intimidad', true, '22 de Noviembre', 'Alex', '10 de Noviembre, 2026', 'Alex', null, 'high', null),
  ('alex-21k', 'mi-lista-alex', 'Correr mis primeros 21K oficiales sin parar a caminar', 'Completar la media maratón.', 'skills', 'Proyectos & Retos', false, null, null, '01 de Noviembre, 2026', 'Alex', 'Octubre 2027', 'medium', null),
  ('gera-skincare', 'mi-lista-geraldine', 'Hacer un viaje de spa y relajación total un fin de semana', 'Desconectarme de todo y consentirme.', 'simple', 'Comida & Salidas', false, null, null, '05 de Noviembre, 2026', 'Geraldine', null, 'medium', null)
on conflict (id) do nothing;
