// Rifinitura facoltativa con un'AI gratuita tramite API compatibile OpenAI (Groq, OpenRouter, …).
// Non sceglie i luoghi (arrivano da OpenStreetMap): scrive solo il titolo della giornata e un consiglio breve per voce.
// Disattivata se AI_BASE_URL / AI_API_KEY / AI_MODEL non sono impostate.
import { z } from 'zod';
import { AI_API_KEY, AI_BASE_URL, AI_MODEL } from '$app/env/private';

export const aiConfigured = () => !!(AI_BASE_URL && AI_API_KEY && AI_MODEL);

export class AiError extends Error {
	constructor(public code: 'unavailable' | 'rate_limited' | 'invalid_output' | 'upstream', message: string) {
		super(message);
	}
}

export const RefineIn = z.object({
	city: z.string().min(1).max(80),
	days: z
		.array(z.object({ tema: z.string().max(80), voci: z.array(z.object({ t: z.string().max(5), x: z.string().max(160), k: z.enum(['v', 'r', 'e']) })).max(10) }))
		.min(1)
		.max(3)
});
const RefineOut = z.object({
	giorni: z.array(z.object({ tema: z.string(), consigli: z.array(z.string()) }))
});
export type RefineResult = { giorni: { tema: string; consigli: string[] }[] };

const SYSTEM = `Sei l'assistente di LaHellyEscape, sito italiano di itinerari. Ricevi un programma con luoghi reali già scelti.
Per ogni giornata scrivi un titolo evocativo di massimo 6 parole e, per ogni voce nello stesso ordine, un consiglio pratico di massimo 16 parole.
Non aggiungere, togliere o rinominare luoghi. Non inventare prezzi o orari. Scrivi in italiano, tono asciutto.
Rispondi solo con JSON: {"giorni":[{"tema":"...","consigli":["...", "..."]}]}`;

const str = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

export async function refine(r: z.infer<typeof RefineIn>, signal?: AbortSignal): Promise<RefineResult> {
	if (!aiConfigured()) throw new AiError('unavailable', 'AI non configurata');
	const user = `Città: ${r.city}\n` + r.days.map((d, i) => `Giorno ${i + 1}:\n` + d.voci.map((v) => `- ${v.t} ${v.x}`).join('\n')).join('\n');
	let res: Response;
	try {
		res = await fetch(AI_BASE_URL!.replace(/\/$/, '') + '/chat/completions', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${AI_API_KEY}` },
			body: JSON.stringify({
				model: AI_MODEL,
				messages: [
					{ role: 'system', content: SYSTEM },
					{ role: 'user', content: user }
				],
				response_format: { type: 'json_object' },
				// spazio per il ragionamento dei modelli che pensano prima di rispondere
				max_tokens: 6000
			}),
			// sotto il limite di 60 s delle funzioni Netlify
			signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(55000)]) : AbortSignal.timeout(55000)
		});
	} catch {
		throw new AiError('upstream', 'AI non raggiungibile');
	}
	if (res.status === 429) throw new AiError('rate_limited', 'Limite gratuito raggiunto');
	if (!res.ok) throw new AiError('upstream', `AI HTTP ${res.status}`);
	const body = await res.json().catch(() => null);
	const text: unknown = body?.choices?.[0]?.message?.content;
	if (typeof text !== 'string') throw new AiError('invalid_output', 'Risposta vuota');
	let parsed: unknown;
	try {
		parsed = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
	} catch {
		throw new AiError('invalid_output', 'JSON non valido');
	}
	const out = RefineOut.safeParse(parsed);
	if (!out.success) throw new AiError('invalid_output', 'Formato non valido');
	return {
		giorni: out.data.giorni.slice(0, r.days.length).map((g, i) => ({
			tema: str(g.tema, 70),
			consigli: r.days[i].voci.map((_, j) => str(g.consigli[j], 220))
		}))
	};
}
