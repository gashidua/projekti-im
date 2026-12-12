-- Run after setup.sql and j6_pronari.sql.
-- Existing events keep NULL end times and are not automatically deleted until
-- an accurate end date/time has been added for them.
begin;

alter table public.eventet
  add column if not exists data_perfundimit date,
  add column if not exists ora_perfundimit time;

do $migration$
begin
  if not exists (
    select 1
      from pg_constraint
     where conrelid = 'public.eventet'::regclass
       and conname = 'eventet_end_after_start_check'
  ) then
    alter table public.eventet
      add constraint eventet_end_after_start_check
      check (
        (data_perfundimit is null) = (ora_perfundimit is null)
        and (
          data_perfundimit is null
          or data_perfundimit + ora_perfundimit > data + ora
        )
      );
  end if;
end;
$migration$;

create index if not exists eventet_perfundimi_idx
  on public.eventet (data_perfundimit, ora_perfundimit)
  where data_perfundimit is not null;

create extension if not exists pg_cron with schema pg_catalog;

do $schedule$
declare
  existing_job record;
begin
  for existing_job in
    select jobid from cron.job where jobname = 'eventet-fshi-pas-perfundimit'
  loop
    perform cron.unschedule(existing_job.jobid);
  end loop;

  perform cron.schedule(
    'eventet-fshi-pas-perfundimit',
    '* * * * *',
    $command$
      delete from public.eventet
       where data_perfundimit is not null
         and ora_perfundimit is not null
         and (data_perfundimit + ora_perfundimit)
               at time zone 'Europe/Belgrade' <= now();
    $command$
  );
end;
$schedule$;

commit;
