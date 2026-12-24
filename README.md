# LaHellyEscape

Generatore di itinerari dentro al budget, **a costo zero**: SvelteKit 3 + Svelte 5 + TypeScript, Supabase (schema `lahelly`), luoghi e orari reali da OpenStreetMap, AI gratuita facoltativa.
La versione statica originale è in `legacy/` (riferimento per la parità di stile e comportamento).

## Avvio

```bash
npm install
cp .env.example .env   # facoltativo: senza variabili l'app funziona con salvataggio nel browser
npm run dev
```

| Comando | Cosa fa |
|---|---|
| `npm run dev` / `dev:host` | server di sviluppo (anche dalla rete locale, per il telefono) |
| `npm run build` / `preview` / `start` | build di produzione, anteprima, entrambe |
| `npm run check` / `test` / `verify` | type-check, test, tutto insieme alla build |
| `npm run db:init` · `db:login` · `db:link <ref>` | prima configurazione della CLI Supabase |
| `npm run db:status` · `db:migrate:dry` → `db:migrate` | stato, anteprima e applicazione delle migration di `lahelly` (DB condiviso: storico in `lahelly.schema_migrations`) |
| `npm run db:rollback -- <versione> --yes` · `db:new <nome>` | rollback di una migration, nuova migration |
| `npm run seed:all` | carica città e aeroporti (serve `SUPABASE_SERVICE_ROLE_KEY`) |
| `npm run seed:reference` · `data:prices` | rigenera seed di riferimento e indice prezzi World Bank |
| `npm run fn:secrets` · `fn:deploy` · `fn:logs` · `fn:serve` | Edge Function del job prezzi |

## Supabase (una volta)

1. **Project Settings → API → Exposed schemas**: aggiungi `lahelly`.
2. Imposta `DATABASE_URL` in `.env` e lancia `npm run db:migrate:dry` poi `npm run db:migrate`.
   Non usare `supabase db push`: il database è condiviso con altri schemi e lo storico della CLI contiene le loro migration.
   I rollback sono in `supabase/rollback/` (da eseguire in ordine inverso).
3. Carica i dati: `npm run seed:cities` e `npm run seed:airports`.
4. Job prezzi (ogni 2 giorni):
   ```sql
   select vault.create_secret('https://<ref>.supabase.co', 'lahelly_project_url');
   select vault.create_secret('<stringa casuale lunga>', 'lahelly_cron_secret');
   ```
   ```bash
   supabase secrets set CRON_SECRET=<stessa stringa> TRAVELPAYOUTS_TOKEN=<facoltativo>
   supabase functions deploy refresh-prices --no-verify-jwt
   curl -X POST https://<ref>.supabase.co/functions/v1/refresh-prices -H "x-cron-secret: <stessa stringa>"
   ```
   L'esito di ogni esecuzione è in `lahelly.job_runs`.
5. **Authentication → URL configuration**: imposta il Site URL e aggiungi `<sito>/viaggi` ai redirect.

## Luoghi reali e AI (tutto gratuito)

- **Luoghi, ristoranti e orari**: OpenStreetMap tramite l'API Overpass (`OVERPASS_URLS`, più server provati in ordine).
  Ogni città viene interrogata al massimo una volta ogni 30 giorni (cache in `lahelly.place_cache`, serve `SUPABASE_SERVICE_ROLE_KEY` sul server).
  Attribuzione obbligatoria «© contributori OpenStreetMap» già nel footer (licenza ODbL).
- **Orari**: verificati sul server con la libreria `opening_hours` all'ora prevista di ogni voce.
- **AI facoltativa** (titoli delle giornate e consigli brevi): qualsiasi API compatibile OpenAI con piano gratuito
  (`AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`). Se non configurata, il sito funziona uguale.
  Il piano gratuito di **Gemini non è utilizzabile** per un sito rivolto a utenti UE/UK/CH (termini Google): controlla i termini del provider scelto.

## «Provati da noi» e redazione

- Pagine pubbliche: `/provati` (road trip, ristoranti, posti visitati con voto e foto) e `/provati/<slug>`; le voci legate a una meta compaiono anche nella sua pagina.
- Area riservata: `/redazione`. Scrive solo un account con **email confermata `@lahellyescape.it`**: lo decide il database (`lahelly.is_editor()`, RLS su `lahelly.experiences` e sul bucket `lahelly-photos`), non l'interfaccia.
- Prerequisiti: migration `20261224120000_lahelly_experiences` applicata (`npm run db:migrate`) e «Confirm email» attivo in Supabase (Authentication → Sign In / Providers → Email).
- Attenzione: ogni registrazione `@lahellyescape.it` confermata diventa redattore. Inoltra solo gli indirizzi reali (niente catch-all) e non confermare registrazioni che non hai fatto tu.
- Foto: ridimensionate nel browser (1600 px, WebP) e caricate nel bucket pubblico `lahelly-photos`, massimo 12 per voce.

## Struttura

```
src/lib/domain     logica pura e testata (programma, budget a fasce, città, date)
src/lib/data       mete curate, macro-aree, indice prezzi, terre emerse
src/lib/services   Supabase, costi, viaggi, AI (client), foto Wikimedia
src/lib/server     luoghi OpenStreetMap, orari, AI facoltativa, protezione degli endpoint
src/lib/components componenti UI (apertura 3D, globo, modulo, card, viaggio)
src/routes         home, /accedi, /viaggi, /viaggi/[id]/stampa, /privacy, /api/plan*, /api/ai/refine
supabase/          migration, rollback, Edge Function refresh-prices
```
