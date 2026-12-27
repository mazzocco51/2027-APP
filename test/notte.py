# Avvia prima: node test/broker.js. Serve: pip install playwright e Google Chrome.
import os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'schermate');os.makedirs(OUT,exist_ok=True)
import asyncio,re,sys,datetime
from playwright.async_api import async_playwright
U='http://localhost:8123/'
NOMI=['Marco','Giulia','Alessandro','Sara','Pippo','Marta','Tommaso','Bea','Luca','Chiara','Dario','Elena','Fede','Irene','Nico','Olga','Paolo','Rita','Simo','Vale']
T=datetime.datetime
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(channel='chrome',args=['--no-proxy-server'])
    errs=[]
    async def tel(url,t,w=390,h=780):
      c=await b.new_context(viewport={'width':w,'height':h},locale='it-IT',timezone_id='Europe/Rome',device_scale_factor=1)
      pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'ERR_' not in m.text else None)
      await pg.route('**/fonts.g*',lambda r:r.abort())
      await pg.clock.install(time=t);await pg.goto(url);return pg
    t0=T(2026,12,31,20,30)
    h=await tel(U,t0);await h.screenshot(path=OUT+'/1casa.png')
    await h.click('text=Crea la stanza');await h.fill('#nomi','\n'.join(NOMI));await h.screenshot(path=OUT+'/2crea.png')
    await h.click('text=Crea e ottieni');inv=await h.input_value('#inv');print('lungh. invito',len(inv));await h.screenshot(path=OUT+'/3invito.png')
    await h.click('text=Avanti');await h.click('button:text-is("Marco")');await h.wait_for_timeout(300);await h.screenshot(path=OUT+'/4prima.png')
    tels=[h]
    for i,n in enumerate(NOMI[1:]):
      g=await tel(inv,t0);
      if i==5: await g.wait_for_timeout(700);await g.screenshot(path=OUT+'/5chi.png')
      await g.locator('.nomi button',has_text=re.compile('^'+n)).click();tels.append(g)
    async def avanti(ms):
      for g in tels: await g.clock.run_for(ms)
    async def vai(t):
      for g in tels: await g.clock.set_fixed_time(t);await g.evaluate("0")
      for g in tels: await g.clock.run_for(600)
    await vai(T(2026,12,31,21,4,5));await h.wait_for_timeout(300)
    tit=[await g.inner_text('h2') for g in tels];print('stessa quest:',set(tit))
    ru=[]
    for g in tels:
      await g.click('[data-a=mostra]');ru.append(await g.inner_text('.ruolo strong'))
    print('ruoli:',ru);await h.screenshot(path=OUT+'/6quest.png')
    for i,g in enumerate(tels):
      await g.click('text=Ci siamo trovati' if i%3 else 'text=Mai trovati')
    await h.wait_for_timeout(500);await vai(T(2026,12,31,21,4,20));
    await h.click('nav >> text=Classifica');await h.wait_for_timeout(300);await h.clock.run_for(500);await h.screenshot(path=OUT+'/7class.png');print(await h.inner_text('main p'), await h.locator('.cl li').count())
    await h.click('nav >> text=Missione');await h.click('[data-a=mostra]');await h.screenshot(path=OUT+'/8mis.png')
    await h.click('text=Riuscita >> nth=0');await h.screenshot(path=OUT+'/8b.png')
    await h.click('nav >> text=Stanza');await h.screenshot(path=OUT+'/9stanza.png');await h.click('nav >> text=Quest')
    # tutta la notte: 20 telefoni, titolo uguale ovunque
    div=0;visti=[]
    x=T(2026,12,31,21,6)
    while x<T(2027,1,1,3,2):
      await asyncio.gather(*[g.clock.set_fixed_time(x) for g in tels[:6]]);await asyncio.gather(*[g.clock.run_for(600) for g in tels[:6]])
      k=[await g.evaluate("document.body.dataset.s=='quest'?document.querySelector('article h2').textContent:document.body.dataset.s") for g in tels[:6]]
      if len(set(k))>1: div+=1;print(x,k)
      if not visti or visti[-1]!=k[1]:
        visti.append(k[1])
        nm={'attesa':'a','conto':'b','auguri':'c','fine':'d'}.get(k[1])
        reg=await tels[1].locator('.reg').count()
        if nm: await tels[1].screenshot(path=f'{OUT}/n_{nm}{reg}.png')
        elif await tels[1].locator('.tocca').count() or 'squadre' in k[1]: await tels[1].screenshot(path=OUT+'/n_tocca.png')
      ov=await tels[1].evaluate("document.querySelector('main').scrollWidth>document.querySelector('main').clientWidth")
      if ov: print('trabocca',k[1])
      x+=datetime.timedelta(seconds=50)
    print('divergenze',div,'fasi',len(visti));print(visti)
    # ricarica + telefono nuovo recupera i punti
    p0=await h.inner_text('#punti');await h.reload();await h.wait_for_timeout(300);print('dopo ricarica',p0,'->',await h.inner_text('#punti'))
    n=await tel(inv,T(2026,12,31,21,20));await n.wait_for_timeout(500);await n.clock.run_for(500);await n.locator('.nomi button',has_text=re.compile('^Marco')).click();print('telefono nuovo',await n.inner_text('#punti'))
    # prova rapida
    d=await tel(U,T(2026,12,27,16,0),360,640);await d.click('text=Prova da solo');
    for _ in range(6):
      await d.clock.run_for(1500)
      if await d.locator('text=Estrai adesso').count(): await d.click('text=Estrai adesso');await d.clock.run_for(1500)
      print('prova:',await d.inner_text('h2'));await d.clock.run_for(37000)
    await d.screenshot(path=OUT+'/d.png')
    print('errori JS',errs);await b.close()
asyncio.run(main())
