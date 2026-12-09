-- Run after j6_pronari.sql in the Supabase SQL Editor.
-- This only changes how an account deletion affects events owned by that account.
-- The migration aborts if the expected owner foreign key is missing or ambiguous.
begin;

do $migration$
declare
  owner_column smallint;
  owner_fk_name text;
  owner_fk_count integer;
begin
  select attnum
    into owner_column
    from pg_attribute
   where attrelid = 'public.eventet'::regclass
     and attname = 'pronari_id'
     and not attisdropped;

  if owner_column is null then
    raise exception 'Expected public.eventet.pronari_id column was not found';
  end if;

  select count(*), min(conname::text)
    into owner_fk_count, owner_fk_name
    from pg_constraint
   where conrelid = 'public.eventet'::regclass
     and confrelid = 'auth.users'::regclass
     and contype = 'f'
     and conkey = array[owner_column];

  if owner_fk_count <> 1 then
    raise exception 'Expected exactly one eventet.pronari_id foreign key to auth.users; found %', owner_fk_count;
  end if;

  execute format('alter table public.eventet drop constraint %I', owner_fk_name);
  execute format(
    'alter table public.eventet add constraint %I foreign key (pronari_id) references auth.users(id) on delete cascade',
    owner_fk_name
  );
end;
$migration$;

commit;
