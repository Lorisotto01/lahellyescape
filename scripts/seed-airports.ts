// Importa gli aeroporti (grandi e medi, con codice IATA) da OurAirports nella tabella lahelly.airports.
// Dataset di pubblico dominio: https://ourairports.com/data/  · da rilanciare ogni tanto (mensile).
// Uso: npm run seed:airports   (legge .env: PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
import { createClient } from '@supabase/supabase-js';

const SRC = 'https://davidmegginson.github.io/ourairports-data/airports.csv';
const url = process.env.PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const schema = process.env.PUBLIC_SUPABASE_SCHEMA || 'lahelly';
if (!url || !key) {
	console.error('Servono PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY nel file .env');
	process.exit(1);
}
const db = createClient(url, key, { db: { schema }, auth: { persistSession: false } });

/** Parser CSV minimale con campi tra virgolette */
function parseLine(line: string): string[] {
	const out: string[] = [];
	let cur = '',
		q = false;
	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (q) {
			if (ch === '"' && line[i + 1] === '"') {
				cur += '"';
				i++;
			} else if (ch === '"') q = false;
			else cur += ch;
		} else if (ch === '"') q = true;
		else if (ch === ',') {
			out.push(cur);
			cur = '';
		} else cur += ch;
	}
	out.push(cur);
	return out;
}

const res = await fetch(SRC);
if (!res.ok) {
	console.error('Download non riuscito:', res.status);
	process.exit(1);
}
const lines = (await res.text()).split('\n');
const head = parseLine(lines[0]);
const col = (n: string) => head.indexOf(n);
const [cType, cName, cLat, cLon, cCountry, cMuni, cIata] = ['type', 'name', 'latitude_deg', 'longitude_deg', 'iso_country', 'municipality', 'iata_code'].map(col);

const { data: countries } = await db.from('countries').select('code');
const known = new Set((countries ?? []).map((c) => c.code));
const rows = new Map<string, Record<string, unknown>>();
for (const line of lines.slice(1)) {
	if (!line.trim()) continue;
	const f = parseLine(line);
	const kind = f[cType];
	const iata = (f[cIata] || '').toUpperCase();
	if ((kind !== 'large_airport' && kind !== 'medium_airport') || !/^[A-Z]{3}$/.test(iata)) continue;
	if (rows.has(iata) && kind !== 'large_airport') continue;
	rows.set(iata, {
		iata,
		name: f[cName].slice(0, 200),
		municipality: f[cMuni] || null,
		country_code: known.has(f[cCountry]) ? f[cCountry] : null,
		lat: Number(f[cLat]),
		lon: Number(f[cLon]),
		kind,
		updated_at: new Date().toISOString()
	});
}
const all = [...rows.values()];
for (let i = 0; i < all.length; i += 1000) {
	const { error } = await db.from('airports').upsert(all.slice(i, i + 1000), { onConflict: 'iata' });
	if (error) {
		console.error('Errore:', error.message);
		process.exit(1);
	}
}
console.log(`Aeroporti importati: ${all.length}`);
