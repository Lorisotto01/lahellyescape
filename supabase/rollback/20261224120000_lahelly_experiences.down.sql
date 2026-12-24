-- Annulla 20261224120000_lahelly_experiences.sql
-- ATTENZIONE: elimina le voci di «Provati da noi». Le foto restano nel bucket lahelly-photos:
-- svuotalo dalla dashboard di Supabase (Storage) prima di eliminarlo, se serve.
drop policy if exists lahelly_photos_select on storage.objects;
drop policy if exists lahelly_photos_insert on storage.objects;
drop policy if exists lahelly_photos_update on storage.objects;
drop policy if exists lahelly_photos_delete on storage.objects;
drop table if exists lahelly.experiences;
drop function if exists lahelly.experiences_publish();
drop function if exists lahelly.is_editor();
