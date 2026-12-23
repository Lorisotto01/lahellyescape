// PlannerService: luoghi reali (OpenStreetMap, gratuito) + rifinitura AI facoltativa.
// Sostituisce window.claude.use('sample') della versione statica.
import { accessToken } from './supabase.ts';

export type AiCode = 'not_logged' | 'rate_limited' | 'unavailable' | 'places_unavailable' | 'invalid_output' | 'upstream' | 'cancelled' | 'network' | 'bad_request';
export class AiClientError extends Error {
	constructor(public code: AiCode) {
		super(code);
	}
}

export type City = { lat: number; lon: number; cc?: string };
export type AiItem = { t: string; k: 'v' | 'r' | 'e'; x: string; z: string; n: string; c: number; h: number; src?: string; oh?: string };
export type PlanRequest = { city: City; style: number; days: { date: string; a?: number; b?: number }[]; used: string[]; allowance: number | null };
export type PlanResponse = { giorni: { tema: string; voci: AiItem[] }[]; luoghi: number };
export type SwapRequest = { city: City; date: string; item: { x: string; k: 'v' | 'r' | 'e'; t: string }; style: number; avoid: string[] };
export type CheckRequest = { city: City; date: string; items: { x: string; t: string; oh?: string }[] };
export type CheckResult = { i: number; s: 'ok' | 'attenzione' | 'ignoto'; w: string; u: string };
export type RefineRequest = { city: string; days: { tema: string; voci: { t: string; x: string; k: 'v' | 'r' | 'e' }[] }[] };
export type RefineResponse = { giorni: { tema: string; consigli: string[] }[] };

export interface PlannerService {
	plan(r: PlanRequest, signal?: AbortSignal): Promise<PlanResponse>;
	swap(r: SwapRequest, signal?: AbortSignal): Promise<AiItem | null>;
	check(r: CheckRequest, signal?: AbortSignal): Promise<CheckResult[]>;
	refine(r: RefineRequest, signal?: AbortSignal): Promise<RefineResponse>;
}

async function call<T>(path: string, payload: unknown, signal?: AbortSignal, auth = false): Promise<T> {
	const token = auth ? await accessToken() : null;
	let res: Response;
	try {
		res = await fetch(path, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
			body: JSON.stringify(payload),
			signal
		});
	} catch (e) {
		throw new AiClientError(e instanceof DOMException && e.name === 'AbortError' ? 'cancelled' : 'network');
	}
	if (!res.ok) {
		const b = await res.json().catch(() => ({}));
		throw new AiClientError((b?.message as AiCode) || (res.status === 429 ? 'rate_limited' : 'upstream'));
	}
	return res.json();
}

export const httpPlanner: PlannerService = {
	plan: (r, signal) => call<PlanResponse>('/api/plan', r, signal),
	swap: async (r, signal) => (await call<{ voce: AiItem | null }>('/api/plan/swap', r, signal)).voce,
	check: async (r, signal) => (await call<{ results: CheckResult[] }>('/api/plan/check', r, signal)).results,
	refine: (r, signal) => call<RefineResponse>('/api/ai/refine', r, signal, true)
};

export const AI_MESSAGES: Record<AiCode, string> = {
	not_logged: 'Accedi per i consigli extra: il programma con luoghi reali è comunque pronto.',
	rate_limited: 'Troppe richieste in poco tempo: riprova tra un minuto.',
	unavailable: 'Servizio non disponibile: resta il programma di base.',
	places_unavailable: 'Il servizio delle mappe è occupato: resta il programma di base, riprova con «Completa con luoghi reali».',
	invalid_output: 'Risposta non utilizzabile: riprova.',
	upstream: 'Non sono riuscito a completare tutto: riprova con «Completa con luoghi reali».',
	cancelled: 'Fermato: i giorni già pronti restano.',
	network: 'Connessione assente: resta il programma di base.',
	bad_request: 'Richiesta non valida.'
};
