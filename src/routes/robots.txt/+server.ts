// Indicazioni per i motori di ricerca: pagine private e API escluse, posizione della sitemap
import { PUBLIC_SITE_URL } from '$app/env/public';

export const prerender = true;

export function GET() {
	const site = PUBLIC_SITE_URL.replace(/\/$/, '');
	const body = ['User-agent: *', 'Allow: /', 'Disallow: /api/', 'Disallow: /viaggio', 'Disallow: /viaggi', 'Disallow: /profilo', 'Disallow: /redazione', 'Disallow: /nuova-password', 'Disallow: /conferma-email', '', `Sitemap: ${site}/sitemap.xml`, ''].join('\n');
	return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
