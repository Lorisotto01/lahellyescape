<script lang="ts">
	// Voto da 1 a 5: in sola lettura oppure modificabile (radio accessibili, clic sulla stella già scelta per togliere il voto)
	let { value = $bindable(null), edit = false, name = 'voto', size = 18 }: { value?: number | null; edit?: boolean; name?: string; size?: number } = $props();
</script>

{#if edit}
	<fieldset class="stars edit" style:--s={size + 'px'}>
		<legend>Voto personale</legend>
		{#each [1, 2, 3, 4, 5] as n (n)}
			<label title={n + ' su 5'}
				><input type="radio" {name} value={n} checked={value === n} onclick={() => (value = value === n ? null : n)} /><span class={{ on: (value ?? 0) >= n }} aria-hidden="true">★</span><span class="sr"
					>{n} su 5</span
				></label
			>
		{/each}
		<span class="sm soft">{value ? value + ' su 5' : 'nessun voto'}</span>
	</fieldset>
{:else if value}
	<span class="stars" style:--s={size + 'px'} role="img" aria-label={'Voto ' + value + ' su 5'}>
		{#each [1, 2, 3, 4, 5] as n (n)}<span class={{ on: value >= n }} aria-hidden="true">★</span>{/each}
	</span>
{/if}

<style>
	.stars{display:inline-flex;align-items:center;gap:2px;font-size:var(--s);line-height:1;color:var(--line)}
	.stars .on{color:var(--gold)}
	fieldset{border:0;padding:0;margin:0;gap:4px}legend{font-size:14px;font-weight:500;margin-bottom:6px;padding:0;color:var(--ink)}
	.edit label{display:inline-grid;cursor:pointer;font-size:inherit;font-weight:400}.edit label>*{width:auto}
	.edit input{position:absolute;opacity:0;width:1px;height:1px}
	.edit label span{font-size:calc(var(--s) * 1.5);transition:transform .15s}.edit label:hover span{transform:scale(1.15)}
	.edit input:focus-visible+span{outline:2px solid var(--gold);outline-offset:2px}
	.edit .sm{margin-left:10px}
	.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
</style>
