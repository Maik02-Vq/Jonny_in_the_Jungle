"""Parte 2, la citta' sull'albatros: dal fondale e dai personaggi approvati ai pezzi che si muovono. Uso: p2_citta.py <assets>
La strada e' a misura piena (1280): lo schermo ci scorre sopra. Mai specchiarla: i panni stesi sono la bandiera italiana."""
import sys
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
F='/mnt/project-files/parte-2/figma/';D=sys.argv[1]
SU=130 # quanto cielo resta fuori, in alto
K=.264 # gli abitanti, alti come Jonny
def rid(a,k,taglio=.5): # riduce un disegno con trasparenza senza aloni ai bordi
    w,h=round(a.width*k),round(a.height*k);q=np.asarray(a.convert('RGBA')).astype(np.float32);al=q[...,3:]/255;q=np.dstack([q[...,:3]*al,q[...,3]])
    c=[np.asarray(Image.fromarray(q[...,i]).resize((w,h),Image.LANCZOS if i<3 else Image.BOX)) for i in range(4)]
    al=np.clip(c[3],1,255);rgb=np.stack([np.clip(c[i]/al*255,0,255) for i in range(3)],-1);m=c[3]>255*taglio
    return Image.fromarray(np.dstack([rgb*m[...,None],np.where(m,255,0)]).astype(np.uint8))
def salva(a,n,**k):a.save(f'{D}/p2_{n}.webp',method=6,**(k or {'lossless':True}));print(n,a.size)
def maschera(*forme):
    m=Image.new('L',(1280,960),0);d=ImageDraw.Draw(m)
    for p in forme:d.polygon(p,fill=255)
    return m
c=Image.open(F+'4-citta-e-botteghe.png').convert('RGB')
def ritaglia(m,riq):
    a=c.convert('RGBA');a.putalpha(m.filter(ImageFilter.MinFilter(3)));return a.crop(riq)
# il mulino: una pala sola, buona, ripetuta cinque volte attorno al perno
PERNO=(721,217)
PALE=[[(684,162),(696,151),(715,156),(740,157),(728,202),(708,205),(703,198)],[(727,207),(761,166),(785,207),(741,221),(735,213)],[(728,217),(786,231),(781,248),(766,268),(754,260),(738,240),(729,232)],
      [(713,236),(732,234),(757,271),(713,288)],[(648,220),(661,213),(713,212),(713,227),(682,262),(676,261),(668,238),(668,270),(650,268),(650,240),(648,230)]]
R=72;pala=Image.new('RGBA',(R*2,R*2));una=ritaglia(maschera([(722,205),(761,166),(784,206),(741,219),(728,222)]),(PERNO[0]-R,PERNO[1]-R,PERNO[0]+R,PERNO[1]+R))
for i in range(5):
    r=np.asarray(una.rotate(-72*i,Image.BICUBIC)).copy();r[...,3]=np.where(r[...,3]>127,255,0);pala.alpha_composite(Image.fromarray(r))
mozzo=Image.new('L',(1280,960),0);ImageDraw.Draw(mozzo).ellipse((711,206,731,228),fill=255);pala.alpha_composite(ritaglia(mozzo,(PERNO[0]-R,PERNO[1]-R,PERNO[0]+R,PERNO[1]+R)))
salva(pala,'mulino')
# i tre panni stesi: verde, bianco, rosso
PANNI=[[(408,353),(440,362),(438,414),(404,405)],[(451,366),(489,366),(490,419),(450,419)],[(500,364),(534,357),(537,406),(504,415)]]
for n,(p,r) in enumerate(zip(PANNI,((403,352,443,416),(449,365,491,421),(499,356,539,417)))):salva(ritaglia(maschera(p),r),f'panno{n}')
# il fondale senza pale e senza panni
m=maschera(*PALE,*PANNI);ImageDraw.Draw(m).ellipse((698,194,744,240),fill=255);buco=np.asarray(m.filter(ImageFilter.MaxFilter(7)))
a=np.asarray(c);yy,xx=np.mgrid[0:960,0:1280];scuro=(a[...,0]<150)&(a[...,0].astype(int)>a[...,2].astype(int)+12)
sinistra=scuro&(buco==0)&(yy>=228)&(yy<290)&(xx>664)&(xx<713) # mezzo traliccio, quello senza pale davanti
tutto=buco.copy();tutto[(yy>=205)&(yy<286)&(xx>660)&(xx<764)&(scuro|(yy<250))]=255
tutto=np.asarray(Image.fromarray(tutto).filter(ImageFilter.MaxFilter(5))).copy();tutto[286:290,640:780]=buco[286:290,640:780]
b=cv2.inpaint(a[...,::-1].copy(),tutto,7,cv2.INPAINT_TELEA)[...,::-1].copy()
b[sinistra]=a[sinistra];ys,xs=np.nonzero(sinistra);b[ys,2*715-xs]=a[ys,xs] # l'altra meta' e' il suo specchio
palo=cv2.resize(a[240:290,701:713],(13,78),interpolation=cv2.INTER_NEAREST);b[212:290,713:726]=palo # il palo che regge il perno
b[206:229,711:732]=np.where(np.asarray(mozzo)[206:229,711:732,None]>0,a[206:229,711:732],b[206:229,711:732])
b=Image.fromarray(b);d=ImageDraw.Draw(b);corda=[(398,347),(410,354),(424,360),(440,364),(452,367),(470,368),(489,367),(500,366),(518,361),(540,353)]
for l,t,g in((5,(52,34,28),0),(3,(132,92,54),0),(1,(176,132,84),-1)):d.line([(x,y+g) for x,y in corda],fill=t,width=l)
salva(b.crop((0,SU,1280,SU+600)),'citta',quality=90)
# gli abitanti: [occhi aperti][occhi chiusi]. Occhi: riquadro e dove prendere il colore della pelle
OCCHI={'bambina':([(85,86,109,113),(124,85,142,112)],(114,112)),'anziana':([(115,59,138,86),(150,59,166,84)],(142,88)),'fabbra':([(116,67,141,99),(160,68,180,98)],(150,92)),
       'erborista':([(94,77,115,102),(132,77,150,102)],(122,98)),'guardia':([(91,135,121,166),(133,134,152,163)],(126,158)),'mercante':([(180,87,207,117),(222,87,241,115)],(213,110))}
STACCATI={'fabbra':('martello',[(187,206),(200,174),(256,174),(256,266),(187,266)]),'bambina':('giocattolo',[(139,128),(205,128),(205,183),(176,183),(170,178),(152,184),(139,184)])}
for n,(occhi,pelle) in OCCHI.items():
    a=Image.open(F+f'pezzi/{n}.png').convert('RGBA')
    if n=='guardia': # resto di sfondo bianco fra la lancia e la gamba
        s=np.asarray(a).copy();z=s[290:,140:200];z[(z[...,:3].min(-1)>150)]=0;a=Image.fromarray(s)
    if n in STACCATI:
        nome,p=STACCATI[n];m=Image.new('L',a.size,0);ImageDraw.Draw(m).polygon(p,fill=255);al=np.asarray(a)[...,3];m=np.asarray(m)>0
        s=np.asarray(a).copy();s[...,3]=np.where(m,al,0);riq=(min(x for x,_ in p),min(y for _,y in p),min(a.width,max(x for x,_ in p)),max(y for _,y in p));salva(rid(Image.fromarray(s).crop(riq),K),nome);print('  da',riq)
        s=np.asarray(a).copy();s[...,3]=np.where(m,0,al);a=Image.fromarray(s)
    chiusi=a.copy();d=ImageDraw.Draw(chiusi);t=a.getpixel(pelle)
    for x0,y0,x1,y1 in occhi:d.rounded_rectangle((x0,y0,x1,y1),6,fill=t);d.arc((x0,y0+(y1-y0)*.1,x1,y1-2),20,160,fill=(58,26,22,255),width=5)
    f1,f2=rid(a,K),rid(chiusi,K);w=Image.new('RGBA',(f1.width*2,f1.height));w.paste(f1,(0,0));w.paste(f2,(f1.width,0));salva(w,n)
