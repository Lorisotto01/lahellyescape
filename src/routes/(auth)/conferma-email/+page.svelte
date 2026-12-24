<script lang="ts">
	// Dopo la registrazione: controlla la posta, con la possibilità di farsi rimandare il link
	import { onDestroy } from 'svelte';
	import { authError, pendingEmail, redirect } from '#lib/auth.ts';
	import { supabase } from '#lib/services/supabase.ts';

	const email = pendingEmail.get();
	let wait = $state(0);
	let msg = $state('');
	let timer: ReturnType<typeof setInterval> | undefined;
	onDestroy(() => clearInterval(timer));

	async function resend() {
		const db = supabase();
		if (!db || !email || wait) return;
		const { error } = await db.auth.resend({ type: 'signup', email, options: { emailRedirectTo: redirect('/viaggi') } });
		msg = error ? authError(error, 'Invio non riuscito: riprova tra poco.') : 'Fatto: ti abbiamo rimandato il link.';
		wait = 60;
		clearInterval(timer);
		timer = setInterval(() => (wait = Math.max(0, wait - 1)) || clearInterval(timer), 1000);
	}
</script>

<svelte:head><title>Controlla la posta · LaHellyEscape</title></svelte:head>

<p class="env" aria-hidden="true">✉</p>
<h1>Controlla la posta</h1>
<p>
	{#if email}Ti abbiamo scritto a <b>{email}</b>.{:else}Ti abbiamo mandato un’email.{/if}
	Apri il link per confermare l’account: poi entri direttamente nei tuoi viaggi.
</p>
<p class="soft sm">Non la trovi? Guarda nello spam o nelle promozioni; può volerci qualche minuto.</p>
{#if email}
	<button type="button" onclick={resend} disabled={wait > 0}>{wait ? `Puoi richiederla tra ${wait} s` : 'Rimandami l’email'}</button>
{/if}
{#if msg}<p role="status">{msg}</p>{/if}
<p><a href="/accedi">Torna all’accesso</a></p>

<style>
	.env{font-size:56px;line-height:1;color:var(--gold)}
</style>
