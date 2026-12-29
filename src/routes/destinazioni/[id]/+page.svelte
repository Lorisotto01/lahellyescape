<script lang="ts">
	// Scheda di una meta: foto, mesi migliori, costo dell'alloggio per stile, cose da fare, dove mangiare
	import { goto } from '$app/navigation';
	import { art } from '#lib/components/art.ts';
	import CityPhoto from '#lib/components/CityPhoto.svelte';
	import ExperienceCard from '#lib/components/ExperienceCard.svelte';
	import { D, MESI, MULT, RIST, PHOTO, STYLE_NAMES, WIKI } from '#lib/data/destinations.ts';
	import { LODGING_SHARE } from '#lib/domain/budget.ts';
	import { eur } from '#lib/domain/util.ts';
	import { app } from '#lib/stores/app.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const d = $derived(D.find((x) => x.id === data.id)!);
	const f = $derived(app.draft.budget ? app.feasible(d.id) : null);
	const eat = $derived(RIST[d.id] ?? []);
	const months = $derived(d.m!.map((m) => MESI[m - 1].toLowerCase()));

	function plan() {
		app.draft.mode = 'man';
		const keep = app.draft.stops.filter((s) => s.s === d.id);
		app.draft.stops = keep.length ? keep : [{ s: d.id, n: 4 }];
		goto(app.draft.budget >= 50 ? '/pianifica?passo=2' : '/pianifica');
	}
</script>

<svelte:head>
	<title>{d.n}, {d.p} · Destinazioni · LaHellyEscape</title>
	<meta name="description" content={`${d.n} (${d.p}): quando andare (${months.join(', ')}), quanto costa dormire, cosa vedere e dove mangiare. Pianifica il viaggio dentro al tuo budget.`} />
</svelte:head>

<article class="city">
	<header class="band hero">
		<div class="txt">
			<p class="crumb sm"><a href="/destinazioni">Destinazioni</a> · {d.k}</p>
			<h1>{d.n}</h1>
			<p class="where">{d.p}</p>
			<p class="soft">Si parla {d.lang}, si paga in {d.cur}, prese {d.plug}{d.eu ? ', area Schengen' : ''}.</p>
			{#if f && !f.ok}<p class="need">{f.message}</p>{/if}
			<div class="row cta">
				<button type="button" class="go" onclick={plan}>Pianifica un viaggio a {d.n} →</button>
				<a class="btn" href="/destinazioni">Altre mete</a>
			</div>
		</div>
		<CityPhoto query={{ name: d.n, title: WIKI[d.id], file: PHOTO[d.id], country: d.p, lat: d.lat, lon: d.lon }} alt={d.n} ratio="4 / 3">{@html art(d)}</CityPhoto>
	</header>

	<section class="band facts">
		<div>
			<h2>Quando andare</h2>
			<div class="mon" role="img" aria-label={'Mesi migliori: ' + months.join(', ')}>
				{#each MESI as m, i (m)}<span class={{ on: d.m!.includes(i + 1) }}><b>{m.slice(0, 3)}</b></span>{/each}
			</div>
			<p class="soft sm">In oro i mesi migliori per clima e affollamento.</p>
		</div>
		<div>
			<h2>Quanto costa dormire</h2>
			<ul class="price">
				{#each STYLE_NAMES as s, i (s)}
					<li class={{ cur: app.draft.style === i }}><span>{s}</span><b>{eur(d.c * LODGING_SHARE * (MULT[i] ?? 1))}</b><small>a notte per persona</small></li>
				{/each}
			</ul>
			<p class="soft sm">Stime medie: il prezzo vero dipende da date e disponibilità.</p>
		</div>
	</section>

	<section class="band lists">
		<div>
			<h2>Da non perdere</h2>
			<ul>
				{#each d.act as a (a.x)}<li><span>{a.x}</span><b>{a.c ? eur(a.c) : 'gratis'}</b></li>{/each}
			</ul>
		</div>
		{#if eat.length}
			<div>
				<h2>Dove mangiare</h2>
				<ul>
					{#each eat as r (r.x)}<li><span>{r.x}<small>{r.n.replace('Da provare: ', '')} · {r.z}</small></span><b>~{eur(r.c)}</b></li>{/each}
				</ul>
				<p class="soft sm">Da confermare prima di andare: orari e prezzi cambiano.</p>
			</div>
		{/if}
	</section>

	{#if data.tried.length}
		<section class="band tried">
			<h2>Provati da noi a {d.n}</h2>
			<div class="tgrid">
				{#each data.tried as e (e.id)}<ExperienceCard {e} />{/each}
			</div>
		</section>
	{/if}

	<section class="band end">
		<h2>Ti piace {d.n}?</h2>
		<p class="soft">Dimmi il budget e preparo il viaggio giorno per giorno, voli e alloggio compresi.</p>
		<button type="button" class="go" onclick={plan}>Pianifica il viaggio</button>
	</section>
</article>

<style>
	.hero{background:var(--field);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,4vw,56px);align-items:center}
	.crumb{color:var(--soft);margin-bottom:10px}.crumb a{text-decoration-color:var(--gold);text-underline-offset:4px}
	.where{font:24px/1.2 var(--serif);color:var(--gold);margin:6px 0 16px}
	.need{color:var(--hot);font-weight:500;margin-top:12px}
	.cta{margin-top:24px}
	.hero :global(.media){box-shadow:0 20px 50px rgb(61 10 34/.18)}
	.facts,.lists{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));gap:clamp(28px,5vw,72px)}
	h2{font-size:clamp(28px,3.4vw,40px);margin-bottom:18px}
	.mon{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-bottom:10px}
	.mon span{border:1px solid var(--line);padding:10px 0;text-align:center;font-size:14px;color:var(--soft)}.mon b{font-weight:500}
	.mon .on{border-color:var(--gold);background:var(--blush);color:var(--ink)}
	.price{list-style:none;margin:0 0 10px;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
	.price li{border-top:2px solid var(--line);padding-top:10px;display:grid;gap:2px}.price .cur{border-color:var(--gold)}
	.price b{font:30px/1.1 var(--serif);font-weight:400}.price small{color:var(--soft);font-size:13px}
	.lists{background:var(--blush)}
	.lists ul{list-style:none;margin:0 0 10px;padding:0}
	.lists li{display:flex;justify-content:space-between;gap:16px;border-bottom:1px solid var(--line);padding:12px 0}
	.lists li small{display:block;color:var(--soft);font-size:14px}.lists li b{font-weight:500;white-space:nowrap}
	.tgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:clamp(20px,3vw,36px)}
	.end{text-align:center;display:grid;justify-items:center;gap:16px}
	@media(max-width:760px){.hero{grid-template-columns:minmax(0,1fr)}.hero :global(.media){order:-1}}
	@media(max-width:460px){.mon{grid-template-columns:repeat(4,1fr)}.price{grid-template-columns:1fr}}
</style>
