import { describe, expect, it } from 'vitest';
import type { User } from '@supabase/supabase-js';
import { emptyDraft, isEditor, problem, slugify } from './experiences.ts';

const user = (email: string, confirmed = true) => ({ id: 'u', email, email_confirmed_at: confirmed ? '2026-12-24T10:00:00Z' : undefined }) as unknown as User;

describe('isEditor', () => {
	it('accetta solo email confermate del dominio del sito', () => {
		expect(isEditor(user('diva@lahellyescape.it'))).toBe(true);
		expect(isEditor(user('Diva@LaHellyEscape.IT'))).toBe(true);
		expect(isEditor(user('diva@lahellyescape.it', false))).toBe(false);
		expect(isEditor(user('diva@gmail.com'))).toBe(false);
		expect(isEditor(user('diva@lahellyescape.it.evil.com'))).toBe(false);
		expect(isEditor(user('diva@notlahellyescape.it'))).toBe(false);
		expect(isEditor(null)).toBe(false);
	});
});

describe('slugify', () => {
	it('toglie accenti e simboli e aggiunge il suffisso', () => {
		expect(slugify('Trattoria «Da Nennè» a Napoli!', 'ab12')).toBe('trattoria-da-nenne-a-napoli-ab12');
		expect(slugify('   ', 'x1')).toBe('voce-x1');
	});
	it('rispetta il formato accettato dal database', () => {
		const s = slugify('x'.repeat(200));
		expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
		expect(s.length).toBeLessThanOrEqual(90);
	});
});

describe('problem', () => {
	it('chiede titolo, città e riassunto per pubblicare', () => {
		expect(problem(emptyDraft())).toMatch(/titolo/);
		expect(problem({ ...emptyDraft(), title: 'Da Mario' })).toMatch(/città/);
		expect(problem({ ...emptyDraft(), title: 'Da Mario', city: 'Roma' })).toBe('');
		expect(problem({ ...emptyDraft(), title: 'Da Mario', city: 'Roma', status: 'pubblicato' })).toMatch(/riassunto/);
	});
	it('un road trip pubblicato vuole almeno due tappe', () => {
		const rt = { ...emptyDraft('roadtrip'), title: 'Costiera', summary: 'Bello', status: 'pubblicato' as const };
		expect(problem({ ...rt, stops: [{ name: 'Positano', note: '' }] })).toMatch(/due tappe/);
		expect(problem({ ...rt, stops: [{ name: 'Positano', note: '' }, { name: 'Amalfi', note: '' }] })).toBe('');
	});
});
