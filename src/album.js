/* ===== ALBUM: francobolli, timbri, foto ===== */
const DENTRO=window.top!==window.self;            // aperta dentro Claude: niente link né classifica comune
const BOLLI={rosso:'#dc2a33',verde:'#5cae72',oro:'#f5b82e',ghiaccio:'#cfe5dc',vino:'#cda466'},COLORI=Object.keys(BOLLI),colore=i=>COLORI[i%5];
const NERO='#0e1a14',TIMBRI=['#2f45b5','#c1121f','#6a2fa0','#1f7a4a'],MESI=['GEN','FEB','MAR','APR','MAG','GIU','LUG','AGO','SET','OTT','NOV','DIC'];
const tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const caratteri=()=>Promise.all([document.fonts.load('40px Anton'),document.fonts.load('900 40px Cifre','27'),document.fonts.load('500 27px Roboto')]).catch(()=>{});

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
/* Disegno per i francobolli ancora senza foto: sei motivi, scelti dal numero */
const ABETE=['...#...','..###..','.#####.','..###..','.#####.','#######','...#...'];
function motivo(x,w,h,nu){
  const m=nu%6,cx=w/2,cy=h*.4;x.fillStyle=NERO;
  if(m==0)for(let i=0;i<24;i+=2){x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,h*1.2,i*Math.PI/12+.1,(i+1)*Math.PI/12+.1);x.fill()}
  if(m==1){x.strokeStyle=NERO;x.lineWidth=w*.045;for(let r=w*.1;r<h;r+=w*.105){x.beginPath();x.arc(cx,cy,r,0,7);x.stroke()}}
  if(m==2)for(let i=0;i<14;i++)for(let j=0;j<19;j++){const r=w*.036*(j/18)*1.25;x.beginPath();x.arc((i+(j%2)/2)*w/13,j*h/17,r,0,7);x.fill()}
  if(m==3){const u=w/28;for(let r=0;r<5;r++)for(let c=-1;c<4;c++)ABETE.forEach((l,y)=>[...l].forEach((q,i)=>{if(q=='#')x.fillRect((c*9+i+(r%2)*4.5+1)*u,(r*8.6+y+1)*u,u+.5,u+.5)}))}
  if(m==4){x.save();x.translate(cx,cy);x.rotate(-.6);for(let i=-14;i<14;i+=2)x.fillRect(i*w*.075,-h*1.2,w*.075,h*2.4);x.restore()}
  if(m==5){const u=w/8;for(let i=0;i<8;i++)for(let j=0;j<11;j++)if((i+j)%2)x.fillRect(i*u,j*u,u+.5,u+.5)}
}
function righeTitolo(x,t,w,max){ // spezza il titolo in 1-3 righe che riempiono la larghezza
  const p=t.toUpperCase().split(' ');let best=null;
  const prova=r=>{const l=r.map(q=>q.join(' '));x.font='100px Anton';const m=Math.max(...l.map(q=>x.measureText(q).width)),f=Math.min(100*w/m,max/(l.length*1.12));if(!best||f>best.f)best={l,f}};
  prova([p]);for(let i=1;i<p.length;i++){prova([p.slice(0,i),p.slice(i)]);for(let j=i+1;j<p.length;j++)prova([p.slice(0,i),p.slice(i,j),p.slice(j)])}
  return best;
}
/* Francobollo intero su tela trasparente di 400x520, con il margine per il timbro */
function francobollo({nu,t,col,img,quando,seme,scala=1}){
  const c=tela(400*scala,520*scala),X=c.getContext('2d');X.scale(scala,scala);
  const w=300,h=400,s=tela(w*scala,h*scala),x=s.getContext('2d');x.scale(scala,scala);
  x.fillStyle='#fbfaf5';x.fillRect(0,0,w,h);
  x.globalCompositeOperation='destination-out';const buco=(a,b)=>{x.beginPath();x.arc(a,b,5.6,0,7);x.fill()};
  for(let i=0;i<=20;i++){buco(i*15,0);buco(i*15,h)}for(let i=0;i<=26;i++){buco(0,i*h/26);buco(w,i*h/26)}
  x.globalCompositeOperation='source-over';
  const m=17,iw=w-m*2,ih=h-m*2;x.save();x.beginPath();x.rect(m,m,iw,ih);x.clip();x.translate(m,m);
  if(img)x.drawImage(bicromia(img,Math.round(iw*scala),Math.round(ih*scala),col),0,0,iw,ih);
  else{x.fillStyle=col;x.fillRect(0,0,iw,ih);motivo(x,iw,ih,nu);
    x.font='900 190px Cifre';x.textAlign='center';x.textBaseline='middle';const f=Math.min(1,iw*.86/x.measureText(nu).width);x.save();x.translate(iw/2,ih*.37);x.scale(f,f);x.lineJoin='round';x.lineWidth=34;x.strokeStyle=col;x.strokeText(nu,0,0);x.fillStyle=NERO;x.fillText(nu,0,0);x.restore()}
  const T=righeTitolo(x,t,iw-28,104),ah=T.l.length*T.f*1.12+22,y0=ih-ah,u=iw/38;
  x.fillStyle=NERO;x.fillRect(0,y0,iw,ah+1);for(let i=0;i<38;i++){const k=[0,1,2,1][i%4];if(k)x.fillRect(i*u,y0-k*u,u+.5,k*u+.5)} // bordo a maglia
  x.fillStyle=col;x.textAlign='center';x.textBaseline='alphabetic';x.font=T.f+'px Anton';T.l.forEach((r,i)=>x.fillText(r,iw/2,y0+12+T.f*(.93+i*1.12)));
  x.font='17px Anton';const et=(q,a)=>{const q2=x.measureText(q).width+14;x.fillStyle=NERO;x.fillRect(a?iw-q2:0,0,q2,25);x.fillStyle=col;x.textAlign='left';x.fillText(q,(a?iw-q2:0)+7,19)};et('BOTTI 26/27');et('N. '+nu,1);
  x.restore();
  X.save();X.shadowColor='rgba(20,20,30,.38)';X.shadowBlur=7*scala;X.shadowOffsetY=3*scala;X.drawImage(s,50,60,w,h);X.restore();
  if(quando){const r=rng('timbro'+seme),d=new Date(quando),sx=r()<.5,su=r()<.35,a=r()*.7-.35;
    X.save();X.globalAlpha=.9;X.translate(sx?62:338,su?59:460);X.rotate(a*.5);const K=TIMBRI[Math.floor(r()*4)];X.strokeStyle=X.fillStyle=K;
    X.lineWidth=3;X.beginPath();X.arc(0,0,58,0,7);X.stroke();X.lineWidth=1.6;X.beginPath();X.arc(0,0,38,0,7);X.stroke();
    X.font='14px Anton';X.textAlign='center';X.textBaseline='middle';const g='CAPODANNO  2026/27  ';[...g+g].forEach((l,i,q)=>{X.save();X.rotate(i/q.length*6.283);X.translate(0,-48);X.fillText(l,0,0);X.restore()});
    X.font='21px Anton';X.fillText(d.getDate()+' '+MESI[d.getMonth()],0,-9);X.font='19px Anton';X.fillText(d.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}),0,14);
    X.lineWidth=2.4;for(let j=-1;j<2;j++){X.beginPath();for(let i=0;i<=40;i++){const px=(sx?1:-1)*(62+i*1.7),py=j*13+Math.sin(i*.5)*3.4;i?X.lineTo(px,py):X.moveTo(px,py)}X.stroke()}X.restore()}
  return c;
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
function dipingi(){
  document.querySelectorAll('img[data-b]').forEach(el=>{
    const i=el.dataset.b,fisso=i[0]=='q',z=fisso?null:prog[+i],q=fisso?QUEST.find(q=>q.nu==i.slice(1)):z.q,nu=fisso?q.nu:numero(st,z.ref),o=fisso?null:delle(+i).find(d=>el.dataset.n==null||d.n==el.dataset.n);
    const quando=o?o.t:fisso&&el.dataset.t?+new Date(el.dataset.t):0,k=[fisso?'q':st.id+i,nu,q.t,o?o.n+'-'+o.t:'',quando].join('|');
    if(bolli.has(k)){el.src=bolli.get(k);return}
    coda=coda.then(async()=>{if(!bolli.has(k)){await caratteri();const img=o?await immagine(o.b).catch(()=>null):null,c=francobollo({nu,t:q.t,col:BOLLI[colore(nu)],img,quando,seme:k});bolli.set(k,URL.createObjectURL(await new Promise(r=>c.toBlob(r))))}if(el.isConnected)el.src=bolli.get(k)}).catch(()=>{});
  });
}
/* L'album intero in una sola immagine da mandare nel gruppo */
async function immagineAlbum(){
  await caratteri();const L=[];for(const z of usciti()){const o=delle(z.i)[0];if(o)L.push([z,o])}
  const N=L.length,col=N<5?2:N<13?3:4,w=1080,cw=(w-120)/col,ch=cw*1.28,ri=Math.ceil(N/col),h=250+ri*ch+110,c=tela(w,h),x=c.getContext('2d');
  x.fillStyle='#c1121f';x.fillRect(0,0,w,h);x.fillStyle='#f7f6f3';x.fillRect(40,40,w-40,h-80);x.fillStyle='#0f5a38';x.fillRect(40,40,18,h-80);
  x.fillStyle=NERO;x.font='92px Anton';x.fillText('Botti',90,150);x.font='34px Anton';x.fillText('L’album di Capodanno 2026/27',90,205);
  for(let j=0;j<N;j++){const[z,o]=L[j],nu=numero(st,z.ref),X=80+(j%col)*cw,Y=235+Math.floor(j/col)*ch;x.fillStyle='#e6e5e9';x.beginPath();x.roundRect(X+7,Y+7,cw-14,ch-14,16);x.fill();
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
