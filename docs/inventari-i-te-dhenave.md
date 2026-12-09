# Inventari i të dhënave

Ky inventar përshkruan vetëm atë që shihet në kodin dhe SQL-në e këtij repozitori. Ai nuk verifikon konfigurimin e projektit Supabase në distancë, përmbajtjen e `.env.local`, apo cilësimet e panelit të Supabase.

## Llogaria dhe hyrja

| E dhëna | Si përdoret | Referenca në kod |
| --- | --- | --- |
| Email-i | Përdoret për regjistrim dhe hyrje përmes Supabase Auth. | `src/app/hyrja.tsx:8-9`, `src/app/hyrja.tsx:30-42`, `src/app/hyrja.tsx:84` |
| Fjalëkalimi | Shkruhet për regjistrim ose hyrje dhe i dërgohet Supabase Auth për autentifikim. Kodi i aplikacionit nuk e shkruan në tabelën `eventet`. | `src/app/hyrja.tsx:9`, `src/app/hyrja.tsx:30-42`, `src/app/hyrja.tsx:85-86` |
| ID-ja e përdoruesit të autentifikuar | Lexohet nga sesioni për filtrin “Eventet e mia”; SQL-ja e pronarit e përdor si pronar të eventit të ri. | `src/app/index.tsx:20`, `src/app/index.tsx:40-45`, `supabase/j6_pronari.sql:5-7`, `supabase/j6_pronari.sql:24-26` |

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

Formulari i aplikacionit shkruan titullin, datën, orën, vendin, kategorinë dhe përshkrimin në tabelën `eventet` (`src/components/EventForm.tsx:8-15`, `src/components/EventForm.tsx:29-34`, `src/components/EventForm.tsx:47-58`). SQL-ja `supabase/j6_pronari.sql:22-31` kufizon futjen te përdoruesi i autentifikuar dhe kontrollon pronësinë e disa vlerave.

## Fotografitë, skedarët dhe lejet e telefonit

- Nuk ka rrjedhë për ngarkimin e fotografive apo skedarëve nga përdoruesi dhe nuk ka tabelë ose bucket Supabase Storage në skedarët SQL.
- Tipi `Event` pranon fushat opsionale `foto_url`, `imazhi_url` dhe `image_url` (`src/types/event.ts:17-22`). Shfaqësi mund të ngarkojë një imazh nga një URL e dhënë me të dhënat e eventit (`src/components/design.tsx:77-85`). Skema SQL e këtij repozitori nuk i përcakton këto fusha; burimi/hosti i URL-së dhe nëse përdoren në databazën reale duhen verifikuar.
- Fotografitë e kategorive janë asete lokale të projektit (`src/data/category-photos.ts:1-9`).
- Nuk u gjetën kërkesa për leje të kamerës, mikrofonit, lokacionit, kontakteve, fotove apo njoftimeve në kodin e aplikacionit ose në `app.json`.

## Shërbimet dhe transmetimi

- **Supabase Auth dhe Database:** klienti krijohet me `EXPO_PUBLIC_SUPABASE_URL` dhe `EXPO_PUBLIC_SUPABASE_ANON_KEY` (`src/lib/supabase.ts:3-13`). Kodi përdor Auth për regjistrim/hyrje dhe tabelën `eventet` për lexim/shkrim (`src/app/hyrja.tsx:30-42`, `src/app/index.tsx:30`, `src/components/EventForm.tsx:49`).
- Çelësi i anon/publishable është i paraparë për klientin; ky projekt nuk përmban përdorim të çelësit `service_role` në skedarët e kontrolluar. Vlerat e skedarëve lokalë të mjedisit nuk janë lexuar.
- Nuk u gjet integrim tjetër analitik, reklamues, pagesash, hartash apo njoftimesh push. Fotot me URL mund të vijnë nga host i jashtëm, por hosti nuk përcaktohet në kod.
- Supabase kërkohet për RLS në tabelën `eventet` (`supabase/setup.sql:14-22`). Migrimi J6 lejon lexim publik të eventeve dhe futje të eventit nga përdorues të autentifikuar me pronësi (`supabase/j6_pronari.sql:12-26`). Skedari demonstrues i futjes anonime jep paralajmërim se lejon shkrim publik (`supabase/enable_demo_insert.sql:1-16`) dhe duhet trajtuar si konfigurim vetëm për demonstrim.
- Skedarët e projektit nuk vërtetojnë cilësimet reale TLS, rajonin e bazës, backup-et, afatet e ruajtjes, log-et, apo konfigurimet aktuale RLS në projektin e hostuar. Këto duhen konfirmuar në panelin Supabase para publikimit.

## Ruajtja dhe fshirja

- Kodi i aplikacionit nuk përcakton afat ruajtjeje për email-in, sesionin apo eventet.
- Nuk u gjet funksion për fshirjen e llogarisë, Edge Function për këtë qëllim, apo faqe publike të kërkesës për fshirje.
- `pronari_id` referon `auth.users(id)` pa deklaruar në këtë migrim rregullin `ON DELETE`; prandaj sjellja e fshirjes së një llogarie që ka evente duhet vendosur dhe verifikuar para se të implementohet fshirja automatike e llogarisë.
- Nuk ka tabelë tjetër të aplikacionit në SQL-të e shqyrtuara që përmban të dhëna personale.

## Informacion që duhet konfirmuar para publikimit

Ekipi duhet të plotësojë kontaktin zyrtar, adresën e email-it për privatësi, rajonin dhe konfigurimin real të Supabase, afatet/politikat e ruajtjes dhe backup-it, mënyrën e trajtimit të eventeve të krijuara nga llogaria e fshirë, si dhe hostet që mund të shërbejnë URL-të e fotografive. Nuk ka bazë në kod për t'i shpikur këto vlera.
