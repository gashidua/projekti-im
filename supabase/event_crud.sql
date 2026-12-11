-- Run after j6_pronari.sql and delete_account_cascade.sql.
-- Only the account in pronari_id can update or delete an event.
begin;

grant update, delete on public.eventet to authenticated;

drop policy if exists "Pronari përditëson eventin e vet" on public.eventet;
create policy "Pronari përditëson eventin e vet"
  on public.eventet
  for update
  to authenticated
  using ((select auth.uid()) = pronari_id)
  with check ((select auth.uid()) = pronari_id);

drop policy if exists "Pronari fshin eventin e vet" on public.eventet;
create policy "Pronari fshin eventin e vet"
  on public.eventet
  for delete
  to authenticated
  using ((select auth.uid()) = pronari_id);

commit;
