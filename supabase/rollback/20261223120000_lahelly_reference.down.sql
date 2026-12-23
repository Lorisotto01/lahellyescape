-- Annulla 20261223120000_lahelly_reference.sql (lo schema lahelly NON viene eliminato: esisteva già)
-- Eseguire prima il rollback di 20261223120100 (dipende da touch_updated_at).
drop table if exists lahelly.job_runs;
drop table if exists lahelly.flight_calibration;
drop table if exists lahelly.flight_bands;
drop table if exists lahelly.flight_routes;
drop table if exists lahelly.airports;
drop table if exists lahelly.cities;
drop table if exists lahelly.country_costs;
drop table if exists lahelly.countries;
drop table if exists lahelly.cost_model;
drop table if exists lahelly.regions;
drop function if exists lahelly.touch_updated_at();
