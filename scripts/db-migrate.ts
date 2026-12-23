// Migration dello schema lahelly su un database condiviso con altri progetti.
// Lo storico sta in lahelly.schema_migrations: non usa né modifica supabase_migrations.schema_migrations
// (che contiene le versioni degli altri progetti e blocca `supabase db push`).
//
// Uso (legge DATABASE_URL da .env):
// Password con caratteri speciali: mettila in DATABASE_PASSWORD (tra apici singoli) e lasciala fuori da DATABASE_URL.
//   npm run db:status               elenco migration applicate / da applicare
//   npm run db:migrate              applica quelle mancanti, ognuna in una transazione
//   npm run db:migrate -- --dry-run mostra cosa verrebbe applicato
//   npm run db:rollback -- <versione> --yes   esegue supabase/rollback/<versione>_*.down.sql (distruttivo)
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import postgres from 'postgres';

const rawUrl = (process.env.DATABASE_URL ?? '').trim();
const password = process.env.DATABASE_PASSWORD;
if (!rawUrl) {
	console.error('Serve DATABASE_URL nel file .env (Supabase → Connect → Session pooler).');
	process.exit(1);
}
// L'URL deve essere nella forma postgresql://utente@host:porta/db (senza password se usi DATABASE_PASSWORD).
// Un # o un ? nella password dentro l'URL lo tronca: lo si riconosce dall'assenza di "@" prima dell'host.
const m = rawUrl.match(/^(postgres(?:ql)?:\/\/)([^@/]+)@([^/?#]+)(\/[^?#]*)?(\?.*)?$/);
if (!m) {
	console.error('DATABASE_URL non è valido: deve essere postgresql://postgres.<project-ref>@<host>:5432/postgres.\n' + 'Se contiene la password, toglila (insieme ai due punti) e mettila in DATABASE_PASSWORD tra apici singoli.');
	process.exit(1);
}
const [, scheme, userinfo, hostport, path = '/postgres', query = ''] = m;
const user = userinfo.split(':')[0];
if (userinfo.includes(':') && password) console.warn('⚠️  DATABASE_URL contiene ancora una password: la ignoro e uso DATABASE_PASSWORD.');
if (!userinfo.includes(':') && !password) {
	console.error('Manca la password: mettila in DATABASE_PASSWORD tra apici singoli.');
	process.exit(1);
}
const url = password ? `${scheme}${user}@${hostport}${path}${query}` : rawUrl;
/** Nessun messaggio deve mostrare credenziali */
const redact = (msg: string) => {
	let out = msg.replace(/postgres(?:ql)?:\/\/[^\s]+/g, 'postgresql://***');
	if (password) out = out.split(password).join('***');
	const urlPass = userinfo.includes(':') ? userinfo.slice(userinfo.indexOf(':') + 1) : '';
	if (urlPass) out = out.split(urlPass).join('***').split(userinfo).join(user + ':***');
	return out;
};
const root = new URL('../supabase/', import.meta.url);
const cmd = process.argv[2] ?? 'status';
const args = process.argv.slice(3);
const dry = args.includes('--dry-run');

type Mig = { version: string; name: string; file: string; sql: string; checksum: string };
const migrations: Mig[] = readdirSync(new URL('migrations/', root))
	.filter((f) => /^\d+_.+\.sql$/.test(f))
	.sort()
	.map((file) => {
		const sql = readFileSync(new URL('migrations/' + file, root), 'utf8');
		const [, version, name] = file.match(/^(\d+)_(.+)\.sql$/)!;
		return { version, name, file, sql, checksum: createHash('sha256').update(sql).digest('hex') };
	});

// DATABASE_PASSWORD evita di codificare nell'URL i caratteri speciali della password (# * ! = ^ ? …)
const db = postgres(url, { max: 1, prepare: false, onnotice: () => {}, ...(password ? { password } : {}) });

async function ensureTable() {
	await db.unsafe(`
		create schema if not exists lahelly;
		create table if not exists lahelly.schema_migrations (
			version    text primary key,
			name       text not null,
			checksum   text not null,
			applied_at timestamptz not null default now()
		);
		alter table lahelly.schema_migrations enable row level security;
		revoke all on lahelly.schema_migrations from anon, authenticated;
	`);
}

async function applied() {
	const rows = await db<{ version: string; checksum: string; applied_at: Date }[]>`select version, checksum, applied_at from lahelly.schema_migrations order by version`;
	return new Map(rows.map((r) => [r.version, r]));
}

try {
	await ensureTable();
	const done = await applied();

	if (cmd === 'status') {
		for (const m of migrations) {
			const a = done.get(m.version);
			const mark = !a ? '⬜ da applicare' : a.checksum !== m.checksum ? '⚠️  applicata, ma il file è cambiato' : '✅ applicata ' + a.applied_at.toISOString().slice(0, 16).replace('T', ' ');
			console.log(`${m.version}  ${m.name.padEnd(28)} ${mark}`);
		}
		const orphan = [...done.keys()].filter((v) => !migrations.some((m) => m.version === v));
		if (orphan.length) console.log('Nel DB ma non in cartella:', orphan.join(', '));
	} else if (cmd === 'migrate') {
		const pending = migrations.filter((m) => !done.has(m.version));
		for (const m of migrations) if (done.get(m.version) && done.get(m.version)!.checksum !== m.checksum) console.warn(`⚠️  ${m.file} è cambiato dopo essere stato applicato: crea una nuova migration invece di modificarlo.`);
		if (!pending.length) console.log('Nessuna migration da applicare.');
		for (const m of pending) {
			if (dry) {
				console.log(`[dry-run] applicherei ${m.file}`);
				continue;
			}
			process.stdout.write(`→ ${m.file} … `);
			await db.begin(async (tx) => {
				await tx.unsafe(m.sql);
				await tx`insert into lahelly.schema_migrations (version, name, checksum) values (${m.version}, ${m.name}, ${m.checksum})`;
			});
			console.log('ok');
		}
	} else if (cmd === 'rollback') {
		const version = args.find((a) => /^\d+$/.test(a));
		if (!version) throw new Error('Indica la versione: npm run db:rollback -- <versione> --yes');
		if (!done.has(version)) throw new Error(`La versione ${version} non risulta applicata.`);
		const later = [...done.keys()].filter((v) => v > version);
		if (later.length) throw new Error(`Prima annulla le versioni successive: ${later.join(', ')}`);
		const file = readdirSync(new URL('rollback/', root)).find((f) => f.startsWith(version + '_') && f.endsWith('.down.sql'));
		if (!file) throw new Error(`Nessun file di rollback per ${version} in supabase/rollback/`);
		if (!args.includes('--yes')) {
			console.log(`Il rollback esegue supabase/rollback/${file} e può eliminare dati. Rilancia con --yes per confermare.`);
		} else {
			const sql = readFileSync(new URL('rollback/' + file, root), 'utf8');
			await db.begin(async (tx) => {
				await tx.unsafe(sql);
				await tx`delete from lahelly.schema_migrations where version = ${version}`;
			});
			console.log(`Rollback di ${version} eseguito.`);
		}
	} else {
		throw new Error(`Comando sconosciuto: ${cmd} (status | migrate | rollback)`);
	}
} catch (e) {
	console.error('\n✗', redact(e instanceof Error ? e.message : String(e)));
	process.exitCode = 1;
} finally {
	await db.end();
}
