"""Prepara il combattimento finale con Karu (scena 22): serpente piumato a pezzi, Karu, isole sospese.

Scrive play/assets/karu_pezzi.png e play/karu_dati.js. Il serpente e' disegnato qui, forma per forma;
Karu viene dagli originali in ../Personaggi, le isole sono ritagliate dal vecchio sfondo (cielo4.webp).
Richiede: pip install pillow numpy opencv-python-headless. Uso: python serpente.py
"""
import json
import math
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

qui = Path(__file__).resolve().parent
assets = qui/'play'/'assets'
S = 4                                                  # si disegna quattro volte piu' grande e poi si riduce
BUIO = (30, 14, 26)
GIADA = [(9, 52, 58), (13, 84, 80), (22, 124, 98), (48, 166, 104), (112, 208, 116), (190, 240, 150)]
ORO = [(94, 44, 14), (150, 78, 20), (206, 126, 30), (240, 176, 50), (255, 218, 110), (255, 246, 190)]
PANCIA = [(120, 66, 44), (170, 108, 62), (214, 158, 92), (240, 200, 132), (255, 230, 172), (255, 246, 214)]
ROSSO = [(92, 14, 30), (146, 24, 34), (200, 44, 36), (236, 84, 44), (255, 138, 70), (255, 196, 120)]
AZZURRO = [(16, 30, 92), (22, 62, 150), (34, 108, 204), (62, 160, 236), (130, 212, 255), (214, 246, 255)]
AVORIO = [(130, 104, 84), (180, 152, 118), (224, 204, 164), (246, 236, 206), (255, 252, 238)]
LUCE = np.array([-.42, -.78, .46]); LUCE = LUCE/np.linalg.norm(LUCE)
rng = np.random.default_rng(7)

class Tavola:
    def __init__(self, w, h):
        self.w, self.h = w*S, h*S
        self.a = np.zeros((self.h, self.w, 4), np.uint8)
        self.Y, self.X = np.mgrid[0:self.h, 0:self.w]/S
    def maschera(self, punti, morbido=True):
        """Poligono; morbido = angoli arrotondati con una curva di Catmull-Rom."""
        p = np.array(punti, float)
        if morbido:
            n, q = len(p), []
            for i in range(n):
                a, b, c, d = p[i-1], p[i], p[(i+1) % n], p[(i+2) % n]
                for u in np.linspace(0, 1, 9)[:-1]:
                    q.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
            p = np.array(q)
        m = np.zeros((self.h, self.w), np.uint8)
        cv2.fillPoly(m, [np.round(p*S*8).astype(np.int32)], 255, shift=3)
        return m > 0
    def volume(self, m, tondo):
        """Luce come se la forma fosse gonfia: tondo = quanto dista dal bordo il punto piu' alto."""
        d = np.minimum(cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5)/S, tondo)/tondo
        z = np.sqrt(np.maximum(0, 1-(1-d)**2))*tondo
        z = cv2.GaussianBlur(z.astype(np.float32), (0, 0), 1.2*S)
        gx, gy = cv2.Sobel(z, cv2.CV_32F, 1, 0, ksize=3)*S/8, cv2.Sobel(z, cv2.CV_32F, 0, 1, ksize=3)*S/8
        n = np.sqrt(gx*gx+gy*gy+1)
        return np.clip((-gx*LUCE[0]-gy*LUCE[1]+LUCE[2])/n*.62+.3, 0, 1)
    def tinta(self, m, luce, tinte):
        t = np.array(tinte); i = np.clip((luce*len(t)).astype(int), 0, len(t)-1)
        self.a[m, :3] = t[i[m]]; self.a[m, 3] = 255
    def forma(self, punti, tinte, tondo=8, segno=None, morbido=True, bordo=1.3):
        m = self.maschera(punti, morbido)
        if bordo:
            fuori = cv2.dilate(m.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(bordo*2*S)+1,)*2)) > 0
            self.a[fuori & ~m] = (*BUIO, 255)
        l = self.volume(m, tondo)
        if segno is not None: l = np.clip(l+segno(self.X, self.Y), 0, 1)
        self.tinta(m, l, tinte); return m
    def linea(self, punti, colore, largo=1.):
        cv2.polylines(self.a, [np.round(np.array(punti, float)*S*8).astype(np.int32)], False, (*colore, 255), max(1, round(largo*S)), cv2.LINE_8, 3)
    def penna(self, x, y, gradi, lungo, largo, tinte, punta=None, curva=.12):
        """Una piuma dalla base (x, y): gradi 0 = verso destra, 90 = in basso."""
        r = math.radians(gradi); c, s = math.cos(r), math.sin(r)
        def da(u, v): return (x+(u*c-(v+curva*lungo*(u/lungo)**2)*s), y+(u*s+(v+curva*lungo*(u/lungo)**2)*c))
        su = [(0, 1), (.12, .5), (.3, .86), (.55, 1), (.78, .82), (.93, .42), (1.02, 0)]
        p = [da(0, -largo*.1)]+[da(u*lungo, -v*largo/2) for u, v in su[1:]]+[da(u*lungo, v*largo/2) for u, v in reversed(su[1:-1])]+[da(0, largo*.1)]
        U = ((self.X-x)*c+(self.Y-y)*s)/lungo; V = (-(self.X-x)*s+(self.Y-y)*c)/largo-curva*lungo/largo*U*U
        barbe = lambda X, Y: np.where(((U*lungo-abs(V)*largo*.9) % 5) < 1.1, -.16, .03)+.1*(U-.4)-.22*(V > .02)
        m = self.forma(p, tinte, largo*.42, barbe)
        if punta: self.tinta(m & (U > .74+.12*abs(V)), self.volume(m, largo*.42)+barbe(0, 0), punta)
        self.linea([da(0, 0), da(lungo*.5, 0), da(lungo*.88, 0)], tinte[-1], .8)
    def finita(self):
        """Riduce: colore del punto al centro (niente sfumature sporche), bordo netto."""
        a = self.a.reshape(self.h//S, S, self.w//S, S, 4).astype(float); op = a[..., 3:]/255
        q = op.sum((1, 3)); rgb = (a[..., :3]*op).sum((1, 3))/np.maximum(q, 1e-6)
        out = np.zeros((self.h//S, self.w//S, 4), np.uint8); m = q[..., 0] > S*S*.45
        out[m, :3] = rgb[m]; out[m, 3] = 255; return Image.fromarray(out)

pezzi = {}
def aggiungi(nome, im, px, py):                        # px, py = perno
    x0, y0, x1, y1 = im.getbbox(); pezzi[nome] = (im.crop((x0, y0, x1, y1)), px-x0, py-y0)
def squame(passo=9, forza=.17):                        # file sfalsate di mezzelune
    def f(X, Y):
        riga = np.floor(Y/(passo*.62)); u = (X+(riga % 2)*passo/2) % passo-passo/2; v = Y % (passo*.62)
        r = np.hypot(u, v-passo*.02); return np.where(abs(r-passo*.52) < .9, -forza*1.25, np.where(r < passo*.3, forza*.5, 0))
    return f

# ---- Corpo: un anello del serpente, testa verso sinistra. Dorso di giada, greca d'oro, pancia a placche
t = Tavola(76, 104); cx, cy = 38, 52
def anello(r, x0=8, x1=64):
    return [(x0+4, cy-r*.9), (x0+16, cy-r), (x1-10, cy-r), (x1, cy-r*.82), (x1+4, cy), (x1, cy+r*.82), (x1-10, cy+r), (x0+16, cy+r), (x0+4, cy+r*.9), (x0, cy)]
t.forma(anello(40), GIADA, 30, squame())
V = (t.Y-cy)/40; dentro = t.a[..., 3] > 0; corpo = dentro & (t.a[..., 0] != BUIO[0])
cil = np.clip(.62-.62*V, 0, 1)                         # luce dall'alto sul cilindro
t.tinta(corpo & (V > -1) & (V < .22), np.clip(cil*.92+squame()(t.X, t.Y), 0, 1), GIADA)
gradino = np.where((t.X % 14) < 7, .04, -.02)          # greca a gradini
t.tinta(corpo & (V > .16+gradino) & (V < .38+gradino), np.clip(.86-.5*V-np.where((t.X % 14) < 1.2, .2, 0), 0, 1), ORO)
t.a[corpo & (abs(V-.16-gradino) < .025)] = (*BUIO, 255); t.a[corpo & (abs(V-.38-gradino) < .025)] = (*BUIO, 255)
t.tinta(corpo & (V > .405+gradino), np.clip(1.12-.9*V-np.where((t.X % 11) < 1.6, .32, 0), 0, 1), PANCIA)
aggiungi('anello', t.finita(), cx, cy)

# ---- Piume del dorso: due ciuffi diversi, piu' quella che brilla (il bersaglio)
for n, tinte in enumerate(((ROSSO, ORO), (AZZURRO, ROSSO))):
    t = Tavola(110, 90)
    for i, (g, l, w) in enumerate(((-64, 40, 13), (-48, 52, 15), (-33, 60, 16), (-19, 58, 15), (-6, 46, 13))):
        t.penna(18+i*4, 70+i*1.5, g, l, w, tinte[0] if i % 2 == 0 else ORO if n else GIADA, tinte[1] if i % 2 == 0 else ROSSO if n else ORO)
    aggiungi('cresta'+str(n), t.finita(), 26, 74)
t = Tavola(120, 110)
for g, l in ((-78, 56), (-14, 56), (-62, 74), (-30, 74), (-46, 88)): t.penna(24, 88, g, l, 21, ORO, AVORIO, .05)
aggiungi('bersaglio', t.finita(), 24, 88)

# ---- Coda: ventaglio lungo
t = Tavola(230, 190)
for i, (g, l) in enumerate(((-34, 128), (34, 128), (-22, 160), (22, 160), (-11, 184), (11, 184), (0, 200))):
    p = [AZZURRO, AZZURRO, ROSSO, ROSSO, ORO, ORO, GIADA][i]; t.penna(16, 95, g, l, 25, p, [ORO, ORO, ORO, ORO, ROSSO, ROSSO, ORO][i], .03*(1 if g > 0 else -1))
for g, l in ((-40, 44), (40, 44), (-20, 54), (20, 54), (0, 58)): t.penna(12, 95, g, l, 17, GIADA, None, 0)
aggiungi('coda', t.finita(), 14, 95)

# ---- Ala: copritrici di giada e remiganti di tre colori. Perno alla spalla
t = Tavola(250, 250)
for i in range(9):
    u = i/8; t.penna(26+58*u, 198-64*u, -4-62*u, 92+44*math.sin(u*2.6), 22, [AZZURRO, ROSSO, ORO][i % 3], [ROSSO, ORO, ROSSO][i % 3], .06)
for i in range(8):
    u = i/7; t.penna(20+58*u, 196-66*u, -2-62*u, 56+16*math.sin(u*2.8), 18, GIADA, None, .05)
t.forma([(10, 208), (22, 186), (50, 154), (78, 122), (92, 108), (96, 118), (82, 142), (56, 174), (30, 206), (18, 216)], ORO, 7, squame(7))
aggiungi('ala', t.finita(), 20, 204)

# ---- Testa (di profilo, guarda a sinistra): collare di piume, cranio, muso, occhio. La mandibola e' un pezzo a parte
def collare(t, x, y, misure, k=1.):
    for g, l, w, p, q in misure: t.penna(x+10*math.cos(math.radians(g)), y+20*math.sin(math.radians(g)), g, l*k, w, p, q, .04)
t = Tavola(300, 260); hx, hy = 150, 140                # dietro: il collare che si apre a ventaglio
giro = [(g, 104-abs(g+20)*.16, 24, [ROSSO, AZZURRO, ORO][i % 3], [ORO, ORO, ROSSO][i % 3]) for i, g in enumerate(range(-108, 80, 15))]
collare(t, hx, hy, sorted(giro, key=lambda m: -abs(m[0]+15)))
corto = [(g, 66, 20, GIADA, None) for g in range(-100, 78, 17)]
collare(t, hx-6, hy, sorted(corto, key=lambda m: -abs(m[0]+15)))
aggiungi('collare', t.finita(), hx, hy)

t = Tavola(260, 200); hx, hy = 170, 104                # cranio e muso
for x, y, g, l in ((160, 66, -52, 62), (146, 62, -66, 54), (132, 60, -80, 42)): t.penna(x, y, g, l, 15, ROSSO, ORO, .08)
t.forma([(196, 70), (206, 100), (196, 132), (160, 140), (118, 130), (80, 124), (46, 124), (24, 116), (17, 100), (24, 82), (46, 72), (76, 66), (100, 50), (132, 42), (168, 48)], GIADA, 26, squame(10))
t.forma([(22, 112), (17, 98), (24, 81), (46, 71), (62, 70), (58, 84), (64, 98), (54, 112), (38, 117)], ORO, 11)          # punta del muso, becco d'oro
t.forma([(20, 112), (50, 110), (84, 112), (122, 116), (160, 126), (158, 135), (118, 129), (80, 123), (46, 124), (26, 119)], ORO, 6)   # labbro
t.forma([(34, 88), (42, 84), (46, 90), (40, 95)], [BUIO, BUIO], 2, bordo=0)                                             # narice
t.forma([(92, 90), (108, 74), (134, 68), (148, 82), (134, 98), (108, 100)], [BUIO, BUIO], 4, bordo=.6)                    # orbita
t.forma([(100, 90), (112, 78), (130, 74), (141, 83), (130, 93), (112, 95)], [(214, 70, 10), (255, 140, 20), (255, 204, 40), (255, 236, 110), (255, 250, 200)], 7, bordo=0)
t.forma([(117, 77), (121, 80), (122, 87), (118, 94), (114, 88), (114, 81)], [BUIO, BUIO], 3, bordo=0)
t.forma([(78, 84), (84, 74), (104, 60), (134, 46), (166, 40), (152, 58), (138, 74), (118, 80), (98, 86), (86, 92)], ORO, 8, squame(8))   # arcata: scende sull'occhio
for q in ([(150, 50), (158, 34), (178, 20), (206, 14), (188, 28), (176, 44), (166, 58)], [(134, 48), (138, 34), (152, 20), (172, 10), (160, 26), (152, 42), (146, 54)]): t.forma(q, AVORIO, 7, lambda X, Y: np.where((X+Y) % 9 < 1.2, -.18, 0))
for x, l in ((36, 30), (54, 13), (68, 12), (82, 11), (96, 10)):                                                          # zanne
    t.forma([(x-4.5, 117), (x+4.5, 117), (x+2, 117+l*.6), (x-2.5, 117+l)], AVORIO, 4, morbido=False, bordo=1)
for x, y, q in ((166, 92, 9), (180, 84, 7), (178, 104, 8), (164, 110, 7)):                                               # borchie di turchese sulla guancia
    t.forma([(x-q*.7, y), (x, y-q*.7), (x+q*.7, y), (x, y+q*.7)], AZZURRO, 4)
aggiungi('testa', t.finita(), hx, hy)
t = Tavola(220, 120); hx, hy = 150, 30                 # mandibola: perno alla cerniera
t.forma([(160, 16), (164, 40), (140, 58), (100, 56), (62, 48), (36, 42), (24, 30), (34, 24), (70, 28), (110, 26), (140, 18)], GIADA, 14, squame(9))
t.forma([(140, 57), (100, 56), (62, 48), (36, 42), (24, 31), (34, 33), (66, 38), (104, 44), (142, 44)], PANCIA, 8)
t.forma([(38, 27), (72, 30), (112, 28), (138, 21), (132, 27), (108, 34), (72, 36), (44, 33)], ROSSO, 5, bordo=.6)
for x, l in ((38, 17), (54, 9), (68, 9), (84, 8)): t.forma([(x-4, 30), (x+4, 30), (x, 30-l)], AVORIO, 4, morbido=False, bordo=1)
for x, y, g, l in ((128, 54, 118, 36), (112, 55, 126, 44), (96, 53, 134, 34)): t.penna(x, y, g, l, 12, ORO, ROSSO, -.06)  # barba di piume
aggiungi('mandibola', t.finita(), hx, hy)

# ---- Karu: gli originali grandi, ridotti alla misura del gioco con il bordo scuro
LUCE_K = np.array([110, 88])                           # rosso e verde medi: gli originali cambiano luce da una posa all'altra
def karu(nome, alto=132):
    im = Image.open(qui.parent/'Personaggi'/(nome+'.png')).convert('RGBA'); a = np.array(im); a[a[..., 3] < 200] = 0
    _, zone, dati_, _ = cv2.connectedComponentsWithStats((a[..., 3] > 0).astype(np.uint8)); a[zone != 1+int(np.argmax(dati_[1:, 4]))] = 0
    im = Image.fromarray(a); im = im.crop(im.getbbox()); k = alto/im.height
    b = np.array(im.convert('RGBa').resize((round(im.width*k), alto), Image.BOX).convert('RGBA')); b[b[..., 3] < 118] = 0; b[b[..., 3] > 0, 3] = 255
    c = b[..., :3].astype(float); g = LUCE_K/c[b[..., 3] > 0].mean(0)[:2]; c = np.clip(c*[*g, g.mean()], 0, 255); c = np.clip((c-90)*1.1+94, 0, 255);   # tutte le pose con la stessa luce
    b[..., :3] = np.round(c/9)*9
    b = np.pad(b, ((2, 2), (2, 2), (0, 0))); m = b[..., 3] > 0; fuori = cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    b[fuori & ~m] = (*BUIO, 255); return Image.fromarray(b)
for nome, file, px in (('karu_fermo', 'Karu_idle1', .56), ('karu_mira', 'Karu_shoot', .56), ('karu_scocca', 'Karu_shoot_release', .56), ('karu_su', 'Karu_aim_up', .52), ('karu_su2', 'Karu_aim_up_release', .52)):
    im = karu(file); aggiungi(nome, im, im.width*px, im.height-3)

# ---- Karu a cavalcioni: busto senza gambe, coscia e stinco a parte, sella, foglie del mantello che sventolano
LEGNO = [(84, 44, 10), (130, 76, 20), (168, 100, 28), (198, 124, 42), (224, 158, 80)]
FOGLIA = [(20, 38, 6), (40, 64, 10), (66, 94, 16), (98, 128, 28), (142, 168, 54)]
def busto(nome, arco):                                 # arco = fino a che x arriva l'arco, che resta intero
    im, px, py = pezzi[nome]; b = np.array(im); H, W = b.shape[:2]; y, x = np.mgrid[0:H, 0:W]
    v = b[..., 1].astype(int) >= b[..., 0].astype(int); tieni = (y < 86) | (x < arco) | (v & (b[..., :3].sum(-1) > 90) & (y < 104))
    b[~tieni | (b[..., 3] == 0)] = 0; n, zone, dati_, _ = cv2.connectedComponentsWithStats((b[..., 3] > 0).astype(np.uint8), connectivity=4)
    for i in range(1, n):
        if dati_[i, 4] < 40: b[zone == i] = 0
    q = b[..., 3] > 0; chiaro = q & (b[..., :3] != BUIO).any(-1); fuori = cv2.dilate(chiaro.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; b[fuori & ~q] = (*BUIO, 255); return Image.fromarray(b)
for nome, arco in (('karu_mira', 20), ('karu_scocca', 20), ('karu_su', 14), ('karu_su2', 14)):
    aggiungi(nome.replace('karu', 'busto'), busto(nome, arco), pezzi[nome][1]-3, 92)
t = Tavola(70, 60)                                     # coscia: dall'anca (52, 16) al ginocchio (20, 34)
t.forma([(58, 8), (62, 20), (52, 29), (36, 36), (23, 42), (13, 38), (12, 29), (22, 22), (38, 11), (50, 5)], LEGNO, 10, lambda X, Y: np.where((X*.5+Y) % 7 < .8, -.1, 0))
for x, y, g, l in ((60, 6, 122, 26), (52, 4, 134, 30), (44, 6, 146, 27), (62, 12, 104, 24)): t.penna(x, y, g, l, 11, FOGLIA, None, .04)
aggiungi('coscia', t.finita(), 52, 14)
t = Tavola(60, 80)                                     # stinco dal ginocchio (34, 12) al piede
t.forma([(26, 8), (34, 4), (42, 9), (43, 24), (40, 40), (38, 54), (28, 54), (27, 40), (24, 24)], LEGNO, 8)
t.forma([(27, 46), (39, 47), (40, 58), (34, 64), (20, 65), (8, 66), (5, 61), (12, 56), (22, 53)], LEGNO, 7)
for x in (9, 13, 17): t.linea([(x, 61), (x+1.4, 65)], LEGNO[0], .9)
for y in (22, 27, 32): t.forma([(24.4, y), (43, y+.8), (42.6, y+4.6), (24.8, y+4)], ORO[1:5], 3, morbido=False, bordo=.5)
t.forma([(25, 37), (41.4, 38), (40.6, 45), (26.6, 44.4)], FOGLIA[1:], 4, bordo=.7)
aggiungi('stinco', t.finita(), 34, 12)
t = Tavola(90, 80)                                     # sella: coperta tessuta con arcione e nappe. Perno in cima al dorso
def coperta(X, Y):
    u, f = X-45, Y-18; g = abs((u+60) % 12-6); return np.where(abs(f-34-g*.9) < 1.5, .34, np.where(abs(f-22+g*.6) < 1.1, .26, np.where(u % 4 < .8, -.07, 0)))
t.forma([(17, 20), (30, 13), (60, 13), (73, 20), (76, 40), (74, 60), (62, 63), (45, 65), (28, 63), (16, 60), (14, 40)], ROSSO, 16, coperta)
t.forma([(16, 56), (30, 59), (45, 61), (60, 59), (74, 56), (74, 62), (60, 66), (45, 68), (30, 66), (15, 62)], ORO, 4, bordo=.7)
for x in range(20, 74, 9): t.penna(x, 64+2*math.sin((x-14)/60*math.pi), 90, 13, 6, AZZURRO if x % 2 else ORO, ROSSO, 0)
t.forma([(20, 21), (16, 8), (22, 4), (29, 10), (34, 17), (56, 17), (62, 9), (70, 5), (74, 11), (69, 22), (45, 26)], LEGNO, 7)
t.forma([(20, 6), (23, 4.6), (25, 7), (23, 10), (20, 9)], ORO, 2, bordo=.5); t.forma([(68, 7), (71, 6), (72, 9), (70, 11), (67, 10)], ORO, 2, bordo=.5)
aggiungi('sella', t.finita(), 45, 20)
for i, (l, w) in enumerate(((34, 12), (28, 11))):
    t = Tavola(56, 30); t.penna(8, 15, 0, l, w, FOGLIA if i else [FOGLIA[0]]+FOGLIA[:4], None, .02); aggiungi('foglia'+str(i), t.finita(), 9, 15)

# ---- La maschera spaccata e il volto che c'e' sotto
base, bx, by = pezzi['karu_fermo']; b = np.array(base); H, W = b.shape[:2]
testa = [(26, 0), (34, 0), (34, 12), (50, 12), (50, 0), (61, 0), (59, 16), (55, 22), (53, 30), (48, 36), (39, 42), (34, 36), (30, 27), (28, 18)]
m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(testa)], 1)
verde = b[..., 1].astype(int) > b[..., 0].astype(int)+4; m[verde] = 0; vuoto = cv2.dilate(m, np.ones((3, 3), np.uint8)); vuoto[verde] = 0
taglio = np.zeros((H, W), np.uint8); cv2.fillPoly(taglio, [np.array([(0, 0), (43, 0), (40, 13), (45, 18), (38, 24), (43, 30), (39, 44), (0, 44)])], 1)
for nome, parte in (('maschera_sx', m*taglio), ('maschera_dx', m*(1-taglio))):
    q = b.copy(); q[parte == 0] = 0; aggiungi(nome, Image.fromarray(q), 41, 22)
PELLE = [(84, 44, 10), (130, 76, 20), (170, 102, 28), (200, 126, 44), (226, 160, 84)]
CANUTO = [(92, 88, 104), (140, 138, 154), (190, 190, 200), (228, 230, 234), (252, 252, 250)]
t = Tavola(W, H)
t.forma([(27, 20), (28, 9), (35, 3), (43, 1), (51, 4), (57, 11), (58, 22), (59, 30), (57, 37), (54, 34), (52, 41), (48, 37), (36, 37), (32, 42), (30, 35), (26, 38), (27, 30)], CANUTO, 9, lambda X, Y: np.where((X+Y*.25) % 5 < 1, -.22, 0))   # capelli bianchi lunghi
t.forma([(31, 17), (33, 11), (41, 8), (49, 11), (52, 18), (50, 27), (45, 33), (39, 34), (34, 29)], PELLE, 12, bordo=.8)
t.forma([(30, 12), (36, 6), (43, 4), (51, 7), (54, 13), (48, 11.5), (41, 10), (35, 12)], CANUTO, 4, bordo=.5)
t.forma([(29, 12.5), (36, 9), (43, 8), (51, 10.5), (56, 14), (55, 17), (50, 13.5), (43, 11.4), (36, 12.4), (30, 16)], [(30, 70, 14), (62, 118, 20), (120, 176, 40)], 2, bordo=.6)   # fascia di foglie
for x in (36.5, 45.5):                                                                                   # occhi stanchi e buoni, sopracciglia bianche
    t.forma([(x-3, 18.6), (x, 17.4), (x+3, 18.8), (x, 20.6)], [(250, 246, 232)]*2, 2, morbido=False, bordo=.7); t.forma([(x-1.2, 17.8), (x+.8, 17.8), (x+.8, 20.2), (x-1.2, 20.2)], [(60, 34, 16)]*2, 1, morbido=False, bordo=0)
t.linea([(32.5, 16.6), (36, 14.8), (39.6, 16)], CANUTO[3], 1.7); t.linea([(43, 16), (46.4, 14.8), (50, 16.8)], CANUTO[3], 1.7)
t.linea([(40.4, 18), (39.4, 23), (41.6, 23.6)], PELLE[0], 1)
for y in (23.4, 25.6): t.linea([(33.4, y), (36.6, y+.8)], (246, 244, 236), 1); t.linea([(46.4, y+.8), (50, y)], (246, 244, 236), 1)   # segni di pittura
t.forma([(34, 26), (41, 25.4), (49, 26), (49, 33), (45, 41), (41, 46), (37, 41), (33.6, 33)], CANUTO, 7, lambda X, Y: np.where(X % 4 < .9, -.2, 0), bordo=.8)                          # barba
t.linea([(38, 28.4), (41, 29.2), (44, 28.4)], (120, 52, 40), 1.1)
v = Image.fromarray(np.where((vuoto > 0)[..., None], 0, b).astype(np.uint8)); v.alpha_composite(t.finita()); aggiungi('karu_volto', v, bx, by)
sb, sx, sy = pezzi['busto_scocca']; b = np.array(sb); sposta = 5                                         # lo stesso volto sul busto a cavallo
m2 = np.zeros(b.shape[:2], np.uint8); cv2.fillPoly(m2, [np.array(testa)+[sposta, 0]], 1); m2[b[..., 1].astype(int) > b[..., 0].astype(int)+4] = 0; vuoto = cv2.dilate(m2, np.ones((3, 3), np.uint8)); vuoto[b[..., 1].astype(int) > b[..., 0].astype(int)+4] = 0
v = Image.fromarray(np.where((vuoto > 0)[..., None], 0, b).astype(np.uint8)); v.alpha_composite(t.finita().crop((0, 0, W, 50)), (sposta, 0)); aggiungi('busto_volto', v, sx, sy)

# ---- Isole sospese: ritagliate dal vecchio sfondo della scena 22 (contorno a mano, bordo trovato da grabCut)
cielo = np.array(Image.open(assets/'cielo4.webp').convert('RGB').resize((800, 600), Image.NEAREST))
def isola(nome, contorno, px, py, buchi=()):
    x0, y0 = np.min(contorno, 0)-6; x1, y1 = np.max(contorno, 0)+6; a = cielo[y0:y1, x0:x1].copy(); m = np.zeros(a.shape[:2], np.uint8)
    cv2.fillPoly(m, [np.array(contorno)-[x0, y0]], 1); dentro = cv2.erode(m, np.ones((3, 3), np.uint8), iterations=5)
    g = np.where(dentro > 0, cv2.GC_PR_FGD, np.where(m > 0, cv2.GC_PR_FGD, cv2.GC_BGD)).astype(np.uint8)
    r, v, b = (a[..., i].astype(int) for i in range(3)); g[(b > r+45) & (b > v-12)] = cv2.GC_BGD               # cielo e giungla lontana: azzurri
    g[(m > 0) & (r > b+14)] = cv2.GC_FGD
    for q in buchi: h = np.zeros_like(m); cv2.fillPoly(h, [np.array(q)-[x0, y0]], 1); g[(h > 0) & (r < b+40)] = cv2.GC_BGD
    cv2.grabCut(cv2.cvtColor(a, cv2.COLOR_RGB2BGR), g, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    pieno = np.isin(g, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8); n, zone, dati_, _ = cv2.connectedComponentsWithStats(pieno)
    pieno = (zone == 1+int(np.argmax(dati_[1:, 4]))).astype(np.uint8)
    n, zone, dati_, _ = cv2.connectedComponentsWithStats(1-pieno)                                            # niente forellini
    for i in range(1, n):
        if dati_[i, 4] < 60: pieno[zone == i] = 1
    pieno[(b > 140) & (b > r+50)] = 0; pieno = cv2.erode(pieno, np.ones((2, 2), np.uint8))
    out = np.dstack([a, pieno*255]); out = np.pad(out, ((2, 2), (2, 2), (0, 0))); q = out[..., 3] > 0
    fuori = cv2.dilate(q.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; out[fuori & ~q] = (*BUIO, 255)
    aggiungi(nome, Image.fromarray(out), px-x0+2, py-y0+2)
isola('isola1', [(112, 436), (120, 420), (150, 414), (158, 402), (180, 404), (186, 418), (290, 418), (310, 428), (308, 448), (270, 492), (214, 540), (204, 540), (160, 500), (118, 460)], 212, 436)
isola('isola2', [(470, 356), (474, 336), (532, 326), (548, 288), (584, 300), (580, 232), (572, 182), (600, 168), (650, 156), (694, 156), (734, 180), (732, 228), (762, 222), (782, 262), (782, 330), (780, 392), (744, 432), (690, 480), (664, 508), (640, 500), (560, 456), (498, 412), (476, 380)], 626, 350,
      buchi=[[(612, 332), (612, 250), (626, 226), (650, 220), (670, 228), (682, 250), (680, 332)]])

# ---- Radici luminose appese sotto l'isola: il punto da colpire
LINFA = [(74, 40, 24), (120, 70, 34), (168, 108, 48), (214, 154, 74), (246, 206, 118)]
def radice(t, x, y, lungo, piega, largo):
    s1, s2 = [], []
    for u in np.linspace(0, 1, 12):
        X = x+piega*math.sin(u*2.6)+4*math.sin(u*9+x); Y = y+lungo*u; w = largo*(1-u)**.7+1; s1.append((X-w, Y)); s2.append((X+w, Y))
    t.forma(s1+s2[::-1], LINFA, largo, lambda X, Y: np.where((Y+X*.6) % 9 < 1.3, -.2, 0), morbido=False)
t = Tavola(130, 130)
for x, l, p, w in ((40, 72, -20, 5), (92, 66, 22, 5), (52, 96, -8, 7), (80, 92, 12, 7), (66, 112, 4, 8)): radice(t, x, 6, l, p, w)
for x, y, q in ((63, 34, 11), (50, 56, 7), (80, 58, 8), (68, 78, 7)):
    t.forma([(x, y-q), (x+q*.8, y+q*.2), (x, y+q), (x-q*.8, y+q*.2)], [(30, 110, 60), (60, 190, 70), (140, 240, 90), (220, 255, 160), (250, 255, 230)], q*.8)
aggiungi('radici', t.finita(), 66, 8)

# ---- Foglio unico
def foglio():
    ordine = sorted(pezzi.items(), key=lambda v: -v[1][0].height); L, x, y, alto = 1020, 0, 0, 0; posti = {}
    for nome, (im, px, py) in ordine:
        if x+im.width > L: x, y, alto = 0, y+alto+2, 0
        posti[nome] = [x, y, im.width, im.height, round(px), round(py)]; x += im.width+2; alto = max(alto, im.height)
    f = Image.new('RGBA', (L, y+alto))
    for nome, (im, _, _) in pezzi.items(): f.paste(im, tuple(posti[nome][:2]))
    return f, posti
if __name__ == '__main__':
    f, posti = foglio(); f.save(assets/'karu_pezzi.png', optimize=True)
    (qui/'play'/'karu_dati.js').write_text('// Generato da serpente.py. pezzo: [x, y, larghezza, altezza, perno].\nconst KARU='+json.dumps(posti)+';\n', encoding='utf8')
    print('karu_pezzi.png', f.size, (assets/'karu_pezzi.png').stat().st_size, {k: v[2:4] for k, v in posti.items()})
