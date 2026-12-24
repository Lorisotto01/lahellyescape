// Matcher dei parametri di route: le schede del viaggio sono sottopagine /viaggio/[id]/[scheda]
import { defineParams } from '@sveltejs/kit/params';

export const TABS = ['giorni', 'luoghi', 'tavola', 'prenota', 'budget', 'valigia'] as const;
export type TabName = (typeof TABS)[number];

export const params = defineParams({
	tab: (p: string): TabName | undefined => (TABS as readonly string[]).includes(p) ? (p as TabName) : undefined
});
