<script lang="ts">
	import { toast } from '#lib/stores/toast.svelte.ts';
</script>

<div id="toast" role="status" hidden={!toast.visible}>
	<span>{toast.msg}</span>
	<button hidden={!toast.undo} onclick={() => toast.runUndo()}>Annulla</button>
</div>

<style>
	#toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:#3d0a22;color:#fff;padding:8px 8px 8px 18px;display:flex;gap:14px;align-items:center;z-index:9;width:max-content;max-width:calc(100% - 32px);min-height:56px}#toast[hidden]{display:none}#toast button{background:var(--sun);color:#3d0a22;border:0}#toast button[hidden]{display:none}
</style>
