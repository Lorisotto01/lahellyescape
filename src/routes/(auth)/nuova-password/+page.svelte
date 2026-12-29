<script lang="ts">
	// Arrivo dal link di recupero: Supabase apre la sessione dall'indirizzo, qui si sceglie la nuova password
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { authError } from '#lib/auth.ts';
	import PasswordField from '#lib/components/PasswordField.svelte';
	import { supabase } from '#lib/services/supabase.ts';
	import { toast } from '#lib/stores/toast.svelte.ts';

	let ready = $state<'wait' | 'ok' | 'gone'>('wait');
	let password = $state('');
	let again = $state('');
	let msg = $state('');
	let busy = $state(false);
	const db = supabase();

	onMount(() => {
		if (!db) return;
		const { data } = db.auth.onAuthStateChange((e, s) => {
			if (s && (e === 'PASSWORD_RECOVERY' || e === 'SIGNED_IN' || e === 'INITIAL_SESSION')) ready = 'ok';
		});
		// se dopo qualche secondo non c'è una sessione, il link è scaduto o già usato
		const t = setTimeout(async () => {
			const { data: s } = await db.auth.getSession();
			ready = s.session ? 'ok' : 'gone';
		}, 2500);
		return () => {
			clearTimeout(t);
			data.subscription.unsubscribe();
		};
	});

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (!db || busy) return;
		msg = '';
		if (password.length < 8) return void (msg = authError({ code: 'weak_password' }, ''));
		if (password !== again) return void (msg = 'Le due password non coincidono.');
		busy = true;
		const { error } = await db.auth.updateUser({ password });
		busy = false;
		if (error) return void (msg = authError(error, 'Non sono riuscito a cambiare la password: riprova.'));
		toast.show('Password aggiornata');
		goto('/viaggi', { replaceState: true });
	}
</script>

<svelte:head><title>Nuova password · LaHellyEscape</title></svelte:head>

<h1>Scegli una nuova password</h1>
{#if ready === 'wait'}
	<p class="soft" role="status">Controllo il link…</p>
{:else if ready === 'gone'}
	<p class="err" role="alert">Il link è scaduto o è già stato usato.</p>
	<a class="btn go" href="/password-dimenticata">Richiedine uno nuovo</a>
{:else}
	<form onsubmit={submit}>
		<PasswordField id="n-pw" label="Nuova password" fresh bind:value={password} />
		<PasswordField id="n-pw2" label="Ripeti la password" isNew bind:value={again} />
		{#if msg}<p class="err" role="alert">{msg}</p>{/if}
		<button class="go wide" disabled={busy}>{busy ? 'Salvo…' : 'Salva la nuova password'}</button>
	</form>
{/if}
