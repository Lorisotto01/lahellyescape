-- Annulla 20261223120200_lahelly_cron.sql (le estensioni restano: possono servire ad altri schemi)
do $$
begin
  if exists (select 1 from cron.job where jobname = 'lahelly-refresh-prices') then
    perform cron.unschedule('lahelly-refresh-prices');
  end if;
end;
$$;
