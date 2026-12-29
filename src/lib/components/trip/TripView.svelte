<script lang="ts">
	// Il mio viaggio: intestazione e schede; ogni scheda è una sottopagina /viaggio/[id]/[scheda]
	import { goto } from '$app/navigation';
	import { tripHref } from '#lib/nav.ts';
	import { diff, day, fmt, g$, iso } from '#lib/domain/util.ts';
	import { download, fileName, tripDocx } from '#lib/export/docx.ts';
	import { itineraryText } from '#lib/export/text.ts';
	import { app, type Tab } from '#lib/stores/app.svelte.ts';
	import { toast } from '#lib/stores/toast.svelte.ts';
	import AiThinking from './AiThinking.svelte';
	import BookPane from './BookPane.svelte';
	import BudgetPane from './BudgetPane.svelte';
	import DayPane from './DayPane.svelte';
	import ListPane from './ListPane.svelte';
	import PackPane from './PackPane.svelte';

	const TABS: [Tab, string][] = [['giorni', 'Giorno per giorno'], ['luoghi', 'Da visitare'], ['tavola', 'Ristoranti'], ['prenota', 'Voli e hotel'], ['budget', 'Budget'], ['valigia', 'Valigia']];
	const t = $derived(app.trip);
	const facts = $derived.by(() => {
		const n = diff(iso(new Date()), t.date),
			e = t.days.length;
		return (
			`${fmt(day(t.date), { day: 'numeric', month: 'long' })} – ${fmt(day(t.date, e - 1), { day: 'numeric', month: 'long', year: 'numeric' })}, ${g$(e)}, ${g$(t.ppl, 'persona', 'persone')}, da ${t.from}. ` +
			(n > 0 ? (n === 1 ? 'Manca un giorno.' : 'Mancano ' + n + ' giorni.') : n > -e ? 'Sei in viaggio.' : 'Viaggio concluso.')
		);
	});
	const isSample = $derived(app.sample === t.id);

	async function copy() {
		try {
			await navigator.clipboard.writeText(itineraryText(t));
			toast.show('Itinerario copiato');
		} catch {
			toast.show('Il browser non permette la copia');
		}
	}
	function duplicate() {
		app.duplicate();
		app.go(app.tab);
	}
	function remove() {
		app.remove();
		goto(tripHref(app.trip.id, app.tab), { replaceState: true });
	}
	async function word() {
		try {
			download(await tripDocx(t), fileName(t, 'docx'));
		} catch {
			toast.show('Non sono riuscito a creare il file Word');
		}
	}
</script>

<section id="viaggio" class="band">
	<div id="bar" class="row">
		<select id="t-sel" aria-label="Viaggio aperto" value={t.id} onchange={(e) => goto(tripHref(e.currentTarget.value, app.tab))}>
			{#each app.trips as x (x.id)}<option value={x.id}>{x.name || 'Senza nome'}{x.status === 'approvato' ? ' ✓' : ''}</option>{/each}
		</select>
		<button type="button" onclick={copy}>Copia itinerario</button><button type="button" onclick={duplicate}>Duplica</button><button type="button" onclick={remove}>Elimina</button>
	</div>
	<input id="t-name" aria-label="Nome del viaggio" maxlength="90" value={t.name} oninput={(e) => app.rename(e.currentTarget.value)} />
	<p id="facts">{facts}{t.budget ? ` Budget ${t.budget.toLocaleString('it-IT')} €.` : ''}</p>
	<div class="row exp">
		{#if !isSample}
			{#if t.status === 'approvato'}
				<span class="ok">✓ Itinerario approvato</span><button type="button" onclick={() => app.setStatus('generato')}>Riapri</button>
			{:else}
				<button type="button" class="go" onclick={() => app.setStatus('approvato')}>Approva l’itinerario</button>
			{/if}
		{/if}
		<a class="btn" href={'/viaggi/' + encodeURIComponent(t.id) + '/stampa'} target="_blank" rel="noopener">Esporta PDF</a>
		<button type="button" onclick={word}>Esporta Word</button>
	</div>
	{#if app.gen}
		<div id="gen" class="row" role="status">
			<p><span>{app.gen.msg}</span><i style:--w={Math.max(4, (app.gen.done / app.gen.tot) * 100) + '%'}></i></p>
			<button type="button" onclick={() => app.stopGen()}>Ferma</button>
		</div>
	{/if}
	{#if app.refining?.id === t.id}<AiThinking city={app.refining.city} done={app.refining.done} tot={app.refining.tot} />{/if}
	<nav id="tabs" aria-label="Sezioni del viaggio">
		{#each TABS as [i, n] (i)}<a href={tripHref(t.id, i)} aria-current={i === app.tab ? 'page' : undefined} data-sveltekit-noscroll>{n}</a>{/each}
	</nav>
	{#if app.tab === 'giorni'}<DayPane />
	{:else if app.tab === 'luoghi'}<ListPane kind="luoghi" />
	{:else if app.tab === 'tavola'}<ListPane kind="tavola" />
	{:else if app.tab === 'prenota'}<BookPane />
	{:else if app.tab === 'budget'}<BudgetPane />
	{:else}<PackPane />{/if}
	<p id="state" class="sm soft" role="status" style="margin-top:24px">{app.statusText}</p>
</section>

<style>
	#viaggio{background:var(--blush);scroll-margin-top:62px;padding-top:clamp(24px,4vw,48px)}
	#bar{margin:18px 0}#bar select{flex:1 1 220px}
	#t-name{font:clamp(30px,5vw,48px)/1.2 var(--serif);background:none;border-color:transparent;padding:4px 0;width:100%;text-overflow:ellipsis}
	#facts{margin:2px 0 10px}
	.exp{margin-bottom:14px}.exp .ok{color:var(--gold);font-weight:500}
	#gen{border-block:1px solid var(--gold);padding:12px 0;margin-bottom:14px;justify-content:space-between}#gen p{flex:1 1 260px}#gen i{display:block;height:3px;background:var(--line);margin-top:8px}#gen i::after{content:"";display:block;height:100%;width:var(--w,0%);background:var(--gold);transition:width .4s}
	#tabs{display:flex;gap:4px;overflow-x:auto;border-bottom:1px solid var(--line);margin-bottom:24px}#tabs a{flex:none;display:flex;align-items:center;min-height:44px;text-decoration:none;border-bottom:2px solid transparent;padding:10px 14px;font-weight:500}#tabs a:hover{border-color:var(--line)}#tabs [aria-current=page]{border-color:var(--gold);font-family:var(--serif);font-size:20px;font-weight:400}
</style>
