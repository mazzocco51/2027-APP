import numpy as np
from PIL import Image,ImageFilter,ImageDraw
rs=np.random.default_rng(7)
def rumore(n,f0,f1,ang=None,an=1):
    F=np.fft.fft2(rs.standard_normal((n,n)));k=np.fft.fftfreq(n)*n;X,Y=np.meshgrid(k,k)
    if ang is not None:
        c,s=np.cos(ang),np.sin(ang);R=np.hypot((X*c+Y*s)*an,(-X*s+Y*c))
    else:R=np.hypot(X,Y)
    F*=np.exp(-((R-f0)/f1)**2);z=np.real(np.fft.ifft2(F));return z/z.std()
n=384
# feltro: fibre corte in più direzioni + macchie larghe; esce come chiaro/scuro trasparente, si posa su qualsiasi colore
f=sum(rumore(n,30,70,a,5) for a in np.arange(0,3.14,.45))/2.6+.35*rumore(n,150,60)+.16*rumore(n,3,5)
f=np.clip(f*.34,-1,1);a=np.where(f>0,f*36,-f*66).astype('uint8');g=np.where(f>0,255,0).astype('uint8')
Image.fromarray(np.dstack([g,g,g,a]),'RGBA').resize((240,240),Image.LANCZOS).save('../src/materiali/feltro.webp',quality=20,alpha_quality=30,method=6)
# carta: grana fine, qualche fibra
p=.8*rumore(n,60,60)+.7*rumore(n,0,14)+.5*rumore(n,0,60,.3,5);p=np.clip(247+p*3.4,0,255)
Image.fromarray(np.dstack([p,p-1.5,p-5]).clip(0,255).astype('uint8')).resize((288,288),Image.LANCZOS).save('../src/materiali/carta.webp',quality=55,method=6)
# maglia: ogni quadretto è un punto a V
righe="""################|................|#...#...#...#...|.#.#.#.#.#.#.#.#|..#...#...#...#.|................|.......#........|......###.......|.....#####...#..|....#######.....|......###.......|.....#####...#..|....#######.....|...#########....|.......#.......#|................|..#...#...#...#.|.#.#.#.#.#.#.#.#|#...#...#...#...|................|################""".split('|')
W,H=26,22;im=np.zeros((len(righe)*H,16*W,3));yy,xx=np.mgrid[0:len(righe)*H,0:16*W]
cx=xx%W;gx=np.abs(cx-W/2+.5)/(W/2);yo=(yy+gx*H*.92)            # le due gambe del punto scendono verso il centro
r=np.floor(yo/H).astype(int)%len(righe);c=xx//W;u=(yo%H)/H
filo=np.sin(np.pi*np.clip((u-.02)/.96,0,1))**.55*np.sin(np.pi*np.clip(gx*.94+.05,0,1))**.38
tors=.09*np.sin(2*np.pi*(u*2.2+gx*1.7))
M=np.array([[ch=='#' for ch in l] for l in righe])[r,c]
A=np.array([246,238,222.]);B=np.array([178,20,32.])
col=np.where(M[...,None],A,B);lum=(.34+.70*filo+tors*filo)+rs.standard_normal(filo.shape)*.022
im=np.clip(col*lum[...,None]+np.maximum(0,filo-.86)[...,None]*110,0,255).astype('uint8')
Image.fromarray(im).resize((16*W//1,len(righe)*H//1)).resize((320,355),Image.LANCZOS).save('../src/materiali/maglia.webp',quality=62,method=6)
