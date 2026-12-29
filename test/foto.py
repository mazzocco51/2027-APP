# Prova dell'album: foto da più telefoni, cifratura, rimozione, ricarica. Avvia prima: node test/broker.js. Uso: python test/foto.py cartella_con_jpg
import asyncio,os,re,sys,datetime,glob
from playwright.async_api import async_playwright
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'schermate');os.makedirs(OUT,exist_ok=True)
U='http://localhost:8123/';T=datetime.datetime;F=sorted(glob.glob(sys.argv[1]+'/*.jpg'));V=glob.glob(sys.argv[1]+'/*.mp4')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(channel='chrome');errs=[];ctx=[]
    async def tel(url,t):
      c=await b.new_context(viewport={'width':390,'height':780},locale='it-IT',timezone_id='Europe/Rome',accept_downloads=True);ctx.append(c);g=await c.new_page();g.set_default_timeout(8000);g.on('pageerror',lambda e:errs.append(str(e)));await g.clock.install(time=t);await g.goto(url);return g
    async def su(*g):
      for _ in range(3):
        for x in g: await x.clock.run_for(500);await x.wait_for_timeout(90)
    async def scatta(g,f):
      async with g.expect_file_chooser() as fc: await g.locator('[data-a=scatta]').first.click()
      await (await fc.value).set_files(f);await g.wait_for_selector('.grandeB',timeout=15000);await g.wait_for_timeout(500);await su(g)
    h=await tel(U,T(2026,12,31,20,50));await h.wait_for_timeout(900);await h.screenshot(path=OUT+'/a_casa.png');print('la prima schermata scorre:',await h.evaluate("(m=>{m.scrollTop=9999;const y=m.scrollTop;m.scrollTop=0;return y>0||m.scrollHeight<=innerHeight})(document.querySelector('main'))"))
    await h.click('text=Crea la stanza');await h.fill('#nomi','Marco\nGiulia\nAle\nSara\nPippo\nMarta');await h.click('text=Crea e ottieni');inv=await h.input_value('#inv');await h.click('text=Avanti');await h.click('button:text-is("Marco")')
    g=await tel(inv,T(2026,12,31,20,50));await g.locator('main .nomi button',has_text='Giulia').click();await su(h,g);await h.screenshot(path=OUT+'/a_prima.png')
    prog=await h.evaluate("document.body.dataset.s");x=T(2026,12,31,21,4,2);k=0;primo=True;fatte=0
    while fatte<6:
      for q in (h,g): await q.clock.set_fixed_time(x);await q.clock.run_for(600)
      if await h.evaluate("document.body.dataset.s=='quest'"):
        await h.wait_for_timeout(300);await h.screenshot(path=f'{OUT}/a_q{fatte}.png')
        if await g.locator('[data-a=scatta]').count():
          await scatta(g,V[0] if V and fatte==1 else F[k%len(F)]);k+=1
          if primo:await g.screenshot(path=OUT+'/a_timbrata.png')
          if fatte%2==0:
            await scatta(h,F[k%len(F)]);k+=1
          await su(h,g)
        fatte+=1;primo=False;await g.click('nav >> text=Quest');await h.click('nav >> text=Quest');x+=datetime.timedelta(minutes=31)
      else: x+=datetime.timedelta(seconds=40)
    while await h.evaluate("document.body.dataset.s=='quest'"):
      x+=datetime.timedelta(seconds=60)
      for q in (h,g): await q.clock.set_fixed_time(x);await q.clock.run_for(600)
    await h.wait_for_timeout(600);await h.screenshot(path=OUT+'/a_attesa.png')
    for q in (h,g): await q.click('nav >> text=Album')
    await su(h,g);await h.wait_for_timeout(1500);await h.screenshot(path=OUT+'/a_album.png')
    print('album Marco:',await h.inner_text('main h2'),'| album Giulia:',await g.inner_text('main h2'),'| punti',await h.inner_text('#punti'),await g.inner_text('#punti'))
    n=await tel(inv,x);await n.wait_for_timeout(800);await su(n);await n.locator('main .nomi button',has_text='Sara').click();await n.click('nav >> text=Album');await su(n);print('arrivata tardi vede:',await n.inner_text('main h2'))
    # chi guarda l'album ci resta quando esce una quest nuova, e non torna in cima
    await h.evaluate("document.querySelector('main').scrollTop=260")
    y=x
    while not await h.locator('#barra').is_visible():
      y+=datetime.timedelta(seconds=40);await h.clock.set_fixed_time(y);await h.clock.run_for(600)
    print('quest nuova mentre guardo l’album:',await h.evaluate("[document.body.dataset.s,document.querySelector('main').scrollTop]"),'|',await h.inner_text('#barraT'));await h.screenshot(path=OUT+'/a_barra.png')
    await h.click('#barra');print('toccando la barra:',await h.evaluate("document.body.dataset.s"),await h.inner_text('article h2'));await h.click('nav >> text=Album');await h.clock.run_for(600);print('poi:',await h.inner_text('#barraT'))
    print('foto doppie:',await h.locator('.quante').count())
    await h.locator('main .slot:has(.quante)').first.click();await h.wait_for_timeout(500);await h.screenshot(path=OUT+'/a_dettaglio.png');print(await h.inner_text('main p.nota >> nth=0'))
    await h.click('text=Torna all’album');await h.click('text=Genera l’album finale');await h.wait_for_selector('text=Scarica il PDF',timeout=60000);print(await h.locator('main .pila button').all_inner_texts())
    for q,e in (('Scarica il PDF','pdf'),('Scarica l’immagine','png')):
      async with h.expect_download() as d: await h.click('text='+q)
      print((await d.value).suggested_filename);await (await d.value).save_as(OUT+'/finale.'+e)
    # togliere una foto la toglie a tutti
    await g.locator('main .slot:has(.bollo)').first.click();await g.click('text=Togli dall’album');await su(g,h,n);await g.click('nav >> text=Album');await n.click('nav >> text=Album');await su(n,g);print('dopo la rimozione:',await g.inner_text('#punti'),'|',await n.inner_text('main h2'),'doppie viste da Sara',await n.locator('.quante').count())
    a=await g.inner_text('#punti');await g.reload();await g.wait_for_timeout(700);await su(g);print('ricarica',a,'->',await g.inner_text('#punti'))
    z=await tel(inv,x);await z.wait_for_timeout(800);await su(z);await z.locator('main .nomi button',has_text='Giulia').click();await su(z);print('telefono nuovo di Giulia:',await z.inner_text('#punti'))
    # inviti diversi non leggono i dati
    print('errori JS',errs);await b.close()
asyncio.run(main())
