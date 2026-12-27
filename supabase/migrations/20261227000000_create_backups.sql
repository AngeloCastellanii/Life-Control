-- Un respaldo por usuario. Ya aplicada en el proyecto Life-Control.
create table public.backups (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  constraint backups_size check (octet_length(data::text) <= 26214400)
);

comment on table public.backups is 'Un respaldo por usuario de Life Control';

alter table public.backups enable row level security;

revoke all on public.backups from anon, authenticated;
grant select, insert, update, delete on public.backups to authenticated;

create policy "backups: leer el propio" on public.backups
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "backups: crear el propio" on public.backups
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "backups: actualizar el propio" on public.backups
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "backups: borrar el propio" on public.backups
  for delete to authenticated using ((select auth.uid()) = user_id);

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger backups_set_updated_at before update on public.backups
  for each row execute function public.set_updated_at();
