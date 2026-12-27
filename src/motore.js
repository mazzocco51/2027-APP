/* ===== MOTORE: dallo stesso invito ogni telefono ricava le stesse quest ===== */
const MIN = 60000;
const RITMI = {calmo:[18,30],normale:[11,19],caos:[6,11]};
const RUOLI = ['animali','impostore','numeri','talpa','squadre'];
const MINIMO = {squadre:4,animali:4,impostore:4,numeri:4,talpa:5};
function rng(s){ // generatore pseudo-casuale con seme testuale
  let h=1779033703^s.length;
  for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}
  h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;
  return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
}
function mescola(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function mezzanotte(st){ // prima mezzanotte dentro la serata, se c'è
  if(st.t)return 0;
  const d=new Date(st.s);d.setHours(24,0,0,0);return d.getTime()<st.e?d.getTime():0;
}
const attivi=(n,via)=>[...Array(n).keys()].filter(i=>!(via||[]).includes(i));
const quest=(st,ref)=>ref=='b'?BOSS:ref=='p'?PRIMA:typeof ref=='number'?QUEST[ref]:(st.cq||[]).find(q=>q.id==ref);
/* Numero del francobollo: fisso per le quest pronte, il primo libero per quelle scritte da voi */
const LIBERI=(()=>{const u=new Set([...QUEST,BOSS,PRIMA].map(q=>q.nu));return[...Array(90)].map((_,i)=>i+1).filter(n=>!u.has(n))})();
const numero=(st,ref)=>typeof ref=='number'||ref=='b'||ref=='p'?quest(st,ref).nu:(i=>LIBERI[i]||91+i-LIBERI.length)(st.cq.findIndex(q=>q.id==ref));
const catalogo=st=>[...(st.cq||[]).filter(q=>!q.via).map(q=>q.id),...QUEST.map((_,i)=>i)].filter(r=>!(st.off||[]).includes(r));
const ordine=(st,i,ros)=>mescola(attivi(ros[0],ros[1]),rng(st.id+'ord'+i));
/* Dopo una modifica a serata iniziata il programma viaggia già scritto (st.p); altrimenti si ricava dal seme */
function programma(st){
  if(!st.p)return genera(st,[],0,0,[st.n.length,st.via]);
  return st.p.map(([ref,s,d,chi,ris,ri],i)=>({i,ref,q:quest(st,ref),t:st.s+s*1000,end:st.s+(s+d)*1000,chi,riserva:ris<0?undefined:ris,ri,ord:ordine(st,i,st.ros[ri])}));
}
/* prima = quest già uscite, da non toccare; subito = quest da far scoppiare adesso */
function genera(st,prima,adesso,ri,ros,subito){
  const r=rng(st.id+'quest'+(st.k||'')),tutti=attivi(ros[0],ros[1]),out=prima.slice(),uscite=new Set(out.map(z=>z.ref));
  const conta={};out.forEach(z=>z.chi.forEach(c=>conta[c]=(conta[c]||0)+1));
  let coda=mescola(tutti,r).sort((a,b)=>(conta[a]||0)-(conta[b]||0)),sacco=mescola(catalogo(st),r).filter(x=>!uscite.has(x));
  const q_=ref=>quest(st,ref),ultimi=()=>out.slice(-2).map(z=>z.q.k).filter(k=>k!='foto'); // le foto possono susseguirsi
  let regolaFino=Math.max(0,...out.filter(z=>z.q.k=='regola').map(z=>z.end+10*MIN));
  const estrai=n=>{const w=[];while(w.length<n){if(!coda.length)coda=mescola(tutti,r);
    const k=coda.findIndex(x=>!w.includes(x));if(k<0){coda=mescola(tutti,r);continue}w.push(coda.splice(k,1)[0])}return w};
  const metti=(ref,t)=>{
    const q=q_(ref),n=q.n||0,w=estrai(Math.min(n+(n?1:0),tutti.length)),d=st.t?0.6:q.d,i=out.length;
    out.push({i,ref,q,t,end:t+d*MIN,chi:w.slice(0,n),riserva:w[n],ri,ord:ordine(st,i,ros)});if(q.k=='regola')regolaFino=t+d*MIN+10*MIN;
  };
  const pesca=(t,k)=>{
    const ok=x=>{const q=q_(x);return(q.n||0)<=tutti.length&&(MINIMO[q.k]||0)<=tutti.length&&(q.k!='regola'||t>regolaFino)};
    const u=ultimi(),vostra=typeof out[out.length-1]?.ref=='string'&&/^c/.test(out[out.length-1].ref);
    const giro=()=>{for(const f of [x=>!vostra&&typeof x=='string'&&ok(x), // le quest aggiunte da voi escono di sicuro, alternate alle altre
      x=>ok(x)&&k%5==0&&RUOLI.includes(q_(x).k)&&!u.includes(q_(x).k),x=>ok(x)&&!u.includes(q_(x).k),ok]){
      const j=sacco.findIndex(f);if(j>=0)return sacco.splice(j,1)[0]}};
    const x=giro();if(x!==undefined)return x;sacco=mescola(catalogo(st),r);return giro();
  };
  const [a,b]=st.t?[.75,1]:RITMI[st.r]||RITMI.normale,mz=mezzanotte(st);
  const passo=()=>{const u=out[out.length-1];return Math.max(u.t+(a+r()*(b-a))*MIN,u.q.k=='regola'?0:u.end+(st.t?.1:2)*MIN)};
  if(subito!=null)metti(subito,adesso+1500);
  let t=out.length?Math.max(adesso+(st.t?.1:1)*MIN,passo()):Math.max(st.s+(st.t?.1:4)*MIN,adesso),k=out.length;
  let fatto=!mz||out.some(z=>z.ref=='p')||adesso>mz+12*MIN;
  while(t<st.e-(st.t?0:5*MIN)&&k<200){
    if(!fatto&&t>mz-32*MIN){ // finale fisso attorno a mezzanotte
      const u=out[out.length-1];
      if(mz-20*MIN>=Math.max(st.s,adesso)&&!(u&&u.end>mz-20*MIN&&u.q.k!='regola')&&!out.some(z=>z.ref=='b'))metti('b',mz-20*MIN);
      fatto=true;t=Math.max(mz+12*MIN,u&&u.q.k!='regola'?u.end+MIN:0);if(t>=st.e)break;metti('p',t);
    }else{
      const j=k==0&&tutti.length>=4?sacco.findIndex(x=>q_(x).k=='animali'):-1,x=j>=0?sacco.splice(j,1)[0]:pesca(t,k);
      if(x===undefined)break;metti(x,t);
    }
    t=passo();k++;
  }
  return out;
}
/* Applica una modifica e restituisce la nuova stanza. come: '' (solo punti o nomi), 'rifai' (cambiano persone o quest), 'salta', oppure {lancia:ref} */
function modifica(st,adesso,cambia,come){
  const v=Math.max(Date.now(),(st.v||0)+1),n=JSON.parse(JSON.stringify(st)),vecchio=programma(st),ros=st.ros||[[st.n.length,st.via||[]]];
  cambia(n);n.v=v;
  if(!come)return n;
  if(adesso<st.s){n.k=v;delete n.p;delete n.ros;return n}
  const taglia=z=>z.t<=adesso&&z.end>adesso&&z.q.k!='regola'?{...z,end:adesso}:z;
  let fuori;
  if(come=='salta'){fuori=vecchio.map(taglia);n.ros=ros}
  else{
    n.k=v;n.ros=ros.concat([[n.n.length,n.via||[]]]);const prima=vecchio.filter(z=>z.t<=adesso);
    fuori=genera(n,come.lancia!=null?prima.map(taglia):prima,adesso,n.ros.length-1,n.ros[n.ros.length-1],come.lancia);
  }
  n.p=fuori.map(z=>[z.ref,Math.round((z.t-st.s)/1000),Math.max(0,Math.round((z.end-z.t)/1000)),z.chi,z.riserva??-1,z.ri]);
  return n;
}
/* Cosa vede il giocatore io nella quest z */
function ruolo(z,io,st){
  const n=z.ord.length,pos=z.ord.indexOf(io),nomi=f=>z.ord.filter((_,p)=>f(p)).map(x=>st.n[x]).sort((a,b)=>a.localeCompare(b));
  const k=z.q.k,g=Math.max(1,Math.round(n/5));
  if(pos<0)return RUOLI.includes(k)?{tit:'Sei arrivato ora',pre:'Quest già iniziata',nota:'Unisciti al gruppo più vicino.'}:null;
  if(k=='squadre')return{tit:pos%2?'Lenticchie':'Cotechini',pre:'Sei nella squadra',chi:nomi(p=>p%2==pos%2)};
  if(k=='animali'){const c=Math.floor(n/2),w=mescola(z.q.w,rng(st.id+z.i+'w')),j=pos%c;
    return{tit:w[j%w.length],pre:'Tu sei',nota:n%2&&j==0?'Siete in tre.':'',segreto:1}}
  if(k=='impostore'){const inv=rng(st.id+z.i+'w')()<.5,w=inv?[z.q.w[1],z.q.w[0]]:z.q.w;
    return{tit:pos<g?w[1]:w[0],pre:'La tua parola',gruppo:pos%g+1,chi:nomi(p=>p%g==pos%g),segreto:1,imp:pos<g}}
  if(k=='numeri'){const w=mescola([...Array(100)].map((_,i)=>i+1),rng(st.id+z.i+'w'));
    return{tit:String(w[pos]),pre:'Il tuo numero',gruppo:pos%g+1,chi:nomi(p=>p%g==pos%g),segreto:1}}
  if(k=='talpa')return pos<Math.max(1,Math.round(n/10))
    ?{tit:'Sei una talpa',pre:'Il tuo ruolo',nota:'Sabota senza farti scoprire.',segreto:1,imp:1}
    :{tit:'Sei leale',pre:'Il tuo ruolo',nota:'Aiuta il gruppo e tieni gli occhi aperti.',segreto:1};
  return null;
}
function missione(st,io,i){
  const r=rng(st.id+'m'+io),ord=mescola(MISSIONI,r),r2=rng(st.id+'m'+io+'/'+i);
  const altri=attivi(st.n.length,st.via).filter(j=>j!=io);
  return ord[i%ord.length].replace('{A}',st.n[altri[Math.floor(r2()*altri.length)]]).replace('{W}',PAROLE[Math.floor(r2()*PAROLE.length)]);
}
const codifica=st=>btoa(Array.from(new TextEncoder().encode(JSON.stringify(st)),b=>String.fromCharCode(b)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
/* Controlla tutto quello che arriva da fuori (inviti e rete): niente di malformato entra nella stanza */
const TIPI_VOSTRI=['scelti','gara','squadre','voto','tutti','foto','regola','numeri','talpa','impostore'];
const num=(x,a,b,d)=>Number.isFinite(+x)?Math.min(b,Math.max(a,Math.round(+x))):d;
const quanti=x=>['{D}','{C}','{B}','{A}'].reduce((n,s,i)=>n||(x.includes(s)?4-i:0),0);
function pulisciQuest(q){
  const x=String(q.x||'').slice(0,500),k=TIPI_VOSTRI.includes(q.k)?q.k:'tutti',o={id:/^c[a-z0-9]{1,12}$/.test(q.id)?q.id:'c0',k,t:String(q.t||'').slice(0,60),x,d:num(q.d,1,30,4),p:num(q.p,0,20,2),n:quanti(x)};
  if(k=='impostore')o.w=[0,1].map(i=>String((q.w||[])[i]||'?').slice(0,40));
  if(q.via)o.via=1;return o;
}
function normalizza(o){
  try{
    if(!/^[a-z0-9]{6,16}$/.test(o.id)||!Array.isArray(o.n)||o.n.length<2||o.n.length>80||!(o.s<o.e)||o.e-o.s>24*60*MIN)return null;
    const N=o.n.length,ix=l=>[...new Set(Array.isArray(l)?l:[])].filter(i=>Number.isInteger(i)&&i>=0&&i<N);
    if(!/^[\w-]{22}$/.test(o.x))return null; // chiave segreta dell'album, viaggia solo nell'invito
    const st={id:o.id,x:o.x,n:o.n.map(x=>String(x).slice(0,24)),s:+o.s,e:+o.e,r:RITMI[o.r]?o.r:'normale',t:o.t?1:0};
    if(!(o.v>0))return st;
    st.v=+o.v;if(o.k>0)st.k=+o.k;st.via=ix(o.via);st.ag={};
    for(const i in o.ag||{})if(+i>=0&&+i<N&&Number.isFinite(+o.ag[i]))st.ag[+i]=num(o.ag[i],-9999,9999,0);
    st.cq=(Array.isArray(o.cq)?o.cq:[]).slice(0,120).map(pulisciQuest);
    st.off=(Array.isArray(o.off)?o.off:[]).filter(r=>Number.isInteger(r)?r>=0&&r<QUEST.length:/^c[a-z0-9]{1,12}$/.test(r));
    if(Array.isArray(o.p)){
      st.ros=o.ros.slice(0,400).map(r=>[num(r[0],1,N,N),ix(r[1])]);
      st.p=o.p.slice(0,400).map(p=>[p[0],+p[1],+p[2],ix(p[3]),Number.isInteger(p[4])&&p[4]<N?p[4]:-1,num(p[5],0,st.ros.length-1,0)]);
      if(st.p.some(p=>!quest(st,p[0])||!Number.isFinite(p[1])||!Number.isFinite(p[2])||p[3].length<(quest(st,p[0]).n||0)))return null;
    }
    return st;
  }catch(e){return null}
}
function decodifica(s){
  try{
    s=String(s).trim();const m=s.match(/#g=([\w-]+)/)||s.match(/([\w-]{40,})\s*$/);if(!m)return null;
    return normalizza(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)))));
  }catch(e){return null}
}
