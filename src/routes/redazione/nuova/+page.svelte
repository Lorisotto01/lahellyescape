<script lang="ts">
	// Nuova voce di «Provati da noi»; ?tipo= sceglie il tipo di partenza
	import { page } from '$app/state';
	import ExperienceForm from '#lib/components/ExperienceForm.svelte';
	import { isKind } from '#lib/domain/experiences.ts';

	const t = page.url.searchParams.get('tipo');
	const kind = isKind(t) ? t : 'ristorante';
</script>

<svelte:head><title>Nuova voce · Redazione · LaHellyEscape</title></svelte:head>

<p class="crumb sm"><a href="/redazione">Redazione</a></p>
<h1>Nuova voce</h1>
<ExperienceForm {kind} />

<style>
	.crumb{color:var(--soft);margin-bottom:6px}
	h1{margin-bottom:24px}
</style>
