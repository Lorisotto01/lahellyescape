<script lang="ts">
	// Barra fissa in basso: le tappe scelte dalle card portano alla pianificazione
	import { dest } from '#lib/domain/dest.ts';
	import { app } from '#lib/stores/app.svelte.ts';

	const stops = $derived(app.draft.mode === 'man' ? app.draft.stops : []);
</script>

{#if stops.length}
	<aside class="bar" aria-label="Tappe scelte">
		<p><b>{stops.length === 1 ? '1 tappa' : stops.length + ' tappe'}</b> <span>{stops.map((s) => dest(s.s).n).join(' · ')}</span></p>
		<a class="btn go" href="/pianifica?passo=2">Pianifica il viaggio →</a>
	</aside>
{/if}

<style>
	.bar{position:sticky;bottom:12px;z-index:4;margin:24px auto 0;max-width:760px;display:flex;align-items:center;justify-content:space-between;gap:16px;background:var(--card);border:1px solid var(--gold);padding:10px 10px 10px 18px;box-shadow:0 10px 30px rgb(61 10 34/.18);animation:up .35s ease both}
	p{display:flex;gap:10px;align-items:baseline;overflow:hidden}span{color:var(--soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
	.go{flex:none}
	@keyframes up{from{opacity:0;transform:translateY(16px)}}
</style>
