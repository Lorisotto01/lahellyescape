import { error } from '@sveltejs/kit';
import { D } from '#lib/data/destinations.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const d = D.find((x) => x.id === params.id);
	if (!d) error(404, 'Destinazione non trovata');
	return { id: d.id };
};
