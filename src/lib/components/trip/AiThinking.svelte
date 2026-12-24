<script lang="ts">
	// Attesa della rifinitura AI: un aereo di carta che disegna la rotta, frasi che cambiano e avanzamento per giorni.
	import { onMount } from 'svelte';

	let { city, done, tot }: { city: string; done: number; tot: number } = $props();

	const FRASI = ['Studio i luoghi della giornata', 'Cerco il momento migliore per ogni tappa', 'Penso a come muoversi tra un posto e l’altro', 'Scrivo i consigli pratici', 'Scelgo un titolo per ogni giorno'];
	let k = $state(0);

	onMount(() => {
		const t = setInterval(() => (k = (k + 1) % FRASI.length), 3200);
		return () => clearInterval(t);
	});
</script>

<div class="think" role="status" aria-live="polite">
	<svg viewBox="0 0 220 64" aria-hidden="true">
		<path class="route" d="M8 52 C 50 52, 60 12, 108 12 S 170 52, 212 30" />
		<path class="trail" pathLength="1" d="M8 52 C 50 52, 60 12, 108 12 S 170 52, 212 30" />
		<circle class="pin" cx="8" cy="52" r="3" />
		<circle class="pin b" cx="212" cy="30" r="3" />
		<g class="plane"><path d="M-7 -5 L8 0 L-7 5 L-3 0 Z" /></g>
	</svg>
	<div class="txt">
		<p class="lead">L’AI sta ragionando su <b>{city}</b><span class="dots"><i>.</i><i>.</i><i>.</i></span></p>
		{#key k}<p class="sm soft frase">{FRASI[k]}</p>{/key}
		<span class="bar" style:--w={Math.max(6, (done / Math.max(1, tot)) * 100) + '%'}></span>
		<p class="sm soft">Giorni rifiniti: {done} di {tot}. Il programma è già consultabile, i consigli arrivano da soli.</p>
	</div>
</div>

<style>
	.think{display:flex;align-items:center;gap:18px;flex-wrap:wrap;border-block:1px solid var(--gold);padding:14px 0;margin-bottom:14px}
	svg{flex:0 0 180px;width:180px;height:52px;overflow:visible}
	.route{fill:none;stroke:var(--line);stroke-width:1.5;stroke-dasharray:3 5}
	.trail{fill:none;stroke:var(--gold);stroke-width:1.5;stroke-dasharray:1;stroke-dashoffset:1;animation:draw 3.2s ease-in-out infinite}
	.pin{fill:var(--gold)}.pin.b{animation:pulse 1.6s ease-in-out infinite}
	.plane{fill:var(--ink);offset-path:path('M8 52 C 50 52, 60 12, 108 12 S 170 52, 212 30');offset-rotate:auto;animation:fly 3.2s ease-in-out infinite}
	.txt{flex:1 1 260px;display:flex;flex-direction:column;gap:4px}
	.lead{margin:0}.frase{margin:0;animation:fade .5s ease both}
	.dots i{font-style:normal;animation:blink 1.4s infinite both}.dots i:nth-child(2){animation-delay:.2s}.dots i:nth-child(3){animation-delay:.4s}
	.bar{display:block;height:3px;background:var(--line);margin:6px 0 2px;position:relative;overflow:hidden}
	.bar::after{content:"";position:absolute;inset:0 auto 0 0;width:var(--w);background:var(--gold);transition:width .5s}
	.bar::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,transparent,#fff8,transparent);transform:translateX(-100%);animation:shine 1.8s infinite}
	p.sm{margin:0}
	@keyframes draw{0%{stroke-dashoffset:1}70%,100%{stroke-dashoffset:0}}
	@keyframes fly{0%{offset-distance:0%;opacity:0}8%{opacity:1}70%{offset-distance:100%;opacity:1}85%,100%{offset-distance:100%;opacity:0}}
	@keyframes pulse{50%{r:5;opacity:.6}}
	@keyframes blink{0%,80%,100%{opacity:.2}40%{opacity:1}}
	@keyframes fade{from{opacity:0;transform:translateY(4px)}}
	@keyframes shine{to{transform:translateX(100%)}}
	@media (prefers-reduced-motion:reduce){.trail,.plane,.pin.b,.dots i,.frase,.bar::before{animation:none}.trail{stroke-dashoffset:0}.plane{offset-distance:100%}}
</style>
