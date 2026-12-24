// Sitemap delle pagine pubbliche con l'indirizzo di PUBLIC_SITE_URL.
// Generata a ogni richiesta (con cache di un'ora) per includere le nuove voci di «Provati da noi» senza rifare il deploy.
import { PUBLIC_SITE_URL } from '$app/env/public';
import { D } from '#lib/data/destinations.ts';
import { cityHref } from '#lib/nav.ts';
import { publishedList } from '#lib/services/experiences.ts';
import type { RequestHandler } from './$types';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export const GET: RequestHandler = async ({ fetch }) => {
	const site = PUBLIC_SITE_URL.replace(/\/$/, '');
	const tried = await publishedList(fetch, { limit: 500 });
	const pages: [string, string, string?][] = [
		['/', '1.0'],
		['/pianifica', '0.9'],
		['/destinazioni', '0.8'],
		...D.map((d): [string, string] => [cityHref(d.id), '0.7']),
		['/provati', '0.7'],
		...tried.map((e): [string, string, string] => ['/provati/' + e.slug, '0.6', e.updated_at.slice(0, 10)]),
		['/privacy', '0.2']
	];
	const xml =
		'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
		pages.map(([p, pr, mod]) => `  <url><loc>${esc(site + p)}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ''}<priority>${pr}</priority></url>`).join('\n') +
		'\n</urlset>\n';
	return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
};
