-- Tierra de Nadie: base de datos
-- Regla general: todo cerrado por defecto (RLS). Solo se abre lo que está escrito acá.

-- ===== Perfiles =====
create table if not exists public.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null default 'Soldado' check (char_length(nombre) between 2 and 24),
  es_editor boolean not null default false,
  creado timestamptz not null default now()
);
alter table public.perfiles enable row level security;

-- Cada uno ve su propio perfil
create policy "ver mi perfil" on public.perfiles
  for select to authenticated using (id = auth.uid());

-- Cada uno crea su propio perfil, y nunca como editor
create policy "crear mi perfil" on public.perfiles
  for insert to authenticated with check (id = auth.uid() and es_editor = false);

-- Cada uno cambia su propio nombre, pero no puede darse permisos de editor
create policy "editar mi perfil" on public.perfiles
  for update to authenticated using (id = auth.uid())
  with check (id = auth.uid() and es_editor = (select p.es_editor from public.perfiles p where p.id = auth.uid()));

-- Función de ayuda: ¿el usuario actual es editor?
create or replace function public.soy_editor() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select es_editor from public.perfiles where id = auth.uid()), false)
$$;
revoke all on function public.soy_editor() from public;
grant execute on function public.soy_editor() to authenticated;

-- ===== Versiones del juego (cartas, facciones, mazos) =====
create table if not exists public.versiones (
  id bigint generated always as identity primary key,
  estado text not null check (estado in ('borrador','publicada','archivada')),
  datos jsonb not null,
  nota text,
  autor uuid references auth.users(id),
  creado timestamptz not null default now()
);
alter table public.versiones enable row level security;

-- Cualquiera, incluso sin cuenta, lee la versión publicada (la necesita para jugar)
create policy "leer publicada" on public.versiones
  for select to anon, authenticated using (estado = 'publicada');

-- Los editores leen también borradores e historial
create policy "editores leen todo" on public.versiones
  for select to authenticated using (public.soy_editor());

-- Nadie escribe directo desde el navegador: los cambios entran solo por la
-- función del Taller, que valida cada carta antes de guardarla.

-- La última versión publicada
create or replace view public.juego_publicado with (security_invoker = on) as
  select id, datos, creado from public.versiones
  where estado = 'publicada' order by id desc limit 1;
grant select on public.juego_publicado to anon, authenticated;
grant select on public.versiones to anon, authenticated;

-- ===== Pedidos para los programadores (lo que el editor no puede hacer solo) =====
create table if not exists public.pedidos (
  id bigint generated always as identity primary key,
  texto text not null check (char_length(texto) <= 2000),
  autor uuid references auth.users(id),
  hecho boolean not null default false,
  creado timestamptz not null default now()
);
alter table public.pedidos enable row level security;
create policy "editores ven pedidos" on public.pedidos
  for select to authenticated using (public.soy_editor());
grant select on public.pedidos to authenticated;

-- ===== Imágenes de cartas =====
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('arte', 'arte', true, 3145728, array['image/webp','image/png','image/jpeg'])
on conflict (id) do nothing;

create policy "editores suben arte" on storage.objects
  for insert to authenticated with check (bucket_id = 'arte' and public.soy_editor());
create policy "editores reemplazan arte" on storage.objects
  for update to authenticated using (bucket_id = 'arte' and public.soy_editor());

grant select, insert, update on public.perfiles to authenticated;
