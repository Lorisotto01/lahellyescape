<script lang="ts">
	// Registrazione: nome, email, password con indicatore di robustezza, consenso all'informativa
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { AFTER_LOGIN, authError, pendingEmail, returnTo } from '#lib/auth.ts';
	import PasswordField from '#lib/components/PasswordField.svelte';
	import { safeNext } from '#lib/nav.ts';
	import { supabase } from '#lib/services/supabase.ts';
	import { app } from '#lib/stores/app.svelte.ts';

	const next = safeNext(page.url.searchParams.get('next'));
	let name = $state('');
	let email = $state('');
	let password = $state('');
	let ok = $state(false);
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
		if (password.length < 8) return void (msg = authError({ code: 'weak_password' }, ''));
		if (!ok) return void (msg = 'Per registrarti serve accettare l’informativa sulla privacy.');
		busy = true;
		returnTo.set(next);
		const { data, error } = await db.auth.signUp({
			email: email.trim(),
			password,
			options: { emailRedirectTo: AFTER_LOGIN, data: { display_name: name.trim().slice(0, 80) } }
		});
		busy = false;
		if (error) return void (msg = authError(error, 'Registrazione non riuscita: riprova.'));
		if (!data.session) {
			pendingEmail.set(email.trim());
			goto('/conferma-email');
		}
	}
</script>

<svelte:head><title>Registrati · LaHellyEscape</title></svelte:head>

<h1>Crea il tuo account</h1>
<p class="soft">Un minuto, ed è gratis. I viaggi che hai già creato in questo browser passano nel tuo account.</p>
<form onsubmit={submit}>
	<label>Come ti chiami<input autocomplete="given-name" maxlength="80" bind:value={name} /></label>
	<label>Email<input type="email" autocomplete="email" required bind:value={email} /></label>
	<PasswordField id="r-pw" fresh bind:value={password} />
	<label class="check"><input type="checkbox" bind:checked={ok} required /><span>Ho letto l’<a href="/privacy" target="_blank" rel="noopener">informativa sulla privacy</a></span></label>
	{#if msg}<p class="err" role="alert">{msg}</p>{/if}
	<button class="go wide" disabled={busy}>{busy ? 'Creo l’account…' : 'Registrati'}</button>
</form>
<p>Hai già un account? <a href={next === '/viaggi' ? '/accedi' : '/accedi?next=' + encodeURIComponent(next)}>Accedi</a></p>

<style>
	.check{display:flex;align-items:center;gap:10px;font-weight:400;font-size:15px}.check input{width:20px;min-height:20px;flex:none;accent-color:var(--hot)}.check span{width:auto}
</style>
