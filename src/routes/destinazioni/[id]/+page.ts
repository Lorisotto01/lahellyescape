import { error } from '@sveltejs/kit';
import { D } from '#lib/data/destinations.ts';
import { publishedList } from '#lib/services/experiences.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, fetch }) => {
	const d = D.find((x) => x.id === params.id);
	if (!d) error(404, 'Destinazione non trovata');
	// voci di «Provati da noi» legate a questa meta (lista vuota se Supabase non risponde)
	return { id: d.id, tried: await publishedList(fetch, { dest: d.id, limit: 6 }) };
};
