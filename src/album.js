/* ===== ALBUM: francobolli, timbri, foto ===== */
const DENTRO=window.top!==window.self;            // aperta dentro Claude: niente link né classifica comune
const BOLLI={rosso:'#dc2a33',verde:'#5cae72',oro:'#f5b82e',ghiaccio:'#cfe5dc',vino:'#cda466'},COLORI=Object.keys(BOLLI),colore=i=>COLORI[i%5];
const NERO='#0e1a14',TIMBRI=['#2f45b5','#c1121f','#6a2fa0','#1f7a4a'],MESI=['GEN','FEB','MAR','APR','MAG','GIU','LUG','AGO','SET','OTT','NOV','DIC'];
const tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const CARATTERI=['Anton','Larga','Testata','Tonda','Slab','Incisa','Roboto'],caratteri=()=>Promise.all(CARATTERI.map(f=>document.fonts.load(`40px ${f}`,'BOTTI 27'))).catch(()=>{});
const mischia=(a,b,t)=>'#'+rgb(a).map((v,i)=>Math.round(v+(rgb(b)[i]-v)*t).toString(16).padStart(2,'0')).join('');

/* Foto in due colori: ombre nere, luci del colore del francobollo */
function bicromia(img,w,h,col){
  const c=tela(w,h),x=c.getContext('2d',{willReadFrequently:true}),k=Math.max(w/img.width,h/img.height),iw=img.width*k,ih=img.height*k;
  x.drawImage(img,(w-iw)/2,(h-ih)*.38,iw,ih);
  const d=x.getImageData(0,0,w,h),p=d.data,H=new Uint32Array(256),n=w*h,g=new Uint8Array(n);
  for(let i=0;i<n;i++){const l=(p[i*4]*77+p[i*4+1]*150+p[i*4+2]*29)>>8;g[i]=l;H[l]++}
  let a=0,b=255,s=0;while(a<120&&(s+=H[a])<n*.03)a++;s=0;while(b>a+60&&(s+=H[b])<n*.05)b--;
  const A=rgb(NERO),B=rgb(col),T=[...Array(256)].map((_,l)=>{let t=Math.min(1,Math.max(0,(l-a)/(b-a)));t=Math.pow(t*t*(3-2*t),.85);return A.map((v,j)=>v+(B[j]-v)*t)});
  for(let i=0;i<n;i++){const t=T[g[i]];p[i*4]=t[0];p[i*4+1]=t[1];p[i*4+2]=t[2]}
  x.putImageData(d,0,0);return c;
}
const ABETE=['...#...','..###..','.#####.','..###..','.#####.','#######','...#...'];
/* Sei modi di comporre il titolo, come francobolli stampati da tipografie diverse */
const STILI=[{car:'Anton',lh:1.06,modo:'fascia'},{car:'Larga',lh:1.02,modo:'arco'},{car:'Testata',lh:.98,modo:'obliquo'},{car:'Tonda',lh:1.04,modo:'onda'},{car:'Slab',lh:1.04,modo:'targa'},{car:'Incisa',lh:1.02,modo:'inciso'}];
function righeTitolo(x,t,w,max,car,lh){ // spezza il titolo in 1-3 righe che riempiono la larghezza
  const p=t.toUpperCase().split(' ');let best=null;x.font=`100px ${car}`;
  const prova=r=>{const l=r.map(q=>q.join(' ')),m=Math.max(...l.map(q=>x.measureText(q).width)),f=Math.min(100*w/m,max/(l.length*lh));if(!best||f>best.f)best={l,f}};
  prova([p]);for(let i=1;i<p.length;i++){prova([p.slice(0,i),p.slice(i)]);for(let j=i+1;j<p.length;j++)prova([p.slice(0,i),p.slice(i,j),p.slice(j)])}
  return best;
}
/* Scrive le righe lettera per lettera: forma(posizione da -1 a 1) sposta e ruota ogni lettera */
function scrivi(x,T,cx,y,car,lh,col,alone,forma){
  x.textAlign='left';x.textBaseline='alphabetic';x.lineJoin='round';
  for(const passo of alone?[0,1]:[1])T.l.forEach((r,k)=>{x.font=`${T.f}px ${car}`;const W=x.measureText(r).width,by=y+T.f*(.86+k*lh);
    [...r].forEach((c,i)=>{const a=cx-W/2+x.measureText(r.slice(0,i)).width,m=x.measureText(c).width,[dy,g]=forma?forma((a+m/2-cx)/(W/2||1),i):[0,0];x.save();x.translate(a+m/2,by+dy);x.rotate(g);
      if(passo)x.fillStyle=col,x.fillText(c,-m/2,0);else x.strokeStyle=alone,x.lineWidth=T.f*.2,x.strokeText(c,-m/2,0);x.restore()})});
}
let _grana;const grana=()=>_grana||(_grana=(()=>{const c=tela(160,160),x=c.getContext('2d'),d=x.createImageData(160,160),r=rng('grana');for(let i=0;i<d.data.length;i+=4){const v=r();d.data[i]=d.data[i+1]=d.data[i+2]=v<.5?0:255;d.data[i+3]=Math.abs(v-.5)*46}x.putImageData(d,0,0);return c})());
/* Francobollo intero su tela trasparente di 400x520, con il margine per il timbro */
function francobollo({nu,t,col,img,quando,seme,scala=1}){
  const c=tela(400*scala,520*scala),X=c.getContext('2d');X.scale(scala,scala);
  const w=300,h=400,s=tela(w*scala,h*scala),x=s.getContext('2d');x.scale(scala,scala);
  x.fillStyle='#fbf8ee';x.fillRect(0,0,w,h);
  x.globalCompositeOperation='destination-out';const buco=(a,b)=>{x.beginPath();x.arc(a,b,5.4,0,7);x.fill()};
  for(let i=0;i<=20;i++){buco(i*15,0);buco(i*15,h)}for(let i=0;i<=26;i++){buco(0,i*h/26);buco(w,i*h/26)}
  x.globalCompositeOperation='source-over';
  const ink={n:NERO,c:col,m:mischia(col,NERO,.4)},[bg,ogg]=SCENE[nu]||['raggi','petardo'],st_=STILI[(nu*7+3)%6],{car,lh,modo}=st_,alto=modo=='arco'||modo=='onda',quadro=modo=='targa'||modo=='inciso';
  const m=16,iw=w-m*2,ih=h-m*2;x.save();x.beginPath();x.rect(m,m,iw,ih);x.clip();x.translate(m,m);
  const b=quadro?13:0,T=righeTitolo(x,t,iw-(quadro?54:modo=='obliquo'?40:30),quadro?74:modo=='obliquo'?92:98,car,lh),ah=T.l.length*T.f*lh,zona=ah+(quadro?22:26);
  const y0=alto?zona+14:b,y1=alto?ih:ih-zona-b,lato=Math.min(iw-(quadro?58:34),y1-y0-(quadro?26:alto?30:36)),oy=alto?ih-lato/2-14:y0+(y1-y0)/2+(quadro?2:9);
  if(img)x.drawImage(bicromia(img,Math.round(iw*scala),Math.round(ih*scala),col),0,0,iw,ih);
  else{sfondo(x,iw,ih,bg,{...ink,m:mischia(col,NERO,bg=='notte'?.55:.17)},oy);x.save();x.translate(iw/2-lato/2,oy-lato/2);x.scale(lato/100,lato/100);OGGETTI[ogg](matita(x,ink));x.restore()}
  if(modo=='fascia'){const u=iw/38;x.fillStyle=NERO;x.fillRect(0,y1,iw,zona+1);for(let i=0;i<38;i++){const k=[0,1,2,1][i%4];if(k)x.fillRect(i*u,y1-k*u,u+.5,k*u+.5)}scrivi(x,T,iw/2,y1+13,car,lh,col)}
  if(modo=='obliquo'){x.save();x.translate(iw/2,y1+zona/2);x.rotate(-.075);x.fillStyle=NERO;x.fillRect(-iw,-zona/2-3,iw*2,zona+60);x.fillStyle=ink.m;x.fillRect(-iw,-zona/2-9,iw*2,4);scrivi(x,T,0,-ah/2+1,car,lh,col);x.restore()}
  if(alto){if(img){const g=x.createLinearGradient(0,0,0,zona+44);g.addColorStop(0,NERO);g.addColorStop(.62,NERO+'d8');g.addColorStop(1,NERO+'00');x.fillStyle=g;x.fillRect(0,0,iw,zona+44)}
    const f=modo=='arco'?p=>[p*p*T.f*.24-3,p*.13]:(p,i)=>[Math.sin(p*4.4)*T.f*.11,Math.cos(p*4.4)*.1+(i%2?.05:-.05)];scrivi(x,T,iw/2,14,car,lh,img?col:NERO,img?null:col,f)}
  if(quadro){const L=(o,q,k)=>{x.strokeStyle=k;x.lineWidth=q;x.strokeRect(o,o,iw-2*o,ih-2*o)};L(4,9,NERO);L(11,1.6,col);L(14,1.6,NERO);
    if(modo=='targa'){for(let i=0;i<22;i++)for(const q of[4.5,ih-4.5]){x.fillStyle=col;x.beginPath();x.arc(8+i*(iw-16)/21,q,1.9,0,7);x.fill()}for(let i=1;i<30;i++)for(const q of[4.5,iw-4.5]){x.fillStyle=col;x.beginPath();x.arc(q,4.5+i*(ih-9)/30,1.9,0,7);x.fill()}}
    x.fillStyle=col;x.beginPath();x.roundRect(20,y1-2,iw-40,zona-4,modo=='targa'?0:[zona/2,zona/2,2,2]);x.fill();x.strokeStyle=NERO;x.lineWidth=2.2;x.stroke();x.lineWidth=.9;x.beginPath();x.roundRect(23.5,y1+1.5,iw-47,zona-11,modo=='targa'?0:[zona/2-3,zona/2-3,1,1]);x.stroke();scrivi(x,T,iw/2,y1+(zona-4-ah)/2-1,car,lh,NERO)}
  // numero e nome della serie, negli angoli liberi
  const et=(q,a,y,car,k)=>{x.font=`${k}px ${car}`;const l=x.measureText(q).width+14;x.fillStyle=NERO;x.fillRect(a?iw-l:0,y,l,k+8);x.fillStyle=col;x.textAlign='left';x.textBaseline='middle';x.fillText(q,(a?iw-l:0)+7,y+k/2+5)};
  if(quadro){x.fillStyle=NERO;x.beginPath();x.arc(iw-35,35,17,0,7);x.fill();x.strokeStyle=col;x.lineWidth=1.4;x.beginPath();x.arc(iw-35,35,14,0,7);x.stroke();x.fillStyle=col;x.font='15px Larga';x.textAlign='center';x.textBaseline='middle';x.fillText(nu,iw-35,36)}
  else{const y=alto?ih-23:0;et('BOTTI 26/27',0,y,'Larga',11);et(String(nu),1,y,'Larga',15)}
  x.fillStyle=x.createPattern(grana(),'repeat');x.fillRect(0,0,iw,ih);x.restore();
  // spessore della carta e ombra
  X.save();X.shadowColor='rgba(12,14,18,.55)';X.shadowBlur=2*scala;X.shadowOffsetY=1.2*scala;X.drawImage(s,50,60,w,h);X.shadowColor='rgba(12,14,18,.34)';X.shadowBlur=13*scala;X.shadowOffsetY=7*scala;X.shadowOffsetX=2*scala;X.globalCompositeOperation='destination-over';X.drawImage(s,50,60,w,h);X.restore();
  if(quando)timbro(X,quando,seme);
  return c;
}
/* Timbro postale: tondo, quadrato o targhetta, inchiostrato male apposta */
function timbro(X,quando,seme){
  const r=rng('timbro'+seme),d=new Date(quando),sx=r()<.5,su=r()<.35,a=r()*.7-.35,tipo=Math.floor(r()*3),K=TIMBRI[Math.floor(r()*4)],c=tela(200,130),x=c.getContext('2d'),k=X.getTransform().a;
  const g=c.width=260*k,hh=c.height=150*k;x.scale(k,k);x.translate(sx?64:196,75);x.strokeStyle=x.fillStyle=K;x.textAlign='center';x.textBaseline='middle';
  const giorno=d.getDate()+' '+MESI[d.getMonth()],ora_=d.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
  if(tipo<2){x.lineWidth=3;x.beginPath();x.arc(0,0,58,0,7);x.stroke();x.lineWidth=1.5;x.beginPath();x.arc(0,0,38,0,7);x.stroke();if(tipo){x.beginPath();x.arc(0,0,53,0,7);x.stroke()}
    x.font='13px Larga';const q=tipo?'BOTTI  POSTA DI CAPODANNO  ':'CAPODANNO  2026/27  ';const G=tipo?q:q+q;[...G].forEach((l,i)=>{x.save();x.rotate(i/G.length*6.283);x.translate(0,-45.5);x.fillText(l,0,0);x.restore()});
    x.font='21px Anton';x.fillText(giorno,0,-9);x.font='19px Anton';x.fillText(ora_,0,14)}
  else{x.rotate(-.1);x.lineWidth=3;x.strokeRect(-56,-32,112,64);x.lineWidth=1.3;x.strokeRect(-51,-27,102,54);x.font='17px Testata';x.fillText('CONSEGNATO',0,-13);x.font='21px Anton';x.fillText(giorno+'  '+ora_,0,11)}
  x.lineWidth=2.3;for(let j=-1.5;j<2;j++){x.beginPath();for(let i=0;i<=44;i++){const px=(sx?1:-1)*(62+i*1.7),py=j*11+Math.sin(i*.5)*3.2;i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()}
  x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-out';x.globalAlpha=.75;for(let i=0;i<150;i++){x.beginPath();x.arc(r()*g,r()*hh,(r()*r()*2.4+.3)*k,0,7);x.fill()} // vuoti d'inchiostro
  X.save();X.globalAlpha=.92;X.translate(sx?62:338,su?59:460);X.rotate(a*.5);X.drawImage(c,-(sx?64:196),-75,260,150);X.restore();
}

/* --- foto: ogni telefono tiene le sue in alta qualità, agli altri manda una copia piccola e cifrata --- */
let foto={},fv=0,scattoI=null,apri=null,quale=0;          // foto[quest][giocatore] = {b:copia piccola, g:originale, t:ora}
const bolli=new Map();
let _db;const db=()=>_db||(_db=new Promise((ok,no)=>{const r=indexedDB.open('botti',1);r.onupgradeneeded=()=>r.result.createObjectStore('foto');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
async function dbFai(modo,f){const d=await db();return new Promise((ok,no)=>{const t=d.transaction('foto',modo),r=f(t.objectStore('foto'));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)})}
const chiaveF=(i,n)=>st.id+'/'+i+'/'+n;
async function caricaFoto(){
  const id=st.id;foto={};
  try{const k=IDBKeyRange.bound(id+'/',id+'/~'),[ks,vs]=await Promise.all([dbFai('readonly',s=>s.getAllKeys(k)),dbFai('readonly',s=>s.getAll(k))]);if(!st||st.id!=id)return;
    ks.forEach((q,j)=>{const[,i,n]=q.split('/'),v=vs[j],c=(foto[i]=foto[i]||{});if(!c[n]||c[n].t<v.t)c[n]={t:v.t,x:v.x,b:v.b&&new Blob([v.b],{type:'image/jpeg'}),g:v.g&&new Blob([v.g],{type:'image/jpeg'})}});fv++;rivediFoto()}catch(e){}
}
async function tieni(i,n,o){(foto[i]=foto[i]||{})[n]=o;fv++;const id=chiaveF(i,n);
  try{const v={t:o.t,x:o.x,b:o.b&&await o.b.arrayBuffer(),g:o.g&&await o.g.arrayBuffer()};await dbFai('readwrite',s=>s.put(v,id));return true}catch(e){return false}}
const delle=i=>Object.entries(foto[i]||{}).filter(([,o])=>o.b).sort((a,b)=>(b[0]==io)-(a[0]==io)||a[1].t-b[1].t).map(([n,o])=>({n:+n,...o}));
const mia=i=>!!(foto[i]&&foto[i][io]&&foto[i][io].b),fotoMie=()=>io<0?0:Object.keys(foto).filter(mia).length;
const immagine=b=>new Promise((ok,no)=>{const u=URL.createObjectURL(b),i=new Image();i.onload=()=>{ok(i);setTimeout(()=>URL.revokeObjectURL(u),4000)};i.onerror=()=>{URL.revokeObjectURL(u);no(Error('immagine'))};i.src=u});
const inJpeg=(c,q)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('jpeg')),'image/jpeg',q));
function riduci(f,lato){const W=f.videoWidth||f.naturalWidth||f.width,H=f.videoHeight||f.naturalHeight||f.height,k=Math.min(1,lato/Math.max(W,H)),c=tela(Math.max(1,Math.round(W*k)),Math.max(1,Math.round(H*k)));c.getContext('2d').drawImage(f,0,0,c.width,c.height);return c}
async function fotogramma(file){ // da un video prende un'immagine per il francobollo
  const v=document.createElement('video'),u=URL.createObjectURL(file);v.muted=true;v.playsInline=true;v.preload='auto';v.src=u;
  const ev=(n,ms)=>new Promise((ok,no)=>{v.addEventListener(n,ok,{once:true});v.addEventListener('error',()=>no(Error('video')),{once:true});setTimeout(()=>no(Error('video')),ms)});
  try{const p=ev('loadeddata',9000);v.load();await p;const s=ev('seeked',6000);v.currentTime=Math.min(1.5,(v.duration||2)/2);await s;return riduci(v,1600)}finally{setTimeout(()=>URL.revokeObjectURL(u),2000)}
}
async function attacca(file,i){
  const video=/^video\//.test(file.type),src=video?await fotogramma(file):await immagine(file),t=Date.now();
  const b=await inJpeg(riduci(src,640),.62),g=await inJpeg(riduci(src,2000),.88),salvata=await tieni(i,io,{t,b,g});
  mandaFoto(i,io);return{video,salvata};
}
async function mandaFoto(i,n){const o=foto[i]&&foto[i][n];if(!o)return;const altri=delle(i).filter(d=>d.n!=n).length;
  if(o.b&&altri>=8)return; // al gruppo arrivano fino a otto foto per quest, le altre restano su chi le ha fatte
  const corpo=o.b?new Uint8Array(await o.b.arrayBuffer()):new Uint8Array();linee.forEach(l=>l.pubblica('foto-'+i+'-'+n,{t:o.t,x:o.x},259200,corpo))}
function riceviFoto(k,d,corpo){
  const m=k.match(/^foto-(\d+)-(\d+)$/);if(!m||!Number.isFinite(d.t)||+m[1]>400||+m[2]>=st.n.length)return;const i=+m[1],n=+m[2],c=foto[i]&&foto[i][n];
  if(c&&c.t>=d.t)return;
  if(d.x)tieni(i,n,{t:d.t,x:1});else{if(corpo.length<200||corpo.length>300000||corpo[0]!=0xFF||corpo[1]!=0xD8)return;tieni(i,n,{t:d.t,b:new Blob([corpo],{type:'image/jpeg'})})}
  rivediFoto();
}
/* Riempie gli <img data-b="quest" data-n="giocatore"> con il francobollo giusto */
let coda=Promise.resolve();
function datiBollo(i,n,t){ // cosa va disegnato su un francobollo, e la chiave per non rifarlo
  const fisso=i[0]=='q',z=fisso?null:prog[+i],q=fisso?QUEST.find(q=>q.nu==i.slice(1)):z.q,nu=fisso?q.nu:numero(st,z.ref),o=fisso?null:delle(+i).find(d=>n==null||d.n==n),quando=o?o.t:fisso&&t?+new Date(t):0;
  return{q,nu,o,quando,k:[fisso?'q':st.id+i,nu,q.t,o?o.n+'-'+o.t:'',quando].join('|')};
}
function stampa({q,nu,o,quando,k},poi){ // uno alla volta, e mai mentre una pagina sta scorrendo
  coda=coda.then(async()=>{if(!bolli.has(k)){await quiete();await caratteri();const img=o?await immagine(o.b).catch(()=>null):null,c=francobollo({nu,t:q.t,col:BOLLI[colore(nu)],img,quando,seme:k});bolli.set(k,URL.createObjectURL(await new Promise(r=>c.toBlob(r))))}if(poi)poi(bolli.get(k))}).catch(()=>{});
}
function dipingi(){
  document.querySelectorAll('main img[data-b]').forEach(el=>{
    const d=datiBollo(el.dataset.b,el.dataset.n,el.dataset.t),u=bolli.get(d.k);el.decoding='sync';
    if(u){if(el.src!=u)el.src=u;return}
    stampa(d,u=>{if(!el.isConnected)return;el.src=u;if(MOTO())el.animate([{opacity:0,scale:.94},{}],{duration:340,easing:POSA})});
  });
}
/* prepara in anticipo i francobolli dell'album, così aprendolo ci sono già */
const pronti=new Set();
function prepara(){for(const z of usciti()){const d=datiBollo(String(z.i));if(!d.o||bolli.has(d.k)||pronti.has(d.k))continue;pronti.add(d.k);stampa(d)}}
/* L'album intero in una sola immagine da mandare nel gruppo */
async function immagineAlbum(){
  await caratteri();await tessuti();const L=[];for(const z of usciti()){const o=delle(z.i)[0];if(o)L.push([z,o])}
  const N=L.length,col=N<5?2:N<13?3:4,w=1080,cw=(w-132)/col,ch=cw*1.28,ri=Math.ceil(N/col),h=372+ri*ch+110,c=tela(w,h),x=c.getContext('2d');
  x.fillStyle='#a8101f';x.fillRect(0,0,w,h);if(TESSUTI.feltro){x.fillStyle=x.createPattern(TESSUTI.feltro,'repeat');x.fillRect(0,0,w,h)}sciarpa(x,0,210,w);
  x.save();x.shadowColor='#1a0004b0';x.shadowBlur=34;x.shadowOffsetY=16;x.fillStyle='#fbf9f2';x.beginPath();x.roundRect(40,165,w-74,h-205,[6,24,24,6]);x.fill();x.restore();x.fillStyle='#14583a';x.fillRect(40,165,24,h-205);
  x.fillStyle=NERO;x.font='84px Testata';{const t='L’ALBUM DI CAPODANNO',l=x.measureText(t).width;if(l>720)x.font=Math.floor(84*720/l)+'px Testata';x.fillText(t,92,262)};x.font='34px Testata';x.fillStyle='#8a1220';x.fillText('BOTTI 2026/27',94,318);
  if(TESSUTI.scudo){const s=TESSUTI.scudo;x.save();x.translate(w-128,214);x.rotate(.12);x.shadowColor='#1a000490';x.shadowBlur=20;x.shadowOffsetY=10;x.drawImage(s,-104,-114,208,208*s.height/s.width);x.restore()}
  for(let j=0;j<N;j++){const[z,o]=L[j],nu=numero(st,z.ref),X=80+(j%col)*cw,Y=352+Math.floor(j/col)*ch;x.fillStyle='#e6e5e9';x.beginPath();x.roundRect(X+7,Y+7,cw-14,ch-14,16);x.fill();
    const f=francobollo({nu,t:z.q.t,col:BOLLI[colore(nu)],img:await immagine(o.b).catch(()=>null),quando:o.t,seme:st.id+z.i,scala:1.2}),k=ch*1.1/f.height;x.save();x.translate(X+cw/2,Y+ch/2);x.rotate(storto(z.i)*Math.PI/180);x.drawImage(f,-f.width*k/2,-f.height*k/2,f.width*k,f.height*k);x.restore()}
  return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('png')),'image/png'));
}
const storto=i=>((i*37)%7-3)*.8;
async function consegna(blobs,nome){ // foglio di condivisione sul telefono, download altrove
  const est={'image/png':'.png','application/pdf':'.pdf'},fs=blobs.map((b,j)=>new File([b],nome+(blobs.length>1?'-'+(j+1):'')+(est[b.type]||'.jpg'),{type:b.type||'image/jpeg'}));
  if(DENTRO){const d=window.claude&&await window.claude.use('downloads');if(!d)return false;for(const f of fs)try{await d.save({filename:f.name,data:f})}catch(e){}return true}
  try{if(navigator.canShare&&navigator.canShare({files:fs})&&/Android|iPhone|iPad|Mobile/.test(navigator.userAgent)){await navigator.share({files:fs});return true}}catch(e){if(e.name=='AbortError')return true}
  for(const f of fs){const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),60000);await new Promise(r=>setTimeout(r,350))}return true;
}
