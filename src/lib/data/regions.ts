// Macro-aree basate sulle sottoregioni UN M49, con nomi italiani.
// Condiviso tra l'app (stima offline) e scripts/gen-reference-seed.ts (seed del DB).

export type Region = { code: string; name: string; continent: string; countries: string };

export const REGIONS: Region[] = [
	{ code: 'eu-n', name: 'Europa settentrionale', continent: 'Europa', countries: 'AX DK EE FI FO GB GG IE IM IS JE LT LV NO SE SJ' },
	{ code: 'eu-w', name: 'Europa occidentale', continent: 'Europa', countries: 'AT BE CH DE FR LI LU MC NL' },
	{ code: 'eu-s', name: 'Europa meridionale', continent: 'Europa', countries: 'AD AL BA ES GI GR HR IT ME MK MT PT RS SI SM VA XK' },
	{ code: 'eu-e', name: 'Europa orientale', continent: 'Europa', countries: 'BG BY CZ HU MD PL RO RU SK UA' },
	{ code: 'as-w', name: 'Medio Oriente e Caucaso', continent: 'Asia', countries: 'AE AM AZ BH CY GE IL IQ JO KW LB OM PS QA SA SY TR YE' },
	{ code: 'as-c', name: 'Asia centrale', continent: 'Asia', countries: 'KG KZ TJ TM UZ' },
	{ code: 'as-s', name: 'Asia meridionale', continent: 'Asia', countries: 'AF BD BT IN IR LK MV NP PK' },
	{ code: 'as-e', name: 'Asia orientale', continent: 'Asia', countries: 'CN HK JP KP KR MN MO TW' },
	{ code: 'as-se', name: 'Sud-est asiatico', continent: 'Asia', countries: 'BN ID KH LA MM MY PH SG TH TL VN' },
	{ code: 'af-n', name: 'Nord Africa', continent: 'Africa', countries: 'DZ EG EH LY MA SD TN' },
	{ code: 'af-w', name: 'Africa occidentale', continent: 'Africa', countries: 'BF BJ CI CV GH GM GN GW LR ML MR NE NG SH SL SN TG' },
	{ code: 'af-c', name: 'Africa centrale', continent: 'Africa', countries: 'AO CD CF CG CM GA GQ ST TD' },
	{ code: 'af-e', name: 'Africa orientale', continent: 'Africa', countries: 'BI DJ ER ET IO KE KM MG MU MW MZ RE RW SC SO SS TF TZ UG YT ZM ZW' },
	{ code: 'af-s', name: 'Africa australe', continent: 'Africa', countries: 'BW LS NA SZ ZA' },
	{ code: 'am-n', name: 'Nord America', continent: 'Nord America', countries: 'BM CA GL PM UM US' },
	{ code: 'am-c', name: 'America centrale', continent: 'Nord America', countries: 'BZ CR GT HN MX NI PA SV' },
	{ code: 'am-car', name: 'Caraibi', continent: 'Nord America', countries: 'AG AI AW BB BL BQ BS CU CW DM DO GD GP HT JM KN KY LC MF MQ MS PR SX TC TT VC VG VI' },
	{ code: 'am-s', name: 'Sud America', continent: 'Sud America', countries: 'AR BO BR BV CL CO EC FK GF GS GY PE PY SR UY VE' },
	{ code: 'oc-au', name: 'Australia e Nuova Zelanda', continent: 'Oceania', countries: 'AU CC CX HM NF NZ' },
	{ code: 'oc-p', name: 'Isole del Pacifico', continent: 'Oceania', countries: 'AS CK FJ FM GU KI MH MP NC NR NU PF PG PN PW SB TK TO TV VU WF WS' },
	{ code: 'an', name: 'Antartide', continent: 'Antartide', countries: 'AQ' }
];

const BY_COUNTRY = new Map<string, string>();
for (const r of REGIONS) for (const cc of r.countries.split(' ')) BY_COUNTRY.set(cc, r.code);

/** Codice della macro-area di un paese ISO 3166-1 alpha-2 (fallback: Europa meridionale). */
export const regionOf = (cc: string | undefined | null): string => BY_COUNTRY.get(String(cc || '').toUpperCase()) ?? 'eu-s';
export const regionInfo = (code: string): Region | undefined => REGIONS.find((r) => r.code === code);
