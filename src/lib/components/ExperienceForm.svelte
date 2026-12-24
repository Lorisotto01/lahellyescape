<script lang="ts">
	// Modulo della redazione per creare o modificare una voce di «Provati da noi»
	import { beforeNavigate, goto } from '$app/navigation';
	import { D } from '#lib/data/destinations.ts';
	import { emptyDraft, KINDS, PRICE, problem, slugify, type Experience, type ExperienceDraft, type Kind } from '#lib/domain/experiences.ts';
	import { photoUrl, removePhotos, saveExperience, uploadPhoto } from '#lib/services/experiences.ts';
	import { supabase } from '#lib/services/supabase.ts';
	import { toast } from '#lib/stores/toast.svelte.ts';
	import Stars from './Stars.svelte';

	let { initial = null, kind = 'ristorante' }: { initial?: Experience | null; kind?: Kind } = $props();

	const db = supabase()!;
	/** Solo i campi scrivibili dal client (autore e date restano al database) */
	const pick = (e: Experience): ExperienceDraft => {
		const d = emptyDraft(e.kind);
		for (const k of Object.keys(d) as (keyof ExperienceDraft)[]) if (e[k] !== undefined && e[k] !== null) (d as Record<string, unknown>)[k] = e[k];
		d.stops = Array.isArray(e.stops) ? e.stops.filter((x) => typeof x?.name === 'string').map((x) => ({ name: x.name, note: typeof x.note === 'string' ? x.note : '' })) : [];
		d.photos = Array.isArray(e.photos) ? [...e.photos] : [];
		return d;
	};
	// copia di lavoro: il modulo parte dai dati ricevuti e poi vive per conto suo
	// svelte-ignore state_referenced_locally
	let f = $state<ExperienceDraft>(initial ? pick(initial) : emptyDraft(kind));
	// svelte-ignore state_referenced_locally
	let id = $state(initial?.id);
	// svelte-ignore state_referenced_locally
	let coords = $state(initial?.lat != null && initial?.lon != null ? `${initial.lat}, ${initial.lon}` : '');
	let msg = $state('');
	let busy = $state(false);
	let uploading = $state(0);
	/** foto già salvate che l'utente ha tolto: si cancellano dal bucket dopo il salvataggio */
	let dropped: string[] = [];
	// svelte-ignore state_referenced_locally
	let saved = new Set(initial?.photos ?? []);

	function chooseDest(v: string) {
		f.dest_id = v || null;
		const d = D.find((x) => x.id === v);
		if (!d) return;
		if (!f.city) f.city = d.n;
		if (!f.country) f.country = d.p;
		if (!coords) coords = `${d.lat}, ${d.lon}`;
	}

	function parseCoords(): [number, number] | null | false {
		if (!coords.trim()) return null;
		const m = coords.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*[,; ]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);
		if (!m) return false;
		const lat = +m[1],
			lon = +m[2];
		return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? [Math.round(lat * 1e5) / 1e5, Math.round(lon * 1e5) / 1e5] : false;
	}

	async function addPhotos(ev: Event) {
		const input = ev.currentTarget as HTMLInputElement;
		const files = [...(input.files ?? [])].slice(0, Math.max(0, 12 - f.photos.length));
		input.value = '';
		if (!files.length) return void toast.show('Massimo 12 foto per voce');
		uploading += files.length;
		for (const file of files) {
			try {
				f.photos.push(await uploadPhoto(db, file));
			} catch (e) {
				const m = String(e);
				toast.show(
					m.includes('heic')
						? `«${file.name}» è in formato HEIC: esportala in JPEG (sull’iPhone: Impostazioni › Fotocamera › Formati › Più compatibile)`
						: m.includes('not_image')
							? `«${file.name}» non è un’immagine`
							: `Non sono riuscito a caricare «${file.name}»`
				);
			} finally {
				uploading--;
			}
		}
	}
	function dropPhoto(i: number) {
		const [p] = f.photos.splice(i, 1);
		if (saved.has(p)) dropped.push(p);
		else void removePhotos(db, [p]).catch((err) => console.warn('Foto non eliminata', err)); // caricata ora e mai salvata: via subito
	}

	// foto caricate ma mai salvate: si tolgono dal bucket se si lascia la pagina senza salvare
	const unsaved = () => f.photos.filter((p) => !saved.has(p));
	beforeNavigate(() => {
		const left = unsaved();
		if (left.length) void removePhotos(db, left).catch((err) => console.warn('Foto non eliminate', err));
	});
	function movePhoto(i: number, by: number) {
		const j = i + by;
		if (j < 0 || j >= f.photos.length) return;
		[f.photos[i], f.photos[j]] = [f.photos[j], f.photos[i]];
	}
	function moveStop(i: number, by: number) {
		const j = i + by;
		if (j < 0 || j >= f.stops.length) return;
		[f.stops[i], f.stops[j]] = [f.stops[j], f.stops[i]];
	}

	async function save(status: ExperienceDraft['status']) {
		if (busy || uploading) return;
		const c = parseCoords();
		if (c === false) return void (msg = 'Coordinate non valide: incollale come «38.71, -9.14».');
		const draft: ExperienceDraft = {
			...f,
			status,
			title: f.title.trim(),
			city: f.city.trim(),
			country: f.country.trim(),
			summary: f.summary.trim(),
			body: f.body.trim(),
			lat: c ? c[0] : null,
			lon: c ? c[1] : null,
			visited_on: f.visited_on || null,
			price_level: f.kind === 'ristorante' ? f.price_level : null,
			stops: f.kind === 'roadtrip' ? f.stops.map((s) => ({ name: s.name.trim().slice(0, 120), note: s.note.trim().slice(0, 300) })).filter((s) => s.name) : [],
			slug: f.slug || slugify(f.title)
		};
		msg = problem(draft);
		if (msg) return;
		busy = true;
		try {
			let r: Experience;
			try {
				r = await saveExperience(db, draft, id);
			} catch (err) {
				// slug già usato (raro, c'è un suffisso casuale): ne genera un altro e riprova una volta
				if ((err as { code?: string })?.code !== '23505' || id) throw err;
				r = await saveExperience(db, { ...draft, slug: slugify(draft.title) });
			}
			const gone = dropped;
			dropped = [];
			saved = new Set(r.photos);
			if (gone.length) void removePhotos(db, gone).catch((err) => console.warn('Foto non eliminate', err));
			f = pick(r);
			toast.show(status === 'pubblicato' ? 'Voce pubblicata' : 'Bozza salvata');
			if (!id) {
				id = r.id;
				goto('/redazione/' + r.id, { replaceState: true });
			}
		} catch (e) {
			const code = (e as { code?: string })?.code;
			msg = code === '42501' ? 'Il database non ti riconosce come redazione: serve un account confermato @lahellyescape.it.' : 'Non sono riuscito a salvare: riprova.';
		} finally {
			busy = false;
		}
	}
</script>

<form onsubmit={(e) => (e.preventDefault(), save(f.status))} novalidate>
	<fieldset class="kinds">
		<legend>Che cosa racconti?</legend>
		{#each KINDS as [k, label] (k)}
			<label class={{ on: f.kind === k }}><input type="radio" name="kind" value={k} bind:group={f.kind} />{label}</label>
		{/each}
	</fieldset>

	<div class="grid">
		<label class="wide">Titolo<input maxlength="90" bind:value={f.title} placeholder={f.kind === 'roadtrip' ? 'Costiera amalfitana in 4 giorni' : f.kind === 'ristorante' ? 'Trattoria da Mario' : 'Belvedere di Santa Luzia'} /></label>
		<label class="wide"><span>Riassunto in una riga <small>{f.summary.length}/240</small></span><input maxlength="240" bind:value={f.summary} placeholder="Perché vale la pena andarci" /></label>

		<label
			>Meta del sito (facoltativa)<select value={f.dest_id ?? ''} onchange={(e) => chooseDest(e.currentTarget.value)}>
				<option value="">Nessuna</option>
				{#each [...D].sort((a, b) => a.n.localeCompare(b.n, 'it')) as d (d.id)}<option value={d.id}>{d.n}, {d.p}</option>{/each}
			</select></label
		>
		<label>Data della visita<input type="date" bind:value={f.visited_on} /></label>
		<label><span>Città{#if f.kind === 'roadtrip'} <small>facoltativa</small>{/if}</span><input maxlength="80" bind:value={f.city} /></label>
		<label>Paese<input maxlength="60" bind:value={f.country} /></label>
		{#if f.kind !== 'roadtrip'}
			<label class="wide"><span>Coordinate <small>facoltative, incollale da Google Maps</small></span><input inputmode="decimal" bind:value={coords} placeholder="38.71, -9.14" /></label>
		{/if}
	</div>

	<div class="row rate">
		<Stars bind:value={f.rating} edit />
		{#if f.kind === 'ristorante'}
			<fieldset class="price">
				<legend>Fascia di prezzo</legend>
				{#each [1, 2, 3, 4] as n (n)}<label class={{ on: f.price_level === n }}><input type="radio" name="price" value={n} checked={f.price_level === n} onclick={() => (f.price_level = f.price_level === n ? null : n)} />{PRICE[n]}</label>{/each}
			</fieldset>
		{/if}
	</div>

	{#if f.kind === 'roadtrip'}
		<fieldset class="stops">
			<legend>Tappe, in ordine</legend>
			{#each f.stops as s, i (i)}
				<div class="stop">
					<span class="n">{i + 1}</span>
					<input aria-label={'Tappa ' + (i + 1)} maxlength="120" placeholder="Luogo (es. Positano)" bind:value={s.name} />
					<input aria-label={'Nota della tappa ' + (i + 1)} maxlength="300" placeholder="Cosa fare, dove fermarsi" bind:value={s.note} />
					<span class="row tools">
						<button type="button" class="x" aria-label="Sposta su" disabled={!i} onclick={() => moveStop(i, -1)}>↑</button>
						<button type="button" class="x" aria-label="Sposta giù" disabled={i === f.stops.length - 1} onclick={() => moveStop(i, 1)}>↓</button>
						<button type="button" class="x" aria-label="Togli la tappa" onclick={() => f.stops.splice(i, 1)}>×</button>
					</span>
				</div>
			{/each}
			<button type="button" disabled={f.stops.length >= 30} onclick={() => f.stops.push({ name: '', note: '' })}>+ Aggiungi tappa</button>
		</fieldset>
	{/if}

	<label><span>Il racconto <small>separa i paragrafi con una riga vuota · {f.body.length}/12000</small></span><textarea rows="10" maxlength="12000" bind:value={f.body}></textarea></label>

	<fieldset class="photos">
		<legend>Foto <small>la prima è la copertina · {f.photos.length}/12</small></legend>
		<div class="ph-grid">
			{#each f.photos as p, i (p)}
				<figure class={{ cover: i === 0 }}>
					<img src={photoUrl(p)} alt={'Foto ' + (i + 1)} />
					<span class="row tools">
						<button type="button" class="x" aria-label="Sposta prima" disabled={!i} onclick={() => movePhoto(i, -1)}>←</button>
						<button type="button" class="x" aria-label="Sposta dopo" disabled={i === f.photos.length - 1} onclick={() => movePhoto(i, 1)}>→</button>
						<button type="button" class="x" aria-label="Togli la foto" onclick={() => dropPhoto(i)}>×</button>
					</span>
				</figure>
			{/each}
			{#each { length: uploading } as _, i (i)}<figure class="up" aria-hidden="true"><span></span></figure>{/each}
			{#if f.photos.length + uploading < 12}
				<label class="add"><input type="file" accept="image/jpeg,image/png,image/webp" multiple onchange={addPhotos} /><span>+ Aggiungi foto</span></label>
			{/if}
		</div>
		{#if uploading}<p class="sm soft" role="status">Ridimensiono e carico {uploading === 1 ? 'una foto' : uploading + ' foto'}…</p>{/if}
	</fieldset>

	{#if msg}<p class="err" role="alert">{msg}</p>{/if}

	<div class="bar row">
		<a class="btn" href="/redazione">← Tutte le voci</a>
		<span class="row">
			{#if f.status === 'pubblicato'}
				<button type="button" disabled={busy || !!uploading} onclick={() => save('bozza')}>Riporta in bozza</button>
				<button class="go" disabled={busy || !!uploading}>{busy ? 'Salvo…' : 'Salva le modifiche'}</button>
				<a class="btn" href={'/provati/' + f.slug} target="_blank" rel="noopener">Apri la pagina</a>
			{:else}
				<button type="button" disabled={busy || !!uploading} onclick={() => save('bozza')}>{busy ? 'Salvo…' : 'Salva bozza'}</button>
				<button type="button" class="go" disabled={busy || !!uploading} onclick={() => save('pubblicato')}>Pubblica</button>
			{/if}
		</span>
	</div>
</form>

<style>
	form{display:grid;gap:26px;max-width:900px}
	label>span:first-child{font-size:14px;font-weight:500}
	small{font-weight:400;color:var(--soft);font-size:13px;margin-left:6px}
	fieldset{border:0;padding:0;margin:0}legend{font-size:14px;font-weight:500;margin-bottom:8px;padding:0}
	.kinds{display:flex;flex-wrap:wrap;gap:8px}
	.kinds label,.price label{display:inline-flex;align-items:center;gap:8px;width:auto;padding:10px 16px;border:1px solid var(--line);cursor:pointer;font-size:15px}
	.kinds label>*,.price label>*{width:auto}
	.kinds input,.price input{position:absolute;opacity:0;width:1px;height:1px}
	.kinds label.on,.price label.on{border-color:var(--gold);background:var(--blush)}
	.kinds label:has(input:focus-visible),.price label:has(input:focus-visible){outline:2px solid var(--gold);outline-offset:2px}
	.price{display:flex;flex-wrap:wrap;gap:6px}.price legend{width:100%}
	.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 24px}.wide{grid-column:1/-1}
	.rate{gap:clamp(20px,5vw,56px);align-items:start}
	textarea{border:1px solid var(--line);background:none;padding:10px;font:inherit;line-height:1.6;resize:vertical}
	.stops{display:grid;gap:8px}
	.stop{display:grid;grid-template-columns:28px minmax(0,1fr) minmax(0,1.4fr) auto;gap:10px;align-items:center}
	.stop input{border-width:0 0 1px;border-color:var(--gold);background:none}
	.n{font:22px/1 var(--serif);color:var(--gold)}
	.tools{gap:4px;flex-wrap:nowrap}.x{min-height:32px;min-width:32px;padding:0 8px}
	.ph-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
	figure{margin:0;position:relative;aspect-ratio:1;background:var(--blush);overflow:hidden}
	figure img{width:100%;height:100%;object-fit:cover;display:block}
	figure.cover{outline:2px solid var(--gold);outline-offset:-2px}
	figure .tools{position:absolute;left:6px;right:6px;bottom:6px;justify-content:flex-end}
	figure .x{background:var(--field);border-color:var(--gold)}
	.up span{position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgb(255 255 255/.35),transparent);animation:sh 1.2s infinite;transform:translateX(-100%)}
	@keyframes sh{to{transform:translateX(100%)}}
	.add{position:relative;aspect-ratio:1;border:1px dashed var(--gold);display:grid;place-items:center;align-content:center;cursor:pointer;font-size:15px}
	.add input{position:absolute;opacity:0;width:1px;height:1px}.add:has(input:focus-visible){outline:2px solid var(--gold)}.add span{width:auto}
	.err{color:var(--hot);font-weight:500;margin:0}
	.bar{justify-content:space-between;gap:12px;position:sticky;bottom:0;background:var(--field);padding:12px 0;border-top:1px solid var(--gold)}
	.bar>.row{gap:8px}
	@media(max-width:640px){.grid{grid-template-columns:1fr}.stop{grid-template-columns:24px minmax(0,1fr)}.stop input:nth-of-type(2),.stop .tools{grid-column:2}}
</style>
