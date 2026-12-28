"""Parte 2, l'attacco alla citta': dai fondali Figma ai pezzi del gioco. Uso: p2_attacco.py <assets>"""
import sys
import cv2
import numpy as np
from PIL import Image
F='/mnt/project-files/parte-2/figma/';D=sys.argv[1]
def salva(a,n,**k):a.save(f'{D}/p2_{n}.webp',method=6,**(k or {'lossless':True}));print(n,a.size)
tetti=Image.open(F+'10-tetti-attacco.png').convert('RGB')
salva(tetti.crop((0,0,1280,760)),'attacco',quality=90) # piu' alto dello schermo: quando la citta' si inclina serve il margine
salva(Image.open(F+'17-torre-in-fiamme.png').convert('RGB').crop((32,0,832,1536)),'torre',quality=88)
# un ripiano: le assi del pontile con le foglie sotto, senza le penne scure
x0,y0,x1,y1=488,609,722,716;a=np.asarray(tetti.crop((x0,y0,x1,y1))).astype(int);r,g,b=a[...,0],a[...,1],a[...,2];h=y1-y0
foglia=((g>b*1.02)&(g+r>60)).astype(np.uint8);foglia[:31]=1
foglia=cv2.morphologyEx(foglia,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));n,et=cv2.connectedComponents(foglia);m=et==et[4,20]
salva(Image.fromarray(np.dstack([a,m*255]).astype(np.uint8)),'ripiano')
# la sagoma della Capitana (p2_capitano) la fa p2_duello.py
# la ringhiera del belvedere da sola: il dirigibile le sale dietro
import cv2
b=np.asarray(Image.open(D+'/p2_belvedere.webp').convert('RGB'))[470:537].astype(int)
m=((b.sum(2)<235)&(b[...,0]>=b[...,2]-6)).astype(np.uint8);m=cv2.morphologyEx(cv2.copyMakeBorder(m,9,9,9,9,cv2.BORDER_REPLICATE),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))[9:-9,9:-9]
n,et,st,_=cv2.connectedComponentsWithStats(m);m=np.isin(et,[i for i in range(1,n) if st[i,4]>400])
salva(Image.fromarray(np.dstack([b,m*255]).astype(np.uint8)),'ringhiera')
