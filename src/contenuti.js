/* ===== CONTENUTI: aggiungi, togli o cambia le quest qui =====
   {A} {B} {C} {D} = giocatori estratti a sorte    k = tipo di quest    nu = numero del francobollo
   d = minuti (30 per tutte)    p = punti    n = quanti estratti    v:1 = è un video    f = cosa fotografare nelle quest che non sono già una foto */
const QUEST = [
 // --- foto ---
 {nu:25,k:'foto',n:0,d:30,p:2,t:'Il presepe',x:'Rifate il presepe con le persone. Servono almeno un bue, un asinello e uno che fa la stella.'},
 {nu:33,k:'foto',n:0,d:30,p:2,t:'L’ultima cena',x:'Rifate il quadro di Leonardo con tutti quelli che ci stanno, stesso lato del tavolo.'},
 {nu:52,k:'foto',n:0,d:30,p:2,t:'Foto di classe',x:'Tutti seri, in due file. Ricordatevi i posti: a fine serata la rifate uguale.'},
 {nu:32,k:'foto',n:0,d:30,p:2,t:'La scritta 2027',x:'Sdraiatevi per terra e formate 2027 con i corpi. La foto si fa dall’alto.'},
 {nu:72,k:'foto',n:0,d:30,p:2,t:'A mezz’aria',x:'Saltate tutti insieme. Nella foto nessuno deve toccare terra.'},
 {nu:74,k:'foto',n:0,d:30,p:2,t:'Al buio',x:'Luci spente, ognuno si mette in una posa senza dirla. Poi una foto sola, con il flash.'},
 {nu:54,k:'foto',n:0,d:30,p:2,t:'Cappelli',x:'Ognuno si mette in testa una cosa che non è un cappello. Foto di gruppo.'},
 {nu:27,k:'foto',n:0,d:30,p:2,t:'Tutti in bagno',x:'Foto allo specchio del bagno, con dentro più gente possibile.'},
 {nu:5,k:'foto',n:0,d:30,p:2,t:'Ombre cinesi',x:'Una torcia e un muro libero. Fate un animale con le mani, in almeno tre persone.'},
 {nu:82,k:'foto',n:0,d:30,p:2,t:'Natura morta',x:'Un quadro del Seicento con quello che è rimasto in tavola. Una luce sola, di lato.'},
 {nu:10,k:'foto',n:1,d:30,p:3,t:'Faccia da piatto',x:'Fate la faccia di {A} in un piatto, con gli avanzi. Foto del piatto accanto all’originale.'},
 {nu:15,k:'foto',n:1,d:30,p:3,t:'Vent’anni dopo',x:'{A} cerca nel telefono una sua foto vecchia e la rifà identica: stessa posa, stessa faccia.'},
 {nu:17,k:'foto',n:1,d:30,p:3,t:'Prima pagina',x:'Mettete in scena la notizia che nel 2027 porterà {A} su tutti i giornali. Serve anche il titolo.'},
 {nu:31,k:'foto',n:1,d:30,p:3,t:'La nobiltà',x:'Ritratto di famiglia dell’Ottocento: {A} comanda, gli altri sono parenti e servitù. Nessuno sorride.'},
 {nu:47,k:'foto',n:1,d:30,p:3,t:'Zombie',x:'Siete tutti zombie tranne {A}, che scappa.'},
 {nu:51,k:'foto',n:1,d:30,p:3,t:'Nella giungla',x:'{A} esplora la foresta. Avete una pianta sola, fatevela bastare.'},
 {nu:56,k:'foto',n:1,d:30,p:3,t:'Caduta libera',x:'{A} precipita nel vuoto. In realtà è per terra e la foto è dall’alto.'},
 {nu:69,k:'foto',n:1,d:30,p:3,t:'Sul soffitto',x:'{A} cammina sul soffitto. Basta girare il telefono e pensare bene ai dettagli.'},
 {nu:73,k:'foto',n:1,d:30,p:3,t:'Sala operatoria',x:'{A} è sul tavolo operatorio. Gli altri operano con le posate e hanno un dubbio.'},
 {nu:79,k:'foto',n:1,d:30,p:3,t:'Il colpo',x:'La banda di {A} è appena tornata dalla rapina. Foto con la refurtiva, facce da duri.'},
 {nu:85,k:'foto',n:1,d:30,p:3,t:'Il fantasma',x:'Un lenzuolo, una torcia e {A}. Fate la foto da film dell’orrore che spaventerà chi la trova.'},
 {nu:11,k:'foto',n:2,d:30,p:3,t:'In miniatura',x:'{A} tiene {B} sul palmo della mano. {B} si mette lontano, il resto lo fa l’angolazione.'},
 {nu:23,k:'foto',n:2,d:30,p:3,t:'Cabina fotografica',x:'{A} e {B}, quattro scatti di fila: innamorati, offesi, spaventati, ricchi. Scegliete il migliore.'},
 {nu:24,k:'foto',n:2,d:30,p:3,t:'Paparazzi',x:'{A} fa la celebrità che non vuole foto, {B} fa il paparazzo. Vale lo scatto più mosso.'},
 {nu:34,k:'foto',n:2,d:30,p:3,t:'Ritratto alla cieca',x:'{A} disegna {B} senza guardare il foglio, in un minuto. Foto del disegno accanto all’originale.'},
 {nu:46,k:'foto',n:2,d:30,p:3,t:'Miliardari',x:'{A} e {B} in vacanza su uno yacht. Lo yacht è il divano.'},
 {nu:63,k:'foto',n:2,d:30,p:3,t:'Il matrimonio',x:'{A} e {B} si sono appena sposati. Foto ufficiale con testimoni e parenti in lacrime.'},
 {nu:66,k:'foto',n:2,d:30,p:3,t:'Gemelli',x:'{A} e {B} si vestono uguali con quello che trovano e si mettono nella stessa posa.'},
 {nu:75,k:'foto',n:2,d:30,p:3,t:'Scambio di persona',x:'{A} si trasforma in {B} e {B} in {A}: vestiti, posa, espressione tipica.'},
 {nu:12,k:'foto',n:3,d:30,p:3,t:'Il monumento',x:'{A}, {B} e {C} sono una statua in piazza. Gli altri fanno i turisti e scelgono il nome sulla targa.'},
 {nu:36,k:'foto',n:3,d:30,p:3,t:'Copertina del disco',x:'{A}, {B} e {C} sono un gruppo degli anni Ottanta. Fate la copertina e trovate il titolo.'},
 {nu:44,k:'foto',n:3,d:30,p:3,t:'Foto segnaletiche',x:'{A}, {B} e {C}: faccia seria e cartello in mano. Il reato lo scrivono gli altri.'},
 {nu:86,k:'foto',n:3,d:30,p:3,t:'Manichini',x:'{A}, {B} e {C} sono in vetrina con i saldi addosso. Fermi, sguardo nel vuoto.'},

 // --- video ---
 {nu:1,k:'foto',v:1,n:4,d:30,p:3,t:'Il telegiornale',x:'{A} e {B} conducono, {C} è sul posto, {D} fa il meteo della casa. Tre notizie, tutte successe stasera.'},
 {nu:4,k:'foto',v:1,n:2,d:30,p:3,t:'Documentario',x:'{A} filma {B} per trenta secondi e commenta sottovoce, come se fosse un animale raro.'},
 {nu:22,k:'foto',v:1,n:2,d:30,p:3,t:'L’interprete',x:'{A} fa un discorso in una lingua inventata, {B} traduce frase per frase. Chi ride beve 1 sorso.'},
 {nu:35,k:'foto',v:1,n:2,d:30,p:3,t:'Il videoclip',x:'Gli altri scelgono un ritornello, {A} e {B} lo cantano come in un video musicale.'},
 {nu:42,k:'foto',v:1,n:2,d:30,p:3,t:'Pubblicità di profumo',x:'{A} e {B} girano venti secondi lenti e sussurrati. Il profumo è il caffè.'},
 {nu:43,k:'foto',v:1,n:2,d:30,p:3,t:'Intervista doppia',x:'{A} e {B} rispondono alle stesse tre domande, uno alla volta e senza sentirsi. Le domande le fate voi.'},
 {nu:45,k:'foto',v:1,n:1,d:30,p:3,t:'Il brindisi',x:'{A} fa un brindisi in cui devono entrare “tartaruga”, “mutuo” e “Sanremo”. Poi un sorso tutti.'},
 {nu:48,k:'foto',v:1,n:2,d:30,p:3,t:'Il doppiatore',x:'{A} muove solo le labbra, {B} ci mette la voce. Trenta secondi di telefonata importante.'},
 {nu:58,k:'foto',v:1,n:2,d:30,p:3,t:'Televendita',x:'{B} sceglie l’oggetto più brutto della casa, {A} ha un minuto per venderlo in diretta.'},
 {nu:65,k:'foto',v:1,n:2,d:30,p:3,t:'Film muto',x:'{A} e {B} si dicono addio in quindici secondi, senza parlare e con molti gesti.'},
 {nu:68,k:'foto',v:1,n:2,d:30,p:3,t:'Programma di cucina',x:'{A} conduce, {B} prepara un piatto con tre avanzi. Alla fine qualcuno assaggia.'},
 {nu:77,k:'foto',v:1,n:2,d:30,p:3,t:'Il saluto segreto',x:'{A} e {B} inventano un saluto di almeno sei mosse. Il video vale se lo fanno due volte uguale.'},
 {nu:80,k:'foto',v:1,n:2,d:30,p:3,t:'Telecronaca',x:'{A} fa la telecronaca di {B} che fa una cosa normalissima. Trenta secondi, con replay.'},
 {nu:83,k:'foto',v:1,n:1,d:30,p:3,t:'Meteo estremo',x:'{A} fa l’inviato in mezzo alla bufera. Gli altri sono il vento, la neve e gli oggetti che volano.'},
 {nu:89,k:'foto',v:1,n:2,d:30,p:3,t:'Fra sessant’anni',x:'{A} e {B} su una panchina, nel 2086, si lamentano dei giovani e ricordano questa serata.'},

 // --- gare di foto ---
 {nu:9,k:'fotogara',d:30,p:3,t:'Più facce possibile',x:'Vince il selfie con più facce riconoscibili. Si contano quando scade il tempo.'},
 {nu:59,k:'fotogara',d:30,p:3,t:'Baffi finti',x:'Fatevi i baffi con quello che trovate: capelli, spaghetti, sciarpe. Si vota il migliore.'},
 {nu:61,k:'fotogara',d:30,p:3,t:'Caccia fotografica',x:'Una cosa a forma di cuore, una con la lettera Q, una più vecchia di voi. Vince chi le mette nell’album per primo.'},
 {nu:87,k:'fotogara',d:30,p:3,t:'Da vicinissimo',x:'Fotografate un oggetto della stanza da così vicino che non si capisce cos’è. Vince la foto che nessuno indovina.'},
 {nu:88,k:'fotogara',v:1,d:30,p:3,t:'Sorridete',x:'Tutti in posa a sorridere. Nessuno vi dice che è un video. L’ultimo che regge il sorriso vince.'},

 // --- giochi, con una foto da tenere ---
 {nu:38,k:'scelti',n:2,d:30,p:3,t:'Braccio di ferro',x:'{A} contro {B}. Prima del via tutti scelgono per chi tifare. Chi ha scelto il perdente beve 1 sorso.',f:'le facce al massimo sforzo'},
 {nu:19,k:'scelti',n:2,d:30,p:3,t:'Chi ride perde',x:'{A} e {B} si guardano in faccia. Gli altri possono fare di tutto per farli ridere, tranne toccarli. Chi ride beve 2 sorsi.',f:'l’attimo in cui uno cede'},
 {nu:37,k:'gara',d:30,p:3,t:'Senza battere ciglio',x:'A coppie, faccia a faccia. Chi batte le palpebre è fuori, chi resta sfida un altro vincitore. Il primo eliminato beve 1 sorso.',f:'gli occhi dei finalisti'},
 {nu:20,k:'squadre',d:30,p:2,t:'Balletto',x:'Due minuti per preparare venti secondi di balletto, con dentro tutta la squadra. Vince l’applauso più forte.',f:'la posa finale'},
 {nu:26,k:'squadre',d:30,p:2,t:'Gigante, mago, nano',x:'Come sasso-carta-forbice, ma con tutto il corpo. Il gigante batte il mago, il mago batte il nano, il nano batte il gigante. Ogni squadra si accorda di nascosto. Al meglio di tre.',f:'le due squadre al tre'},
 {nu:55,k:'squadre',d:30,p:2,t:'A bocca chiusa',x:'Uno per squadra canticchia una canzone a bocca chiusa, i suoi hanno quindici secondi. Vince chi arriva prima a tre.',f:'chi canta mentre nessuno capisce'},
 {nu:60,k:'squadre',d:30,p:2,t:'Coro da stadio',x:'Tre minuti per scrivere un coro contro gli altri, poi si canta. Perde chi ride per primo ascoltando, e beve 1 sorso.',f:'la curva che canta'},
 {nu:70,k:'squadre',d:30,p:2,t:'La torre',x:'Bicchieri di plastica vuoti, uno sull’altro. Avete tre minuti, vince la torre più alta ancora in piedi. Gli altri bevono 1 sorso.',f:'la torre, o il crollo'},
 {nu:3,k:'animali',d:30,p:2,t:'L’arca di Noè',x:'Qui sotto hai un animale. Un altro ha lo stesso: trovalo solo facendo il verso, senza parole e senza mostrare il telefono. L’ultima coppia beve 1 sorso.',f:'una coppia mentre si trova',
  w:['Mucca','Gallo','Lupo','Gatto','Asino','Rana','Pecora','Scimmia','Elefante','Gufo','Maiale','Serpente','Cavallo','Papera','Zanzara','Leone','Piccione','Foca','Cinghiale','Delfino']},
 {nu:64,k:'animali',d:30,p:2,t:'Colleghi',x:'Qui sotto hai un mestiere. Un altro ha lo stesso: trovalo solo mimando, senza parole e senza mostrare il telefono. L’ultima coppia beve 1 sorso.',f:'il mimo che non capiva nessuno',
  w:['Pizzaiolo','Chirurgo','Pescatore','Direttore d’orchestra','Portiere di calcio','Parrucchiere','Tassista','Fotografo','Falegname','Vigile urbano','Pittore','Pilota d’aereo','Barista','Astronauta','Violinista','Giardiniere','Pugile','Postino','Dentista','Scalatore']},
 {nu:50,k:'impostore',d:30,p:2,t:'La parola sbagliata',x:'Nel tuo gruppo avete tutti la stessa parola, tranne uno. Potresti essere tu. Due giri con un indizio a testa, poi si vota. Se beccate l’impostore beve 2 sorsi lui, se no li bevete voi.',f:'il gruppo con l’impostore al centro',w:['Pandoro','Panettone']},
 {nu:84,k:'impostore',d:30,p:2,t:'La parola sbagliata, seconda',x:'Nel tuo gruppo avete tutti la stessa parola, tranne uno. Potresti essere tu. Due giri con un indizio a testa, poi si vota. Se beccate l’impostore beve 2 sorsi lui, se no li bevete voi.',f:'il gruppo con l’impostore al centro',w:['Matrimonio','Funerale']},
 {nu:18,k:'numeri',d:30,p:2,t:'Quanto fa paura?',x:'Di’ una cosa che fa paura quanto il tuo numero: 1 è un gattino, 100 è il terrore. Mettetevi in ordine senza dire i numeri, poi scopriteli. Chi è fuori posto beve 1 sorso.',f:'la fila, ognuno con la faccia del suo numero'},
 {nu:81,k:'numeri',d:30,p:2,t:'L’isola deserta',x:'Di’ cosa porteresti su un’isola deserta: 1 non serve a niente, 100 ti salva la vita. Mettetevi in ordine senza dire i numeri, poi scopriteli. Chi è fuori posto beve 1 sorso.',f:'il primo e l’ultimo della fila'},
 {nu:41,k:'talpa',d:30,p:2,t:'C’è una talpa',x:'Contate da 1 a 15, un numero a testa, senza mettervi d’accordo. Qualcuno vi sabota apposta. Dopo tre errori votate chi è: se lo beccate beve 3 sorsi, se no 1 sorso a tutti.',f:'la talpa quando viene scoperta'},

 // --- regole che restano attive ---
 {nu:53,k:'regola',d:30,p:0,t:'Senza nomi',x:'Vietato chiamare le persone per nome. Chi sbaglia beve 1 sorso.'},
 {nu:57,k:'regola',n:1,d:30,p:0,t:'Sua Maestà',x:'Ogni frase rivolta a {A} finisce con “maestà”. Chi se lo dimentica beve 1 sorso.',f:'il ritratto ufficiale con la corte'},
 {nu:76,k:'regola',d:30,p:0,t:'Parole proibite',x:'Vietato dire “Capodanno”, “mezzanotte” e “anno”. Ogni volta, 1 sorso.'},
 {nu:40,k:'regola',n:1,d:30,p:0,t:'Fermo immagine',x:'Quando {A} alza il telefono per una foto, tutti si bloccano come sono. Chi si muove beve 1 sorso.',f:'tutti bloccati'},
 {nu:14,k:'regola',d:30,p:0,t:'In terza persona',x:'Si parla di sé in terza persona. Chi dice “io” beve 1 sorso.'},
];
const BOSS = {nu:90,k:'tutti',boss:1,d:30,p:5,t:'La memoria del 2026',x:'Tutti in cerchio. Il primo dice una parola sul suo 2026, il secondo la ripete e aggiunge la sua, e così via fino all’ultimo. Se arrivate in fondo con meno di tre errori, 5 punti a tutti. Se no, 2 sorsi a testa.',f:'l’ultima foto del 2026, tutti insieme'};
const PRIMA = {nu:2,k:'foto',v:1,n:1,d:30,p:3,t:'Il primo video del 2027',x:'{A} fa il giro della casa e si fa dire un proposito da dieci persone, in un video solo.'};

/* La smorfia napoletana. Mancano apposta i numeri volgari: li prendono le quest scritte da voi. */
const SMORFIA = {1:'l’Italia',2:'la bambina',3:'la gatta',4:'il maiale',5:'la mano',8:'la Madonna',9:'la figliata',10:'i fagioli',11:'i topolini',12:'i soldati',13:'sant’Antonio',14:'l’ubriaco',15:'il ragazzo',17:'la disgrazia',18:'il sangue',19:'la risata',20:'la festa',22:'il pazzo',23:'lo scemo',24:'le guardie',25:'Natale',26:'Nanninella',27:'il vaso da notte',31:'il padrone di casa',32:'il capitone',33:'gli anni di Cristo',34:'la testa',35:'l’uccellino',36:'le castagnette',37:'il monaco',38:'le botte',40:'l’ernia',41:'il coltello',42:'il caffè',43:'la pettegola',44:'le carceri',45:'il vino buono',46:'i soldi',47:'il morto',48:'il morto che parla',50:'il pane',51:'il giardino',52:'la mamma',53:'il vecchio',54:'il cappello',55:'la musica',56:'la caduta',57:'il gobbo',58:'il pacco',59:'i peli',60:'il lamento',61:'il cacciatore',63:'la sposa',64:'la giacca',65:'il pianto',66:'le zitelle',68:'la zuppa cotta',69:'sottosopra',70:'il palazzo',72:'la meraviglia',73:'l’ospedale',74:'la grotta',75:'Pulcinella',76:'la fontana',77:'i diavoletti',79:'il ladro',80:'la bocca',81:'i fiori',82:'la tavola imbandita',83:'il maltempo',84:'la chiesa',85:'le anime del purgatorio',86:'la bottega',87:'i pidocchi',88:'i caciocavalli',89:'la vecchia',90:'la paura'};

/* Missioni segrete: {A} = bersaglio a caso, {W} = parola a caso */
const PAROLE = ['cotechino','tombola','commercialista','lenticchie','ornitorinco','condominio','zampogna','tangenziale','prosciutto','citofono','carbonara','ghiacciolo'];
const MISSIONI = [
 'Fatti un selfie con {A} sullo sfondo senza che se ne accorga.','Fai una foto con {A} in una posa decisa da te.',
 'Convinci {A} a farti da modello per tre foto.','Fotografa cinque persone che ridono.',
 'Fai fare a {A} la faccia da passaporto e fotografala.','Entra nella foto di qualcun altro.',
 'Fatti fotografare da {A} mentre fai finta di dormire.','Fai una foto con tre persone vestite dello stesso colore.',
 'Convinci due persone a rifare una foto “perché era venuta male”.','Fai dire a {A} un saluto al 2027 in video.',
 'Fotografa le scarpe di sei persone.','Fai una foto artistica al bicchiere di {A} e mostragliela.',
 'Fai dire a {A} la parola “{W}”.','Fai dire a qualcuno la parola “{W}” senza dirla tu.',
 'Fatti raccontare da {A} un ricordo delle elementari.','Usa la parola “{W}” in tre conversazioni diverse.',
 'Fai partire un applauso. Devono unirsi almeno in cinque.','Fai a {A} un complimento assurdo e resta serio.',
 'Copia la posizione di {A} per due minuti.','Convinci qualcuno che una volta hai incontrato un personaggio famoso.',
 'Fai brindare {A} a una cosa ridicola.','Fatti dare il cinque da sei persone.',
 'Fai cambiare canzone a {A}.','Racconta la stessa storia falsa a due persone, con due finali.',
 'Fatti prestare qualcosa da {A} e tienilo addosso dieci minuti.','Fai cantare {A} per almeno cinque secondi.',
 'Fai parlare {A} di tasse o di mutui per un minuto.','Scopri un soprannome che {A} aveva da piccolo.',
 'Chiama {A} con il nome sbagliato tre volte senza farti correggere.','Fai fare a {A} il verso di un animale.',
 'Finisci tre frasi di {A} al posto suo.','Manda qualcuno a cercare una cosa che non esiste.',
 'Metti un tovagliolo in tasca o nel cappuccio di {A}.','Parla con un altro accento per cinque minuti.',
 'Fai dire a {A} “hai ragione”.','Porta tre persone in un’altra stanza.',
 'Fischietta una canzone finché qualcuno la canta.','Chiedi a {A} un consiglio su un problema inventato.',
 'Fai parlare di piccioni almeno due persone.','Convinci {A} che vi eravate già conosciuti anni fa.',
];
const PENITENZE = ['fai cinque squat','racconta una barzelletta','parla in rima fino al prossimo numero','imita qualcuno finché lo indovinano','fai un complimento a chi hai accanto','balla da solo per quindici secondi','cammina all’indietro fino alla prossima stanza','canta un ritornello scelto dagli altri'];
