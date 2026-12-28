// Unisce i file di src/ in un unico index.html. Uso: node build.js
const fs = require('fs'), path = require('path');
const leggi = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const js = ['icone.js', 'contenuti.js', 'motore.js', 'live.js', 'album.js', 'finale.js', 'app.js'].map(leggi).join('');
const font = f => fs.readFileSync(path.join(__dirname, 'src', f)).toString('base64');
fs.writeFileSync(path.join(__dirname, 'index.html'), leggi('testa.html').replace('FONT_CIFRE', font('cifre.woff')).replace('FONT_ROBOTO', font('roboto.woff')).replace('FONT_ANTON', font('anton.woff')) + '<script>\n{\n' + js + '}\n</script></body></html>\n');
console.log('index.html aggiornato');
