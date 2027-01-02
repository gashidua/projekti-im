-- Run after event_admin_roles.sql. Public place photos are stored in a dedicated bucket.
begin;
do $migration$
begin
  if to_regprocedure('private.is_event_admin()') is null then
    raise exception 'Run event_admin_roles.sql first';
  end if;
end;
$migration$;

create table if not exists public.places (
  id uuid primary key default gen_random_uuid(),
  name_sq text not null check (char_length(trim(name_sq)) between 1 and 120),
  name_en text not null check (char_length(trim(name_en)) between 1 and 120),
  description_sq text not null check (char_length(trim(description_sq)) between 1 and 1200),
  description_en text not null check (char_length(trim(description_en)) between 1 and 1200),
  location_label text not null check (char_length(trim(location_label)) between 1 and 250),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  photo_paths text[] not null check (cardinality(photo_paths) between 1 and 5 and array_position(photo_paths, null) is null),
  created_at timestamptz not null default now()
);

alter table public.places enable row level security;
revoke all on public.places from anon, authenticated;
grant select on public.places to anon, authenticated;
grant insert, update, delete on public.places to authenticated;

drop policy if exists "Places are public" on public.places;
create policy "Places are public" on public.places for select to anon, authenticated using (true);
drop policy if exists "Admins insert places" on public.places;
create policy "Admins insert places" on public.places for insert to authenticated
  with check ((select private.is_event_admin()));
drop policy if exists "Admins update places" on public.places;
create policy "Admins update places" on public.places for update to authenticated
  using ((select private.is_event_admin())) with check ((select private.is_event_admin()));
drop policy if exists "Admins delete places" on public.places;
create policy "Admins delete places" on public.places for delete to authenticated
  using ((select private.is_event_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mitrovica-places', 'mitrovica-places', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- Restrictive policies also protect this bucket if other policies allow broad writes.
drop policy if exists "Places photos authenticated insert guard" on storage.objects;
create policy "Places photos authenticated insert guard" on storage.objects as restrictive
  for insert to authenticated with check (bucket_id <> 'mitrovica-places' or (select private.is_event_admin()));
drop policy if exists "Places photos authenticated update guard" on storage.objects;
create policy "Places photos authenticated update guard" on storage.objects as restrictive
  for update to authenticated using (bucket_id <> 'mitrovica-places' or (select private.is_event_admin()))
  with check (bucket_id <> 'mitrovica-places' or (select private.is_event_admin()));
drop policy if exists "Places photos authenticated delete guard" on storage.objects;
create policy "Places photos authenticated delete guard" on storage.objects as restrictive
  for delete to authenticated using (bucket_id <> 'mitrovica-places' or (select private.is_event_admin()));
drop policy if exists "Places photos anonymous insert guard" on storage.objects;
create policy "Places photos anonymous insert guard" on storage.objects as restrictive
  for insert to anon with check (bucket_id <> 'mitrovica-places');
drop policy if exists "Places photos anonymous update guard" on storage.objects;
create policy "Places photos anonymous update guard" on storage.objects as restrictive
  for update to anon using (bucket_id <> 'mitrovica-places') with check (bucket_id <> 'mitrovica-places');
drop policy if exists "Places photos anonymous delete guard" on storage.objects;
create policy "Places photos anonymous delete guard" on storage.objects as restrictive
  for delete to anon using (bucket_id <> 'mitrovica-places');

drop policy if exists "Admins read place objects" on storage.objects;
create policy "Admins read place objects" on storage.objects for select to authenticated
  using (bucket_id = 'mitrovica-places' and (select private.is_event_admin()));
drop policy if exists "Admins upload place photos" on storage.objects;
create policy "Admins upload place photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'mitrovica-places' and (select private.is_event_admin()));
drop policy if exists "Admins update place photos" on storage.objects;
create policy "Admins update place photos" on storage.objects for update to authenticated
  using (bucket_id = 'mitrovica-places' and (select private.is_event_admin()))
  with check (bucket_id = 'mitrovica-places' and (select private.is_event_admin()));
drop policy if exists "Admins delete place photos" on storage.objects;
create policy "Admins delete place photos" on storage.objects for delete to authenticated
  using (bucket_id = 'mitrovica-places' and (select private.is_event_admin()));
commit;
