<script lang="ts">
	// Redazione: tutte le voci, anche in bozza, con modifica ed eliminazione
	import Stars from '#lib/components/Stars.svelte';
	import { KIND_LABEL, KINDS, type Experience } from '#lib/domain/experiences.ts';
	import { deleteExperience, editorList, photoUrl } from '#lib/services/experiences.ts';
	import { supabase } from '#lib/services/supabase.ts';
	import { toast } from '#lib/stores/toast.svelte.ts';

	const db = supabase()!;
	let items = $state<Experience[] | null>(null);
	let err = $state('');
	let filter = $state<'' | Experience['kind']>('');
	let asking = $state<string | null>(null);
	const shown = $derived((items ?? []).filter((e) => !filter || e.kind === filter));

	$effect(() => {
		editorList(db)
			.then((r) => (items = r))
			.catch(() => ((err = 'Non riesco a leggere le voci: controlla di aver applicato la migration e riprova.'), (items = [])));
	});

	async function remove(e: Experience) {
		if (asking !== e.id) return void (asking = e.id);
		asking = null;
		try {
			await deleteExperience(db, e);
			items = (items ?? []).filter((x) => x.id !== e.id);
			toast.show('Voce eliminata');
		} catch {
			toast.show('Non sono riuscito a eliminarla: riprova');
		}
	}
</script>

<svelte:head><title>Redazione · LaHellyEscape</title></svelte:head>

<div class="top row">
	<div>
		<p class="eyebrow sm">Area riservata</p>
		<h1>Redazione</h1>
	</div>
	<div class="row">
		<a class="btn" href="/provati">Vedi il sito</a>
		<a class="btn go" href="/redazione/nuova">+ Nuova voce</a>
	</div>
</div>

<nav class="row f" aria-label="Filtra per tipo">
	<button type="button" aria-pressed={!filter} onclick={() => (filter = '')}>Tutte</button>
	{#each KINDS as [k, , plural] (k)}<button type="button" aria-pressed={filter === k} onclick={() => (filter = k)}>{plural}</button>{/each}
</nav>

{#if err}<p class="err" role="alert">{err}</p>{/if}

{#if items === null}
	<p class="soft" role="status">Carico le voci…</p>
{:else if !shown.length}
	<div class="empty">
		<p class="soft">Ancora nessuna voce{filter ? ' di questo tipo' : ''}.</p>
		<a class="btn go" href={'/redazione/nuova' + (filter ? '?tipo=' + filter : '')}>Scrivi la prima</a>
	</div>
{:else}
	<ul class="list">
		{#each shown as e (e.id)}
			<li>
				<span class="th">{#if e.photos[0]}<img src={photoUrl(e.photos[0])} alt="" loading="lazy" />{/if}</span>
				<span class="info">
					<a href={'/redazione/' + e.id}><b>{e.title}</b></a>
					<span class="sm soft">{KIND_LABEL[e.kind]}{e.city ? ' · ' + e.city : ''} · aggiornata il {new Date(e.updated_at).toLocaleDateString('it-IT')}</span>
					<Stars value={e.rating} size={14} />
				</span>
				<span class={['st', e.status]}>{e.status === 'pubblicato' ? 'Pubblicata' : 'Bozza'}</span>
				<span class="act row">
					{#if e.status === 'pubblicato'}<a class="btn" href={'/provati/' + e.slug} target="_blank" rel="noopener">Apri</a>{/if}
					<a class="btn" href={'/redazione/' + e.id}>Modifica</a>
					<button type="button" class={{ del: asking === e.id }} onclick={() => remove(e)} onblur={() => asking === e.id && setTimeout(() => (asking = null), 200)}
						>{asking === e.id ? 'Conferma' : 'Elimina'}</button
					>
				</span>
			</li>
		{/each}
	</ul>
{/if}

<style>
	.top{justify-content:space-between;align-items:end;gap:16px;margin-bottom:20px}
	.eyebrow{color:var(--gold);letter-spacing:.12em;text-transform:uppercase;font-weight:500;margin:0 0 6px}
	.f{gap:6px;margin-bottom:20px}.f button[aria-pressed='true']{border-color:var(--gold);background:var(--blush)}
	.err{color:var(--hot);font-weight:500}
	.empty{text-align:center;padding:48px 0;display:grid;justify-items:center;gap:14px}
	.list{list-style:none;margin:0;padding:0}
	.list li{display:grid;grid-template-columns:72px minmax(0,1fr) auto auto;gap:16px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}
	.th{width:72px;height:54px;background:var(--blush);overflow:hidden}.th img{width:100%;height:100%;object-fit:cover;display:block}
	.info{display:grid;gap:3px}.info a{text-decoration:none}.info a:hover b{text-decoration:underline;text-decoration-color:var(--gold)}
	.info b{font-weight:500;font-size:17px}
	.st{font-size:12px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;padding:4px 8px;border:1px solid var(--line)}
	.st.pubblicato{border-color:var(--gold);color:var(--gold)}
	.act{gap:6px}.del{background:var(--hot);color:var(--onhot);border-color:var(--hot)}
	@media(max-width:760px){.list li{grid-template-columns:56px minmax(0,1fr)}.th{width:56px;height:44px}.st,.act{grid-column:2}}
</style>
