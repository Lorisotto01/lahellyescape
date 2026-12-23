<script lang="ts">
	// Voli e hotel (porting di rBook). Il sito non prenota: apre siti affidabili con dati già compilati.
	// Skyscanner non viene più linkato (richiesta del task): la ricerca voli usa Google Voli, che rimanda
	// al sito della compagnia aerea per l'acquisto.
	import { countryLabel, dest, fromPt, km, pt, stopsOf } from '#lib/domain/dest.ts';
	import type { CityHit, LonLat } from '#lib/domain/types.ts';
	import { day, diff, fmt, g$, iso, u8 } from '#lib/domain/util.ts';
	import { app } from '#lib/stores/app.svelte.ts';
	import CityCombo from '../CityCombo.svelte';

	const t = $derived(app.trip);
	let addText = $state('');

	const at = (i: number) => iso(day(t.date, i));
	const nice = (s: string) => fmt(day(s), { weekday: 'short', day: 'numeric', month: 'long' });
	const gfl = (a: string, b: string, d1: string, d2: string, p: number) =>
		'https://www.google.com/travel/flights?hl=it&curr=EUR&q=' + u8(`Voli da ${a} a ${b} il ${d1}${d2 ? ' ritorno ' + d2 : ' solo andata'} per ${p} adulti`);
	const transit = (a: string, b: string) => `https://www.google.com/maps/dir/?api=1&origin=${u8(a)}&destination=${u8(b)}&travelmode=transit`;

	type Node = { n: string; p: LonLat | null; d?: string };
	const legsList = $derived.by(() => {
		const S = stopsOf(t),
			p = t.ppl,
			end = at(t.days.length - 1);
		const N: Node[] = [{ n: t.from, p: fromPt(t) }, ...S.map((s) => ({ n: dest(s.s).n, p: pt(s.s), d: at(s.i) })), { n: t.from, p: fromPt(t), d: end }];
		if (S.length === 1)
			return [{ h: `${t.from} – ${N[1].n}, andata e ritorno`, s: `${nice(t.date)} e ${nice(end)}, ${g$(p, 'adulto', 'adulti')}`, fly: km(N[0].p, N[1].p) > 600 || !N[1].p, a: N[0], b: N[1], d1: t.date, d2: end }];
		return N.slice(1).map((b, i) => ({ h: `${N[i].n} – ${b.n}`, s: `${nice(b.d!)}, ${g$(p, 'adulto', 'adulti')}`, fly: km(N[i].p, b.p) > 600 || !b.p || !N[i].p, a: N[i], b, d1: b.d!, d2: '' }));
	});
	const hotels = $derived(
		stopsOf(t).flatMap((s) => {
			const d = dest(s.s),
				f = t.days[s.i].fly ? 1 : 0,
				a = at(s.i + f),
				b = at(Math.min(s.i + s.n, t.days.length - 1)),
				q = [d.n, countryLabel(d)].filter(Boolean).join(', '),
				n = diff(a, b);
			if (n < 1) return [];
			const rooms = Math.ceil(t.ppl / 2);
			// Zaino in spalla: ordinati per prezzo; Luxury: 4-5 stelle
			const extra = t.style === 0 ? '&order=price' : t.style === 2 ? '&nflt=' + u8('class=4;class=5') : '';
			return [
				{
					key: s.i,
					n: d.n,
					range: `${nice(a)} – ${nice(b)}, ${g$(n, 'notte', 'notti')}`,
					booking: `https://www.booking.com/searchresults.it.html?ss=${u8(q)}&checkin=${a}&checkout=${b}&group_adults=${t.ppl}&no_rooms=${rooms}&group_children=0${extra}`,
					airbnb: `https://www.airbnb.it/s/${u8(q)}/homes?checkin=${a}&checkout=${b}&adults=${t.ppl}`
				}
			];
		})
	);
	function addCity(c: CityHit) {
		addText = '';
		app.addCity(c);
	}
</script>

<div class="pane" id="p-prenota">
	<p class="sec">Voli e trasferimenti</p>
	{#each legsList as l (l.h + l.d1)}
		<div class="bk">
			<p><b>{l.h}</b><br /><span class="soft">{l.s}</span></p>
			<div class="row">
				{#if !l.fly}<a href={transit(l.a.n, l.b.n)} target="_blank" rel="noopener">Treni e bus</a>{/if}
				<a href={gfl(l.a.n, l.b.n, l.d1, l.d2, t.ppl)} target="_blank" rel="noopener">Cerca il volo</a>
			</div>
		</div>
	{/each}
	<p class="sec">Hotel</p>
	{#each hotels as h (h.key)}
		<div class="bk">
			<p><b>{h.n}</b><br /><span class="soft">{h.range}</span></p>
			<div class="row">
				<a href={h.booking} target="_blank" rel="noopener">Booking.com</a>
				<a href={h.airbnb} target="_blank" rel="noopener">Airbnb</a>
			</div>
		</div>
	{/each}
	<p class="sm soft" style="margin-top:16px">
		Si aprono siti esterni affidabili con città, date e persone già inserite. Il volo compralo sempre sul sito della compagnia aerea indicata nella ricerca, l’hotel su Booking.com o sul suo
		sito ufficiale: prezzo e pagamento li gestiscono loro. Per i luoghi senza aeroporto scegli lo scalo più vicino.
	</p>
	<div class="ed" style="margin-top:20px">
		<label>Partenza<input type="date" value={t.date} onchange={(e) => app.setTripDate(e.currentTarget.value)} /></label>
		<label>Persone<input type="number" min="1" max="20" value={t.ppl} onchange={(e) => app.setTripPeople(+e.currentTarget.value)} /></label>
		<CityCombo id="t-add" label="Aggiungi una città al viaggio" placeholder="Cerca una città" bind:value={addText} onpick={addCity} />
	</div>
</div>

<style>
	.bk{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px 20px;align-items:center;border-top:1px solid var(--line);padding:16px 0}.bk a{display:inline-flex;align-items:center;min-height:44px;padding:8px 16px;border:1px solid var(--hot);text-decoration:none;font-weight:500}.bk a:first-child{background:var(--hot);color:var(--onhot)}
	@media(max-width:760px){.bk{grid-template-columns:minmax(0,1fr)}}
</style>
