// Protezione degli endpoint: limite di richieste per IP (luoghi) e utente registrato + quota (AI facoltativa).
import { error, json } from '@sveltejs/kit';
import { createClient } from '@supabase/supabase-js';
import { dev } from '$app/env';
import { AI_DAILY_LIMIT } from '$app/env/private';
import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_SCHEMA, PUBLIC_SUPABASE_URL } from '$app/env/public';
import type { ZodType, z } from 'zod';
import { AiError, aiConfigured } from './ai.ts';

// Finestra mobile semplice in memoria (per istanza): basta a proteggere Overpass da abusi
const hits = new Map<string, number[]>();
export function rateLimit(ip: string, max = 30, windowMs = 60000) {
	const now = Date.now();
	const list = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
	if (list.length >= max) error(429, 'rate_limited');
	list.push(now);
	hits.set(ip, list);
	if (hits.size > 5000) hits.clear();
}

/** AI: utente registrato e quota giornaliera (senza Supabase solo in sviluppo) */
export async function authorizeAi(request: Request) {
	if (!aiConfigured()) error(503, 'unavailable');
	if (!PUBLIC_SUPABASE_URL || !PUBLIC_SUPABASE_ANON_KEY) {
		if (dev) return;
		error(503, 'unavailable');
	}
	const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
	if (!token) error(401, 'not_logged');
	const db = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
		db: { schema: PUBLIC_SUPABASE_SCHEMA },
		global: { headers: { Authorization: `Bearer ${token}` } },
		auth: { persistSession: false, autoRefreshToken: false }
	});
	const { data: user, error: uErr } = await db.auth.getUser(token);
	if (uErr || !user?.user) error(401, 'not_logged');
	const { data: ok, error: qErr } = await db.rpc('consume_ai_quota', { p_limit: AI_DAILY_LIMIT });
	if (qErr) error(503, 'unavailable');
	if (!ok) error(429, 'rate_limited');
}

/** Legge e valida il corpo JSON (massimo 64 KB) */
export async function body<T extends ZodType>(request: Request, schema: T): Promise<z.infer<T>> {
	const len = Number(request.headers.get('content-length') || 0);
	if (len > 65536) error(413, 'too_large');
	const raw = await request.text();
	if (raw.length > 65536) error(413, 'too_large');
	let data: unknown;
	try {
		data = JSON.parse(raw);
	} catch {
		error(400, 'bad_request');
	}
	const r = schema.safeParse(data);
	if (!r.success) error(400, 'bad_request');
	return r.data;
}

export function aiFailure(e: unknown) {
	if (e instanceof AiError) return json({ message: e.code }, { status: e.code === 'rate_limited' ? 429 : e.code === 'unavailable' ? 503 : 502 });
	throw e;
}
