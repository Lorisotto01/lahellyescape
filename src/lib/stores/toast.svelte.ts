// Toast globale con «Annulla» (porting di toast() della versione statica)
class ToastState {
	msg = $state('');
	visible = $state(false);
	undo = $state<(() => void) | null>(null);
	#t: ReturnType<typeof setTimeout> | undefined;

	show(msg: string, undo?: () => void) {
		this.msg = msg;
		this.undo = undo ?? null;
		this.visible = true;
		clearTimeout(this.#t);
		this.#t = setTimeout(() => (this.visible = false), undo ? 7000 : 3500);
	}
	runUndo() {
		this.undo?.();
		this.visible = false;
	}
}

export const toast = new ToastState();
