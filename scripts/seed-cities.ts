// Carica static/cities.csv nella tabella lahelly.cities (idempotente, a blocchi).
// Uso: npm run seed:cities   (legge .env: PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, PUBLIC_SUPABASE_SCHEMA)
// Prima vanno applicate le migration (paesi compresi).
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { D, IATA } from '../src/lib/data/destinations.ts';
import { curatedCountry } from '../src/lib/domain/budget.ts';

const url = process.env.PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const schema = process.env.PUBLIC_SUPABASE_SCHEMA || 'lahelly';
if (!url || !key) {
	console.error('Servono PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY nel file .env');
	process.exit(1);
}
const db = createClient(url, key, { db: { schema }, auth: { persistSession: false } });

type Row = { name: string; alt_name: string | null; country_code: string; lat: number; lon: number; curated_id?: string; iata?: string };
const rows = new Map<string, Row>();
const keyOf = (r: Row) => `${r.name}|${r.country_code}|${r.lat}|${r.lon}`;

const csv = readFileSync(new URL('../static/cities.csv', import.meta.url), 'utf8');
for (const line of csv.split('\n').slice(1)) {
	const [name, cc, a, o, alt] = line.replace(/\r$/, '').split(';');
	const lat = Number(a),
		lon = Number(o);
	if (!name || !/^[A-Z]{2}$/.test(cc) || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
	const r: Row = { name, alt_name: alt || null, country_code: cc, lat, lon };
	rows.set(keyOf(r), r);
}
for (const d of D) {
	const cc = curatedCountry(d.id);
	if (!cc || d.lat == null || d.lon == null) continue;
	const r: Row = { name: d.n, alt_name: null, country_code: cc, lat: d.lat, lon: d.lon, curated_id: d.id, iata: IATA[d.id]?.toUpperCase() };
	rows.set(keyOf(r), r);
}

const all = [...rows.values()];
const SIZE = 1000;
let done = 0;
for (let i = 0; i < all.length; i += SIZE) {
	const chunk = all.slice(i, i + SIZE);
	const { error } = await db.from('cities').upsert(chunk, { onConflict: 'name,country_code,lat,lon', ignoreDuplicates: false });
	if (error) {
		console.error(`Errore al blocco ${i / SIZE + 1}:`, error.message);
		process.exit(1);
	}
	done += chunk.length;
	process.stdout.write(`\r${done}/${all.length} città`);
}
console.log('\nFatto.');
