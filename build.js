// Unisce i file di src/ in un unico index.html. Uso: node build.js
const fs = require('fs'), path = require('path');
const via = (...p) => path.join(__dirname, 'src', ...p), leggi = f => fs.readFileSync(via(f), 'utf8'), b64 = (...p) => fs.readFileSync(via(...p)).toString('base64');
const CARATTERI = { Anton: 'anton', Larga: 'larga', Testata: 'testata', Tonda: 'tonda', Slab: 'slab', Incisa: 'incisa', Roboto: 'roboto' };
const facce = Object.entries(CARATTERI).map(([n, f]) => `@font-face{font-family:${n};${n === 'Roboto' ? 'font-weight:400 800;' : ''}font-display:block;src:url(data:font/woff;base64,${b64('caratteri', f + '.woff')}) format("woff")}`).join('\n');
const materiali = fs.readdirSync(via('materiali')).map(f => ` '${f.replace('.webp', '')}':'data:image/webp;base64,${b64('materiali', f)}',\n`).join('');
const js = ['icone.js', 'contenuti.js', 'motore.js', 'live.js', 'disegni.js', 'album.js', 'finale.js', 'moto.js', 'app.js'].map(leggi).join('');
fs.writeFileSync(path.join(__dirname, 'index.html'), leggi('testa.html').replace('/*CARATTERI*/', () => facce) + `<script>\n{\nconst MATERIALI = {\n${materiali}};\n${js}}\n</script></body></html>\n`);
console.log('index.html aggiornato,', Math.round(fs.statSync(path.join(__dirname, 'index.html')).size / 1024), 'KB');
