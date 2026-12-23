import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { body, rateLimit } from '#lib/server/guard.ts';
import { CheckReq, checkItems } from '#lib/server/plan.ts';

/** Verifica degli orari di apertura (dati OpenStreetMap) */
export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	rateLimit(getClientAddress(), 60);
	const input = await body(request, CheckReq);
	return json({ results: checkItems(input) });
};
