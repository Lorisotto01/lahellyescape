import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { RefineIn, refine } from '#lib/server/ai.ts';
import { aiFailure, authorizeAi, body } from '#lib/server/guard.ts';

/** Rifinitura facoltativa (titoli e consigli) con un'AI gratuita compatibile OpenAI */
export const POST: RequestHandler = async ({ request }) => {
	await authorizeAi(request);
	const input = await body(request, RefineIn);
	try {
		return json(await refine(input, request.signal));
	} catch (e) {
		return aiFailure(e);
	}
};
