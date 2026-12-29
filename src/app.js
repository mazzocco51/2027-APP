/* ===== APP ===== */
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const mem={get(k){try{return JSON.parse(localStorage.getItem('botti.'+k))}catch(e){return null}},set(k,v){try{localStorage.setItem('botti.'+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem('botti.'+k)}catch(e){}}};
let st=null,io=-1,S=null,prog=[],vista='casa',tab='quest',chiave='',linee=[],pari={},scarto=0,suonata=-1,segreto=false,avviso='',tmSeg;
const ora=()=>Date.now()+scarto;
const nuovo=()=>({log:{},mis:[],mi:0,cambi:3,pausa:0,gaffe:0,base:0,sobrio:false,voce:false,suono:true,u:'',ts:0});
const propri=()=>S.base+Object.values(S.log).reduce((a,b)=>a+b,0)+S.mis.reduce((a,b)=>a+b,0);
const corr=i=>(st.ag&&st.ag[i])||0,punti=()=>propri()+fotoMie()+corr(io),fuori=i=>(st.via||[]).includes(i);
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
  setTimeout(()=>{const u=new SpeechSynthesisUtterance((z.ref!=null?numero(st,z.ref)+', '+(SMORFIA[numero(st,z.ref)]||'')+'. ':'')+z.q.t+'. '+testo(z));u.lang='it-IT';const v=speechSynthesis.getVoices().find(v=>/^it/i.test(v.lang));if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u)},2300)}

const miaMissione=()=>{if(!S.mt||S.mt[0]!=S.mi){S.mt=[S.mi,missione(st,io,S.mi)];salva('',true)}return S.mt[1]};
const testo=z=>z.q.x.replace(/\{([ABCD])\}/g,(_,l)=>st.n[z.chi['ABCD'.indexOf(l)]]);
const testoHtml=z=>esc(z.q.x).replace(/\{([ABCD])\}/g,(_,l)=>`<b>${esc(st.n[z.chi['ABCD'.indexOf(l)]])}</b>`);
const hhmm=t=>new Date(t).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

for(const[k,v]of[['feltro','feltro'],['grana','carta'],['maglia','maglia']])document.documentElement.style.setProperty('--'+k,`url(${MATERIALI[v]})`);
const MAGLIA='<div class="sciarpa" aria-hidden="true"></div>',foglia=(h,cl='')=>`<div class="carta ${cl}">${h}</div>`,usciti=()=>prog.filter(z=>z.t<=ora());
const bollo=(i,n,cl='')=>`<img class="bollo ${cl}" data-b="${i}"${n!=null?` data-n="${n}"`:''} style="--r:${storto(+i||0)}deg" alt="">`;
const vuoto=(a,b)=>`<div class="slot"><p><b>${a}</b>${b}</p></div>`;

/* --- pulsanti di esito --- */
const ESITI={scelti:['Ce l’ho fatta','Fallita'],foto:['Fatta','Fallita'],tutti:['Ce l’abbiamo fatta','Fallita'],gara:['Ho vinto io','Non ho vinto'],fotogara:['Ho vinto io','Non ho vinto'],
 squadre:['Abbiamo vinto','Abbiamo perso'],voto:['Hanno scelto me','Mi è andata bene'],animali:['Ci siamo trovati','Mai trovati'],impostore:['Ho vinto','Ho perso'],talpa:['Ho vinto','Ho perso'],numeri:['Ero al posto giusto','Fuori posto']};
function esito(z){
  if(z.q.k=='regola')return`<button class="due" data-a="gaffe">Ci sono cascato (${S.gaffe} finora)</button>`;
  if(z.i in S.log)return`<p class="segnato">Segnato: ${S.log[z.i]?'+'+S.log[z.i]+' punti':'nessun punto'}. <button class="link" data-a="annulla" data-i="${z.i}">Annulla</button></p>`;
  const e=ESITI[z.q.k],mio=!z.q.n||z.chi.includes(io);
  if(!mio)return`<p class="segnato">Stavolta non tocca a te. <button class="link" data-a="esito" data-i="${z.i}" data-p="${z.q.p}">Ho sostituito qualcuno, ed è riuscita</button></p>`;
  return`<div class="coppia"><button data-a="esito" data-i="${z.i}" data-p="${z.q.p}">${e[0]} <b class="piu">+${z.q.p}</b></button><button class="due" data-a="esito" data-i="${z.i}" data-p="0">${e[1]}</button></div>`;
}
const astemio=z=>S.sobrio?`<p class="nota">Per te niente alcol: ogni volta che tocca bere, ${esc(PENITENZE[z.i%PENITENZE.length])}.</p>`:'';
const TIPI={animali:'Ruolo segreto',fotogara:'Gara di foto'};

/* --- icone: quelle di Botti stanno in icone.js; frecce, spunte e simili sono i segni comuni (Material Icons, Apache 2.0) --- */
const segno=k=>DISEGNI[k]?`<svg class="ic mia" viewBox="0 0 24 24" aria-hidden="true">${DISEGNI[k]}</svg>`:`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const IC={
 si:'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',no:'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',indietro:'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',sx:'M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z',dx:'M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
 scarica:'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',piu:'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',meno:'M19 13H5v-2h14v2z',matita:'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',cestino:'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
 copia:'M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z',
 esci:'M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z',scambia:'M6.99 11L3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z',
 rifai:'M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z',via:'M8 5v14l11-7z'};
const DI_CHI={rientra:'via',prova:'quest',crea:'si',entra:'si',copia:'copia',chi:'scambia',mostra:'missione',salta:'quest',finale:'libro',scaricaPdf:'scarica',scaricaPng:'scarica',salvaMie:'scarica',salvaF:'scarica',togliF:'cestino',sirena:'sirena',esci:'esci',installa:'scarica',nuovaQ:'quest',saltaQ:'no',lancia:'quest',modQ:'matita',togliQ:'cestino',rimettiQ:'rifai',salvaQ:'si',cambia:'rifai',annulla:'rifai',aggP:'piu'};
function icona(b){const d=b.dataset,a=d.a;
  return a=='scatta'?(prog[d.i]&&prog[d.i].q.v&&!mia(d.i)?'video':'foto'):a=='esito'||a=='mis'?(b.classList.contains('link')?'':+d.p?'si':'no'):a=='vai'?{crea:'stanza',invito:'invito',casa:'indietro'}[d.v]:a=='modifica'?(b.closest('.sez')?'':'matita'):a=='quale'?(+d.d<0?'sx':'dx'):a=='pt'?(+d.d<0?'meno':'piu'):a=='apri'?(d.i==null?'indietro':''):a=='tab'?(d.t=='stanza'?'indietro':d.t=='album'?'album':''):DI_CHI[a]}
function vesti(){document.querySelectorAll('main button[data-a]').forEach(b=>{const k=icona(b);if(k&&!b.querySelector('.ic')&&!(b.classList.contains('link')&&b.closest('.segnato')))b.insertAdjacentHTML('afterbegin',segno(k))})}
document.querySelectorAll('nav button').forEach(b=>b.insertAdjacentHTML('afterbegin',`<img alt="" src="${MATERIALI['t-'+{quest:'quest',album:'album',mis:'missione',class:'classifica',stanza:'stanza'}[b.dataset.t]]}">`));
document.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||b.disabled||b.closest('nav')||b.classList.contains('slot'))return;
  const r=b.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,R=2*Math.hypot(Math.max(x,r.width-x),Math.max(y,r.height-y)),o=document.createElement('span');o.className='onda';o.setAttribute('aria-hidden','true');o.style.cssText=`width:${R}px;height:${R}px;left:${x-R/2}px;top:${y-R/2}px`;b.append(o);o.addEventListener('animationend',()=>o.remove())});

/* --- viste --- */
const V={
 casa:()=>`${MAGLIA}<div class="carta album libro"><p class="testata">Botti, album di Capodanno 26/27</p><div class="pagina">${[['q25','2026-12-31T21:12'],['q45',''],['q72','2026-12-31T22:40'],['q31','2026-12-31T23:05']].map(([q,t],i)=>`<div class="slot"><img class="bollo" data-b="${q}"${t?` data-t="${t}"`:''} style="--r:${[-3,2,2.5,-2][i]}deg" alt=""></div>`).join('')}${vuoto(31,'dic')}${vuoto(1,'gen')}</div><img class="toppa" src="${MATERIALI.scudo}" alt="Botti 2026-27"></div>
  <div class="carta biglietto"><p class="grande">Un album da riempire a Capodanno. A sorpresa esce una quest su tutti i telefoni: la fate, scattate, e la foto diventa un francobollo.</p>
  <div class="pila">${mem.get('stanza')?'<button data-a="rientra">Rientra nella stanza</button>':''}<button data-a="vai" data-v="crea">Crea la stanza</button><button class="due" data-a="vai" data-v="invito">Ho un invito</button><button class="due" data-a="prova">Prova da solo</button>${riquadroInstalla()}</div></div>`,
 crea:()=>{const d=mem.get('bozza')||{};return`<h2>Crea la stanza</h2><p>Lo fa una persona sola, poi manda l’invito agli altri.</p>
  <label for="nomi">Nomi, uno per riga</label><textarea id="nomi" rows="9" placeholder="Marco&#10;Giulia&#10;Ale">${esc(d.nomi||'')}</textarea><p class="nota" id="conta"></p>
  <div class="campi"><div><label for="inizio">Inizio</label><input type="datetime-local" id="inizio" value="${esc(d.inizio||'2026-12-31T21:00')}"></div><div><label for="fine">Fine</label><input type="datetime-local" id="fine" value="${esc(d.fine||'2027-01-01T03:00')}"></div></div>
  <label for="ritmo">Ritmo</label><select id="ritmo">${[['album','Una ogni 30-40 minuti, con 30 minuti per farla'],['veloce','Più fitte: una ogni 15-20 minuti, con 15 per farla']].map(([v,l])=>`<option value="${v}"${v==(d.ritmo||'album')?' selected':''}>${l}</option>`).join('')}</select>
  <p class="errore" role="alert">${esc(avviso)}</p><div class="pila"><button data-a="crea">Crea e ottieni l’invito</button><button class="due" data-a="vai" data-v="casa">Indietro</button></div>`},
 invito:()=>`<h2>Entra con l’invito</h2><p>Incolla qui il messaggio che ti hanno mandato.</p><label for="codice">Invito</label><textarea id="codice" rows="5"></textarea><p class="errore" role="alert">${esc(avviso)}</p><div class="pila"><button data-a="entra">Entra</button><button class="due" data-a="vai" data-v="casa">Indietro</button></div>`,
 manda:()=>`<h2>Manda l’invito a tutti</h2><p>${DENTRO?'Gli altri aprono questa stessa pagina, premono “Ho un invito” e incollano il codice.':'Basta aprire il link. Poi ognuno sceglie il proprio nome.'}</p><label for="inv">Invito</label><textarea id="inv" rows="6" readonly>${esc(invito())}</textarea>
  <div class="pila"><button data-a="copia">Copia l’invito</button><button class="due" data-a="chi">Avanti</button></div><p class="nota">Persone, punti e quest si possono cambiare anche dopo, dalla scheda Stanza.</p>`,
 chi:()=>`<h2>Chi sei?</h2>${avviso?`<p class="errore">${esc(avviso)}</p>`:''}<p>Scegli il tuo nome. Ruoli e missioni segrete dipendono da questo.</p><div class="nomi">${st.n.map((n,i)=>fuori(i)?'':`<button class="${pari[i]?'presa':''}" data-a="sono" data-i="${i}">${esc(n)}${pari[i]?'<small>già dentro</small>':''}</button>`).join('')}</div><p><button class="link" data-a="esci">Non è la mia stanza</button></p>`,
};
const invito=()=>DENTRO||location.protocol=='file:'?codifica(st):location.href.split('#')[0]+'#g='+codifica(st);

let timbra=false,avvisoF='';
const contaAlbum=()=>{const n=usciti().filter(z=>delle(z.i).length).length;return n?`Nell’album ${n==1?'c’è 1 francobollo':`ci sono ${n} francobolli`}.`:'L’album è ancora vuoto.'};
const scatta=z=>{const e=z.q.k=='foto'||z.q.k=='fotogara',v=z.q.v,t=mia(z.i)?'Rifai la foto':v?'Aggiungi il video':'Aggiungi la foto';
  return`<div class="foto"><button data-a="scatta" data-i="${z.i}">${t}${mia(z.i)?'':' <b class="piu">+1</b>'}</button>${avvisoF?`<p class="errore">${esc(avvisoF)}</p>`:''}<p class="nota">${v?'Giratelo con il telefono, poi scegliete il file: nell’album finisce un fotogramma, il video resta a voi.':e?'Può scattarla chiunque.':'Da fotografare: '+esc(z.q.f||'questo momento')+'.'}</p></div>`};
const T={
 quest(f){
  if(f.fase=='prima')return`<div class="fascia"><h2>Si comincia alle ${hhmm(st.s)}</h2><p class="grande" id="tempo"></p></div>${foglia('<p>Tieni il telefono carico e il volume alto: a ogni quest suona la sirena.</p><p>Libera un po’ di memoria per le foto.</p>','biglietto')}${MAGLIA}`;
  if(f.fase=='fine')return`<div class="fascia"><h2>Serata finita</h2><p class="grande">${contaAlbum()} L’ultimo in classifica prepara il caffè.</p></div>${foglia(`<div class="pila"><button data-a="tab" data-t="album">Apri l’album</button></div><div class="finale">${T.class()}</div>`)}`;
  if(f.fase=='conto')return`<p class="enorme" id="tempo"></p><p class="grande">secondi alla mezzanotte. Riempite i bicchieri.</p>`;
  if(f.fase=='auguri')return`<p class="enorme anno">2027</p><p class="grande">Auguri! Fatevi una foto, le quest ripartono tra poco.</p>${MAGLIA}`;
  const z=f.z,reg=f.reg?`<aside class="reg"><h3>Regola in corso: ${esc(f.reg.q.t)}</h3><p>${testoHtml(f.reg)}</p><p class="nota">Vale fino alle ${hhmm(f.reg.end)}.</p>${esito(f.reg)}</aside>`:'';
  if(f.fase=='quest'){const r=ruolo(z,io,st),tocca=z.chi.includes(io);
   const nu=numero(st,z.ref);
   return`<article><div class="testa">${bollo(z.i)}<div><div class="cartellino"><span id="tempo" class="tempo"></span><div class="avanzo" aria-hidden="true"><i id="avanzo"></i></div><p class="smo">N. ${nu}${SMORFIA[nu]?'<br>'+SMORFIA[nu]:''}</p></div></div></div><div class="carta">${tocca?'<p class="tocca">Tocca a te</p>':''}<h2>${esc(z.q.t)}</h2>
   <p class="grande">${testoHtml(z)}</p>${r?`<div class="ruolo"><p>${r.gruppo?'Gruppo '+r.gruppo+'. ':''}${r.pre}</p>${r.segreto&&!segreto?'<button data-a="mostra">Mostra (copri lo schermo)</button>':`<strong>${esc(r.tit)}</strong>${r.nota?`<p>${esc(r.nota)}</p>`:''}`}${r.chi?`<p class="nota">Con te: ${r.chi.map(esc).join(', ')}</p>`:''}</div>`:''}
   ${z.riserva!=null?`<p class="nota">Se manca qualcuno, entra ${esc(st.n[z.riserva])}.</p>`:''}${astemio(z)}${scatta(z)}${esito(z)}${reg}</div></article>`}
  const u=f.ult;
  const L=usciti().filter(q=>delle(q.i).length).slice(-3).reverse();
  return`<div class="fascia"><h2>La prossima quest esce a sorpresa</h2><p>Lascia aperta questa pagina, se no non senti la sirena.</p></div>${foglia(`${u&&u.q.k!='regola'&&(!(u.i in S.log)||!mia(u.i))?`<aside class="reg"><h3>Com’è finita “${esc(u.q.t)}”?</h3>${mia(u.i)?'':scatta(u)}${esito(u)}</aside>`:''}${reg}${L.length?`<div class="tre">${L.map(q=>`<button class="slot" data-a="apri" data-i="${q.i}" aria-label="Apri ${esc(q.q.t)}">${bollo(q.i)}</button>`).join('')}</div>`:''}<p class="nota">${contaAlbum()}</p>${st.t?'<button data-a="salta">Fanne uscire una adesso</button>':''}`)}`;
 },
 album(){
  if(apri!=null&&prog[apri]){const z=prog[apri],L=delle(apri),o=L[quale]||L[0],nu=numero(st,z.ref),j=o?L.indexOf(o):0;
   return`<p><button class="link" data-a="apri">Torna all’album</button></p><div class="grandeB">${bollo(apri,o&&o.n,timbra?'timbra':'')}</div>
   ${L.length>1?`<div class="giri"><button class="due" data-a="quale" data-d="-1" aria-label="Foto precedente"><span>Indietro</span></button><span>${j+1} di ${L.length}</span><button class="due" data-a="quale" data-d="1" aria-label="Foto successiva"><span>Avanti</span></button></div>`:''}
   <h2>${esc(z.q.t)}</h2><p>${testoHtml(z)}</p>${o?`<p class="nota">Foto di ${esc(st.n[o.n]||'?')}, ore ${hhmm(o.t)}.</p><img class="orig" id="orig" alt="La foto originale">`:''}
   ${avvisoF?`<p class="errore" role="alert">${esc(avvisoF)}</p>`:''}
   <div class="pila">${mia(apri)?'':scatta(z)}${o?`<button class="${mia(apri)?'':'due'}" data-a="salvaF" data-n="${o.n}">Salva questa foto</button>`:''}${o&&(o.n==io||org())?`<button class="due" data-a="togliF" data-n="${o.n}">Togli dall’album</button>`:''}</div>`}
  const u=usciti(),n=u.filter(z=>delle(z.i).length).length;
  return`<p class="testata">Botti, album di Capodanno 26/27</p><h2>${n} ${n==1?'francobollo':'francobolli'} su ${prog.length}</h2>${avvisoF?`<p class="errore" role="alert">${esc(avvisoF)}</p>`:''}
  <div class="pagina">${prog.map(z=>{if(z.t>ora())return vuoto('?','');const L=delle(z.i);return`<button class="slot" data-a="apri" data-i="${z.i}" aria-label="${esc(z.q.t)}${L.length?'':', manca la foto'}">${L.length?bollo(z.i)+(L.length>1?`<span class="quante">${L.length}</span>`:''):`<p><b>${numero(st,z.ref)}</b>${esc(z.q.t)}</p>`}</button>`}).join('')}</div>
  ${n?`<div class="pila">${riquadroFinale(n)}${fotoMie()?`<button class="due" data-a="salvaMie">Salva le mie foto (${fotoMie()})</button>`:''}</div>`:'<p>Gli spazi si riempiono con le vostre foto. Tocca una quest uscita per aggiungerne una.</p>'}
  <p class="nota">${DENTRO?'In questa versione di prova vedi solo le tue foto.':'Si vedono le foto di tutti, in formato piccolo. Le copie grandi restano sul telefono di chi le ha scattate: salvatele prima di chiudere la serata.'}</p>`;
 },
 mis(){
  const p=S.pausa-ora();
  return`<h2>La tua missione segreta</h2><p>Non farti scoprire. Chi ti accusa e ha ragione ti fa bere 2 sorsi, chi sbaglia li beve lui.</p>
  ${p>0?`<div class="ruolo"><p>Prossima missione tra</p><strong id="tempo2">${mmss(p)}</strong></div>`:`<div class="ruolo grandeR">${segreto?`<strong class="mis">${esc(miaMissione())}</strong>`:'<button data-a="mostra">Mostra (copri lo schermo)</button>'}</div>
  <div class="coppia"><button data-a="mis" data-p="3">Riuscita <b class="piu">+3</b></button><button class="due" data-a="mis" data-p="0">Mi hanno beccato</button></div>${S.cambi?`<p><button class="link" data-a="cambia">Cambia missione (${S.cambi} ${S.cambi==1?'cambio rimasto':'cambi rimasti'})</button></p>`:'<p class="nota">Hai finito i cambi.</p>'}`}
  <p class="nota">Missioni riuscite: ${S.mis.filter(x=>x).length} su ${S.mis.length}.</p>`;
 },
 class(){
  const su=linee.some(l=>l.ok),r=st.n.map((n,i)=>i==io?{i,n,p:punti(),b:S.sobrio,u:S.u,q:1}:{i,n,...(pari[i]||{}),q:0,p:(pari[i]?pari[i].p:0)+corr(i),no:!pari[i]&&!(st.ag&&i in st.ag)}).filter(x=>!x.no&&!fuori(x.i)).sort((a,b)=>b.p-a.p||a.n.localeCompare(b.n)),max=Math.max(1,...r.map(x=>x.p));
  return`<h2>Classifica</h2>${DENTRO?`<p>Hai <b>${punti()} punti</b>. In questa versione di prova ognuno vede solo i propri: la classifica comune c’è solo aprendo l’app dal link sul web.</p>`:`<p>${su?r.length+(r.length==1?' giocatore dentro':' giocatori dentro')+' su '+(st.n.length-(st.via||[]).length)+'. Si aggiorna da sola.':'Classifica non collegata, riprovo da solo. I tuoi punti sono salvi sul telefono.'}</p>`}
  <ol class="cl">${r.map((x,j)=>`<li class="${x.q?'io':''}" data-c="${colore(x.i)}"><i style="width:${Math.max(0,x.p)/max*100}%"></i><span>${j+1}</span><b>${esc(x.n)}${x.b?' <small>non beve</small>':''}${x.u?`<small class="u">${esc(x.u)}</small>`:''}</b><strong>${x.p}</strong></li>`).join('')}</ol>`;
 },
 stanza(){
  const c=(id,l,s)=>`<label class="sw"><input type="checkbox" id="${id}" data-c="${id}" ${S[id]?'checked':''}><span><b>${l}</b>${s}</span></label>`;
  return`<h2>La tua stanza</h2>${org()?`<div class="pila"><button data-a="modifica" data-e="persone">Modifica persone, punti e quest</button></div><p class="nota">Vuoi un aiuto? Chi inserisce il codice <b>${codice()}</b> nella propria scheda Stanza può modificare anche lui.</p>`:`<label for="cod">Codice organizzatore</label><div class="agg"><input id="cod" inputmode="numeric" maxlength="4" autocomplete="off"><button data-a="orgcod">Sblocca</button></div><p class="nota" id="codn">Serve per modificare persone, punti e quest. Ce l’ha chi ha creato la stanza.</p>`}${c('sobrio','Stasera non bevo','Al posto dei sorsi hai una penitenza. Gli altri lo vedono in classifica.')}${c('suono','Sirena','Suona a ogni quest.')}${c('voce','Leggi le quest ad alta voce','Da accendere sul telefono attaccato alla cassa. I ruoli segreti non li legge.')}
  <div class="pila"><button class="due" data-a="sirena">Prova la sirena</button><button class="due" data-a="copia">Copia l’invito per un ritardatario</button><button class="due" data-a="chi">Cambia giocatore</button><button class="due" data-a="esci">Esci dalla stanza</button></div>
  ${riquadroInstalla()}<h3>Regole</h3><ul><li>Ogni foto nell’album vale 1 punto. Gli altri punti sono sulla parola.</li><li>Chi non vuole una sua foto nell’album la fa togliere.</li><li>Ogni quest si può saltare.</li><li>Un sorso è un sorso, non un bicchiere.</li><li>Chi beve non guida.</li><li>Con lo schermo bloccato la sirena non suona. Tenetene uno acceso, in carica, attaccato alla cassa.</li></ul>`;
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
   const v=i==io?punti():(pari[i]?pari[i].p:0)+corr(i);return`<li><span>${esc(st.n[i])}</span><button class="due" data-a="pt" data-i="${i}" data-d="-1" aria-label="Togli un punto a ${esc(st.n[i])}"></button><input id="pt${i}" data-pt="${i}" type="number" inputmode="numeric" value="${l||i==io?v:corr(i)}" aria-label="Punti di ${esc(st.n[i])}"><button class="due" data-a="pt" data-i="${i}" data-d="1" aria-label="Aggiungi un punto a ${esc(st.n[i])}"></button></li>`}).join('')}</ul>`},
 quest(){
  if(form){const f=form;return`<h3>${f.id?'Modifica la quest':'Nuova quest'}</h3>
   <label for="ft">Titolo</label><input id="ft" data-f="t" maxlength="60" value="${esc(f.t)}"><label for="fk">Tipo</label><select id="fk" data-f="k">${TIPI_VOSTRI.map(k=>`<option value="${k}"${k==f.k?' selected':''}>${NOMI_TIPI[k]}</option>`).join('')}</select>
   <label for="fx">Cosa bisogna fare</label><textarea id="fx" data-f="x" rows="5" maxlength="500">${esc(f.x)}</textarea><div class="ins"><span>Inserisci un giocatore estratto a sorte ({A}, {B}… diventano nomi veri):</span>${['A','B','C','D'].map((l,i)=>`<button class="due" data-a="ins" data-l="{${l}}">${i+1}°</button>`).join('')}</div>
   ${f.k=='impostore'?`<div class="campi"><div><label for="fw0">Parola di tutti</label><input id="fw0" data-f="w0" maxlength="40" value="${esc(f.w0||'')}"></div><div><label for="fw1">Parola dell’impostore</label><input id="fw1" data-f="w1" maxlength="40" value="${esc(f.w1||'')}"></div></div>`:''}
   <div class="campi due2"><div><label for="fd">Minuti</label><input id="fd" data-f="d" type="number" inputmode="numeric" min="1" max="30" value="${esc(f.d)}"></div><div><label for="fp">Punti</label><input id="fp" data-f="p" type="number" inputmode="numeric" min="0" max="20" value="${esc(f.p)}"></div></div>
   <p class="errore" id="ef" role="alert"></p><div class="pila"><button data-a="salvaQ">Salva la quest</button><button class="due" data-a="chiudiQ">Annulla</button></div>`}
  const viva=fase().fase=='quest',riga=ref=>{const q=quest(st,ref),off=(st.off||[]).includes(ref),v=typeof ref=='string';
   return`<details data-r="${ref}" class="${off?'off':''}"><summary><b><span>${numero(st,ref)}</span> ${esc(q.t)}</b><small>${off?'Tolta, non uscirà':(NOMI_TIPI[q.k]||TIPI[q.k])+', '+q.d+' min'+(q.p?', '+q.p+(q.p==1?' punto':' punti'):'')}</small></summary><p>${esc(q.x).replace(/\{([ABCD])\}/g,(_,l)=>`<i>${'ABCD'.indexOf(l)+1}° estratto</i>`)}</p>
   <div class="az">${iniziata()?`<button data-a="lancia" data-r="${ref}">Estraila adesso</button>`:''}${q.k=='animali'||q.k=='fotogara'?'':`<button class="due" data-a="modQ" data-r="${ref}">Modifica</button>`}<button class="due" data-a="${off?'rimettiQ':'togliQ'}" data-r="${ref}">${off?'Rimetti':v?'Elimina':'Togli'}</button></div></details>`};
  const c=(st.cq||[]).filter(q=>!q.via),t=QUEST.map((_,i)=>i);
  return`<div class="pila"><button data-a="nuovaQ">Scrivi una nuova quest</button>${viva?'<button class="due" data-a="saltaQ">Chiudi la quest in corso</button>':''}</div>
  ${c.length?`<h3>Le vostre</h3><div class="cat">${c.map(q=>riga(q.id)).join('')}</div>`:''}
  <h3>Già pronte (${t.length-(st.off||[]).length} su ${t.length} attive)</h3><label for="cerca">Cerca</label><input id="cerca" value="${esc(cerca)}" autocomplete="off"><div class="cat" id="cat">${t.map(riga).join('')}</div>
  <p class="nota">In una serata escono una decina di quest. Quelle scritte da voi hanno la precedenza e si alternano alle altre.</p>`}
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
let posto='';
let dove=null,altoAlbum=0,foglioOra='',passo=0,scambio=false;
function disegna(forza){
  let k=vista,f=null;const m=$('main'),alto=m.scrollTop;
  if(vista=='gioco'){f=fase();k=tab=='edit'?'edit'+sez+(form?'f':''):tab=='album'?(apri!=null?'album'+apri+'n'+quale+'f'+delle(apri).map(d=>d.n+'-'+d.t):'albumf'+fv+'u'+usciti().length):tab+(tab=='quest'?'v'+fv:'')+f.fase+(f.z?f.z.i:'')+(f.reg?'r'+f.reg.i:'')+(f.ult?'u'+f.ult.i:'')+(tab=='mis'?S.pausa>ora():'')}
  if(!forza&&k==chiave){batti(f);return}
  const g0=vista=='gioco',qui=!g0?vista:[tab,tab=='edit'?sez+!!form:tab=='album'?apri:tab=='quest'?f.fase+(f.z?f.z.i:''):''].join(),cambia=qui!=posto;posto=qui;chiave=k;
  const era=dove;dove={l:LIV[g0?tab:vista],g:g0,s:!g0?vista:tab!='quest'?tab:f.fase,apri:g0&&tab=='album'?apri:null,segreto};
  document.body.dataset.s=dove.s;
  document.body.dataset.c=vista=='casa'?'rosso':f&&tab=='quest'&&f.fase=='quest'?colore(numero(st,f.z.ref)):f?colore(io):'';
  const h0=g0?T[tab](f):V[vista](),h=(g0?tab!='quest':vista!='casa')?foglia(h0,g0&&tab=='album'?'album':''):h0,uguale=!cambia&&h==foglioOra&&g0&&/^(quest|album|mis|class)$/.test(tab);foglioOra=h;
  if(!uguale){
    // che movimento serve
    const moto=MOTO()&&era&&m.firstChild,tipo=!moto?'':!cambia?(tab=='class'&&g0?'righe':corre()?'':'sfuma'):g0&&era.g&&era.s!='album'&&dove.s=='quest'&&era.l==10?'arriva':
      dove.apri!=null&&era.g&&!timbra&&m.querySelector(`.bollo[data-b="${dove.apri}"]`)?'apre':era.apri!=null&&dove.s=='album'&&dove.apri==null?'chiude':era.l!=dove.l?'scorre':'sale';
    const nomi=tipo=='righe'&&righe(),img=tipo=='apre'?m.querySelector(`.bollo[data-b="${dove.apri}"]`):tipo=='chiude'?m.querySelector('.grandeB .bollo'):null,da=img&&posto2(img),x0=corre()?spostato(m):0;
    if(tipo&&tipo!='righe'&&corsa){corsa.cancel();corsa=null}
    const g=tipo&&tipo!='righe'?fantasma(era.s):null;
    document.body.classList.toggle('gioco',g0);
    m.innerHTML=h;
    if(cambia){if(era&&era.s=='album'&&era.apri==null&&dove.apri!=null)altoAlbum=alto;else if(!(era&&era.apri!=null&&dove.s=='album'))altoAlbum=0}
    if(g0){$('#nome').textContent=st.n[io];
      document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.t==(tab=='edit'?'stanza':tab)?'page':'false'))}
    if(tab=='edit'&&sez=='quest')filtra();
    if(vista=='crea')conta();
    vesti();scambio=cambia;barra(f);scambio=false;
    m.scrollTop=!cambia?alto:dove.s=='album'&&dove.apri==null?altoAlbum:0;
    if(tipo=='scorre'){scorri(g,dove.l>era.l?1:-1,x0);const t=m.querySelector('.timbra');if(t)t.style.animationDelay='.34s'}
    else if(g){svanisci(g,tipo=='sfuma'?220:tipo=='arriva'?260:170);if(tipo=='apre'||tipo=='chiude')emerge()}
    if(tipo=='righe')riordina(nomi);
    if(tipo=='sale'){sale();entra(m.querySelector('.anno'),{scale:.5,opacity:0},760,MOLLA)}
    if(tipo=='arriva')arriva();
    if(img&&img.src){const v=m.querySelector(dove.apri!=null?'.grandeB .bollo':`.bollo[data-b="${era.apri}"]`);if(v)vola(img,da,v)}
    if(tipo=='sfuma'&&passo)for(const e of m.querySelectorAll('.grandeB .bollo,.orig'))entra(e,{translate:passo*46+'px 0',opacity:0},400);
    if(tipo=='sfuma'&&segreto&&!era.segreto)entra(m.querySelector('.ruolo strong'),{translate:'0 80px',rotate:'4deg',opacity:0},560,MOLLA);
    if(moto&&g0&&!era.g){entra($('nav'),{translate:'0 100%'},520,SCORRE);entra($('header'),{translate:'0 -100%'},520,SCORRE)}
  }
  passo=0;if(g0)segnaPunti();
  dipingi();{const o=$('#orig');if(o){const d=delle(apri),q=d[quale]||d[0];if(q&&o.dataset.k!=q.n+'-'+q.t){o.dataset.k=q.n+'-'+q.t;const u=URL.createObjectURL(q.g||q.b);o.onload=()=>URL.revokeObjectURL(u);o.src=u}}}
  if(g0)prepara();
  batti(f);
}
let vistaQ=-1;
function barra(f){ // sotto il nome, quando c'è una quest e sei in un'altra scheda
  const b=$('#barra'),t=ora(),q=f&&f.fase=='quest';if(q&&tab=='quest')vistaQ=f.z.i;
  const su=vista=='gioco'&&tab!='quest'&&f&&(q||f.fase=='conto'||f.fase=='auguri');mostraBarra(!!su,scambio);$('nav button').classList.toggle('accesa',!!su&&q&&vistaQ!=f.z.i);if(!su)return;
  const nuova=q&&vistaQ!=f.z.i;b.classList.toggle('nuova',!q||nuova);
  const a=q?(nuova?'Nuova quest: ':'Quest in corso: ')+f.z.q.t:f.fase=='conto'?'Manca poco a mezzanotte':'È il 2027!',c=q?mmss(f.z.end-t):f.fase=='conto'?String(Math.ceil((f.fino-t)/1000)):'Apri';
  if($('#barraT').textContent!=a)$('#barraT').textContent=a;$('#barraO').textContent=c;
}
function batti(f){
  barra(f);
  if(!f)return;
  const t=ora(),e=$('#tempo'),e2=$('#tempo2');
  if(f.fase=='quest'){
    if(suonata!=f.z.i){suonata=f.z.i;if(tab=='quest'){segreto=false;avvisoF=''}if(t-f.z.t<20000){sirena();leggi(f.z)}barra(f);if(tab=='quest')disegna(true);return}
    if(tab=='quest'){if(e)e.textContent=mmss(f.z.end-t);const a=$('#avanzo');if(a)a.style.width=Math.max(0,(f.z.end-t)/(f.z.end-f.z.t)*100)+'%'}
  }else if(e&&f.fino){const d=f.fino-t,c=e.textContent;e.textContent=f.fase=='conto'?Math.ceil(d/1000):d>864e5?'Mancano '+Math.ceil(d/864e5)+' giorni.':d>36e5?`Mancano ${Math.floor(d/36e5)} ore e ${Math.floor(d%36e5/6e4)} minuti.`:`Mancano ${mmss(d)}.`;if(f.fase=='conto'&&c&&c!=e.textContent&&MOTO())e.animate([{scale:1.1,opacity:.55},{scale:1,opacity:1}],{duration:420,easing:POSA});
    if(f.fase=='conto'){const s=Math.ceil(d/1000);if(s<=10&&s!=batti.s){batti.s=s;sirena(true)}}}
  if(e2)e2.textContent=mmss(S.pausa-t);
}

/* --- stanza e classifica live --- */
const scrive=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement&&document.activeElement.tagName)&&document.activeElement.type!='checkbox';
let tmC;
function mandaStanza(){if(st&&st.v&&!st.t)linee.forEach(l=>l.pubblica('stanza',st,604800))}
function riceviStanza(d){ // arriva una modifica da chi organizza
  const o=normalizza(d);if(!o||o.id!=st.id||o.x!=st.x)return;
  if((o.v||0)<(st.v||0)){clearTimeout(tmC);tmC=setTimeout(mandaStanza,Math.random()*2500);return} // versione vecchia: rimanda la mia
  if((o.v||0)==(st.v||0))return;
  clearTimeout(tmC);st=o;prog=programma(st);mem.set('stanza',codifica(st));
  if(io>=0&&fuori(io)){io=-1;S=null;vista='chi';avviso='Il tuo nome è stato tolto dalla stanza. Se è un errore, chiedi a chi organizza.';disegna(true)}
  else if(vista=='gioco'&&tab=='edit'&&scrive())return;else if(vista=='gioco'||vista=='chi')disegna(true);
}
let tmF,tmRF;
function ripassaFoto(){linee.forEach(l=>{if(l.ok)Object.keys(foto).forEach(i=>{if(foto[i][io]&&!l.visti.has('foto-'+i+'-'+io))mandaFoto(+i,io)})})} // rimanda le mie foto che il server ha perso
function rivediFoto(){clearTimeout(tmRF);tmRF=setTimeout(()=>{if(vista=='gioco'&&(tab=='album'||tab=='quest'||tab=='class')&&!scrive()){segnaPunti();prepara();disegna(tab=='class')}},250)}
function apriStanza(o){
  const salvata=decodifica(mem.get('stanza'));if(salvata&&salvata.id==o.id&&(salvata.v||0)>(o.v||0))o=salvata;
  tab='quest';apri=null;avvisoF='';finale=null;if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});sez='persone';form=null;detto='';st=o;prog=programma(st);caricaFoto();suonata=-1;scarto=0;pari={};linee.forEach(l=>l.chiudi());linee=[];if(!st.t)mem.set('stanza',codifica(st));
  if(!DENTRO&&!st.t)linee=BROKER.map(u=>new Linea(u,'botti2027/'+st.id,st.x,ricevi,()=>{pubblica();rivedi();clearTimeout(tmF);tmF=setTimeout(ripassaFoto,6000);clearTimeout(tmC);tmC=setTimeout(mandaStanza,3000+Math.random()*2000)}));
}
function ricevi(k,d,corpo){
  if(!st)return;if(k.startsWith('foto-'))return riceviFoto(k,d,corpo);if(k=='stanza')return riceviStanza(d);
  const i=+k;if(!(i>=0&&i<st.n.length)||!d||!Number.isFinite(d.p)||!Number.isFinite(d.t))return;
  if(pari[i]&&pari[i].t>=d.t)return;
  pari[i]={p:Math.round(d.p)+num(d.f,0,400,0),q:Math.round(d.p),b:!!d.b,u:String(d.u||'').slice(0,60),t:d.t};
  if(i==io&&S&&d.t>S.ts&&!Object.keys(S.log).length&&!S.mis.length){S.base=pari[i].q;S.ts=d.t;salva('',true)} // telefono cambiato: recupera i punti
  rivedi();
}
let tmR;function rivedi(){clearTimeout(tmR);tmR=setTimeout(()=>{if(vista=='chi'||(vista=='gioco'&&(tab=='class'||chiave=='questfine'||(tab=='edit'&&sez=='punti'&&!scrive()))))disegna(true)},300)}
function pubblica(){if(io<0||!S||!S.ts)return;linee.forEach(l=>l.pubblica(io,{p:propri(),f:fotoMie(),b:S.sobrio?1:0,u:S.u,t:S.ts}))}
function gioca(i){if(fuori(i)||i>=st.n.length){io=-1;S=null;vista='chi';return disegna(true)}avviso='';const v=mem.get('io.'+st.id);io=i;S=v&&v.io==i?Object.assign(nuovo(),v.S):nuovo();
  if(!S.ts&&pari[i]){S.base=pari[i].q;S.ts=pari[i].t;salva('',true)}else salva();vista='gioco';tab='quest';disegna(true)}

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
  if(avviso){$('.errore').textContent=avviso;$('.errore').scrollIntoView({block:'center',behavior:MOTO()?'smooth':'auto'});return}
  apriStanza({id:nuovoId(),x:nuovaChiave(),n,s,e,r:$('#ritmo').value,t:0});mem.set('org.'+st.id,1);vista='manda';disegna(true)},
 entra(){const o=decodifica($('#codice').value);if(!o){$('.errore').textContent='Invito non valido: copialo di nuovo per intero.';return}apriStanza(o);vista='chi';disegna(true)},
 rientra(){const o=decodifica(mem.get('stanza'));if(!o){mem.del('stanza');return disegna(true)}apriStanza(o);const v=mem.get('io.'+st.id);if(v&&v.io>=0)gioca(v.io);else{vista='chi';disegna(true)}},
 prova(){const s=Date.now();apriStanza({id:nuovoId(),x:nuovaChiave(),n:['Tu','Giulia','Ale','Sara','Pippo','Marta','Tommi','Bea'],s,e:s+40*MIN,r:'album',t:1});mem.set('org.'+st.id,1);gioca(0)},
 chi(){vista='chi';disegna(true)},
 sono(d){gioca(+d.i)},
 esci(){avviso='';clearTimeout(tmC);linee.forEach(l=>l.chiudi());linee=[];st=null;io=-1;S=null;mem.del('stanza');if(location.hash)history.replaceState(null,'',location.pathname+location.search);vista='casa';disegna(true)},
 tab(d){tab=d.t;segreto=false;apri=null;avvisoF='';disegna(true)},
 scatta(d){scattoI=+d.i;$('#scatto').value='';$('#scatto').click()},
 apri(d){apri=d.i==null?null:+d.i;quale=0;avvisoF='';tab='album';disegna(true)},
 quale(d){const n=delle(apri).length;quale=(quale+ +d.d+n)%n;passo=+d.d;disegna(true)},
 async togliF(d){const n=+d.n,i=apri;await tieni(i,n,{t:Date.now(),x:1});mandaFoto(i,n);quale=0;if(n==io)salva('');disegna(true)},
 async salvaF(d){const o=foto[apri][d.n];if(!await consegna([o.g||o.b],'botti-'+numero(st,prog[apri].ref))){avvisoF='Qui il salvataggio è bloccato: tieni premuto sulla foto a colori per salvarla.';disegna(true)}},
 async salvaMie(d,b){const L=Object.keys(foto).filter(mia).map(i=>foto[i][io].g||foto[i][io].b);if(!await consegna(L,'botti')){avvisoF='Qui il salvataggio è bloccato: apri le foto una per una e tienile premute.';disegna(true)}},
 finale(){generaFinale()},
 async scaricaPdf(){if(!await consegna([finale.pdf],'Botti-Capodanno-2027')){avvisoF='Qui il download non è disponibile: apri l’app dal link sul web.';disegna(true)}},
 async scaricaPng(){if(!await consegna([finale.png],'Botti-Capodanno-2027')){avvisoF='Qui il download non è disponibile: tieni premuto sull’immagine per salvarla.';disegna(true)}},
 async installa(){const e=invitoInstalla;invitoInstalla=null;if(e){await e.prompt();disegna(true)}},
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
 nuovaQ(){form={t:'',k:'foto',x:'',d:30,p:3};detto='';disegna(true)},
 chiudiQ(){form=null;disegna(true)},
 modQ(d){const ref=/^c/.test(d.r)?d.r:+d.r,q=quest(st,ref);form={id:ref,t:q.t,k:q.k,x:q.x,d:q.d,p:q.p,w0:q.w&&q.w[0],w1:q.w&&q.w[1]};detto='';disegna(true)},
 ins(d){const a=$('#fx'),p=a.selectionStart;a.setRangeText(d.l,p,a.selectionEnd,'end');form.x=a.value;a.focus()},
 salvaQ(){const f=form,n=quanti(f.x),mai=['{A}','{B}','{C}','{D}'].slice(0,n).find(s=>!f.x.includes(s));
  const e=!f.t.trim()?'Manca il titolo.':!f.x.trim()?'Scrivi cosa bisogna fare.':f.k=='scelti'&&!n?'Per questo tipo inserisci almeno un giocatore estratto nel testo.':mai?`Hai saltato il ${'ABCD'.indexOf(mai[1])+1}° giocatore: usali in ordine.`:f.k=='impostore'&&!(f.w0&&f.w1)?'Servono tutte e due le parole.':'';if(e){$('#ef').textContent=e;return}
  const id='c'+Date.now().toString(36),q=pulisciQuest({id,k:f.k,t:f.t.trim(),x:f.x.trim(),d:f.d||30,p:f.p===''?0:f.p,w:[f.w0,f.w1]});
  applica(x=>{if(typeof f.id=='number')x.off.push(f.id);else if(f.id)x.cq.find(c=>c.id==f.id).via=1;x.cq.push(q)},'rifai',f.id!=null?`Modificata: ${q.t}`:`Aggiunta: ${q.t}`);form=null;disegna(true)},
 togliQ(d){const v=/^c/.test(d.r),t=quest(st,v?d.r:+d.r).t;applica(x=>{if(v)x.cq.find(c=>c.id==d.r).via=1;else x.off.push(+d.r)},'rifai',`Tolta: ${t}`);disegna(true)},
 rimettiQ(d){applica(x=>x.off=x.off.filter(i=>i!=+d.r),'rifai',`Rimessa: ${quest(st,+d.r).t}`);disegna(true)},
 lancia(d){const ref=/^c/.test(d.r)?d.r:+d.r,q=quest(st,ref),n=attivi(st.n.length,st.via).length;if((q.n||0)>n||(MINIMO[q.k]||0)>n){detto='Siete troppo pochi per questa quest';return disegna(true)}
  applica(()=>{},{lancia:ref},`Estratta: ${q.t}`);clearTimeout(tmC);mandaStanza();tab='quest';disegna(true)},
 saltaQ(){applica(()=>{},'salta','Quest chiusa');disegna(true)},
 sirena(){S.suono?sirena():0},
 copia(d,b){copia(b)}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;sblocca();A[b.dataset.a](b.dataset,b)});
document.addEventListener('change',async e=>{if(e.target.id!='scatto')return;const f=e.target.files[0],i=scattoI;if(!f||i==null||!S)return;
  avvisoF='';document.querySelectorAll(`[data-a=scatta][data-i="${i}"]`).forEach(b=>{b.disabled=true;b.textContent='La sto stampando'});
  try{const r=await attacca(f,i);salva(`Foto per “${prog[i].q.t}”`);avvisoF=r.salvata?'':'Memoria piena: salva subito la foto, altrimenti si perde chiudendo la pagina.';apri=i;quale=0;tab='album';timbra=true;disegna(true);$('main').scrollTop=0;timbra=false}
  catch(x){avvisoF=/^video/.test(f.type)?'Non riesco a leggere questo video. Prova con una foto della scena.':'Non riesco a leggere questa foto. Prova a farne un’altra.';disegna(true)}});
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
