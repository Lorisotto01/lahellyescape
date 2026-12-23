// Salvataggio dei viaggi: sempre nel browser (chiave «lahelly1», compatibile con la versione statica)
// e, con utente collegato, nella tabella lahelly.trips.
import type { Trip, TripStatus } from '#lib/domain/types.ts';
import { clone } from '#lib/domain/util.ts';
import type { Db } from './supabase.ts';

export const LOCAL_KEY = 'lahelly1';

export type LocalState = { trips: Trip[]; cur: string | null; dirty: string[]; gone: string[] };

export function readLocal(): LocalState {
	try {
		const s = JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}');
		return { trips: Array.isArray(s.trips) ? s.trips : [], cur: s.cur ?? null, dirty: s.dirty ?? [], gone: s.gone ?? [] };
	} catch {
		return { trips: [], cur: null, dirty: [], gone: [] };
	}
}

export function writeLocal(s: LocalState): boolean {
	try {
		localStorage.setItem(LOCAL_KEY, JSON.stringify(s));
		return true;
	} catch {
		return false;
	}
}

export interface TripRepository {
	list(): Promise<Trip[]>;
	save(t: Trip): Promise<void>;
	remove(id: string): Promise<void>;
}

/** Repository su Supabase: una riga per viaggio, il programma completo in `data` */
export class SupabaseTrips implements TripRepository {
	constructor(private db: Db) {}

	async list(): Promise<Trip[]> {
		const { data, error } = await this.db.from('trips').select('client_id, status, data').order('updated_at', { ascending: false }).limit(200);
		if (error) throw error;
		return (data ?? [])
			.filter((r) => r.data && Array.isArray(r.data.days) && r.data.days.length && r.data.bud)
			.map((r) => ({ ...r.data, id: r.client_id, status: r.status as TripStatus }));
	}

	async save(t: Trip): Promise<void> {
		const plain = clone(t);
		const row = {
			client_id: t.id,
			name: (t.name || '').slice(0, 90),
			status: t.status ?? 'generato',
			budget_eur: t.budget ?? null,
			style: t.style,
			depart_date: /^\d{4}-\d\d-\d\d$/.test(t.date) ? t.date : null,
			days: Math.min(90, Math.max(1, t.days.length)),
			people: t.ppl,
			origin: (t.from || '').slice(0, 120),
			data: plain
		};
		const { error } = await this.db.from('trips').upsert(row, { onConflict: 'user_id,client_id' });
		if (error) throw error;
	}

	async remove(id: string): Promise<void> {
		const { error } = await this.db.from('trips').delete().eq('client_id', id);
		if (error) throw error;
	}
}
