<script lang="ts">
	// Mappamondo interattivo (porting di draw/plane/tick/aim di legacy/app.js)
	import { onMount } from 'svelte';
	import { geoCentroid, geoDistance, geoGraticule, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo';
	import type { MultiPolygon } from 'geojson';
	import { D } from '#lib/data/destinations.ts';
	import { dest, legs, pt, sumKm } from '#lib/domain/dest.ts';
	import type { LonLat } from '#lib/domain/types.ts';
	import { app } from '#lib/stores/app.svelte.ts';

	const proj = geoOrthographic().translate([300, 300]).scale(262).clipAngle(90);
	const path = geoPath(proj);
	const grat = geoGraticule().step([20, 20])();

	let land = $state.raw<MultiPolygon | null>(null);
	let R = $state<[number, number, number]>([-100, -15, 0]);
	let prog = $state(0);
	let svg: SVGSVGElement;
	let spin = 0;
	const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion:reduce)').matches;

	const P = $derived(legs(app.draft.fp, app.draft.stops.map((s) => s.s)));
	const seen = (p: LonLat, r: number[]) => geoDistance(p, [-r[0], -r[1]]) < 1.5;
	const route = $derived(
		app.draft.stops.length
			? app.draft.stops.map((s) => dest(s.s).n).join(', ') + ': circa ' + (Math.round(sumKm(P) / 100) * 100).toLocaleString('it-IT') + ' km'
			: 'Il tuo giro parte da ' + app.draft.from
	);

	// tutti i calcoli dipendono da R: il proiettore viene ruotato prima di ogni uso
	const view = $derived.by(() => {
		proj.rotate(R);
		const on = app.draft.stops.map((s) => s.s);
		const list = [...D, ...app.draft.stops.map((s) => dest(s.s)).filter((d) => !D.includes(d) && d.lat != null)].sort((a, b) => +on.includes(a.id) - +on.includes(b.id));
		const boxes: [number, number][] = [];
		const pins = list.flatMap((d) => {
			const c: LonLat = [d.lon!, d.lat!];
			if (!seen(c, R)) return [];
			const [x, y] = proj(c)!;
			const s = on.includes(d.id);
			let ly: number | null = null;
			if (s) {
				ly = y - 14;
				while (boxes.some((b) => Math.abs(b[0] - x) < 110 && Math.abs(b[1] - ly!) < 21)) ly += ly > y ? 21 : 40;
				boxes.push([x, ly]);
			}
			const f = app.draft.budget ? app.feasible(d.id) : null;
			return [{ id: d.id, n: d.n, x, y, s, ly, off: !!f && !f.ok, need: f?.need ?? 0 }];
		});
		return {
			grat: path(grat) || '',
			land: land ? path(land) || '' : '',
			arc: (P.length > 1 && path({ type: 'LineString', coordinates: P })) || '',
			pins
		};
	});

	const plane = $derived.by(() => {
		proj.rotate(R);
		if (P.length < 2) return null;
		const n = P.length - 1,
			k = Math.min(n - 1, Math.floor(prog)),
			f = geoInterpolate(P[k], P[k + 1]),
			u = prog - k,
			a = f(u);
		if (!seen(a, R)) return null;
		const [x, y] = proj(a)!,
			[x2, y2] = proj(f(Math.min(1, u + 0.01)))!,
			[x0, y0] = proj(f(Math.max(0, u - 0.01)))!;
		return `translate(${x} ${y}) rotate(${Math.atan2(y2 - y0, x2 - x0) * 57.3})`;
	});

	function aim(c: LonLat) {
		const to: [number, number, number] = [-c[0], Math.max(-50, Math.min(50, -c[1] * 0.7)), 0];
		cancelAnimationFrame(spin);
		if (still) {
			R = to;
			return;
		}
		const from = [...R],
			dl = ((((to[0] - from[0] + 540) % 360) + 360) % 360) - 180;
		let t0: number | undefined;
		const f = (t: number) => {
			t0 ??= t;
			const u = Math.min(1, (t - t0) / 900),
				e = 1 - (1 - u) ** 3;
			R = [from[0] + dl * e, from[1] + (to[1] - from[1]) * e, 0];
			if (u < 1) spin = requestAnimationFrame(f);
		};
		spin = requestAnimationFrame(f);
	}

	// ruota verso le tappe quando cambiano (come rForm(move=true))
	let lastKey = '';
	$effect(() => {
		const key = app.draft.stops.map((s) => s.s).join('|') + '@' + app.draft.fp.join(',');
		if (key === lastKey) return;
		lastKey = key;
		prog = 0;
		const q = app.draft.stops.map((s) => pt(s.s)).filter((x): x is LonLat => !!x);
		aim(q.length ? (geoCentroid({ type: 'MultiPoint', coordinates: q }) as LonLat) : app.draft.fp);
	});

	onMount(() => {
		import('#lib/data/land.ts').then((m) => (land = m.LAND));
		let raf = 0,
			last = 0;
		const tick = (t: number) => {
			const dt = Math.min(50, t - last);
			last = t;
			const p = P;
			if (p.length > 1) {
				const k = Math.min(p.length - 2, Math.floor(prog));
				let nx = prog + ((dt / 1000) * 0.09) / Math.max(0.12, geoDistance(p[k], p[k + 1]));
				if (nx >= p.length - 1) nx = 0;
				prog = nx;
			}
			raf = requestAnimationFrame(tick);
		};
		if (!still) raf = requestAnimationFrame(tick);

		// trascinamento
		let s: number[] | null = null,
			moved = false;
		const down = (e: PointerEvent) => {
			s = [e.clientX, e.clientY, ...R];
			moved = false;
		};
		const move = (e: PointerEvent) => {
			if (!s) return;
			const dx = e.clientX - s[0],
				dy = e.clientY - s[1];
			if (Math.hypot(dx, dy) < 5 && !moved) return;
			moved = true;
			cancelAnimationFrame(spin);
			const k = (0.32 * 600) / svg.clientWidth;
			R = [s[2] + dx * k, Math.max(-70, Math.min(70, s[3] - dy * k)), 0];
		};
		const up = () => (s = null);
		const click = (e: MouseEvent) => {
			const p = (e.target as Element).closest<SVGGElement>('[data-pin]');
			if (p && !moved) app.toggle(p.dataset.pin!);
		};
		svg.addEventListener('pointerdown', down);
		addEventListener('pointermove', move);
		addEventListener('pointerup', up);
		addEventListener('pointercancel', up);
		svg.addEventListener('click', click);
		return () => {
			cancelAnimationFrame(raf);
			cancelAnimationFrame(spin);
			svg.removeEventListener('pointerdown', down);
			removeEventListener('pointermove', move);
			removeEventListener('pointerup', up);
			removeEventListener('pointercancel', up);
			svg.removeEventListener('click', click);
		};
	});
</script>

<div id="world">
	<svg id="globe" bind:this={svg} viewBox="0 0 600 600" role="img" aria-label="Mappamondo con le tappe del viaggio">
		<defs>
			<radialGradient id="g1" cx=".34" cy=".28" r=".8"
				><stop offset="0" stop-color="#fff" stop-opacity=".6" /><stop offset=".45" stop-color="#fff" stop-opacity="0" /><stop offset="1" stop-color="#7a0b45" stop-opacity=".42" /></radialGradient
			>
		</defs>
		<circle cx="300" cy="300" r="284" fill="none" stroke="var(--gold)" stroke-width="1.5" /><path d="M300 4v24M300 572v24M4 300h24M572 300h24" stroke="var(--gold)" stroke-width="1.5" />
		<circle cx="300" cy="300" r="262" fill="var(--sea)" />
		<path d={view.grat} fill="none" stroke="var(--land)" stroke-opacity=".2" />
		<path d={view.land} fill="var(--land)" />
		<circle cx="300" cy="300" r="262" fill="url(#g1)" pointer-events="none" />
		<path d={view.arc} fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round" />
		<g>
			{#each view.pins as p (p.id)}
				<g class={["pin", { 'off': p.off }]} data-pin={p.id}>
					<title>{p.n}{p.off ? ` · servono almeno ${p.need.toLocaleString('it-IT')} €` : ''}</title>
					<circle cx={p.x} cy={p.y} r="20" fill="transparent" />
					<circle cx={p.x} cy={p.y} r={p.s ? 9 : 5.5} fill={p.s ? 'var(--sun)' : '#fff'} stroke="#3d0a22" stroke-width="2" />
					{#if p.ly != null}<text x={p.x} y={p.ly} text-anchor="middle">{p.n}</text>{/if}
				</g>
			{/each}
		</g>
		{#if plane}
			<g transform={plane}
				><path
					d="M20 0C20-3 15-4 10-4L4-4-6-18-11-18-5-4-13-4-17-9-20-9-18 0-20 9-17 9-13 4-5 4-11 18-6 18 4 4 10 4C15 4 20 3 20 0Z"
					fill="var(--ink)"
					transform="scale(.8)"
					stroke="var(--sea)"
					stroke-width="2"
					stroke-linejoin="round"
				/></g
			>
		{/if}
	</svg>
	<p id="route">{route}</p>
	<p class="sm" style="text-align:center">Trascina il globo e tocca un puntino per aggiungere la tappa.</p>
</div>

<style>
	#world{position:relative;width:min(100%,430px);margin:auto}#globe{width:100%;display:block;touch-action:pan-y;cursor:grab;overflow:visible}
	.pin{cursor:pointer}.pin.off{opacity:.35}#globe text{font:500 20px Jost,sans-serif;fill:var(--ink);paint-order:stroke;stroke:var(--sea);stroke-width:5px;stroke-linejoin:round;pointer-events:none}
	#route{text-align:center;font-weight:500;margin-top:6px}
	@media(max-width:680px){#world{order:3;width:min(100%,400px)}}
</style>
