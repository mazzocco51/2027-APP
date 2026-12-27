const fs=require('fs');eval(['contenuti','motore'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n')+`
const nomi=[...Array(20)].map((_,i)=>'G'+i);let bad=0;const say=(...a)=>{bad++;if(bad<15)console.log('ERR',...a)};
const s=+new Date('2026-12-31T21:00'),e=+new Date('2027-01-01T03:00'),mz=+new Date('2027-01-01T00:00');
for(const r of ['album','veloce']){let tot=[],min=1e9;
 for(let k=0;k<400;k++)for(const N of [4,7,20]){const st={id:'room'+k+'xx',x:'a'.repeat(22),n:nomi.slice(0,N),s,e,r,t:0};
  const p=programma(st),p2=programma(decodifica(codifica(st)));
  if(JSON.stringify(p)!=JSON.stringify(p2))say('non sincrono');
  if(N==20)tot.push(p.length);
  { const R=RITMI[r];p.forEach((z,i)=>{const n=p[i+1];if(z.ref!='b'&&Math.round((z.end-z.t)/MIN)!=R[2])say('durata',z.q.t,(z.end-z.t)/MIN);
    if(n&&z.ref!='b'){const g=(n.t-z.t)/MIN;if(g<R[0]-.01||g>R[1]+.01)say('distanza',r,g,z.q.t,n.q.t)}});
    if(p.filter(z=>z.ref=='b').length!=1||p.filter(z=>z.ref=='p').length!=1)say('finale');if(p[p.length-1].end>e)say('oltre la fine') }
  p.forEach((z,i)=>{const n=p[i+1];if(n){if(n.t<=z.t)say('ordine');if(z.q.k!='regola'&&n.t<z.end)say('sovrapposte',r,N,z.q.t,n.q.t);if(z.q.k!='regola')min=Math.min(min,n.t-z.end)}
   if(!z.q.boss&&z.t<mz+10*MIN&&z.end>mz-4*MIN&&z.q.k!='regola')say('su mezzanotte',z.q.t,new Date(z.t).toString());
   if(new Set(z.chi).size!=(z.q.n||0)||z.chi.some(c=>c==null))say('estratti',z.chi,z.q.n);
   if(z.chi.includes(z.riserva))say('riserva',N,z.q.t);
   if(/\\{[A-D]\\}/.test(z.q.x.replace(/\\{([ABCD])\\}/g,(_,l)=>z.chi['ABCD'.indexOf(l)]??'{A}')))say('segnaposto',z.q.t);
   const R=st.n.map((_,i)=>ruolo(z,i,st));
   if(z.q.k=='animali'){const c={};R.forEach(x=>c[x.tit]=(c[x.tit]||0)+1);if(Object.values(c).some(v=>v<2||v>3))say('animali',N,c)}
   if(z.q.k=='impostore'){const g={};R.forEach(x=>(g[x.gruppo]=g[x.gruppo]||[]).push(x.tit));Object.values(g).forEach(a=>{const c={};a.forEach(w=>c[w]=(c[w]||0)+1);if(Object.keys(c).length!=2||Math.min(...Object.values(c))!=1||a.length<3)say('impostore',N,a)})}
   if(z.q.k=='numeri'&&new Set(R.map(x=>x.tit)).size!=N)say('numeri');
   if(z.q.k=='talpa'&&R.filter(x=>x.imp).length!=Math.max(1,Math.round(N/10)))say('talpe');
  });
  const dup=p.map(z=>z.q.t);if(new Set(dup).size!=dup.length)say('ripetute',r);
  for(let i=0;i<N;i++)for(let m=0;m<4;m++){const x=missione(st,i,m);if(/[{}]/.test(x)||new RegExp('\\\\b'+nomi[i]+'\\\\b').test(x))say('missione',x)}
 }
 console.log(r,'quest a serata',Math.min(...tot),'-',Math.max(...tot),'pausa minima min',(min/MIN).toFixed(1))}

// modifiche a serata in corso
let nv=0,nq=0;
for(let k=0;k<600;k++){let st={id:'edit'+k+'xx',x:'a'.repeat(22),n:nomi.slice(0,8+k%13),s,e,r:['album','veloce'][k%2],t:0},r=rng('z'+k);
 for(let m=0;m<8;m++){const now=s-30*MIN+(m+r())*52*MIN,prima=programma(st).filter(z=>z.t<=now),op=Math.floor(r()*5),id='c'+k+'a'+m;
  let come='rifai',ref;const q={id,k:'scelti',t:'Nuova '+m,x:'{A} e {B}',d:4,p:2};
  if(op==3)come='salta';if(op==4){ref=Math.floor(r()*QUEST.length);come=now<s?'':{lancia:ref}}
  const nu=modifica(st,now,x=>{x.via=x.via||[];x.cq=x.cq||[];if(op==0&&x.n.length<60)x.n.push('X'+m);if(op==1&&attivi(x.n.length,x.via).length>5)x.via.push(attivi(x.n.length,x.via)[0]);if(op==2)x.cq.push(pulisciQuest(q))},come);
  const giro=normalizza(JSON.parse(JSON.stringify(nu)));if(!giro){say('normalizza null',op);break}
  const p=programma(nu),p2=programma(decodifica(codifica(nu)));if(JSON.stringify(p)!=JSON.stringify(p2))say('edit non sincrono',op);
  if(now>=s)prima.forEach((z,i)=>{const y=p[i];if(!y||y.ref!==z.ref||Math.abs(y.t-z.t)>1000||''+y.chi!=''+z.chi||''+y.ord!=''+z.ord)say('passato cambiato',op,i)});
  p.forEach((z,i)=>{const n=p[i+1];if(i>=prima.length){if(z.t<now-1000&&now>=s)say('nel passato',op);if(op!=3&&now>=s&&z.chi.some(c=>nu.via.includes(c)))say('estratto un rimosso');if(op!=3&&z.ord.some(c=>nu.via.includes(c)))say('ruolo a un rimosso')}
   if(n&&n.t<z.t)say('ordine edit');if(n&&z.q.k!='regola'&&n.t<z.end-1000)say('sovrapp. edit',op,z.q.t,n.q.t,new Date(now).toTimeString())});
  if(p.filter(z=>z.ref=='b').length>1||p.filter(z=>z.ref=='p').length>1)say('boss doppio');
  if(ref!=null&&now>=s&&p[prima.length]?.ref!=ref)say('lancio');
  st=nu}
 st.cq?.forEach(q=>{nq++;if(programma(st).some(z=>z.ref==q.id))nv++})}
console.log('quest aggiunte uscite',nv,'su',nq);console.log('peso invito dopo 8 modifiche',codifica(modifica({id:'peso12345',x:'a'.repeat(22),n:nomi,s,e,r:'album',t:0},s+3600e3,x=>{x.via=[2]},'rifai')).length);
console.log('quota di foto e video',(()=>{let a=0,b=0;for(let k=0;k<200;k++)programma({id:'quota'+k,n:nomi,s,e,r:'album'}).forEach(z=>{b++;if(/^foto/.test(z.q.k))a++});return Math.round(a/b*100)+'%'})());
console.log('errori',bad);
const st={id:'demo1234',x:'a'.repeat(22),n:nomi,s,e,r:'album',t:0};console.log(programma(st).map(z=>new Date(z.t).toTimeString().slice(0,5)+' '+z.q.k+': '+z.q.t).join('\\n'));
`);
