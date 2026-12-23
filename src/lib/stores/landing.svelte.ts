// Permette al footer di far rivedere l'apertura
class LandingState {
	replays = $state(0);
	replay() {
		this.replays++;
	}
}
export const landing = new LandingState();
