-- Ekzekutoje në Supabase SQL Editor për të ruajtur fotot e eventeve.
alter table public.eventet add column if not exists foto_url text;
