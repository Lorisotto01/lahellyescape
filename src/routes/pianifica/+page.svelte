<script lang="ts">
	// Pianificazione del viaggio a passi, con il globo che segue le tappe
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Globe from '#lib/components/Globe.svelte';
	import TripForm from '#lib/components/TripForm.svelte';
	import { tripHref } from '#lib/nav.ts';
	import { app } from '#lib/stores/app.svelte.ts';

	// ?passo=2 arriva dalla home o dalla scheda di una città
	const start = Number(page.url.searchParams.get('passo')) || 1;
	const made = () => goto(tripHref(app.trip.id, 'giorni'));
</script>

<svelte:head>
	<title>Pianifica il viaggio · LaHellyEscape</title>
	<meta name="description" content="Budget, destinazione, date: in quattro passi LaHellyEscape costruisce il tuo itinerario ora per ora, con voli e alloggio dentro al budget." />
</svelte:head>

<section id="plan" class="band">
	<div class="intro">
		<p class="kick">Pianifica</p>
		<h1>Il tuo viaggio in quattro passi</h1>
		<p class="soft">Prima il budget, poi dove, quando e con chi. Alla fine controllo che voli e alloggio ci stiano e preparo ogni giornata.</p>
	</div>
	<Globe />
	<TripForm {start} onmade={made} />
</section>

<style>
	#plan{background:var(--field);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.8fr);gap:clamp(20px,3vw,48px);align-items:center;padding-top:clamp(28px,4vw,56px)}
	.kick{font-size:13px;letter-spacing:.24em;text-transform:uppercase;color:var(--gold);margin-bottom:12px}
	.intro p:last-child{margin-top:16px;max-width:42ch;font-size:18px}
	@media(max-width:780px){#plan{grid-template-columns:minmax(0,1fr)}#plan :global(#form){margin-inline:-16px}}
</style>
