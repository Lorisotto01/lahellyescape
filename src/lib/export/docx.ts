// Export Word (.docx) generato nel browser con la libreria docx, nello stile del sito (Bodoni/Jost, bordeaux e oro)
import type { Trip } from '#lib/domain/types.ts';
import { day, eur, fmt, g$ } from '#lib/domain/util.ts';
import { KN } from '#lib/data/destinations.ts';
import { budgetRows, budgetTotal, dayTheme, dayTitle } from './text.ts';

const WINE = '6D1238',
	GOLD = 'A5773A',
	SOFT = '7D4A60';

export async function tripDocx(t: Trip): Promise<Blob> {
	const { AlignmentType, BorderStyle, Document, ExternalHyperlink, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } = await import('docx');
	const serif = 'Bodoni Moda',
		sans = 'Jost';
	const p = (text: string, o: { bold?: boolean; color?: string; size?: number; font?: string; italics?: boolean } = {}) =>
		new TextRun({ text, bold: o.bold, color: o.color, size: o.size, font: o.font ?? sans, italics: o.italics });
	const rule = () => new Paragraph({ border: { bottom: { color: GOLD, style: BorderStyle.SINGLE, size: 6, space: 4 } }, spacing: { after: 160 } });

	const end = day(t.date, t.days.length - 1);
	const children: (InstanceType<typeof Paragraph> | InstanceType<typeof Table>)[] = [
		new Paragraph({ children: [p('LaHellyEscape', { color: GOLD, size: 22, font: serif })] }),
		new Paragraph({ heading: HeadingLevel.TITLE, children: [p(t.name || 'Il mio viaggio', { color: WINE, size: 56, font: serif })] }),
		new Paragraph({
			children: [
				p(
					`${fmt(day(t.date), { day: 'numeric', month: 'long' })} – ${fmt(end, { day: 'numeric', month: 'long', year: 'numeric' })} · ${g$(t.days.length)} · ${g$(t.ppl, 'persona', 'persone')} · da ${t.from}`,
					{ color: SOFT, size: 22 }
				)
			]
		}),
		rule()
	];

	t.days.forEach((d, i) => {
		children.push(
			new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 80 }, children: [p(`Giorno ${i + 1} · ${dayTheme(t, i)}`, { color: WINE, size: 32, font: serif })] }),
			new Paragraph({ spacing: { after: 120 }, children: [p(dayTitle(t, i), { color: GOLD, size: 20 })] })
		);
		for (const a of d.items) {
			children.push(
				new Paragraph({
					spacing: { after: 40 },
					children: [
						p((a.t || '--:--') + '   ', { bold: true, color: WINE, size: 22, font: serif }),
						p(a.x || 'Senza nome', { bold: true, size: 22 }),
						p(`  · ${KN[a.k] || KN.v}${a.z ? ', ' + a.z : ''}${a.c ? ' · ' + eur(a.c) + ' a testa' : ''}`, { color: SOFT, size: 20 })
					]
				})
			);
			if (a.n) children.push(new Paragraph({ indent: { left: 720 }, spacing: { after: 80 }, children: [p(a.n, { italics: true, color: SOFT, size: 20 })] }));
			if (a.w)
				children.push(
					new Paragraph({
						indent: { left: 720 },
						spacing: { after: 80 },
						children: [
							p((a.ws === 'attenzione' ? 'Attenzione: ' : a.ws === 'ok' ? 'Verificato: ' : '') + a.w + ' ', { size: 18 }),
							...(a.wu ? [new ExternalHyperlink({ link: a.wu, children: [p('Fonte', { color: WINE, size: 18 })] })] : [])
						]
					})
				);
		}
	});

	const rows = budgetRows(t);
	children.push(
		rule(),
		new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { after: 120 }, children: [p('Budget previsto', { color: WINE, size: 32, font: serif })] }),
		new Table({
			width: { size: 100, type: WidthType.PERCENTAGE },
			rows: [
				...rows.map(
					(r) =>
						new TableRow({
							children: [
								new TableCell({ children: [new Paragraph({ children: [p(r.n, { size: 20 })] })] }),
								new TableCell({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [p(eur(r.p), { size: 20 })] })] })
							]
						})
				),
				new TableRow({
					children: [
						new TableCell({ children: [new Paragraph({ children: [p('Totale', { bold: true, size: 22 })] })] }),
						new TableCell({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [p(eur(budgetTotal(t)), { bold: true, size: 22, color: WINE })] })] })
					]
				})
			]
		})
	);
	if (t.budget) children.push(new Paragraph({ spacing: { before: 120 }, children: [p(`Budget indicato: ${eur(t.budget)}, voli inclusi.`, { color: SOFT, size: 20 })] }));
	children.push(
		new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 120 }, children: [p('Valigia', { color: WINE, size: 32, font: serif })] }),
		...t.pack.map((x) => new Paragraph({ children: [p((x.ok ? '☑ ' : '☐ ') + x.x, { size: 20 })] })),
		rule(),
		new Paragraph({
			children: [p('Stime indicative: verifica prezzi, orari, documenti e sicurezza (viaggiaresicuri.it) prima di partire. Il sito non vende né prenota nulla.', { color: SOFT, size: 16 })]
		})
	);

	const doc = new Document({ creator: 'LaHellyEscape', title: t.name, styles: { default: { document: { run: { font: sans, size: 22 } } } }, sections: [{ children }] });
	return Packer.toBlob(doc);
}

export function download(blob: Blob, name: string) {
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = name;
	document.body.append(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export const fileName = (t: Trip, ext: string) =>
	(t.name || 'viaggio').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 60) + '.' + ext;
