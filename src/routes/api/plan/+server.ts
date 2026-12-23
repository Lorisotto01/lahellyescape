import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { body, rateLimit } from '#lib/server/guard.ts';
import { PlanReq, planDays } from '#lib/server/plan.ts';

/** Giorni con luoghi reali (OpenStreetMap) per una tappa: gratuito, senza AI */
export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	rateLimit(getClientAddress());
	const input = await body(request, PlanReq);
	try {
		return json(await planDays(input));
	} catch {
		return json({ message: 'places_unavailable' }, { status: 503 });
	}
};
