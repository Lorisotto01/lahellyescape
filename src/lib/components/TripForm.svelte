<script lang="ts">
	// Modulo budget-first: budget → tipo di vacanza → preferenze (facoltative) → date, persone, partenza → OK
	import { D, STYLE_NAMES } from '#lib/data/destinations.ts';
	import { TOLERANCE } from '#lib/domain/budget.ts';
	import { countries, loadCities } from '#lib/domain/cities.ts';
	import { dest } from '#lib/domain/dest.ts';
	import type { CityHit } from '#lib/domain/types.ts';
	import { day, diff, eur, g$, iso, num } from '#lib/domain/util.ts';
	import { app } from '#lib/stores/app.svelte.ts';
	import { onMount } from 'svelte';
	import CityCombo from './CityCombo.svelte';

	let { onmade }: { onmade?: () => void } = $props();

	const d = app.draft;
	let fromText = $state(d.from);
	let addText = $state('');
	let prefText = $state('');
	let budgetText = $state(d.budget ? String(d.budget) : '');
	let countryList = $state<{ cc: string; name: string }[]>([]);
	let countrySel = $state('');

	onMount(() => {
		loadCities().then(() => (countryList = countries()));
	});

	const auto = $derived(app.draft.mode === 'auto');
	const n = $derived(diff(app.draft.date, app.draft.end) + 1);
	const reach = $derived(app.draft.budget ? D.filter((x) => app.feasible(x.id).ok).length : D.length);
	const band = $derived(!auto ? app.draftBand : null);
	const STYLE_HINT = ['massimo risparmio', 'costosa il giusto', 'per concedersi tutto'];

	function setBudget(v: string) {
		budgetText = v.replace(/[^\d]/g, '').slice(0, 7);
		app.draft.budget = Math.round(num(budgetText, 0, 1e6));
	}
	function setDate(v: string) {
		if (!v) return;
		const span = Math.max(0, diff(app.draft.date, app.draft.end));
		app.draft.date = v;
		if (diff(app.draft.date, app.draft.end) < 0) app.draft.end = iso(day(v, span));
	}
	function pickFrom(c: CityHit) {
		app.setFrom(c);
		fromText = c.n;
	}
	function pickStop(c: CityHit) {
		addText = '';
		if (!app.draft.stops.some((s) => s.s === c.id)) app.toggle(c.id);
	}
	function addPref(id: string) {
		if (!id || app.draft.prefs.includes(id) || app.draft.prefs.length >= 4) return;
		app.draft.prefs.push(id);
	}
	const prefLabel = (p: string) => (/^[A-Z]{2}$/.test(p) ? (countryList.find((c) => c.cc === p)?.name ?? p) : dest(p).n);
	const outOfBudget = (c: CityHit) => {
		if (!app.draft.budget || c.p === 'usa questo nome') return '';
		const f = app.feasible(c.id);
		return f.ok ? '' : `servono almeno ${f.need.toLocaleString('it-IT')} €`;
	};

	function submit(e: SubmitEvent) {
		e.preventDefault();
		if (app.make()) onmade?.();
	}
</script>

<form id="form" onsubmit={submit} novalidate>
	<div class="budget">
		<label class="big-field"
			>Quanto vuoi spendere tra viaggio e alloggio?<span class="soft sm">Euro per tutto il gruppo: voli o treni e notti. Cibo e attività li stimiamo a parte</span>
			<span class="money"
				><input id="f-budget" inputmode="numeric" placeholder="1500" value={budgetText} oninput={(e) => setBudget(e.currentTarget.value)} aria-describedby="f-reach" required /><b
					>€</b
				></span
			>
		</label>
		<p id="f-reach" class="soft" aria-live="polite">
			{#if app.draft.budget}
				{reach === 0
					? 'Con questo budget nessuna delle mete in evidenza è alla portata: prova meno giorni, meno persone o cerca una città vicina.'
					: `${reach} mete in evidenza su ${D.length} sono alla portata, sforando al massimo di ${TOLERANCE} €.`}
			{:else}
				Prima il budget: in base a quello ti dico dove puoi andare.
			{/if}
		</p>
	</div>

	<div class="row" role="group" aria-label="Tipo di vacanza">
		{#each STYLE_NAMES as s, i (s)}
			<button type="button" aria-pressed={app.draft.style === i} onclick={() => (app.draft.style = i)}>{s}<span class="sr">, {STYLE_HINT[i]}</span></button>
		{/each}
	</div>

	<div id="mode" class="row" role="group" aria-label="Come creare il viaggio">
		<button type="button" aria-pressed={auto} onclick={() => (app.draft.mode = 'auto')}>Pensaci tu</button><button
			type="button"
			aria-pressed={!auto}
			onclick={() => (app.draft.mode = 'man')}>Scelgo io le tappe</button
		>
	</div>

	{#if auto}
		<div class="prefs">
			<p class="sm"><b>Hai già in mente qualcosa?</b> <span class="soft">Facoltativo: scegli fino a 4 paesi o città, altrimenti decido io.</span></p>
			<div class="flds">
				<label
					>Un paese<select bind:value={countrySel} onchange={() => {
							addPref(countrySel);
							countrySel = '';
						}}>
						<option value="">Scegli un paese</option>
						{#each countryList as c (c.cc)}<option value={c.cc}>{c.name}</option>{/each}
					</select></label
				>
				<CityCombo id="f-pref" label="Una città" placeholder="Cerca una città" bind:value={prefText} allowFree={false} disabled={outOfBudget} onpick={(c) => ((prefText = ''), addPref(c.id))} />
			</div>
			{#if app.draft.prefs.length}
				<ul class="chips" aria-label="Preferenze">
					{#each app.draft.prefs as p, i (p)}
						<li>{prefLabel(p)}<button type="button" class="x" aria-label={'Togli ' + prefLabel(p)} onclick={() => app.draft.prefs.splice(i, 1)}>×</button></li>
					{/each}
				</ul>
			{/if}
		</div>
	{:else}
		<div id="man">
			<ul id="stops" aria-label="Tappe scelte">
				{#each app.draft.stops as s, i (s.s)}
					<li>
						<b>{dest(s.s).n}</b><button type="button" class="x" aria-label="Un giorno in meno" onclick={() => (s.n = Math.max(1, s.n - 1))}>−</button><span>{g$(s.n)}</span><button
							type="button"
							class="x"
							aria-label="Un giorno in più"
							onclick={() => (s.n = Math.min(60, s.n + 1))}>+</button
						><button type="button" class="x" aria-label={'Togli ' + dest(s.s).n} onclick={() => app.toggle(s.s)}>×</button>
					</li>
				{:else}
					<li style="padding:12px 0">Nessuna tappa: cercane una qui sotto o toccala sul globo.</li>
				{/each}
			</ul>
			<CityCombo id="f-add" label="Aggiungi una tappa" placeholder="Cerca qualsiasi città del mondo" bind:value={addText} disabled={outOfBudget} onpick={pickStop} />
		</div>
	{/if}

	<div class="flds">
		<label>Partenza<input id="f-date" type="date" required value={app.draft.date} onchange={(e) => setDate(e.currentTarget.value)} /></label>
		{#if auto}<label>Ritorno<input id="f-end" type="date" value={app.draft.end} onchange={(e) => e.currentTarget.value && (app.draft.end = e.currentTarget.value)} /></label>{/if}
		<label
			>Persone<input
				id="f-ppl"
				type="number"
				min="1"
				max="20"
				inputmode="numeric"
				value={app.draft.ppl}
				onchange={(e) => (e.currentTarget.value = String((app.draft.ppl = Math.round(num(e.currentTarget.value, 1, 20)))))}
			/></label
		>
		<CityCombo id="f-from" label="Parti da" keep bind:value={fromText} resetTo={app.draft.from} onpick={pickFrom} />
		<button class="go" id="go">{auto ? 'OK, genera il viaggio' : 'OK, crea il viaggio'}</button>
	</div>
	<p id="f-note" class="soft">
		{#if auto}
			{n > 0 ? g$(n) + '. Le tappe le scelgo io in base a budget, stagione, durata e distanza.' : 'La data di ritorno viene prima della partenza.'}
		{:else if band}
			Viaggio e alloggio per queste tappe: da {eur(band.min)} a {eur(band.max)}, tipico {eur(band.typ)}{app.draft.budget
				? band.min > app.draft.budget + TOLERANCE
					? ` — oltre il budget di ${eur(band.min - app.draft.budget)}.`
					: band.typ > app.draft.budget + TOLERANCE
						? ' — ci stai solo con le scelte più economiche.'
						: ' — dentro al budget.'
				: '.'}
		{/if}
	</p>
</form>

<style>
	#form{grid-column:1/-1;background:var(--card);border-top:1px solid var(--gold);padding:clamp(20px,3vw,36px);display:grid;gap:22px}
	#mode button{flex:0 1 auto}#man{display:grid;gap:16px}
	.flds{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:20px;align-items:end}@media(max-width:480px){#go{grid-column:1/-1}}
	#stops{list-style:none;margin:0;padding:0;display:grid}
	#stops li{display:flex;align-items:center;gap:4px;border-bottom:1px solid var(--line);padding:4px 0}
	#stops b{flex:1;font:22px/1.2 var(--serif)}#stops span{min-width:4.6em;text-align:center}
	.budget{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:12px 32px;align-items:end}@media(max-width:680px){.budget{grid-template-columns:minmax(0,1fr)}}
	.big-field{font:22px/1.2 var(--serif);font-weight:400}.big-field>span.sm{font:14px/1.4 Jost,system-ui,sans-serif}
	.money{display:flex;align-items:baseline;gap:8px;border-bottom:1px solid var(--gold)}.money input{border:0;font:clamp(40px,6vw,64px)/1.1 var(--serif);padding:0;min-height:0;background:none}.money b{font:32px/1 var(--serif);font-weight:400;color:var(--gold)}
	.prefs{display:grid;gap:12px}
	.chips{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}.chips li{display:flex;align-items:center;gap:2px;padding-left:12px;border:1px solid var(--gold);background:var(--blush)}
</style>
