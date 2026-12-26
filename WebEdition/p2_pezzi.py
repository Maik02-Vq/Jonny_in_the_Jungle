"""Dai fondali approvati della parte 2 ricava i pezzi del gioco (play/assets/p2_*). Uso: p2_pezzi.py [solo_giungla]"""
import sys, time
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
F='/mnt/project-files/parte-2/figma/'
def pol(pts,k,ox,oy,size=(1280,960)):
    m=Image.new('L',size,0);ImageDraw.Draw(m).polygon([(ox+x/k,oy+y/k) for x,y in pts],fill=255);return m
GRANDE=[(343,155),(360,125),(420,100),(500,86),(610,72),(740,74),(880,88),(1000,108),(1100,138),(1178,175),(1214,215),(1207,250),(1160,280),(1080,307),(1000,327),(900,332),(800,336),(760,355),(720,385),(660,430),(610,480),(580,540),(555,600),(552,660),(575,730),(620,790),(680,850),(720,910),(745,980),(757,1062),(648,1062),(632,1010),(597,950),(537,880),(477,810),(437,740),(417,660),(422,580),(447,510),(497,440),(557,380),(607,330),(626,300),(608,277),(560,264),(470,242),(400,217),(356,190)]
PICCOLA=[(15,572),(30,543),(90,513),(180,493),(300,485),(390,493),(447,513),(457,535),(440,562),(390,592),(320,627),(287,652),(270,690),(264,740),(282,800),(322,850),(372,900),(412,960),(430,1062),(318,1062),(298,1000),(258,940),(198,880),(163,810),(158,740),(173,690),(180,655),(150,642),(80,622),(33,602)]
MEDIA=[(864,680),(880,648),(930,618),(1020,595),(1150,581),(1230,581),(1330,593),(1400,618),(1419,650),(1402,687),(1350,717),(1270,757),(1190,782),(1140,797),(1095,817),(1050,862),(1022,920),(1017,970),(1037,1020),(1057,1062),(903,1062),(883,1010),(888,930),(918,860),(958,800),(988,770),(973,747),(920,727),(878,707)]
FIORE=[(80,830),(200,900),(150,760),(135,600),(160,480),(230,340),(300,220),(370,130),(395,60),(430,110),(520,160),(600,220),(700,320),(780,440),(815,560),(810,680),(880,580),(1000,535),(1000,580),(920,700),(900,880),(840,1010),(700,1130),(860,1080),(800,1160),(690,1280),(690,1340),(860,1340),(740,1500),(480,1500),(520,1430),(480,1300),(420,1260),(300,1250),(180,1320),(130,1400),(120,1330),(200,1220),(330,1170),(500,1200),(430,1130),(330,1160),(310,1100),(200,1010)]
g=Image.open(F+'2-giungla-strana.png').convert('RGB')
M=[pol(GRANDE,3,0,290),pol(PICCOLA,3,0,290),pol(MEDIA,3,0,290)]
fi=pol(FIORE,4,1030,260)
tutto=np.zeros((960,1280),bool)
for m in M+[fi]:tutto|=np.asarray(m.filter(ImageFilter.MaxFilter(9)))>0
tutto[643:]=False
def riempi(im,buco,vietato,semi=3):
    """PatchMatch a piu' scale: riempie il buco con pezzi del resto del disegno, presi a un'altezza simile."""
    r=np.random.default_rng(semi);P=3
    liv=[(im,buco,vietato)]
    while min(liv[-1][0].size)>70:
        a,b,v=liv[-1];w,h=a.width//2,a.height//2
        liv.append((a.resize((w,h),Image.BOX),np.asarray(Image.fromarray(b).resize((w,h),Image.BOX).convert('L'))>0 if 0 else b[:h*2,:w*2].reshape(h,2,w,2).any((1,3)),v[:h*2,:w*2].reshape(h,2,w,2).any((1,3))))
    prima=None
    for a,b,v in reversed(liv):
        A=np.asarray(a,np.float32).copy();H,W=b.shape
        cattivo=b|v;fuori=np.zeros_like(cattivo)
        S=cattivo.copy() # sorgenti: finestre tutte pulite
        for dy in range(-P,P+1):
            for dx in range(-P,P+1):S|=np.roll(cattivo,(dy,dx),(0,1))
        S[:P]=S[-P:]=True;S[:,:P]=S[:,-P:]=True
        big=b.copy()
        for dy in range(-P,P+1):
            for dx in range(-P,P+1):big|=np.roll(b,(dy,dx),(0,1))
        big[:P]=big[-P:]=False;big[:,:P]=big[:,-P:]=False
        ys,xs=np.nonzero(big);n=len(ys);sy,sx=np.nonzero(~S)
        idx=-np.ones((H,W),int);idx[ys,xs]=np.arange(n)
        off=[(dy,dx) for dy in range(-P,P+1) for dx in range(-P,P+1)]
        OY=np.array([o[0] for o in off]);OX=np.array([o[1] for o in off])
        if prima is None:
            for y in range(H): # partenza: media della riga
                if b[y].any():z=~cattivo[y] if (~cattivo[y]).any() else ~cattivo;A[y,b[y]]=(A[y,z] if z.ndim==1 else A[z]).mean(0)
            k=r.integers(0,len(sy),n);ny,nx=sy[k],sx[k]
        else:
            py,px,pi=prima;j=pi[np.minimum(ys//2,pi.shape[0]-1),np.minimum(xs//2,pi.shape[1]-1)]
            ny=np.where(j>=0,py[j]*2+ys%2,ys);nx=np.where(j>=0,px[j]*2+xs%2,xs)
            brutto=(ny<0)|(ny>=H)|(nx<0)|(nx>=W);ny=np.clip(ny,0,H-1);nx=np.clip(nx,0,W-1);brutto|=S[ny,nx]
            k=r.integers(0,len(sy),n);ny=np.where(brutto,sy[k],ny);nx=np.where(brutto,sx[k],nx)
            A[b]=prima_im(prima_A,b,H,W)
        def costo(cy,cx):
            d=A[ys[:,None]+OY,xs[:,None]+OX]-A[cy[:,None]+OY,cx[:,None]+OX]
            return (d*d).sum((1,2))+ (np.abs(cy-ys)/H)**2*49*3*9000
        giri=5 if W<400 else 3
        for em in range(giri):
            c=costo(ny,nx)
            for it in range(5):
                for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
                    j=idx[np.clip(ys+dy,0,H-1),np.clip(xs+dx,0,W-1)];ok=j>=0
                    cy=np.where(ok,ny[j]-dy,ny);cx=np.where(ok,nx[j]-dx,nx)
                    ok&=(cy>=0)&(cy<H)&(cx>=0)&(cx<W);cy=np.where(ok,cy,ny);cx=np.where(ok,cx,nx);ok&=~S[cy,cx];cy=np.where(ok,cy,ny);cx=np.where(ok,cx,nx)
                    e=costo(cy,cx);m=e<c;ny=np.where(m,cy,ny);nx=np.where(m,cx,nx);c=np.where(m,e,c)
                rr=max(W,H)//(1 if it<2 else 2)
                while rr>=2:
                    cy=np.clip(ny+r.integers(-rr,rr+1,n),P,H-1-P);cx=np.clip(nx+r.integers(-rr,rr+1,n),P,W-1-P);ok=~S[cy,cx];cy=np.where(ok,cy,ny);cx=np.where(ok,cx,nx)
                    e=costo(cy,cx);m=e<c;ny=np.where(m,cy,ny);nx=np.where(m,cx,nx);c=np.where(m,e,c);rr//=4
            if em==giri-1 and W>=300: # ultimo giro: pixel copiati, niente media, cosi' resta nitido
                j=idx[b];A[b]=A[ny[j],nx[j]];break
            som=np.zeros_like(A);pes=np.zeros((H,W),np.float32);w=np.exp(-c/(2*np.percentile(c,75)+1e-3)).astype(np.float32)+1e-4
            for dy,dx in off:
                np.add.at(som,(ys+dy,xs+dx),A[ny+dy,nx+dx]*w[:,None]);np.add.at(pes,(ys+dy,xs+dx),w)
            A[b]=(som/np.maximum(pes,1e-6)[...,None])[b]
        prima=(ny,nx,idx);prima_A=A
    return Image.fromarray(np.clip(A,0,255).astype(np.uint8))
def prima_im(A,b,H,W):
    u=np.asarray(Image.fromarray(np.clip(A,0,255).astype(np.uint8)).resize((W,H),Image.NEAREST),np.float32);return u[b]
if __name__=='__main__':
    t=time.time();mez=g.resize((640,480),Image.BOX)
    b=tutto.reshape(480,2,640,2).any((1,3));v=np.zeros((480,640),bool);v[318:]=True;v[:300,290:372]=True;v[:14]=False
    r=riempi(mez,b,v);print('riempi',round(time.time()-t))
    pieno=np.asarray(g).copy();u=np.asarray(r.resize((1280,960),Image.NEAREST));pieno[tutto]=u[tutto]
    Image.fromarray(pieno).save('giungla_piatta.png')
    for n,m in zip(['grande','piccola','media'],M):
        a=g.copy().convert('RGBA');a.putalpha(m);a.crop(m.getbbox()).save(f'foglia_{n}.png');print(n,m.getbbox())
