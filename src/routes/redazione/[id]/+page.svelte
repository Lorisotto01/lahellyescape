<script lang="ts">
	// Modifica di una voce esistente (anche in bozza)
	import { untrack } from 'svelte';
	import { page } from '$app/state';
	import ExperienceForm from '#lib/components/ExperienceForm.svelte';
	import type { Experience } from '#lib/domain/experiences.ts';
	import { editorGet } from '#lib/services/experiences.ts';
	import { supabase } from '#lib/services/supabase.ts';

	const db = supabase()!;
	let e = $state<Experience | null | undefined>(undefined);
	const id = $derived(page.params.id ?? '');

	$effect(() => {
		const want = id;
		if (untrack(() => e?.id) === want) return;
		e = undefined;
		if (!/^[0-9a-f-]{36}$/i.test(want)) return void (e = null);
		editorGet(db, want)
			.then((r) => (e = r))
			.catch(() => (e = null));
	});
</script>

<svelte:head><title>{e?.title || 'Modifica'} · Redazione · LaHellyEscape</title></svelte:head>

<p class="crumb sm"><a href="/redazione">Redazione</a></p>
{#if e === undefined}
	<p class="soft" role="status">Carico la voce…</p>
{:else if e === null}
	<h1>Voce non trovata</h1>
	<p class="soft">Forse è stata eliminata. <a href="/redazione">Torna all’elenco</a>.</p>
{:else}
	<h1>Modifica</h1>
	{#key e.id}<ExperienceForm initial={e} />{/key}
{/if}

<style>
	.crumb{color:var(--soft);margin-bottom:6px}
	h1{margin-bottom:24px}
</style>
