<script lang="ts">
	// Valigia (porting di rPack)
	import { app } from '#lib/stores/app.svelte.ts';
	const p = $derived(app.trip.pack);
	let nuovo = $state('');
</script>

<div class="pane" id="p-valigia">
	<p>{p.filter((x) => x.ok).length} di {p.length} in valigia</p>
	<ul id="pack">
		{#each p as x, i (i + x.x)}
			<li>
				<label><input type="checkbox" checked={x.ok} onchange={(e) => app.togglePack(i, e.currentTarget.checked)} /><span>{x.x}</span></label>
				<button type="button" class="x" aria-label={'Togli ' + x.x} onclick={() => app.removePack(i)}>×</button>
			</li>
		{/each}
	</ul>
	<form
		id="padd"
		onsubmit={(e) => {
			e.preventDefault();
			app.addPack(nuovo);
			nuovo = '';
		}}
	>
		<input placeholder="Aggiungi un oggetto" aria-label="Nuovo oggetto" maxlength="80" bind:value={nuovo} /><button class="go">Aggiungi</button>
	</form>
</div>

<style>
	#p-valigia{max-width:760px}
	#pack{list-style:none;margin:14px 0;padding:0}#pack li{display:flex;align-items:center;border-top:1px solid var(--line)}
	#pack label{flex:1;display:flex;gap:12px;align-items:center;min-height:46px;font-weight:400;font-size:16px;cursor:pointer}#pack input{width:22px;min-height:22px;height:22px;flex:none;accent-color:var(--hot)}#pack input:checked+span{text-decoration:line-through;color:var(--soft)}#pack span{width:auto}
	#padd{display:flex;gap:8px}#padd input{flex:1}
</style>
