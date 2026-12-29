<script lang="ts">
	// Giorno per giorno (porting di rRail + rOne)
	import { KN, PHOTO } from '#lib/data/destinations.ts';
	import { countryLabel, inf, offs, stopsOf } from '#lib/domain/dest.ts';
	import type { Item } from '#lib/domain/types.ts';
	import { day, eur, fmt, maps, u8 } from '#lib/domain/util.ts';
	import { app } from '#lib/stores/app.svelte.ts';
	import { tick } from 'svelte';
	import CityPhoto from '../CityPhoto.svelte';

	const t = $derived(app.trip);
	const d = $derived(t.days[app.di]);
	const c = $derived(inf(t, d.s));
	let rail: HTMLDivElement;
	let one: HTMLDivElement;

	const tzText = $derived.by(() => {
		try {
			if (c.tz) {
				const h = offs(c.tz);
				return h ? `${h > 0 ? '+' : '−'}${String(Math.abs(h)).replace('.', ',')} h sull’Italia` : 'stessa ora dell’Italia';
			}
		} catch {
			/* fuso non valido */
		}
		return '';
	});
	const facts = $derived([c.p, c.cur, c.lang, c.plug && 'prese ' + c.plug, tzText].filter(Boolean).join(' · '));
	const where = (a: Item) => maps(a.g ? a.q || a.x : a.x, [a.g ? '' : a.z, c.n, countryLabel(c)].filter(Boolean).join(', '));
	const pts = $derived(d.items.filter((i) => i.k !== 't' && !i.g).slice(0, 9).map((i) => i.x + ', ' + c.n));
	const routeUrl = $derived(
		pts.length > 1
			? 'https://www.google.com/maps/dir/?api=1&origin=' + u8(pts[0]) + '&destination=' + u8(pts[pts.length - 1]) + (pts.length > 2 ? '&waypoints=' + u8(pts.slice(1, -1).join('|')) : '')
			: ''
	);
	const dur = (h?: number) => (h ? ', ' + (h >= 60 ? String(Math.round(h / 30) / 2).replace('.', ',') + ' h' : h + ' min') : '');

	async function goDay(i: number) {
		app.setDay(i);
		await tick();
		const b = rail?.querySelector<HTMLElement>('[aria-current]');
		b?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
		if (one && one.getBoundingClientRect().top < 60) document.getElementById('p-giorni')?.scrollIntoView({ block: 'start' });
	}
	async function edit(k: number) {
		app.editItem(k);
		await tick();
		document.getElementById('e-x')?.focus();
	}
	async function add() {
		app.addItem();
		await tick();
		document.getElementById('e-x')?.focus();
	}
</script>

<div class="pane" id="p-giorni">
	<div id="rail" aria-label="Giorni" bind:this={rail}>
		{#each stopsOf(t) as s (s.i)}
			<p>{inf(t, s.s).n}</p>
			{#each t.days.slice(s.i, s.i + s.n) as _, j (t.days[s.i + j].u)}
				<button type="button" aria-current={s.i + j === app.di ? 'true' : undefined} onclick={() => goDay(s.i + j)}
					><b>{s.i + j + 1}</b><span>{fmt(day(t.date, s.i + j), { weekday: 'short', day: 'numeric', month: 'short' })}</span></button
				>
			{/each}
		{/each}
	</div>
	<div id="one" bind:this={one}>
		<div class="row" style="justify-content:space-between;flex-wrap:nowrap">
			<p>{fmt(day(t.date, app.di), { weekday: 'long', day: 'numeric', month: 'long' })}, giorno {app.di + 1} di {t.days.length}</p>
			<span class="row" style="flex-wrap:nowrap;gap:4px"
				><button type="button" class="x" aria-label="Giorno precedente" disabled={!app.di} onclick={() => goDay(app.di - 1)}>‹</button><button
					type="button"
					class="x"
					aria-label="Giorno successivo"
					disabled={app.di >= t.days.length - 1}
					onclick={() => goDay(app.di + 1)}>›</button
				></span
			>
		</div>
		{#key d.s}
			<div class="hero"><CityPhoto query={{ name: c.n, file: PHOTO[d.s], country: countryLabel(c), lat: c.lat, lon: c.lon }} alt={c.n} ratio="21 / 8" /></div>
		{/key}
		<h3>{d.fly ? 'In viaggio verso ' + c.n : d.tema || c.n}</h3>
		<p class="soft sm" style="margin-bottom:16px">{d.tema ? c.n + ' · ' : ''}{facts}</p>
		{#each d.items as a, k (k + a.t + a.x)}
			<div class="it">
				<time>{a.t || '--:--'}</time>
				<div>
					<span class="k">{KN[a.k] || KN.v}{a.z ? ', ' + a.z : ''}{dur(a.h)}</span>
					<h4>{a.x || 'Senza nome'}</h4>
					{#if a.n}<p class="soft">{a.n}</p>{/if}
					{#if a.w}<p class="sm">
							{#if a.ws === 'attenzione'}<b>Attenzione:</b>{:else if a.ws === 'ok'}<b>Verificato:</b>{/if}
							{a.w}{#if a.wu}&nbsp;<a href={a.wu} target="_blank" rel="noopener">Fonte</a>{/if}
						</p>{/if}
				</div>
				<div class="pr">{a.c ? eur(a.c) + ' a testa' : a.k === 't' || a.k === 'r' ? '' : 'Gratis'}</div>
				{#if k === app.ed}
					<div class="ed">
						<label class="w">Cosa<input id="e-x" value={a.x} maxlength="160" oninput={(e) => app.updateItem('x', e.currentTarget.value)} /></label>
						<label>Ora<input type="time" value={a.t} oninput={(e) => app.updateItem('t', e.currentTarget.value)} /></label>
						<label>Euro a testa<input type="number" min="0" value={a.c || ''} oninput={(e) => app.updateItem('c', e.currentTarget.value)} /></label>
						<label
							>Tipo<select value={a.k} onchange={(e) => app.updateItem('k', e.currentTarget.value)}>
								{#each Object.entries(KN) as [v, n] (v)}<option value={v}>{n}</option>{/each}
							</select></label
						>
						<label
							>Giorno<select id="e-d" value={app.di}>
								{#each t.days as _, n (n)}<option value={n}>{n + 1}</option>{/each}
							</select></label
						>
						<label class="w">Nota<input value={a.n ?? ''} maxlength="220" oninput={(e) => app.updateItem('n', e.currentTarget.value)} /></label>
						<div class="row w">
							<button type="button" class="go" onclick={() => app.doneItem(+(document.getElementById('e-d') as HTMLSelectElement).value)}>Fatto</button><button
								type="button"
								onclick={() => app.deleteItem()}>Elimina</button
							>
						</div>
					</div>
				{:else}
					<div class="lk" style="grid-column:2/-1">
						{#if a.k === 't'}
							<button type="button" onclick={() => app.go('prenota')}>Voli e hotel</button>
						{:else}
							<a href={where(a)} target="_blank" rel="noopener">{a.g ? 'Scegli sulla mappa' : 'Mappa'}</a>{#if a.src}<a href={a.src} target="_blank" rel="noopener">Sito ufficiale</a>{/if}<button type="button" onclick={() => app.swap(k)}>Cambia</button>
						{/if}
						<button type="button" onclick={() => edit(k)}>Modifica</button>
					</div>
				{/if}
			</div>
		{/each}
		<div class="row acts">
			{#if !d.fly && d.items.filter((i) => i.k !== 't').length < 4 && d.a == null && d.b == null}<button type="button" class="go" onclick={() => app.fillDay()}>Riempi la giornata</button>{/if}
			{#if t.days.some((x) => !x.ai && !x.fly)}<button type="button" class="go" onclick={() => app.enrich(t)}>Completa con luoghi reali</button>{/if}
			{#if routeUrl}<a class="btn" href={routeUrl} target="_blank" rel="noopener">Percorso del giorno</a>{/if}
			<button type="button" onclick={() => app.check()}>Verifica gli orari</button>
			{#if !d.fly}<button type="button" onclick={() => app.redoDay()}>Rigenera il giorno</button>{/if}
			<button type="button" onclick={add}>Aggiungi attività</button>
		</div>
		<div class="lk">
			<button type="button" onclick={() => app.addDay()}>Aggiungi un giorno a {c.n}</button>
			{#if t.days.length > 1}<button type="button" onclick={() => app.deleteDay()}>Elimina questo giorno</button>{/if}
			{#if t.auto}<button type="button" onclick={() => app.again()}>Proponi un altro viaggio</button>{/if}
		</div>
	</div>
</div>

<style>
	#p-giorni{display:grid;grid-template-columns:230px minmax(0,1fr);gap:28px;align-items:start}
	#rail{max-height:640px;overflow:auto}#rail p{font:20px/1.2 var(--serif);padding:14px 0 6px}#rail p:first-child{padding-top:0}
	#rail button{display:flex;gap:10px;width:100%;border:0;border-left:1px solid var(--line);background:none;font-weight:400;text-align:left;align-items:center}#rail b{font:22px/1 var(--serif);min-width:1.4em}#rail [aria-current]{background:var(--card);border-left:3px solid var(--gold)}
	#one{background:var(--card);padding:clamp(16px,3vw,34px)}
	#one h3{font-size:clamp(28px,4vw,38px);margin:4px 0 8px}
	.hero{margin:12px 0 14px}
	.it{display:grid;grid-template-columns:62px minmax(0,1fr) auto;gap:4px 14px;padding:16px 0;border-top:1px solid var(--line)}
	.it>time{font:21px/1.3 var(--serif)}.it h4{margin:0;font-size:18px;font-weight:500;line-height:1.3}.it .k{color:var(--gold);font-size:14px}.it .pr{white-space:nowrap;text-align:right}
	.acts{margin-top:18px}
	@media(max-width:760px){#p-giorni{grid-template-columns:minmax(0,1fr);gap:14px}#rail{display:flex;max-height:none;gap:4px}#rail p{display:none}#rail button{flex:none;width:auto;flex-direction:column;gap:2px;border-left:0;border-bottom:1px solid var(--line);font-size:14px;padding:8px 10px;align-items:center}#rail b{min-width:0}#rail [aria-current]{border-left:0;border-bottom:3px solid var(--gold)}.it{grid-template-columns:52px minmax(0,1fr)}.it .pr{grid-column:2;text-align:left}.it .lk{grid-column:2}}
</style>
