/* ===== ALBUM FINALE: PDF da stampare e PNG da mandare nel gruppo ===== */
const PW=1240,PH=1754,CARTA='#f7f6f3',ROSSO='#c1121f',VERDE='#0f5a38';
function foglio(sfondo=CARTA){const c=tela(PW,PH),x=c.getContext('2d');x.fillStyle=sfondo;x.fillRect(0,0,PW,PH);if(sfondo==CARTA){x.fillStyle=VERDE;x.fillRect(0,0,30,PH);if(TESSUTI.feltro){x.fillStyle=x.createPattern(TESSUTI.feltro,'repeat');x.fillRect(0,0,30,PH)}}else if(TESSUTI.feltro){x.fillStyle=x.createPattern(TESSUTI.feltro,'repeat');x.fillRect(0,0,PW,PH)}x.fillStyle=NERO;x.textBaseline='alphabetic';return[c,x]}
const TESSUTI={};
async function tessuti(){for(const k of['feltro','maglia','scudo'])if(!TESSUTI[k])TESSUTI[k]=await new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=MATERIALI[k]})}
function sciarpa(x,y,h,larga){const m=TESSUTI.maglia;if(!m)return;const w=m.width*h/m.height;x.save();x.shadowColor='#1a0004b0';x.shadowBlur=30;x.shadowOffsetY=14;x.fillStyle='#a8101f';x.fillRect(-20,y,larga+40,h);x.restore();for(let a=0;a<larga;a+=w)x.drawImage(m,a,y,w,h)}
function acapo(x,t,w){const R=[];let r='';for(const p of t.split(/\s+/)){const q=r?r+' '+p:p;if(x.measureText(q).width>w&&r){R.push(r);r=p}else r=q}if(r)R.push(r);return R}
function classifica(){return st.n.map((n,i)=>({i,n,p:i==io?punti():(pari[i]?pari[i].p:0)+corr(i),no:i!=io&&!pari[i]&&!(st.ag&&i in st.ag)})).filter(x=>!x.no&&!fuori(x.i)).sort((a,b)=>b.p-a.p||a.n.localeCompare(b.n))}
async function bolloDi(z,o,scala){return francobollo({nu:numero(st,z.ref),t:z.q.t,col:BOLLI[colore(numero(st,z.ref))],img:o&&await immagine(o.b).catch(()=>null),quando:o&&o.t,seme:st.id+z.i,scala})}
function posa(x,f,cx,cy,h,gradi){const k=h/f.height;x.save();x.translate(cx,cy);x.rotate(gradi*Math.PI/180);x.drawImage(f,-f.width*k/2,-f.height*k/2,f.width*k,f.height*k);x.restore()}
async function pagineAlbum(dopo){ // consegna una tela alla volta, per non riempire la memoria del telefono
  await caratteri();await tessuti();const L=usciti().map(z=>({z,F:delle(z.i)})).filter(e=>e.F.length),nf=L.reduce((a,e)=>a+e.F.length,0),nomi=attivi(st.n.length,st.via).map(i=>st.n[i]);
  { const[c,x]=foglio(ROSSO);sciarpa(x,0,330,PW);const s=TESSUTI.scudo;if(s){x.save();x.shadowColor='#1a0004c0';x.shadowBlur=34;x.shadowOffsetY=16;x.drawImage(s,PW/2-262,190,524,524*s.height/s.width);x.restore()}
    const S=L.slice().sort((a,b)=>b.F.length-a.F.length).slice(0,3);for(let j=0;j<S.length;j++)posa(x,await bolloDi(S[j].z,S[j].F[0],1.5),PW/2+(j-(S.length-1)/2)*375,1090,600,[-6,2,5][j]);
    x.fillStyle='#fff';x.font='58px Testata';x.fillText(`${L.length} ${L.length==1?'FRANCOBOLLO':'FRANCOBOLLI'}, ${nf} FOTO`,96,1500);x.font='500 32px Roboto';acapo(x,'C’erano '+nomi.join(', ')+'.',PW-190).slice(0,4).forEach((r,i)=>x.fillText(r,96,1556+i*44));await dopo(c) }
  for(let p=0;p<L.length;p+=9){const[c,x]=foglio(),G=L.slice(p,p+9);x.font='64px Testata';x.fillText(p?'I FRANCOBOLLI, SEGUITO':'I FRANCOBOLLI',84,130);
    for(let j=0;j<9;j++){const X=74+(j%3)*378,Y=175+Math.floor(j/3)*505;x.fillStyle='#e6e5e9';x.beginPath();x.roundRect(X,Y,362,488,26);x.fill();if(G[j])posa(x,await bolloDi(G[j].z,G[j].F[0],1.25),X+181,Y+244,540,storto(G[j].z.i))}await dopo(c)}
  const B=[];for(const e of L){const u=B[B.length-1],alto=e.F.length>4;if(!alto&&u&&!u.pieno&&u.v.length<2)u.v.push(e);else B.push({v:[e],pieno:alto})}
  for(const{v,pieno}of B){const[c,x]=foglio(),HB=pieno?1640:790;
    for(let j=0;j<v.length;j++){const{z,F}=v[j],Y=70+j*840,A=[];
      x.fillStyle=ROSSO;x.font='34px Testata';x.fillText(`N. ${numero(st,z.ref)}, ore ${hhmm(z.t)}`,84,Y+34);x.fillStyle=NERO;x.font='62px Testata';x.fillText(z.q.t.toUpperCase(),84,Y+106,PW-160);
      x.font='500 27px Roboto';const T=acapo(x,testo(z),PW-170).slice(0,3);T.forEach((r,i)=>x.fillText(r,84,Y+152+i*37));
      for(const o of F.slice(0,8)){const m=await immagine(o.g||o.b).catch(()=>null);if(m)A.push([m,o])}
      const nr=A.length>6?3:A.length>4?2:1,righe=[...Array(nr)].map((_,q)=>A.slice(Math.round(q*A.length/nr),Math.round((q+1)*A.length/nr))),W=PW-168;let y=Y+175+T.length*37;const spazio=(HB-(y-Y))/righe.length-52;
      x.font='600 24px Roboto';for(const g of righe){const alt=Math.min(spazio,(W-(g.length-1)*18)/g.reduce((a,[m])=>a+m.width/m.height,0));let X=84;for(const[m,o]of g){const w=alt*m.width/m.height;x.drawImage(m,X,y,w,alt);x.fillStyle=NERO;x.fillText('di '+(st.n[o.n]||'?'),X,y+alt+32,w);X+=w+18}y+=alt+56}
    }await dopo(c)}
  { const C=classifica();if(C.length>1){const[c,x]=foglio();x.font='64px Testata';x.fillText('COM’È FINITA',84,130);const h=Math.min(96,1500/C.length),max=Math.max(1,C[0].p);
    C.forEach((g,j)=>{const Y=180+j*h;x.fillStyle='#e6e5e9';x.fillRect(84,Y,PW-168,h-10);x.fillStyle=BOLLI[colore(g.i)];x.fillRect(84,Y,(PW-168)*Math.max(.02,g.p/max),h-10);x.fillStyle=NERO;x.font=`${h*.5}px Testata`;x.fillText(`${j+1}. ${g.n}`,106,Y+h*.62);x.textAlign='right';x.fillText(g.p,PW-106,Y+h*.62);x.textAlign='left'});await dopo(c)} }
}
async function pdfAlbum(avanza){ // PDF minimo: ogni pagina A4 è un'immagine JPEG
  const E=new TextEncoder(),P=[],off=[];let n=0;const metti=b=>{P.push(b);n+=b.length},ogg=(i,testa,corpo)=>{off[i]=n;metti(E.encode(`${i} 0 obj\n${testa}`));if(corpo){metti(E.encode('\nstream\n'));metti(corpo);metti(E.encode('\nendstream'))}metti(E.encode('\nendobj\n'))};
  metti(E.encode('%PDF-1.4\n'));const kids=[];let i=3;
  await pagineAlbum(async c=>{const j=new Uint8Array(await(await inJpeg(c,.87)).arrayBuffer()),d=E.encode('q 595 0 0 842 0 0 cm /I Do Q');
    ogg(i,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${i+1} 0 R>>>>/Contents ${i+2} 0 R>>`);
    ogg(i+1,`<</Type/XObject/Subtype/Image/Width ${PW}/Height ${PH}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>`,j);ogg(i+2,`<</Length ${d.length}>>`,d);
    kids.push(i+' 0 R');i+=3;c.width=c.height=0;avanza(kids.length)});
  ogg(1,'<</Type/Catalog/Pages 2 0 R>>');ogg(2,`<</Type/Pages/Count ${kids.length}/Kids[${kids.join(' ')}]>>`);const x=n;
  metti(E.encode(`xref\n0 ${i}\n0000000000 65535 f \n${[...Array(i-1)].map((_,k)=>String(off[k+1]).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${i}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`));
  return new Blob(P,{type:'application/pdf'});
}
let finale=null; // {stato, png, pdf, url}
async function generaFinale(){
  if(finale&&finale.stato)return;if(finale&&finale.url)URL.revokeObjectURL(finale.url);const mio=finale={stato:'Preparo l’immagine'},segna=t=>{mio.stato=t;const e=$('#avanz');if(e)e.textContent=t};disegna(true);
  try{const png=await immagineAlbum(),pdf=await pdfAlbum(k=>segna(`Preparo il PDF, pagina ${k}`));if(finale!=mio)return;const im=await immagine(png);finale={png,pdf,url:URL.createObjectURL(png),r:im.width/im.height}}catch(e){if(finale==mio)finale={errore:1}}
  if(vista=='gioco'&&tab=='album')disegna(true);
}
const mega=b=>(b.size/1048576).toFixed(1).replace('.',',')+' MB';
const riquadroFinale=n=>!finale?`<button data-a="finale">Genera l’album finale</button><p class="nota">Un PDF da sfogliare o stampare e un’immagine da mandare nel gruppo.</p>`
  :finale.stato?`<button disabled id="avanz">${esc(finale.stato)}</button>`
  :finale.errore?'<p class="errore" role="alert">Non sono riuscito a comporre l’album, forse la memoria è piena. Chiudi le altre app e riprova.</p><button data-a="finale">Riprova</button>'
  :`<img class="orig" style="aspect-ratio:${finale.r}" src="${finale.url}" alt="Tutto l’album in un’immagine"><button data-a="scaricaPdf">Scarica il PDF (${mega(finale.pdf)})</button><button data-a="scaricaPng">Scarica l’immagine PNG (${mega(finale.png)})</button><button class="due" data-a="finale">Rigenera con le ultime foto</button>`;

/* ===== APP DA INSTALLARE: funziona solo dal link sul web ===== */
const INSTALLATA=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
let invitoInstalla=null;
if(!DENTRO&&location.protocol.startsWith('http')){
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();invitoInstalla=e;if(vista=='casa'||tab=='stanza')disegna(true)});
  addEventListener('appinstalled',()=>{invitoInstalla=null;disegna(true)});
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
const riquadroInstalla=()=>DENTRO||INSTALLATA||!location.protocol.startsWith('http')?'':invitoInstalla?'<button class="due" data-a="installa">Installa l’app sul telefono</button>'
  :IOS?'<p class="nota"><b>Per averla come app:</b> aprila in Safari, tocca Condividi, poi “Aggiungi alla schermata Home”. Fallo prima di entrare nella stanza: l’app ha una memoria sua, quindi lì dentro premi “Ho un invito” e incolla il link.</p>':'';
