<script lang="ts">
	import { PUBLIC_POWERED_BY_URL } from '$app/env/public';

	const CREDITS = [
		{ name: 'OpenStreetMap', what: 'luoghi, ristoranti e orari di apertura', href: 'https://www.openstreetmap.org/copyright' },
		{ name: 'Wikimedia Commons', what: 'le foto delle città', href: 'https://commons.wikimedia.org' },
		{ name: 'Banca Mondiale', what: 'il costo della vita Paese per Paese', href: 'https://data.worldbank.org' },
		{ name: 'OurAirports', what: 'gli aeroporti di tutto il mondo', href: 'https://ourairports.com' }
	];
</script>

<section id="grazie" aria-labelledby="grazie-t">
	<div class="lead">
		<p class="kick">Grazie</p>
		<h2 id="grazie-t">Questo viaggio l’ha costruito <a href={PUBLIC_POWERED_BY_URL} target="_blank" rel="noopener">sottolab</a></h2>
		<p>
			Dall’idea al decollo, ogni pagina di LaHellyEscape è stata disegnata e scritta da sottolab. Se ti è piaciuto il volo, passa a trovarci: costruiamo siti e web app con la stessa cura.
		</p>
		<a class="btn cta" href={PUBLIC_POWERED_BY_URL} target="_blank" rel="noopener">Scopri sottolab <span aria-hidden="true">→</span></a>
	</div>
	<div class="also">
		<p class="sm">E grazie a chi condivide i dati che rendono possibile ogni itinerario:</p>
		<ul>
			{#each CREDITS as c (c.name)}
				<li><a href={c.href} target="_blank" rel="noopener">{c.name}</a><span>{c.what}</span></li>
			{/each}
		</ul>
	</div>
</section>

<style>
	#grazie{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:clamp(28px,5vw,72px);align-items:end;padding-bottom:clamp(36px,5vw,64px);margin-bottom:clamp(36px,5vw,64px);border-bottom:1px solid #6b2a45}
	.kick{font-size:13px;letter-spacing:.24em;text-transform:uppercase;color:var(--sun);margin-bottom:14px}
	h2{color:#fff;margin-bottom:18px}
	h2 a{font-style:italic;color:var(--sun);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:8px}
	.lead p:not(.kick){max-width:52ch;color:#f1cbd8}
	.cta{margin-top:24px;gap:10px;border-color:var(--sun);color:var(--sun);transition:background .25s,color .25s}
	.cta:hover{background:var(--sun);color:#3d0a22}.cta span{transition:transform .25s}.cta:hover span{transform:translateX(4px)}
	.also .sm{color:#cf9fb1;margin-bottom:10px}
	ul{list-style:none;margin:0;padding:0}
	li{display:flex;justify-content:space-between;gap:16px;padding:10px 0;border-top:1px solid #6b2a45;font-size:15px}
	li a{text-decoration-color:var(--gold);text-underline-offset:4px}li span{color:#cf9fb1;text-align:right}
	@supports (animation-timeline:view()){
		#grazie>*{animation:rise linear both;animation-timeline:view();animation-range:entry 0% entry 60%}
		.also{animation-range:entry 15% entry 75%}
	}
	@keyframes rise{from{opacity:0;transform:translateY(28px)}}
	@media(max-width:820px){#grazie{grid-template-columns:1fr}}
</style>
