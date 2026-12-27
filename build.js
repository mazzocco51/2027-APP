// Unisce i file di src/ in un unico index.html. Uso: node build.js
const fs = require('fs'), path = require('path');
const leggi = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const js = ['contenuti.js', 'motore.js', 'live.js', 'app.js'].map(leggi).join('');
fs.writeFileSync(path.join(__dirname, 'index.html'), leggi('testa.html') + '<script>\n{\n' + js + '}\n</script></body></html>\n');
console.log('index.html aggiornato');
