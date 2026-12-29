// Stato dell'app e azioni (porting dello stato globale e dell'oggetto A{} di legacy/app.js)
import type { User } from '@supabase/supabase-js';
import { goto } from '$app/navigation';
import { D, FROM_DEFAULT, IATA } from '#lib/data/destinations.ts';
import { curatedCountry, EMPTY_COSTS, feasibility, fitBudget, TOLERANCE, tripBand, type CostData, type Feasibility } from '#lib/domain/budget.ts';
import { nearbyCities, topCities } from '#lib/domain/cities.ts';
import { countryLabel, dest, fromPt, inf, km, offOf, pt } from '#lib/domain/dest.ts';
import { addReturn, arrive, autoStops, build, estimate, fill, fix, newDays, sortD } from '#lib/domain/plan.ts';
import type { CityHit, Day, Draft, Item, Stop, Trip, TripStatus } from '#lib/domain/types.ts';
import { clone, day, diff, g$, hr, iso, num, plus, str, uid } from '#lib/domain/util.ts';
import { AI_MESSAGES, AiClientError, httpPlanner, type City, type PlannerService } from '#lib/services/ai.ts';
import { loadCosts } from '#lib/services/costs.ts';
import { supabase } from '#lib/services/supabase.ts';
import { readLocal, SupabaseTrips, writeLocal, type TripRepository } from '#lib/services/trips.ts';
import { tripHref } from '#lib/nav.ts';
import { toast } from './toast.svelte.ts';

export type Tab = 'giorni' | 'luoghi' | 'tavola' | 'prenota' | 'budget' | 'valigia';
type Gen = { id: string; ctl: AbortController; done: number; tot: number; msg: string };
type SaveMode = 'wait' | 'ok' | 'err' | 'loc';

const defaultDraft = (): Draft => ({
	mode: 'auto',
	stops: [{ s: 'tokyo', n: 5 }, { s: 'kyoto', n: 3 }],
	from: 'Roma',
	fp: FROM_DEFAULT.Roma,
	fromIata: 'ROM',
	date: plus(60),
	end: plus(67),
	ppl: 2,
	style: 1,
	budget: 0,
	prefs: []
});

class AppState {
	draft = $state<Draft>(defaultDraft());
	trips = $state<Trip[]>([]);
	cur = $state<string | null>(null);
	sample = $state<string | null>(null);
	tab = $state<Tab>('giorni');
	di = $state(0);
	ed = $state(-1);
	gen = $state<Gen | null>(null);
	/** rifinitura AI in corso (titoli e consigli): serve alla UI per l'animazione di attesa */
	refining = $state<{ id: string; city: string; done: number; tot: number } | null>(null);
	mode = $state<SaveMode>('wait');
	costs = $state.raw<CostData>(EMPTY_COSTS);
	user = $state<User | null>(null);
	ready = $state(false);
	/** true quando si sa se l'utente è collegato (sessione letta) */
	authReady = $state(false);

	ai: PlannerService = httpPlanner;
	#repo: TripRepository | null = null;
	#dirty = new Set<string>();
	#gone = new Set<string>();
	#st: ReturnType<typeof setTimeout> | undefined;
	#busy = false;

	get trip(): Trip {
		return this.trips.find((t) => t.id === this.cur) || this.trips[0];
	}

	get statusText() {
		if (this.sample && this.trip?.id === this.sample) return 'Viaggio d’esempio: creane uno tuo da «Pianifica».';
		if (this.mode === 'ok') return this.#dirty.size ? 'Salvataggio…' : 'Salvato nel tuo account.';
		if (this.mode === 'err') return 'Non riesco a salvare online: le modifiche restano in questo browser.';
		if (this.mode === 'loc') return this.user ? 'Salvato solo in questo browser.' : 'Salvato solo in questo browser: accedi per ritrovarlo ovunque.';
		return 'Carico i tuoi viaggi…';
	}

	// ---------- Avvio ----------
	init() {
		const s = readLocal();
		this.trips = s.trips.map(fix);
		this.cur = s.cur;
		this.#dirty = new Set(s.dirty);
		this.#gone = new Set(s.gone);
		if (!this.trips.length) {
			const t = build(this.draft);
			this.sample = t.id;
			this.trips = [t];
		}
		this.mode = 'loc';
		this.ready = true;
		this.refreshCosts();
		const db = supabase();
		if (db) {
			db.auth.getSession().then(({ data }) => {
				this.#setUser(data.session?.user ?? null);
				this.authReady = true;
			});
			db.auth.onAuthStateChange((_e, session) => this.#setUser(session?.user ?? null));
		} else this.authReady = true;
	}

	#setUser(u: User | null) {
		const changed = (u?.id ?? null) !== (this.user?.id ?? null);
		this.user = u;
		const db = supabase();
		this.#repo = u && db ? new SupabaseTrips(db) : null;
		if (changed && u) this.connect();
		if (!u) this.mode = 'loc';
	}

	/** Unisce i viaggi dell'account con quelli locali non ancora salvati */
	async connect() {
		if (!this.#repo) return;
		this.mode = 'wait';
		try {
			const remote = await this.#repo.list();
			const map = new Map<string, Trip>();
			remote.forEach((t) => {
				if (!this.#gone.has(t.id)) map.set(t.id, fix(t));
			});
			// i viaggi creati prima di accedere vengono portati nell'account
			this.trips.forEach((t) => {
				if (t.id !== this.sample && (this.#dirty.has(t.id) || !map.has(t.id))) {
					map.set(t.id, t);
					this.#dirty.add(t.id);
				}
			});
			if (map.size) {
				this.trips = [...map.values()];
				this.sample = null;
			}
			this.mode = 'ok';
			this.#local();
			this.flush();
		} catch {
			this.mode = 'err';
		}
	}

	/** Dopo l'eliminazione dell'account: dimentica anche i viaggi salvati in questo browser */
	forget() {
		this.#dirty.clear();
		this.#gone.clear();
		const t = build(this.draft);
		this.sample = t.id;
		this.trips = [t];
		this.cur = t.id;
		writeLocal({ trips: [], cur: null, dirty: [], gone: [] });
	}

	#local() {
		return writeLocal({ trips: this.trips.filter((t) => t.id !== this.sample).map((t) => clone(t)), cur: this.cur, dirty: [...this.#dirty], gone: [...this.#gone] });
	}

	save(t: Trip | null = this.trip) {
		if (t) {
			if (t.id === this.sample) this.sample = null;
			this.#dirty.add(t.id);
		}
		clearTimeout(this.#st);
		this.#st = setTimeout(() => this.flush(), 600);
		this.#local();
	}

	async flush() {
		if (!this.#repo || this.#busy) return;
		this.#busy = true;
		let bad = false;
		for (const id of [...this.#gone]) {
			try {
				await this.#repo.remove(id);
				this.#gone.delete(id);
			} catch {
				bad = true;
			}
		}
		for (const id of [...this.#dirty]) {
			const t = this.trips.find((t) => t.id === id);
			this.#dirty.delete(id);
			if (t)
				try {
					await this.#repo.save(t);
				} catch {
					this.#dirty.add(id);
					bad = true;
				}
		}
		this.#busy = false;
		this.mode = bad ? 'err' : 'ok';
		this.#local();
		if (!bad && (this.#dirty.size || this.#gone.size)) this.flush();
	}

	/** Istantanea per «Annulla» */
	back() {
		const s = JSON.stringify(this.trip);
		return () => {
			const o = JSON.parse(s) as Trip;
			this.trips = this.trips.map((t) => (t.id === o.id ? o : t));
			this.save(o);
		};
	}

	// ---------- Costi e budget ----------
	refreshCosts() {
		loadCosts(this.draft.fromIata).then((c) => (this.costs = c));
	}

	get fromCc() {
		return this.draft.fromIata && IATA[this.draft.from] ? 'IT' : undefined;
	}

	/** Giorni considerati per la verifica del budget di una meta */
	daysFor(id: string) {
		const d = this.draft;
		if (d.mode === 'auto') return Math.max(1, diff(d.date, d.end) + 1);
		return d.stops.find((s) => s.s === id)?.n ?? 4;
	}

	feasible(id: string): Feasibility {
		const d = this.draft;
		return feasibility(id, this.daysFor(id), d.budget, d.fp, d.ppl, d.style, this.costs, this.fromCc);
	}

	/** Costo previsto delle tappe scelte nel modulo */
	get draftBand() {
		const d = this.draft;
		if (!d.stops.length) return null;
		return tripBand(d.fp, d.stops, d.ppl, d.style, this.costs, undefined, this.fromCc).total;
	}

	// ---------- Modulo ----------
	toggle(id: string) {
		const d = this.draft;
		const i = d.stops.findIndex((s) => s.s === id);
		if (i < 0) {
			const f = d.budget ? this.feasible(id) : null;
			if (f && !f.ok) return toast.show(f.message);
			d.mode = 'man';
			d.stops.push({ s: id, n: 4 });
		} else d.stops.splice(i, 1);
		toast.show(dest(id).n + (i < 0 ? ' aggiunta alle tappe' : ' tolta dalle tappe'));
	}

	setFrom(c: CityHit) {
		if (!c.pt) return;
		this.draft.from = c.n;
		this.draft.fp = c.pt;
		this.draft.fromIata = IATA[c.n]?.toUpperCase();
		this.refreshCosts();
	}

	/** Tappe automatiche dentro al budget e alle preferenze */
	#autoStops(n: number): Stop[] | string {
		const d = this.draft;
		const okBudget = (id: string) => !d.budget || this.feasible(id).ok;
		const prefIds = d.prefs.flatMap((p) => {
			if (/^[A-Z]{2}$/.test(p)) {
				// mete curate del Paese e, come alternative più economiche, le sue città principali
				const cur = D.filter((x) => curatedCountry(x.id) === p).map((x) => x.id);
				return [...cur, ...topCities(p, 6).map((c) => c.id).filter((id) => !cur.some((x) => dest(x).n === dest(id).n))];
			}
			return [p];
		});
		if (prefIds.length) {
			const ok = prefIds.filter(okBudget);
			if (!ok.length) {
				// indica la cifra minima tra tutte le mete preferite, non solo la prima
				const f = prefIds.map((id) => this.feasible(id)).sort((a, b) => a.need - b.need)[0];
				return f.message || 'Le mete scelte non rientrano nel budget';
			}
			const k = Math.min(ok.length, n <= 6 ? 1 : n <= 11 ? 2 : n <= 18 ? 3 : 4);
			const pick = ok.slice(0, k);
			const q = Math.floor(n / pick.length),
				r = n - q * pick.length;
			return pick.map((s, i) => ({ s, n: q + (i < r ? 1 : 0) }));
		}
		// 1) mete curate con costo tipico dentro al budget (le «classiche» della pagina)
		const typOk = (id: string) => !d.budget || this.feasible(id).typ <= d.budget + TOLERANCE;
		const s = autoStops(d.date, n, d.fp, (id) => okBudget(id) && typOk(id));
		if (s.length) return s;
		// 2) tutte le città reali: vicine ed economiche comprese (Italia, treni e bus), in ordine di popolazione
		const lim = n <= 4 ? 3300 : n <= 7 ? 6500 : n <= 10 ? 10500 : 2e4;
		const cands = [...D.map((x) => x.id), ...nearbyCities(d.fp, 60, lim, 250).map((c) => c.id)];
		const fits = cands.map((id) => ({ id, f: this.feasible(id) })).filter((x) => x.f.ok);
		if (fits.length) {
			// preferisce quelle col costo tipico nel budget; tra le prime scelte una a caso per variare le proposte
			const comfy = fits.filter((x) => x.f.typ <= d.budget + TOLERANCE);
			const pool = (comfy.length ? comfy : fits.sort((a, b) => a.f.min - b.f.min)).slice(0, 8);
			const pick = pool[Math.floor(Math.random() * pool.length)];
			return [{ s: pick.id, n }];
		}
		// 3) niente da nessuna parte: cifra minima reale e, se aiuta, lo stile più economico
		const cheapest = cands.map((id) => ({ id, f: this.feasible(id) })).sort((a, b) => a.f.need - b.f.need)[0];
		let tip = 'Prova con meno giorni o meno persone.';
		if (d.style > 0) {
			const was = d.style;
			d.style = 0;
			const cheapZaino = cands.some((id) => this.feasible(id).ok);
			d.style = was;
			if (cheapZaino) tip = 'Con «Zaino in spalla» invece ci stai: prova a cambiare tipo di vacanza.';
		}
		return `Con ${d.budget.toLocaleString('it-IT')} € per ${g$(n)} non ci sta nessuna meta: la più economica (${dest(cheapest.id).n}) chiede almeno ${cheapest.f.need.toLocaleString('it-IT')} €. ${tip}`;
	}

	make(): boolean {
		const d = this.draft;
		if (this.gen) {
			toast.show('Aspetta o ferma il programma in corso');
			return false;
		}
		if (!d.budget || d.budget < 50) {
			toast.show('Prima dimmi quanto vuoi spendere: inserisci il budget');
			return false;
		}
		if (d.mode === 'auto') {
			const n = diff(d.date, d.end) + 1;
			if (n < 2) return toast.show('Servono almeno due giorni: controlla le date'), false;
			if (n > 60) return toast.show('Al massimo 60 giorni per volta'), false;
			const s = this.#autoStops(n);
			if (typeof s === 'string') return toast.show(s), false;
			d.stops = s;
		} else {
			if (!d.stops.length) return toast.show('Scegli almeno una tappa'), false;
			const bad = d.stops.map((s) => this.feasible(s.s)).find((f) => !f.ok);
			const total = this.draftBand;
			if (bad) return toast.show(bad.message), false;
			if (total && total.min > d.budget + TOLERANCE)
				return toast.show(`Per queste tappe, tra viaggio e alloggio, ti servono almeno ${(Math.ceil(total.min / 50) * 50).toLocaleString('it-IT')} €: togli qualche giorno o una tappa`), false;
		}
		if (this.sample) {
			this.trips = this.trips.filter((t) => t.id !== this.sample);
			this.sample = null;
		}
		const t = build({ ...d, budget: d.budget });
		if (d.mode === 'auto') t.auto = 1;
		t.status = 'generato';
		this.trips.push(t);
		this.cur = t.id;
		const live = this.trip;
		const fit = fitBudget(live, this.costs, this.fromCc);
		this.tab = 'giorni';
		this.di = 0;
		this.ed = -1;
		this.save(live);
		if (!fit.ok && fit.suggestion) toast.show(`Voli e alloggio sforano di circa ${Math.round(fit.over)} €: ${fit.suggestion}`);
		this.enrich(live);
		return true;
	}

	// ---------- Il mio viaggio ----------
	/** Apre una scheda del viaggio corrente: ogni scheda ha il suo indirizzo */
	go(tab: Tab, id = this.trip.id) {
		this.tab = tab;
		return goto(tripHref(id, tab));
	}
	select(id: string) {
		this.cur = id;
		this.di = 0;
		this.ed = -1;
		this.#local();
	}
	setDay(i: number) {
		const t = this.trip;
		this.di = Math.max(0, Math.min(i, t.days.length - 1));
		this.ed = -1;
	}
	rename(name: string) {
		this.trip.name = name.slice(0, 90);
		this.save();
	}
	setStatus(s: TripStatus) {
		this.trip.status = s;
		this.save();
		toast.show(s === 'approvato' ? 'Itinerario approvato: lo trovi in «I miei viaggi»' : 'Stato aggiornato');
	}

	recalc() {
		const t = this.trip,
			u = this.back();
		if (t.budget) fitBudget(t, this.costs, this.fromCc);
		else {
			const e = estimate(t);
			for (const k in e) t.bud[k] = { p: e[k as keyof typeof e], s: t.bud[k]?.s ?? 0 };
		}
		this.save();
		toast.show('Stime aggiornate', u);
	}

	fitToBudget() {
		const t = this.trip;
		if (!t.budget) return toast.show('Questo viaggio non ha un budget: impostalo nella scheda Budget');
		const u = this.back();
		const r = fitBudget(t, this.costs, this.fromCc);
		this.save();
		toast.show(r.ok ? (r.changes.length ? 'Rientrato nel budget: ' + r.changes.join(', ').toLowerCase() : 'Voli e alloggio sono già nel budget') : `Voli e alloggio sforano ancora di ${Math.round(r.over)} €: ${r.suggestion}`, u);
	}

	setBudget(v: number) {
		this.trip.budget = Math.round(num(v, 0, 1e6));
		this.save();
	}

	editItem(k: number) {
		this.ed = k;
	}
	updateItem(field: 'x' | 't' | 'c' | 'k' | 'n', v: string) {
		const a = this.trip.days[this.di].items[this.ed];
		if (!a) return;
		if (field === 'c') a.c = num(v);
		else if (field === 'k') a.k = v as Item['k'];
		else a[field] = v;
		if (field === 'x') {
			delete a.g;
			delete a.w;
		}
		a.me = 1;
		this.save();
	}
	doneItem(to: number) {
		const t = this.trip,
			a = t.days[this.di].items[this.ed];
		if (!a) return;
		if (to !== this.di) {
			t.days[this.di].items.splice(this.ed, 1);
			t.days[to].items.push(a);
			sortD(t.days[to]);
			toast.show('Spostata al giorno ' + (to + 1));
		}
		if (!a.x.trim()) a.x = 'Tempo per voi';
		sortD(t.days[this.di]);
		this.ed = -1;
		this.save();
	}
	deleteItem() {
		const u = this.back();
		this.trip.days[this.di].items.splice(this.ed, 1);
		this.ed = -1;
		this.save();
		toast.show('Attività eliminata', u);
	}
	addItem() {
		const d = this.trip.days[this.di];
		d.items.push({ t: '16:30', k: 'v', x: '', c: 0, n: '', z: '', me: 1 });
		this.ed = d.items.length - 1;
		this.save();
	}
	fillDay() {
		const u = this.back();
		fill(this.trip, [this.trip.days[this.di]]);
		this.save();
		toast.show('Giornata completata', u);
	}
	redoDay() {
		const t = this.trip,
			d = t.days[this.di];
		if (this.#cityOf(d.s)) return this.enrich(t, [d]);
		const u = this.back(),
			old = d.items.filter((i) => i.k !== 't').map((i) => i.x);
		d.items = d.items.filter((i) => i.k === 't');
		fill(t, [d], old);
		this.save();
		toast.show('Giornata rigenerata', u);
	}
	addDay() {
		const t = this.trip,
			u = this.back(),
			d = t.days[this.di],
			n = newDays(d.s, 1)[0];
		if (d.b != null) {
			t.days.splice(this.di, 0, n);
			if (d.a != null) {
				n.a = d.a;
				delete d.a;
				const f = d.items.filter((i) => i.k === 't' && hr(i.t) < 12);
				n.items.push(...f);
				d.items = d.items.filter((i) => !f.includes(i));
			}
		} else {
			t.days.splice(this.di + 1, 0, n);
			this.di++;
		}
		fill(t, [t.days.find((x) => x.u === n.u)!, t.days.find((x) => x.u === d.u)!]);
		this.save();
		toast.show('Giorno aggiunto e completato', u);
	}
	deleteDay() {
		const t = this.trip,
			u = this.back(),
			di = this.di,
			[d] = t.days.splice(di, 1);
		const mv = d.items.filter((i) => i.k === 't'),
			nx = t.days[di],
			pv = t.days[di - 1];
		if (d.b != null && pv) {
			pv.b = 13.5;
			pv.items = pv.items.filter((i) => i.k === 't' || hr(i.t) <= 14);
			pv.items.push(...mv.filter((i) => i.t === '18:00'));
			sortD(pv);
		} else if (mv.length && nx && nx.s === d.s) {
			nx.items = nx.items.filter((i) => i.k === 't');
			nx.items.unshift(...mv);
			if (d.fly) nx.fly = d.fly;
			else delete nx.fly;
			if (d.a != null) nx.a = d.a;
			if (d.fly && t.days[di + 1] && t.days[di + 1].s === d.s) t.days[di + 1].a = 9;
			fill(t, [nx]);
		}
		this.di = Math.min(di, t.days.length - 1);
		this.ed = -1;
		this.save();
		toast.show('Giorno eliminato', u);
	}
	addCity(c: CityHit) {
		const t = this.trip,
			u = this.back(),
			l = t.days[t.days.length - 1],
			ls = l.s;
		l.items = l.items.filter((i) => !(i.k === 't' && i.t === '18:00'));
		delete l.b;
		const ds = newDays(c.id, 3);
		arrive(ds, c.id, dest(ls).n, pt(ls) || fromPt(t), offOf(ls, pt(ls)));
		t.days.push(...ds);
		addReturn(t, ds[2], dest(c.id).n, pt(c.id) || fromPt(t));
		fill(t, [l, ...ds]);
		this.di = t.days.length - 3;
		this.save();
		this.go('giorni');
		toast.show(c.n + ' aggiunta, 3 giorni', u);
	}
	setTripDate(v: string) {
		if (!/^\d{4}-\d\d-\d\d$/.test(v)) return;
		this.trip.date = v;
		this.save();
	}
	setTripPeople(v: number) {
		this.trip.ppl = Math.round(num(v, 1, 20));
		this.save();
	}
	again() {
		if (this.gen) return toast.show('Aspetta o ferma il programma in corso');
		const t = this.trip,
			n = t.days.length;
		const prevMode = this.draft.mode;
		this.draft.mode = 'auto';
		this.draft.date = t.date;
		this.draft.end = iso(day(t.date, n - 1));
		this.draft.budget = t.budget ?? this.draft.budget;
		const s = this.#autoStops(n);
		this.draft.mode = prevMode;
		if (typeof s === 'string') return toast.show(s);
		const u = this.back();
		const o = build({ stops: s, from: t.from, fp: fromPt(t), date: t.date, ppl: t.ppl, style: t.style, budget: t.budget });
		o.id = t.id;
		o.auto = 1;
		o.status = t.status;
		this.trips = this.trips.map((x) => (x.id === t.id ? o : x));
		this.di = 0;
		this.ed = -1;
		this.draft.stops = s;
		const live = this.trip;
		fitBudget(live, this.costs, this.fromCc);
		this.save(live);
		toast.show('Nuova proposta', u);
		this.enrich(live);
	}
	duplicate() {
		const t = clone(this.trip);
		t.id = uid();
		t.name = (t.name + ' (copia)').slice(0, 90);
		t.status = 'bozza';
		this.trips.push(t);
		this.cur = t.id;
		this.save(this.trip);
		toast.show('Viaggio duplicato');
	}
	remove(id = this.trip.id) {
		const t = this.trips.find((x) => x.id === id);
		if (!t) return;
		const was = t.id === this.sample;
		if (this.gen && this.gen.id === t.id) this.gen.ctl.abort();
		this.trips = this.trips.filter((x) => x.id !== t.id);
		if (!was) this.#gone.add(t.id);
		this.#dirty.delete(t.id);
		if (!this.trips.length) {
			const n = build({ ...this.draft, stops: this.draft.stops.length ? this.draft.stops : [{ s: 'lisbona', n: 4 }] });
			this.sample = n.id;
			this.trips = [n];
		}
		this.cur = this.trips[0].id;
		this.di = 0;
		this.ed = -1;
		this.save(null);
		if (!was)
			toast.show('Viaggio eliminato', () => {
				this.trips = this.trips.filter((x) => x.id !== this.sample);
				this.sample = null;
				const o = { ...t, id: uid() };
				this.trips.push(o);
				this.cur = o.id;
				this.save(o);
				this.go(this.tab, o.id);
			});
	}
	togglePack(i: number, ok: boolean) {
		this.trip.pack[i].ok = ok;
		this.save();
	}
	addPack(x: string) {
		const v = x.trim().slice(0, 80);
		if (!v) return;
		this.trip.pack.push({ x: v, ok: false });
		this.save();
	}
	removePack(i: number) {
		const u = this.back();
		this.trip.pack.splice(i, 1);
		this.save();
		toast.show('Oggetto tolto', u);
	}
	setSpent(cat: string, f: 'p' | 's', v: number) {
		const t = this.trip;
		t.bud[cat] = t.bud[cat] || { p: 0, s: 0 };
		t.bud[cat][f] = num(v);
		this.save();
	}

	// ---------- Luoghi reali (OpenStreetMap), alternative, orari, rifinitura AI facoltativa ----------
	/** Coordinate e paese della tappa, per la ricerca dei luoghi */
	#cityOf(id: string): City | null {
		const p = pt(id);
		if (!p) return null;
		const cc = dest(id).cc ?? curatedCountry(id);
		return { lon: p[0], lat: p[1], ...(cc && /^[A-Z]{2}$/.test(cc) ? { cc } : {}) };
	}

	/** Completa i giorni con luoghi reali di OpenStreetMap (gratuito); poi, se attiva, la rifinitura AI */
	async enrich(t: Trip, only?: Day[]) {
		if (this.gen) return toast.show('Sto già preparando un programma');
		const ds = (only || t.days).filter((d) => !d.fly && (only || !d.ai));
		if (!ds.length) return toast.show('Il programma ha già tutti i luoghi');
		const id = t.id,
			ctl = new AbortController();
		this.gen = { id, ctl, done: 0, tot: ds.length, msg: 'Cerco luoghi e ristoranti reali per ' + g$(ds.length) + '. Il programma di base è già pronto qui sotto.' };
		const by = new Map<string, string[]>();
		ds.forEach((d) => by.set(d.s, [...(by.get(d.s) || []), d.u]));
		let err: AiClientError | null = null;
		const live = () => this.trips.find((x) => x.id === id);
		const refined: Day[] = [];
		await Promise.all(
			[...by].map(async ([s, us]) => {
				const city = this.#cityOf(s);
				if (!city) return;
				for (let i = 0; i < us.length && !err; i += 5) {
					const T0 = live();
					if (!T0) return;
					const part = us.slice(i, i + 5).map((u) => T0.days.find((d) => d.u === u)).filter((d): d is Day => !!d);
					if (!part.length) continue;
					const used = T0.days.filter((d) => d.s === s && (d.ai || only)).flatMap((d) => d.items.filter((x) => x.k !== 't' && !x.g).map((x) => x.x));
					try {
						const r = await this.ai.plan(
							{
								city,
								style: T0.style,
								days: part.map((x) => ({ date: iso(day(T0.date, T0.days.indexOf(x))), ...(x.a != null ? { a: x.a } : {}), ...(x.b != null ? { b: x.b } : {}) })),
								used: used.slice(-110),
								allowance: null // cibo e attività sono fuori dal budget: si scelgono in base allo stile
							},
							ctl.signal
						);
						const T1 = live();
						if (!T1) return;
						part.forEach((p, j) => {
							const g = r.giorni[j],
								d = T1.days.find((d) => d.u === p.u);
							if (!g || !d || !g.voci.length) return;
							d.items = [...d.items.filter((x) => x.k === 't' || x.me), ...g.voci.map((v) => ({ ...v }))];
							d.tema = str(g.tema, 70);
							d.ai = 1;
							fill(T1, [d]);
							refined.push(d);
							if (this.gen) this.gen.done++;
						});
						this.save(T1);
					} catch (e) {
						if (!err) err = e instanceof AiClientError ? e : new AiClientError('upstream');
						if (err.code !== 'cancelled') ctl.abort();
						return;
					}
				}
			})
		);
		const ok = this.gen && this.gen.done === this.gen.tot;
		this.gen = null;
		const T2 = live();
		if (T2 && refined.length && !err) this.#refine(T2, refined);
		if (T2?.budget) {
			const f = fitBudget(T2, this.costs, this.fromCc);
			this.save(T2);
			if (!f.ok && f.suggestion && !err) return toast.show(`Programma completo, ma voli e alloggio sforano di circa ${Math.round(f.over)} €: ${f.suggestion}`);
		}
		if (err) toast.show(AI_MESSAGES[(err as AiClientError).code] ?? AI_MESSAGES.upstream);
		else toast.show(ok ? 'Programma completo con luoghi reali' : 'Qualche giorno è rimasto con le idee di base: puoi riprovare');
	}

	/** Rifinitura facoltativa: titoli e consigli. In caso di errore il programma resta com'è, senza avvisi */
	async #refine(t: Trip, days: Day[]) {
		this.refining = { id: t.id, city: inf(t, days[0].s).n, done: 0, tot: days.length };
		try {
			await this.#refineAll(t, days);
		} finally {
			this.refining = null;
		}
	}

	async #refineAll(t: Trip, days: Day[]) {
		for (let i = 0; i < days.length; i += 3) {
			const part = days.slice(i, i + 3);
			const city = inf(t, part[0].s).n;
			const same = part.filter((d) => d.s === part[0].s);
			if (this.refining) Object.assign(this.refining, { city });
			try {
				const r = await this.ai.refine({
					city,
					days: same.map((d) => ({ tema: d.tema ?? '', voci: d.items.filter((x) => x.k !== 't' && !x.g).slice(0, 10).map((x) => ({ t: x.t, x: x.x, k: x.k as 'v' | 'r' | 'e' })) }))
				});
				const live = this.trips.find((x) => x.id === t.id);
				if (!live) return;
				same.forEach((p, j) => {
					const d = live.days.find((x) => x.u === p.u),
						g = r.giorni[j];
					if (!d || !g) return;
					if (g.tema) d.tema = g.tema;
					const voci = d.items.filter((x) => x.k !== 't' && !x.g).slice(0, 10);
					voci.forEach((v, k) => {
						if (g.consigli[k]) v.n = g.consigli[k] + (v.oh ? ' · orari: ' + v.oh.slice(0, 60) : '');
					});
				});
				this.save(live);
				if (this.refining) this.refining.done = Math.min(this.refining.tot, i + part.length);
			} catch {
				return; // AI non configurata, non collegati o limite gratuito: va bene così
			}
		}
	}

	stopGen() {
		this.gen?.ctl.abort();
	}

	async swap(k: number) {
		const t = this.trip,
			di = this.di,
			d = t.days[di],
			it = d.items[k],
			tid = t.id,
			u = this.back();
		if (!it || it.k === 't') return;
		const localSwap = () => {
			const x = d.items.indexOf(it);
			if (x < 0) return;
			d.items.splice(x, 1);
			fill(t, [d], [it.x]);
			this.save();
			toast.show('Voce cambiata', u);
		};
		const city = this.#cityOf(d.s);
		if (!city || it.g) return localSwap();
		toast.show('Cerco un’alternativa vicina…');
		try {
			const r = await this.ai.swap({
				city,
				date: iso(day(t.date, di)),
				item: { x: it.x, k: it.k as 'v' | 'r' | 'e', t: it.t },
				style: t.style,
				avoid: t.days.filter((x) => x.s === d.s).flatMap((x) => x.items.map((i) => i.x)).slice(0, 110)
			});
			const T1 = this.trips.find((x) => x.id === tid),
				d1 = T1 && T1.days.find((x) => x.u === d.u),
				i1 = d1 ? d1.items.findIndex((x) => x.x === it.x && x.t === it.t) : -1;
			if (!r || !d1 || i1 < 0) return localSwap();
			d1.items[i1] = { ...r, t: it.t, k: it.k };
			this.save(T1);
			toast.show('Ora c’è ' + r.x, u);
		} catch {
			localSwap();
		}
	}

	/** Verifica gli orari di apertura (dati OpenStreetMap) all'ora prevista */
	async check() {
		const t = this.trip,
			di = this.di,
			d = t.days[di];
		if (this.gen) return toast.show('Aspetta che finisca il programma');
		const L = d.items.filter((i) => i.k !== 't' && !i.g);
		const city = this.#cityOf(d.s);
		if (!L.length || !city) return toast.show('Non ci sono ancora luoghi con un nome preciso: usa «Completa con luoghi reali»');
		try {
			const r = await this.ai.check({ city, date: iso(day(t.date, di)), items: L.slice(0, 12).map((i) => ({ x: i.x, t: i.t, ...(i.oh ? { oh: i.oh } : {}) })) });
			const T1 = this.trips.find((x) => x.id === t.id),
				d1 = T1 && T1.days.find((x) => x.u === d.u);
			let ok = 0,
				warn = 0;
			r.forEach((o) => {
				const s = L[o.i],
					i = s && d1 && d1.items.find((x) => x.x === s.x && x.t === s.t);
				if (i && o.w) {
					i.w = o.w;
					i.ws = o.s;
					i.wu = i.src ?? '';
					if (o.s === 'ok') ok++;
					if (o.s === 'attenzione') warn++;
				}
			});
			if (T1) this.save(T1);
			toast.show(warn ? `Attenzione: ${warn === 1 ? 'un luogo potrebbe essere chiuso' : warn + ' luoghi potrebbero essere chiusi'} all’ora prevista` : ok ? `Orari controllati: ${ok} aperti` : 'Orari non disponibili: controlla i siti ufficiali');
		} catch (e) {
			const code = e instanceof AiClientError ? e.code : 'upstream';
			toast.show(AI_MESSAGES[code]);
		}
	}

	/** Viaggio del modulo verso il globo: tratte e distanza */
	routeKm() {
		const d = this.draft;
		const p = [d.fp, ...d.stops.map((s) => pt(s.s)).filter((x): x is [number, number] => !!x)];
		const L = p.length > 1 ? [...p, p[0]] : p;
		return L.slice(1).reduce((s, q, i) => s + km(L[i], q), 0);
	}
}

export const app = new AppState();
