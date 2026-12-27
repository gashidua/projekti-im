begin;

create schema if not exists private;

create or replace function private.is_event_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from auth.users
    where id = (select auth.uid())
      and raw_app_meta_data ->> 'role' = 'admin'
  );
$function$;

revoke all on function private.is_event_admin() from public, anon, authenticated;
grant execute on function private.is_event_admin() to authenticated;

drop policy if exists "Demo: anon mund të shtojë evente" on public.eventet;
revoke insert, update, delete on public.eventet from anon;

drop policy if exists "Administratorët shtojnë evente" on public.eventet;
create policy "Administratorët shtojnë evente"
  on public.eventet as restrictive for insert to authenticated
  with check ((select private.is_event_admin()));

drop policy if exists "Administratorët përditësojnë evente" on public.eventet;
create policy "Administratorët përditësojnë evente"
  on public.eventet as restrictive for update to authenticated
  using ((select private.is_event_admin()))
  with check ((select private.is_event_admin()));

drop policy if exists "Administratorët fshijnë evente" on public.eventet;
create policy "Administratorët fshijnë evente"
  on public.eventet as restrictive for delete to authenticated
  using ((select private.is_event_admin()));

commit;
