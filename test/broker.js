// mini broker MQTT 5 su WebSocket, scritto dalle specifiche, per i test
const http=require('http'),cr=require('crypto'),fs=require('fs');const cl=new Set(),ret=new Map();
const TIPI={'.webmanifest':'application/manifest+json','.png':'image/png','.js':'text/javascript'};
const srv=http.createServer((q,r)=>{const p=q.url.split('?')[0],f=require('path').join(__dirname,'..',p);
  if(p!='/'&&/^\/(sw\.js|manifest\.webmanifest|icone\/[\w-]+\.png)$/.test(p)&&fs.existsSync(f)){r.setHeader('content-type',TIPI[require('path').extname(f)]);return r.end(fs.readFileSync(f))}
  if(p!='/'){r.statusCode=404;return r.end()}
  r.setHeader('content-type','text/html');r.end(fs.readFileSync(__dirname+'/../index.html','utf8').replace('<script>','<script>window.BROKER_TEST=["ws://"+location.host+"/mqtt"];</script><script>'))});
const vl=n=>{const l=[];do{let b=n%128;n>>=7;l.push(n?b|128:b)}while(n);return l};
const frame=b=>{const h=b.length<126?[0x82,b.length]:[0x82,126,b.length>>8,b.length&255];if(b.length>65535)throw Error('frame troppo grande');return Buffer.concat([Buffer.from(h),b])};
srv.on('upgrade',(q,s)=>{if(q.headers['sec-websocket-protocol']!='mqtt')return s.destroy();
 s.write('HTTP/1.1 101 X\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Protocol: mqtt\r\nSec-WebSocket-Accept: '+cr.createHash('sha1').update(q.headers['sec-websocket-key']+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');
 const c={s,sub:null};cl.add(c);s.on('close',()=>cl.delete(c));s.on('error',()=>{});let buf=Buffer.alloc(0);
 const send=(t,b)=>{const p=Buffer.from([t,...vl(b.length),...b]);/* spezza in due frame per provare il riassemblaggio */const k=Math.max(1,Math.min(30000,p.length>>1));for(let i=0;i<p.length;i+=k)s.write(frame(p.slice(i,i+k)))};c.send=send;
 s.on('data',d=>{buf=Buffer.concat([buf,d]);for(;;){if(buf.length<6)return;let n=buf[1]&127,o=2;if(n==126){n=buf.readUInt16BE(2);o=4}else if(n==127){n=Number(buf.readBigUInt64BE(2));o=10}if(buf.length<o+4+n)return;
  const m=buf.slice(o,o+4),p=Buffer.from(buf.slice(o+4,o+4+n)).map((x,i)=>x^m[i%4]),op=buf[0]&15;buf=buf.slice(o+4+n);if(op==8){s.end();return}pkt(p)}});
 const pkt=p=>{let L=0,k=1,i=1,b;do{b=p[i++];L+=(b&127)*k;k*=128}while(b&128);const v=p.slice(i,i+L);if(v.length!=L)console.log('BAD LEN');const t=p[0]>>4;
  if(t==1){if(v.slice(2,6)!='MQTT'||v[6]!=5||v[7]!=2)console.log('BAD CONNECT');if(12+1+0+v.readUInt16BE(11)!=v.length-0)console.log('connect len',v.length,v.readUInt16BE(11));send(0x20,[0,0,3,0x24,1,0x00].slice(0,2).concat([0]))}
  if(t==8){if((p[0]&15)!=2)console.log('BAD SUB flags');const tl=v.readUInt16BE(3);c.sub=v.slice(5,5+tl).toString().replace('/+','/');send(0x90,[v[0],v[1],0,0]);for(const[T,m]of ret)if(T.startsWith(c.sub))send(0x31,m)}
  if(t==3){const tl=v.readUInt16BE(0),T=v.slice(2,2+tl).toString();const pl=v[2+tl];if(pl!=5||v[3+tl]!=2)console.log('BAD PROPS',pl);if(/Marco|"p"/.test(v.slice(3+tl+pl).toString('latin1')))console.log('DATI IN CHIARO');ret.set(T,[...v]);for(const x of cl)if(x.sub&&T.startsWith(x.sub))x.send(0x30,[...v])}
  if(t==12)send(0xD0,[])}});
srv.listen(8123,()=>console.log('ok'));
