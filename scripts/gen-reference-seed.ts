// Genera la migration di seed dei dati di riferimento (idempotente).
// Uso: node scripts/gen-reference-seed.ts  → supabase/migrations/20261223120300_lahelly_reference_seed.sql
import { readFileSync, writeFileSync } from 'node:fs';
import { REGIONS, regionOf } from '../src/lib/data/regions.ts';

const root = new URL('..', import.meta.url);
const csv = readFileSync(new URL('static/cities.csv', root), 'utf8');
const q = (s: string) => `'${String(s).replace(/'/g, "''")}'`;
const names = new Intl.DisplayNames(['it'], { type: 'region' });

const codes = new Set<string>();
for (const line of csv.split('\n').slice(1)) {
	const cc = line.split(';')[1];
	if (cc && /^[A-Z]{2}$/.test(cc)) codes.add(cc);
}
for (const r of REGIONS) for (const cc of r.countries.split(' ')) codes.add(cc);

const nameOf = (cc: string) => {
	if (cc === 'XK') return 'Kosovo';
	try {
		return names.of(cc) || cc;
	} catch {
		return cc;
	}
};

// Mete curate dell'app: codice città IATA (per i voli osservati)
const CURATED_IATA = 'TYO JTR RAK NYC DPS CUZ KEF SYD OSA LIS PAR LON IST AMM DXB JAI BKK HAN CPT ZNZ CAI SFO MEX CTG RIO BUE ZQN BOB'.split(' ');
const ORIGINS = 'MIL ROM NAP VCE BLQ TRN BRI PMO CTA CAG'.split(' ');

const out: string[] = [];
out.push('-- LaHellyEscape · seed dei dati di riferimento (generato da scripts/gen-reference-seed.ts, idempotente)');
out.push('-- Rollback: i dati di riferimento si eliminano con il rollback di 20261223120000.');
out.push('');
out.push('insert into lahelly.regions (code, name, continent, sort) values');
out.push(REGIONS.map((r, i) => `  (${q(r.code)}, ${q(r.name)}, ${q(r.continent)}, ${i})`).join(',\n'));
out.push('on conflict (code) do update set name = excluded.name, continent = excluded.continent, sort = excluded.sort;');
out.push('');
out.push('-- Costo giornaliero tipico a persona in Italia (voli esclusi). Derivato dal modello originale dell\'app');
out.push('-- (stile Tranquilla 120 €, moltiplicatori 0,6 / 1 / 2,2). DA VALIDARE con verifica a campione (task B1).');
out.push('insert into lahelly.cost_model (style, name, base_daily_eur, min_factor, max_factor, note) values');
out.push(
	[
		[0, 'Zaino in spalla', 72, 0.75, 1.35],
		[1, 'Tranquilla', 120, 0.75, 1.4],
		[2, 'Luxury', 264, 0.8, 1.6]
	]
		.map(([s, n, b, mi, ma]) => `  (${s}, ${q(String(n))}, ${b}, ${mi}, ${ma}, 'valore iniziale da validare')`)
		.join(',\n')
);
out.push('on conflict (style) do nothing;');
out.push('');
out.push('insert into lahelly.countries (code, name_it, region_code) values');
out.push(
	[...codes]
		.sort()
		.map((cc) => `  (${q(cc)}, ${q(nameOf(cc))}, ${q(regionOf(cc))})`)
		.join(',\n')
);
out.push('on conflict (code) do update set name_it = excluded.name_it, region_code = excluded.region_code;');
out.push('');
out.push('-- Tratte da campionare: partenze italiane × mete curate (attive solo Milano e Roma all\'inizio)');
out.push('insert into lahelly.flight_routes (origin, destination, active) values');
out.push(
	ORIGINS.flatMap((o) => CURATED_IATA.map((d) => `  (${q(o)}, ${q(d)}, ${o === 'MIL' || o === 'ROM'})`)).join(',\n')
);
out.push('on conflict (origin, destination) do nothing;');
out.push('');

writeFileSync(new URL('supabase/migrations/20261223120300_lahelly_reference_seed.sql', root), out.join('\n'));
console.log(`Paesi: ${codes.size}, regioni: ${REGIONS.length}, tratte: ${ORIGINS.length * CURATED_IATA.length}`);
