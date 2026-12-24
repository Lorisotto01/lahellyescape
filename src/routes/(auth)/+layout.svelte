<script lang="ts">
	// Cornice comune delle pagine di accesso: a sinistra perché conviene un account, a destra il modulo
	import type { Snippet } from 'svelte';
	import { supabaseConfigured } from '#lib/services/supabase.ts';

	let { children }: { children: Snippet } = $props();
</script>

<svelte:head><meta name="robots" content="noindex" /></svelte:head>

<section class="shell">
	<aside>
		<p class="brand">LaHellyEscape</p>
		<p class="lead">I tuoi viaggi, ovunque tu sia.</p>
		<ul>
			<li>Ritrovi gli itinerari su telefono e computer</li>
			<li>Approvi il programma e lo esporti in PDF o Word</li>
			<li>Sblocchi i consigli dell’assistente sui luoghi</li>
		</ul>
		<p class="sm">Gratis, senza pubblicità. Puoi eliminare l’account quando vuoi.</p>
	</aside>
	<div class="main">
		{#if supabaseConfigured()}
			{@render children()}
		{:else}
			<h1>Account non ancora attivo</h1>
			<p class="note">La registrazione non è ancora attiva su questo sito: i viaggi restano salvati nel browser.</p>
			<a class="btn" href="/viaggi">I miei viaggi</a>
		{/if}
	</div>
</section>

<style>
	.shell{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);min-height:calc(100svh - 62px)}
	aside{background:linear-gradient(160deg,#6d1238,#3d0a22 70%);color:#f9e4eb;padding:clamp(32px,6vw,88px) clamp(24px,5vw,72px);display:flex;flex-direction:column;justify-content:center;gap:22px;position:relative;overflow:hidden}
	aside::after{content:"";position:absolute;width:420px;height:420px;border-radius:50%;border:1px solid rgb(211 169 100/.35);right:-160px;bottom:-160px}
	.brand{font:20px/1 var(--serif);color:var(--sun);letter-spacing:.04em}
	.lead{font:clamp(34px,4.4vw,54px)/1.08 var(--serif)}
	ul{list-style:none;margin:0;padding:0;display:grid;gap:12px}
	li{padding-left:28px;position:relative}li::before{content:"✓";position:absolute;left:0;color:var(--sun)}
	aside .sm{color:#cf9fb1}
	.main{padding:clamp(32px,6vw,88px) clamp(16px,5vw,72px);display:grid;align-content:center;gap:18px;max-width:620px;width:100%}
	.main :global(h1){font-size:clamp(36px,4.6vw,52px)}
	.main :global(form){display:grid;gap:18px}
	.main :global(.note){background:var(--card);padding:14px 16px;border-left:3px solid var(--gold)}
	.main :global(.err){background:var(--card);padding:12px 16px;border-left:3px solid var(--hot);color:var(--hot);font-weight:500}
	.main :global(.alt){display:flex;align-items:center;gap:12px;color:var(--soft);font-size:14px}.main :global(.alt)::before,.main :global(.alt)::after{content:"";flex:1;border-top:1px solid var(--line)}
	.main :global(.wide){width:100%;justify-content:center}
	@media(max-width:860px){.shell{grid-template-columns:minmax(0,1fr)}aside{padding-block:28px;gap:12px}aside ul,aside .sm{display:none}.lead{font-size:30px}}
</style>
