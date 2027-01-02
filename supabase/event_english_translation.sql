-- Run after eventet_aktive.sql. Existing events may lack English content.
begin;
alter table public.eventet
  add column if not exists titulli_en text,
  add column if not exists pershkrimi_en text,
  add column if not exists foto_url text;

-- PostgreSQL requires a new function when the return columns change.
drop function if exists public.eventet_aktive();
create function public.eventet_aktive()
returns table (
  id bigint, titulli text, data date, ora time, vendi text,
  kategoria text, pershkrimi text, pronari_id uuid,
  data_perfundimit date, ora_perfundimit time, status text,
  titulli_en text, pershkrimi_en text, foto_url text
)
language sql stable security invoker
set search_path = public, pg_temp
as $function$
  select e.id, e.titulli, e.data, e.ora, e.vendi, e.kategoria,
    e.pershkrimi, e.pronari_id, e.data_perfundimit, e.ora_perfundimit,
    case
      when schedule.start_at <= now() and schedule.end_at > now() then 'Po luhet tani'
      when e.data = (now() at time zone 'Europe/Belgrade')::date + 1 then 'Nesër'
      else null
    end,
    e.titulli_en, e.pershkrimi_en, e.foto_url
  from public.eventet as e
  cross join lateral (
    select (e.data + e.ora) at time zone 'Europe/Belgrade' as start_at,
      case when e.data_perfundimit is not null and e.ora_perfundimit is not null
        then (e.data_perfundimit + e.ora_perfundimit) at time zone 'Europe/Belgrade'
        else null end as end_at
  ) as schedule
  where schedule.start_at >= now()
     or (schedule.start_at <= now() and schedule.end_at > now())
  order by e.data, e.ora;
$function$;
revoke all on function public.eventet_aktive() from public;
grant execute on function public.eventet_aktive() to anon, authenticated;
commit;
