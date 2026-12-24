# Tracciamento lavorazioni (da riportare su ClickUp)

> Le richieste API di ClickUp sono esaurite: questo file raccoglie tutto ciò che va riportato sui task
> quando il connettore torna disponibile. Ogni sezione indica **dove** va scritto (task e tipo di modifica).

Task principale: [laHellyEscape](https://app.clickup.com/t/1an27bpdeet)

## Modifiche ClickUp in sospeso

| # | Task | Azione | Stato |
|---|------|--------|-------|
| 1 | B1 `1an27bpdewh` | Sostituire la descrizione con l'approccio «zero costi a fasce» (vedi sotto) | da fare |
| 2 | Sito Web `1an27bpderw` | Creare sottotask **B8 · Job di aggiornamento prezzi su Supabase (Edge Function + pg_cron)** (testo sotto) | da fare |
| 3 | tutti i sottotask lavorati | Commento di recap della lavorazione (sezione «Recap per task») | da fare |
| 4 | tutti i sottotask lavorati | Cambio stato secondo il workflow (dopo code-check) | da fare |

### 1. Nuova descrizione per B1

```md
## Approccio deciso: zero costi, a fasce di prezzo
Non si usano prezzi esatti in tempo reale (non esistono gratis e lo scraping di Skyscanner/Booking/Google
viola i termini d'uso). Si lavora con fasce **minimo / tipico / massimo** e l'utente vede il prezzo reale
cliccando il link al sito ufficiale (il sito non prenota).

## Fonti gratuite
- Costo della vita per paese: World Bank, livello prezzi = PPP consumi privati (`PA.NUS.PRVT.PP`) / cambio (`PA.NUS.FCRF`), con controllo sul PPP del PIL (`PA.NUS.PPP`). API libera, verificata il 2026-12-23 (dati 2024-2025, ~207 paesi).
- Città: `cities.csv` (46.5k), aeroporti: OurAirports (dataset libero).
- Luoghi/ristoranti/hotel: OpenStreetMap, Wikidata, Wikivoyage. Foto: Wikimedia Commons.
- Voli: Travelpayouts Data API (prezzi in cache, gratis con iscrizione affiliato) – opzionale; senza token
  si usa il modello a distanza calibrato.

## Modello
- costo minimo viaggio = volo A/R minimo + giorni × costo giornaliero minimo dello stile × persone
- meta bloccata se costo minimo > budget («ti servono almeno X €»); l'itinerario usa i valori tipici.
- costi giornalieri: base Italia per stile (`cost_model`) × rapporto livello prezzi paese/Italia,
  correzioni per città care (`cities.daily_cost_override`).
- voli: fasce per tratta (`flight_bands`) aggiornate dal job; altrimenti stima a distanza per coppia di regioni.

## Macro-aree
Regioni UN M49 (Europa meridionale, Sud-est asiatico, …) in `regions`; ogni paese ha la sua regione.

## Da validare
Le costanti base del `cost_model` (€/giorno in Italia per stile) vanno confermate con una verifica a campione
su fonti citate.
```

### 2. Nuovo sottotask B8 (sotto «Sito Web»)

**Titolo:** B8 · Job di aggiornamento prezzi su Supabase (Edge Function + pg_cron)

```md
## Cosa fare
- Edge Function `refresh-prices` (Deno) avviata da `pg_cron` ogni 2 giorni alle 04:00 UTC via `pg_net`.
- Passi: (1) indice prezzi World Bank → `countries.price_level` e costi per stile; (2) se più vecchi di
  30 giorni, aeroporti da OurAirports; (3) se presente `TRAVELPAYOUTS_TOKEN`, campioni dei prezzi voli per le
  tratte attive in `flight_routes` → `flight_bands`; (4) log in `job_runs`.
- Segreti in Supabase Vault (`lahelly_project_url`, `lahelly_cron_secret`), mai nel repo.

## Criteri di accettazione
- Esecuzione manuale e da cron registrate in `job_runs` con esito e conteggi; un errore di una fonte non blocca le altre.
```

## Avanzamento lavorazioni

Legenda: ⬜ da fare · 🟨 in corso · ✅ fatto · ⛔ bloccato (motivo)

| Task | Stato | Note |
|------|-------|------|
| A1 · Progetto e design system | ✅ | SvelteKit 3.7 + Svelte 5 + TS 7, Vite 8, token in `src/app.css` |
| A2 · Apertura 3D, header, footer, toast | ✅ | Three.js lazy, dispose del contesto WebGL, qualità adattiva; verificata a schermo |
| A3 · Globe | ✅ | `d3-geo` da npm, terre caricate lazy, pin fuori budget attenuati |
| A4 · Logica di dominio in TS + test | ✅ | `src/lib/domain/*`, 12 test Vitest verdi |
| A5 · Componenti modulo/card/viaggio | ✅ | niente `innerHTML` nei dati utente, store con runes |
| A6 · Servizi al posto di window.claude | ✅ | `AiService`, `TripRepository`, auth Supabase; compatibile con `localStorage` `lahelly1` |
| B1 · Dati costi e fonti | 🟨 | indice prezzi World Bank (208 paesi) incluso; da validare le costanti base del `cost_model` |
| B2 · Backend, DB, auth | ✅ | 4 migration + rollback, RLS, quota AI; da applicare sul progetto Supabase |
| B3 · Flusso budget-first | ✅ | budget → tipo vacanza → preferenze → date/persone/partenza → OK; mete bloccate con cifra minima |
| B4 · Generazione entro budget | ✅ | **gratuita**: luoghi reali OpenStreetMap + orari `opening_hours` + ribilanciamento `fitBudget` ≤ budget+50 €; AI facoltativa compatibile OpenAI; provata su Lisbona, Porto, Roma |
| B5 · Link e immagini affidabili | 🟨 | Google Voli (no Skyscanner), Booking per stile, foto Wikimedia con attribuzione; nessun link diretto alla compagnia (serve un'API voli) |
| B6 · Area utente ed export | ✅ | `/viaggi` con stati, export PDF (vista di stampa) e Word (docx) |
| B7 · Dominio, privacy, deploy | ⛔ | mancano dominio, hosting e titolare privacy (domande aperte); fatti SEO di base, pagina privacy, footer |
| B8 · Job aggiornamento prezzi | ✅ | Edge Function + pg_cron ogni 2 giorni; Travelpayouts facoltativo (endpoint da verificare con token) |

## Decisioni prese
- 2026-12-24 · Budget = solo voli (o treni) + alloggio; cibo, trasporti sul posto, attività ed extra stimati «a parte». `fitBudget` abbassa solo la fascia dell'alloggio.
- 2026-12-24 · Foto delle città da Wikidata (P18) + Commons con controllo coordinate; corretta la verifica dell'host delle miniature (`thumb.wikimedia.org`). Foto anche nei risultati di ricerca e in testa alla scheda del giorno.
- 2026-12-24 · Nuova apertura con scenografia (lungomare, palme, mare, skyline; temi `miami`/`sanfrancisco`). Palme e strada allontanate dalla pista: le ali non attraversano più le chiome. Corretto il replay (canvas nuovo a ogni avvio dopo il rilascio del contesto WebGL).
- 2026-12-24 · «Pensaci tu» considera tutte le città reali (CSV, per popolazione) e non solo le 28 curate: con budget bassi propone mete vicine raggiungibili in treno (es. 200 €, 1 notte, 2 persone da Roma → Napoli in Zaino in spalla). Corretti il conteggio delle notti (giorni − 1) e il costo di treni/bus (6 € + 0,06 €/km a tratta).
- 2026-12-23 · DB condiviso con altri schemi: `supabase db push` bloccato dallo storico degli altri progetti. Migration di `lahelly` applicate con `npm run db:migrate` (storico in `lahelly.schema_migrations`), senza toccare `supabase_migrations`.
- 2026-12-23 · Indicatore World Bank `PA.NUS.PPPC.RF` non più disponibile: livello prezzi = PPP consumi privati / cambio.
- 2026-12-23 · **Tutto gratuito**: tolta la Claude API. Luoghi, ristoranti e orari da OpenStreetMap (Overpass, cache 30 giorni); orari verificati con `opening_hours`.
- 2026-12-23 · AI solo come rifinitura facoltativa (titoli e consigli) via API compatibile OpenAI (es. Groq/OpenRouter). Richiede account + quota `AI_DAILY_LIMIT`.
- 2026-12-23 · Gemini gratuito scartato: i termini vietano i servizi non a pagamento per app rivolte a utenti UE/UK/CH.
- 2026-12-23 · Stili rinominati: Zaino in spalla / Tranquilla / Luxury.
- 2026-12-23 · Approccio a costo zero con fasce di prezzo (min/tipico/max), niente scraping.
- 2026-12-23 · DB: Supabase, schema esistente `lahelly`.
- 2026-12-23 · Apertura: animazione 3D Three.js allegata al task A (sostituisce quella CSS).
- 2026-12-23 · Stack: SvelteKit 3 + Svelte 5 (runes) + TypeScript. I file originali sono in `legacy/`.

## Domande aperte per l'utente
- Versione di rilascio (`x.x.x`).
- Link di «powered by sottolab».
- Dominio `lahellyescape.it` già registrato? Hosting preferito.
- Budget inteso per persona o totale (implementato: **totale**, voli inclusi).
- Airbnb resta tra i link? (per ora sì, accanto a Booking)
- Fonte per i voli con link diretto alla compagnia: serve un'API (Travelpayouts/Duffel/Amadeus). Ok a iscriversi?
- Provider AI gratuito per la rifinitura (facoltativo): Groq o OpenRouter? Da verificare i termini del piano gratuito.

## Recap per task

> Testo pronto da incollare come commento (uno per task). Nessun co-author.

**Trasformarla in WebApp (A1–A6)**
Migrato il sito statico in SvelteKit 3 + Svelte 5 + TypeScript (`npm run dev`). Token, font e responsive portati 1:1 in `src/app.css`.
Apertura sostituita con quella 3D allegata (Three.js caricato solo all'avvio dell'apertura, contesto WebGL liberato a fine animazione,
qualità ridotta su mobile, ripiego senza WebGL). Globo, modulo, card e sezione viaggio divisi in componenti; logica di `app.js` in
`src/lib/domain` con 12 test Vitest. `window.claude` sostituito da `AiService`/`TripRepository`; i viaggi già salvati nel browser
(`lahelly1`) restano leggibili. Originali in `legacy/`. Verifica: `npm run check` 0 errori, `npm run build` ok, prova a schermo dell'apertura e del flusso.

**Sito Web (B1–B8)**
- B2: migration `lahelly` (riferimento, utenti/viaggi con RLS, cron, seed 250 paesi in 21 macro-aree e 280 tratte), rollback, `.env.example`, auth Supabase (`/accedi`).
- B3: modulo budget-first; mete fuori budget bloccate su card, globo e ricerca («No, ciccio: per X ti servono almeno N €»).
- B4: generazione gratuita: `/api/plan` costruisce i giorni con luoghi reali OpenStreetMap vicini tra loro, aperti all'ora prevista e dentro al tetto di spesa giornaliero; `/api/plan/swap` alternative vicine; `/api/plan/check` verifica orari; `/api/ai/refine` rifinitura AI facoltativa. `fitBudget` abbassa prima l'alloggio, poi sostituisce le voci care, entro budget + 50 €.
- B5: foto reali da Wikimedia Commons con autore e licenza, link a Google Voli e Booking (filtrato per stile), Skyscanner rimosso.
- B6: `/viaggi` con stato generato/approvato, export PDF e Word.
- B7: footer «powered by sottolab», pagina privacy, meta SEO/OG. Bloccato su dominio e hosting.
- B8: Edge Function `refresh-prices` (World Bank + Travelpayouts facoltativo) via pg_cron ogni 2 giorni, log in `job_runs`.
- B1: istantanea indice prezzi World Bank in `src/lib/data/price-index.ts`; da validare a campione le costanti base (72/120/264 €/giorno).

**Da fare prima del merge**: code-check indipendente (skill `code-check`), applicare le migration su Supabase.
