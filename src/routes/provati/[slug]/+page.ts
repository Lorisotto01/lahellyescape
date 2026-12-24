import { error } from '@sveltejs/kit';
import { publishedBySlug } from '#lib/services/experiences.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch, params }) => {
	if (!/^[a-z0-9-]{1,90}$/.test(params.slug)) error(404, 'Pagina non trovata');
	const e = await publishedBySlug(fetch, params.slug);
	if (!e) error(404, 'Pagina non trovata');
	return { e };
};
