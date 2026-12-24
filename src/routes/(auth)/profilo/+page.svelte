<script lang="ts">
	// Profilo: nome, cambio password, uscita ed eliminazione dell'account
	import { goto } from '$app/navigation';
	import { authError } from '#lib/auth.ts';
	import PasswordField from '#lib/components/PasswordField.svelte';
	import { loginHref } from '#lib/nav.ts';
	import { accessToken, supabase } from '#lib/services/supabase.ts';
	import { app } from '#lib/stores/app.svelte.ts';
	import { toast } from '#lib/stores/toast.svelte.ts';

	const db = supabase();
	let name = $state('');
	let loaded = $state(false);
	let password = $state('');
	let confirm = $state('');
	let msg = $state({ name: '', pw: '', del: '' });
	let busy = $state('');
	let leaving = false;

	$effect(() => {
		if (!app.authReady || leaving) return;
		if (!app.user) {
			goto(loginHref('/profilo'), { replaceState: true });
			return;
		}
		if (!loaded && db) {
			loaded = true;
			name = String(app.user.user_metadata?.display_name ?? '');
			db.from('profiles')
				.select('display_name')
				.eq('id', app.user.id)
				.maybeSingle()
				.then(({ data }) => {
					if (data?.display_name) name = data.display_name;
				});
		}
	});

	async function saveName(e: SubmitEvent) {
		e.preventDefault();
		if (!db || !app.user || busy) return;
		busy = 'name';
		const v = name.trim().slice(0, 80);
		const [a, b] = await Promise.all([db.from('profiles').update({ display_name: v }).eq('id', app.user.id), db.auth.updateUser({ data: { display_name: v } })]);
		busy = '';
		msg.name = a.error || b.error ? 'Non sono riuscito a salvare: riprova.' : '';
		if (!msg.name) toast.show('Nome aggiornato');
	}
	async function savePw(e: SubmitEvent) {
		e.preventDefault();
		if (!db || busy) return;
		if (password.length < 8) return void (msg.pw = authError({ code: 'weak_password' }, ''));
		busy = 'pw';
		const { error } = await db.auth.updateUser({ password });
		busy = '';
		msg.pw = authError(error, 'Non sono riuscito a cambiare la password: riprova.');
		if (!error) {
			password = '';
			toast.show('Password aggiornata');
		}
	}
	async function logout() {
		leaving = true;
		await db?.auth.signOut();
		toast.show('Sei uscita/o dall’account: i viaggi restano anche in questo browser');
		goto('/');
	}
	async function remove(e: SubmitEvent) {
		e.preventDefault();
		if (confirm.trim().toUpperCase() !== 'ELIMINA' || busy) return;
		busy = 'del';
		msg.del = '';
		try {
			const r = await fetch('/api/account', { method: 'DELETE', headers: { authorization: 'Bearer ' + ((await accessToken()) ?? '') } });
			if (!r.ok) throw new Error(String(r.status));
			app.forget();
			leaving = true;
			await db?.auth.signOut({ scope: 'local' });
			toast.show('Account eliminato. Ci mancherai!');
			goto('/');
		} catch (err) {
			msg.del = String(err).includes('503') ? 'L’eliminazione automatica non è ancora attiva: scrivici e la facciamo noi.' : 'Non sono riuscito a eliminare l’account: riprova.';
		} finally {
			busy = '';
		}
	}
</script>

<svelte:head><title>Il mio profilo · LaHellyEscape</title></svelte:head>

{#if app.user}
	<h1>Il mio profilo</h1>
	<p class="soft">{app.user.email}</p>

	<form onsubmit={saveName} class="card">
		<h2>I tuoi dati</h2>
		<label>Come ti chiami<input autocomplete="given-name" maxlength="80" bind:value={name} /></label>
		{#if msg.name}<p class="err" role="alert">{msg.name}</p>{/if}
		<button class="go" disabled={busy === 'name'}>Salva</button>
	</form>

	<form onsubmit={savePw} class="card">
		<h2>Cambia password</h2>
		<PasswordField id="p-pw" label="Nuova password" fresh bind:value={password} />
		{#if msg.pw}<p class="err" role="alert">{msg.pw}</p>{/if}
		<button class="go" disabled={busy === 'pw'}>Aggiorna la password</button>
	</form>

	<div class="row card">
		<a class="btn" href="/viaggi">I miei viaggi</a>
		<button type="button" onclick={logout}>Esci</button>
	</div>

	<details class="card danger">
		<summary>Elimina l’account</summary>
		<form onsubmit={remove}>
			<p>Cancelliamo account, profilo e tutti i viaggi salvati, anche quelli in questo browser. <b>Non si può annullare.</b></p>
			<label>Scrivi ELIMINA per confermare<input autocomplete="off" bind:value={confirm} /></label>
			{#if msg.del}<p class="err" role="alert">{msg.del}</p>{/if}
			<button class="del" disabled={confirm.trim().toUpperCase() !== 'ELIMINA' || busy === 'del'}>{busy === 'del' ? 'Elimino…' : 'Elimina definitivamente'}</button>
		</form>
	</details>
{:else}
	<p class="soft" role="status">Controllo l’accesso…</p>
{/if}

<style>
	.card{border-top:1px solid var(--gold);padding-top:18px}
	h2{font-size:26px}
	form.card,.danger form{display:grid;gap:14px;justify-items:start}form.card label,.danger label{width:100%}
	summary{cursor:pointer;font-weight:500;color:var(--hot);min-height:44px;display:flex;align-items:center}
	.del{background:var(--hot);color:var(--onhot);border-color:var(--hot)}
</style>
