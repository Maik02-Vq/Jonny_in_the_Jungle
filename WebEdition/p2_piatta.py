"""Ritocco a mano della giungla senza foglie e fiore: tronchi e cespugli copiati da dove il disegno e' intero."""
import numpy as np
from PIL import Image
from p2_pezzi import tutto,F
A=np.asarray(Image.open('giungla_piatta.png').convert('RGB')).copy();O=np.asarray(Image.open(F+'2-giungla-strana.png').convert('RGB'))
fatto=np.zeros(tutto.shape,bool)
def clona(x,y,w,h,X,Y,gira=False,forma=None):
    p=O[y:y+h,x:x+w];b=tutto[y:y+h,x:x+w]
    if gira:p=p[:,::-1];b=b[:,::-1]
    yy,xx=np.mgrid[Y:Y+h,X:X+w];ok=tutto[Y:Y+h,X:X+w]&~b&~fatto[Y:Y+h,X:X+w]
    if forma is not None:ok&=forma(xx,yy)
    A[Y:Y+h,X:X+w][ok]=p[ok];fatto[Y:Y+h,X:X+w]|=ok
bordo=lambda n,s:(lambda x,y:y>n+8*np.sin(x/9+s)+6*np.sin(x/3.7+s)+3*np.sin(x/1.7)) # orlo di foglie
def cielo(p): # foschia tra le foglie: non si copia
    r,g,b=[p[...,i].astype(int) for i in range(3)];return (r>88)&(g>80)&(b<222)&(abs(r-g)<42)&(b>r)|(r>150)&(g>90)&(b<200)
def cespo(x,y,w,h,X,Y,gira=False,alto=0,s=0): # un cespuglio intero, anche sopra quello che c'e' gia'
    p=O[y:y+h,x:x+w];b=tutto[y:y+h,x:x+w]|cielo(p)
    if gira:p=p[:,::-1];b=b[:,::-1]
    yy,xx=np.mgrid[0:h,0:w];ok=~b&(yy>alto+5*np.sin(xx/8+s)+4*np.sin(xx/3.1+s))&(xx>4*np.sin(yy/5)+4)&(xx<w-4-4*np.sin(yy/6))
    A[Y:Y+h,X:X+w][ok]=p[ok]
# tronco a sinistra: continua fino ai cespugli, si allarga alla base
clona(0,296,58,80,0,446,True);clona(58,300,66,146,56,444,False,lambda x,y:(x>=56)&(x<122+(y-440)*.12+3*np.sin(y/7)))
clona(58,330,66,116,60,560,False,lambda x,y:x<134)
clona(1204,250,76,150,1204,396,False,lambda x,y:x>1246-(y-396)*.10+4*np.sin(y/8));clona(1215,300,65,80,1215,540,False,lambda x,y:x>1236)
A[380:410,1268:]=A[350:380,1268:]
cespo(204,470,92,173,96,470,True,0,1);cespo(892,540,170,103,20,540,True,14,0);cespo(204,500,92,143,150,500,False,20,3);cespo(892,530,170,113,205,530,False,20,2);cespo(345,540,130,103,250,540,True,8,1)
cespo(892,520,170,123,1050,520,True,0,2);cespo(204,500,92,143,1150,500,False,14,3);cespo(345,540,130,103,1130,540,True,14,0);cespo(1010,515,80,128,1040,515,False,0,0)
Image.fromarray(A).save('giungla_vuota.png')
