"""Parte 2, il ragno di ferro: dai disegni Figma 19 e 20 ai pezzi da montare e animare (play/parte2_ragno.js). Uso: p2_ragno.py play/assets"""
import sys
import cv2
import numpy as np
from PIL import Image, ImageDraw
F='/mnt/project-files/parte-2/figma/';D=sys.argv[1]
def salva(a,n):a.save(f'{D}/p2_{n}.webp',method=6,lossless=True);print(n,a.size)
def rid(a,k): # riduce senza aloni, bordo netto
    q=np.asarray(a.convert('RGBA')).astype(np.float32);al=(q[...,3:]>150).astype(np.float32);w,h=round(a.width*k),round(a.height*k)
    r=[np.asarray(Image.fromarray(v).resize((w,h),Image.LANCZOS)) for v in (q[...,0]*al[...,0],q[...,1]*al[...,0],q[...,2]*al[...,0])];m=np.asarray(Image.fromarray(al[...,0]).resize((w,h),Image.BOX))
    morbido=np.asarray(Image.fromarray(al[...,0]).resize((w,h),Image.LANCZOS))
    rgb=np.clip(np.stack(r,-1)/np.maximum(morbido,.4)[...,None],0,255);ok=m>.5
    return Image.fromarray(np.dstack([rgb*ok[...,None],ok*255]).astype(np.uint8))
def taglia(a,x,y,w,h): # solo il pezzo piu' grande del riquadro: i vicini che sporgono restano fuori
    q=np.asarray(a.crop((x,y,x+w,y+h))).copy();n,et,st,_=cv2.connectedComponentsWithStats(cv2.dilate((q[...,3]>128).astype(np.uint8),np.ones((5,5),np.uint8)))
    q[et!=1+st[1:,4].argmax()]=0;return Image.fromarray(q)
def scuro(a,f=(.42,.42,.55)): # le zampe dall'altra parte
    q=np.asarray(a).astype(np.float32);q[...,:3]*=f;return Image.fromarray(q.astype(np.uint8))
m=Image.open(F+'19-ragno-di-ferro.png').convert('RGBA');K=.34
corpo=taglia(m,31,14,1446,438)
VETRI=[[(1232,150),(1285,118),(1330,150),(1350,205),(1352,252),(1300,240),(1258,205)],[(1310,112),(1348,108),(1395,145),(1425,200),(1430,262),(1366,254),(1362,200),(1345,150)],[(1378,120),(1415,150),(1442,205),(1448,262),(1436,262),(1430,200),(1405,150)]]
v=Image.new('L',corpo.size,0);d=ImageDraw.Draw(v)
for p in VETRI:d.polygon([(x-31,y-14) for x,y in p],fill=255)
q=np.asarray(corpo).copy();g=(np.asarray(v)>0)&(q[...,3]>200);c=rid(corpo,K);vetro=np.asarray(Image.fromarray(g.astype(np.uint8)*255).resize(c.size,Image.BOX))>127
a=np.asarray(c).copy();a[vetro,3]=70;salva(Image.fromarray(a),'ragno_corpo') # dal vetro si vede chi guida
q[g,3]=0;via=Image.new('L',corpo.size,0) # senza cupola: resta il bordo con i vetri rotti
ImageDraw.Draw(via).polygon([(x-31,y-14) for x,y in [(1128,0),(1128,132),(1180,150),(1222,170),(1240,205),(1262,178),(1278,236),(1300,206),(1318,250),(1345,214),(1362,262),(1392,222),(1408,268),(1432,236),(1446,270),(1536,262),(1536,0)]],fill=255)
q[np.asarray(via)>0,3]=0;salva(rid(Image.fromarray(q),K),'ragno_aperto')
for n,b,k in(('coscia',(91,479,131,481),.28),('gamba',(346,492,107,494),.28),('braccio',(943,629,538,184),.27)):
    p=rid(taglia(m,*b),k);salva(p,'ragno_'+n);salva(scuro(p),'ragno_'+n+'_b')
p=rid(taglia(m,531,561,362,355),.32);salva(p,'ragno_lama')
b=Image.open(F+'20-bosco-da-abbattere.png').convert('RGBA')
for n,r,k in(('albero1',(14,22,343,975),.46),('albero2',(365,102,470,881),.5),('ceppo',(646,491,225,145),.4),('barricata',(880,210,296,441),.32),('barili',(696,718,219,248),.34),('torretta',(1228,129,265,552),.44),('masso',(999,721,519,261),.31)):
    p=rid(taglia(b,*r),k);salva(p,n)
    if n[:-1]=='albero':salva(scuro(rid(taglia(b,*r),k*.8),(.36,.40,.62)),n+'_b')
