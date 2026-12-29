/* ===== MOVIMENTI =====
   Quando la schermata cambia, quella vecchia non sparisce: passa in un livello sopra (fantasma) ed esce mentre la nuova entra.
   Si muovono solo posizione, scala e trasparenza, così anche i telefoni lenti tengono il passo. */
const calmo=matchMedia('(prefers-reduced-motion:reduce)'),MOTO=()=>!calmo.matches&&!document.hidden&&!!document.body.animate;
const SCORRE='cubic-bezier(.38,.14,.08,1)',POSA='cubic-bezier(.22,1,.36,1)',MOLLA='cubic-bezier(.34,1.38,.5,1)';
let corsa=null; // lo scorrimento in corso, se c'è
const corre=()=>!!corsa&&corsa.playState=='running',quiete=()=>corre()?corsa.finished.catch(()=>{}):null;
const spostato=e=>{const t=getComputedStyle(e).transform;return t=='none'?0:new DOMMatrix(t).m41};
const LIV={casa:0,crea:1,invito:1,manda:2,chi:3,quest:10,album:11,mis:12,class:13,stanza:14,edit:15};

function fantasma(s){ // sposta (non copia) il contenuto di main in un livello fisso, fermo dov'era
  const m=$('main'),g=document.createElement('div'),d=document.createElement('div');
  g.className='fantasma';g.inert=true;g.setAttribute('aria-hidden','true');g.dataset.s=s;g.style.cssText=`top:${m.offsetTop}px;height:${m.offsetHeight}px`;
  d.style.top=-m.scrollTop+'px';d.append(...m.childNodes);g.append(d);
  d.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));d.querySelectorAll('.onda').forEach(e=>e.remove());d.querySelectorAll('.timbra').forEach(e=>e.classList.remove('timbra'));
  document.body.append(g);return g;
}
function svanisci(g,ms=240){ // se intanto si scorre la pagina, il livello vecchio la segue
  const m=$('main'),d=g.firstChild,y=m.scrollTop,segui=()=>d.style.translate=`0 ${y-m.scrollTop}px`;m.addEventListener('scroll',segui,{passive:true});
  g.animate([{opacity:1},{opacity:0}],{duration:ms,easing:'ease-out',fill:'forwards'}).onfinish=()=>{m.removeEventListener('scroll',segui);g.remove()};
}
function scorri(g,verso,x0){
  const m=$('main'),largo=innerWidth>720,w=largo?320:innerWidth,o={duration:560,easing:SCORRE};
  g.animate([{transform:`translateX(${x0}px)`,opacity:1},{transform:`translateX(${-verso*w}px)`,opacity:largo?0:1}],{...o,fill:'forwards'}).onfinish=()=>g.remove();
  corsa=m.animate([{transform:`translateX(${x0+verso*w}px)`,opacity:largo?0:1},{transform:'translateX(0)',opacity:1}],o);
}
/* il francobollo toccato vola fino al suo posto nella pagina nuova */
const posto2=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:e.offsetWidth,h:e.offsetHeight}};
function vola(img,da,verso){
  const a=posto2(verso),m=$('main').getBoundingClientRect();if(!a.w||a.y<m.top-a.h/2||a.y>m.bottom+a.h/2)return;
  const r=getComputedStyle(verso).getPropertyValue('--r')||'0deg';img.className='volo';img.removeAttribute('data-b');
  img.style.cssText=`left:${a.x-a.w/2}px;top:${a.y-a.h/2}px;width:${a.w}px;height:${a.h}px`;document.body.append(img);verso.style.visibility='hidden';
  img.animate([{transform:`translate(${da.x-a.x}px,${da.y-a.y}px) scale(${da.w/a.w}) rotate(${r})`},{transform:`translate(0,0) scale(1) rotate(${r})`}],{duration:540,easing:SCORRE,fill:'forwards'}).onfinish=()=>{verso.style.visibility='';img.animate([{opacity:1},{opacity:0}],{duration:90,fill:'forwards'}).onfinish=()=>img.remove()};
}
const entra=(e,k,ms,easing=POSA,delay=0)=>{if(e)e.animate([k,{}],{duration:ms,easing,delay,fill:'backwards'})};
/* il testo nuovo compare quando il vecchio è già quasi via: mai due scritte una sull'altra */
function emerge(){for(const e of document.querySelectorAll('main .carta>*'))entra(e,{opacity:0},320,'ease-out',110)}
function sale(){emerge();const m=$('main');entra(m.querySelector('.fascia'),{translate:'0 10px',opacity:0},380);entra(m.querySelector('.carta'),{translate:'0 22px'},460)}
function arriva(){ // quest nuova: cade il francobollo, dondola il cartellino, sale il foglio
  const m=$('main');entra(m.querySelector('.testa .bollo'),{translate:'0 -90px',scale:1.25,opacity:0},620,MOLLA);entra(m.querySelector('article>.carta'),{translate:'0 70px',opacity:0},560,POSA,60);
  const c=m.querySelector('.cartellino');if(c)c.animate([{rotate:'-16deg',opacity:0},{rotate:'9deg',opacity:1,offset:.3},{rotate:'-5deg',offset:.55},{rotate:'2deg',offset:.78},{rotate:'0deg'}],{duration:1150,easing:'ease-in-out',delay:120,fill:'backwards'});
}
/* classifica: le righe scivolano al posto nuovo e le barre si allungano */
const righe=()=>new Map([...document.querySelectorAll('main .cl li')].map(l=>[l.querySelector('b').firstChild.textContent,{l,y:l.offsetTop,p:l.querySelector('strong').textContent,i:l.querySelector('i').offsetWidth}]));
function riordina(prima){for(const[n,d]of righe()){const v=prima.get(n);if(!v){entra(d.l,{opacity:0,translate:'0 14px'},420);continue}
  if(v.y!=d.y)d.l.animate([{translate:`0 ${v.y-d.y}px`},{translate:'0 0'}],{duration:620,easing:SCORRE});
  if(v.i!=d.i)d.l.querySelector('i').animate([{width:v.i+'px'},{width:d.i+'px'}],{duration:620,easing:SCORRE});
  if(v.p!=d.p)scatto(d.l.querySelector('strong'))}}
const scatto=e=>e&&MOTO()&&e.animate([{scale:1},{scale:1.2,offset:.35},{scale:1}],{duration:460,easing:'ease-in-out'});
function segnaPunti(){const e=$('#punti'),t=punti()+(punti()==1?' punto':' punti'),c=e.textContent;if(c==t)return;e.textContent=t;if(c)scatto(e)}
/* avviso in alto: si apre spingendo giù la pagina e si richiude, senza salti */
function mostraBarra(su,scambio){
  const b=$('#barra');if(b.hidden==!su)return;const moto=MOTO()&&vista=='gioco';
  if(su){b.hidden=false;if(moto)b.animate([scambio?{opacity:0,translate:'0 -16px'}:{opacity:0,translate:'0 -16px',marginBottom:-b.offsetHeight-2+'px'},{}],{duration:460,easing:SCORRE});return}
  if(moto){const r=b.getBoundingClientRect(),c=b.cloneNode(true);c.removeAttribute('id');c.removeAttribute('data-a');c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));c.inert=true;c.className=b.className+' barraVia';c.style.cssText=`position:fixed;margin:0;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;document.body.append(c);
    c.animate([{opacity:1},{opacity:0,translate:'0 -16px'}],{duration:260,easing:'ease-in',fill:'forwards'}).onfinish=()=>c.remove();
    b.hidden=true;if(!scambio&&!corre())$('main').animate([{translate:`0 ${r.height+13}px`},{translate:'0 0'}],{duration:460,easing:SCORRE})}
  else b.hidden=true;
}
