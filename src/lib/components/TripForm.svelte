<script lang="ts">
	// Pianificazione a passi: 1 budget e stile → 2 destinazione → 3 date, persone, partenza → 4 riepilogo e genera
	import { D, STYLE_NAMES } from '#lib/data/destinations.ts';
	import { TOLERANCE } from '#lib/domain/budget.ts';
	import { countries, loadCities } from '#lib/domain/cities.ts';
	import { dest } from '#lib/domain/dest.ts';
	import type { CityHit } from '#lib/domain/types.ts';
	import { day, diff, eur, g$, iso, num } from '#lib/domain/util.ts';
	import { app } from '#lib/stores/app.svelte.ts';
	import { toast } from '#lib/stores/toast.svelte.ts';
	import { onMount } from 'svelte';
	import CityCombo from './CityCombo.svelte';

	let { onmade, start = 1 }: { onmade?: () => void; start?: number } = $props();

	const STEPS = ['Budget', 'Destinazione', 'Date e persone', 'Riepilogo'];
	// svelte-ignore state_referenced_locally
	let step = $state(Math.min(Math.max(1, start), STEPS.length));
	// svelte-ignore state_referenced_locally
	let seen = $state(step);
	let top: HTMLElement;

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

	/** Controlla il passo corrente; restituisce il messaggio d'errore o '' */
	function problem(k: number): string {
		const dd = app.draft;
		if (k === 1 && (!dd.budget || dd.budget < 50)) return 'Prima dimmi quanto vuoi spendere: almeno 50 €';
		if (k === 2 && dd.mode === 'man' && !dd.stops.length) return 'Scegli almeno una tappa, o lascia fare a me con «Pensaci tu»';
		if (k === 3 && dd.mode === 'auto') {
			if (n < 2) return 'Servono almeno due giorni: controlla le date';
			if (n > 60) return 'Al massimo 60 giorni per volta';
		}
		return '';
	}
	function goTo(k: number) {
		for (let i = 1; i < k; i++) {
			const p = problem(i);
			if (p) {
				step = i;
				return toast.show(p);
			}
		}
		step = k;
		seen = Math.max(seen, k);
		if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ block: 'start' });
		requestAnimationFrame(() => top?.querySelector<HTMLElement>('.step input,.step button')?.focus({ preventScroll: true }));
	}
	function submit(e: SubmitEvent) {
		e.preventDefault();
		if (step < STEPS.length) return goTo(step + 1);
		if (app.make()) onmade?.();
	}
	const summary = $derived([
		['Budget', app.draft.budget ? eur(app.draft.budget) + ' tra viaggio e alloggio' : '—', 1],
		['Tipo di vacanza', STYLE_NAMES[app.draft.style], 1],
		['Destinazione', auto ? (app.draft.prefs.length ? 'Scelgo io tra ' + app.draft.prefs.map(prefLabel).join(', ') : 'Scelgo io in base a budget e stagione') : app.draft.stops.map((x) => `${dest(x.s).n} (${g$(x.n)})`).join(', '), 2],
		['Quando', auto ? `dal ${app.draft.date.split('-').reverse().join('/')} al ${app.draft.end.split('-').reverse().join('/')}, ${g$(n)}` : `dal ${app.draft.date.split('-').reverse().join('/')}`, 3],
		['Chi', `${g$(app.draft.ppl, 'persona', 'persone')}, da ${app.draft.from}`, 3]
	] as const);
</script>

<form id="form" onsubmit={submit} novalidate bind:this={top} aria-labelledby="f-step">
	<ol class="steps">
		{#each STEPS as name, i (name)}
			<li class={{ on: step === i + 1, done: i + 1 < step }}>
				<button type="button" disabled={i + 1 > seen} aria-current={step === i + 1 ? 'step' : undefined} onclick={() => goTo(i + 1)}><i>{i + 1}</i><span>{name}</span></button>
			</li>
		{/each}
	</ol>
	<p id="f-step" class="sr">Passo {step} di {STEPS.length}: {STEPS[step - 1]}</p>

	{#if step === 1}
	<div class="step budget">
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

	<div class="styles" role="group" aria-label="Tipo di vacanza">
		{#each STYLE_NAMES as s, i (s)}
			<button type="button" aria-pressed={app.draft.style === i} onclick={() => (app.draft.style = i)}><b>{s}</b><span class="soft sm">{STYLE_HINT[i]}</span></button>
		{/each}
	</div>
	{:else if step === 2}
	<div id="mode" class="step row" role="group" aria-label="Come creare il viaggio">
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
	{:else if step === 3}
	<div class="step flds">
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
	</div>
	{:else}
	<dl class="step sum">
		{#each summary as [k, v, at] (k)}
			<div><dt>{k}</dt><dd>{v}</dd><button type="button" class="ed-l" onclick={() => goTo(at)} aria-label={'Modifica ' + k.toLowerCase()}>Modifica</button></div>
		{/each}
	</dl>
	{/if}
	<p id="f-note" class="soft">
		{#if step === 1}
			Nel passo finale controllo che voli e alloggio ci stiano davvero.
		{:else if auto}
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
	<div class="nav">
		{#if step > 1}<button type="button" onclick={() => goTo(step - 1)}>← Indietro</button>{:else}<span></span>{/if}
		<button class="go" id="go">{step < STEPS.length ? 'Avanti →' : auto ? 'Genera il viaggio' : 'Crea il viaggio'}</button>
	</div>
</form>

<style>
	.steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;counter-reset:s}
	.steps button{width:100%;display:flex;align-items:center;gap:10px;border:0;border-top:2px solid var(--line);background:none;padding:10px 0 0;text-align:left;min-height:0;font-weight:400}
	.steps i{font:normal 18px/1 var(--serif);width:30px;height:30px;display:grid;place-items:center;border:1px solid var(--line);border-radius:50%;flex:none;transition:background .3s,color .3s}
	.steps .done button,.steps .on button{border-color:var(--gold)}.steps .done i{background:var(--gold);border-color:var(--gold);color:var(--onhot)}.steps .on i{border-color:var(--gold);color:var(--gold)}.steps .on span{font-weight:500;color:var(--gold)}.steps button:disabled{opacity:.5}
	@media(max-width:640px){.steps span{display:none}.steps .on span{display:inline}}
	.step{animation:in .35s ease both}@keyframes in{from{opacity:0;transform:translateX(18px)}}
	.styles{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.styles button{display:grid;gap:2px;text-align:left;padding:14px 16px}.styles b{font:22px/1.2 var(--serif);font-weight:400}.styles [aria-pressed=true] .soft{color:inherit;opacity:.85}
	.sum{margin:0;display:grid}.sum div{display:grid;grid-template-columns:minmax(110px,180px) 1fr auto;gap:4px 18px;align-items:center;border-bottom:1px solid var(--line);padding:10px 0}.sum dt{color:var(--soft);font-size:14px}.sum dd{margin:0;font:20px/1.3 var(--serif)}
	.ed-l{border:0;background:none;text-decoration:underline;text-decoration-color:var(--gold);text-underline-offset:5px;font-weight:400}
	@media(max-width:560px){.sum div{grid-template-columns:1fr auto}.sum dt{grid-column:1/-1}}
	.nav{display:flex;justify-content:space-between;gap:12px;border-top:1px solid var(--line);padding-top:18px}
	#form{grid-column:1/-1;background:var(--card);border-top:1px solid var(--gold);padding:clamp(20px,3vw,36px);display:grid;gap:22px}
	#mode button{flex:0 1 auto}#man{display:grid;gap:16px}
	.flds{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:20px;align-items:end}
	#stops{list-style:none;margin:0;padding:0;display:grid}
	#stops li{display:flex;align-items:center;gap:4px;border-bottom:1px solid var(--line);padding:4px 0}
	#stops b{flex:1;font:22px/1.2 var(--serif)}#stops span{min-width:4.6em;text-align:center}
	.budget{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:12px 32px;align-items:end}@media(max-width:680px){.budget{grid-template-columns:minmax(0,1fr)}}
	.big-field{font:22px/1.2 var(--serif);font-weight:400}.big-field>span.sm{font:14px/1.4 Jost,system-ui,sans-serif}
	.money{display:flex;align-items:baseline;gap:8px;border-bottom:1px solid var(--gold)}.money input{border:0;font:clamp(40px,6vw,64px)/1.1 var(--serif);padding:0;min-height:0;background:none}.money b{font:32px/1 var(--serif);font-weight:400;color:var(--gold)}
	.prefs{display:grid;gap:12px}
	.chips{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}.chips li{display:flex;align-items:center;gap:2px;padding-left:12px;border:1px solid var(--gold);background:var(--blush)}
</style>
