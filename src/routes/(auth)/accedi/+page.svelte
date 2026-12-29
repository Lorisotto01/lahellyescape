<script lang="ts">
	// Accesso con email e password o con Google; dopo l'accesso torna alla pagina da cui si veniva (?next=)
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { AFTER_LOGIN, authError, returnTo } from '#lib/auth.ts';
	import PasswordField from '#lib/components/PasswordField.svelte';
	import { safeNext } from '#lib/nav.ts';
	import { supabase } from '#lib/services/supabase.ts';
	import { app } from '#lib/stores/app.svelte.ts';
	import { toast } from '#lib/stores/toast.svelte.ts';

	const next = safeNext(page.url.searchParams.get('next'));
	const q = (p: string) => (next === '/viaggi' ? p : p + '?next=' + encodeURIComponent(next));
	let email = $state('');
	let password = $state('');
	let msg = $state('');
	let busy = $state(false);
	const db = supabase();

	$effect(() => {
		if (!app.user) return;
		returnTo.take(); // già collegati qui: niente ritorno in sospeso
		goto(next, { replaceState: true });
	});

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (!db || busy) return;
		msg = '';
		busy = true;
		const { error } = await db.auth.signInWithPassword({ email: email.trim(), password });
		busy = false;
		if (error) msg = authError(error, 'Accesso non riuscito: riprova.');
		else toast.show('Bentornata, bentornato!');
	}
	async function google() {
		if (!db) return;
		returnTo.set(next);
		const { error } = await db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: AFTER_LOGIN } });
		if (error) msg = 'Accesso con Google non disponibile.';
	}
</script>

<svelte:head><title>Accedi · LaHellyEscape</title></svelte:head>

<h1>Bentornata, bentornato</h1>
<p class="soft">Accedi per ritrovare i tuoi viaggi.</p>
<form onsubmit={submit}>
	<label>Email<input type="email" autocomplete="email" required bind:value={email} /></label>
	<PasswordField id="a-pw" bind:value={password} />
	<p class="sm"><a href="/password-dimenticata">Password dimenticata?</a></p>
	{#if msg}<p class="err" role="alert">{msg}</p>{/if}
	<button class="go wide" disabled={busy}>{busy ? 'Accesso…' : 'Accedi'}</button>
</form>
<p class="alt">oppure</p>
<button type="button" class="wide" onclick={google}>Continua con Google</button>
<p>Non hai un account? <a href={q('/registrati')}>Registrati gratis</a></p>
