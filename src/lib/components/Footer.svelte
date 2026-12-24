<script lang="ts">
	import { PUBLIC_POWERED_BY_URL } from '$app/env/public';
	import { landing } from '#lib/stores/landing.svelte.ts';
	import Thanks from './Thanks.svelte';
</script>

<footer class="band">
	<Thanks />
	<div class="row">
		<div>
			<b>LaHellyEscape</b><br />
			<button id="replay" type="button" onclick={() => landing.replay()}>Rivedi l’atterraggio</button>
		</div>
		<p>
			Documenti, visti, vaccini e sicurezza cambiano spesso: verifica ogni Paese su <a href="https://www.viaggiaresicuri.it">viaggiaresicuri.it</a>, il sito della Farnesina,
			prima di prenotare. Prezzi e orari sono stime: il sito non vende né prenota nulla.
		</p>
	</div>
	<div class="row legal">
		<p class="sm"><a href="/provati">Provati da noi</a> · <a href="/privacy">Privacy e cookie</a> · Luoghi e orari © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">contributori OpenStreetMap</a></p>
		<p class="sm">
			powered by <a href={PUBLIC_POWERED_BY_URL} target="_blank" rel="noopener">sottolab</a>
		</p>
	</div>
</footer>

<style>
	footer{background:#3d0a22;color:#f9e4eb;border-top:1px solid var(--gold)}footer .row{justify-content:space-between;align-items:flex-end;gap:24px}footer b{font:34px/1.1 var(--serif);font-weight:400}footer p{max-width:62ch}
	#replay{background:none;color:inherit;border-color:#d3a964;margin-top:14px}
	.legal{margin-top:32px;padding-top:16px;border-top:1px solid #6b2a45}.legal a{text-decoration-color:var(--gold);text-underline-offset:4px}
</style>
