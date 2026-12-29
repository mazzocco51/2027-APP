# Botti

Un album di Capodanno da riempire in gruppo. Ognuno apre la pagina sul proprio telefono e, a orari a sorpresa, la stessa quest esce su tutti: quasi sempre una foto o un video da fare insieme. Ne esce una ogni 30-40 minuti e ci sono 30 minuti per farla. Ogni foto diventa un francobollo numerato, con il timbro dell'ora. I nomi dei numeri vengono dalla smorfia napoletana.

## Giocare

1. Una persona apre la pagina, preme **Crea la stanza** e inserisce nomi, orario e ritmo.
2. Manda l'invito agli altri, che lo aprono e scelgono il proprio nome.
3. Persone, punti e quest si modificano da **Stanza → Modifica**, anche a serata iniziata.

Le copie grandi delle foto restano sul telefono di chi le scatta: salvatele dall'album prima di chiudere la serata.

Con lo schermo bloccato la sirena non suona: conviene tenere un telefono in carica, collegato alla cassa e con la pagina aperta.

## Mettere online

Basta un hosting di pagine statiche con https, per esempio GitHub Pages. Servono `index.html`, `manifest.webmanifest`, `sw.js` e la cartella `icone`.

## Installarla come app

Dal link sul web, senza store. Su Android: **Installa l'app sul telefono** nella schermata iniziale. Su iPhone: Safari, Condividi, **Aggiungi alla schermata Home**, poi dentro l'app **Ho un invito** e si incolla il link.

## Album finale

Dalla scheda Album, **Genera l'album finale** crea un PDF in formato A4 e un'immagine PNG.

## Modificare

| File | Contenuto |
| --- | --- |
| `src/contenuti.js` | Quest, missioni segrete e penitenze |
| `src/motore.js` | Programma della serata, ruoli, inviti e modifiche |
| `src/live.js` | Collegamento tra i telefoni |
| `src/album.js` | Francobolli, timbri, foto e immagine finale |
| `src/finale.js` | PDF, PNG e installazione |
| `src/app.js` | Schermate e pulsanti |
| `src/icone.js` | Icone disegnate per l'app |
| `src/testa.html` | Struttura della pagina e grafica |
| `src/moto.js` | Movimenti tra una schermata e l'altra |
| `src/disegni.js` | Illustrazioni dei francobolli, una scena per quest |
| `src/materiali/` | Feltro, carta, maglia e toppe ricamate, generati da `strumenti/` |
| `src/caratteri/` | Caratteri, con le licenze accanto |

`index.html` è generato: modifica i file in `src/`, poi esegui `node build.js`.

## Come si sincronizzano i telefoni

Non c'è un server dell'app. L'invito contiene nomi, orari e un codice casuale: da questi ogni telefono ricava lo stesso programma. Classifica, modifiche e copie piccole delle foto passano da due server MQTT pubblici e gratuiti (HiveMQ ed EMQX), cifrate con una chiave che sta solo nell'invito. Chi ha l'invito vede tutto, quindi mandatelo solo a chi partecipa. I dati scadono da soli: punteggi dopo 24 ore, foto dopo 3 giorni, modifiche alla stanza dopo 7.

## Test

```
npm test
```

Controlla migliaia di serate simulate. Per le prove nel browser avvia `node test/broker.js`, poi `python test/notte.py` (20 telefoni), `python test/editor.py` o `python test/foto.py cartella_con_jpg`.
