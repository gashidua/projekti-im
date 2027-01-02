-- Ekzekutoje në Supabase SQL Editor për databazat ekzistuese.
begin;
alter table public.eventet drop constraint if exists eventet_kategoria_check;
alter table public.eventet add constraint eventet_kategoria_check
  check (kategoria in ('Muzikë', 'Teatër', 'Ceremoni', 'Lojëra', 'Sport', 'Aktivitet'));
commit;
