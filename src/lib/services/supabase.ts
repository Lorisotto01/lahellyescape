// Client Supabase del browser (null se le variabili non sono configurate)
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { browser } from '$app/env';
import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_SCHEMA, PUBLIC_SUPABASE_URL } from '$app/env/public';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Db = SupabaseClient<any, any, any>;
let client: Db | null | undefined;

export function supabase(): Db | null {
	if (!browser) return null;
	if (client === undefined) {
		client =
			PUBLIC_SUPABASE_URL && PUBLIC_SUPABASE_ANON_KEY
				? createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
						db: { schema: PUBLIC_SUPABASE_SCHEMA },
						auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
					})
				: null;
	}
	return client;
}

export const supabaseConfigured = () => !!(PUBLIC_SUPABASE_URL && PUBLIC_SUPABASE_ANON_KEY);

/** Token di accesso dell'utente collegato, per gli endpoint AI */
export async function accessToken(): Promise<string | null> {
	const db = supabase();
	if (!db) return null;
	const { data } = await db.auth.getSession();
	return data.session?.access_token ?? null;
}
