<script lang="ts">
	import { app } from '#lib/stores/app.svelte.ts';
	import { page } from '$app/state';

	const home = $derived(page.url.pathname === '/');
	const go = (e: MouseEvent, tab: 'prenota' | 'budget') => {
		if (!home) return;
		e.preventDefault();
		app.tab = tab;
		document.getElementById('viaggio')?.scrollIntoView();
	};
</script>

<header>
	<a href="/#top">LaHellyEscape</a>
	<nav aria-label="Sezioni">
		<a href="/#destinazioni">Destinazioni</a><a href="/#viaggio">Il mio viaggio</a><a href="/#prenota" onclick={(e) => go(e, 'prenota')}>Voli e hotel</a><a
			href="/#budget"
			onclick={(e) => go(e, 'budget')}>Budget</a
		><a href="/viaggi" aria-current={page.url.pathname.startsWith('/viaggi') ? 'page' : undefined}>{app.user ? 'I miei viaggi' : 'Accedi'}</a>
	</nav>
</header>

<style>
	header{position:sticky;top:0;z-index:5;background:var(--field);border-bottom:1px solid var(--gold);display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px max(16px,calc(50vw - 600px))}
	@media(max-width:1260px){header{padding-inline:max(16px,4vw)}}
	header>a{font:30px/1.2 var(--serif);text-decoration:none}
	nav{display:flex;gap:2px}nav a{padding:10px 12px;text-decoration:none}nav a:hover,nav a[aria-current]{text-decoration:underline;text-decoration-color:var(--gold);text-underline-offset:8px;text-decoration-thickness:1px}
	@media(max-width:820px){nav a:nth-child(n+3):not(:last-child){display:none}}@media(max-width:520px){nav a:first-child{display:none}header>a{font-size:25px}}
</style>
