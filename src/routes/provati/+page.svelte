<script lang="ts">
	// «Provati da noi»: road trip, ristoranti e posti che la redazione ha visto di persona
	import ExperienceCard from '#lib/components/ExperienceCard.svelte';
	import { isEditor, KINDS } from '#lib/domain/experiences.ts';
	import { app } from '#lib/stores/app.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Provati da noi · LaHellyEscape</title>
	<meta name="description" content="Road trip, ristoranti e posti che abbiamo provato di persona, con il nostro voto e i consigli per andarci." />
</svelte:head>

<section class="band head">
	<p class="eyebrow sm">Diario di viaggio</p>
	<h1>Provati da noi</h1>
	<p class="soft lead">Road trip, ristoranti e posti che abbiamo visto con i nostri occhi. Voti personali, niente sponsor.</p>
	<nav class="row" aria-label="Filtra per tipo">
		<a href="/provati" aria-current={!data.kind ? 'page' : undefined} data-sveltekit-noscroll>Tutti</a>
		{#each KINDS as [k, , plural] (k)}<a href={'/provati?tipo=' + k} aria-current={data.kind === k ? 'page' : undefined} data-sveltekit-noscroll>{plural}</a>{/each}
		{#if isEditor(app.user)}<a class="btn ed" href="/redazione">Redazione →</a>{/if}
	</nav>
</section>

<section class="band list">
	{#if data.items.length}
		<div class="grid">
			{#each data.items as e (e.id)}<ExperienceCard {e} />{/each}
		</div>
	{:else}
		<p class="soft empty">Qui arriveranno presto i primi racconti. Intanto <a href="/destinazioni">scopri le destinazioni</a>.</p>
	{/if}
</section>

<style>
	.head{background:var(--field);padding-bottom:32px}
	.eyebrow{color:var(--gold);letter-spacing:.12em;text-transform:uppercase;font-weight:500;margin:0 0 8px}
	.lead{max-width:56ch;margin:12px 0 28px}
	nav{gap:6px;flex-wrap:wrap}
	nav a{padding:8px 14px;border:1px solid var(--line);text-decoration:none;font-weight:500}
	nav a[aria-current]{border-color:var(--gold);background:var(--blush)}
	nav .ed{margin-left:auto;border-color:var(--gold)}
	.list{padding-top:40px}
	.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:clamp(24px,3vw,40px)}
	.empty{text-align:center;padding:48px 0}
</style>
