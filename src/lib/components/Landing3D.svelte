<script lang="ts">
	// Apertura 3D: una volta per sessione, «Salta» o Esc, replay dal footer.
	// Three.js viene caricato solo quando l'apertura parte (chunk separato).
	import { onMount } from 'svelte';
	import { landing } from '#lib/stores/landing.svelte.ts';

	/** Scenografia dell'atterraggio: 'miami' (spiaggia e Art Déco) o 'sanfrancisco' (Golden Gate) */
	let { theme = 'miami' }: { theme?: 'miami' | 'sanfrancisco' } = $props();
	// sfondo mostrato mentre la scena 3D carica, con i colori del cielo del tema
	const BACKDROP: Record<string, string> = {
		miami: 'linear-gradient(#3f86c6,#f58fb0 45%,#ffd9b8 61%,#4f9d69 61.2%)',
		sanfrancisco: 'linear-gradient(#5a78b4,#f2a08c 45%,#ffe0ae 61%,#6f8f55 61.2%)'
	};

	const LOAD_TIMEOUT = 4000; // ms: oltre, si entra direttamente nel sito

	let el: HTMLDivElement;
	let canvas: HTMLCanvasElement;

	type Scene = { render: (t: number) => void; dispose: () => void };
	let scene: Scene | null = null;
	let loading: Promise<Scene> | null = null;
	let raf = 0,
		startedAt = 0,
		loadTimer: ReturnType<typeof setTimeout> | undefined,
		duration = 6.4;

	const root = () => document.documentElement;
	const isOpen = () => el && el.style.display !== 'none';
	const skip = () => el?.classList.add('l-end');

	function release() {
		scene?.dispose();
		scene = null;
		loading = null;
	}

	function close() {
		cancelAnimationFrame(raf);
		clearTimeout(loadTimer);
		if (el) el.style.display = 'none';
		root().style.overflow = '';
		release(); // libera il contesto WebGL: al replay la scena viene ricreata
	}

	function play() {
		cancelAnimationFrame(raf);
		clearTimeout(loadTimer);
		root().classList.remove('l-seen');
		el.classList.remove('l-end', 'l-ready');
		el.style.display = 'none';
		void el.offsetWidth; // riavvia le animazioni CSS
		el.style.display = '';
		root().style.overflow = 'hidden';
		loadTimer = setTimeout(skip, LOAD_TIMEOUT);

		// canvas nuovo a ogni avvio: quello precedente ha il contesto WebGL rilasciato (forceContextLoss)
		if (!loading && canvas.dataset.used) {
			const fresh = canvas.cloneNode(false) as HTMLCanvasElement;
			delete fresh.dataset.used;
			canvas.replaceWith(fresh);
			canvas = fresh;
		}
		canvas.dataset.used = '1';
		const lowPower = matchMedia('(max-width: 700px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
		// il font va caricato prima di disegnare la scritta sulla fusoliera
		loading ||= Promise.all([import('three'), import('#lib/landing/scene.js'), document.fonts.load('500 150px "Bodoni Moda"').catch(() => {})]).then(([THREE, mod]) => {
			duration = mod.DURATION;
			return mod.createScene(THREE, canvas, { lowPower, theme }) as Scene;
		});
		loading
			.then((s) => {
				if (!isOpen() || el.classList.contains('l-end')) return;
				clearTimeout(loadTimer);
				scene = s;
				el.classList.add('l-ready');
				startedAt = performance.now();
				const frame = (now: number) => {
					const t = Math.max(0, (now - startedAt) / 1000);
					scene?.render(t);
					if (t >= duration) skip();
					if (isOpen() && scene) raf = requestAnimationFrame(frame);
				};
				raf = requestAnimationFrame(frame);
			})
			.catch((err) => {
				// WebGL assente o caricamento fallito: si entra direttamente nel sito
				console.warn('Apertura 3D non disponibile:', err);
				skip();
			});
	}

	onMount(() => {
		const onEnd = (e: AnimationEvent) => {
			if (e.animationName === 'l-out' || e.animationName.endsWith('-l-out')) close();
		};
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape' && isOpen()) skip();
		};
		// in una scheda nascosta l'animazione non ha senso: si chiude
		const onVis = () => {
			if (document.hidden && isOpen()) skip();
		};
		el.addEventListener('animationend', onEnd);
		addEventListener('keydown', onKey);
		document.addEventListener('visibilitychange', onVis);

		// l'atterraggio parte solo in home: chi arriva su un'altra pagina entra subito nel contenuto
		let seen = location.hash.length > 1 || location.pathname !== '/';
		try {
			seen = seen || !!sessionStorage.getItem('lahelly-volo');
			if (!seen) sessionStorage.setItem('lahelly-volo', '1');
		} catch {
			/* storage non disponibile */
		}
		if (seen || matchMedia('(prefers-reduced-motion: reduce)').matches) close();
		else play();

		return () => {
			el.removeEventListener('animationend', onEnd);
			removeEventListener('keydown', onKey);
			document.removeEventListener('visibilitychange', onVis);
			cancelAnimationFrame(raf);
			clearTimeout(loadTimer);
			root().style.overflow = '';
			release();
		};
	});

	// replay richiesto dal footer
	let lastReplay = 0;
	$effect(() => {
		const n = landing.replays;
		if (n > lastReplay) {
			lastReplay = n;
			scrollTo({ top: 0, behavior: 'instant' });
			play();
		}
	});
</script>

<div id="landing" bind:this={el} role="img" aria-label="Un aereo LaHellyEscape atterra sul lungomare al tramonto" data-scene={theme} style:background={BACKDROP[theme]}>
	<canvas bind:this={canvas} aria-hidden="true"></canvas>
	<div class="l-br" aria-hidden="true">LaHellyEscape</div>
	<button id="l-skip" type="button" onclick={skip}>Salta</button>
</div>

<style>
	/* Apertura 3D: la chiusura di sicurezza è solo CSS (da legacy/index-3d.html) */
	#landing{position:fixed;inset:0;z-index:50;overflow:hidden;background:linear-gradient(#8c4573,#e6a3b6 45%,#fbdccd 62%,#8a3a5c 62.2%);color:#3d0a22;animation:l-out .85s cubic-bezier(.7,0,.2,1) 12s forwards}
	:global(.l-seen) #landing{display:none}
	#landing canvas{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .4s}
	#landing:global(.l-ready) canvas{opacity:1}
	.l-br{position:absolute;left:0;right:0;top:12vh;text-align:center;font:clamp(40px,9vw,112px)/1.05 var(--serif);letter-spacing:-.01em;color:#fff4f6;text-shadow:0 2px 24px #3d0a2266;opacity:0;pointer-events:none}
	.l-br::after{content:"";display:block;width:clamp(90px,16vw,200px);height:2px;background:#d3a964;margin:clamp(12px,2vh,22px) auto 0}
	#landing:global(.l-ready) .l-br{animation:l-br 1.1s cubic-bezier(.2,.7,.2,1) 3.6s forwards}
	#l-skip{position:absolute;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));background:#fff4f6;color:#3d0a22;border-color:#d3a964}
	@media(max-width:600px){.l-br{top:16vh;font-size:13vw}}
	@keyframes l-br{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
	@keyframes -global-l-out{to{transform:translateY(-101%);visibility:hidden}}
	#landing:global(.l-end){animation:l-out .6s ease-in forwards}
	@media(prefers-reduced-motion:reduce){#landing{display:none}}
</style>
