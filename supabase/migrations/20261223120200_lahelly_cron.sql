-- LaHellyEscape · pianificazione del job refresh-prices ogni 2 giorni alle 04:00 UTC
-- Prerequisiti (una volta, dal SQL editor, NON nel repo):
--   select vault.create_secret('https://<project-ref>.supabase.co', 'lahelly_project_url');
--   select vault.create_secret('<stringa casuale lunga, uguale a CRON_SECRET della funzione>', 'lahelly_cron_secret');
-- Rollback: supabase/rollback/20261223120200_lahelly_cron.down.sql

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

do $$
begin
  if exists (select 1 from cron.job where jobname = 'lahelly-refresh-prices') then
    perform cron.unschedule('lahelly-refresh-prices');
  end if;
end;
$$;

select cron.schedule(
  'lahelly-refresh-prices',
  '0 4 */2 * *',
  $job$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'lahelly_project_url')
           || '/functions/v1/refresh-prices',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'lahelly_cron_secret')
    ),
    body := '{"trigger":"cron"}'::jsonb,
    timeout_milliseconds := 150000
  );
  $job$
);
