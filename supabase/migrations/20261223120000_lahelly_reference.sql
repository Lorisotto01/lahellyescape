-- LaHellyEscape · dati di riferimento (macro-aree, paesi, costi, città, aeroporti, voli, log del job)
-- Schema: lahelly (già esistente sul progetto Supabase; create schema è idempotente).
-- Rollback: supabase/rollback/20261223120000_lahelly_reference.down.sql

create schema if not exists lahelly;
grant usage on schema lahelly to anon, authenticated, service_role;

-- Funzione comune per updated_at
create or replace function lahelly.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Macro-aree (sottoregioni UN M49)
create table if not exists lahelly.regions (
  code        text primary key,
  name        text not null,
  continent   text not null,
  sort        smallint not null default 0
);

-- Parametri del modello dei costi: costo giornaliero tipico a persona in Italia, voli esclusi.
-- I costi di ogni paese = base × price_index del paese (Italia = 1).
create table if not exists lahelly.cost_model (
  style           smallint primary key check (style between 0 and 2),
  name            text not null,
  base_daily_eur  numeric(8,2) not null check (base_daily_eur > 0),
  min_factor      numeric(4,2) not null default 0.75 check (min_factor > 0),
  max_factor      numeric(4,2) not null default 1.40 check (max_factor > 0),
  note            text,
  updated_at      timestamptz not null default now()
);
create or replace trigger cost_model_touch before update on lahelly.cost_model
  for each row execute function lahelly.touch_updated_at();

-- Paesi
create table if not exists lahelly.countries (
  code              char(2) primary key,
  name_it           text not null,
  region_code       text not null references lahelly.regions(code),
  price_level       numeric(10,4),          -- World Bank: PPP consumi privati (PA.NUS.PRVT.PP) / cambio (PA.NUS.FCRF)
  price_level_year  smallint,
  price_index       numeric(10,4),          -- price_level / price_level dell'Italia (stimato da regione se manca)
  price_source      text,
  updated_at        timestamptz not null default now()
);
create index if not exists countries_region_idx on lahelly.countries(region_code);
create or replace trigger countries_touch before update on lahelly.countries
  for each row execute function lahelly.touch_updated_at();

-- Costo giornaliero a persona per paese e stile (calcolato dal job, modificabile a mano)
create table if not exists lahelly.country_costs (
  country_code  char(2) not null references lahelly.countries(code) on delete cascade,
  style         smallint not null check (style between 0 and 2),
  daily_min     numeric(8,2) not null check (daily_min >= 0),
  daily_typ     numeric(8,2) not null check (daily_typ >= daily_min),
  daily_max     numeric(8,2) not null check (daily_max >= daily_typ),
  manual        boolean not null default false,  -- true: il job non sovrascrive
  source        text,
  updated_at    timestamptz not null default now(),
  primary key (country_code, style)
);
create or replace trigger country_costs_touch before update on lahelly.country_costs
  for each row execute function lahelly.touch_updated_at();

-- Città (da cities.csv, caricate con scripts/seed-cities.ts)
create table if not exists lahelly.cities (
  id                    bigint generated always as identity primary key,
  name                  text not null,
  alt_name              text,
  country_code          char(2) not null references lahelly.countries(code),
  lat                   numeric(8,5) not null check (lat between -90 and 90),
  lon                   numeric(8,5) not null check (lon between -180 and 180),
  curated_id            text unique,            -- id delle mete curate dell'app (es. 'tokyo')
  iata                  text,                   -- codice città/aeroporto per i voli
  cost_factor           numeric(5,2) not null default 1.00 check (cost_factor > 0), -- correzione sul costo del paese
  updated_at            timestamptz not null default now(),
  unique (name, country_code, lat, lon)
);
create index if not exists cities_country_idx on lahelly.cities(country_code);
create index if not exists cities_name_idx on lahelly.cities(lower(name));
create or replace trigger cities_touch before update on lahelly.cities
  for each row execute function lahelly.touch_updated_at();

-- Aeroporti (OurAirports, solo large/medium con codice IATA)
create table if not exists lahelly.airports (
  iata          char(3) primary key,
  name          text not null,
  municipality  text,
  country_code  char(2),
  lat           numeric(8,5) not null,
  lon           numeric(8,5) not null,
  kind          text not null check (kind in ('large_airport','medium_airport')),
  updated_at    timestamptz not null default now()
);
create index if not exists airports_country_idx on lahelly.airports(country_code);

-- Tratte da campionare (origine/destinazione: codici IATA di città o aeroporto)
create table if not exists lahelly.flight_routes (
  origin           text not null check (origin ~ '^[A-Z]{3}$'),
  destination      text not null check (destination ~ '^[A-Z]{3}$'),
  active           boolean not null default true,
  last_checked_at  timestamptz,
  primary key (origin, destination)
);

-- Fasce di prezzo osservate: volo andata e ritorno, a persona, in euro
create table if not exists lahelly.flight_bands (
  origin       text not null,
  destination  text not null,
  price_min    numeric(8,2) not null check (price_min >= 0),
  price_typ    numeric(8,2) not null check (price_typ >= price_min),
  price_max    numeric(8,2) not null check (price_max >= price_typ),
  samples      integer not null default 0,
  source       text not null,
  observed_at  timestamptz not null default now(),
  primary key (origin, destination)
);

-- Calibrazione del modello a distanza per coppia di macro-aree (prezzo osservato / prezzo stimato)
create table if not exists lahelly.flight_calibration (
  origin_region  text not null references lahelly.regions(code),
  dest_region    text not null references lahelly.regions(code),
  factor         numeric(6,3) not null default 1 check (factor > 0),
  samples        integer not null default 0,
  updated_at     timestamptz not null default now(),
  primary key (origin_region, dest_region)
);

-- Log delle esecuzioni del job
create table if not exists lahelly.job_runs (
  id           bigint generated always as identity primary key,
  job          text not null,
  trigger      text not null default 'cron' check (trigger in ('cron','manual')),
  status       text not null default 'running' check (status in ('running','ok','partial','error')),
  started_at   timestamptz not null default now(),
  finished_at  timestamptz,
  stats        jsonb not null default '{}'::jsonb,
  error        text
);
create index if not exists job_runs_started_idx on lahelly.job_runs(job, started_at desc);

-- Sicurezza: lettura pubblica dei dati di riferimento, scrittura solo service_role (che bypassa RLS)
alter table lahelly.regions            enable row level security;
alter table lahelly.cost_model         enable row level security;
alter table lahelly.countries          enable row level security;
alter table lahelly.country_costs      enable row level security;
alter table lahelly.cities             enable row level security;
alter table lahelly.airports           enable row level security;
alter table lahelly.flight_routes      enable row level security;
alter table lahelly.flight_bands       enable row level security;
alter table lahelly.flight_calibration enable row level security;
alter table lahelly.job_runs           enable row level security;

do $$
declare t text;
begin
  foreach t in array array['regions','cost_model','countries','country_costs','cities','airports','flight_bands','flight_calibration']
  loop
    execute format('drop policy if exists %I on lahelly.%I', t || '_read', t);
    execute format('create policy %I on lahelly.%I for select to anon, authenticated using (true)', t || '_read', t);
    execute format('grant select on lahelly.%I to anon, authenticated', t);
  end loop;
end;
$$;
-- flight_routes e job_runs: nessuna policy => invisibili ad anon/authenticated

grant all on all tables in schema lahelly to service_role;
grant all on all sequences in schema lahelly to service_role;
