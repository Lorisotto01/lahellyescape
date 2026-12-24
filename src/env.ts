import { defineEnvVars } from '@sveltejs/kit/env';

// Tutte le variabili sono facoltative: senza Supabase l'app salva nel browser,
// i luoghi arrivano da OpenStreetMap, l'AI è solo una rifinitura facoltativa. Vedi .env.example.
const optional = (v: string | undefined) => (v && v.trim() ? v.trim() : undefined);
const url = (v: string | undefined) => {
	const s = optional(v);
	if (s === undefined) return undefined;
	if (!/^https?:\/\/[^\s]+$/.test(s)) throw new Error('deve essere un URL http(s)');
	return s.replace(/\/$/, '');
};
const int = (fallback: number) => (v: string | undefined) => {
	const s = optional(v);
	if (s === undefined) return fallback;
	const n = Number(s);
	if (!Number.isInteger(n) || n < 0) throw new Error('deve essere un intero ≥ 0');
	return n;
};

export const variables = defineEnvVars({
	PUBLIC_SUPABASE_URL: {
		public: true,
		schema: url,
		description: 'URL del progetto Supabase (https://<ref>.supabase.co)'
	},
	PUBLIC_SUPABASE_ANON_KEY: {
		public: true,
		schema: optional,
		description: 'Chiave pubblica (anon / publishable) di Supabase: protetta dalle policy RLS'
	},
	PUBLIC_SUPABASE_SCHEMA: {
		public: true,
		schema: (v) => optional(v) ?? 'lahelly',
		description: 'Schema del DB (deve essere tra gli "Exposed schemas" delle impostazioni API)'
	},
	PUBLIC_SITE_URL: {
		public: true,
		schema: (v) => url(v) ?? 'http://localhost:5173',
		description: 'URL pubblico del sito, usato per i link di conferma email e per la SEO'
	},
	PUBLIC_POWERED_BY_URL: {
		public: true,
		schema: (v) => url(v) ?? 'https://sottolab.it',
		description: 'Link a sottolab nella sezione di ringraziamento e nel footer'
	},
	OVERPASS_URLS: {
		schema: (v) => optional(v) ?? 'https://overpass-api.de/api/interpreter,https://overpass.kumi.systems/api/interpreter,https://overpass.private.coffee/api/interpreter',
		description: 'Server Overpass (OpenStreetMap) separati da virgola, provati in ordine'
	},
	AI_BASE_URL: {
		schema: url,
		description: 'Facoltativa: base URL di un\'API compatibile OpenAI gratuita (es. https://api.groq.com/openai/v1)'
	},
	AI_API_KEY: {
		schema: optional,
		description: 'Facoltativa: chiave del provider AI (solo server)'
	},
	AI_MODEL: {
		schema: optional,
		description: 'Facoltativa: modello del provider AI'
	},
	AI_DAILY_LIMIT: {
		schema: int(40),
		description: 'Chiamate AI al giorno per utente registrato'
	},
	SUPABASE_SERVICE_ROLE_KEY: {
		schema: optional,
		description: 'Chiave service role: solo server e script di seed, mai nel browser'
	}
});
