-- =============================================================
-- Sala de revisión de propuestas · tablas, permisos y reglas
-- Se corre una sola vez en Supabase → SQL Editor → New query.
-- Las tablas llevan el prefijo revision_ para no mezclarse con
-- las del sitio de la comunidad.
-- =============================================================

-- 1. Perfiles: quién puede entrar a la sala y con qué permiso
create table if not exists public.revision_perfiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  correo        text not null,
  nombre        text not null default '',
  organizacion  text not null default '',
  rol           text not null default 'cliente' check (rol in ('admin', 'equipo', 'cliente')),
  activo        boolean not null default true,
  creado        timestamptz not null default now()
);

-- 2. Respuestas: una fila por persona y por proyecto; se guarda sola mientras revisa
create table if not exists public.revision_respuestas (
  id          bigint generated always as identity primary key,
  usuario     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  proyecto    text not null,
  datos       jsonb not null,
  progreso    integer not null default 0,
  enviado     timestamptz,
  actualizado timestamptz not null default now(),
  unique (usuario, proyecto)
);

-- La hora de actualización la pone el servidor
create or replace function public.revision_tocar() returns trigger
language plpgsql as $$
begin
  new.actualizado := now();
  return new;
end $$;

drop trigger if exists revision_respuestas_tocar on public.revision_respuestas;
create trigger revision_respuestas_tocar before insert or update on public.revision_respuestas
  for each row execute function public.revision_tocar();

-- 3. El permiso de quien está conectado (sin recursión en las reglas)
create or replace function public.revision_mi_rol() returns text
language sql stable security definer set search_path = public as $$
  select rol from public.revision_perfiles where id = auth.uid() and activo
$$;
revoke all on function public.revision_mi_rol() from public;
grant execute on function public.revision_mi_rol() to authenticated;

-- 4. Reglas de acceso
alter table public.revision_perfiles enable row level security;
alter table public.revision_respuestas enable row level security;

grant select, update on public.revision_perfiles to authenticated;
grant select, insert, update, delete on public.revision_respuestas to authenticated;

drop policy if exists "revision: ver perfiles" on public.revision_perfiles;
create policy "revision: ver perfiles" on public.revision_perfiles
  for select to authenticated
  using (id = auth.uid() or public.revision_mi_rol() in ('admin', 'equipo'));

drop policy if exists "revision: admin edita perfiles" on public.revision_perfiles;
create policy "revision: admin edita perfiles" on public.revision_perfiles
  for update to authenticated
  using (public.revision_mi_rol() = 'admin')
  with check (public.revision_mi_rol() = 'admin');

drop policy if exists "revision: ver respuestas" on public.revision_respuestas;
create policy "revision: ver respuestas" on public.revision_respuestas
  for select to authenticated
  using (usuario = auth.uid() or public.revision_mi_rol() in ('admin', 'equipo'));

drop policy if exists "revision: crear mis respuestas" on public.revision_respuestas;
create policy "revision: crear mis respuestas" on public.revision_respuestas
  for insert to authenticated
  with check (usuario = auth.uid() and public.revision_mi_rol() is not null);

drop policy if exists "revision: actualizar mis respuestas" on public.revision_respuestas;
create policy "revision: actualizar mis respuestas" on public.revision_respuestas
  for update to authenticated
  using (usuario = auth.uid() and public.revision_mi_rol() is not null)
  with check (usuario = auth.uid());

drop policy if exists "revision: admin borra respuestas" on public.revision_respuestas;
create policy "revision: admin borra respuestas" on public.revision_respuestas
  for delete to authenticated
  using (public.revision_mi_rol() = 'admin');

-- =============================================================
-- 5. TU USUARIO DE ADMINISTRADOR
-- Primero crea tu usuario en Authentication → Users → Add user →
-- Create new user (correo y contraseña, con «Auto Confirm User»
-- marcado). Después corre solo este bloque:
-- =============================================================
-- insert into public.revision_perfiles (id, correo, nombre, rol)
-- select id, email, 'Diego Agudelo', 'admin' from auth.users where email = 'godeloz@gmail.com'
-- on conflict (id) do update set rol = 'admin', activo = true;
