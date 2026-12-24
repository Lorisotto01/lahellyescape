<script lang="ts">
	// Recupero password: Supabase manda un link che apre /nuova-password
	import { authError, redirect } from '#lib/auth.ts';
	import { supabase } from '#lib/services/supabase.ts';

	let email = $state('');
	let sent = $state(false);
	let msg = $state('');
	let busy = $state(false);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		const db = supabase();
		if (!db || busy) return;
		busy = true;
		msg = '';
		const { error } = await db.auth.resetPasswordForEmail(email.trim(), { redirectTo: redirect('/nuova-password') });
		busy = false;
		// stessa risposta che l'indirizzo esista o no: non si rivela chi è registrato
		if (error && error.code !== 'user_not_found') msg = authError(error, 'Invio non riuscito: riprova tra poco.');
		else sent = true;
	}
</script>

<svelte:head><title>Password dimenticata · LaHellyEscape</title></svelte:head>

<h1>Password dimenticata?</h1>
{#if sent}
	<p class="note" role="status">Se <b>{email}</b> è registrato, ti arriva a breve un link per scegliere una nuova password. Controlla anche lo spam.</p>
	<p><a href="/accedi">Torna all’accesso</a></p>
{:else}
	<p class="soft">Scrivi l’email dell’account: ti mandiamo un link per sceglierne una nuova.</p>
	<form onsubmit={submit}>
		<label>Email<input type="email" autocomplete="email" required bind:value={email} /></label>
		{#if msg}<p class="err" role="alert">{msg}</p>{/if}
		<button class="go wide" disabled={busy}>{busy ? 'Invio…' : 'Mandami il link'}</button>
	</form>
	<p><a href="/accedi">Me la sono ricordata</a></p>
{/if}
