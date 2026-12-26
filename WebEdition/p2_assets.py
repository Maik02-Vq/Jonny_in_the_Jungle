"""Parte 2: dai disegni approvati ai file del gioco, gia' alla misura dello schermo (800x600). Prima p2_pezzi.py e p2_piatta.py."""
import sys
import numpy as np
from PIL import Image
from p2_pezzi import F
D=sys.argv[1]
def rid(a,w,h,taglio=.5): # riduce un disegno con trasparenza senza aloni ai bordi
    q=np.asarray(a.convert('RGBA')).astype(np.float32);al=q[...,3:]/255;q=np.dstack([q[...,:3]*al,q[...,3]])
    c=[np.asarray(Image.fromarray(q[...,i]).resize((w,h),Image.LANCZOS if i<3 else Image.BOX)) for i in range(4)]
    al=np.clip(c[3],1,255);rgb=np.stack([np.clip(c[i]/al*255,0,255) for i in range(3)],-1);m=c[3]>255*taglio
    return Image.fromarray(np.dstack([rgb*m[...,None],np.where(m,255,0)]).astype(np.uint8))
def salva(a,n,**k):a.save(f'{D}/p2_{n}.webp',method=6,**(k or {'quality':90}));print(n,a.size)
P=lambda a:a.convert('RGB').resize((800,600),Image.LANCZOS)
salva(P(Image.open(F+'6-sbarco.png')),'sbarco');salva(P(Image.open('giungla_vuota.png')),'giungla');salva(P(Image.open(F+'7-cima.png')),'cima')
L={'lossless':True}
for n in('grande','media','piccola'):
    a=Image.open(f'foglia_{n}.png');salva(rid(a,round(a.width*.625),round(a.height*.625)),'foglia_'+n,**L)
for n,w in(('fiore_aperto',128),('fiore_chiuso',106),('scimmia_alata',96),('rana_planante',74),('scarabeo_lanterna',92)):
    a=Image.open(F+f'pezzi/{n}.png');salva(rid(a,w,round(w*a.height/a.width)),n.split('_')[0]+('_'+n.split('_')[1] if n[0]=='f' else ''),**L)
# il ponte: una striscia che si ripete (la seconda meta' e' lo specchio della prima)
b=np.asarray(Image.open(F+'3b-ponte-di-radici.png').convert('RGB')).astype(int);r,g,bl=b[...,0],b[...,1],b[...,2]
m=~((r>205)|(r>150)&(bl>100));s=Image.fromarray(np.dstack([b,np.where(m,255,0)]).astype(np.uint8)).crop((130,792,1090,960))
s=rid(s,600,105);w=Image.new('RGBA',(1200,105));w.paste(s,(0,0));w.paste(s.transpose(0),(600,0));salva(w,'ponte',**L)
# il suo cielo, senza alberi: due meta' a specchio; sotto il ponte continua riflesso
c=Image.open(F+'3b-ponte-di-radici.png').convert('RGB').crop((130,0,1060,790)).resize((581,494),Image.LANCZOS)
a=np.asarray(c).astype(np.float32);S=64;w=np.zeros((494,1162,3),np.float32);pas=581-S # la stessa meta' due volte, sfumata a retino sulla giunta
bay=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16
for i in range(3):
    x=i*pas;l=min(581,1162-x);p=a[:,:l]
    if i:
        u=np.linspace(0,1,S)[None,:]+0*bay[0,0];k=np.where(u>np.tile(bay,(124,S//4))[:494,:S]*.999,1,0)[...,None];k=.5*k+.5*u[...,None];w[:,x:x+S]=w[:,x:x+S]*(1-k)+p[:,:S]*k;w[:,x+S:x+l]=p[:,S:]
    else:w[:,:l]=p
w=Image.fromarray(np.vstack([w,w[::-1][:106]]).astype(np.uint8))
salva(w,'cielo')
# la rupe della cima, davanti al serpente che sale
c=np.asarray(Image.open(F+'7-cima.png').convert('RGB')).astype(int);r,g,bl=c[...,0],c[...,1],c[...,2]
m=(r<150)&(np.abs(r-bl)<110)&~((bl>g+25)&(r>g+25)&(np.mgrid[0:960,0:1280][1]>545));m[:478]=False;m[:,742:]=False
for y in range(478,960):
    x=np.nonzero(m[y])[0]
    if len(x):
        e=x[x<470+((960-y)*.62)][-1] if (x<470+((960-y)*.62)).any() else 0;m[y,:max(e,540)]=True
salva(rid(Image.fromarray(np.dstack([c,np.where(m,255,0)]).astype(np.uint8)),800,600).crop((0,298,480,600)),'rupe',**L)
# soldati in volo: l'elica e le fiamme del secondo sono staccate, per muoverle (parte2.js)
salva(rid(Image.open(F+'pezzi/soldato_aliante.png'),124,100),'soldato_aliante',**L)
salva(rid(Image.open(F+'pezzi/soldato_elica.png'),112,93),'soldato_elica',**L)
# la citta' sul dorso dell'albatros, a misura piena perche' la camera si allontana; e le finestre accese
c=Image.open(F+'9-citta-da-lontano.png').convert('RGB');salva(c,'citta_lontana')
q=np.asarray(c).astype(int);m=(q[...,0]>235)&(q[...,1]>170)&(q[...,2]<130);m[:235]=m[510:]=False;m[:,:365]=m[:,985:]=False
luci=[]
for y in range(235,510,14):
    for x in range(365,985,14):
        if m[y:y+14,x:x+14].sum()>=14:
            yy,xx=np.nonzero(m[y:y+14,x:x+14]);luci.append([x+int(xx.mean()),y+int(yy.mean())])
print(len(luci),str(luci[::2]).replace(' ',''))
