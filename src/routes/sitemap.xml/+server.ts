// Sitemap delle pagine pubbliche, generata in build con l'indirizzo di PUBLIC_SITE_URL
import { PUBLIC_SITE_URL } from '$app/env/public';
import { D } from '#lib/data/destinations.ts';
import { cityHref } from '#lib/nav.ts';

export const prerender = true;

export function GET() {
	const site = PUBLIC_SITE_URL.replace(/\/$/, '');
	const pages: [string, string][] = [
		['/', '1.0'],
		['/pianifica', '0.9'],
		['/destinazioni', '0.8'],
		...D.map((d): [string, string] => [cityHref(d.id), '0.7']),
		['/privacy', '0.2']
	];
	const xml =
		'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
		pages.map(([p, pr]) => `  <url><loc>${site}${p}</loc><priority>${pr}</priority></url>`).join('\n') +
		'\n</urlset>\n';
	return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
}
