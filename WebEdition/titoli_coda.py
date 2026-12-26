"""Toglie la parola DEMO dall'immagine dei titoli di coda (play/assets/credits.webp), rifacendo la roccia che c'era sotto.
Lavora sul file stesso e si ferma se la parola non c'e' piu'; da rilanciare dopo assets.py, che rimette l'originale."""
from pathlib import Path
import cv2, numpy as np
from PIL import Image

file=Path(__file__).resolve().parent/'play/assets/credits.webp'
im=np.array(Image.open(file).convert('RGB'))
X0,X1,Y0,Y1=350,479,491,524 # il riquadro scuro della scritta, con un margine
if (im[Y0:Y1,X0:X1].min(2)>150).sum()<100: raise SystemExit('DEMO non c\'e\' gia\' piu\'')

def bordo(y): # il profilo sinistro della roccia, a gradini come il resto del disegno
    return 364-2*((y-Y0)//11)+(2 if (y//4)%3==0 else 0)

base=im.copy()
base[Y0:Y1,X0:X0+18]=im[Y0:Y1,X0-18:X0][:,::-1] # la foresta a sinistra, specchiata
roccia=im[600-(Y1-Y0):600,372:372+X1-X0] # la stessa roccia, sotto la scritta grande
maschera=np.zeros(im.shape[:2],np.uint8)
for y in range(Y0,Y1): maschera[y,bordo(y):X1]=255
toppa=np.zeros_like(im);toppa[Y0:Y1,X0:X1]=roccia
# sfuma la luce della toppa tra la roccia chiara sopra e quella sotto
luce=lambda a:a.reshape(-1,3).mean(0)
su,giu,mia=luce(im[486:491,375:470]),luce(im[524:530,375:470]),luce(roccia)
for y in range(Y0,Y1):
    t=(y-Y0)/(Y1-Y0-1);meta=su*(1-t)+giu*t
    toppa[y,X0:X1]=np.clip(toppa[y,X0:X1]*(meta*.55+giu*.45)/mia,0,255)
ombra=np.clip((np.arange(X0,X1)-448)/26,0,1)[None,:,None] # verso la gamba la roccia va in ombra
scuro=luce(im[Y0:Y1,482:500])/luce(toppa[Y0:Y1,X0:X1])
toppa[Y0:Y1,X0:X1]=np.clip(toppa[Y0:Y1,X0:X1]*(1-ombra+ombra*scuro),0,255)
morbida=cv2.GaussianBlur(maschera,(0,0),1.2).astype(float)[...,None]/255
morbida[:,:X0+24]=(maschera[:,:X0+24]>0)[...,None] # il profilo resta netto
fuori=base*(1-morbida)+toppa*morbida
for y in range(Y0,Y1): fuori[y,bordo(y):bordo(y)+3]=(44,18,8)
im[Y0:Y1,X0:X1+3]=fuori[Y0:Y1,X0:X1+3].astype(np.uint8)
Image.fromarray(im).save(file,quality=95,method=6)
