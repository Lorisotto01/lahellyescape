// Edge Function: aggiorna costi per paese (World Bank) e fasce dei voli (Travelpayouts, facoltativo).
// Avviata da pg_cron ogni 2 giorni (migration 20261223120200) o a mano:
//   curl -X POST https://<ref>.supabase.co/functions/v1/refresh-prices -H "x-cron-secret: $CRON_SECRET"
// Deploy: supabase functions deploy refresh-prices --no-verify-jwt   (l'accesso è protetto da CRON_SECRET)
import { createClient } from 'jsr:@supabase/supabase-js@2';

const SCHEMA = Deno.env.get('LAHELLY_SCHEMA') ?? 'lahelly';
const WB_URL = (indicator: string) => `https://api.worldbank.org/v2/country/all/indicator/${indicator}?format=json&per_page=20000&mrnev=1`;

/** Valore più recente di un indicatore World Bank per ogni paese (codice ISO2) */
async function wb(indicator: string) {
	const r = await fetch(WB_URL(indicator));
	if (!r.ok) throw new Error(`World Bank ${indicator}: HTTP ${r.status}`);
	const payload = await r.json();
	if (!Array.isArray(payload) || !Array.isArray(payload[1])) throw new Error(`World Bank ${indicator}: risposta inattesa`);
	const out = new Map<string, { v: number; y: number }>();
	for (const x of payload[1] as { country?: { id?: string }; value: number | null; date: string }[]) {
		const cc = x.country?.id;
		if (cc && /^[A-Z]{2}$/.test(cc) && typeof x.value === 'number' && x.value > 0) out.set(cc, { v: x.value, y: Number(x.date) });
	}
	return out;
}
const TP_URL = 'https://api.travelpayouts.com/aviasales/v3/prices_for_dates';
const ROUTES_PER_RUN = 60;

// Coordinate delle città di partenza (codici città IATA) per calibrare il modello a distanza
const ORIGIN_PT: Record<string, [number, number]> = {
	MIL: [9.19, 45.46], ROM: [12.5, 41.9], NAP: [14.27, 40.85], VCE: [12.33, 45.44], BLQ: [11.34, 44.49],
	TRN: [7.69, 45.07], BRI: [16.87, 41.12], PMO: [13.36, 38.12], CTA: [15.09, 37.5], CAG: [9.12, 39.22]
};

type Json = Record<string, unknown>;
const json = (body: Json, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const rad = (d: number) => (d * Math.PI) / 180;
function km(a: [number, number], b: [number, number]) {
	const [l1, p1] = a.map(rad), [l2, p2] = b.map(rad);
	const h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin((l2 - l1) / 2) ** 2;
	return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}
/** Stesso modello dell'app (src/lib/domain/budget.ts): volo A/R a persona, valore tipico */
const modelRoundTrip = (k: number) => (k > 600 ? 40 + 0.045 * k : 10 + 0.1 * k) * 2;
const quantile = (xs: number[], q: number) => {
	const s = [...xs].sort((a, b) => a - b);
	const i = (s.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i);
	return s[lo] + (s[hi] - s[lo]) * (i - lo);
};
const median = (xs: number[]) => quantile(xs, 0.5);
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

Deno.serve(async (req) => {
	if (req.method !== 'POST') return json({ error: 'usa POST' }, 405);
	const secret = Deno.env.get('CRON_SECRET');
	if (!secret || req.headers.get('x-cron-secret') !== secret) return json({ error: 'non autorizzato' }, 401);

	const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
		db: { schema: SCHEMA },
		auth: { persistSession: false }
	});
	const body = await req.json().catch(() => ({}));
	const trigger = body?.trigger === 'cron' ? 'cron' : 'manual';
	const { data: run, error: runErr } = await db.from('job_runs').insert({ job: 'refresh-prices', trigger }).select('id').single();
	if (runErr) return json({ error: runErr.message }, 500);

	const stats: Json = {};
	const errors: string[] = [];

	// 1) Livello dei prezzi per paese → costi giornalieri per stile
	try {
		const [prvt, gdp, fx] = await Promise.all([wb('PA.NUS.PRVT.PP'), wb('PA.NUS.PPP'), wb('PA.NUS.FCRF')]);
		// livello dei prezzi = PPP / cambio di mercato. Si usa quello dei consumi privati (più vicino alle spese
		// di chi viaggia); se diverge in modo anomalo da quello del PIL (dati incoerenti, svalutazioni) si usa il secondo.
		const level = new Map<string, { v: number; y: number }>();
		for (const [cc, f] of fx) {
			const p = prvt.get(cc), g = gdp.get(cc);
			const lp = p ? p.v / f.v : null, lg = g ? g.v / f.v : null;
			const v = lp != null && (lg == null || Math.abs(Math.log(lp / lg)) <= Math.log(1.8)) ? lp : lg;
			if (v != null && v > 0) level.set(cc, { v, y: Math.min(f.y, (lp != null ? p : g)!.y) });
		}
		const it = level.get('IT');
		if (!it) throw new Error('livello prezzi Italia assente');

		const { data: countries, error } = await db.from('countries').select('code, region_code');
		if (error) throw error;
		const { data: model, error: mErr } = await db.from('cost_model').select('style, base_daily_eur, min_factor, max_factor');
		if (mErr) throw mErr;
		const { data: manual } = await db.from('country_costs').select('country_code, style').eq('manual', true);
		const isManual = new Set((manual ?? []).map((m) => `${m.country_code}:${m.style}`));

		// indice per paese; i paesi senza dato prendono la mediana della loro macro-area
		const idx = new Map<string, number>();
		for (const c of countries ?? []) {
			const l = level.get(c.code);
			if (l) idx.set(c.code, clamp(l.v / it.v, 0.25, 2.2));
		}
		const byRegion = new Map<string, number[]>();
		for (const c of countries ?? []) {
			const v = idx.get(c.code);
			if (v != null) byRegion.set(c.region_code, [...(byRegion.get(c.region_code) ?? []), v]);
		}
		const countryRows = [];
		const costRows = [];
		for (const c of countries ?? []) {
			const own = idx.get(c.code);
			const reg = byRegion.get(c.region_code);
			const pi = own ?? (reg?.length ? median(reg) : 1);
			const l = level.get(c.code);
			countryRows.push({
				code: c.code,
				price_level: l?.v ?? null,
				price_level_year: l?.y ?? null,
				price_index: Number(pi.toFixed(4)),
				price_source: own != null ? `World Bank PPP consumi privati / cambio, ${l?.y}` : `stima: mediana ${c.region_code}`
			});
			for (const m of model ?? []) {
				if (isManual.has(`${c.code}:${m.style}`)) continue;
				const typ = Math.round(Number(m.base_daily_eur) * pi);
				costRows.push({
					country_code: c.code,
					style: m.style,
					daily_min: Math.round(typ * Number(m.min_factor)),
					daily_typ: typ,
					daily_max: Math.round(typ * Number(m.max_factor)),
					source: own != null ? 'World Bank × cost_model' : 'mediana macro-area × cost_model'
				});
			}
		}
		for (const row of countryRows) {
			const { code, ...rest } = row;
			const { error: e } = await db.from('countries').update(rest).eq('code', code);
			if (e) throw e;
		}
		const { error: cErr } = await db.from('country_costs').upsert(costRows, { onConflict: 'country_code,style' });
		if (cErr) throw cErr;
		stats.countries = countryRows.length;
		stats.country_costs = costRows.length;
		stats.world_bank_values = level.size;
	} catch (e) {
		errors.push(`costi paesi: ${e instanceof Error ? e.message : String(e)}`);
	}

	// 2) Voli osservati (facoltativo)
	const token = Deno.env.get('TRAVELPAYOUTS_TOKEN');
	if (!token) stats.flights = 'saltato: TRAVELPAYOUTS_TOKEN non impostato';
	else {
		try {
			const { data: routes, error } = await db
				.from('flight_routes')
				.select('origin, destination')
				.eq('active', true)
				.order('last_checked_at', { ascending: true, nullsFirst: true })
				.limit(ROUTES_PER_RUN);
			if (error) throw error;
			const { data: dests } = await db.from('cities').select('iata, lat, lon, country_code').not('iata', 'is', null);
			const { data: ctry } = await db.from('countries').select('code, region_code');
			const regionOf = new Map((ctry ?? []).map((c) => [c.code, c.region_code]));
			const destPt = new Map((dests ?? []).map((d) => [String(d.iata).toUpperCase(), { pt: [Number(d.lon), Number(d.lat)] as [number, number], cc: d.country_code }]));

			let updated = 0;
			const ratios = new Map<string, number[]>();
			for (const r of routes ?? []) {
				const u = new URL(TP_URL);
				u.search = new URLSearchParams({ origin: r.origin, destination: r.destination, currency: 'eur', one_way: 'false', sorting: 'price', limit: '30', token }).toString();
				const res = await fetch(u);
				await db.from('flight_routes').update({ last_checked_at: new Date().toISOString() }).match({ origin: r.origin, destination: r.destination });
				if (!res.ok) {
					errors.push(`voli ${r.origin}-${r.destination}: HTTP ${res.status}`);
					continue;
				}
				const p = await res.json();
				const prices: number[] = (Array.isArray(p?.data) ? p.data : []).map((x: { price?: number }) => Number(x.price)).filter((x: number) => x > 0);
				if (prices.length < 3) continue;
				const band = { min: quantile(prices, 0.1), typ: median(prices), max: quantile(prices, 0.9) };
				const { error: bErr } = await db.from('flight_bands').upsert(
					{ origin: r.origin, destination: r.destination, price_min: band.min.toFixed(2), price_typ: band.typ.toFixed(2), price_max: band.max.toFixed(2), samples: prices.length, source: 'travelpayouts', observed_at: new Date().toISOString() },
					{ onConflict: 'origin,destination' }
				);
				if (bErr) {
					errors.push(`fascia ${r.origin}-${r.destination}: ${bErr.message}`);
					continue;
				}
				updated++;
				const o = ORIGIN_PT[r.origin], d = destPt.get(r.destination);
				if (o && d) {
					const key = `eu-s:${regionOf.get(d.cc) ?? 'eu-s'}`;
					ratios.set(key, [...(ratios.get(key) ?? []), band.typ / modelRoundTrip(km(o, d.pt))]);
				}
			}
			const cal = [...ratios].map(([k, xs]) => {
				const [origin_region, dest_region] = k.split(':');
				return { origin_region, dest_region, factor: Number(clamp(median(xs), 0.3, 3).toFixed(3)), samples: xs.length, updated_at: new Date().toISOString() };
			});
			if (cal.length) {
				const { error: calErr } = await db.from('flight_calibration').upsert(cal, { onConflict: 'origin_region,dest_region' });
				if (calErr) throw calErr;
			}
			stats.flight_routes_checked = routes?.length ?? 0;
			stats.flight_bands_updated = updated;
			stats.calibrations = cal.length;
		} catch (e) {
			errors.push(`voli: ${e instanceof Error ? e.message : String(e)}`);
		}
	}

	const status = errors.length === 0 ? 'ok' : Object.keys(stats).length ? 'partial' : 'error';
	await db.from('job_runs').update({ status, finished_at: new Date().toISOString(), stats, error: errors.join('\n') || null }).eq('id', run.id);
	return json({ status, stats, errors });
});
