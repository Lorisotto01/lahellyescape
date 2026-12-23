-- LaHellyEscape · utenti, viaggi, cache dei luoghi, quota AI
-- Rollback: supabase/rollback/20261223120100_lahelly_users.down.sql

-- Profilo creato automaticamente alla registrazione
create table if not exists lahelly.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text check (char_length(display_name) <= 80),
  home_city     text check (char_length(home_city) <= 120),
  home_lat      numeric(8,5),
  home_lon      numeric(8,5),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create or replace trigger profiles_touch before update on lahelly.profiles
  for each row execute function lahelly.touch_updated_at();

create or replace function lahelly.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into lahelly.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)), 80))
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function lahelly.handle_new_user() from public, anon, authenticated;

drop trigger if exists lahelly_on_auth_user_created on auth.users;
create trigger lahelly_on_auth_user_created
  after insert on auth.users
  for each row execute function lahelly.handle_new_user();

-- Viaggi: il programma completo sta in data (jsonb), i campi principali sono colonne per filtri ed export
create table if not exists lahelly.trips (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  client_id    text not null check (char_length(client_id) <= 40),  -- id generato nel browser
  name         text not null default '' check (char_length(name) <= 90),
  status       text not null default 'generato' check (status in ('bozza','generato','approvato')),
  budget_eur   numeric(10,2) check (budget_eur >= 0),
  style        smallint check (style between 0 and 2),
  depart_date  date,
  days         smallint check (days between 1 and 90),
  people       smallint check (people between 1 and 20),
  origin       text check (char_length(origin) <= 120),
  data         jsonb not null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (user_id, client_id),
  constraint trips_data_size check (pg_column_size(data) < 1000000)
);
create index if not exists trips_user_idx on lahelly.trips(user_id, updated_at desc);
create or replace trigger trips_touch before update on lahelly.trips
  for each row execute function lahelly.touch_updated_at();

-- Cache dei dati dei luoghi (OpenStreetMap/Wikidata/Wikimedia), solo lato server
create table if not exists lahelly.place_cache (
  key         text primary key,
  data        jsonb not null,
  fetched_at  timestamptz not null default now()
);

-- Quota giornaliera delle chiamate AI per utente
create table if not exists lahelly.ai_usage (
  user_id  uuid not null references auth.users(id) on delete cascade,
  day      date not null default current_date,
  calls    integer not null default 0,
  primary key (user_id, day)
);

alter table lahelly.profiles    enable row level security;
alter table lahelly.trips       enable row level security;
alter table lahelly.place_cache enable row level security;
alter table lahelly.ai_usage    enable row level security;

drop policy if exists profiles_own on lahelly.profiles;
create policy profiles_own on lahelly.profiles
  for all to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists trips_own on lahelly.trips;
create policy trips_own on lahelly.trips
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists ai_usage_own_read on lahelly.ai_usage;
create policy ai_usage_own_read on lahelly.ai_usage
  for select to authenticated
  using (user_id = (select auth.uid()));

grant select, insert, update, delete on lahelly.profiles to authenticated;
grant select, insert, update, delete on lahelly.trips to authenticated;
grant select on lahelly.ai_usage to authenticated;
-- place_cache: nessun accesso per anon/authenticated

-- Consuma una chiamata della quota giornaliera; false se il limite è raggiunto
create or replace function lahelly.consume_ai_quota(p_limit integer default 40)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  used integer;
begin
  if uid is null then
    return false;
  end if;
  insert into lahelly.ai_usage as u (user_id, day, calls)
  values (uid, current_date, 1)
  on conflict (user_id, day) do update set calls = u.calls + 1
  returning calls into used;
  return used <= greatest(p_limit, 0);
end;
$$;
revoke all on function lahelly.consume_ai_quota(integer) from public, anon;
grant execute on function lahelly.consume_ai_quota(integer) to authenticated;

grant all on all tables in schema lahelly to service_role;
