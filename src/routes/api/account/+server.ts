// Eliminazione dell'account (diritto alla cancellazione, GDPR art. 17).
// Profilo, viaggi e quota AI hanno «on delete cascade» su auth.users: spariscono con l'utente.
import { error, json } from '@sveltejs/kit';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_SERVICE_ROLE_KEY } from '$app/env/private';
import { PUBLIC_SUPABASE_URL } from '$app/env/public';
import { rateLimit } from '#lib/server/guard.ts';
import type { RequestHandler } from './$types';

export const DELETE: RequestHandler = async ({ request, getClientAddress }) => {
	rateLimit('account:' + getClientAddress(), 5, 60000);
	if (!PUBLIC_SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) error(503, 'unavailable');
	const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
	if (!token) error(401, 'not_logged');
	const admin = createClient(PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
	// l'utente si ricava dal suo token: nessun id preso dal corpo della richiesta
	const { data, error: uErr } = await admin.auth.getUser(token);
	if (uErr || !data.user) error(401, 'not_logged');
	const { error: dErr } = await admin.auth.admin.deleteUser(data.user.id);
	if (dErr) error(502, 'delete_failed');
	return json({ ok: true });
};
