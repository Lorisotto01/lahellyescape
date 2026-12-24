<script lang="ts">
	// Vista di stampa per l'export PDF («Salva come PDF» del browser), nello stile del sito
	import { page } from '$app/state';
	import { KN } from '#lib/data/destinations.ts';
	import { day, eur, fmt, g$ } from '#lib/domain/util.ts';
	import { budgetRows, budgetTotal, dayTheme, dayTitle, externalTotal } from '#lib/export/text.ts';
	import { app } from '#lib/stores/app.svelte.ts';
	import { onMount } from 'svelte';

	const t = $derived(app.trips.find((x) => x.id === page.params.id));
	let printed = false;
	onMount(() => {
		document.documentElement.classList.add('l-seen', 'printing');
		return () => document.documentElement.classList.remove('printing');
	});
	$effect(() => {
		if (t && !printed) {
			printed = true;
			document.fonts.ready.then(() => setTimeout(() => print(), 300));
		}
	});
</script>

<svelte:head><title>{t?.name ?? 'Itinerario'} · LaHellyEscape</title></svelte:head>

{#if !app.ready}
	<p class="band">Preparo il documento…</p>
{:else if !t}
	<p class="band">Viaggio non trovato in questo browser. <a href="/viaggi">Torna ai tuoi viaggi</a>.</p>
{:else}
	<article class="doc">
		<p class="brand">LaHellyEscape</p>
		<h1>{t.name || 'Il mio viaggio'}</h1>
		<p class="meta">
			{fmt(day(t.date), { day: 'numeric', month: 'long' })} – {fmt(day(t.date, t.days.length - 1), { day: 'numeric', month: 'long', year: 'numeric' })} · {g$(t.days.length)} · {g$(t.ppl, 'persona', 'persone')} ·
			da {t.from}
		</p>
		<button type="button" class="noprint" onclick={() => print()}>Stampa o salva in PDF</button>
		{#each t.days as d, i (d.u)}
			<section class="day">
				<h2>Giorno {i + 1} · {dayTheme(t, i)}</h2>
				<p class="when">{dayTitle(t, i)}</p>
				{#each d.items as a, k (k)}
					<div class="it">
						<time>{a.t || '--:--'}</time>
						<div>
							<b>{a.x || 'Senza nome'}</b> <span class="k">{KN[a.k] || KN.v}{a.z ? ', ' + a.z : ''}{a.c ? ' · ' + eur(a.c) + ' a testa' : ''}</span>
							{#if a.n}<p>{a.n}</p>{/if}
							{#if a.w}<p class="w">{a.ws === 'attenzione' ? 'Attenzione: ' : a.ws === 'ok' ? 'Verificato: ' : ''}{a.w}{a.wu ? ' · ' + a.wu : ''}</p>{/if}
						</div>
					</div>
				{/each}
			</section>
		{/each}
		<section class="day">
			<h2>Budget: voli e alloggio</h2>
			<table>
				<tbody>
					{#each budgetRows(t).filter((r) => r.inBudget) as r (r.k)}<tr><td>{r.n}</td><td>{eur(r.p)}</td></tr>{/each}
					<tr class="tot"><td>Totale nel budget</td><td>{eur(budgetTotal(t))}</td></tr>
				</tbody>
			</table>
			{#if t.budget}<p class="when">Budget indicato per voli e alloggio: {eur(t.budget)}.</p>{/if}
			<h2 style="font-size:22px;margin-top:18px">A parte (stima)</h2>
			<table>
				<tbody>
					{#each budgetRows(t).filter((r) => !r.inBudget) as r (r.k)}<tr><td>{r.n}</td><td>{eur(r.p)}</td></tr>{/each}
					<tr class="tot"><td>Totale a parte</td><td>{eur(externalTotal(t))}</td></tr>
				</tbody>
			</table>
		</section>
		<section class="day">
			<h2>Valigia</h2>
			<ul>{#each t.pack as x, i (i)}<li>{x.ok ? '☑' : '☐'} {x.x}</li>{/each}</ul>
		</section>
		<p class="foot">Stime indicative: verifica prezzi, orari, documenti e sicurezza (viaggiaresicuri.it) prima di partire. Il sito non vende né prenota nulla.</p>
	</article>
{/if}

<style>
	:global(html.printing header),:global(html.printing footer),:global(html.printing #toast){display:none}
	.doc{max-width:820px;margin:0 auto;padding:40px 24px;background:var(--card);color:var(--ink)}
	.brand{color:var(--gold);font:18px var(--serif)}h1{margin:6px 0 8px;color:var(--hot)}
	.meta,.when{color:var(--soft)}.noprint{margin:16px 0}
	.day{break-inside:avoid-page;margin-top:28px;padding-top:14px;border-top:1px solid var(--gold)}.day h2{font-size:28px;color:var(--hot)}
	.it{display:grid;grid-template-columns:60px 1fr;gap:12px;padding:8px 0;border-bottom:1px solid var(--line);break-inside:avoid}
	.it time{font:18px var(--serif)}.it p{margin:2px 0 0;color:var(--soft);font-size:15px}.k{color:var(--gold);font-size:14px}.w{font-size:13px}
	table{width:100%;border-collapse:collapse}td{padding:6px 0;border-bottom:1px solid var(--line)}td:last-child{text-align:right}.tot td{font-weight:500;color:var(--hot)}
	ul{list-style:none;padding:0;columns:2}.foot{margin-top:28px;font-size:12px;color:var(--soft)}
	@media print{:global(body){background:#fff}.doc{padding:0;max-width:none}.noprint{display:none}:global(:root){color-scheme:light}}
</style>
