<script lang="ts">
	// Combobox delle città (porting di combo() di legacy/app.js)
	import { onMount } from 'svelte';
	import { citiesLoaded, find, loadCities } from '#lib/domain/cities.ts';
	import type { CityHit } from '#lib/domain/types.ts';

	let {
		id,
		label,
		placeholder = '',
		keep = false,
		value = $bindable(''),
		resetTo,
		allowFree = true,
		disabled = (_c: CityHit) => '' as string,
		onpick
	}: {
		id: string;
		label: string;
		placeholder?: string;
		keep?: boolean;
		value?: string;
		/** testo da rimettere quando si esce dal campo (es. la città di partenza) */
		resetTo?: string;
		/** permette «usa questo nome» per città non trovate */
		allowFree?: boolean;
		/** messaggio se la città non è selezionabile (es. fuori budget) */
		disabled?: (c: CityHit) => string;
		onpick: (c: CityHit) => void;
	} = $props();

	let L = $state<CityHit[]>([]);
	let i = $state(0);
	const listId = $derived(id + '-l');

	onMount(() => {
		loadCities();
	});

	function show() {
		L = find(value);
		i = 0;
		if (allowFree && !L.length && value.trim().length > 2 && citiesLoaded()) {
			const n = value.trim().replace(/\|/g, ' ').slice(0, 60);
			L = [{ id: 'x:' + n, n, p: 'usa questo nome' }];
		}
	}
	function go(j: number) {
		const c = L[j];
		L = [];
		if (c) onpick(c);
	}
	function key(e: KeyboardEvent) {
		if (!L.length) return;
		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			i = (i + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length;
		} else if (e.key === 'Enter') {
			e.preventDefault();
			go(i);
		} else if (e.key === 'Escape') L = [];
	}
	function blur() {
		L = [];
		if (resetTo != null) value = resetTo;
	}
</script>

<label class="cb">
	{label}<input
		{id}
		bind:value
		{placeholder}
		role="combobox"
		aria-controls={listId}
		aria-expanded={L.length > 0}
		aria-autocomplete="list"
		autocomplete="off"
		oninput={show}
		onfocus={(e) => keep && (e.currentTarget as HTMLInputElement).select()}
		onkeydown={key}
		onblur={blur}
	/>
	<ul class="opts" id={listId} role="listbox" hidden={!L.length} onpointerdown={(e) => e.preventDefault()}>
		{#each L as c, j (c.id)}
			<li role="option" aria-selected={j === i} aria-disabled={!!disabled(c)} onclick={() => go(j)} onkeydown={() => {}} title={disabled(c) || undefined}>
				<b>{c.n}</b> <span>{c.p}{disabled(c) ? ' · ' + disabled(c) : ''}</span>
			</li>
		{/each}
	</ul>
</label>
