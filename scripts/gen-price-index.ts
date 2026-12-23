// Scarica dalla World Bank il livello dei prezzi per paese e scrive un'istantanea statica per l'app
// (usata quando Supabase non è configurato). Stessa logica della Edge Function refresh-prices.
// Uso: npm run data:prices  → src/lib/data/price-index.ts
import { writeFileSync } from 'node:fs';
import { REGIONS, regionOf } from '../src/lib/data/regions.ts';

const wb = async (indicator: string) => {
	const r = await fetch(`https://api.worldbank.org/v2/country/all/indicator/${indicator}?format=json&per_page=20000&mrnev=1`);
	const p = await r.json();
	if (!Array.isArray(p) || !Array.isArray(p[1])) throw new Error(`${indicator}: risposta inattesa`);
	const out = new Map<string, { v: number; y: number }>();
	for (const x of p[1]) if (/^[A-Z]{2}$/.test(x.country?.id) && x.value > 0) out.set(x.country.id, { v: x.value, y: +x.date });
	return out;
};

const [prvt, gdp, fx] = await Promise.all([wb('PA.NUS.PRVT.PP'), wb('PA.NUS.PPP'), wb('PA.NUS.FCRF')]);
const level = new Map<string, number>();
let year = 0;
for (const [cc, f] of fx) {
	const p = prvt.get(cc), g = gdp.get(cc);
	const lp = p ? p.v / f.v : null, lg = g ? g.v / f.v : null;
	const v = lp != null && (lg == null || Math.abs(Math.log(lp / lg)) <= Math.log(1.8)) ? lp : lg;
	if (v) {
		level.set(cc, v);
		year = Math.max(year, f.y);
	}
}
const it = level.get('IT');
if (!it) throw new Error('Italia assente');
const clamp = (n: number) => Math.min(2.2, Math.max(0.25, n));
const idx: Record<string, number> = {};
for (const [cc, v] of [...level].sort()) idx[cc] = +clamp(v / it).toFixed(2);

// mediana per macro-area, per i paesi senza dato
const med = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 1; };
const reg: Record<string, number> = {};
for (const r of REGIONS) reg[r.code] = +med(Object.entries(idx).filter(([cc]) => regionOf(cc) === r.code).map(([, v]) => v)).toFixed(2);

const src = `// Generato da scripts/gen-price-index.ts il ${new Date().toISOString().slice(0, 10)} — NON modificare a mano.
// Indice dei prezzi per paese rispetto all'Italia (= 1), fonte World Bank:
// PPP consumi privati (PA.NUS.PRVT.PP) / cambio ufficiale (PA.NUS.FCRF), controllo con PPP del PIL (PA.NUS.PPP). Dati fino al ${year}.
export const PRICE_INDEX: Record<string, number> = ${JSON.stringify(idx)};
/** Mediana per macro-area, per i paesi senza dato */
export const REGION_PRICE_INDEX: Record<string, number> = ${JSON.stringify(reg)};
`;
writeFileSync(new URL('../src/lib/data/price-index.ts', import.meta.url), src);
console.log(`Paesi: ${Object.keys(idx).length}, anno: ${year}`);
