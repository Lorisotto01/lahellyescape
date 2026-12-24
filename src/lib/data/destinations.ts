// Dati delle mete curate, portati 1:1 da legacy/app.js.
// nome, paese, continente, lat, lon, €/giorno (stile comodo), mesi migliori, fuso, valuta, lingua, prese, scena, area Schengen, attività (nome|€)
import type { Destination, Scene } from '#lib/domain/types.ts';

type Row = [string, string, string, string, number, number, number, number[], string, string, string, string, Scene, number, string];

const ROWS: Row[] = [
['tokyo','Tokyo','Giappone','Asia',35.68,139.69,130,[3,4,5,10,11],'Asia/Tokyo','yen','giapponese','A','city',0,'Tempio Senso-ji ad Asakusa|0;Incrocio di Shibuya e vista dall’alto|15;Santuario Meiji e Harajuku|0;Mercato esterno di Tsukiji|20;Museo digitale teamLab|25;Izakaya a Shinjuku|25'],
['santorini','Santorini','Grecia','Europa',36.4,25.46,150,[5,6,9,10],'Europe/Athens','euro','greco','C/F','sea',1,'Tramonto a Oia|0;Sentiero Fira–Oia|0;Scavi di Akrotiri|20;Giro in barca nella caldera|60;Spiaggia rossa|0;Degustazione in cantina|35'],
['marrakech','Marrakech','Marocco','Africa',31.63,-7.98,70,[3,4,5,10,11],'Africa/Casablanca','dirham','arabo e berbero','C/E','desert',0,'Souk della medina|0;Giardino Majorelle|15;Palazzo Bahia|10;Cena in piazza Jemaa el-Fna|12;Hammam tradizionale|30;Escursione nel deserto di Agafay|50'],
['newyork','New York','Stati Uniti','Nord America',40.71,-74.01,210,[4,5,6,9,10,12],'America/New_York','dollaro USA','inglese','A/B','city',0,'Central Park|0;Ponte di Brooklyn e Dumbo|0;Museo Met|28;High Line e Chelsea Market|15;Statua della Libertà|25;Musical a Broadway|110'],
['bali','Bali','Indonesia','Asia',-8.51,115.26,65,[5,6,7,8,9],'Asia/Makassar','rupia','indonesiano','C/F','temple',0,'Risaie di Tegallalang|3;Foresta delle scimmie a Ubud|6;Tempio di Uluwatu al tramonto|4;Alba sul monte Batur|40;Corso di cucina balinese|30;Tempio delle acque Tirta Empul|5'],
['cusco','Cusco e Machu Picchu','Perù','Sud America',-13.53,-71.97,75,[5,6,7,8,9],'America/Lima','sol','spagnolo','A/B/C','mount',0,'Plaza de Armas e quartiere San Blas|0;Fortezza di Sacsayhuamán|20;Machu Picchu|160;Valle Sacra e Pisac|35;Montagna Arcobaleno|35;Mercato di San Pedro|8'],
['reykjavik','Reykjavík','Islanda','Europa',64.15,-21.94,200,[2,3,6,7,8,9],'Atlantic/Reykjavik','corona islandese','islandese','C/F','mount',1,'Circolo d’Oro|80;Bagno termale|70;Chiesa Hallgrímskirkja|10;Cascate della costa sud|90;Porto vecchio e museo|15;Spiaggia nera di Reynisfjara|0'],
['sydney','Sydney','Australia','Oceania',-33.87,151.21,160,[3,4,9,10,11],'Australia/Sydney','dollaro australiano','inglese','I','sea',0,'Opera House e Circular Quay|25;Sentiero costiero Bondi–Coogee|0;Traghetto per Manly|12;Blue Mountains|60;Giardini botanici|0;Quartiere The Rocks|0'],
['kyoto','Kyoto','Giappone','Asia',35.01,135.77,120,[3,4,5,10,11],'Asia/Tokyo','yen','giapponese','A','temple',0,'Mille torii di Fushimi Inari|0;Foresta di bambù di Arashiyama|0;Padiglione d’oro Kinkaku-ji|4;Passeggiata serale a Gion|0;Mercato Nishiki|18;Cerimonia del tè|30'],
['lisbona','Lisbona','Portogallo','Europa',38.72,-9.14,95,[4,5,6,9,10],'Europe/Lisbon','euro','portoghese','C/F','city',1,'Alfama e i suoi belvedere|0;Torre e monastero di Belém|18;Tram 28|4;Gita a Sintra|35;Serata di fado|35;LX Factory|10'],
['parigi','Parigi','Francia','Europa',48.86,2.35,160,[4,5,6,9,10],'Europe/Paris','euro','francese','C/E','city',1,'Louvre|25;Torre Eiffel|30;Montmartre e Sacré-Cœur|0;Crociera sulla Senna|17;Museo d’Orsay|16;Le Marais|0'],
['londra','Londra','Regno Unito','Europa',51.51,-0.13,180,[5,6,7,9],'Europe/London','sterlina','inglese','G','city',0,'British Museum|0;Torre di Londra|40;Borough Market|15;Camden e Regent’s Canal|0;Tate Modern e South Bank|0;Musical nel West End|60'],
['istanbul','Istanbul','Turchia','Europa',41.01,28.98,75,[4,5,6,9,10],'Europe/Istanbul','lira turca','turco','C/F','dome',0,'Santa Sofia|25;Moschea Blu|0;Gran Bazar|0;Traghetto sul Bosforo|8;Palazzo Topkapi|45;Quartiere Balat|0'],
['petra','Petra','Giordania','Asia',30.33,35.44,100,[3,4,5,10,11],'Asia/Amman','dinaro giordano','arabo','C/D/F/G/J','desert',0,'Siq e Tesoro|65;Monastero Ad Deir|0;Petra di notte|25;Piccola Petra|0;Jeep nel Wadi Rum|50;Galleggiare nel Mar Morto|30'],
['dubai','Dubai','Emirati Arabi','Asia',25.2,55.27,180,[11,12,1,2,3],'Asia/Dubai','dirham','arabo','G','city',0,'Burj Khalifa|45;Quartiere storico Al Fahidi|0;Safari nel deserto|55;Souk dell’oro e delle spezie|0;Spiaggia di Jumeirah|0;Dubai Marina|0'],
['jaipur','Jaipur','India','Asia',26.91,75.79,50,[10,11,12,1,2,3],'Asia/Kolkata','rupia indiana','hindi','C/D/M','dome',0,'Hawa Mahal, il palazzo dei venti|3;Forte di Amber|7;City Palace|10;Osservatorio Jantar Mantar|3;Bazar della città rosa|0;Tramonto al forte Nahargarh|3'],
['bangkok','Bangkok','Thailandia','Asia',13.76,100.5,60,[11,12,1,2],'Asia/Bangkok','baht','thailandese','A/B/C/O','temple',0,'Grande Palazzo Reale|14;Wat Pho e massaggio thai|18;Wat Arun|5;Street food a Chinatown|10;Mercato di Chatuchak|0;Giro sui canali|15'],
['hanoi','Hanoi','Vietnam','Asia',21.03,105.85,50,[3,4,10,11],'Asia/Ho_Chi_Minh','dong','vietnamita','A/C','temple',0,'Quartiere vecchio|0;Tempio della Letteratura|3;Crociera nella baia di Ha Long|130;Lago Hoan Kiem|0;Marionette sull’acqua|6;Tour gastronomico serale|25'],
['capetown','Città del Capo','Sudafrica','Africa',-33.92,18.42,90,[11,12,1,2,3],'Africa/Johannesburg','rand','inglese, afrikaans','C/M/N','mount',0,'Table Mountain|22;Penisola e Capo di Buona Speranza|45;Pinguini di Boulders Beach|12;Cantine di Stellenbosch|45;Bo-Kaap|0;Robben Island|32'],
['zanzibar','Zanzibar','Tanzania','Africa',-6.16,39.19,85,[6,7,8,9,1,2],'Africa/Dar_es_Salaam','scellino tanzaniano','swahili','D/G','sea',0,'Stone Town|0;Spiaggia di Nungwi|0;Tour delle spezie|20;Snorkeling a Mnemba|45;Foresta di Jozani|12;Tramonto in dhow|35'],
['cairo','Il Cairo','Egitto','Africa',30.04,31.24,55,[10,11,12,1,2,3],'Africa/Cairo','lira egiziana','arabo','C/F','desert',0,'Piramidi di Giza e Sfinge|20;Grande Museo Egizio|28;Bazar Khan el-Khalili|0;Saqqara e Dahshur|30;Il Cairo copto|0;Feluca sul Nilo|10'],
['sanfrancisco','San Francisco','Stati Uniti','Nord America',37.77,-122.42,220,[5,6,9,10],'America/Los_Angeles','dollaro USA','inglese','A/B','sea',0,'Golden Gate Bridge in bici|35;Alcatraz|45;Cable car e Lombard Street|8;Mission District e murales|0;Sequoie di Muir Woods|50;Sausalito|14'],
['messico','Città del Messico','Messico','Nord America',19.43,-99.13,80,[3,4,5,10,11],'America/Mexico_City','peso messicano','spagnolo','A/B','dome',0,'Zócalo e Templo Mayor|6;Piramidi di Teotihuacán|25;Casa Azul di Frida Kahlo|18;Canali di Xochimilco|20;Museo di Antropologia|6;Tour dei tacos|30'],
['cartagena','Cartagena','Colombia','Sud America',10.39,-75.51,75,[12,1,2,3],'America/Bogota','peso colombiano','spagnolo','A/B','sea',0,'Città murata|0;Castello di San Felipe|8;Quartiere Getsemaní|0;Isole del Rosario|60;Tramonto sulle mura|0;Lezione di salsa|20'],
['rio','Rio de Janeiro','Brasile','Sud America',-22.91,-43.17,95,[4,5,6,9,10],'America/Sao_Paulo','real','portoghese','C/N','sea',0,'Cristo Redentore|25;Pan di Zucchero|32;Ipanema e Copacabana|0;Scalinata Selarón|0;Foresta di Tijuca|30;Samba a Lapa|20'],
['buenosaires','Buenos Aires','Argentina','Sud America',-34.6,-58.38,90,[3,4,5,9,10,11],'America/Argentina/Buenos_Aires','peso argentino','spagnolo','C/I','city',0,'La Boca e Caminito|0;Cimitero di Recoleta|15;Mercato di San Telmo|0;Spettacolo di tango|60;Teatro Colón|25;Palermo e parrilla|35'],
['queenstown','Queenstown','Nuova Zelanda','Oceania',-45.03,168.66,170,[12,1,2,3,7,8],'Pacific/Auckland','dollaro neozelandese','inglese, māori','I','mount',0,'Funivia e vista sul lago|40;Crociera a Milford Sound|130;Ben Lomond Track|0;Arrowtown|0;Jet boat|85;Strada per Glenorchy|0'],
['borabora','Bora Bora','Polinesia francese','Oceania',-16.5,-151.74,320,[5,6,7,8,9,10],'Pacific/Tahiti','franco CFP','francese, tahitiano','C/E','sea',0,'Giro in laguna con razze e squaletti|90;Spiaggia di Matira|0;Snorkeling al giardino di corallo|0;Escursione sul monte Pahia|80;Kayak nella laguna|25;Cena polinesiana|80']
];

export const D: Destination[] = ROWS.map((a) => ({
	id: a[0], n: a[1], p: a[2], k: a[3], lat: a[4], lon: a[5], c: a[6], m: a[7], tz: a[8], cur: a[9], lang: a[10], plug: a[11], s: a[12], eu: a[13],
	act: a[14].split(';').map((x) => { const [n, c] = x.split('|'); return { x: n, c: +c }; })
}));

export const FROM_DEFAULT: Record<string, [number, number]> = {Roma:[12.5,41.9],Milano:[9.19,45.46],Napoli:[14.27,40.85],Venezia:[12.33,45.44],Bologna:[11.34,44.49],Torino:[7.69,45.07],Bari:[16.87,41.12],Palermo:[13.36,38.12],Catania:[15.09,37.5],Cagliari:[9.12,39.22]};

// Ristoranti noti per città: nome|cosa provare|€|zona. Da confermare prima di andare.
const EAT = `tokyo:Sushi Dai|sushi|35|Toyosu;Tonkatsu Maisen|cotoletta di maiale|18|Aoyama;Ichiran|ramen|10|Shibuya;Gonpachi|cucina da izakaya|35|Nishi-Azabu
santorini:Selene|cucina greca creativa|90|Fira;Metaxy Mas|taverna cretese e greca|35|Exo Gonia;Ammoudi Fish Tavern|pesce alla griglia|50|Ammoudi;Lucky’s Souvlakis|pita gyros|8|Fira
marrakech:Nomad|cucina marocchina moderna|25|Medina;Café Clock|hamburger di cammello|12|Kasbah;Al Fassia|tajine e couscous|35|Guéliz;Le Jardin|piatti marocchini in giardino|22|Medina
newyork:Katz’s Delicatessen|panino al pastrami|30|Lower East Side;Joe’s Pizza|pizza al trancio|6|Greenwich Village;Peter Luger|bistecca|120|Williamsburg;Los Tacos No. 1|tacos|15|Chelsea Market
bali:Ibu Oka|babi guling, maialino arrosto|8|Ubud;Locavore NXT|menu degustazione|130|Ubud;Naughty Nuri’s|costine alla griglia|15|Ubud;Warung Biah Biah|piccoli piatti balinesi|7|Ubud
cusco:Chicha|cucina andina di Gastón Acurio|30|Centro;Cicciolina|tapas e piatti andini|30|San Blas;Pachapapa|piatti al forno a legna|20|San Blas;Morena Peruvian Kitchen|ceviche e lomo saltado|18|Centro
reykjavik:Bæjarins Beztu Pylsur|hot dog islandese|6|Centro;Sægreifinn|zuppa di astice|20|Porto vecchio;Dill|menu degustazione nordico|150|Centro;Messinn|pesce in padella|35|Centro
sydney:Bennelong|cucina australiana d’autore|150|Opera House;Bourke Street Bakery|sausage roll|12|Surry Hills;Mr. Wong|cucina cantonese|50|CBD;Icebergs|cucina italiana sul mare|90|Bondi
kyoto:Nishiki Warai|okonomiyaki|12|Nishiki;Omen|udon|15|Ginkaku-ji;Honke Owariya|soba|15|Karasuma;Giro Giro Hitoshina|kaiseki informale|40|Kiyamachi
lisbona:Cervejaria Ramiro|frutti di mare|45|Intendente;Time Out Market|assaggi di vari chef|18|Cais do Sodré;Zé da Mouraria|baccalà|15|Mouraria;Pastéis de Belém|pastel de nata|5|Belém
parigi:Bouillon Chartier|classici da brasserie|20|Grands Boulevards;L’As du Fallafel|falafel|10|Marais;Chez Janou|cucina provenzale|35|Marais;Le Comptoir du Relais|bistrot|40|Saint-Germain
londra:Dishoom|cucina di Bombay|30|Covent Garden;Padella|pasta fresca|20|Borough;St. John|cucina britannica|60|Smithfield;Poppies|fish and chips|20|Spitalfields
istanbul:Çiya Sofrası|cucina anatolica|15|Kadıköy;Hamdi|kebab con vista|20|Eminönü;Karaköy Lokantası|meze|25|Karaköy;Mikla|cucina turca d’autore|90|Beyoğlu
petra:My Mom’s Recipe|mansaf|15|Wadi Musa;Petra Kitchen|cena con lezione di cucina|45|Wadi Musa;Al-Wadi|piatti beduini|12|Wadi Musa;The Cave Bar|mezze|18|Wadi Musa
dubai:Al Ustad Special Kabab|kebab iraniano|12|Bur Dubai;Ravi Restaurant|cucina pakistana|8|Satwa;Arabian Tea House|cucina emiratina|20|Al Fahidi;Pierchic|pesce sul molo|110|Jumeirah
jaipur:Laxmi Mishthan Bhandar|thali rajasthano|8|Johari Bazar;1135 AD|cena regale nel forte|40|Amber;Suvarna Mahal|cucina di corte|60|Rambagh Palace;Rawat Mishthan Bhandar|kachori alla cipolla|3|Station Road
bangkok:Jay Fai|omelette di granchio|45|Phra Nakhon;Thipsamai|pad thai|6|Phra Nakhon;Krua Apsorn|curry di granchio|10|Dusit;Nai Mong Hoi Thod|frittata di ostriche|4|Chinatown
hanoi:Bún Chả Hương Liên|bún chả|4|Hai Bà Trưng;Phở Gia Truyền|phở di manzo|3|Bát Đàn;Chả Cá Thăng Long|pesce alla curcuma|9|Quartiere vecchio;Bánh Mì 25|bánh mì|2|Quartiere vecchio
capetown:The Pot Luck Club|piccoli piatti d’autore|60|Woodstock;Kloof Street House|cucina sudafricana|30|Gardens;Kalky’s|fish and chips|10|Kalk Bay;Bo-Kaap Kombuis|cucina Cape Malay|15|Bo-Kaap
zanzibar:The Rock|pesce su uno scoglio|40|Pingwe;Mercato di Forodhani|street food serale|8|Stone Town;Lukmaan|piatti swahili|7|Stone Town;Emerson on Hurumzi|cena in terrazza|35|Stone Town
cairo:Abou Tarek|koshari|3|Downtown;Naguib Mahfouz Café|piatti egiziani|15|Khan el-Khalili;Felfela|falafel e ful|10|Downtown;Zööba|street food egiziano|6|Zamalek
sanfrancisco:Tartine Bakery|pane e dolci|15|Mission;La Taqueria|burrito|15|Mission;Zuni Café|pollo arrosto|60|Hayes Valley;Swan Oyster Depot|ostriche|45|Polk Street
messico:Contramar|tostadas di tonno|45|Roma Norte;El Vilsito|tacos al pastor|8|Narvarte;Pujol|menu degustazione|180|Polanco;Café de Tacuba|enchiladas|20|Centro
cartagena:La Cevichería|ceviche|25|Città murata;La Cocina de Pepina|cucina caraibica|15|Getsemaní;Celele|cucina caraibica d’autore|50|Getsemaní;Carmen|menu degustazione|60|Città murata
rio:Confeitaria Colombo|dolci e salgados|15|Centro;Aprazível|cucina brasiliana con vista|50|Santa Teresa;Garota de Ipanema|picanha|25|Ipanema;Churrascaria Palace|churrasco|45|Copacabana
buenosaires:Don Julio|bistecca alla parrilla|70|Palermo;El Cuartito|pizza porteña|12|Recoleta;La Brigada|asado|40|San Telmo;Café Tortoni|cioccolata e churros|10|Monserrat
queenstown:Fergburger|hamburger|15|Centro;Rātā|cucina neozelandese|60|Centro;Botswana Butchery|agnello|60|Lungolago;Vudu Café|colazione e brunch|15|Lungolago
borabora:Bloody Mary’s|pesce alla griglia|50|Povai;Snack Matira|poisson cru|20|Matira;Bora Bora Yacht Club|pesce del giorno|50|Vaitape;Villa Mahana|menu degustazione|150|Povai`;
export type Rist = { x: string; n: string; c: number; z: string };
export const RIST: Record<string, Rist[]> = Object.fromEntries(EAT.split('\n').map((l) => { const i = l.indexOf(':'); return [l.slice(0, i), l.slice(i + 1).split(';').map((r) => { const [x, n, c, z] = r.split('|'); return { x, n: 'Da provare: ' + n, c: +c, z }; })]; }));

export const IATA: Record<string, string> = {Roma:'rom',Milano:'mil',Napoli:'nap',Venezia:'vce',Bologna:'blq',Torino:'trn',Bari:'bri',Palermo:'pmo',Catania:'cta',Cagliari:'cag',tokyo:'tyo',santorini:'jtr',marrakech:'rak',newyork:'nyc',bali:'dps',cusco:'cuz',reykjavik:'kef',sydney:'syd',kyoto:'osa',lisbona:'lis',parigi:'par',londra:'lon',istanbul:'ist',petra:'amm',dubai:'dxb',jaipur:'jai',bangkok:'bkk',hanoi:'han',capetown:'cpt',zanzibar:'znz',cairo:'cai',sanfrancisco:'sfo',messico:'mex',cartagena:'ctg',rio:'rio',buenosaires:'bue',queenstown:'zqn',borabora:'bob'};

// Suggerimenti di riserva quando non c'è ancora un nome preciso: restano ricerche su Maps, non luoghi inventati
export const GEN: Record<"v" | "r" | "e", string[]> = {v:['Centro storico a piedi|centro storico','Museo più importante della città|musei','Mercato coperto o di quartiere|mercato','Punto panoramico|punto panoramico','Parco o giardino più bello|parchi','Chiesa, tempio o moschea principale|luoghi di culto storici','Quartiere creativo e gallerie|gallerie d’arte','Botteghe e artigianato locale|artigianato','Palazzi storici|palazzi storici','Lungofiume o lungomare|lungomare','Museo di arte moderna|museo arte moderna','Gita nei dintorni|attrazioni dintorni','Sito archeologico o monumento|monumenti','Giardino botanico|giardino botanico','Museo di storia locale|museo di storia','Quartiere residenziale meno turistico|quartieri tipici'],
r:['Tavola tipica|ristoranti cucina tipica','Street food|street food','Osteria di quartiere|ristoranti locali economici','Tavola con vista|ristorante con vista','Cucina creativa|ristoranti gourmet','Tavola al mercato|mercato gastronomico','Pesce o specialità del posto|specialità locali ristorante','Cucina vegetariana|ristorante vegetariano'],
e:['Passeggiata serale illuminata|cosa vedere di sera','Locale con musica dal vivo|musica dal vivo','Terrazza con vista|rooftop bar','Dolce tipico o gelateria|dolci tipici','Teatro o spettacolo|teatro','Caffè storico|caffè storici']};
export const CATS = [['volo','Voli e trasferimenti'],['letto','Alloggio'],['cibo','Cibo'],['mezzi','Trasporti sul posto'],['att','Attività'],['extra','Extra e shopping']] as const;
export const MESI = 'Gennaio Febbraio Marzo Aprile Maggio Giugno Luglio Agosto Settembre Ottobre Novembre Dicembre'.split(' ');
/** Moltiplicatori di costo per stile: Zaino in spalla, Tranquilla, Luxury */
export const MULT = [0.6, 1, 2.2];
/** Nomi degli stili mostrati all'utente */
export const STYLE_NAMES = ['Zaino in spalla', 'Tranquilla', 'Luxury'];
/** Descrizione degli stili usata nei prompt */
export const STILI = ['economico, zaino in spalla (massimo risparmio)', 'tranquillo, costoso il giusto', 'di lusso'];
export const KN: Record<string, string> = { v: 'Da visitare', r: 'A tavola', e: 'La sera', t: 'Spostamento' };

/** Titoli Wikipedia non deducibili dal nome mostrato (per le foto) */
export const WIKI: Record<string, string> = { cusco: 'Cusco', cartagena: 'Cartagena de Indias', queenstown: 'Queenstown (Nuova Zelanda)', messico: 'Città del Messico' };

/** Foto simbolo delle mete curate (file su Wikimedia Commons), scelte perché riconoscibili a colpo d'occhio */
export const PHOTO: Record<string, string> = {
	tokyo: 'Tokyo Shibuya Scramble Crossing 2018-10-09.jpg',
	santorini: '1000 Three domes of Oia in Santorini Photo by Giles Laurent.jpg',
	marrakech: 'Jemaa el-Fnaa.jpg',
	newyork: 'View of Empire State Building from Rockefeller Center New York City dllu (cropped).jpg',
	bali: 'Brantan Bali Pura-Ulun-Danu-Bratan-01.jpg',
	cusco: '80 - Machu Picchu - Juin 2009 - edit.jpg',
	reykjavik: 'Hallgrimskirkja Reykjavik.jpg',
	sydney: 'Sydney Opera House and Harbour Bridge Dusk (2) 2019-06-21.jpg',
	kyoto: 'Kinkaku-ji the Golden Temple in Kyoto overlooking the lake - high rez.JPG',
	lisbona: 'Belém Tower in Lisbon, Portugal.jpg',
	parigi: 'Tour Eiffel Wikimedia Commons.jpg',
	londra: 'Tower Bridge from Shad Thames.jpg',
	istanbul: 'Hagia Sophia Mars 2013.jpg',
	petra: 'Al Khazneh Petra edit 2.jpg',
	dubai: 'Dubai Skyline mit Burj Khalifa (18241030269).jpg',
	jaipur: 'Hawa Mahal 2011.jpg',
	bangkok: 'Wat Arun, Bangkok, Thailand.jpg',
	hanoi: 'Turtle Tower, Hanoi, Vietnam, 20240204 1318 5757.jpg',
	capetown: 'Table Mountain DanieVDM.jpg',
	zanzibar: 'Dhow boat Zanzibar.jpg',
	cairo: 'All Gizah Pyramids.jpg',
	sanfrancisco: 'Golden Gate Bridge as seen from Battery East.jpg',
	messico: 'Palacio de Bellas Artes, Mexico City.jpg',
	cartagena: 'Cartagena, Colombia (5049256137).jpg',
	rio: 'Cristo Redentor - Rio de Janeiro, Brasil.jpg',
	buenosaires: 'Buenos Aires Obelisk-20110509-RM-104316.jpg',
	queenstown: 'Queenstown, New Zealand.jpg',
	borabora: 'Bora Bora (16542797633).jpg'
};
