<script lang="ts">
	// Area utente: itinerari generati e approvati, export PDF e Word (B6)
	import { goto } from '$app/navigation';
	import { returnTo } from '#lib/auth.ts';
	import { loginHref, safeNext, tripHref } from '#lib/nav.ts';
	import { STYLE_NAMES } from '#lib/data/destinations.ts';
	import { day, eur, fmt, g$ } from '#lib/domain/util.ts';
	import { download, fileName, tripDocx } from '#lib/export/docx.ts';
	import { budgetTotal, externalTotal } from '#lib/export/text.ts';
	import { supabase, supabaseConfigured } from '#lib/services/supabase.ts';
	import { app } from '#lib/stores/app.svelte.ts';
	import { toast } from '#lib/stores/toast.svelte.ts';
	import type { Trip } from '#lib/domain/types.ts';

	// ritorno da conferma email o Google: si riapre la pagina da cui si era partiti
	$effect(() => {
		if (!app.user) return;
		const back = returnTo.take();
		if (back) goto(safeNext(back), { replaceState: true });
	});

	let filter = $state<'tutti' | 'approvato' | 'generato'>('tutti');
	const mine = $derived(app.trips.filter((t) => t.id !== app.sample && (filter === 'tutti' || (filter === 'approvato' ? t.status === 'approvato' : t.status !== 'approvato'))));

	function open(t: Trip) {
		app.select(t.id);
		goto(tripHref(t.id, 'giorni'));
	}
	function approve(t: Trip, on: boolean) {
		app.select(t.id);
		app.setStatus(on ? 'approvato' : 'generato');
	}
	async function word(t: Trip) {
		try {
			download(await tripDocx(t), fileName(t, 'docx'));
		} catch {
			toast.show('Non sono riuscito a creare il file Word');
		}
	}
	async function logout() {
		await supabase()?.auth.signOut();
		toast.show('Sei uscita/o dall’account: i viaggi restano anche in questo browser');
	}
</script>

<svelte:head><title>I miei viaggi · LaHellyEscape</title><meta name="robots" content="noindex" /></svelte:head>

<section class="band area">
	<div class="row head">
		<h1>I miei viaggi</h1>
		{#if app.user}
			<a class="btn" href="/pianifica">Nuovo viaggio</a><a class="btn" href="/profilo">Profilo</a><button type="button" onclick={logout}>Esci</button>
		{:else if supabaseConfigured()}
			<a class="btn go" href={loginHref('/viaggi')}>Accedi o registrati</a>
		{/if}
	</div>
	{#if !app.user}
		<p class="note">
			{supabaseConfigured()
				? 'Stai vedendo i viaggi salvati in questo browser. Accedi per tenerli nel tuo account e ritrovarli su ogni dispositivo.'
				: 'I viaggi sono salvati in questo browser.'}
		</p>
	{/if}
	<div class="row" role="group" aria-label="Filtra per stato">
		<button type="button" aria-pressed={filter === 'tutti'} onclick={() => (filter = 'tutti')}>Tutti</button>
		<button type="button" aria-pressed={filter === 'approvato'} onclick={() => (filter = 'approvato')}>Approvati</button>
		<button type="button" aria-pressed={filter === 'generato'} onclick={() => (filter = 'generato')}>Da approvare</button>
	</div>
	<div class="list">
		{#each mine as t (t.id)}
			<article>
				<span class="k">{t.status === 'approvato' ? '✓ Approvato' : 'Generato'} · {STYLE_NAMES[t.style] ?? ''}</span>
				<h3>{t.name || 'Senza nome'}</h3>
				<p class="soft">
					{fmt(day(t.date), { day: 'numeric', month: 'long', year: 'numeric' })} · {g$(t.days.length)} · {g$(t.ppl, 'persona', 'persone')} · da {t.from}<br />
					Voli e alloggio {eur(budgetTotal(t))}{t.budget ? ` su un budget di ${eur(t.budget)}` : ''} · a parte circa {eur(externalTotal(t))}
				</p>
				<div class="lk">
					<button type="button" onclick={() => open(t)}>Apri</button>
					{#if t.status === 'approvato'}<button type="button" onclick={() => approve(t, false)}>Riapri</button>{:else}<button type="button" onclick={() => approve(t, true)}>Approva</button>{/if}
					<a href={'/viaggi/' + encodeURIComponent(t.id) + '/stampa'} target="_blank" rel="noopener">PDF</a>
					<button type="button" onclick={() => word(t)}>Word</button>
					<button type="button" onclick={() => app.remove(t.id)}>Elimina</button>
				</div>
			</article>
		{:else}
			<p>Nessun viaggio {filter === 'approvato' ? 'approvato' : filter === 'generato' ? 'da approvare' : 'ancora'}: <a href="/pianifica">creane uno</a>.</p>
		{/each}
	</div>
</section>

<style>
	.area{display:grid;gap:22px;background:var(--blush)}
	.head{justify-content:space-between}.head h1{flex:1}
	.note{background:var(--card);padding:16px;border-left:3px solid var(--gold)}
	.list{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:0 32px}
	.list article{border-top:1px solid var(--gold);padding:16px 0 6px;display:flex;flex-direction:column;gap:6px}
	.list .k{color:var(--gold);font-size:14px}.list .lk{margin-top:auto}
</style>
