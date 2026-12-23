// Illustrazioni SVG delle mete (porting di ART/PAL/art() di legacy/app.js): segnaposto e ripiego per le foto
import { D } from '#lib/data/destinations.ts';
import type { Destination, Scene } from '#lib/domain/types.ts';

const PAL = [['#f3d3dc','#dba0b3','#a84f70','#4f0f2b'],['#f2d9cf','#dfa9a8','#a5506a','#480d28'],['#ead0dc','#cc97b2','#8e4069','#3f0c2a']];
const ART: Record<Scene, (p: string[]) => string> = {
 city:p=>`<path d="M0 200V118h34V92h30v26h22V64h34v54h26V100h40v-50l14-18 14 18v68h26V84h36v34h30v-16h40V200z" fill="${p[1]}"/><path d="M0 200v-48h50v-28h38v28h30v-44h42v60h36v-34h44v26h40v-40h34v40h46v40z" fill="${p[2]}"/><path d="M62 134h6v8h-6zm14 0h6v8h-6zm54-14h6v8h-6zm14 14h6v8h-6zm78 10h6v8h-6zm66-14h6v8h-6z" fill="#e8c78d"/>`,
 sea:p=>`<path d="M0 124q60-46 120-16t100-10q60-22 140 26v76H0z" fill="${p[1]}"/><path d="M0 128h360v72H0z" fill="${p[2]}"/><path d="M40 146h70M150 140h50M230 152h80M90 164h60" stroke="${p[0]}" stroke-width="4" stroke-linecap="round"/><path d="M0 200q90-46 200-24t160-6v30z" fill="${p[0]}"/><path d="M286 184q-4-50 12-88" stroke="${p[3]}" stroke-width="7" fill="none"/><path d="M298 96q-34-20-56 8 30-10 56-8-30 4-38 36 18-28 38-36 26 2 38 34-2-36-38-34 24-18 50 0-20-30-50 0z" fill="${p[3]}"/>`,
 mount:p=>`<path d="M-20 200 90 70l60 70 80-110 150 170z" fill="${p[1]}"/><path d="m230 30 40 46-22-6-14 16-14-18-16 8zM90 70l26 30-16-4-10 12-10-12-14 4z" fill="#fff"/><path d="m230 30 150 170H260z" fill="${p[2]}" fill-opacity=".45"/><path d="M0 200v-32q90-40 180-8t180-14v54z" fill="${p[3]}"/>`,
 desert:p=>`<path d="m60 160 80-94 80 94z" fill="${p[1]}"/><path d="m140 66 80 94h-60z" fill="${p[2]}"/><path d="m210 160 52-60 52 60z" fill="${p[1]}"/><path d="m262 100 52 60h-38z" fill="${p[2]}"/><path d="M0 152q100-30 190 6t170-10v52H0z" fill="${p[2]}"/><path d="M0 184q120-40 220-10t140 0v26H0z" fill="${p[3]}"/>`,
 temple:p=>`<path d="M0 150q80-60 180-30t180-10v90H0z" fill="${p[1]}"/><path d="M118 92q62-8 124 0l12-16q-74 14-148 0zM132 122h96v-10h-96zM140 74q40-6 80 0l10-14q-50 10-100 0zM150 58q30-4 60 0l-30-32z" fill="${p[3]}"/><path d="M142 92h12v88h-12zM206 92h12v88h-12zM172 74h16v18h-16z" fill="${p[2]}"/><path d="M0 200v-22q180-20 360 0v22z" fill="${p[3]}"/>`,
 dome:p=>`<path d="M0 150q90-34 180-8t180-12v70H0z" fill="${p[1]}"/><path d="M110 180v-54h140v54zM124 126q0-56 56-62 56 6 56 62zM177 44h6v24h-6z" fill="${p[2]}"/><path d="M180 64q56 6 56 62h14v54h-50V126q4-40-20-62z" fill="${p[3]}" fill-opacity=".4"/><path d="M78 180V76l8-20 8 20v104zM266 180V76l8-20 8 20v104zM168 180v-26q12-20 24 0v26z" fill="${p[3]}"/><path d="M0 200v-22h360v22z" fill="${p[3]}"/>`
};

/** SVG della meta (contenuto statico generato dall'app, nessun dato dell'utente) */
export function art(d: Destination): string {
	const i = Math.max(0, D.indexOf(d));
	const j = D.slice(0, i).filter((x) => x.s === d.s).length,
		p = PAL[(j + d.s.length) % 3];
	return `<svg viewBox="0 0 360 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 0h360v200H0z" fill="${p[0]}"/><circle cx="${[112, 250, 215][(j + i) % 3]}" cy="48" r="24" fill="#e8c78d"/>${ART[d.s](p)}</svg>`;
}
