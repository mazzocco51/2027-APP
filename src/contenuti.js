/* ===== CONTENUTI: aggiungi, togli o cambia le quest qui =====
   {A} {B} {C} = giocatori estratti a sorte    k = tipo di quest
   d = minuti a disposizione    p = punti    n = quanti giocatori estrarre */
const QUEST = [
 // --- giocatori estratti ---
 {k:'scelti',n:2,d:5,p:3,t:'Il doppiatore',x:'{A} può solo muovere le labbra, {B} gli dà la voce. Dovete reggere una conversazione con almeno tre persone. Chi molla prima beve 2 sorsi.'},
 {k:'scelti',n:2,d:4,p:3,t:'Telecronaca in diretta',x:'{A} fa la telecronaca di tutto quello che fa {B}, ad alta voce, per tre minuti. Se {A} resta zitto più di cinque secondi beve 2 sorsi.'},
 {k:'scelti',n:2,d:8,p:3,t:'Sottobraccio',x:'{A} e {B} restano a braccetto finché scade la miccia. Se vi staccate, 2 sorsi a testa.'},
 {k:'scelti',n:2,d:5,p:3,t:'Scambio di persona',x:'{A} fa {B} e {B} fa {A}: voce, gesti, frasi tipiche. Il gruppo vota chi è più credibile. L’altro beve 2 sorsi.'},
 {k:'scelti',n:2,d:4,p:3,t:'Braccio di ferro',x:'{A} contro {B}. Prima del via tutti puntano su uno dei due alzando la mano: chi ha puntato male beve 1 sorso.'},
 {k:'scelti',n:2,d:3,p:3,t:'Sguardo di ghiaccio',x:'{A} e {B} si fissano a un metro di distanza. Chi ride per primo beve 2 sorsi. Gli altri possono fare di tutto per farli ridere, tranne toccarli.'},
 {k:'scelti',n:2,d:4,p:3,t:'Il piazzista',x:'{B} sceglie un oggetto inutile nella stanza. {A} ha sessanta secondi per venderlo a tutti. Se almeno metà gruppo lo comprerebbe, quest riuscita.'},
 {k:'scelti',n:3,d:4,p:3,t:'Il monumento',x:'{A}, {B} e {C} diventano il monumento ai caduti di questo Capodanno. Un minuto immobili. Chi si muove beve 2 sorsi.'},
 {k:'scelti',n:2,d:5,p:3,t:'Duetto forzato',x:'Il gruppo sceglie un ritornello. {A} e {B} lo cantano guardandosi negli occhi, con convinzione. Se vi fermate, 2 sorsi a testa.'},
 {k:'scelti',n:3,d:6,p:3,t:'Il processo',x:'{A} è sotto accusa per un crimine assurdo inventato da {B}. {C} è l’avvocato difensore. Un minuto a testa, poi il gruppo vota. Chi perde beve 2 sorsi.'},
 {k:'scelti',n:2,d:4,p:3,t:'Il saluto segreto',x:'{A} e {B} inventano un saluto con almeno sei mosse. Va eseguito due volte davanti a tutti, identico. Se sbagliate, 1 sorso a testa.'},
 {k:'scelti',n:1,d:4,p:2,t:'Due verità e una balla',x:'{A} racconta tre cose successe nel suo 2026, una è inventata. Tutti votano insieme. Chi ci casca beve 1 sorso.'},
 {k:'scelti',n:1,d:4,p:3,t:'Brindisi obbligato',x:'{A} fa un brindisi solenne che deve contenere le parole “tartaruga”, “mutuo” e “Sanremo”. Se qualcuno si commuove, punti pieni. Poi un sorso tutti.'},
 {k:'scelti',n:2,d:4,p:3,t:'Traduzione simultanea',x:'{A} tiene un discorso in una lingua che non esiste. {B} traduce frase per frase. Almeno un minuto, senza ridere: chi ride beve 1 sorso.'},
 {k:'scelti',n:2,d:4,p:3,t:'Ritratto alla cieca',x:'{A} disegna {B} senza mai guardare il foglio (o lo schermo). Un minuto. Se il gruppo riconosce il soggetto bevono gli altri, altrimenti 2 sorsi a {A}.'},
 {k:'scelti',n:2,d:5,p:3,t:'Il maggiordomo',x:'{A} è il maggiordomo di {B}: lo annuncia quando entra, gli porge il bicchiere, gli dà del lei. Al primo “tu” {A} beve 1 sorso.'},
 {k:'scelti',n:2,d:4,p:3,t:'Lento fuori luogo',x:'{A} e {B} ballano un lento, qualunque musica ci sia adesso. Un minuto intero, con dignità. Se vi arrendete, 2 sorsi a testa.'},
 {k:'scelti',n:4,d:5,p:3,t:'Il telegiornale',x:'{A} e {B} conducono il TG della serata, {C} è l’inviato sul posto, {D} fa il meteo della stanza. Almeno tre notizie vere successe stasera.'},

 // --- gare: vince uno ---
 {k:'gara',d:3,p:3,t:'Torneo lampo',x:'Sasso, carta, forbice. Chi perde diventa il tifoso di chi l’ha battuto e lo segue urlando il suo nome. Si va avanti finché restano due tifoserie. Chi perde la finale beve 2 sorsi.'},
 {k:'gara',d:2,p:3,t:'Caccia al giallo',x:'Il primo che mette al centro della stanza un oggetto giallo che non si mangia vince. L’ultimo ad arrivare a mani vuote beve 1 sorso.'},
 {k:'gara',d:3,p:2,t:'Archeologia',x:'Chi ha la foto più vecchia nella galleria del telefono? Vince chi la mostra. Il proprietario della più recente beve 1 sorso.'},
 {k:'gara',d:3,p:2,t:'In riserva',x:'Chi ha la batteria più scarica vince 2 punti e il diritto al caricatore. Chi ha la più carica beve 1 sorso, troppo organizzato.'},
 {k:'gara',d:3,p:3,t:'Il fenicottero',x:'Tutti su un piede solo, occhi chiusi, lontano dagli spigoli. Vince l’ultimo in piedi. Il primo che appoggia il piede beve 1 sorso.'},
 {k:'gara',d:3,p:2,t:'Rime baciate',x:'In cerchio: a turno una parola che fa rima con “panettone”. Chi ripete o si blocca più di tre secondi è fuori e beve 1 sorso. Vince l’ultimo rimasto.'},
 {k:'gara',d:2,p:2,t:'Dito sul naso',x:'Dito sul naso, adesso, senza dire niente. L’ultimo che se ne accorge beve 2 sorsi. Il primo di tutti prende i punti.'},
 {k:'gara',d:3,p:3,t:'La moneta più vecchia',x:'Svuotate tasche e portafogli: vince chi trova la moneta più vecchia. Chi non ha nemmeno una moneta beve 1 sorso.'},
 {k:'gara',d:4,p:3,t:'Lo sguardo del gufo',x:'Gara a chi resiste di più senza sbattere le palpebre, tutti insieme. Vi controllate a coppie. Vince l’ultimo, il primo che cede beve 1 sorso.'},
 {k:'gara',d:4,p:3,t:'Il proposito peggiore',x:'A giro, ognuno dice il proposito più inutile per il 2027. Si vota per alzata di mano: vince il peggiore, che da stasera è vincolante.'},

 // --- due squadre ---
 {k:'squadre',d:4,p:2,t:'La catena più lunga',x:'Ogni squadra fa la catena più lunga possibile con quello che ha addosso o in tasca: giacche, sciarpe, cinture. Tre minuti. Chi perde beve 1 sorso.'},
 {k:'squadre',d:4,p:2,t:'La torre',x:'Torre di bicchieri vuoti, quelli di plastica. Vince la più alta ancora in piedi allo scadere. Chi perde beve 1 sorso.'},
 {k:'squadre',d:4,p:2,t:'Gigante, mago, nano',x:'Sasso-carta-forbice a corpo intero: il gigante schiaccia il mago, il mago strega il nano, il nano morde i piedi al gigante. Ogni squadra sceglie in segreto, poi al tre tutti insieme. Al meglio di tre.'},
 {k:'squadre',d:6,p:2,t:'Coro da stadio',x:'Tre minuti per scrivere un coro contro l’altra squadra, poi si canta. Vince chi fa ridere anche gli avversari. Chi perde beve 1 sorso.'},
 {k:'squadre',d:6,p:2,t:'Battaglia di ballo',x:'Venti secondi di coreografia a squadra, tutti coinvolti. Due minuti per prepararla. Vince chi riceve l’applauso più forte.'},
 {k:'squadre',d:6,p:2,t:'Telefono senza fili muto',x:'Ogni squadra in fila, tutti girati. L’ultimo riceve un mimo e lo passa avanti toccando la spalla di chi ha davanti. Il primo della fila dice cos’era. Il mimo lo sceglie la squadra avversaria.'},
 {k:'squadre',d:5,p:2,t:'Canticchia',x:'A turno uno di ogni squadra canticchia una canzone a bocca chiusa, i suoi hanno quindici secondi per indovinarla. Prima squadra a tre.'},
 {k:'squadre',d:5,p:2,t:'Mimo a raffica',x:'Due minuti a squadra: un mimo alla volta, gli avversari suggeriscono i titoli dei film. Vince chi ne indovina di più. Chi perde beve 1 sorso.'},

 // --- votazioni ---
 {k:'voto',d:2,p:1,t:'Chi arriverà più in ritardo nel 2027?',x:'Al tre, tutti puntano il dito. Il più votato beve 2 sorsi e prende un punto di consolazione.'},
 {k:'voto',d:2,p:1,t:'Chi dura meno in un’apocalisse zombie?',x:'Al tre, tutti puntano il dito. Il più votato beve 2 sorsi e spiega come morirebbe.'},
 {k:'voto',d:2,p:1,t:'Chi diventerà famoso per il motivo sbagliato?',x:'Al tre, tutti puntano il dito. Il più votato beve 2 sorsi e racconta il titolo di giornale.'},
 {k:'voto',d:2,p:1,t:'Chi si addormenta per primo stasera?',x:'Al tre, tutti puntano il dito. Il più votato beve 1 sorso. Se poi succede davvero, si fa la foto.'},
 {k:'voto',d:2,p:1,t:'Chi risponderà agli auguri a febbraio?',x:'Al tre, tutti puntano il dito. Il più votato beve 2 sorsi e risponde ora a un messaggio in arretrato.'},
 {k:'voto',d:2,p:1,t:'Chi organizzerebbe la rapina meglio?',x:'Al tre, tutti puntano il dito. Il più votato distribuisce 3 sorsi e assegna i ruoli della banda.'},

 // --- tutto il gruppo ---
 {k:'tutti',d:4,p:2,t:'Contate fino a venti',x:'Tutto il gruppo, un numero a testa, senza accordarsi. Se due parlano insieme si riparte da uno. Se scade la miccia bevete tutti 1 sorso.'},
 {k:'tutti',d:5,p:2,t:'Fila muta',x:'Mettetevi in ordine di compleanno, da gennaio a dicembre, senza dire una parola. Poi si controlla. Ogni errore vale un sorso a chi è fuori posto.'},
 {k:'tutti',d:6,p:2,t:'Il nodo',x:'Gruppi da sette o otto, in cerchio: ognuno prende le mani di due persone diverse, non quelle dei vicini. Sciogliete il nodo senza lasciarvi.'},
 {k:'tutti',d:3,p:2,t:'Un solo applauso',x:'Tutti a occhi chiusi. Dovete battere le mani una volta sola, nello stesso istante, senza segnali. Tre applausi perfetti e la quest è fatta.'},
 {k:'tutti',d:3,p:2,t:'La cripta',x:'Silenzio assoluto per due minuti. Il primo che parla beve 2 sorsi e il gruppo perde i punti.'},
 {k:'tutti',d:3,p:2,t:'La ola',x:'Una ola che attraversa tutta la stanza, andata e ritorno, per tre volte senza buchi. Chi la rompe beve 1 sorso.'},

 // --- ognuno vede una cosa diversa sul telefono ---
 {k:'animali',d:4,p:2,t:'L’arca di Noè',x:'Sul tuo telefono c’è un animale, e in giro c’è il tuo gemello. Trovatevi solo con il verso: vietato parlare o mostrare lo schermo. L’ultima coppia beve 1 sorso.',
  w:['Mucca','Gallo','Lupo','Gatto','Asino','Rana','Pecora','Scimmia','Elefante','Gufo','Maiale','Serpente','Cavallo','Papera','Zanzara','Leone','Piccione','Foca','Cinghiale','Delfino']},
 {k:'animali',d:4,p:2,t:'Colleghi',x:'Sul tuo telefono c’è un mestiere, e in giro c’è un tuo collega. Trovatevi solo mimando: niente parole e niente schermi. L’ultima coppia beve 1 sorso.',
  w:['Pizzaiolo','Chirurgo','Pescatore','Direttore d’orchestra','Portiere di calcio','Parrucchiere','Tassista','Fotografo','Falegname','Vigile urbano','Pittore','Pilota d’aereo','Barista','Astronauta','Violinista','Giardiniere','Pugile','Postino','Dentista','Scalatore']},
 {k:'impostore',d:6,p:2,t:'La parola sbagliata',x:'In ogni gruppetto tutti hanno la stessa parola, tranne uno. Non sai se quello sei tu. A giro, un solo indizio a testa, due giri, poi si vota. Se beccate l’impostore beve 2 sorsi lui, altrimenti bevete voi.',w:['Pandoro','Panettone']},
 {k:'impostore',d:6,p:2,t:'La parola sbagliata: il ritorno',x:'In ogni gruppetto tutti hanno la stessa parola, tranne uno. Non sai se quello sei tu. A giro, un solo indizio a testa, due giri, poi si vota. Se beccate l’impostore beve 2 sorsi lui, altrimenti bevete voi.',w:['Ascensore','Scala mobile']},
 {k:'impostore',d:6,p:2,t:'La parola sbagliata: la vendetta',x:'In ogni gruppetto tutti hanno la stessa parola, tranne uno. Non sai se quello sei tu. A giro, un solo indizio a testa, due giri, poi si vota. Se beccate l’impostore beve 2 sorsi lui, altrimenti bevete voi.',w:['Matrimonio','Funerale']},
 {k:'numeri',d:6,p:2,t:'La scala della paura',x:'Hai un numero segreto da 1 a 100. Di’ una cosa che fa paura quanto il tuo numero: 1 è un gattino, 100 è il terrore puro. Mettetevi in ordine senza dire i numeri, poi scopriteli. Chi è fuori posto beve 1 sorso.'},
 {k:'numeri',d:6,p:2,t:'L’isola deserta',x:'Hai un numero segreto da 1 a 100. Di’ un oggetto da portare su un’isola deserta: 1 è del tutto inutile, 100 ti salva la vita. Mettetevi in ordine senza dire i numeri, poi scopriteli. Chi è fuori posto beve 1 sorso.'},
 {k:'talpa',d:5,p:2,t:'C’è una talpa',x:'Il gruppo deve contare da 1 a 15, un numero a testa, senza accordarsi. Tra voi c’è chi sabota di proposito. Dopo tre tentativi falliti votate la talpa: se la beccate beve 3 sorsi, altrimenti bevete tutti 1 sorso.'},
 {k:'talpa',d:5,p:2,t:'Sabotatori in cucina',x:'Tutti insieme, una parola a testa a giro, scrivete la ricetta del cenone perfetto. Qualcuno la sta rovinando di proposito. Alla fine votate la talpa: se la beccate beve 3 sorsi, altrimenti bevete tutti 1 sorso.'},

 // --- foto e video ---
 {k:'fotogara',d:3,p:3,t:'Più facce possibile',x:'Vince il selfie con più facce riconoscibili. Mandatelo nel gruppo: si contano allo scadere.'},
 {k:'foto',n:0,d:6,p:2,t:'L’ultima cena',x:'Ricreate L’ultima cena di Leonardo con tutti quelli che ci stanno. Qualcuno deve fare il tavolo, se manca. Foto nel gruppo.'},
 {k:'foto',n:0,d:4,p:2,t:'Prima e dopo',x:'Foto di gruppo adesso, tutti serissimi, come una foto di classe. Tenete a mente i posti: va rifatta identica a fine serata.'},
 {k:'foto',n:3,d:5,p:3,t:'Copertina del disco',x:'{A}, {B} e {C} sono un gruppo anni Ottanta. Scattate la copertina dell’album e annunciate il titolo.'},
 {k:'foto',n:2,d:5,p:3,t:'Film muto',x:'{A} e {B} girano quindici secondi di film muto drammatico: un addio, un tradimento, un ritorno. Video nel gruppo.'},
 {k:'foto',n:3,d:6,p:3,t:'Lo spot',x:'{A}, {B} e {C} girano venti secondi di pubblicità per l’oggetto più triste della casa. Serve uno slogan. Video nel gruppo.'},
 {k:'foto',n:2,d:5,p:3,t:'Documentario naturalistico',x:'{A} filma {B} nel suo habitat naturale, sussurrando come nei documentari. Almeno trenta secondi, e {B} non deve reagire.'},
 {k:'foto',n:2,d:4,p:3,t:'Paparazzata',x:'{A} è una celebrità che scappa, {B} è il paparazzo. Serve uno scatto mosso, colpevole e credibile. Foto nel gruppo.'},

 // --- regole che restano attive ---
 {k:'regola',d:15,p:0,t:'Senza nomi',x:'Vietato chiamare le persone per nome. Chi sbaglia beve 1 sorso.'},
 {k:'regola',d:15,p:0,t:'La mano sbagliata',x:'Si beve solo con la mano che non usate per scrivere. Chi viene beccato con l’altra beve ancora.'},
 {k:'regola',n:1,d:15,p:0,t:'Sua Maestà',x:'Ogni frase rivolta a {A} deve finire con “maestà”. Chi se lo dimentica beve 1 sorso.'},
 {k:'regola',d:15,p:0,t:'Parole proibite',x:'Vietato dire “capodanno”, “mezzanotte” e “anno”. Ogni volta, 1 sorso.'},
 {k:'regola',n:1,d:15,p:0,t:'Il maestro del pollice',x:'Quando {A} appoggia un pollice su un tavolo o su un muro, tutti devono imitarlo. L’ultimo beve 1 sorso.'},
 {k:'regola',n:1,d:15,p:0,t:'Domande trappola',x:'Chi risponde a una domanda di {A} beve 1 sorso. L’unica difesa è rispondere con un’altra domanda.'},
 {k:'regola',d:15,p:0,t:'Vietato indicare',x:'Nessuno può indicare con il dito. Gomiti, menti e sopracciglia sono ammessi. Chi sbaglia beve 1 sorso.'},
 {k:'regola',d:15,p:0,t:'Tutti in terza persona',x:'Ognuno parla di sé in terza persona. Chi dice “io” beve 1 sorso.'},
];
const BOSS = {k:'tutti',boss:1,d:12,p:5,t:'Boss finale: la memoria del 2026',x:'Tutti in cerchio. Il primo dice una parola che riassume il suo 2026. Il secondo la ripete e aggiunge la sua, e così via fino all’ultimo. Tre errori in tutto e il boss vince: 2 sorsi a testa. Se ce la fate, 5 punti a tutti.'};
const PRIMA = {k:'scelti',n:2,d:6,p:3,t:'Il primo botto del 2027',x:'{A} e {B} raccolgono un proposito da dieci persone diverse e li leggono ad alta voce. Il gruppo vota il meno credibile: chi l’ha detto beve 2 sorsi.'};

/* Missioni segrete: {A} = bersaglio a caso, {W} = parola a caso */
const PAROLE = ['cotechino','tombola','commercialista','lenticchie','ornitorinco','condominio','zampogna','tangenziale','prosciutto','citofono','carbonara','ghiacciolo'];
const MISSIONI = [
 'Fai dire a {A} la parola “{W}”.','Fai dire a qualcuno la parola “{W}” senza mai pronunciarla tu.',
 'Convinci {A} a farti assaggiare quello che sta bevendo o mangiando.','Fatti raccontare da {A} un ricordo delle elementari.',
 'Infila la parola “{W}” in tre conversazioni diverse.','Fai partire un applauso a cui si uniscono almeno cinque persone.',
 'Fai un complimento assurdo a {A} e resta serio.','Copia la posizione di {A} per due minuti senza farti notare.',
 'Fai alzare {A} da dove è seduto con una scusa.','Convinci qualcuno che hai già incontrato un personaggio famoso stasera.',
 'Fai brindare {A} a qualcosa di ridicolo.','Fatti dare il cinque da sei persone diverse.',
 'Convinci {A} a cambiare la canzone che sta suonando.','Racconta a due persone la stessa storia falsa con finali diversi.',
 'Fatti prestare un accessorio da {A} e indossalo per dieci minuti.','Fai cantare {A} almeno per cinque secondi.',
 'Fai in modo che {A} ti chieda “stai bene?”.','Sposta un oggetto ben visibile e aspetta che qualcuno se ne accorga.',
 'Convinci {A} a fare una foto con te in una posa scelta da te.','Fai parlare {A} di tasse, mutui o assicurazioni per un minuto.',
 'Scopri il secondo nome o un soprannome d’infanzia di {A}.','Fai sbadigliare qualcuno, sbadigliando tu per primo.',
 'Chiama {A} con il nome sbagliato tre volte senza che ti corregga.','Fai imitare un animale a {A}.',
 'Finisci tre frasi di {A} prima di lui.','Convinci qualcuno a cercare una cosa che non esiste.',
 'Fatti spiegare da {A} una cosa che sai già benissimo.','Metti in tasca o nel cappuccio di {A} un tovagliolo piegato.',
 'Usa un accento diverso per cinque minuti, senza spiegazioni.','Fai dire a {A} “hai ragione”.',
 'Convinci tre persone a spostarsi in un’altra stanza con te.','Fai fare a {A} una flessione, uno squat o una piroetta.',
 'Fai battere le mani a tempo ad almeno quattro persone.','Fatti dire da {A} il suo proposito per il 2027.',
 'Fischietta la stessa canzone finché qualcuno non la canta.','Chiedi a {A} un consiglio molto serio su un problema inventato.',
 'Porta la conversazione sui piccioni, con almeno due persone.','Fai togliere o mettere le scarpe a {A}.',
 'Fai guardare {A} verso il soffitto per più di tre secondi.','Convinci {A} che vi siete già conosciuti anni fa da qualche altra parte.',
];
const PENITENZE = ['fai cinque squat','racconta una barzelletta, anche brutta','parla in rima fino alla prossima quest','imita qualcuno finché non lo indovinano','fai un complimento sincero a chi ti sta accanto','balla da solo per quindici secondi','cammina all’indietro fino alla prossima stanza','canta un ritornello scelto dagli altri'];
