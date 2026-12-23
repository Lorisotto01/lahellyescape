import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { body, rateLimit } from '#lib/server/guard.ts';
import { SwapReq, swapItem } from '#lib/server/plan.ts';

/** Alternativa reale e vicina per una singola voce */
export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	rateLimit(getClientAddress());
	const input = await body(request, SwapReq);
	try {
		return json({ voce: await swapItem(input) });
	} catch {
		return json({ message: 'places_unavailable' }, { status: 503 });
	}
};
