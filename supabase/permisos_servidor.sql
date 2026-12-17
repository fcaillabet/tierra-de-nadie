-- La función del Taller usa el rol de servidor (service_role). En proyectos nuevos
-- de Supabase las tablas no le dan permisos automáticamente: se los damos acá.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.perfiles, public.versiones, public.pedidos, public.uso_ia to service_role;
grant usage, select on all sequences in schema public to service_role;
