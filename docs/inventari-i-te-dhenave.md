# Inventari i të dhënave

Ky inventar përshkruan kodin dhe SQL-në e këtij repozitori dhe shënon veçmas kontrollet e kryera në projektin Supabase të hostuar. Ai nuk lexon `.env.local` dhe nuk vërteton cilësimet e tjera të panelit që nuk përmenden këtu.

## Llogaria dhe hyrja

| E dhëna | Si përdoret | Referenca në kod |
| --- | --- | --- |
| Email-i | Përdoret për regjistrim dhe hyrje përmes Supabase Auth. | `src/app/hyrja.tsx:8-9`, `src/app/hyrja.tsx:30-42`, `src/app/hyrja.tsx:84` |
| Fjalëkalimi | Shkruhet për regjistrim ose hyrje dhe i dërgohet Supabase Auth për autentifikim. Kodi i aplikacionit nuk e shkruan në tabelën `eventet`. | `src/app/hyrja.tsx:9`, `src/app/hyrja.tsx:30-42`, `src/app/hyrja.tsx:85-86` |
| ID-ja e përdoruesit të autentifikuar | Lexohet nga sesioni për filtrin “Eventet e mia”; SQL-ja e pronarit e përdor si pronar të eventit të ri dhe për fshirjen kaskadë të eventeve kur fshihet llogaria. | `src/app/index.tsx:20`, `src/app/index.tsx:40-45`, `supabase/j6_pronari.sql:5-7`, `supabase/delete_account_cascade.sql` |

Projekti nuk përmban tabelë profili, fushë emri, numër telefoni apo rrjedhë për mbledhjen e fotografisë së përdoruesit. Tabela `auth.users` menaxhohet nga Supabase Auth dhe nuk lexohet drejtpërdrejt nga kodi i aplikacionit. Nuk është verifikuar çfarë metadata-je apo log-esh ruan konfigurimi i shërbimit.

## Të dhënat e eventeve

Tabela e vetme e aplikacionit e përcaktuar në SQL është `public.eventet`.

| Fusha | Ku ruhet dhe si përdoret | Referenca |
| --- | --- | --- |
| `id` | Identifikues numerik i eventit. | `supabase/setup.sql:2-3` |
| `titulli` | Titulli i eventit; unik dhe i detyrueshëm. | `supabase/setup.sql:4` |
| `data` | Data e eventit; përdoret për renditje dhe filtrimin e eventeve të ardhshme. | `supabase/setup.sql:5`, `src/app/index.tsx:30` |
| `ora` | Ora e eventit. | `supabase/setup.sql:6` |
| `vendi` | Vendi i eventit; përdoret edhe nga filtri i lokacionit. | `supabase/setup.sql:7`, `src/lib/event-filters.ts:17` |
| `kategoria` | Një nga kategoritë Muzikë, Teatër, Ceremoni, Lojëra ose Sport. | `supabase/setup.sql:8-10` |
| `pershkrimi` | Përshkrimi i eventit. | `supabase/setup.sql:11` |
| `pronari_id` | ID e përdoruesit që shton eventin; shtohet nga migrimi J6 dhe lidhet me `auth.users(id)`. Eventet ekzistuese demonstrative mund të mbeten pa pronar. | `supabase/j6_pronari.sql:5-7`, `supabase/j6_pronari.sql:10-11` |
| `data_perfundimit`, `ora_perfundimit` | Data dhe ora opsionale e mbarimit; kufizimi SQL kërkon që të dyja të plotësohen së bashku dhe pas orarit të fillimit. | `supabase/event_lifecycle.sql`, `src/components/EventForm.tsx:8-15`, `src/components/EventForm.tsx:105-127` |

Formulari i aplikacionit shkruan fushat e eventit dhe, kur plotësohet, datën/orën e përfundimit në tabelën `eventet` (`src/components/EventForm.tsx:8-15`, `src/components/EventForm.tsx:29-34`, `src/components/EventForm.tsx:47-58`). SQL-ja `supabase/j6_pronari.sql:22-31` kufizon futjen te përdoruesi i autentifikuar dhe kontrollon pronësinë e vlerave.

## Fotografitë, skedarët dhe lejet e telefonit

- Nuk ka rrjedhë për ngarkimin e fotografive apo skedarëve nga përdoruesi dhe nuk ka tabelë ose bucket Supabase Storage në skedarët SQL.
- Tipi `Event` pranon fushat opsionale `foto_url`, `imazhi_url` dhe `image_url` (`src/types/event.ts:17-22`), dhe shfaqësi mund të hapë një URL fotoje (`src/components/design.tsx:77-85`). Tabela aktuale në Supabase nuk ka kolona fotografie, prandaj URL-të e fotove nuk ruhen në databazën e projektit. Nëse një event i ardhshëm përmban URL, pajisja do ta kërkojë imazhin nga hosti përkatës.
- Fotografitë e kategorive janë asete lokale të projektit (`src/data/category-photos.ts:1-9`).
- Nuk u gjetën kërkesa për leje të kamerës, mikrofonit, lokacionit, kontakteve, fotove apo njoftimeve në kodin e aplikacionit ose në `app.json`.

## Shërbimet dhe transmetimi

- **Supabase Auth dhe Database:** klienti krijohet me `EXPO_PUBLIC_SUPABASE_URL` dhe `EXPO_PUBLIC_SUPABASE_ANON_KEY` (`src/lib/supabase.ts:3-13`). Kodi përdor Auth për regjistrim/hyrje dhe tabelën `eventet` për lexim/shkrim (`src/app/hyrja.tsx:30-42`, `src/app/index.tsx:30`, `src/components/EventForm.tsx:49`).
- Çelësi i anon/publishable është i paraparë për klientin; ky projekt nuk përmban përdorim të çelësit `service_role` në skedarët e kontrolluar. Vlerat e skedarëve lokalë të mjedisit nuk janë lexuar.
- Nuk u gjet integrim tjetër analitik, reklamues, pagesash, hartash apo njoftimesh push.
- Aplikacioni lexon eventet përmes RPC-së `eventet_aktive()`. Supabase u kontrollua pas migrimeve: leximet publike mbeten aktive; insert-i anonim është hequr; insert-i i autentifikuar kërkon që pronari të jetë llogaria e kyçur. Skedari `enable_demo_insert.sql` lejon shkrim publik dhe është vetëm demonstrues; ai nuk u aplikua në konfigurimin aktual.
- Rajoni i bazës, log-et dhe detajet teknike të kopjeve rezervë nuk janë shqyrtuar. Politika e projektit përcakton që kopjet menaxhohen sipas ciklit teknik të Supabase.

## Ruajtja dhe fshirja

- Rregulli i projektit: llogaria ruhet deri në kërkesën e përdoruesit për fshirje; eventet me datë/orë mbarimi pastrohen nga cron-i i Supabase pasi përfundojnë; eventet pa orar mbarimi qëndrojnë derisa t’i fshijë pronari ose llogaria e tij. Kopjet rezervë menaxhohen sipas ciklit teknik të Supabase.
- Përdoruesi i kyçur mund të nisë fshirjen e llogarisë nga profili; Edge Function `delete-account` verifikon sesionin dhe përdor funksionin administrativ të Supabase Auth për të fshirë vetëm llogarinë e kërkuesit (`src/app/hyrja.tsx`, `supabase/functions/delete-account/index.ts`). Funksioni u publikua në Supabase.
- Migrimi `supabase/delete_account_cascade.sql` vendos `ON DELETE CASCADE` në pronarin e eventit, kështu që fshirja e një llogarie fshin eventet e saj, jo eventet e përdoruesve të tjerë. Kjo sjellje u aktivizua në projektin Supabase.
- Faqja e kërkesës me email (`docs/fshirja-e-llogarise.html`) hap aplikacionin e emailit dhe nuk dërgon kërkesën automatikisht; kërkesat e tilla verifikohen dhe përpunohen manualisht.
- Nuk ka tabelë tjetër të aplikacionit në SQL-të e shqyrtuara që përmban të dhëna personale.

## Statusi i publikimit

Kontakti i privatësisë është `dua.gashi@umib.net`; emri i operatorit për faqet publike dhe Play Store është MitroEvents. Funksioni i fshirjes dhe lidhja kaskadë e eventeve janë aktive në Supabase. Faqet HTML janë përgatitur në `docs/`, por GitHub Pages nuk është konfiguruar ende, prandaj URL-të publike për Play Store nuk janë gati.
