<script lang="ts">
	// Campo password con «mostra» e, per le password nuove, indicatore di robustezza
	import { STRENGTH, strength } from '#lib/auth.ts';

	let { value = $bindable(''), label = 'Password', fresh = false, isNew = fresh, id }: { value?: string; label?: string; fresh?: boolean; isNew?: boolean; id: string } = $props();
	let show = $state(false);
	const s = $derived(fresh ? strength(value) : 0);
</script>

<div class="pw">
	<label for={id}>{label}</label>
	<div class="in">
		<input {id} type={show ? 'text' : 'password'} autocomplete={isNew ? 'new-password' : 'current-password'} required minlength="8" bind:value aria-describedby={fresh ? id + '-s' : undefined} />
		<button type="button" class="x" aria-pressed={show} aria-label={show ? 'Nascondi password' : 'Mostra password'} onclick={() => (show = !show)}>{show ? '🙈' : '👁'}</button>
	</div>
	{#if fresh}
		<div class="meter" aria-hidden="true"><i style:--w={s * 25 + '%'} class={'s' + s}></i></div>
		<p id={id + '-s'} class="sm soft" aria-live="polite">{value ? `${STRENGTH[s] || 'Troppo corta'}${value.length < 8 ? ': almeno 8 caratteri' : ''}` : 'Almeno 8 caratteri; meglio con maiuscole, numeri e simboli.'}</p>
	{/if}
</div>

<style>
	.pw{display:grid;gap:4px}label{font-size:14px;font-weight:500}
	.in{display:flex;align-items:center;border-bottom:1px solid var(--gold)}
	.in input{flex:1;border:0;background:none;padding-inline:2px;font-size:16px}
	.in .x{font-size:18px}
	.meter{height:3px;background:var(--line);margin-top:6px}.meter i{display:block;height:100%;width:var(--w);transition:width .3s,background .3s;background:var(--hot)}
	.meter .s3,.meter .s4{background:var(--gold)}
</style>
