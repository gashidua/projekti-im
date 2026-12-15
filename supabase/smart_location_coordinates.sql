-- Run once in Supabase SQL Editor to store coordinates for newly selected locations.
-- Existing rows remain valid because both columns are nullable.
alter table public.eventet
  add column if not exists latitude double precision,
  add column if not exists longitude double precision;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'eventet_coordinates_pair' and conrelid = 'public.eventet'::regclass) then
    alter table public.eventet add constraint eventet_coordinates_pair
      check ((latitude is null) = (longitude is null));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'eventet_latitude_range' and conrelid = 'public.eventet'::regclass) then
    alter table public.eventet add constraint eventet_latitude_range
      check (latitude is null or latitude between -90 and 90);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'eventet_longitude_range' and conrelid = 'public.eventet'::regclass) then
    alter table public.eventet add constraint eventet_longitude_range
      check (longitude is null or longitude between -180 and 180);
  end if;
end $$;
