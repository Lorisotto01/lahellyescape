<script lang="ts">
	// Registrazione e accesso (Supabase Auth): email e password, link di reset, Google facoltativo
	import { goto } from '$app/navigation';
	import { PUBLIC_SITE_URL } from '$app/env/public';
	import { supabase } from '#lib/services/supabase.ts';
	import { app } from '#lib/stores/app.svelte.ts';

	let mode = $state<'in' | 'up' | 'reset'>('in');
	let email = $state('');
	let password = $state('');
	let name = $state('');
	let msg = $state('');
	let busy = $state(false);
	const db = supabase();

	$effect(() => {
		if (app.user) goto('/viaggi');
	});

	const ERR: Record<string, string> = {
		invalid_credentials: 'Email o password non corretti.',
		email_not_confirmed: 'Conferma prima l’indirizzo email: ti abbiamo scritto un link.',
		user_already_exists: 'Esiste già un account con questa email: accedi.',
		weak_password: 'Password troppo debole: almeno 8 caratteri, meglio con numeri e simboli.',
		over_email_send_rate_limit: 'Troppe richieste: riprova tra qualche minuto.'
	};

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (!db) return;
		msg = '';
		busy = true;
		try {
			if (mode === 'in') {
				const { error } = await db.auth.signInWithPassword({ email, password });
				if (error) msg = ERR[error.code ?? ''] ?? 'Accesso non riuscito.';
			} else if (mode === 'up') {
				if (password.length < 8) {
					msg = ERR.weak_password;
					return;
				}
				const { data, error } = await db.auth.signUp({ email, password, options: { emailRedirectTo: PUBLIC_SITE_URL + '/viaggi', data: { display_name: name.trim().slice(0, 80) } } });
				if (error) msg = ERR[error.code ?? ''] ?? 'Registrazione non riuscita.';
				else if (!data.session) msg = 'Quasi fatto: apri il link che ti abbiamo mandato per email per confermare l’account.';
			} else {
				const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: PUBLIC_SITE_URL + '/viaggi' });
				msg = error ? (ERR[error.code ?? ''] ?? 'Invio non riuscito.') : 'Se l’indirizzo è registrato, ti arriva un link per scegliere una nuova password.';
			}
		} finally {
			busy = false;
		}
	}
	async function google() {
		if (!db) return;
		const { error } = await db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: PUBLIC_SITE_URL + '/viaggi' } });
		if (error) msg = 'Accesso con Google non disponibile.';
	}
</script>

<svelte:head><title>Accedi · LaHellyEscape</title></svelte:head>

<section class="band auth">
	<h1>{mode === 'up' ? 'Crea il tuo account' : mode === 'reset' ? 'Nuova password' : 'Bentornata, bentornato'}</h1>
	<p class="soft">Con un account ritrovi i tuoi itinerari ovunque, li approvi e li esporti in PDF o Word.</p>
	{#if !db}
		<p class="note">La registrazione non è ancora attiva su questo sito (Supabase non configurato): i viaggi restano salvati nel browser.</p>
	{:else}
		<form onsubmit={submit}>
			{#if mode === 'up'}<label>Come ti chiami<input autocomplete="name" maxlength="80" bind:value={name} /></label>{/if}
			<label>Email<input type="email" autocomplete="email" required bind:value={email} /></label>
			{#if mode !== 'reset'}<label
					>Password<input type="password" autocomplete={mode === 'up' ? 'new-password' : 'current-password'} required minlength="8" bind:value={password} /></label
				>{/if}
			<button class="go" disabled={busy}>{mode === 'up' ? 'Registrati' : mode === 'reset' ? 'Mandami il link' : 'Accedi'}</button>
			{#if msg}<p role="status">{msg}</p>{/if}
		</form>
		<div class="lk">
			{#if mode !== 'in'}<button type="button" onclick={() => ((mode = 'in'), (msg = ''))}>Ho già un account</button>{/if}
			{#if mode !== 'up'}<button type="button" onclick={() => ((mode = 'up'), (msg = ''))}>Crea un account</button>{/if}
			{#if mode === 'in'}<button type="button" onclick={() => ((mode = 'reset'), (msg = ''))}>Password dimenticata?</button>{/if}
			<button type="button" onclick={google}>Continua con Google</button>
		</div>
		<p class="sm soft">Registrandoti accetti l’<a href="/privacy">informativa sulla privacy</a>.</p>
	{/if}
</section>

<style>
	.auth{max-width:640px;display:grid;gap:18px;margin-inline:auto;padding-inline:16px}
	form{display:grid;gap:18px;background:var(--card);border-top:1px solid var(--gold);padding:clamp(20px,3vw,36px)}
	.note{background:var(--card);padding:16px;border-left:3px solid var(--gold)}
</style>
