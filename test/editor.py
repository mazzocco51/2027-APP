# Avvia prima: node test/broker.js. Serve: pip install playwright e Google Chrome.
import os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'schermate');os.makedirs(OUT,exist_ok=True)
import asyncio,datetime
from playwright.async_api import async_playwright
U='http://localhost:8123/';T=datetime.datetime
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(channel='chrome',args=['--no-proxy-server']);errs=[]
    async def tel(url,t,w=390):
      c=await b.new_context(viewport={'width':w,'height':780},locale='it-IT',timezone_id='Europe/Rome');pg=await c.new_page();pg.set_default_timeout(6000)
      pg.on('pageerror',lambda e:errs.append(str(e)));await pg.route('**/fonts.g*',lambda r:r.abort());await pg.clock.install(time=t);await pg.goto(url);return pg
    async def su(*g):
      for x in g: await x.clock.run_for(900);await x.wait_for_timeout(120)
      for x in g: await x.clock.run_for(900)
    async def vai(t,*g):
      for x in g: await x.clock.set_fixed_time(t)
      await su(*g)
    h=await tel(U,T(2026,12,31,20,30),360);await h.click('text=Crea la stanza');await h.fill('#nomi','Marco\nGiulia\nAle\nSara\nPippo\nMarta');await h.click('text=Crea e ottieni')
    inv=await h.input_value('#inv');await h.click('text=Avanti');await h.click('button:text-is("Marco")')
    g=await tel(inv,T(2026,12,31,20,30));await g.locator('main .nomi button',has_text='Giulia').click()
    a=await tel(inv,T(2026,12,31,20,30));await a.locator('main .nomi button',has_text='Ale').click();await su(h,g,a)
    # prima della festa: persone
    await h.click('nav >> text=Stanza');await h.screenshot(path=OUT+'/e0.png');cod=await h.inner_text('main p.nota b');await h.click('text=Modifica persone')
    await h.fill('#np','Tommi, Bea');await h.click('text=Aggiungi >> nth=-1');await h.wait_for_timeout(200);await h.screenshot(path=OUT+'/e1.png')
    await h.locator('li:has(#nome3) button').click();await su(h,g,a)
    n=await tel(inv,T(2026,12,31,20,31));await n.wait_for_timeout(600);await su(n);print('nuovo arrivato vede:',await n.locator('main .nomi button').all_inner_texts());await n.locator('main .nomi button',has_text='Tommi').click()
    P=(h,g,a,n)
    # nuova quest
    await h.click('.sez >> text=Quest');await h.click('text=Scrivi una nuova');await h.fill('#ft','Il <b>limone</b>');await h.fill('#fx','');await h.click('text=Salva la quest');print('errore atteso:',await h.inner_text('#ef'))
    await h.click('.ins button >> nth=0');await h.locator('#fx').press_sequentially(' mangia un limone davanti a ');await h.click('.ins button >> nth=1');await h.screenshot(path=OUT+'/e2.png');await h.click('text=Salva la quest');await su(*P)
    await h.screenshot(path=OUT+'/e3.png')
    # festa iniziata
    await vai(T(2026,12,31,21,4,3),*P);print('quest 1:',[await x.inner_text('article h2') for x in P[1:]], '| organizzatore resta in:',await h.evaluate('document.body.dataset.s'))
    await g.click('text=Fatta >> nth=0');await su(*P)
    await h.click('.sez >> text=Punti');await su(h);print('Giulia in editor:',await h.input_value('#pt1'));await h.locator('li:has(#pt1) button >> nth=1').click();await h.fill('#pt4','9');await h.press('#pt4','Tab');await su(*P);await h.screenshot(path=OUT+'/e4.png')
    print('Giulia vede',await g.inner_text('#punti'));await g.click('nav >> text=Classifica');await su(g);print('classifica di Giulia:',(await g.inner_text('.cl')).replace('\n',' | '))
    # lancio della quest nuova
    await h.click('.sez >> text=Quest');await h.click('summary >> nth=0');await h.screenshot(path=OUT+'/e5.png');await h.click('text=Estraila adesso >> nth=0');await vai(T(2026,12,31,21,4,8),*P)
    print('Giulia resta in classifica:',await g.evaluate('document.body.dataset.s'),'|',await g.inner_text('#barraT'));await g.click('#barra')
    print('lanciata:',[await x.inner_text('article h2') for x in P]);print(await g.inner_text('article p.grande'));await g.screenshot(path=OUT+'/e6.png')
    # togli Ale a serata in corso
    await h.click('nav >> text=Stanza');await h.click('text=Modifica persone');await h.locator('li:has(#nome2) button').click();await su(*P);print('Ale vede:',(await a.inner_text('main'))[:90].replace('\n',' '))
    # aiutante
    await g.click('nav >> text=Stanza');await g.fill('#cod','0000');await g.click('text=Sblocca');print(await g.inner_text('#codn'));await g.fill('#cod',cod);await g.click('text=Sblocca');await g.click('text=Modifica persone');await g.click('.sez >> text=Quest')
    await g.fill('#cerca','torre');print('ricerca:',await g.locator('#cat details:visible').count());await g.click('#cat details:visible summary');await g.click('#cat details:visible >> text=Togli');await su(*P)
    await g.click('text=Chiudi la quest in corso');await su(*P);await n.wait_for_timeout(300);await su(n);print('dopo chiusura:',await n.evaluate('document.body.dataset.s'))
    await h.click('.sez >> text=Quest');print(await h.inner_text('h3 >> nth=1'))
    # notte intera: restano sincronizzati
    await g.click('nav >> text=Quest');await h.click('nav >> text=Quest');x=T(2026,12,31,21,6);div=0;tot=set()
    while x<T(2027,1,1,3,1):
      for q in (h,g,n): await q.clock.set_fixed_time(x);await q.clock.run_for(400)
      k=[await q.evaluate("document.body.dataset.s=='quest'?document.querySelector('article h2').textContent:document.body.dataset.s") for q in (h,g,n)]
      if len(set(k))>1:div+=1;print(x,k)
      tot.add(k[0]);x+=datetime.timedelta(seconds=70)
    print('divergenze',div,'stati diversi',len(tot),'| torre uscita:','La torre' in tot)
    pp=await h.inner_text('#punti');await h.reload();await h.wait_for_timeout(300);print('ricarica',pp,'->',await h.inner_text('#punti'))
    print('errori JS',errs);await b.close()
asyncio.run(main())
