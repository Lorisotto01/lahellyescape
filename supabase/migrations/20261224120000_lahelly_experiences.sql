-- LaHellyEscape · «Provati da noi»: road trip, ristoranti e posti visitati dalla redazione, con voto e foto
-- Scrive solo chi ha un account confermato @lahellyescape.it; legge chiunque le voci pubblicate.
-- Presupposti del progetto Supabase: «Confirm email» attivo. Chi riceve le mail del dominio non deve
-- confermare registrazioni che non ha fatto lui: ogni conferma @lahellyescape.it crea un redattore.
-- Rollback: supabase/rollback/20261224120000_lahelly_experiences.down.sql

-- Redazione: account con email confermata sul dominio del sito.
-- security definer per leggere auth.users (email_confirmed_at non è nel JWT).
create or replace function lahelly.is_editor()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from auth.users u
    where u.id = auth.uid()
      and u.email_confirmed_at is not null
      and lower(u.email) like '%@lahellyescape.it'
  );
$$;
revoke all on function lahelly.is_editor() from public;
grant execute on function lahelly.is_editor() to anon, authenticated;

create table if not exists lahelly.experiences (
  id            uuid primary key default gen_random_uuid(),
  kind          text not null check (kind in ('roadtrip','ristorante','posto')),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 90),
  title         text not null check (char_length(title) between 1 and 90),
  city          text not null default '' check (char_length(city) <= 80),
  country       text not null default '' check (char_length(country) <= 60),
  dest_id       text check (char_length(dest_id) <= 40),          -- id della meta curata, se c'è
  lat           numeric(8,5) check (lat between -90 and 90),
  lon           numeric(8,5) check (lon between -180 and 180),
  visited_on    date,
  rating        smallint check (rating between 1 and 5),
  price_level   smallint check (price_level between 1 and 4),     -- €, €€, €€€, €€€€
  summary       text not null default '' check (char_length(summary) <= 240),
  body          text not null default '' check (char_length(body) <= 12000),
  photos        text[] not null default '{}' check (cardinality(photos) <= 12),  -- percorsi nel bucket lahelly-photos; il primo è la copertina
  stops         jsonb not null default '[]' check (jsonb_typeof(stops) = 'array' and pg_column_size(stops) < 60000),  -- tappe dei road trip
  status        text not null default 'bozza' check (status in ('bozza','pubblicato')),
  author_id     uuid default auth.uid() references auth.users(id) on delete set null,
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists experiences_pub_idx on lahelly.experiences(status, kind, published_at desc);
create index if not exists experiences_dest_idx on lahelly.experiences(dest_id) where dest_id is not null;
create or replace trigger experiences_touch before update on lahelly.experiences
  for each row execute function lahelly.touch_updated_at();

-- Autore e data di pubblicazione li decide il database, mai il client:
-- la data è quella della prima pubblicazione e resta anche se la voce torna in bozza.
create or replace function lahelly.experiences_publish()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.author_id := auth.uid();
    new.created_at := now();
    new.published_at := case when new.status = 'pubblicato' then now() end;
  else
    new.author_id := old.author_id;
    new.created_at := old.created_at;
    new.published_at := case when old.published_at is not null then old.published_at when new.status = 'pubblicato' then now() end;
  end if;
  return new;
end;
$$;
create or replace trigger experiences_publish before insert or update on lahelly.experiences
  for each row execute function lahelly.experiences_publish();

alter table lahelly.experiences enable row level security;

drop policy if exists experiences_read on lahelly.experiences;
create policy experiences_read on lahelly.experiences
  for select to anon, authenticated
  using (status = 'pubblicato' or (select lahelly.is_editor()));

drop policy if exists experiences_write on lahelly.experiences;
create policy experiences_write on lahelly.experiences
  for insert to authenticated
  with check ((select lahelly.is_editor()));

drop policy if exists experiences_update on lahelly.experiences;
create policy experiences_update on lahelly.experiences
  for update to authenticated
  using ((select lahelly.is_editor()))
  with check ((select lahelly.is_editor()));

drop policy if exists experiences_delete on lahelly.experiences;
create policy experiences_delete on lahelly.experiences
  for delete to authenticated
  using ((select lahelly.is_editor()));

-- Il pubblico legge solo le colonne utili alle pagine (niente author_id né created_at)
grant select (id, kind, slug, title, city, country, dest_id, lat, lon, visited_on, rating, price_level, summary, body, photos, stops, status, published_at, updated_at)
  on lahelly.experiences to anon;
grant select on lahelly.experiences to authenticated;
grant insert, update, delete on lahelly.experiences to authenticated;
grant all on lahelly.experiences to service_role;

-- Foto: bucket pubblico in lettura, scrittura solo redazione. Max 3 MB, solo immagini.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lahelly-photos', 'lahelly-photos', true, 3145728, array['image/webp','image/jpeg','image/png'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Lo Storage cancella con DELETE … RETURNING: senza una policy SELECT remove() non toglie nulla.
-- La lettura pubblica delle foto passa da /object/public e non ne ha bisogno.
drop policy if exists lahelly_photos_select on storage.objects;
create policy lahelly_photos_select on storage.objects
  for select to authenticated
  using (bucket_id = 'lahelly-photos' and (select lahelly.is_editor()));

drop policy if exists lahelly_photos_insert on storage.objects;
create policy lahelly_photos_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'lahelly-photos' and (select lahelly.is_editor()));

drop policy if exists lahelly_photos_update on storage.objects;
create policy lahelly_photos_update on storage.objects
  for update to authenticated
  using (bucket_id = 'lahelly-photos' and (select lahelly.is_editor()))
  with check (bucket_id = 'lahelly-photos' and (select lahelly.is_editor()));

drop policy if exists lahelly_photos_delete on storage.objects;
create policy lahelly_photos_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'lahelly-photos' and (select lahelly.is_editor()));
