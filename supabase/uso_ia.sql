-- Uso diario del asistente del Taller, para poner tope al gasto.
create table if not exists public.uso_ia (
  usuario uuid not null references auth.users(id) on delete cascade,
  dia date not null,
  tokens bigint not null default 0,
  primary key (usuario, dia)
);
alter table public.uso_ia enable row level security; -- solo la función del servidor escribe
create policy "ver mi uso" on public.uso_ia for select to authenticated using (usuario = auth.uid());
grant select on public.uso_ia to authenticated;
