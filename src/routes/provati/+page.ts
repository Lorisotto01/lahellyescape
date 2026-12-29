import { isKind } from '#lib/domain/experiences.ts';
import { publishedList } from '#lib/services/experiences.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch, url }) => {
	const t = url.searchParams.get('tipo');
	const kind = isKind(t) ? t : undefined;
	return { kind, items: await publishedList(fetch, { kind }) };
};
