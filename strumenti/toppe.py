# Toppe: disegno piatto -> regioni di colore -> filo da ricamo con direzione propria, bordo sopraggitto
import asyncio,re,numpy as np,io
from PIL import Image,ImageFilter
from scipy import ndimage as nd
from playwright.async_api import async_playwright
D=dict(re.findall(r"^ (\w+):'(.*)',$",open('../src/icone.js').read(),re.M))
R,V,O,B,N='#b5141f','#14583a','#f2b632','#f6efdf','#12241b'
def tondo(ico,fondo,m,a):
    g=D[ico].replace('class="a s"',f'fill="{a}" stroke="none"').replace('class="a"',f'fill="{a}"').replace('class="t"',f'fill="none" stroke="{fondo}" stroke-width="1.5"').replace('currentColor',m)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="800" height="800" shape-rendering="crispEdges"><circle cx="50" cy="50" r="46" fill="{fondo}"/><g transform="translate(50 50) scale(3) translate(-12 -12)" fill="{m}">{g}</g></svg>'
F='font-family="Archivo Black"'
scudo=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 330" width="1200" height="1320" shape-rendering="crispEdges"><defs><clipPath id="k"><path d="M26 12H274Q288 12 288 26V222Q288 250 262 262L150 318L38 262Q12 250 12 222V26Q12 12 26 12Z"/></clipPath></defs>
<g clip-path="url(#k)"><rect width="300" height="330" fill="{R}"/><path d="M0 0H300V132H0z" fill="{V}"/>
<path d="M0 128H300V136H0zM0 212H300V220H0z" fill="{O}"/>
<path d="M150 30l25 31h-13l23 27h-14l26 30H103l26-30h-14l23-27h-13zM144 116h12v12h-12z" fill="{B}"/>
<path d="M150 19l3.500 8 9 1-7 6 2 9-7.500-5-7.500 5 2-9-7-6 9-1z" fill="{O}"/>
<g fill="{O}">{"".join(f'<path d="M{x} {y}l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/>' for x,y in((52,34),(248,34),(74,84),(226,84),(36,92),(264,92)))}</g>
<text x="150" y="199" text-anchor="middle" {F} font-size="76" textLength="244" lengthAdjust="spacingAndGlyphs" fill="{B}">BOTTI</text>
<text x="150" y="254" text-anchor="middle" {F} font-size="31" textLength="176" lengthAdjust="spacingAndGlyphs" fill="{O}">2026-27</text>
<path d="M150 266l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="{B}"/></g></svg>'''
SVG={'t-quest':tondo('quest',O,N,R),'t-album':tondo('album',R,B,V),'t-missione':tondo('missione',N,O,R),'t-classifica':tondo('classifica',V,O,B),'t-stanza':tondo('stanza',B,V,R),'scudo':scudo}
rs=np.random.default_rng(3)
def ricama(im,passo,orlo,colorlo):
    A=np.asarray(im).astype(float);al=A[...,3]>128;h,w=al.shape;yy,xx=np.mgrid[0:h,0:w]
    pal=[tuple(int(c[i:i+2],16) for i in(1,3,5)) for c in(R,V,O,B,N)];dist=np.stack([np.abs(A[...,:3]-p).sum(-1) for p in pal],-1);q=dist.argmin(-1);out=np.zeros((h,w,3))
    peri=nd.distance_transform_edt(al)
    fondo=np.bincount(q[al]).argmax();j=nd.gaussian_filter(rs.standard_normal((h,w)),2.2);j/=j.std()
    for k in range(len(pal)):
        m=(q==k)&al
        if not m.any():continue
        lab,nl=nd.label(m)
        for L in range(1,nl+1):
            z=lab==L;ar=z.sum()
            if ar<60:out[z]=pal[k];continue
            ys,xs=np.nonzero(z);d=nd.distance_transform_edt(z);mx=d.max()
            grande=ar>.10*w*h
            if grande: # fondo: spigato fitto
                t=(xx*.72+yy*.72)/passo;u=(xx*.72-yy*.72)/(passo*5)
                l=.86+.12*np.sin(2*np.pi*t)+.05*np.sin(2*np.pi*(u+np.floor(t)*.33))
            else: # punto pieno: fili di traverso alla forma, lucidi al centro
                c=np.cov(xs,ys) if len(xs)>9 else np.eye(2);ev,E=np.linalg.eigh(c);v=E[:,1] if ev[1]>1.35*ev[0] else np.array([.94,.34])
                t=(xx*v[0]+yy*v[1]+j*.5)/passo;l=.80+.19*np.sin(2*np.pi*t)
                l=l*(.74+.42*np.clip(d/min(mx,passo*3.2),0,1)**.6)
            out[z]=(np.array(pal[k])*(l[...,None]+j[...,None]*.02))[z]
            if not grande:
                som=nd.gaussian_filter(z.astype(float),passo*.55);  # ombra del rilievo attorno al ricamo
                s2=np.roll(som,(int(passo*.6),int(passo*.4)),(0,1));mk=al&~z;out[mk]*=(1-.42*np.clip(s2[mk]-.05,0,1))[...,None]
    # orlo a sopraggitto: fili radiali attorno al contorno
    big=nd.distance_transform_edt(~al);bordo=((~al)&(big<orlo*.45))|(al&(peri<orlo*.55));s=np.where(al,-peri,big);gy,gx=np.gradient(nd.gaussian_filter(s,3))
    cy,cx=h/2,w/2;per=np.arctan2(yy-cy,xx-cx)*np.hypot(yy-cy,xx-cx).mean()
    corda=(xx*-gy+yy*gx) # lungo il contorno
    # ascissa curvilinea approssimata con l'angolo, adatta a forme convesse
    t=per*1.12/(passo*1.55);cs=np.clip((s+orlo*.05)/(orlo*.5),-1,1)
    l=(.62+.50*np.sqrt(1-cs**2))*(.84+.20*np.sin(2*np.pi*(t+cs*.35)))
    co=np.array([int(colorlo[i:i+2],16) for i in(1,3,5)]);out[bordo]=(co*l[...,None])[bordo]
    tutto=al|bordo;al2=nd.gaussian_filter(tutto.astype(float),1.2)
    return Image.fromarray(np.dstack([out.clip(0,255),al2*255]).astype('uint8'),'RGBA')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(channel='chrome');g=await b.new_page(viewport={'width':1300,'height':1420})
    for n,s in SVG.items():
      await g.set_content(f'<body style="margin:40px;background:transparent">{s}</body>');await g.wait_for_timeout(150)
      im=Image.open(io.BytesIO(await g.screenshot(omit_background=True))).convert('RGBA');W=1200 if n=='scudo' else 800;H=1320 if n=='scudo' else 800
      im=im.crop((0,0,W+80,H+80));r=ricama(im,9 if n=='scudo' else 17,46 if n=='scudo' else 62,{'scudo':N,'t-stanza':R,'t-quest':N}.get(n,O if n!='t-missione' else R))
      bx=r.getbbox();r=r.crop(bx);k=(520 if n=='scudo' else 168)/max(r.size);r=r.resize((round(r.width*k),round(r.height*k)),Image.LANCZOS);r.save(f'../src/materiali/{n}.webp',quality=72,alpha_quality=70,method=6);print(n,r.size)
    await b.close()
asyncio.run(main())
