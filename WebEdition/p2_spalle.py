"""Parte 2, scenetta 16: Jonny seduto accanto alla bambina col costume dell'albatros (nel disegno di partenza ha il cappello).

La testa e' quella di cos_0.png, di profilo; le penne della schiena sono disegnate qui; mani, calzoni e stivale restano quelli dipinti.
Griglia 400x300 come p2_lanterne.py. Uso: python3 p2_spalle.py ; scrive play/assets/p2_spalle.webp e stampa SPALLE_L (parte2_lanterne.js).
"""
import json, math, re
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
PLAY = Path(__file__).parent/'play'
COS = '/mnt/project-files/parte-2/seconda-pistola-mantello/sorgenti/cos_0.png'
SC=(35,22,58);B=[(246,236,238),(214,198,218),(160,142,184)];BL=[(96,176,238),(52,124,206),(34,78,150)];RO=[(214,70,48),(160,38,40),(255,206,110)]
IN=(136,116,168)
def penna(im,x,y,a,l,w,blu): # attaccata in x,y, punta verso a (gradi, 90=giu')
    K=4;d=ImageDraw.Draw(im);ca,sa=math.cos(math.radians(a)),math.sin(math.radians(a))
    def forma(l,w):
        q=[]
        for s in (1,-1):
            p=[(t,s*w/2*math.sin(math.pi*min(1,(t*.92+.12))**.8)) for t in np.linspace(0,1,9)]
            q+=p if s==1 else p[::-1]
        return [(x+t*l*ca-o*sa,y+t*l*sa+o*ca) for t,o in q]
    m0=Image.new('L',(im.width*K,im.height*K));ImageDraw.Draw(m0).polygon([(u*K,v*K) for u,v in forma(l+1.2,w+1.9)],fill=255)
    m1=Image.new('L',m0.size);ImageDraw.Draw(m1).polygon([(u*K,v*K) for u,v in forma(l,w)],fill=255)
    f=lambda m:np.array(m.resize(im.size,Image.BOX))>127
    A=np.array(im);M0,M1=f(m0),f(m1);A[M0]=(*IN,255)
    yy,xx=np.indices(M1.shape);t=((xx-x)*ca+(yy-y)*sa)/l;o=(-(xx-x)*sa+(yy-y)*ca)/w
    ton=np.where(np.abs(o)<.09,1,np.where(o<0,1,0))
    ton=np.where(t<.22,2,ton)
    c=np.array(B)[ton];blu_m=t+.12*((xx+yy)%2)>blu;c[blu_m]=np.array(BL)[ton][blu_m]
    A[M1]=np.dstack([c,np.full(M1.shape,255)])[M1];im.paste(Image.fromarray(A.astype(np.uint8)))
W,H=400,300
def contorno(im): # il bordo scuro solo fuori, come nelle altre figure
    A=np.array(im);v=A[...,3]>0;g=v.copy()
    for dy,dx in((1,0),(-1,0),(0,1),(0,-1)): g|=np.roll(v,(dy,dx),(0,1))
    A[g&~v]=(*SC,255);return Image.fromarray(A)
def sera(im,su=0): # la luce del tramonto: davanti a lui il sole basso, dietro l'ombra viola
    A=np.array(im).astype(float);v=A[...,3]>0;yy,xx=np.indices(v.shape);ys,xs=np.nonzero(v);u=(xx-xs.min())/max(1,xs.max()-xs.min());w=(yy-ys.min())/max(1,ys.max()-ys.min())
    k=np.clip(.62+.30*u-.10*w+su,.5,1)[...,None];A[...,:3]=A[...,:3]*k*np.array([1.0,.90,.95])+np.array([10,0,14])*(1-k)
    destra=v&~np.roll(v,-1,1)|v&~np.roll(v,-2,1);chiaro=destra&(A[...,:3].sum(2)>300)
    A[chiaro,:3]=A[chiaro,:3]*.45+np.array([255,196,140])*.55;A[...,:3]=A[...,:3].clip(0,255);return Image.fromarray(A.astype(np.uint8))
def testa(): # di profilo, verso la bambina: la maschera e' quella di cos_0.png
    c=Image.open(COS).convert('RGBA');h=c.crop((0,0,412,268));A=np.array(h);yy,xx=np.indices(A.shape[:2])
    via=(yy>228)&((xx<165)|(xx>300))|(yy>246);A[via]=0;h=Image.fromarray(A)
    l=78;t=h.resize((l,round(268*l/412)),Image.LANCZOS);A=np.array(t);A[...,3]=np.where(A[...,3]>120,255,0);t=Image.fromarray(A)
    im=Image.new('RGBA',(W,H));im.paste(t,(105,89),t);return sera(im,.10)
def corpo(base): # base = Jonny seduto di spalle, gia' ritagliato: mani, calzoni e stivale restano
    im=base.copy();A=np.array(im);yy,xx=np.indices((H,W));r,g,b=(A[...,k].astype(int) for k in range(3));v=A[...,3]>0
    cint=v&(yy>=187)&(yy<=197)&(xx>=118)&(xx<=158);L=(A[...,:3]@np.array([.3,.59,.11]));q=np.clip(L/110,.35,1.5)[...,None]
    A[...,:3]=np.where(cint[...,None],np.clip(q*np.array([196,52,44]),0,255),A[...,:3])
    calz=v&(yy>197)&(r>110)&(r-b>30)&(yy<213)&(xx>116)&(xx<162)
    A[...,:3]=np.where(calz[...,None],np.clip(L[...,None]*np.array([1.32,1.24,1.34]),0,255),A[...,:3]);im=Image.fromarray(A.astype(np.uint8))
    # coda corta sotto la cintura
    for x,a in ((124,104),(152,76),(131,97),(146,83),(138,90)): penna(im,x,192,a,17,10,.6)
    d=ImageDraw.Draw(im);d.rectangle((119,186,157,193),fill=(*SC,255));d.rectangle((120,187,156,192),fill=(*RO[1],255))
    for x in range(121,156,4): d.point([(x,189),(x+1,190),(x+2,189)],fill=(*RO[2],255))
    d.line((120,187,156,187),fill=(*RO[0],255))
    # le braccia sono ali: penne lunghe verso il polso
    for s,pp in ((-1,((112,150),(108,160),(105,170),(103,180))),(1,((164,152),(166,162),(167,172),(168,182)))):
        for k,(x,y) in enumerate(pp[::-1]):
            for j in (0,1): penna(im,x+s*(4-7*j),y,90-s*(14-9*j),19,9,.5 if k<2 else .85)
    d=ImageDraw.Draw(im);d.polygon([(129,135),(157,135),(156,142),(142,146),(128,142)],fill=(*RO[1],255));d.line((129,137,156,137),fill=(*RO[0],255))
    # schiena: file di penne bianche, dal basso in su; le spalle scendono
    for y,n,l,w,m,giu in ((177,6,15,11,16,0),(168,7,15,10,19,0),(159,7,15,11,21,1),(150,8,15,11,26,6),(142,7,15,12,25,9),(138,3,12,11,9,1)):
        for k in sorted(range(n),key=lambda k:-abs(k-(n-1)/2)):
            u=(k-(n-1)/2)/((n-1)/2);penna(im,140+u*m,y+giu*u*u,90-u*(14 if y>155 else 30),l,w,2)
    for s in (-1,1): # la fascia rossa ricamata in cima alle ali
        x,y=140+s*28,164
        q=lambda m:[(x-9+m,y-s*3-4+m),(x+9-m,y+s*3-4+m),(x+9-m,y+s*3+3-m),(x-9+m,y-s*3+3-m)]
        d=ImageDraw.Draw(im);d.polygon(q(0),fill=(*SC,255));d.polygon(q(1),fill=(*RO[0],255))
        for k in range(-6,7,3): d.point([(x+k,y+round(s*k/3)-1),(x+k+1,y+round(s*k/3)),(x+k,y+round(s*k/3)+1)],fill=(*RO[2],255))
    # mani, calzoni e stivale restano dipinti: la luce nuova va solo sulle parti rifatte
    N=np.array(im);O=np.array(base);uguale=(N==O).all(2);S=np.array(sera(im,.14));S[uguale]=N[uguale];nuova=S.copy();nuova[uguale]=0;C=np.array(contorno(Image.fromarray(nuova)));bordo=(C[...,3]>0)&(nuova[...,3]==0)&(S[...,3]==0);S[bordo]=C[bordo];return Image.fromarray(S)
if __name__ == '__main__':
    D = json.loads(re.search(r'LANTERNE_D=(\{.*?\]\})', (PLAY/'parte2_lanterne_dati.js').read_text())[1])
    x, y, l, h, px, py, X, Y = [v//2 for v in D['jonny']]
    seduto = Image.new('RGBA', (W, H)); seduto.paste(Image.open(PLAY/'assets/p2_lanterne_pezzi.webp').convert('RGBA').crop((x*2, y*2, (x+l)*2, (y+h)*2)).resize((l, h), 0), (X-px, Y-py))
    foglio, dati, x = Image.new('RGBA', (240, 130)), {}, 0
    for nome, im, (PX, PY) in (('corpo', corpo(seduto), (140, 208)), ('testa', testa(), (142, 138))):
        a, b, c, d = im.getbbox(); foglio.paste(im.crop((a, b, c, d)), (x, 0)); dati[nome] = [v*2 for v in (x, 0, c-a, d-b, PX-a, PY-b, PX, PY)]; x += c-a+1
    foglio = foglio.crop(foglio.getbbox()); foglio.resize((foglio.width*2, foglio.height*2), 0).save(PLAY/'assets/p2_spalle.webp', lossless=True, method=5)
    print(json.dumps(dati), foglio.size)
