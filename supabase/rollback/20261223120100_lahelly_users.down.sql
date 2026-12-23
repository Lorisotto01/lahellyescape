-- Annulla 20261223120100_lahelly_users.sql
-- ATTENZIONE: elimina i viaggi salvati dagli utenti. Fare un backup prima (pg_dump -n lahelly).
drop trigger if exists lahelly_on_auth_user_created on auth.users;
drop function if exists lahelly.consume_ai_quota(integer);
drop function if exists lahelly.handle_new_user();
drop table if exists lahelly.ai_usage;
drop table if exists lahelly.place_cache;
drop table if exists lahelly.trips;
drop table if exists lahelly.profiles;
