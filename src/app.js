/* ===== APP ===== */
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const DENTRO=window.top!==window.self;            // aperta dentro Claude: niente link né classifica comune
const mem={get(k){try{return JSON.parse(localStorage.getItem('botti.'+k))}catch(e){return null}},set(k,v){try{localStorage.setItem('botti.'+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem('botti.'+k)}catch(e){}}};
let st=null,io=-1,S=null,prog=[],vista='casa',tab='quest',chiave='',linee=[],pari={},scarto=0,suonata=-1,segreto=false,avviso='',tmSeg;
const ora=()=>Date.now()+scarto;
const nuovo=()=>({log:{},mis:[],mi:0,cambi:3,pausa:0,gaffe:0,base:0,sobrio:false,voce:false,suono:true,u:'',ts:0});
const propri=()=>S.base+Object.values(S.log).reduce((a,b)=>a+b,0)+S.mis.reduce((a,b)=>a+b,0);
const corr=i=>(st.ag&&st.ag[i])||0,punti=()=>propri()+corr(io),fuori=i=>(st.via||[]).includes(i);
const salva=(u,muto)=>{if(u)S.u=u;if(!muto)S.ts=Date.now();mem.set('io.'+st.id,{io,S});if(!muto)pubblica()};

/* --- audio: sirena sintetizzata, voce del telefono --- */
let ac;
function sblocca(){try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}sveglio()}
async function sveglio(){try{if(!window._wl||window._wl.released)window._wl=await navigator.wakeLock.request('screen')}catch(e){}}
function sirena(breve){
  try{navigator.vibrate&&navigator.vibrate(breve?80:[300,120,300,120,600])}catch(e){}
  if(!ac||!S||!S.suono)return;
  const t=ac.currentTime,g=ac.createGain(),o=ac.createOscillator();o.type='square';g.connect(ac.destination);o.connect(g);
  const d=breve?.25:2.2;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22,t+.03);g.gain.setValueAtTime(.22,t+d-.1);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  if(breve)o.frequency.setValueAtTime(330,t);else for(let i=0;i<4;i++){o.frequency.setValueAtTime(420,t+i*.55);o.frequency.linearRampToValueAtTime(980,t+i*.55+.45)}
  o.start(t);o.stop(t+d);
}
function leggi(z){if(!S.voce||!('speechSynthesis'in window))return;
  setTimeout(()=>{const u=new SpeechSynthesisUtterance(z.q.t+'. '+testo(z));u.lang='it-IT';const v=speechSynthesis.getVoices().find(v=>/^it/i.test(v.lang));if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u)},2300)}

const miaMissione=()=>{if(!S.mt||S.mt[0]!=S.mi){S.mt=[S.mi,missione(st,io,S.mi)];salva('',true)}return S.mt[1]};
const testo=z=>z.q.x.replace(/\{([ABCD])\}/g,(_,l)=>st.n[z.chi['ABCD'.indexOf(l)]]);
const testoHtml=z=>esc(z.q.x).replace(/\{([ABCD])\}/g,(_,l)=>`<b>${esc(st.n[z.chi['ABCD'.indexOf(l)]])}</b>`);
const hhmm=t=>new Date(t).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

/* --- il botto: la miccia è il timer --- */
const botto=(cls='')=>`<svg class="botto ${cls}" viewBox="0 0 380 190" role="img" aria-label="Un petardo con la miccia accesa">
<path class="ombra" d="M22 158h176l16 14H40z"/>
<g><path class="corpo" d="M34 64h150a14 45 0 0 1 0 90H34a14 45 0 0 1 0-90z"/><path class="buio" d="M22 122h175c-2 20-7 32-13 32H34c-6 0-11-12-12-32z"/>
<path class="etic" d="M62 64h92v90H62z"/><path class="luce" d="M34 71h146v7H31z"/><ellipse class="tappo" cx="184" cy="109" rx="14" ry="45"/><ellipse class="foro" cx="184" cy="109" rx="4" ry="11"/>
<path class="stella" d="M108 76l8 19 20-6-9 19 18 10-20 5 3 21-16-14-15 15 2-21-21-3 18-11-10-18 20 4z"/></g>
<path class="cenere" d="${MIC}"/><path class="miccia" pathLength="1" d="${MIC}"/>
<g class="scint"><path d="M0-22l5 13 13-6-6 13 13 5-13 5 6 13-13-6-5 13-5-13-13 6 6-13-13-5 13-5-6-13 13 6z"/><circle r="6"/></g></svg>`;
const MIC='M185 109c34 0 30-62 64-62s22 88 56 88 26-70 58-70';
function brucia(f){ // f: quota di miccia rimasta, 0..1
  document.querySelectorAll('.botto').forEach(s=>{const m=s.querySelector('.miccia'),L=m.getTotalLength(),p=m.getPointAtLength(L*f);
    m.style.strokeDasharray=f+' 2';s.querySelector('.scint').setAttribute('transform',`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`)});
}

/* --- pulsanti di esito --- */
const ESITI={scelti:['Ce l’ho fatta','Fallita'],foto:['Fatta','Fallita'],tutti:['Ce l’abbiamo fatta','Fallita'],gara:['Ho vinto io','Non ho vinto'],fotogara:['Ho vinto io','Non ho vinto'],
 squadre:['Abbiamo vinto','Abbiamo perso'],voto:['Hanno scelto me','Mi è andata bene'],animali:['Ci siamo trovati','Mai trovati'],impostore:['Ho vinto','Ho perso'],talpa:['Ho vinto','Ho perso'],numeri:['Ero al posto giusto','Fuori posto']};
function esito(z){
  if(z.q.k=='regola')return`<button class="due" data-a="gaffe">Ci sono cascato (${S.gaffe} finora)</button>`;
  if(z.i in S.log)return`<p class="segnato">Segnato: ${S.log[z.i]?'+'+S.log[z.i]+' punti':'nessun punto'}. <button class="link" data-a="annulla" data-i="${z.i}">Annulla</button></p>`;
  const e=ESITI[z.q.k],mio=!z.q.n||z.chi.includes(io);
  if(!mio)return`<p class="segnato">Non tocca a te: goditi lo spettacolo. <button class="link" data-a="esito" data-i="${z.i}" data-p="${z.q.p}">Ho sostituito qualcuno e ce l’ho fatta</button></p>`;
  return`<div class="coppia"><button data-a="esito" data-i="${z.i}" data-p="${z.q.p}">${e[0]} <span>+${z.q.p}</span></button><button class="due" data-a="esito" data-i="${z.i}" data-p="0">${e[1]}</button></div>`;
}
const astemio=z=>S.sobrio?`<p class="nota">Per te niente alcol: ogni volta che tocca bere, ${esc(PENITENZE[z.i%PENITENZE.length])}.</p>`:'';
const TIPI={scelti:'Prescelti',gara:'Tutti contro tutti',squadre:'Due squadre',voto:'Votazione',tutti:'Tutti insieme',animali:'Ruolo segreto',impostore:'Ruolo segreto',numeri:'Numero segreto',talpa:'Ruolo segreto',foto:'Foto e video',fotogara:'Foto e video',regola:'Nuova regola'};

/* --- viste --- */
const V={
 casa:()=>`<div class="poster">${botto()}<h1>Botti</h1><p class="grande">Le side quest di Capodanno. Durante la serata la miccia si accende da sola su tutti i telefoni: leggete, fate, bevete.</p>
  <div class="pila">${mem.get('stanza')?'<button data-a="rientra">Rientra nella stanza</button>':''}<button data-a="vai" data-v="crea">Crea la stanza</button><button class="due" data-a="vai" data-v="invito">Ho un invito</button><button class="due" data-a="prova">Provala subito, una quest al minuto</button></div></div>`,
 crea:()=>{const d=mem.get('bozza')||{};return`<h2>Crea la stanza</h2><p>Lo fa una persona sola, poi manda l’invito agli altri.</p>
  <label for="nomi">Nomi, uno per riga</label><textarea id="nomi" rows="9" placeholder="Marco&#10;Giulia&#10;Ale">${esc(d.nomi||'')}</textarea><p class="nota" id="conta"></p>
  <div class="campi"><div><label for="inizio">Inizio</label><input type="datetime-local" id="inizio" value="${esc(d.inizio||'2026-12-31T21:00')}"></div><div><label for="fine">Fine</label><input type="datetime-local" id="fine" value="${esc(d.fine||'2027-01-01T03:00')}"></div></div>
  <label for="ritmo">Ritmo</label><select id="ritmo">${[['calmo','Tranquillo: una quest ogni 18-30 minuti'],['normale','Normale: una ogni 11-19 minuti'],['caos','Caos: una ogni 6-11 minuti']].map(([v,l])=>`<option value="${v}"${v==(d.ritmo||'normale')?' selected':''}>${l}</option>`).join('')}</select>
  <p class="errore" role="alert">${esc(avviso)}</p><div class="pila"><button data-a="crea">Crea e ottieni l’invito</button><button class="due" data-a="vai" data-v="casa">Indietro</button></div>`},
 invito:()=>`<h2>Entra con l’invito</h2><p>Incolla qui il messaggio che ti hanno mandato.</p><label for="codice">Invito</label><textarea id="codice" rows="5"></textarea><p class="errore" role="alert">${esc(avviso)}</p><div class="pila"><button data-a="entra">Entra</button><button class="due" data-a="vai" data-v="casa">Indietro</button></div>`,
 manda:()=>`<h2>Manda l’invito a tutti</h2><p>${DENTRO?'Gli altri aprono questa stessa pagina, premono “Ho un invito” e incollano il codice.':'Basta aprire il link. Dentro ci sono i nomi e il programma della serata.'}</p><label for="inv">Invito</label><textarea id="inv" rows="6" readonly>${esc(invito())}</textarea>
  <div class="pila"><button data-a="copia">Copia l’invito</button><button class="due" data-a="chi">Avanti</button></div><p class="nota">Persone, punti e quest si possono cambiare anche dopo, dalla scheda Stanza.</p>`,
 chi:()=>`<h2>Chi sei?</h2>${avviso?`<p class="errore">${esc(avviso)}</p>`:''}<p>Scegli il tuo nome. Vedrai ruoli e missioni solo tuoi.</p><div class="nomi">${st.n.map((n,i)=>fuori(i)?'':`<button class="${pari[i]?'presa':''}" data-a="sono" data-i="${i}">${esc(n)}${pari[i]?'<small>già dentro</small>':''}</button>`).join('')}</div><p><button class="link" data-a="esci">Non è la mia stanza</button></p>`,
};
const invito=()=>DENTRO||location.protocol=='file:'?codifica(st):location.href.split('#')[0]+'#g='+codifica(st);

const T={
 quest(f){
  if(f.fase=='prima')return`<div class="attesa">${botto()}<h2>Si comincia alle ${hhmm(st.s)}</h2><p>Tieni il telefono carico e il volume alto. Alla prima quest suona la sirena.</p><p class="cifra" id="tempo"></p></div>`;
  if(f.fase=='fine')return`<div class="attesa"><h2>Serata finita</h2><p class="cifra">${punti()} punti</p><p>Chi è ultimo prepara il caffè.</p></div><div class="finale">${T.class()}</div>`;
  if(f.fase=='conto')return`<div class="attesa"><p class="grande">Mancano</p><p class="enorme" id="tempo"></p><p class="grande">secondi al 2027. Bicchieri in mano.</p></div>`;
  if(f.fase=='auguri')return`<div class="attesa"><canvas id="fuochi"></canvas><p class="enorme anno">2027</p><p class="grande">Auguri! Posate il telefono e abbracciatevi. Le quest ripartono tra poco.</p></div>`;
  const z=f.z,reg=f.reg?`<aside class="reg"><b>Regola attiva: ${esc(f.reg.q.t)}</b><p>${testoHtml(f.reg)}</p><p class="nota">Vale fino alle ${hhmm(f.reg.end)}.</p>${esito(f.reg)}</aside>`:'';
  if(f.fase=='quest'){const r=ruolo(z,io,st),tocca=z.chi.includes(io);
   return`<article>${botto()}<p class="riga"><span>${TIPI[z.q.k]}</span><span id="tempo" class="tempo"></span></p><h2>${esc(z.q.t)}</h2>${tocca?'<p class="tocca">Tocca a te!</p>':''}
   <p class="grande">${testoHtml(z)}</p>${r?`<div class="ruolo"><p>${r.gruppo?'Gruppo '+r.gruppo+'. ':''}${r.pre}</p>${r.segreto&&!segreto?'<button data-a="mostra">Mostra, senza farti vedere</button>':`<strong>${esc(r.tit)}</strong>${r.nota?`<p>${esc(r.nota)}</p>`:''}`}${r.chi?`<p class="nota">Con te: ${r.chi.map(esc).join(', ')}</p>`:''}</div>`:''}
   ${z.riserva!=null?`<p class="nota">Se manca qualcuno, entra ${esc(st.n[z.riserva])}.</p>`:''}${astemio(z)}${esito(z)}</article>${reg}`}
  const u=f.ult;
  return`<div class="attesa">${botto('ignota')}<h2>La miccia è accesa</h2><p>La prossima quest può scoppiare da un momento all’altro. Lascia aperta questa pagina.</p>${st.t?'<button data-a="salta">Falla scoppiare adesso</button>':''}</div>${reg}
   ${u&&u.q.k!='regola'?`<aside class="reg"><b>Com’è finita “${esc(u.q.t)}”?</b>${esito(u)}</aside>`:''}`;
 },
 mis(){
  const p=S.pausa-ora();
  return`<h2>La tua missione segreta</h2><p>Portala a termine senza farti scoprire. Se qualcuno ti accusa e ha ragione, bevi 2 sorsi. Se ha torto, li beve lui.</p>
  ${p>0?`<div class="ruolo"><p>Prossima missione tra</p><strong id="tempo2">${mmss(p)}</strong></div>`:`<div class="ruolo grandeR">${segreto?`<strong class="mis">${esc(miaMissione())}</strong>`:'<button data-a="mostra">Mostra, senza farti vedere</button>'}</div>
  <div class="coppia"><button data-a="mis" data-p="3">Riuscita <span>+3</span></button><button class="due" data-a="mis" data-p="0">Mi hanno beccato</button></div>${S.cambi?`<p><button class="link" data-a="cambia">Cambia missione (${S.cambi} ${S.cambi==1?'cambio rimasto':'cambi rimasti'})</button></p>`:'<p class="nota">Hai finito i cambi.</p>'}`}
  <p class="nota">Missioni riuscite: ${S.mis.filter(x=>x).length} su ${S.mis.length}.</p>`;
 },
 class(){
  const su=linee.some(l=>l.ok),r=st.n.map((n,i)=>i==io?{i,n,p:punti(),b:S.sobrio,u:S.u,q:1}:{i,n,...(pari[i]||{}),p:(pari[i]?pari[i].p:0)+corr(i),no:!pari[i]&&!(st.ag&&i in st.ag)}).filter(x=>!x.no&&!fuori(x.i)).sort((a,b)=>b.p-a.p||a.n.localeCompare(b.n)),max=Math.max(1,...r.map(x=>x.p));
  return`<h2>Classifica</h2>${DENTRO?`<p>Hai <b>${punti()} punti</b>. In questa versione di prova ognuno vede solo i propri: la classifica comune funziona quando la pagina è pubblicata sul web.</p>`:`<p>${su?r.length+(r.length==1?' giocatore dentro':' giocatori dentro')+' su '+(st.n.length-(st.via||[]).length)+'. Si aggiorna da sola.':'Classifica non collegata, riprovo da solo. I tuoi punti sono salvi sul telefono.'}</p>`}
  <ol class="cl">${r.map((x,j)=>`<li class="${x.q?'io':''}"><i style="width:${Math.max(0,x.p)/max*100}%"></i><span>${j+1}</span><b>${esc(x.n)}${x.b?' <small>non beve</small>':''}${x.u?`<small class="u">${esc(x.u)}</small>`:''}</b><strong>${x.p}</strong></li>`).join('')}</ol>`;
 },
 stanza(){
  const c=(id,l,s)=>`<label class="sw"><input type="checkbox" id="${id}" data-c="${id}" ${S[id]?'checked':''}><span><b>${l}</b>${s}</span></label>`;
  return`<h2>La tua stanza</h2>${org()?`<div class="pila"><button data-a="modifica" data-e="persone">Modifica persone, punti e quest</button></div><p class="nota">Vuoi un aiuto? Chi inserisce il codice <b>${codice()}</b> nella propria scheda Stanza può modificare anche lui.</p>`:`<label for="cod">Codice organizzatore</label><div class="agg"><input id="cod" inputmode="numeric" maxlength="4" autocomplete="off"><button data-a="orgcod">Sblocca</button></div><p class="nota" id="codn">Serve per modificare persone, punti e quest. Ce l’ha chi ha creato la stanza.</p>`}${c('sobrio','Stasera non bevo','Guidi o non ti va: al posto dei sorsi ricevi una penitenza, e gli altri lo vedono in classifica.')}${c('suono','Sirena','Suona quando scoppia una quest.')}${c('voce','Leggi le quest ad alta voce','Utile sul telefono attaccato alla cassa. I ruoli segreti non vengono letti.')}
  <div class="pila"><button data-a="sirena">Prova la sirena</button><button class="due" data-a="copia">Copia l’invito per un ritardatario</button><button class="due" data-a="chi">Cambia giocatore</button><button class="due" data-a="esci">Esci dalla stanza</button></div>
  <h3>Come si gioca</h3><ul><li>I punti sono sulla parola. Chi bara beve.</li><li>Con lo schermo bloccato la sirena non suona: tenete almeno un telefono in carica con la pagina aperta e il volume al massimo.</li><li>Ogni quest si può saltare. I sorsi sono sorsi, non bicchieri: la serata è lunga.</li><li>Chi beve non guida.</li></ul>`;
 }
};

/* --- editor della stanza --- */
const codice=()=>String(1000+Math.floor(rng(st.id+'org')()*9000)),org=()=>!!mem.get('org.'+st.id);
let sez='persone',form=null,cerca='',detto='';
const NOMI_TIPI={scelti:'Giocatori estratti a sorte',gara:'Gara, vince uno',squadre:'Due squadre',voto:'Votazione',tutti:'Tutto il gruppo',foto:'Foto o video',regola:'Regola che resta attiva',impostore:'Parola segreta con impostore',numeri:'Numero segreto da 1 a 100',talpa:'Una talpa nel gruppo'};
const iniziata=()=>ora()>=st.s&&ora()<st.e;
function applica(f,come,msg){
  st=modifica(st,ora(),x=>{x.via=x.via||[];x.ag=x.ag||{};x.cq=x.cq||[];x.off=x.off||[];f(x)},come);prog=programma(st);
  if(!st.t)mem.set('stanza',codifica(st));detto=msg;clearTimeout(tmC);tmC=setTimeout(mandaStanza,500);
}
const E={
 persone(){const a=attivi(st.n.length,st.via);
  return`<label for="np">Aggiungi persone</label><div class="agg"><input id="np" placeholder="Un nome, o più separati da virgole" autocomplete="off"><button data-a="aggP">Aggiungi</button></div><p class="errore" id="ep" role="alert"></p>
  <h3>${a.length} in gioco</h3><ul class="righe">${a.map(i=>`<li><input id="nome${i}" data-nome="${i}" value="${esc(st.n[i])}" maxlength="24" aria-label="Nome di ${esc(st.n[i])}"><button class="due" data-a="togliP" data-i="${i}">Togli</button></li>`).join('')}</ul>
  ${st.via&&st.via.length?`<h3>Fuori</h3><ul class="righe">${st.via.map(i=>`<li><span>${esc(st.n[i])}</span><button class="due" data-a="rimettiP" data-i="${i}">Rimetti</button></li>`).join('')}</ul>`:''}<p class="nota">Per rinominare qualcuno tocca il nome e riscrivilo.</p>`},
 punti(){const l=!DENTRO&&!st.t;
  return`<p>${l?'Scrivi il totale giusto o usa i pulsanti.':'Qui vedi solo la correzione che dai a ciascuno, non il suo totale.'} La correzione vale anche per chi non ha il telefono.</p><ul class="righe pt">${attivi(st.n.length,st.via).map(i=>{
   const v=i==io?punti():(pari[i]?pari[i].p:0)+corr(i);return`<li><span>${esc(st.n[i])}</span><button class="due" data-a="pt" data-i="${i}" data-d="-1" aria-label="Togli un punto a ${esc(st.n[i])}">−</button><input id="pt${i}" data-pt="${i}" type="number" inputmode="numeric" value="${l||i==io?v:corr(i)}" aria-label="Punti di ${esc(st.n[i])}"><button class="due" data-a="pt" data-i="${i}" data-d="1" aria-label="Aggiungi un punto a ${esc(st.n[i])}">+</button></li>`}).join('')}</ul>`},
 quest(){
  if(form){const f=form;return`<h3>${f.id?'Modifica la quest':'Nuova quest'}</h3>
   <label for="ft">Titolo</label><input id="ft" data-f="t" maxlength="60" value="${esc(f.t)}"><label for="fk">Tipo</label><select id="fk" data-f="k">${TIPI_VOSTRI.map(k=>`<option value="${k}"${k==f.k?' selected':''}>${NOMI_TIPI[k]}</option>`).join('')}</select>
   <label for="fx">Cosa bisogna fare</label><textarea id="fx" data-f="x" rows="5" maxlength="500">${esc(f.x)}</textarea><div class="ins"><span>Inserisci un giocatore estratto a sorte ({A}, {B}… diventano nomi veri):</span>${['A','B','C','D'].map((l,i)=>`<button class="due" data-a="ins" data-l="{${l}}">${i+1}°</button>`).join('')}</div>
   ${f.k=='impostore'?`<div class="campi"><div><label for="fw0">Parola di tutti</label><input id="fw0" data-f="w0" maxlength="40" value="${esc(f.w0||'')}"></div><div><label for="fw1">Parola dell’impostore</label><input id="fw1" data-f="w1" maxlength="40" value="${esc(f.w1||'')}"></div></div>`:''}
   <div class="campi due2"><div><label for="fd">Minuti</label><input id="fd" data-f="d" type="number" inputmode="numeric" min="1" max="30" value="${esc(f.d)}"></div><div><label for="fp">Punti</label><input id="fp" data-f="p" type="number" inputmode="numeric" min="0" max="20" value="${esc(f.p)}"></div></div>
   <p class="errore" id="ef" role="alert"></p><div class="pila"><button data-a="salvaQ">Salva la quest</button><button class="due" data-a="chiudiQ">Annulla</button></div>`}
  const viva=fase().fase=='quest',riga=ref=>{const q=quest(st,ref),off=(st.off||[]).includes(ref),v=typeof ref=='string';
   return`<details data-r="${ref}" class="${off?'off':''}"><summary><b>${esc(q.t)}</b><small>${off?'Tolta, non uscirà':(NOMI_TIPI[q.k]||TIPI[q.k])+', '+q.d+' min'+(q.p?', '+q.p+(q.p==1?' punto':' punti'):'')}</small></summary><p>${esc(q.x).replace(/\{([ABCD])\}/g,(_,l)=>`<i>${'ABCD'.indexOf(l)+1}° estratto</i>`)}</p>
   <div class="az">${iniziata()?`<button data-a="lancia" data-r="${ref}">Falla uscire adesso</button>`:''}${q.k=='animali'||q.k=='fotogara'?'':`<button class="due" data-a="modQ" data-r="${ref}">Modifica</button>`}<button class="due" data-a="${off?'rimettiQ':'togliQ'}" data-r="${ref}">${off?'Rimetti':v?'Elimina':'Togli'}</button></div></details>`};
  const c=(st.cq||[]).filter(q=>!q.via),t=QUEST.map((_,i)=>i);
  return`<div class="pila"><button data-a="nuovaQ">Scrivi una nuova quest</button>${viva?'<button class="due" data-a="saltaQ">Chiudi la quest in corso</button>':''}</div>
  ${c.length?`<h3>Le vostre</h3><div class="cat">${c.map(q=>riga(q.id)).join('')}</div>`:''}
  <h3>Già pronte (${t.length-(st.off||[]).length} su ${t.length} attive)</h3><label for="cerca">Cerca</label><input id="cerca" value="${esc(cerca)}" autocomplete="off"><div class="cat" id="cat">${t.map(riga).join('')}</div>
  <p class="nota">Le quest scritte da voi hanno la precedenza sulle altre: escono appena c’è posto nella serata.</p>`}
};
T.edit=()=>`<p><button class="link" data-a="tab" data-t="stanza">Torna alla stanza</button></p><h2>Modifica</h2><div class="sez" role="group" aria-label="Cosa modificare">${[['persone','Persone'],['punti','Punti'],['quest','Quest']].map(([k,l])=>`<button aria-pressed="${sez==k}" data-a="modifica" data-e="${k}">${l}</button>`).join('')}</div>
  ${detto?`<div class="ok" role="status"><b>${esc(detto)}</b><span>${st.t?'':DENTRO?'Qui i telefoni non sono collegati: rimanda l’invito a tutti.':linee.some(l=>l.ok)?'Aggiornato su tutti i telefoni con la pagina aperta.':'Non sei collegato: parte da solo appena torna la rete.'}</span>${DENTRO&&!st.t?'<button data-a="copia">Copia il nuovo invito</button>':''}</div>`:''}${E[sez]()}`;
function filtra(){const c=cerca.trim().toLowerCase();document.querySelectorAll('#cat details').forEach(d=>d.hidden=!!c&&!d.textContent.toLowerCase().includes(c))}

/* --- fase corrente --- */
function fase(){
  const t=ora(),mz=mezzanotte(st);
  if(t<st.s)return{fase:'prima',fino:st.s};
  if(mz&&t>=mz-60000&&t<mz)return{fase:'conto',fino:mz};
  if(mz&&t>=mz&&t<mz+4*MIN)return{fase:'auguri'};
  if(t>=st.e)return{fase:'fine'};
  let z=null,reg=null,ult=null;
  for(const q of prog){if(q.t>t)break;const viva=t<q.end;if(q.q.k=='regola'&&viva&&t>=q.t+(st.t?15000:90000))reg=q;else if(viva)z=q;else ult=q}
  return z?{fase:'quest',z,reg:reg==z?null:reg}:{fase:'attesa',reg,ult:ult&&t-ult.end<20*MIN?ult:null};
}
function disegna(forza){
  let k=vista,f=null;const alto=$('main').scrollTop;
  if(vista=='gioco'){f=fase();k=tab=='edit'?'edit'+sez+(form?'f':''):tab+f.fase+(f.z?f.z.i:'')+(f.reg?'r'+f.reg.i:'')+(f.ult?'u'+f.ult.i:'')+(tab=='mis'?S.pausa>ora():'')}
  if(!forza&&k==chiave){batti(f);return}
  const cambia=k!=chiave;chiave=k;
  document.body.dataset.s=vista!='gioco'?vista:tab!='quest'?tab:f.fase;
  document.body.classList.toggle('gioco',vista=='gioco');
  $('main').innerHTML=vista=='gioco'?T[tab](f):V[vista]();
  if(vista=='gioco'){$('#nome').textContent=st.n[io];$('#punti').textContent=punti()+(punti()==1?' punto':' punti');
    document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.t==(tab=='edit'?'stanza':tab)?'page':'false'))}
  $('main').scrollTop=cambia?0:alto;if(tab=='edit'&&sez=='quest')filtra();
  if($('#fuochi'))fuochi($('#fuochi'));
  if(vista=='crea')conta();
  batti(f);
}
function batti(f){
  if(!f){if($('.botto'))brucia(.82);return}
  const t=ora(),e=$('#tempo'),e2=$('#tempo2');
  if(f.fase=='quest'){
    if(suonata!=f.z.i){suonata=f.z.i;segreto=false;if(tab!='edit')tab='quest';if(t-f.z.t<20000){sirena();leggi(f.z)}if(tab!='edit')disegna(true);return}
    if(tab=='quest'){brucia(Math.max(0,(f.z.end-t)/(f.z.end-f.z.t)));if(e)e.textContent=mmss(f.z.end-t)}
  }else if(e&&f.fino){const d=f.fino-t;e.textContent=f.fase=='conto'?Math.ceil(d/1000):d>864e5?'tra '+Math.ceil(d/864e5)+' giorni':d>36e5?`tra ${Math.floor(d/36e5)} h ${Math.floor(d%36e5/6e4)} min`:mmss(d);
    if(f.fase=='conto'){if(tab!='quest'&&tab!='edit'){tab='quest';disegna(true);return}const s=Math.ceil(d/1000);if(s<=10&&s!=batti.s){batti.s=s;sirena(true)}}
    if(f.fase=='prima')brucia(.82)}
  else if(f.fase=='attesa'&&tab=='quest')brucia(.5);
  if(e2)e2.textContent=mmss(S.pausa-t);
}

/* --- fuochi d'artificio di mezzanotte --- */
function fuochi(c){
  const x=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight,col=['#ffcf24','#fff','#ff7a3d','#7fe0d0'];let p=[];
  const scoppio=()=>{const cx=W*(.15+Math.random()*.7),cy=H*(.1+Math.random()*.5),k=col[Math.floor(Math.random()*4)];for(let i=0;i<46;i++){const a=i/46*6.283,v=1.5+Math.random()*3;p.push([cx,cy,Math.cos(a)*v,Math.sin(a)*v,1,k])}};
  scoppio();scoppio();if(matchMedia('(prefers-reduced-motion:reduce)').matches){for(const q of p){x.fillStyle=q[5];x.fillRect(q[0]+q[2]*30,q[1]+q[3]*30,4,4)}return}
  let n=0;(function giro(){if(!c.isConnected)return;x.clearRect(0,0,W,H);if(++n%38==0)scoppio();p=p.filter(q=>q[4]>0);for(const q of p){q[0]+=q[2];q[1]+=q[3];q[3]+=.035;q[4]-=.012;x.globalAlpha=Math.max(0,q[4]);x.fillStyle=q[5];x.fillRect(q[0],q[1],4,4)}requestAnimationFrame(giro)})();
}

/* --- stanza e classifica live --- */
const scrive=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement&&document.activeElement.tagName)&&document.activeElement.type!='checkbox';
let tmC;
function mandaStanza(){if(st&&st.v&&!st.t)linee.forEach(l=>l.pubblica('stanza',st,604800))}
function riceviStanza(d){ // arriva una modifica da chi organizza
  const o=normalizza(d);if(!o||o.id!=st.id)return;
  if((o.v||0)<(st.v||0)){clearTimeout(tmC);tmC=setTimeout(mandaStanza,Math.random()*2500);return} // versione vecchia: rimanda la mia
  if((o.v||0)==(st.v||0))return;
  clearTimeout(tmC);st=o;prog=programma(st);mem.set('stanza',codifica(st));
  if(io>=0&&fuori(io)){io=-1;S=null;vista='chi';avviso='Il tuo nome è stato tolto dalla stanza. Se è un errore, chiedi a chi organizza.';disegna(true)}
  else if(vista=='gioco'&&tab=='edit'&&scrive())return;else if(vista=='gioco'||vista=='chi')disegna(true);
}
function apriStanza(o){
  const salvata=decodifica(mem.get('stanza'));if(salvata&&salvata.id==o.id&&(salvata.v||0)>(o.v||0))o=salvata;
  tab='quest';sez='persone';form=null;detto='';st=o;prog=programma(st);suonata=-1;scarto=0;pari={};linee.forEach(l=>l.chiudi());linee=[];if(!st.t)mem.set('stanza',codifica(st));
  if(!DENTRO&&!st.t)linee=BROKER.map(u=>new Linea(u,'botti2027/'+st.id,ricevi,()=>{pubblica();rivedi();clearTimeout(tmC);tmC=setTimeout(mandaStanza,3000+Math.random()*2000)}));
}
function ricevi(k,d){
  if(!st)return;if(k=='stanza')return riceviStanza(d);
  const i=+k;if(!(i>=0&&i<st.n.length)||!d||!Number.isFinite(d.p)||!Number.isFinite(d.t))return;
  if(pari[i]&&pari[i].t>=d.t)return;
  pari[i]={p:Math.round(d.p),b:!!d.b,u:String(d.u||'').slice(0,60),t:d.t};
  if(i==io&&S&&d.t>S.ts&&!Object.keys(S.log).length&&!S.mis.length){S.base=pari[i].p;S.ts=d.t;salva('',true)} // telefono cambiato: recupera i punti
  rivedi();
}
let tmR;function rivedi(){clearTimeout(tmR);tmR=setTimeout(()=>{if(vista=='chi'||(vista=='gioco'&&(tab=='class'||chiave=='questfine'||(tab=='edit'&&sez=='punti'&&!scrive()))))disegna(true)},300)}
function pubblica(){if(io<0||!S||!S.ts)return;linee.forEach(l=>l.pubblica(io,{p:propri(),b:S.sobrio?1:0,u:S.u,t:S.ts}))}
function gioca(i){if(fuori(i)||i>=st.n.length){io=-1;S=null;vista='chi';return disegna(true)}avviso='';const v=mem.get('io.'+st.id);io=i;S=v&&v.io==i?Object.assign(nuovo(),v.S):nuovo();
  if(!S.ts&&pari[i]){S.base=pari[i].p;S.ts=pari[i].t;salva('',true)}else salva();vista='gioco';tab='quest';disegna(true)}

/* --- azioni --- */
async function copia(b){const v=invito(),area=$('#inv');try{await navigator.clipboard.writeText(v);b.textContent='Copiato'}catch(e){if(area){area.focus();area.select()}b.textContent='Selezionalo e copialo a mano'}setTimeout(()=>{if(b.isConnected)disegna(true)},1800)}
const leggiNomi=()=>{const v=[];for(let n of $('#nomi').value.split(/\n|,/)){n=n.trim().slice(0,24);if(n)v.push(n)}return v};
function correggi(i,d){const f=$('#pt'+i);if(!d)return;applica(x=>x.ag[i]=(x.ag[i]||0)+d,'',`${st.n[i]}: ${d>0?'+':'−'}${Math.abs(d)}`);if(f)f.blur();disegna(true)}
function conta(){const n=leggiNomi().length;$('#conta').textContent=n?n+(n==1?' giocatore':' giocatori'):'Servono almeno quattro persone.'}
const bozza=()=>mem.set('bozza',{nomi:$('#nomi').value,inizio:$('#inizio').value,fine:$('#fine').value,ritmo:$('#ritmo').value});
const nuovoId=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join('');
const A={
 vai(d){avviso='';vista=d.v;disegna(true)},
 crea(){bozza();const n=leggiNomi(),s=+new Date($('#inizio').value),e=+new Date($('#fine').value),dopp=n.find((x,i)=>n.findIndex(y=>y.toLowerCase()==x.toLowerCase())!=i);
  avviso=n.length<4?'Servono almeno quattro nomi.':n.length>60?'Al massimo sessanta nomi.':dopp?`“${dopp}” compare due volte: aggiungi un’iniziale.`:!(s<e)?'La fine deve venire dopo l’inizio.':e-s>864e5?'La serata può durare al massimo 24 ore.':'';
  if(avviso){$('.errore').textContent=avviso;$('.errore').scrollIntoView({block:'center'});return}
  apriStanza({id:nuovoId(),n,s,e,r:$('#ritmo').value,t:0});mem.set('org.'+st.id,1);vista='manda';disegna(true)},
 entra(){const o=decodifica($('#codice').value);if(!o){$('.errore').textContent='Invito non valido: copialo di nuovo per intero.';return}apriStanza(o);vista='chi';disegna(true)},
 rientra(){const o=decodifica(mem.get('stanza'));if(!o){mem.del('stanza');return disegna(true)}apriStanza(o);const v=mem.get('io.'+st.id);if(v&&v.io>=0)gioca(v.io);else{vista='chi';disegna(true)}},
 prova(){const s=Date.now();apriStanza({id:nuovoId(),n:['Tu','Giulia','Ale','Sara','Pippo','Marta','Tommi','Bea'],s,e:s+40*MIN,r:'normale',t:1});mem.set('org.'+st.id,1);gioca(0)},
 chi(){vista='chi';disegna(true)},
 sono(d){gioca(+d.i)},
 esci(){avviso='';clearTimeout(tmC);linee.forEach(l=>l.chiudi());linee=[];st=null;io=-1;S=null;mem.del('stanza');if(location.hash)history.replaceState(null,'',location.pathname+location.search);vista='casa';disegna(true)},
 tab(d){tab=d.t;segreto=false;disegna(true)},
 salta(){const n=prog.find(q=>q.t>ora());if(n){scarto+=n.t-ora()-800}},
 mostra(){segreto=true;clearTimeout(tmSeg);tmSeg=setTimeout(()=>{segreto=false;if(vista=='gioco')disegna(true)},12000);disegna(true)},
 esito(d){const z=prog[+d.i],p=+d.p;S.log[z.i]=p;salva(p?`+${p} con “${z.q.t}”`:`Fallita “${z.q.t}”`);disegna(true)},
 annulla(d){delete S.log[+d.i];salva('Ci ha ripensato');disegna(true)},
 gaffe(){S.gaffe++;salva(`Infrange le regole (${S.gaffe})`);disegna(true)},
 mis(d){const p=+d.p;S.mis.push(p);S.mi++;S.pausa=ora()+(st.t?.3:12)*MIN;segreto=false;salva(p?'+3 con una missione segreta':'Beccato durante la missione segreta');disegna(true)},
 cambia(){S.cambi--;S.mi++;segreto=false;salva('',true);disegna(true)},
 orgcod(){if($('#cod').value.trim()==codice()){mem.set('org.'+st.id,1);disegna(true)}else $('#codn').textContent='Codice sbagliato. Chiedilo a chi ha creato la stanza.'},
 modifica(d){tab='edit';sez=d.e;form=null;detto='';disegna(true)},
 aggP(){const nomi=$('#np').value.split(/[\n,]/).map(x=>x.trim().slice(0,24)).filter(Boolean),ci=x=>st.n.some((n,i)=>!fuori(i)&&n.toLowerCase()==x.toLowerCase()),dop=nomi.find((x,i)=>ci(x)||nomi.findIndex(y=>y.toLowerCase()==x.toLowerCase())!=i);
  const e=!nomi.length?'Scrivi almeno un nome.':dop?`“${dop}” c’è già: aggiungi un’iniziale.`:st.n.length+nomi.length>80?'La stanza è piena.':'';if(e){$('#ep').textContent=e;return}
  applica(x=>{for(const n of nomi){const j=x.via.find(i=>x.n[i].toLowerCase()==n.toLowerCase());if(j!=null)x.via=x.via.filter(i=>i!=j);else x.n.push(n)}},'rifai',nomi.length==1?`Aggiunto: ${nomi[0]}`:`Aggiunti: ${nomi.join(', ')}`);disegna(true)},
 togliP(d){const i=+d.i;if(attivi(st.n.length,st.via).length<=4){$('#ep').textContent='Servono almeno quattro persone.';$('main').scrollTop=0;return}if(i==io){$('#ep').textContent='Non puoi togliere te stesso da questo telefono.';$('main').scrollTop=0;return}
  applica(x=>x.via.push(i),'rifai',`Fuori: ${st.n[i]}`);disegna(true)},
 rimettiP(d){applica(x=>x.via=x.via.filter(i=>i!=+d.i),'rifai',`Di nuovo in gioco: ${st.n[+d.i]}`);disegna(true)},
 pt(d){correggi(+d.i,+d.d)},
 nuovaQ(){form={t:'',k:'scelti',x:'',d:4,p:3};detto='';disegna(true)},
 chiudiQ(){form=null;disegna(true)},
 modQ(d){const ref=/^c/.test(d.r)?d.r:+d.r,q=quest(st,ref);form={id:ref,t:q.t,k:q.k,x:q.x,d:q.d,p:q.p,w0:q.w&&q.w[0],w1:q.w&&q.w[1]};detto='';disegna(true)},
 ins(d){const a=$('#fx'),p=a.selectionStart;a.setRangeText(d.l,p,a.selectionEnd,'end');form.x=a.value;a.focus()},
 salvaQ(){const f=form,n=quanti(f.x),mai=['{A}','{B}','{C}','{D}'].slice(0,n).find(s=>!f.x.includes(s));
  const e=!f.t.trim()?'Manca il titolo.':!f.x.trim()?'Scrivi cosa bisogna fare.':f.k=='scelti'&&!n?'Per questo tipo inserisci almeno un giocatore estratto nel testo.':mai?`Hai saltato il ${'ABCD'.indexOf(mai[1])+1}° giocatore: usali in ordine.`:f.k=='impostore'&&!(f.w0&&f.w1)?'Servono tutte e due le parole.':'';if(e){$('#ef').textContent=e;return}
  const id='c'+Date.now().toString(36),q=pulisciQuest({id,k:f.k,t:f.t.trim(),x:f.x.trim(),d:f.d||4,p:f.p===''?0:f.p,w:[f.w0,f.w1]});
  applica(x=>{if(typeof f.id=='number')x.off.push(f.id);else if(f.id)x.cq.find(c=>c.id==f.id).via=1;x.cq.push(q)},'rifai',f.id!=null?`Modificata: ${q.t}`:`Aggiunta: ${q.t}`);form=null;disegna(true)},
 togliQ(d){const v=/^c/.test(d.r),t=quest(st,v?d.r:+d.r).t;applica(x=>{if(v)x.cq.find(c=>c.id==d.r).via=1;else x.off.push(+d.r)},'rifai',`Tolta: ${t}`);disegna(true)},
 rimettiQ(d){applica(x=>x.off=x.off.filter(i=>i!=+d.r),'rifai',`Rimessa: ${quest(st,+d.r).t}`);disegna(true)},
 lancia(d){const ref=/^c/.test(d.r)?d.r:+d.r,q=quest(st,ref),n=attivi(st.n.length,st.via).length;if((q.n||0)>n||(MINIMO[q.k]||0)>n){detto='Siete troppo pochi per questa quest';return disegna(true)}
  applica(()=>{},{lancia:ref},`In arrivo: ${q.t}`);clearTimeout(tmC);mandaStanza();tab='quest';disegna(true)},
 saltaQ(){applica(()=>{},'salta','Quest chiusa');disegna(true)},
 sirena(){S.suono?sirena():0},
 copia(d,b){copia(b)}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;sblocca();A[b.dataset.a](b.dataset,b)});
document.addEventListener('change',e=>{const c=e.target.dataset.c;if(c&&S){S[c]=e.target.checked;salva();if(c=='voce'&&S.voce)leggi({q:{t:'Voce attiva',x:''},chi:[]})}if(vista=='crea')bozza();
  const x=e.target.dataset;
  if(x.nome!=null){const i=+x.nome,n=e.target.value.trim().slice(0,24);if(!n||st.n.some((y,j)=>j!=i&&!fuori(j)&&y.toLowerCase()==n.toLowerCase())){e.target.value=st.n[i];$('#ep').textContent=n?`“${n}” c’è già.`:'Il nome non può essere vuoto.'}else if(n!=st.n[i]){applica(y=>y.n[i]=n,'',`Rinominato: ${n}`);setTimeout(()=>{if(!scrive())disegna(true)},150)}}
  if(x.pt!=null){const i=+x.pt,v=Math.round(+e.target.value),l=!DENTRO&&!st.t,ora_=i==io?punti():l?(pari[i]?pari[i].p:0)+corr(i):corr(i);if(Number.isFinite(v)&&e.target.value!=='')correggi(i,v-ora_);else e.target.value=ora_}
  if(x.f=='k')disegna(true);});
document.addEventListener('input',e=>{const f=e.target.dataset.f;if(f&&form)form[f]=e.target.value;if(e.target.id=='cerca'){cerca=e.target.value;filtra()}if(e.target.id=='nomi'){conta();bozza()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&vista=='gioco'){sveglio();if(ac)ac.resume();disegna()}});
{ const h=decodifica(location.hash);
  if(h){const v=mem.get('io.'+h.id);apriStanza(h);if(v&&v.io>=0)gioca(v.io);else{vista='chi';disegna(true)}}
  else if(mem.get('stanza'))A.rientra();else disegna(true); }
window.addEventListener('hashchange',()=>{const h=decodifica(location.hash);if(h&&(!st||h.id!=st.id)){apriStanza(h);const v=mem.get('io.'+h.id);if(v&&v.io>=0)gioca(v.io);else{vista='chi';disegna(true)}}});
setInterval(()=>{if(vista=='gioco')disegna()},250);
setInterval(pubblica,60000);
setInterval(()=>{if(st&&org())mandaStanza()},90000);
