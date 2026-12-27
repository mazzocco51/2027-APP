# Botti

Le side quest di Capodanno. Ognuno apre la pagina sul proprio telefono e durante la serata, a orari a sorpresa, la stessa quest esce su tutti: sfide, squadre, ruoli segreti, foto, sorsi e punti.

## Giocare

1. Una persona apre la pagina, preme **Crea la stanza** e inserisce nomi, orario e ritmo.
2. Manda l'invito agli altri, che lo aprono e scelgono il proprio nome.
3. Persone, punti e quest si modificano da **Stanza → Modifica**, anche a serata iniziata.

Con lo schermo bloccato la sirena non suona: conviene tenere un telefono in carica, collegato alla cassa e con la pagina aperta.

## Mettere online

L'app è tutta in `index.html`: basta un qualsiasi hosting di pagine statiche, per esempio GitHub Pages.

## Modificare

| File | Contenuto |
| --- | --- |
| `src/contenuti.js` | Quest, missioni segrete e penitenze |
| `src/motore.js` | Programma della serata, ruoli, inviti e modifiche |
| `src/live.js` | Collegamento tra i telefoni |
| `src/app.js` | Schermate e pulsanti |
| `src/testa.html` | Struttura della pagina e grafica |

`index.html` è generato: modifica i file in `src/`, poi esegui `node build.js`.

## Come si sincronizzano i telefoni

Non c'è un server dell'app. L'invito contiene nomi, orari e un codice casuale: da questi ogni telefono ricava lo stesso programma. Classifica e modifiche passano da due server MQTT pubblici e gratuiti (HiveMQ ed EMQX). Chi conosce il codice della stanza può leggerle, quindi non usate dati personali: bastano i soprannomi. I punteggi scadono dopo 24 ore, le modifiche alla stanza dopo 7 giorni.

## Test

```
npm test
```

Controlla migliaia di serate simulate. Per le prove nel browser avvia `node test/broker.js`, poi `python test/notte.py` (20 telefoni) o `python test/editor.py`.
