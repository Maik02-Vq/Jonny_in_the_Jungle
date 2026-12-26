"""Parte 2, i tre quartieri della citta': dai fondali ai pezzi che si muovono. Uso: p2_quartieri.py <assets>
Misura piena (1280): lo schermo ci scorre sopra. SU = quanto cielo resta fuori, in alto; il suolo e' in play/parte2_quartieri.js."""
import sys
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
F='/mnt/project-files/parte-2/figma/';D=sys.argv[1]
def salva(a,n,**k):a.save(f'{D}/p2_{n}.webp',method=6,**(k or {'lossless':True}));print(n,a.size)
def maschera(*forme):
    m=Image.new('L',(1280,960),0);d=ImageDraw.Draw(m)
    for p in forme:d.polygon(p,fill=255)
    return m
for n,f,su in(('giardini','12-giardini',10),('belvedere','13-belvedere',0)):salva(Image.open(F+f+'.png').convert('RGB').crop((0,su,1280,su+600)),n,quality=90)
# i tetti: una pala buona, quella in basso a sinistra, ripetuta quattro volte attorno al perno
SU=35;PX,PY=1095,127;R=160
c=Image.open(F+'11-tetti-mulino.png').convert('RGB');a=np.asarray(c)
buona=[(1086,141),(1077,144),(1071,149),(1064,142),(1052,142),(1040,140),(1022,144),(1003,151),(996,164),(988,173),(981,182),(975,196),(969,211),(971,222),(975,232),(985,229),(999,226),(977,243),(979,249),(987,252),(1008,232),(1040,203),(1071,173),(1081,158),(1081,153),(1089,145)]
def pezzo(m):
    t=c.convert('RGBA');t.putalpha(m);return t.crop((PX-R,PY-R,PX+R,PY+R))
una=pezzo(maschera(buona));pale=Image.new('RGBA',(2*R,2*R))
for i in range(4):
    r=np.asarray(una.rotate(90*i,Image.BICUBIC)).copy();r[...,3]=np.where(r[...,3]>127,255,0);pale.alpha_composite(Image.fromarray(r))
mozzo=Image.new('L',(1280,960),0);ImageDraw.Draw(mozzo).ellipse((PX-14,PY-14,PX+14,PY+14),fill=255);pale.alpha_composite(pezzo(mozzo));salva(pale,'pale')
m=maschera([(974,28),(984,20),(996,16),(1016,15),(1050,30),(1072,52),(1084,82),(1082,118),(1060,126),(1030,106),(1006,88),(984,56)],
           [(1096,112),(1112,82),(1128,56),(1160,22),(1196,-2),(1210,6),(1208,16),(1218,24),(1214,60),(1186,96),(1158,114),(1118,114)],
           [(1100,132),(1130,140),(1156,154),(1196,186),(1214,216),(1226,240),(1214,252),(1202,256),(1176,256),(1150,242),(1122,220),(1108,186),(1112,154)],
           [(1092,138),(1060,136),(1036,136),(996,148),(980,176),(964,212),(970,238),(974,252),(990,256),(1010,240),(1040,224),(1076,184),(1092,156)])
ImageDraw.Draw(m).ellipse((PX-18,PY-18,PX+18,PY+18),fill=255);buco=np.asarray(m)>0
torre=maschera([(1095,38),(1056,100),(1042,112),(1042,150),(1062,154),(1045,215),(1034,300),(1156,300),(1145,215),(1128,154),(1148,150),(1148,112),(1134,100)]);dentro=np.asarray(torre)>0
largo=np.asarray(torre.filter(ImageFilter.MaxFilter(13)))>0;yy,xx=np.mgrid[0:960,0:1280]
via=(buco|largo)&(yy<285)
b=cv2.inpaint(a[...,::-1].copy(),via.astype(np.uint8)*255,5,cv2.INPAINT_TELEA)[...,::-1].copy() # prima il cielo, senza la torre
b[largo&~buco]=a[largo&~buco]
assi=a[272:304,1072:1120] # poi la torre: assi pulite, tetto, travi
def tinta(y,x,k):return np.clip(assi[y%32,x%48]*k,0,255)
for y,x in zip(*np.nonzero(buco&dentro)):
    s=2*PX-x;l=1062-(y-154)*.28 if y>154 else 1042
    if y<100 and abs(x-PX)<(y-38)*.65:
        t=np.array((44,92,128))*(1-.0045*abs(x-PX))*(.82 if (x+int((y-38)*.35)*(1 if x>PX else -1))%13<2 else 1)*(.55 if y>90 else 1);b[y,x]=t
    elif 0<=s<1280 and not buco[y,s]:b[y,x]=a[y,s]
    else:b[y,x]=tinta(y,x,.62 if y<154 else .8)
    if y>=100 and (x-l<4 or 2*PX-l-x<4):b[y,x]=(40,22,30)
    if y>=100 and (112<=y<118 or 146<=y<154):b[y,x]=(88,52,34) if y%6 else (44,24,28)
b=b.copy()
salva(Image.fromarray(b).crop((0,SU,1280,SU+600)),'tetti',quality=90)
