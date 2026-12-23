{
// ---------- Dati ----------
// nome, paese, continente, lat, lon, €/giorno, mesi migliori, fuso, valuta, lingua, prese, scena, area Schengen, attività (nome|€)
const D=[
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
].map(a=>({id:a[0],n:a[1],p:a[2],k:a[3],lat:a[4],lon:a[5],c:a[6],m:a[7],tz:a[8],cur:a[9],lang:a[10],plug:a[11],s:a[12],eu:a[13],act:a[14].split(';').map(x=>{const [n,c]=x.split('|');return{x:n,c:+c}})}));
const FROM={Roma:[12.5,41.9],Milano:[9.19,45.46],Napoli:[14.27,40.85],Venezia:[12.33,45.44],Bologna:[11.34,44.49],Torino:[7.69,45.07],Bari:[16.87,41.12],Palermo:[13.36,38.12],Catania:[15.09,37.5],Cagliari:[9.12,39.22]};
// Ristoranti noti per città: nome|cosa provare|€|zona. Da confermare prima di andare.
const EAT=`tokyo:Sushi Dai|sushi|35|Toyosu;Tonkatsu Maisen|cotoletta di maiale|18|Aoyama;Ichiran|ramen|10|Shibuya;Gonpachi|cucina da izakaya|35|Nishi-Azabu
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
const RIST=Object.fromEntries(EAT.split('\n').map(l=>{const i=l.indexOf(':');return[l.slice(0,i),l.slice(i+1).split(';').map(r=>{const[x,n,c,z]=r.split('|');return{x,n:'Da provare: '+n,c:+c,z}})]}));
const IATA={Roma:'rom',Milano:'mil',Napoli:'nap',Venezia:'vce',Bologna:'blq',Torino:'trn',Bari:'bri',Palermo:'pmo',Catania:'cta',Cagliari:'cag',tokyo:'tyo',santorini:'jtr',marrakech:'rak',newyork:'nyc',bali:'dps',cusco:'cuz',reykjavik:'kef',sydney:'syd',kyoto:'osa',lisbona:'lis',parigi:'par',londra:'lon',istanbul:'ist',petra:'amm',dubai:'dxb',jaipur:'jai',bangkok:'bkk',hanoi:'han',capetown:'cpt',zanzibar:'znz',cairo:'cai',sanfrancisco:'sfo',messico:'mex',cartagena:'ctg',rio:'rio',buenosaires:'bue',queenstown:'zqn',borabora:'bob'};
// Suggerimenti di riserva quando non c'è ancora un nome preciso: restano ricerche su Maps, non luoghi inventati
const GEN={v:['Centro storico a piedi|centro storico','Museo più importante della città|musei','Mercato coperto o di quartiere|mercato','Punto panoramico|punto panoramico','Parco o giardino più bello|parchi','Chiesa, tempio o moschea principale|luoghi di culto storici','Quartiere creativo e gallerie|gallerie d’arte','Botteghe e artigianato locale|artigianato','Palazzi storici|palazzi storici','Lungofiume o lungomare|lungomare','Museo di arte moderna|museo arte moderna','Gita nei dintorni|attrazioni dintorni','Sito archeologico o monumento|monumenti','Giardino botanico|giardino botanico','Museo di storia locale|museo di storia','Quartiere residenziale meno turistico|quartieri tipici'],
r:['Tavola tipica|ristoranti cucina tipica','Street food|street food','Osteria di quartiere|ristoranti locali economici','Tavola con vista|ristorante con vista','Cucina creativa|ristoranti gourmet','Tavola al mercato|mercato gastronomico','Pesce o specialità del posto|specialità locali ristorante','Cucina vegetariana|ristorante vegetariano'],
e:['Passeggiata serale illuminata|cosa vedere di sera','Locale con musica dal vivo|musica dal vivo','Terrazza con vista|rooftop bar','Dolce tipico o gelateria|dolci tipici','Teatro o spettacolo|teatro','Caffè storico|caffè storici']};
const CATS=[['volo','Voli e trasferimenti'],['letto','Alloggio'],['cibo','Cibo'],['mezzi','Trasporti sul posto'],['att','Attività'],['extra','Extra e shopping']];
const MESI='Gennaio Febbraio Marzo Aprile Maggio Giugno Luglio Agosto Settembre Ottobre Novembre Dicembre'.split(' ');
const MULT=[.6,1,2.2],STILI=['economico, zaino in spalla','comodo','lusso'],KN={v:'Da visitare',r:'A tavola',e:'La sera',t:'Spostamento'};

// ---------- Utilità ----------
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const eur=n=>Math.round(n||0).toLocaleString('it-IT',{useGrouping:true})+' €';
const uid=()=>'v'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const pad=n=>String(n).padStart(2,'0'),hh=h=>pad(Math.floor(h)%24)+':'+(h%1>=.5?'30':'00');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const day=(s,n=0)=>{const [y,m,d]=(/^\d{4}-\d\d-\d\d$/.test(s)?s:iso(new Date())).split('-').map(Number);return new Date(y,m-1,d+n)};
const diff=(a,b)=>Math.round((day(b)-day(a))/864e5);
const num=(v,min=0,max=1e7)=>Math.min(max,Math.max(min,Number(v)||0));
const g$=(n,s='giorno',p='giorni')=>n+' '+(n===1?s:p);
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’`]/g,"'").toLowerCase();
const fmt=(d,o)=>d.toLocaleDateString('it-IT',o);
const u8=encodeURIComponent;
let PAESI;try{PAESI=new Intl.DisplayNames(['it'],{type:'region'})}catch(e){}
const paese=cc=>{try{return PAESI.of(cc)||cc}catch(e){return cc||''}};

// Una città qualsiasi ha id "x:Nome|CC|lat|lon"; le vecchie tappe libere solo "x:Nome"
const dest=id=>{const d=D.find(d=>d.id===id);if(d)return d;const [n,cc,a,o]=String(id).replace(/^x:/,'').split('|');return{id,n,cc,p:cc?paese(cc):'',lat:a?+a:null,lon:o?+o:null,c:95,s:'city',plug:'',act:[],free:1}};
const inf=(t,id)=>({...dest(id),...((t.info||{})[id]||{})});
const pt=id=>{const d=dest(id);return d.lat==null?null:[d.lon,d.lat]};
const fromPt=t=>t.fp||FROM[t.from]||FROM.Roma;
const km=(a,b)=>a&&b?d3.geoDistance(a,b)*6371:0;
const legs=(fp,ids)=>{const p=[fp,...ids.map(pt).filter(Boolean)];return p.length>1?[...p,p[0]]:p};
const sumKm=p=>p.slice(1).reduce((s,q,i)=>s+km(p[i],q),0);
const stopsOf=t=>t.days.reduce((a,d,i)=>{const l=a[a.length-1];l&&l.s===d.s?l.n++:a.push({s:d.s,n:1,i});return a},[]);
const offs=tz=>{const n=new Date(),f=z=>new Date(n.toLocaleString('en-US',{timeZone:z}));return Math.round((f(tz)-f('Europe/Rome'))/18e5)/2};
const offOf=(id,p)=>{try{const d=dest(id);if(d.tz)return offs(d.tz)}catch(e){}return p?Math.round(p[0]/15)-1:0};
const maps=(x,z)=>'https://www.google.com/maps/search/?api=1&query='+u8([x,z].filter(Boolean).join(', '));
const A$=(href,txt)=>`<a href="${esc(href)}" target="_blank" rel="noopener">${txt}</a>`;

let undoFn=null,tt;
function toast(msg,undo){const t=$('toast');t.firstElementChild.textContent=msg;t.lastElementChild.hidden=!undo;undoFn=undo||null;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,undo?7000:3500)}
$('toast').lastElementChild.onclick=()=>{undoFn&&undoFn();$('toast').hidden=true};

// ---------- Ricerca fra tutte le città ----------
let CITY=[];
const cityReady=fetch('cities.csv').then(r=>r.ok?r.text():'').then(x=>{CITY=x.split('\n').slice(1).map(l=>{const [n,cc,a,o,alt]=l.split(';');return{n,cc,a:+a,o:+o,k:norm(n),k2:alt?norm(alt):''}}).filter(c=>!D.some(d=>Math.abs(d.lat-c.a)<.12&&Math.abs(d.lon-c.o)<.12))}).catch(()=>{});
function find(q,max=8){
  q=norm(q.trim());if(!q)return[];const [a,b]=q.split(',').map(s=>s.trim());
  const out=D.filter(d=>norm(d.n+' '+d.p).includes(a)).map(d=>({id:d.id,n:d.n,p:d.p,pt:[d.lon,d.lat]}));
  const ok=c=>!b||norm(paese(c.cc)).startsWith(b),add=c=>out.push({id:'x:'+[c.n,c.cc,c.a,c.o].join('|'),n:c.n,p:paese(c.cc),pt:[c.o,c.a]});
  const late=[];
  for(const c of CITY){if(out.length>=max)break;if((c.k.startsWith(a)||c.k2.startsWith(a))&&ok(c))add(c);else if(late.length<max&&c.k.includes(a)&&ok(c))late.push(c)}
  for(const c of late){if(out.length>=max)break;add(c)}
  return out.slice(0,max)}
function combo(inp,pick){
  const ul=document.createElement('ul');ul.className='opts';ul.id=inp.id+'-l';ul.role='listbox';ul.hidden=true;inp.after(ul);
  inp.setAttribute('role','combobox');inp.setAttribute('aria-controls',ul.id);inp.setAttribute('aria-expanded','false');inp.autocomplete='off';let L=[],i=0;
  const show=()=>{L=find(inp.value);i=0;if(!L.length&&inp.value.trim().length>2&&CITY.length)L=[{id:'x:'+inp.value.trim().replace(/\|/g,' ').slice(0,60),n:inp.value.trim().slice(0,60),p:'usa questo nome'}];paint()};
  const paint=()=>{ul.hidden=!L.length;inp.setAttribute('aria-expanded',String(!!L.length));ul.innerHTML=L.map((c,j)=>`<li role="option" data-j="${j}" aria-selected="${j===i}"><b>${esc(c.n)}</b> <span>${esc(c.p)}</span></li>`).join('')};
  const go=j=>{const c=L[j];L=[];paint();if(c)pick(c)};
  inp.addEventListener('input',show);inp.addEventListener('focus',()=>{if(inp.dataset.keep)inp.select()});
  inp.addEventListener('keydown',e=>{if(!L.length)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();i=(i+(e.key==='ArrowDown'?1:-1)+L.length)%L.length;paint()}else if(e.key==='Enter'){e.preventDefault();go(i)}else if(e.key==='Escape'){L=[];paint()}});
  ul.addEventListener('pointerdown',e=>e.preventDefault());ul.addEventListener('click',e=>{const l=e.target.closest('li');if(l)go(+l.dataset.j)});
  inp.addEventListener('blur',()=>{L=[];paint();inp.dispatchEvent(new Event('done'))})}

// ---------- Programma di base, sempre completo ----------
const SLOT=[[9,'v'],[11,'v'],[13,'r'],[15,'v'],[17.5,'v'],[19.5,'r'],[21.5,'e']];
const EVE=/\bcena\b|serat|serale|tramonto|sera\b|notte|musical|fado|samba|tango|izakaya|marionette/i;
const hr=t=>{const [h,m]=String(t||'').split(':').map(Number);return isNaN(h)?99:h+(m||0)/60};
const sortD=d=>d.items.sort((a,b)=>hr(a.t)-hr(b.t));
const leg=(a,b,k)=>{const fly=k>600,h=k?(fly?k/820+.6:k/110+.5):2;return{fly,h,x:(fly?'Volo ':'Trasferimento ')+a+' – '+b}};
function fill(t,ds,redo){ // completa ogni fascia oraria libera senza ripetere luoghi nella stessa tappa
  ds.forEach(d=>{
    if(d.fly)return;const D0=inf(t,d.s),same=t.days.filter(x=>x.s===d.s),used=new Set(same.flatMap(x=>x.items.map(i=>i.x)));if(redo)redo.forEach(x=>used.add(x));
    const A=D0.act.filter(a=>!used.has(a.x)),R=(RIST[d.s]||[]).filter(r=>!used.has(r.x)).sort((a,b)=>a.c-b.c),m=MULT[t.style]??1;
    const gen=k=>{const L=GEN[k].map(g=>g.split('|'));let g=L.find(g=>!used.has(g[0]));if(!g){const c=n=>same.reduce((s,x)=>s+x.items.filter(i=>i.x===n).length,0);g=L.sort((a,b)=>c(a[0])-c(b[0]))[0]}
      return{x:g[0],q:g[1],n:'Idea da scegliere sulla mappa',g:1,c:k==='r'?Math.round(D0.c*.13*m):0}};
    const a=d.a??0,b=d.b??24;
    SLOT.forEach(([h,k])=>{
      if(h<a||h>b||d.items.some(i=>i.k!=='t'&&Math.abs(hr(i.t)-h)<(d.ai&&(k!=='r'||i.k==='r')?2.7:1)))return;let o;
      if(k==='r')o=(h<16?R.shift():R.pop())||gen('r');
      else{const e=h>=17,j=A.findIndex(x=>EVE.test(x.x)===e);o=j>=0?A.splice(j,1)[0]:h===21.5?gen('e'):A.length&&h<17?A.shift():gen('v')}
      used.add(o.x);d.items.push({t:hh(h),k,x:o.x,c:o.c||0,n:o.n||'',z:o.z||'',...(o.g?{g:1,q:o.q}:{})})});
    if(!d.items.some(i=>i.k!=='t')&&a>=20)d.items.push({t:hh(Math.min(a,22)),k:'r',x:'Cena leggera vicino all’hotel',q:'ristoranti aperti tardi',g:1,n:'Dopo il check-in',c:Math.round(D0.c*.1*m)});
    sortD(d)})}
function arrive(days,id,prev,prevPt,offPrev){ // spostamento, orario locale d'arrivo e giorni disponibili
  const p=pt(id),L=leg(prev,dest(id).n,km(prevPt,p)),arr=9+L.h+(offOf(id,p)-offPrev),next=arr>=24&&days.length>1;
  const at=hh(((Math.round(arr*2)/2)%24+24)%24);
  days[0].items.unshift({t:'09:00',k:'t',x:L.x,c:0,n:`Circa ${Math.max(1,Math.round(L.h))} h, arrivo stimato alle ${at} ora locale${arr>=24?' del giorno dopo':''}`});
  if(next){days[0].fly=1;days[0].items.push({t:'20:00',k:'t',x:'Notte in volo',n:'Regola l’orologio sull’ora di arrivo e riposa',c:0});days[1].a=Math.max(9,arr-24+2)}
  else days[0].a=Math.min(22,Math.max(0,arr+(L.fly?2:1)))}
const newDays=(s,n)=>Array.from({length:n},()=>({u:uid(),s,items:[]}));
function build(d){
  const t={id:uid(),from:d.from,fp:d.fp||FROM[d.from]||FROM.Roma,date:d.date,ppl:d.ppl,style:d.style,days:[],info:{}};let prev=d.from,pp=t.fp,of=0;
  d.stops.forEach(s=>{const ds=newDays(s.s,s.n);arrive(ds,s.s,prev,pp,of);t.days.push(...ds);prev=dest(s.s).n;pp=pt(s.s)||pp;of=offOf(s.s,pt(s.s))});
  const l=t.days[t.days.length-1],back=leg(prev,d.from,km(pp,t.fp));l.b=13.5;l.items.push({t:'18:00',k:'t',x:back.x,c:0,n:`Circa ${Math.max(1,Math.round(back.h))} h${back.fly?': in aeroporto per le 15:30':''}`});
  fill(t,t.days);
  t.name=d.stops.map(s=>dest(s.s).n).slice(0,3).join(', ').slice(0,70)+(d.stops.length>3?' e altre '+(d.stops.length-3):'');
  t.bud={att:{p:0,s:0},cibo:{p:0,s:0}};const e=estimate(t);for(const k in e)t.bud[k]={p:e[k],s:0};
  t.pack=packing(d.stops.map(s=>s.s),t.days.length);return t}
function estimate(t){
  const p=t.ppl,m=MULT[t.style]??1,L=legs(fromPt(t),stopsOf(t).map(s=>s.s));
  const fl=L.slice(1).reduce((s,q,i)=>{const k=km(L[i],q);return s+(k>600?40+.045*k:10+.1*k)},0)*(t.style===2?2:1)*p;
  const g=t.days.reduce((s,d)=>s+inf(t,d.s).c,0)*m*p,r=n=>Math.round(n/10)*10;
  return{volo:r(fl),letto:r(g*.45),cibo:r(g*.3),mezzi:r(g*.1),extra:r(g*.15)}}
function packing(ids,n){
  const ds=ids.map(dest),has=s=>ds.some(d=>d.s===s),P=[...new Set(ds.filter(d=>d.plug&&!/C/.test(d.plug)).map(d=>d.plug))],EU='AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE CH'.split(' ');
  return[ds.every(d=>d.eu||EU.includes(d.cc))?'Carta d’identità o passaporto':'Passaporto, con scadenza e visti verificati','Assicurazione di viaggio','Carte di pagamento e un po’ di contanti','Biglietti e prenotazioni, anche offline','Farmaci personali e ricette','Caricabatterie e power bank',...P.map(p=>'Adattatore per prese di tipo '+p),'Cambi per '+g$(Math.min(n,7)),'Scarpe comode','Beauty case',
   ...(has('sea')?['Costume e telo leggero','Crema solare']:[]),...(has('mount')?['Giacca a vento e strati caldi','Scarponcini da trekking']:[]),...(has('desert')?['Cappello e occhiali da sole','Foulard leggero']:[]),...(has('temple')||has('dome')?['Abiti che coprono spalle e ginocchia']:[]),...(has('temple')?['Repellente per insetti']:[])].map(x=>({x,ok:false}))}

// ---------- Viaggio automatico: bastano date e persone ----------
let lastAuto=[];
function autoStops(date,n,fp){
  const m=day(date).getMonth()+1,far=d=>km(fp,[d.lon,d.lat]),lim=n<=4?3300:n<=7?6500:n<=10?10500:2e4,k=n<=6?1:n<=11?2:n<=18?3:4;
  let C=D.filter(d=>far(d)>250&&far(d)<lim&&d.m.includes(m)&&(n<8||far(d)>1500));if(C.length<2)C=D.filter(d=>far(d)>250&&far(d)<lim);if(!C.length)C=[...D];
  const F=C.filter(d=>!lastAuto.includes(d.id));if(F.length)C=F;
  const S=[C[Math.floor(Math.random()*C.length)]];
  while(S.length<k){const l=S[S.length-1],x=D.filter(d=>!S.includes(d)&&far(d)<lim).map(d=>[km([l.lon,l.lat],[d.lon,d.lat])*(d.m.includes(m)?1:2.2),d]).sort((a,b)=>a[0]-b[0])[0];if(!x)break;S.push(x[1])}
  S.sort((a,b)=>far(a)-far(b));lastAuto=[...S.map(s=>s.id),...lastAuto].slice(0,10);
  const w=S.reduce((s,d,i)=>s+1,0),q=Math.floor(n/w),r=n-q*w;return S.map((d,i)=>({s:d.id,n:q+(i<r?1:0)}))}

// ---------- Claude: luoghi e ristoranti con nome, per qualsiasi città ----------
const sampP=(async()=>{try{return window.claude&&window.claude.use?await window.claude.use('sample'):null}catch(e){return null}})();
let G=null;
const ERR={not_granted:'Senza il permesso di usare Claude resta il programma di base.',rate_limited:'Hai raggiunto il limite di utilizzo di Claude: riprova più tardi con «Completa con nomi precisi».',sampling_disabled:'Claude non è disponibile su questo account: resta il programma di base.',session_expired:'Accedi di nuovo a Claude e riprova.'};
const live=id=>trips.find(t=>t.id===id);
const str=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
const clean=a=>{const t=/^\d{1,2}:\d\d$/.test(a&&a.t)?a.t.padStart(5,'0'):'',x=str(a&&a.x,110);return t&&x&&{t,x,k:['v','r','e'].includes(a.k)?a.k:'v',z:str(a.z,50),n:str(a.n,220),c:Math.round(num(a.c,0,2000)),h:Math.round(num(a.h,0,720))}};
const REG='Usa solo luoghi e ristoranti che esistono davvero e di cui sei sicuro, con il loro nome proprio; se di un ristorante non sei sicuro scegline uno più noto. Niente voci generiche. Rispetta i giorni di chiusura abituali, raggruppa per zona per ridurre gli spostamenti, orari realistici. Scrivi in italiano, tono asciutto.';
const VOCE='{"t":"09:00","k":"v","x":"nome proprio","z":"quartiere","n":"consiglio pratico, massimo 16 parole","c":0,"h":90}';
const KEYS='k: v = luogo da visitare, r = ristorante (in n il piatto da provare), e = serata. c = costo in euro a persona, h = durata in minuti.';
function prompt(t,id,ds,used){
  const d=dest(id),first=!(t.info||{})[id];
  const L=ds.map(x=>{const i=t.days.indexOf(x),a=x.a>9?` disponibile dalle ${hh(x.a)}`:'',b=x.b!=null?` libero solo fino alle 14:30`:'';return`- ${fmt(day(t.date,i),{weekday:'long',day:'numeric',month:'long',year:'numeric'})}${a}${b}`}).join('\n');
  return`Pianifica in modo puntiglioso ${g$(ds.length)} a ${d.n}${d.p&&d.p!=='usa questo nome'?', '+d.p:''} per ${g$(t.ppl,'persona','persone')}, stile ${STILI[t.style]||'comodo'}.\nGiorni:\n${L}\n\nPer ogni giornata intera: due visite al mattino, pranzo, una o due visite al pomeriggio, cena, un’idea per la sera. Nei giorni parziali riempi tutte le ore disponibili. Nessuna fascia vuota. ${REG}\n${used.length?'Non ripetere: '+used.slice(-70).join('; ')+'.\n':''}\nRispondi solo con JSON: {${first?'"citta":{"costo":euro medi al giorno a persona in stile comodo senza voli,"valuta":"","lingua":"","prese":"lettere tipo C/F","iata":"codice dell’aeroporto o della città"},':''}"giorni":[{"tema":"titolo della giornata, massimo 6 parole","voci":[${VOCE}]}]} con esattamente ${ds.length} elementi in giorni, nello stesso ordine. ${KEYS}`}
function gen(msg){const b=$('gen');b.hidden=!G;if(G){$('g-msg').textContent=msg||G.msg;$('g-bar').style.setProperty('--w',Math.max(4,G.done/G.tot*100)+'%')}}
async function enrich(t,only){
  if(G)return toast('Sto già preparando un programma');
  const ds=(only||t.days).filter(d=>!d.fly&&(only||!d.ai));if(!ds.length)return toast('Il programma ha già tutti i nomi');
  const ctl=new AbortController(),id=t.id;G={id,ctl,done:0,tot:ds.length,msg:'Cerco luoghi e ristoranti per '+g$(ds.length)+'. Il programma di base è già pronto qui sotto.'};gen();
  const S=await sampP;if(!S){G=null;gen();return toast('Claude non è disponibile qui: resta il programma di base')}
  const by=new Map;ds.forEach(d=>by.set(d.s,[...(by.get(d.s)||[]),d.u]));let err=null;
  await Promise.all([...by].map(async([s,us])=>{
    for(let i=0;i<us.length&&!err;i+=3){
      const T0=live(id);if(!T0)return;const part=us.slice(i,i+3).map(u=>T0.days.find(d=>d.u===u)).filter(Boolean);if(!part.length)continue;
      const used=T0.days.filter(d=>d.s===s&&(d.ai||only)).flatMap(d=>d.items.filter(x=>x.k!=='t'&&!x.g).map(x=>x.x));
      try{
        const r=await S.json(prompt(T0,s,part,used),{signal:ctl.signal,cache:false}),T1=live(id);if(!T1)return;
        if(r&&r.citta){const c=r.citta,o={};if(num(c.costo)>5)o.c=Math.round(num(c.costo,5,2000));if(str(c.valuta,40))o.cur=str(c.valuta,40);if(str(c.lingua,40))o.lang=str(c.lingua,40);if(/^[A-O](\/[A-O])*$/.test(c.prese))o.plug=c.prese;if(/^[A-Za-z]{3}$/.test(c.iata))o.iata=c.iata.toLowerCase();
          T1.info=T1.info||{};if(dest(s).free){const was=estimate(T1);T1.info[s]=o;const now=estimate(T1);for(const k in now)if(T1.bud[k].p===was[k])T1.bud[k].p=now[k];
            if(o.plug&&!/C/.test(o.plug)&&!T1.pack.some(p=>p.x.endsWith('tipo '+o.plug)))T1.pack.push({x:'Adattatore per prese di tipo '+o.plug,ok:false})}else T1.info[s]={}}
        part.forEach((p,j)=>{const g=r&&Array.isArray(r.giorni)&&r.giorni[j],d=T1.days.find(d=>d.u===p.u);if(!g||!d)return;
          const v=(Array.isArray(g.voci)?g.voci:[]).slice(0,10).map(clean).filter(x=>x&&hr(x.t)>=(d.a??0)-.5&&hr(x.t)<=(d.b!=null?14.5:24));if(!v.length)return;
          d.items=[...d.items.filter(x=>x.k==='t'||x.me),...v];d.tema=str(g.tema,70);d.ai=1;fill(T1,[d]);G&&G.done++});
        save(T1);if(cur===id)rTrip();gen()
      }catch(e){if(!err)err=e||{};if(err.code!=='cancelled')ctl.abort();return}}}));
  const ok=G&&G.done===G.tot;G=null;gen();
  if(err)toast(err.code==='cancelled'?'Fermato: i giorni già pronti restano':ERR[err.code]||'Non sono riuscito a completare tutto: riprova con «Completa con nomi precisi»');
  else toast(ok?'Programma completo':'Qualche giorno è rimasto con le idee di base: puoi riprovare');if(live(id)&&cur===id)rTrip()}
async function swap(di,k){ // un'alternativa per una singola voce
  const t=T(),d=t.days[di],it=d.items[k],tid=t.id,S=await sampP,u=back();
  const local=()=>{const x=d.items.indexOf(it);if(x<0)return;d.items.splice(x,1);fill(t,[d],[it.x]);save();rTrip();toast('Voce cambiata',u)};
  if(!S)return local();toast('Cerco un’alternativa…');
  try{const c=dest(d.s),r=clean(await S.json(`Sono a ${c.n}, ${c.p}, ${fmt(day(t.date,di),{weekday:'long',day:'numeric',month:'long',year:'numeric'})}, ore ${it.t}. Proponi un’alternativa a “${it.x}” dello stesso tipo (${KN[it.k]}), stile ${STILI[t.style]}. Non proporre: ${t.days.filter(x=>x.s===d.s).flatMap(x=>x.items.map(i=>i.x)).slice(0,90).join('; ')}. ${REG}\nRispondi solo con JSON: ${VOCE} ${KEYS} Mantieni t="${it.t}" e k="${it.k}".`,{cache:false}));
    const T1=live(tid),d1=T1&&T1.days.find(x=>x.u===d.u),i1=d1?d1.items.findIndex(x=>x.x===it.x&&x.t===it.t):-1;if(!r||i1<0)throw 0;
    d1.items[i1]={...r,t:it.t,k:it.k};save(T1);if(cur===tid)rTrip();toast('Ora c’è '+r.x,u)}
  catch(e){e&&ERR[e.code]?toast(ERR[e.code]):toast('Nessuna alternativa trovata: riprova')}}
async function check(di){ // orari e aperture cercati sul web
  const t=T(),d=t.days[di],S=await sampP,lim=S&&await S.limits().catch(()=>null);
  if(!lim||!lim.webSearch)return toast('La ricerca web non è disponibile qui: usa i link alla mappa');
  if(G)return toast('Aspetta che finisca il programma');const ctl=new AbortController(),L=d.items.filter(i=>i.k!=='t'&&!i.g);if(!L.length)return toast('Non ci sono ancora luoghi con un nome preciso');
  G={id:t.id,ctl,done:0,tot:1,msg:'Controllo sul web aperture e orari di '+g$(L.length,'luogo','luoghi')+'…'};gen();
  try{const r=await S.json(`Verifica sul web questi luoghi a ${dest(d.s).n} per ${fmt(day(t.date,di),{weekday:'long',day:'numeric',month:'long',year:'numeric'})}: ${L.map((i,k)=>k+') '+i.x+' ore '+i.t).join('; ')}. Per ciascuno di’ se esiste ed è aperto, quel giorno e a quell’ora, e se serve prenotare. Rispondi solo con JSON: [{"i":0,"s":"ok|attenzione|ignoto","w":"massimo 18 parole in italiano","u":"https://fonte"}]`,{webSearch:true,signal:ctl.signal,cache:false});
    const T1=live(t.id),d1=T1&&T1.days.find(x=>x.u===d.u);let n=0;(Array.isArray(r)?r:[]).forEach(o=>{const s=L[o&&o.i],i=s&&d1&&d1.items.find(x=>x.x===s.x&&x.t===s.t);if(i&&str(o.w,200)){i.w=str(o.w,200);i.ws=['ok','attenzione'].includes(o.s)?o.s:'ignoto';i.wu=/^https:\/\//.test(o.u)?str(o.u,400):'';n++}});
    save(T1);toast(n?'Controllati '+n+' luoghi':'Nessuna conferma trovata')}
  catch(e){toast(e&&e.code==='cancelled'?'Controllo fermato':ERR[e&&e.code]||'Controllo non riuscito: riprova')}
  G=null;gen();if(cur===t.id)rTrip()}
// ---------- Globo ----------
const proj=d3.geoOrthographic().translate([300,300]).scale(262).clipAngle(90),path=d3.geoPath(proj);
const grat=d3.geoGraticule().step([20,20])();
let R=[-100,-15,0],P=[],prog=0;
const seen=p=>d3.geoDistance(p,[-R[0],-R[1]])<1.5;
function draw(){
  proj.rotate(R);$('grat').setAttribute('d',path(grat)||'');$('land').setAttribute('d',path(LAND)||'');
  $('arc').setAttribute('d',(P.length>1&&path({type:'LineString',coordinates:P}))||'');
  const on=draft.stops.map(s=>s.s),boxes=[];
  const list=[...D,...draft.stops.map(s=>dest(s.s)).filter(d=>!D.includes(d)&&d.lat!=null)].sort((a,b)=>on.includes(a.id)-on.includes(b.id));
  $('pins').innerHTML=list.map(d=>{const c=[d.lon,d.lat];if(!seen(c))return'';const [x,y]=proj(c),s=on.includes(d.id);let l='';
    if(s){let ly=y-14;while(boxes.some(b=>Math.abs(b[0]-x)<110&&Math.abs(b[1]-ly)<21))ly+=ly>y?21:40;boxes.push([x,ly]);l=`<text x="${x}" y="${ly}" text-anchor="middle">${esc(d.n)}</text>`}
    return`<g class="pin" data-pin="${esc(d.id)}"><title>${esc(d.n)}</title><circle cx="${x}" cy="${y}" r="20" fill="transparent"/><circle cx="${x}" cy="${y}" r="${s?9:5.5}" fill="${s?'var(--sun)':'#fff'}" stroke="#3d0a22" stroke-width="2"/>${l}</g>`}).join('');
  plane()}
function plane(){
  const e=$('plane');if(P.length<2){e.style.display='none';return}
  const n=P.length-1,k=Math.min(n-1,Math.floor(prog)),f=d3.geoInterpolate(P[k],P[k+1]),u=prog-k,a=f(u),ok=seen(a);
  e.style.display=ok?'':'none';if(!ok)return;
  const [x,y]=proj(a),[x2,y2]=proj(f(Math.min(1,u+.01))),[x0,y0]=proj(f(Math.max(0,u-.01)));
  e.setAttribute('transform',`translate(${x} ${y}) rotate(${Math.atan2(y2-y0,x2-x0)*57.3})`)}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let last=0;const tick=t=>{const dt=Math.min(50,t-last);last=t;if(P.length>1){const k=Math.min(P.length-2,Math.floor(prog));prog+=dt/1000*.09/Math.max(.12,d3.geoDistance(P[k],P[k+1]));if(prog>=P.length-1)prog=0;plane()}requestAnimationFrame(tick)};
let spin;
function aim(c){const to=[-c[0],Math.max(-50,Math.min(50,-c[1]*.7)),0];cancelAnimationFrame(spin);if(still){R=to;return draw()}
  const from=[...R],dl=((to[0]-from[0]+540)%360+360)%360-180;let t0;const f=t=>{t0??=t;const u=Math.min(1,(t-t0)/900),e=1-(1-u)**3;R=[from[0]+dl*e,from[1]+(to[1]-from[1])*e,0];draw();if(u<1)spin=requestAnimationFrame(f)};spin=requestAnimationFrame(f)}
{const g=$('globe');let s=null,moved=false;
 g.addEventListener('pointerdown',e=>{s=[e.clientX,e.clientY,...R];moved=false});
 addEventListener('pointermove',e=>{if(!s)return;const dx=e.clientX-s[0],dy=e.clientY-s[1];if(Math.hypot(dx,dy)<5&&!moved)return;moved=true;cancelAnimationFrame(spin);const k=.32*600/g.clientWidth;R=[s[2]+dx*k,Math.max(-70,Math.min(70,s[3]-dy*k)),0];draw()});
 addEventListener('pointerup',()=>s=null);addEventListener('pointercancel',()=>s=null);
 g.addEventListener('click',e=>{const p=e.target.closest('[data-pin]');if(p&&!moved)toggle(p.dataset.pin)})}

// ---------- Stato e salvataggio ----------
const KEY='lahelly1',plus=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
let draft={mode:'auto',stops:[{s:'tokyo',n:5},{s:'kyoto',n:3}],from:'Roma',fp:FROM.Roma,date:plus(60),end:plus(67),ppl:2,style:1};
let trips=[],cur=null,dirty=new Set(),gone=new Set(),col=null,mode='wait',sample=null,tab='giorni',di=0,ed=-1;
// i viaggi salvati con la versione precedente vengono completati con i campi nuovi
function fix(t){t.info=t.info||{};t.style=t.style??1;t.bud.cibo=t.bud.cibo||{p:0,s:0};t.days.forEach(d=>{d.u=d.u||uid();d.items=d.items||[];d.items.forEach(i=>{if(!i.k){i.k=/^(Volo|Trasferimento) /.test(i.x)?'t':'v'}})});return t}
try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');trips=(s.trips||[]).map(fix);cur=s.cur;dirty=new Set(s.dirty);gone=new Set(s.gone)}catch(e){}
if(!trips.length){const t=build(draft);sample=t.id;trips=[t]}
const T=()=>trips.find(t=>t.id===cur)||trips[0];
function local(){try{localStorage.setItem(KEY,JSON.stringify({trips:trips.filter(t=>t.id!==sample),cur,dirty:[...dirty],gone:[...gone]}));return true}catch(e){return false}}
let st,busy=false;
function save(t=T()){if(t){if(t.id===sample)sample=null;dirty.add(t.id)}clearTimeout(st);st=setTimeout(flush,600);local();status()}
async function flush(){
  if(!col||busy)return;busy=true;let bad=false;
  for(const id of[...gone])try{await col.db.doc(col.path+'/'+id).delete();gone.delete(id)}catch(e){bad=true}
  for(const id of[...dirty]){const t=trips.find(t=>t.id===id);dirty.delete(id);if(t)try{await col.db.doc(col.path+'/'+id).set(JSON.parse(JSON.stringify(t)))}catch(e){dirty.add(id);bad=true}}
  busy=false;mode=bad?'err':'ok';local();status();if(!bad&&(dirty.size||gone.size))flush()}
function status(){
  $('state').textContent=sample&&T().id===sample?'Viaggio d’esempio: creane uno tuo dal modulo in alto.':mode==='ok'?(dirty.size?'Salvataggio…':'Salvato nel tuo account.'):mode==='err'?'Non riesco a salvare online: le modifiche restano in questo browser.':mode==='loc'?'Salvato solo in questo browser.':'Carico i tuoi viaggi…'}
async function connect(){
  try{
    const c=window.claude;if(!c||!c.use)throw 0;
    const [db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)throw 0;
    const id=await user.id();if(!id)throw 0;const path='data/users/'+id,snap=await db.collection(path).get();
    if(snap.metadata&&snap.metadata.fromCache)throw 0;
    const map=new Map;snap.docs.forEach(d=>{const t=d.data();if(t&&Array.isArray(t.days)&&t.days.length&&t.bud&&!gone.has(d.id))map.set(d.id,fix(JSON.parse(JSON.stringify({...t,id:d.id}))))});
    trips.forEach(t=>{if(dirty.has(t.id))map.set(t.id,t)});
    if(map.size){trips=[...map.values()];sample=null}else if(!sample){const t=build(draft);sample=t.id;trips=[t]}
    col={db,path};mode='ok';local();
    const f=document.activeElement;if(!(f&&f.closest&&f.closest('#viaggio')&&dirty.has(T().id)))rTrip();else rSel();
    flush()
  }catch(e){mode='loc'}
  status()}
// ---------- Modulo ----------
function rForm(move=true){
  const au=draft.mode==='auto';document.querySelectorAll('#mode button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.m==='auto')===au)));
  $('man').hidden=au;$('l-end').hidden=!au;$('l-style').hidden=au;$('go').textContent=au?'Genera il viaggio':'Crea il viaggio';
  $('stops').innerHTML=draft.stops.map((s,i)=>`<li><b>${esc(dest(s.s).n)}</b><button type="button" class="x" data-a="s-" data-i="${i}" aria-label="Un giorno in meno">−</button><span>${g$(s.n)}</span><button type="button" class="x" data-a="s+" data-i="${i}" aria-label="Un giorno in più">+</button><button type="button" class="x" data-a="sx" data-i="${i}" aria-label="Togli ${esc(dest(s.s).n)}">×</button></li>`).join('')||'<li style="padding:12px 0">Nessuna tappa: cercane una qui sotto o toccala sul globo.</li>';
  $('f-from').value=draft.from;$('f-date').value=draft.date;$('f-end').value=draft.end;$('f-ppl').value=draft.ppl;$('f-style').value=draft.style;
  const n=diff(draft.date,draft.end)+1;$('f-note').textContent=au?(n>0?g$(n)+'. Le tappe le scelgo io in base a stagione, durata e distanza.':'La data di ritorno viene prima della partenza.'):'';
  P=legs(draft.fp,draft.stops.map(s=>s.s));prog=0;
  $('route').textContent=draft.stops.length?draft.stops.map(s=>dest(s.s).n).join(', ')+': circa '+(Math.round(sumKm(P)/100)*100).toLocaleString('it-IT')+' km':'Il tuo giro parte da '+draft.from;
  if(move){const q=draft.stops.map(s=>pt(s.s)).filter(Boolean);aim(q.length?d3.geoCentroid({type:'MultiPoint',coordinates:q}):draft.fp)}else draw()}
function toggle(id){const i=draft.stops.findIndex(s=>s.s===id);draft.mode='man';i<0?draft.stops.push({s:id,n:4}):draft.stops.splice(i,1);rForm();rCards();toast(dest(id).n+(i<0?' aggiunta alle tappe':' tolta dalle tappe'))}
combo($('f-add'),c=>{$('f-add').value='';if(!draft.stops.some(s=>s.s===c.id))toggle(c.id)});
combo($('f-from'),c=>{if(c.pt){draft.from=c.n;draft.fp=c.pt}rForm()});$('f-from').addEventListener('done',()=>$('f-from').value=draft.from);
$('f-date').onchange=e=>{if(e.target.value){const n=Math.max(0,diff(draft.date,draft.end));draft.date=e.target.value;if(diff(draft.date,draft.end)<0)draft.end=iso(day(draft.date,n))}rForm(false)};
$('f-end').onchange=e=>{if(e.target.value)draft.end=e.target.value;rForm(false)};
$('f-ppl').onchange=e=>e.target.value=draft.ppl=Math.round(num(e.target.value,1,20));$('f-style').onchange=e=>draft.style=+e.target.value;
function make(auto){
  if(auto){const n=diff(draft.date,draft.end)+1;if(n<2)return toast('Servono almeno due giorni: controlla le date');if(n>60)return toast('Al massimo 60 giorni per volta');draft.stops=autoStops(draft.date,n,draft.fp)}
  else if(!draft.stops.length)return toast('Scegli almeno una tappa');
  if(sample){trips=trips.filter(t=>t.id!==sample);sample=null}
  const t=build(draft);if(auto)t.auto=1;trips.push(t);cur=t.id;tab='giorni';di=0;ed=-1;save(t);rForm();rCards();rTrip();$('viaggio').scrollIntoView();enrich(t)}
$('form').onsubmit=e=>{e.preventDefault();if(G)return toast('Aspetta o ferma il programma in corso');make(draft.mode==='auto')};

// ---------- Destinazioni ----------
const F={q:'',k:'',m:0,o:0,all:false};
$('mese').innerHTML='<option value="0">Tutti i mesi</option>'+MESI.map((m,i)=>`<option value="${i+1}">${m}</option>`).join('');
const PAL=[['#f3d3dc','#dba0b3','#a84f70','#4f0f2b'],['#f2d9cf','#dfa9a8','#a5506a','#480d28'],['#ead0dc','#cc97b2','#8e4069','#3f0c2a']];
const ART={
 city:p=>`<path d="M0 200V118h34V92h30v26h22V64h34v54h26V100h40v-50l14-18 14 18v68h26V84h36v34h30v-16h40V200z" fill="${p[1]}"/><path d="M0 200v-48h50v-28h38v28h30v-44h42v60h36v-34h44v26h40v-40h34v40h46v40z" fill="${p[2]}"/><path d="M62 134h6v8h-6zm14 0h6v8h-6zm54-14h6v8h-6zm14 14h6v8h-6zm78 10h6v8h-6zm66-14h6v8h-6z" fill="#e8c78d"/>`,
 sea:p=>`<path d="M0 124q60-46 120-16t100-10q60-22 140 26v76H0z" fill="${p[1]}"/><path d="M0 128h360v72H0z" fill="${p[2]}"/><path d="M40 146h70M150 140h50M230 152h80M90 164h60" stroke="${p[0]}" stroke-width="4" stroke-linecap="round"/><path d="M0 200q90-46 200-24t160-6v30z" fill="${p[0]}"/><path d="M286 184q-4-50 12-88" stroke="${p[3]}" stroke-width="7" fill="none"/><path d="M298 96q-34-20-56 8 30-10 56-8-30 4-38 36 18-28 38-36 26 2 38 34-2-36-38-34 24-18 50 0-20-30-50 0z" fill="${p[3]}"/>`,
 mount:p=>`<path d="M-20 200 90 70l60 70 80-110 150 170z" fill="${p[1]}"/><path d="m230 30 40 46-22-6-14 16-14-18-16 8zM90 70l26 30-16-4-10 12-10-12-14 4z" fill="#fff"/><path d="m230 30 150 170H260z" fill="${p[2]}" fill-opacity=".45"/><path d="M0 200v-32q90-40 180-8t180-14v54z" fill="${p[3]}"/>`,
 desert:p=>`<path d="m60 160 80-94 80 94z" fill="${p[1]}"/><path d="m140 66 80 94h-60z" fill="${p[2]}"/><path d="m210 160 52-60 52 60z" fill="${p[1]}"/><path d="m262 100 52 60h-38z" fill="${p[2]}"/><path d="M0 152q100-30 190 6t170-10v52H0z" fill="${p[2]}"/><path d="M0 184q120-40 220-10t140 0v26H0z" fill="${p[3]}"/>`,
 temple:p=>`<path d="M0 150q80-60 180-30t180-10v90H0z" fill="${p[1]}"/><path d="M118 92q62-8 124 0l12-16q-74 14-148 0zM132 122h96v-10h-96zM140 74q40-6 80 0l10-14q-50 10-100 0zM150 58q30-4 60 0l-30-32z" fill="${p[3]}"/><path d="M142 92h12v88h-12zM206 92h12v88h-12zM172 74h16v18h-16z" fill="${p[2]}"/><path d="M0 200v-22q180-20 360 0v22z" fill="${p[3]}"/>`,
 dome:p=>`<path d="M0 150q90-34 180-8t180-12v70H0z" fill="${p[1]}"/><path d="M110 180v-54h140v54zM124 126q0-56 56-62 56 6 56 62zM177 44h6v24h-6z" fill="${p[2]}"/><path d="M180 64q56 6 56 62h14v54h-50V126q4-40-20-62z" fill="${p[3]}" fill-opacity=".4"/><path d="M78 180V76l8-20 8 20v104zM266 180V76l8-20 8 20v104zM168 180v-26q12-20 24 0v26z" fill="${p[3]}"/><path d="M0 200v-22h360v22z" fill="${p[3]}"/>`};
const art=(d,i)=>{const j=D.slice(0,i).filter(x=>x.s===d.s).length,p=PAL[(j+d.s.length)%3];return`<svg viewBox="0 0 360 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 0h360v200H0z" fill="${p[0]}"/><circle cx="${[112,250,215][(j+i)%3]}" cy="48" r="24" fill="#e8c78d"/>${ART[d.s](p)}</svg>`};

function rCards(){
  $('conts').innerHTML=['',...new Set(D.map(d=>d.k))].map(k=>`<button data-a="k" data-k="${k}" aria-pressed="${F.k===k}">${k||'Tutto il mondo'}</button>`).join('');
  const q=norm(F.q.trim());
  let L=D.filter(d=>(!F.k||d.k===F.k)&&(!F.m||d.m.includes(F.m))&&(!q||norm(d.n+' '+d.p).includes(q)));
  const far=d=>km(draft.fp,[d.lon,d.lat]);if(F.o===1)L.sort((a,b)=>a.c-b.c);if(F.o===2)L.sort((a,b)=>far(a)-far(b));
  const flt=q||F.k||F.m,cut=!F.all&&!flt&&L.length>8;$('more').hidden=!cut;if(cut)L=L.slice(0,8);
  const O=q?find(F.q,12).filter(c=>c.id.startsWith('x:')):[],on=id=>draft.stops.some(s=>s.s===id);
  $('cards').innerHTML=L.map(d=>`<article>${art(d,D.indexOf(d))}<div><h3>${esc(d.n)}</h3><p class="soft">${esc(d.p)}, ${esc(d.lang)}, ${esc(d.cur)}</p><div class="mon" role="img" aria-label="Mesi migliori: ${d.m.map(m=>MESI[m-1]).join(', ')}">${MESI.map((m,i)=>`<i class="${d.m.includes(i+1)?'on':''}">${m[0]}</i>`).join('')}</div><div class="row"><span><b>${d.c} €</b> al giorno</span><button data-a="pick" data-id="${d.id}" aria-pressed="${on(d.id)}">${on(d.id)?'Tra le tappe':'Aggiungi'}</button></div></div></article>`).join('')
   +O.map(c=>`<article class="oth"><div><h3>${esc(c.n)}</h3><p class="soft">${esc(c.p)}</p><div class="row"><span></span><button data-a="pick" data-id="${esc(c.id)}" aria-pressed="${on(c.id)}">${on(c.id)?'Tra le tappe':'Aggiungi'}</button></div></div></article>`).join('')
   +(!L.length&&!O.length?'<p>Nessuna città trovata.</p>':'')}
$('q').oninput=e=>{F.q=e.target.value.slice(0,50);rCards()};$('mese').onchange=e=>{F.m=+e.target.value;rCards()};$('ord').onchange=e=>{F.o=+e.target.value;rCards()};$('more').onclick=()=>{F.all=true;rCards()};cityReady.then(()=>F.q&&rCards());

// ---------- Il mio viaggio: una scheda alla volta ----------
const TABS=[['giorni','Giorno per giorno'],['luoghi','Da visitare'],['tavola','Ristoranti'],['prenota','Voli e hotel'],['budget','Budget'],['valigia','Valigia']];
function rSel(){$('t-sel').innerHTML=trips.map(t=>`<option value="${esc(t.id)}">${esc(t.name||'Senza nome')}</option>`).join('');$('t-sel').value=T().id}
function setTab(k){tab=k;$('tabs').innerHTML=TABS.map(([i,n])=>`<button role="tab" data-a="tab" data-k="${i}" aria-selected="${i===k}" aria-controls="p-${i}">${n}</button>`).join('');TABS.forEach(([i])=>$('p-'+i).hidden=i!==k)}
function rFacts(){
  const t=T(),n=diff(iso(new Date()),t.date),e=t.days.length;
  $('facts').textContent=`${fmt(day(t.date),{day:'numeric',month:'long'})} – ${fmt(day(t.date,e-1),{day:'numeric',month:'long',year:'numeric'})}, ${g$(e)}, ${g$(t.ppl,'persona','persone')}, da ${t.from}. `+(n>0?(n===1?'Manca un giorno.':'Mancano '+n+' giorni.'):n>-e?'Sei in viaggio.':'Viaggio concluso.')}
function rTrip(){
  const t=T();if(cur!==t.id){cur=t.id;di=0;ed=-1}di=Math.max(0,Math.min(di,t.days.length-1));
  rSel();if(document.activeElement!==$('t-name'))$('t-name').value=t.name;rFacts();setTab(tab);rRail();rOne();rLists();rBook();rBud(1);rPack();status()}
function rRail(){const t=T(),x=$('rail').scrollLeft,y=$('rail').scrollTop;
  $('rail').innerHTML=stopsOf(t).map(s=>`<p>${esc(dest(s.s).n)}</p>`+t.days.slice(s.i,s.i+s.n).map((d,j)=>`<button data-a="day" data-d="${s.i+j}"${s.i+j===di?' aria-current="true"':''}><b>${s.i+j+1}</b><span>${fmt(day(t.date,s.i+j),{weekday:'short',day:'numeric',month:'short'})}</span></button>`).join('')).join('');
  $('rail').scrollLeft=x;$('rail').scrollTop=y;
  const b=$('rail').querySelector('[aria-current]'),r=$('rail');if(b){if(b.offsetLeft-r.offsetLeft<r.scrollLeft||b.offsetLeft-r.offsetLeft+b.offsetWidth>r.scrollLeft+r.clientWidth)r.scrollLeft=b.offsetLeft-r.offsetLeft-20;if(b.offsetTop-r.offsetTop<r.scrollTop||b.offsetTop-r.offsetTop+b.offsetHeight>r.scrollTop+r.clientHeight)r.scrollTop=b.offsetTop-r.offsetTop-60}}
const where=(a,c)=>maps(a.g?a.q||a.x:a.x,[a.g?'':a.z,c.n,c.p==='usa questo nome'?'':c.p].filter(Boolean).join(', '));
function rOne(){
  const t=T(),d=t.days[di],c=inf(t,d.s),pts=d.items.filter(i=>i.k!=='t'&&!i.g).slice(0,9).map(i=>i.x+', '+c.n);
  let o='';try{if(c.tz){const h=offs(c.tz);o=h?`${h>0?'+':'−'}${String(Math.abs(h)).replace('.',',')} h sull’Italia`:'stessa ora dell’Italia'}}catch(e){}
  const facts=[c.p,c.cur,c.lang,c.plug&&'prese '+c.plug,o].filter(Boolean).map(esc).join(' · ');
  $('one').innerHTML=`<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><p>${fmt(day(t.date,di),{weekday:'long',day:'numeric',month:'long'})}, giorno ${di+1} di ${t.days.length}</p><span class="row" style="flex-wrap:nowrap;gap:4px"><button class="x" data-a="day" data-d="${di-1}" aria-label="Giorno precedente"${di?'':' disabled'}>‹</button><button class="x" data-a="day" data-d="${di+1}" aria-label="Giorno successivo"${di<t.days.length-1?'':' disabled'}>›</button></span></div>
  <h3>${esc(d.fly?'In viaggio verso '+c.n:d.tema||c.n)}</h3><p class="soft sm" style="margin-bottom:16px">${d.tema?esc(c.n)+' · ':''}${facts}</p>
  ${d.items.map((a,k)=>`<div class="it"><time>${esc(a.t||'--:--')}</time><div><span class="k">${KN[a.k]||KN.v}${a.z?', '+esc(a.z):''}${a.h?', '+(a.h>=60?String(Math.round(a.h/30)/2).replace('.',',')+' h':a.h+' min'):''}</span><h4>${esc(a.x||'Senza nome')}</h4>${a.n?`<p class="soft">${esc(a.n)}</p>`:''}${a.w?`<p class="sm">${a.ws==='attenzione'?'<b>Attenzione:</b> ':a.ws==='ok'?'<b>Verificato:</b> ':''}${esc(a.w)}${a.wu?' '+A$(a.wu,'Fonte'):''}</p>`:''}</div><div class="pr">${a.c?eur(a.c)+' a testa':a.k==='t'?'':a.k==='r'?'':'Gratis'}</div>
   ${k===ed?`<div class="ed" data-k="${k}"><label class="w">Cosa<input id="e-x" data-f="x" value="${esc(a.x)}" maxlength="160"></label><label>Ora<input id="e-t" type="time" data-f="t" value="${esc(a.t)}"></label><label>Euro a testa<input id="e-c" type="number" min="0" data-f="c" value="${a.c||''}"></label><label>Tipo<select id="e-k" data-f="k">${Object.entries(KN).map(([v,n])=>`<option value="${v}"${v===a.k?' selected':''}>${n}</option>`).join('')}</select></label><label>Giorno<select id="e-d" data-f="d">${t.days.map((_,n)=>`<option value="${n}"${n===di?' selected':''}>${n+1}</option>`).join('')}</select></label><label class="w">Nota<input id="e-n" data-f="n" value="${esc(a.n)}" maxlength="220"></label><div class="row w"><button class="go" data-a="done">Fatto</button><button data-a="ix">Elimina</button></div></div>`
   :`<div class="lk" style="grid-column:2/-1">${a.k==='t'?'<button data-a="tab" data-k="prenota">Voli e hotel</button>':A$(where(a,c),a.g?'Scegli sulla mappa':'Mappa')+`<button data-a="swap" data-k="${k}">Cambia</button>`}<button data-a="edit" data-k="${k}">Modifica</button></div>`}</div>`).join('')}
  <div class="row acts">${!d.fly&&d.items.filter(i=>i.k!=='t').length<4&&d.a==null&&d.b==null?'<button class="go" data-a="fill">Riempi la giornata</button>':''}${t.days.some(x=>!x.ai&&!x.fly)?'<button class="go" data-a="ai">Completa con nomi precisi</button>':''}${pts.length>1?A$('https://www.google.com/maps/dir/?api=1&travelmode=transit'.replace('&travelmode=transit','')+'&origin='+u8(pts[0])+'&destination='+u8(pts[pts.length-1])+(pts.length>2?'&waypoints='+u8(pts.slice(1,-1).join('|')):''),'Percorso del giorno').replace('<a ','<a class="btn" '):''}<button data-a="chk">Verifica aperture sul web</button>${d.fly?'':'<button data-a="redo">Rigenera il giorno</button>'}<button data-a="i+">Aggiungi attività</button></div>
  <div class="lk"><button data-a="d+">Aggiungi un giorno a ${esc(c.n)}</button>${t.days.length>1?'<button data-a="dx">Elimina questo giorno</button>':''}${t.auto?'<button data-a="again">Proponi un altro viaggio</button>':''}</div>`}
function rLists(){
  const t=T();[['luoghi',a=>a.k==='v'||a.k==='e'],['tavola',a=>a.k==='r']].forEach(([id,f])=>{
    $('p-'+id).innerHTML=stopsOf(t).map(s=>{const c=inf(t,s.s),L=t.days.slice(s.i,s.i+s.n).flatMap((d,j)=>d.items.filter(f).map(a=>[a,s.i+j]));
      const N=L.filter(([a])=>!a.g),X=L.length-N.length,extra=id==='tavola'?(RIST[s.s]||[]).filter(r=>!L.some(([a])=>a.x===r.x)):[];
      return`<p class="sec">${esc(c.n)}</p><div class="list">${N.map(([a,i])=>`<article><span class="k">${[a.z,a.c?eur(a.c)+' a testa':id==='luoghi'?'gratis':''].filter(Boolean).map(esc).join(', ')}</span><h4>${esc(a.x)}</h4>${a.n?`<p class="soft">${esc(a.n)}</p>`:''}<div class="lk"><button data-a="jump" data-d="${i}">Giorno ${i+1}, ${esc(a.t)}</button>${A$(where(a,c),'Mappa')}</div></article>`).join('')}${extra.map(a=>`<article><span class="k">${esc(a.z)}, ${eur(a.c)} a testa</span><h4>${esc(a.x)}</h4><p class="soft">${esc(a.n)}. Non ancora in programma.</p><div class="lk">${A$(maps(a.x,c.n),'Mappa')}</div></article>`).join('')}</div>${X?`<p class="soft" style="margin-top:10px">${X===1?'Una voce è ancora un’idea':X+' voci sono ancora idee'} senza nome preciso: usa «Completa con nomi precisi» nella scheda dei giorni.</p>`:''}`}).join('')
     +(id==='tavola'?'<p class="sm soft" style="margin-top:20px">Prima di andare controlla sulla mappa che il locale sia aperto e se serve prenotare.</p>':'')})}
const sky=(a,b,d1,d2,p)=>`https://www.skyscanner.it/trasporti/voli/${a}/${b}/${d1.slice(2).replace(/-/g,'')}/${d2?d2.slice(2).replace(/-/g,'')+'/':''}?adultsv2=${p}`;
const gfl=(a,b,d1,d2,p)=>'https://www.google.com/travel/flights?hl=it&curr=EUR&q='+u8(`Voli da ${a} a ${b} il ${d1}${d2?' ritorno '+d2:' solo andata'} per ${p} adulti`);
function rBook(){
  const t=T(),S=stopsOf(t),p=t.ppl,at=i=>iso(day(t.date,i)),nice=s=>fmt(day(s),{weekday:'short',day:'numeric',month:'long'}),end=at(t.days.length-1);
  const code=(id)=>IATA[id]||inf(t,id).iata,N=[{n:t.from,p:fromPt(t),c:IATA[t.from]},...S.map(s=>({n:dest(s.s).n,p:pt(s.s),c:code(s.s),d:at(s.i),far:!dest(s.s).free||dest(s.s).p})),{n:t.from,p:fromPt(t),c:IATA[t.from],d:end}];
  const fly=(a,b,d1,d2)=>A$(gfl(a.n,b.n,d1,d2,p),'Google Voli')+(a.c&&b.c&&a.c!==b.c?' '+A$(sky(a.c,b.c,d1,d2,p),'Skyscanner'):'');
  const L=S.length===1?[[`${t.from} – ${N[1].n}, andata e ritorno`,`${nice(t.date)} e ${nice(end)}, ${g$(p,'adulto','adulti')}`,km(N[0].p,N[1].p)>600||!N[1].p,N[0],N[1],t.date,end]]
   :N.slice(1).map((b,i)=>[`${N[i].n} – ${b.n}`,`${nice(b.d)}, ${g$(p,'adulto','adulti')}`,km(N[i].p,b.p)>600||!b.p||!N[i].p,N[i],b,b.d,'']);
  $('p-prenota').innerHTML='<p class="sec">Voli e trasferimenti</p>'+L.map(([h,s,f,a,b,d1,d2])=>`<div class="bk"><p><b>${esc(h)}</b><br><span class="soft">${esc(s)}</span></p><div class="row">${f?fly(a,b,d1,d2):A$(`https://www.google.com/maps/dir/?api=1&origin=${u8(a.n)}&destination=${u8(b.n)}&travelmode=transit`,'Treni e bus')+' '+fly(a,b,d1,d2)}</div></div>`).join('')
   +'<p class="sec">Hotel</p>'+S.map(s=>{const d=dest(s.s),f=t.days[s.i].fly?1:0,a=at(s.i+f),l=s.i+s.n,b=at(Math.min(l,t.days.length-1)),q=[d.n,d.p==='usa questo nome'?'':d.p].filter(Boolean).join(', '),n=diff(a,b);if(n<1)return'';
     return`<div class="bk"><p><b>${esc(d.n)}</b><br><span class="soft">${nice(a)} – ${nice(b)}, ${g$(n,'notte','notti')}</span></p><div class="row">${A$(`https://www.booking.com/searchresults.it.html?ss=${u8(q)}&checkin=${a}&checkout=${b}&group_adults=${p}&no_rooms=${Math.ceil(p/2)}&group_children=0`,'Booking.com')} ${A$(`https://www.airbnb.it/s/${u8(q)}/homes?checkin=${a}&checkout=${b}&adults=${p}`,'Airbnb')}</div></div>`}).join('')
   +'<p class="sm soft" style="margin-top:16px">Si aprono i siti esterni con città, date e persone già inserite. Prezzo e pagamento li gestiscono loro: ricontrolla i dati prima di acquistare. Per i luoghi senza aeroporto scegli lo scalo più vicino.</p>'
   +`<div class="ed" style="margin-top:20px"><label>Partenza<input id="t-date" type="date" value="${esc(t.date)}"></label><label>Persone<input id="t-ppl" type="number" min="1" max="20" value="${t.ppl}"></label><label class="cb">Aggiungi una città al viaggio<input id="t-add" placeholder="Cerca una città"></label></div>`;
  combo($('t-add'),c=>{const t=T(),u=back(),l=t.days[t.days.length-1],ls=l.s,ret=l.items.filter(i=>i.k==='t'&&i.t==='18:00');l.items=l.items.filter(i=>!ret.includes(i));delete l.b;
    const ds=newDays(c.id,3);arrive(ds,c.id,dest(ls).n,pt(ls),offOf(ls,pt(ls)));t.days.push(...ds);const z=ds[2],r=leg(dest(c.id).n,t.from,km(pt(c.id),fromPt(t)));z.b=13.5;z.items.push({t:'18:00',k:'t',x:r.x,c:0,n:`Circa ${Math.max(1,Math.round(r.h))} h`});
    fill(t,[l,...ds]);di=t.days.length-3;tab='giorni';save();rTrip();toast(c.n+' aggiunta, 3 giorni',u)})}
$('p-prenota').addEventListener('change',e=>{const t=T();if(e.target.id==='t-date'&&e.target.value){t.date=e.target.value;save();rTrip()}if(e.target.id==='t-ppl'){t.ppl=Math.round(num(e.target.value,1,20));save();rTrip()}});
const back=()=>{const s=JSON.stringify(T());return()=>{const o=JSON.parse(s);trips=trips.map(t=>t.id===o.id?o:t);save(o);rTrip()}};
$('one').addEventListener('input',e=>{const f=e.target.dataset.f;if(!f||f==='d')return;const a=T().days[di].items[ed];a[f]=f==='c'?num(e.target.value):e.target.value;if(f==='x'){delete a.g;delete a.w}a.me=1;save()});
$('t-sel').onchange=e=>{cur=e.target.value;di=0;ed=-1;local();rTrip()};
$('t-name').oninput=e=>{T().name=e.target.value;save();rSel()};

// ---------- Budget e valigia ----------
const somma=(t,f)=>t.days.reduce((s,d)=>s+d.items.reduce((a,i)=>a+(f(i)?+i.c||0:0),0),0)*t.ppl;
const plan=(t,k)=>k==='att'?somma(t,i=>i.k!=='r'):k==='cibo'&&t.days.some(d=>d.items.some(i=>i.k==='r'))?somma(t,i=>i.k==='r')+10*(MULT[t.style]??1)*t.days.length*t.ppl:null;
function rBud(all){
  const t=T();if(all)$('buds').innerHTML=CATS.map(([k,n])=>`<div class="b"><b>${n}</b>${plan(t,k)!=null?`<span>${eur(plan(t,k))}</span>`:`<input id="bp-${k}" type="number" min="0" data-c="${k}" data-f="p" value="${t.bud[k].p}" aria-label="${n}, previsto">`}<input id="bs-${k}" type="number" min="0" data-c="${k}" data-f="s" value="${t.bud[k].s||''}" placeholder="0" aria-label="${n}, speso"><div class="bar"><i id="bar-${k}"></i></div></div>`).join('');
  let p=0,s=0;CATS.forEach(([k])=>{const pp=plan(t,k)??t.bud[k].p,ss=t.bud[k].s;p+=pp;s+=ss;const b=$('bar-'+k);b.style.width=Math.min(100,pp?ss/pp*100:ss?100:0)+'%';b.className=ss>pp?'over':''});
  $('b-tot').textContent=eur(p);$('b-sub').textContent=eur(p/t.ppl)+' a persona. '+(s?(s>p?'Hai sforato di '+eur(s-p):'Speso '+eur(s)+', restano '+eur(p-s))+'.':'Ancora nessuna spesa segnata.')}
$('buds').oninput=e=>{const {c,f}=e.target.dataset;if(!c)return;T().bud[c][f]=num(e.target.value);save();rBud()};
function rPack(){const p=T().pack;$('p-n').textContent=p.filter(x=>x.ok).length+' di '+p.length+' in valigia';
  $('pack').innerHTML=p.map((x,i)=>`<li><label><input type="checkbox" id="pk-${i}" data-i="${i}"${x.ok?' checked':''}><span>${esc(x.x)}</span></label><button class="x" data-a="px" data-i="${i}" aria-label="Togli ${esc(x.x)}">×</button></li>`).join('')}
$('pack').onchange=e=>{const p=T().pack;p[e.target.dataset.i].ok=e.target.checked;save();$('p-n').textContent=p.filter(x=>x.ok).length+' di '+p.length+' in valigia'};
$('padd').onsubmit=e=>{e.preventDefault();const v=$('p-new').value.trim();if(!v)return;T().pack.push({x:v,ok:false});$('p-new').value='';save();rPack()};

// ---------- Pulsanti ----------
const text=t=>t.name+'\n'+t.days.map((d,i)=>'\nGiorno '+(i+1)+', '+fmt(day(t.date,i),{weekday:'long',day:'numeric',month:'long'})+' – '+(d.tema||dest(d.s).n)+'\n'+d.items.map(a=>'  '+(a.t||'--:--')+'  '+a.x+(a.z?', '+a.z:'')+(a.c?' ('+eur(a.c)+' a testa)':'')+(a.n?'\n         '+a.n:'')).join('\n')).join('\n')+'\n\nBudget previsto: '+$('b-tot').textContent+' per '+g$(t.ppl,'persona','persone');
const go=k=>{setTab(k);$('viaggio').scrollIntoView()};
const A={
 mode:b=>{draft.mode=b.m;rForm(false)},
 's-':b=>{const s=draft.stops[b.i];s.n=Math.max(1,s.n-1);rForm(false)},'s+':b=>{const s=draft.stops[b.i];s.n=Math.min(60,s.n+1);rForm(false)},
 sx:b=>toggle(draft.stops[b.i].s),pick:b=>toggle(b.id),k:b=>{F.k=b.k;rCards()},
 tab:b=>setTab(b.k),day:b=>{di=+b.d;ed=-1;rRail();rOne();if($('one').getBoundingClientRect().top<60)$('p-giorni').scrollIntoView({block:'start'})},
 jump:b=>{di=+b.d;ed=-1;rRail();rOne();go('giorni')},
 stop:()=>G&&G.ctl.abort(),ai:()=>enrich(T()),chk:()=>check(di),swap:b=>swap(di,+b.k),
 redo:async()=>{const t=T(),d=t.days[di];if(await sampP)return enrich(t,[d]);const u=back(),old=d.items.filter(i=>i.k!=='t').map(i=>i.x);d.items=d.items.filter(i=>i.k==='t');fill(t,[d],old);save();rTrip();toast('Giornata rigenerata',u)},
 again:()=>{if(G)return toast('Aspetta o ferma il programma in corso');const t=T(),n=t.days.length,s=autoStops(t.date,n,fromPt(t)),o=build({stops:s,from:t.from,fp:fromPt(t),date:t.date,ppl:t.ppl,style:t.style}),u=back();o.id=t.id;o.auto=1;trips=trips.map(x=>x===t?o:x);di=0;ed=-1;draft.stops=s;save(o);rForm();rTrip();toast('Nuova proposta',u);enrich(o)},
 edit:b=>{ed=+b.k;rOne();$('e-x').focus()},
 done:()=>{const t=T(),a=t.days[di].items[ed],to=+$('e-d').value;if(to!==di){t.days[di].items.splice(ed,1);t.days[to].items.push(a);sortD(t.days[to]);toast('Spostata al giorno '+(to+1))}if(!a.x.trim())a.x='Tempo per voi';sortD(t.days[di]);ed=-1;save();rTrip()},
 ix:()=>{const u=back();T().days[di].items.splice(ed,1);ed=-1;save();rTrip();toast('Attività eliminata',u)},
 'i+':()=>{const d=T().days[di];d.items.push({t:'16:30',k:'v',x:'',c:0,n:'',z:'',me:1});ed=d.items.length-1;save();rOne();$('e-x').focus()},
 fill:()=>{const u=back();fill(T(),[T().days[di]]);save();rTrip();toast('Giornata completata',u)},
 'd+':()=>{const t=T(),u=back(),d=t.days[di],n=newDays(d.s,1)[0];if(d.b!=null){t.days.splice(di,0,n);if(d.a!=null){n.a=d.a;delete d.a;const f=d.items.filter(i=>i.k==='t'&&hr(i.t)<12);n.items.push(...f);d.items=d.items.filter(i=>!f.includes(i))}}else{t.days.splice(di+1,0,n);di++}fill(t,[n,d]);save();rTrip();toast('Giorno aggiunto e completato',u)},
 dx:()=>{const t=T(),u=back(),[d]=t.days.splice(di,1);
   const mv=d.items.filter(i=>i.k==='t'),nx=t.days[di],pv=t.days[di-1];if(d.b!=null&&pv){pv.b=13.5;pv.items=pv.items.filter(i=>i.k==='t'||hr(i.t)<=14);pv.items.push(...mv.filter(i=>i.t==='18:00'));sortD(pv)}
   else if(mv.length&&nx&&nx.s===d.s){nx.items=nx.items.filter(i=>i.k==='t');nx.items.unshift(...mv);nx.fly=d.fly;nx.a=d.a;if(d.fly&&t.days[di+1]&&t.days[di+1].s===d.s)t.days[di+1].a=9;fill(t,[nx])}
   ed=-1;save();rTrip();toast('Giorno eliminato',u)},
 px:b=>{const u=back();T().pack.splice(b.i,1);save();rPack();toast('Oggetto tolto',u)},
 calc:()=>{const t=T(),u=back(),e=estimate(t);for(const k in e)t.bud[k].p=e[k];save();rBud(1);toast('Stime aggiornate',u)},
 dup:()=>{const t=JSON.parse(JSON.stringify(T()));t.id=uid();t.name=(t.name+' (copia)').slice(0,90);trips.push(t);cur=t.id;save(t);rTrip();toast('Viaggio duplicato')},
 del:()=>{const t=T(),was=t.id===sample;if(G&&G.id===t.id)G.ctl.abort();trips=trips.filter(x=>x!==t);if(!was)gone.add(t.id);dirty.delete(t.id);if(!trips.length){const n=build({...draft,stops:draft.stops.length?draft.stops:[{s:'lisbona',n:4}]});sample=n.id;trips=[n]}cur=trips[0].id;di=0;ed=-1;save(null);rTrip();
   if(!was)toast('Viaggio eliminato',()=>{trips=trips.filter(x=>x.id!==sample);sample=null;const o={...t,id:uid()};trips.push(o);cur=o.id;save(o);rTrip()})},
 copy:async()=>{try{await navigator.clipboard.writeText(text(T()));toast('Itinerario copiato')}catch(e){toast('Il browser non permette la copia')}}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset,b);const n=e.target.closest('a[href="#prenota"],a[href="#budget"]');if(n){e.preventDefault();go(n.hash.slice(1))}});

// ---------- Avvio ----------
function start(h){if(h&&h.draft&&Array.isArray(h.draft.stops)&&h.draft.mode){draft=h.draft;tab=h.tab||tab;di=h.di||0}rForm();rCards();rTrip();const k=location.hash.slice(1);if(TABS.some(t=>t[0]===k))go(k);if(!still)requestAnimationFrame(tick);connect()}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({draft,tab,di}));
hot?.ready?hot.ready(start):start(hot?.data??{});
}
