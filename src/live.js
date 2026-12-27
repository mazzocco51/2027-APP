/* ===== CLASSIFICA LIVE: piccolo client MQTT 5 su due server pubblici gratuiti.
   Ogni telefono pubblica punti e ultima impresa (scadono dopo 24 ore);
   chi organizza pubblica anche le modifiche alla stanza: nomi e quest aggiunte (scadono dopo 7 giorni). ===== */
const BROKER = window.BROKER_TEST || ['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt'];
class Linea{
  constructor(url,tema,ricevi,stato){Object.assign(this,{url,tema,ricevi,stato,ok:false,attesa:2000,fine:false});this.apri()}
  static str(s){const b=new TextEncoder().encode(s);return[b.length>>8,b.length&255,...b]}
  manda(tipo,corpo){const l=[];let n=corpo.length;do{let b=n%128;n=n>>7;l.push(n?b|128:b)}while(n);
    try{this.ws.send(new Uint8Array([tipo,...l,...corpo]))}catch(e){}}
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
          this.ok=true;this.attesa=2000;this.manda(0x82,[0,1,0,...S(this.tema+'/+'),0]);
          this.ping=setInterval(()=>this.manda(0xC0,[]),30000);this.stato(); }
        if(t==3){ let i=2+(c[0]<<8|c[1]);const tema=new TextDecoder().decode(c.slice(2,i));if(qos)i+=2;
          let pl=0,k=1,x;do{x=c[i++];pl+=(x&127)*k;k*=128}while(x&128);i+=pl;
          try{this.ricevi(tema.split('/').pop(),JSON.parse(new TextDecoder().decode(c.slice(i))))}catch(e){} }
      }
    };
  }
  riprova(){if(this.fine)return;clearTimeout(this.tm);this.tm=setTimeout(()=>this.apri(),this.attesa);this.attesa=Math.min(this.attesa*1.7,30000)}
  pubblica(chi,dati,sec=86400){if(this.ok)this.manda(0x31,[...Linea.str(this.tema+'/'+chi),5,2,sec>>>24&255,sec>>>16&255,sec>>>8&255,sec&255,...new TextEncoder().encode(JSON.stringify(dati))])}
  chiudi(){this.fine=true;clearTimeout(this.tm);try{this.ws.close()}catch(e){}}
}
