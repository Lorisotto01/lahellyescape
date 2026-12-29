<script lang="ts">
	// Menu principale: ogni voce è una pagina
	import { page } from '$app/state';
	import { app } from '#lib/stores/app.svelte.ts';

	const path = $derived(page.url.pathname);
	const cur = (p: string) => (path === p || path.startsWith(p + '/') ? 'page' : undefined);
	const LINKS = [
		['/destinazioni', 'Destinazioni', ''],
		['/provati', 'Provati da noi', 'opt2'],
		['/pianifica', 'Pianifica', ''],
		['/viaggio', 'Il mio viaggio', 'opt3']
	] as const;
</script>

<header>
	<a class="logo" href="/">LaHellyEscape</a>
	<nav aria-label="Menu principale">
		{#each LINKS as [href, label, cls] (href)}<a {href} class={cls || undefined} aria-current={cur(href)}>{label}</a>{/each}
		{#if app.user}
			<a href="/viaggi" aria-current={cur('/viaggi')}>I miei viaggi</a><a href="/profilo" class="me" aria-current={cur('/profilo')} aria-label="Il mio profilo" title="Il mio profilo"
				>{(String(app.user.user_metadata?.display_name || app.user.email || '?').trim()[0] || '?').toUpperCase()}</a
			>
		{:else}
			<a href="/viaggi" aria-current={cur('/viaggi')} class="opt">I miei viaggi</a><a href="/accedi" class="login" aria-current={cur('/accedi')}>Accedi</a>
		{/if}
	</nav>
</header>

<style>
	header{position:sticky;top:0;z-index:5;background:var(--field);border-bottom:1px solid var(--gold);display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px max(16px,calc(50vw - 600px))}
	@media(max-width:1260px){header{padding-inline:max(16px,4vw)}}
	.logo{font:30px/1.2 var(--serif);text-decoration:none}
	nav{display:flex;align-items:center;gap:2px}nav a{padding:10px 12px;text-decoration:none}nav a:hover,nav a[aria-current]{text-decoration:underline;text-decoration-color:var(--gold);text-underline-offset:8px;text-decoration-thickness:1px}
	.login{border:1px solid var(--gold);margin-left:6px}.login:hover,.login[aria-current]{text-decoration:none;background:var(--hot);color:var(--onhot);border-color:var(--hot)}
	.me{width:40px;height:40px;padding:0;margin-left:6px;display:grid;place-items:center;border-radius:50%;background:var(--hot);color:var(--onhot);font:20px/1 var(--serif)}nav .me:hover,nav .me[aria-current]{text-decoration:none;outline:2px solid var(--gold);outline-offset:2px}
	@media(max-width:1060px){.opt2{display:none}}
	@media(max-width:900px){.opt{display:none}}
	@media(max-width:720px){nav a:first-child{display:none}}
	@media(max-width:560px){.opt3{display:none}.logo{font-size:24px}}
</style>
