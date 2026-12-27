/* ===== TELEFONI COLLEGATI: piccolo client MQTT 5 su due server pubblici gratuiti.
   Tutto quello che parte (punti, modifiche, foto piccole) è cifrato con la chiave contenuta nell'invito:
   i server vedono solo dati illeggibili. Scadenze: punti 24 ore, foto 3 giorni, modifiche alla stanza 7 giorni. ===== */
let _ch={};
const chiaveSt=x=>_ch[x]||(_ch[x]=crypto.subtle.importKey('raw',Uint8Array.from(atob(x.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),'AES-GCM',false,['encrypt','decrypt']));
const nuovaChiave=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function cifra(x,tema,dati,corpo){const t=new TextEncoder().encode(JSON.stringify(dati)),p=new Uint8Array(4+t.length+corpo.length);new DataView(p.buffer).setUint32(0,t.length);p.set(t,4);p.set(corpo,4+t.length);
  const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(tema)},await chiaveSt(x),p)),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return o}
async function decifra(x,tema,b){const p=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:new TextEncoder().encode(tema)},await chiaveSt(x),b.slice(12))),n=new DataView(p.buffer).getUint32(0);
  return[JSON.parse(new TextDecoder().decode(p.slice(4,4+n))),p.slice(4+n)]}
const BROKER = window.BROKER_TEST || ['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt'];
class Linea{
  constructor(url,tema,segreto,ricevi,stato){Object.assign(this,{url,tema,segreto,ricevi,stato,visti:new Set(),ok:false,attesa:2000,fine:false});this.apri()}
  static str(s){const b=new TextEncoder().encode(s);return[b.length>>8,b.length&255,...b]}
  manda(tipo,corpo){const l=[];let n=corpo.length;do{let b=n%128;n=n>>7;l.push(n?b|128:b)}while(n);
    const b=new Uint8Array(1+l.length+corpo.length);b[0]=tipo;b.set(l,1);b.set(corpo,1+l.length);try{this.ws.send(b)}catch(e){}}
  apri(){
    let buf=new Uint8Array(0),ws;const S=Linea.str;
    try{ws=this.ws=new WebSocket(this.url,'mqtt')}catch(e){return this.riprova()}
    ws.binaryType='arraybuffer';
    ws.onopen=()=>this.manda(0x10,[...S('MQTT'),5,2,0,60,0,...S('botti'+Math.random().toString(36).slice(2,14))]);
    ws.onclose=()=>{clearInterval(this.ping);this.ok=false;this.stato();this.riprova()};
    ws.onmessage=e=>{
      const n=new Uint8Array(e.data),j=new Uint8Array(buf.length+n.length);j.set(buf);j.set(n,buf.length);buf=j;
      for(;;){
        if(buf.length<2)return;
        let L=0,m=1,p=1,b;do{if(p>=buf.length)return;b=buf[p++];L+=(b&127)*m;m*=128}while(b&128);
        if(buf.length<p+L)return;
        const c=buf.slice(p,p+L),t=buf[0]>>4,qos=buf[0]>>1&3;buf=buf.slice(p+L);
        if(t==2){ if(c[1]!=0){ws.close();return}
          this.ok=true;this.attesa=2000;this.visti.clear();this.manda(0x82,[0,1,0,...S(this.tema+'/+'),0]);
          this.ping=setInterval(()=>this.manda(0xC0,[]),30000);this.stato(); }
        if(t==3){ let i=2+(c[0]<<8|c[1]);const tema=new TextDecoder().decode(c.slice(2,i));if(qos)i+=2;
          let pl=0,k=1,x;do{x=c[i++];pl+=(x&127)*k;k*=128}while(x&128);i+=pl;
          const nome=tema.split('/').pop();this.visti.add(nome);decifra(this.segreto,tema,c.slice(i)).then(([d,corpo])=>{if(!this.fine)this.ricevi(nome,d,corpo)}).catch(()=>{}) }
      }
    };
  }
  riprova(){if(this.fine)return;clearTimeout(this.tm);this.tm=setTimeout(()=>this.apri(),this.attesa);this.attesa=Math.min(this.attesa*1.7,30000)}
  async pubblica(chi,dati,sec=86400,corpo=new Uint8Array()){if(!this.ok)return;const tema=this.tema+'/'+chi;
    try{const c=await cifra(this.segreto,tema,dati,corpo),t=[...Linea.str(tema),5,2,sec>>>24&255,sec>>>16&255,sec>>>8&255,sec&255],p=new Uint8Array(t.length+c.length);p.set(t);p.set(c,t.length);this.manda(0x31,p)}catch(e){}}
  chiudi(){this.fine=true;clearTimeout(this.tm);try{this.ws.close()}catch(e){}}
}
