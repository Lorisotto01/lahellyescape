export type Scene = 'city' | 'sea' | 'mount' | 'desert' | 'temple' | 'dome';
export type LonLat = [number, number];

export type Activity = { x: string; c: number };

export type Destination = {
	id: string;
	/** nome */
	n: string;
	/** paese (nome italiano) */
	p: string;
	/** continente (solo mete curate) */
	k?: string;
	/** codice paese ISO, per le città libere */
	cc?: string;
	lat: number | null;
	lon: number | null;
	/** €/giorno a persona in stile Tranquilla, voli esclusi */
	c: number;
	/** mesi migliori (1-12) */
	m?: number[];
	tz?: string;
	cur?: string;
	lang?: string;
	plug: string;
	s: Scene;
	eu?: number;
	act: Activity[];
	iata?: string;
	/** città libera (non curata) */
	free?: 1;
};

export type ItemKind = 'v' | 'r' | 'e' | 't';

export type Item = {
	/** ora HH:MM */
	t: string;
	k: ItemKind;
	x: string;
	/** costo a persona in euro */
	c: number;
	n?: string;
	z?: string;
	/** durata in minuti */
	h?: number;
	/** idea generica da scegliere sulla mappa */
	g?: 1;
	/** ricerca Maps per le idee generiche */
	q?: string;
	/** modificata dall'utente */
	me?: 1;
	/** esito della verifica web */
	w?: string;
	ws?: 'ok' | 'attenzione' | 'ignoto';
	wu?: string;
	/** link alla fonte ufficiale del luogo */
	src?: string;
	/** orari OpenStreetMap (opening_hours) */
	oh?: string;
};

export type Day = {
	u: string;
	/** id della tappa */
	s: string;
	items: Item[];
	/** disponibile dalle (ore) */
	a?: number;
	/** libero solo fino alle (ore) */
	b?: number;
	fly?: 1;
	ai?: 1;
	tema?: string;
};

export type BudgetLine = { p: number; s: number };
export type CityInfo = Partial<Pick<Destination, 'c' | 'cur' | 'lang' | 'plug' | 'iata'>>;
export type TripStatus = 'bozza' | 'generato' | 'approvato';

export type Trip = {
	id: string;
	name: string;
	from: string;
	fp: LonLat;
	date: string;
	ppl: number;
	style: number;
	days: Day[];
	info: Record<string, CityInfo>;
	bud: Record<string, BudgetLine>;
	pack: { x: string; ok: boolean }[];
	auto?: 1;
	/** budget totale indicato dall'utente, voli inclusi */
	budget?: number;
	status?: TripStatus;
};

export type Stop = { s: string; n: number };

export type Draft = {
	mode: 'auto' | 'man';
	stops: Stop[];
	from: string;
	fp: LonLat;
	/** codice IATA della città di partenza, se noto */
	fromIata?: string;
	date: string;
	end: string;
	ppl: number;
	style: number;
	/** budget totale in euro, voli inclusi (0 = non ancora indicato) */
	budget: number;
	/** preferenze facoltative: codici paese (es. "JP") o id di città */
	prefs: string[];
};

export type CityHit = { id: string; n: string; p: string; pt?: LonLat; cc?: string; /** nome inglese, se diverso */ alt?: string };
