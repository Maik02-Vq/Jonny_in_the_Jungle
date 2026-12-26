"""Prepara il finale: isole che galleggiano (scena 23), isole del portale (scena 22), balestra del sole.

Scrive play/assets/isole_fondo.webp, play/assets/portale_fondo.webp, play/assets/isole_pezzi.png e play/isole_dati.js.
Isole, nuvole e sfera sono ritagliate dagli sfondi dipinti e sotto si ricostruisce il cielo; balestra, dardo e
bersagli sono disegnati qui con gli attrezzi di serpente.py.
Richiede: pip install pillow numpy opencv-python-headless. Uso: python isole.py
"""
import json
import math
import cv2
import numpy as np
from PIL import Image
import serpente as sp
from serpente import Tavola, assets, qui, ORO

pezzi, posti = {}, {'isole': [], 'nuvole': []}
def aggiungi(nome, im, px, py):
    x0, y0, x1, y1 = im.getbbox(); pezzi[nome] = (im.crop((x0, y0, x1, y1)), px-x0, py-y0)

# ---- Scena 23: il cielo e' una sfumatura riga per riga; quello che se ne stacca e' un'isola o una nuvola
ponte = np.array(Image.open(assets/'ponte.webp').convert('RGB').resize((800, 600), Image.NEAREST))
ALTO = 390
p = ponte[:ALTO, 130:590].astype(int); d = p[..., 2]-p[..., 0]
riga = np.array([np.median(p[y][d[y] > np.percentile(d[y], 60)], axis=0) for y in range(ALTO)])
riga = np.stack([np.convolve(np.pad(riga[:, c], 12, 'edge'), np.ones(25)/25, 'valid') for c in range(3)], 1)
stacco = np.abs(ponte[:ALTO].astype(int)-riga[:, None]).sum(2)
pieno = (stacco > 20).astype(np.uint8); pieno[:, :134] = 0; pieno[:, 606:716] = 0
pieno[40:75, 231:233] = 0; pieno[150:194, 706:] &= (stacco[150:194, 706:] > 60).astype(np.uint8)          # si toccavano appena
pieno = cv2.morphologyEx(pieno, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); pieno[40:75, 231:233] = 0
pieno[180:200, 700:722] = 0
x0, y0, x1, y1 = 473, 308, 498, 345; q = pieno[y0:y1, x0:x1]; pieno[y0-2:y1+2, x0-2:x1+2] = 0        # l'isola piu' lontana tocca le nuvole basse
pieno[y0:y1, x0:x1] = ((stacco[y0:y1, x0:x1] > 24) & (ponte[y0:y1, x0:x1, 0].astype(int) < riga[y0:y1, None, 0]+8)).astype(np.uint8)
n, zone, dati, centri = cv2.connectedComponentsWithStats(pieno, connectivity=4)
via = np.zeros((600, 800), np.uint8)
for i in range(1, n):
    x, y, w, h, area = dati[i]
    if area < 60 or w > 110 or y+h > 350 or x+w >= 796 or x+w > 607 and x < 712: continue
    m = zone == i; colore = ponte[:ALTO][m].mean(0); isola = colore[0] < riga[y+h//2][0]+14 and h > w*.8
    if not isola and (x > 700 or x+w > 600): continue                              # tagliate dal raggio: restano dipinte
    a = np.zeros((600, 800, 4), np.uint8); a[:ALTO][m] = np.dstack([ponte[:ALTO], np.full((ALTO, 800), 255, np.uint8)])[m]
    nome = ('isola' if isola else 'nuvola')+str(len(posti['isole' if isola else 'nuvole']))
    if isola: px, py = x+w/2, y+h*.3
    else: px, py = x+w/2, y+h/2
    aggiungi(nome, Image.fromarray(a), px, py); posti['isole' if isola else 'nuvole'].append([nome, round(px), round(py), int(w), int(h)])
    via[:ALTO][m] = 1
fondo = ponte.copy(); largo = cv2.dilate(via, np.ones((7, 7), np.uint8))[:ALTO] > 0
rumore = np.random.default_rng(3).integers(-1, 2, (ALTO, 800, 1))
fondo[:ALTO][largo] = np.clip(riga[:, None]+rumore, 0, 255).astype(np.uint8)[largo]
# La sfera d'oro sul pilastro: si stacca; il raggio resta, senza le scintille dipinte
yy, xx = np.mgrid[0:600, 0:800]; tondo = (xx-665)**2+(yy-207.5)**2 <= 17.6**2
a = np.dstack([ponte, np.where(tondo, 255, 0).astype(np.uint8)]); aggiungi('sfera', Image.fromarray(a), 665, 208)
lum = ponte.astype(int).sum(2); raggio = np.zeros((600, 800), np.uint8); zona = slice(0, 190), slice(632, 698)
liscio = cv2.medianBlur(ponte[zona].copy(), 9); diff = np.abs(ponte[zona].astype(int)-liscio).sum(2); q = ponte[zona].copy(); s = cv2.dilate((diff > 26).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; q[s] = liscio[s]
fondo[zona] = q
buco = cv2.dilate(tondo.astype(np.uint8), np.ones((5, 5), np.uint8)); buco[224:] = 0; fondo = cv2.inpaint(fondo, buco, 5, cv2.INPAINT_TELEA)
Image.fromarray(fondo).save(assets/'isole_fondo.webp', quality=92, method=6)

# ---- Scena 22: le due isole del portale sono gia' ritagliate da serpente.py; sotto si ricostruisce il paesaggio
cielo = np.array(Image.open(assets/'cielo4.webp').convert('RGB').resize((800, 600), Image.NEAREST)); buco = np.zeros((600, 800), np.uint8)
for nome, (cx, cy) in (('isola1', (212, 436)), ('isola2', (626, 350))):
    im, px, py = sp.pezzi[nome]; m = np.array(im)[..., 3] > 0; x0, y0 = round(cx-px), round(cy-py); posti[nome] = [cx, cy]
    h, w = m.shape; Y0, X0 = max(0, y0), max(0, x0); Y1, X1 = min(600, y0+h), min(800, x0+w); buco[Y0:Y1, X0:X1] |= m[Y0-y0:Y1-y0, X0-x0:X1-x0].astype(np.uint8)
fuori, _ = cv2.findContours(buco, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(buco, fuori, -1, 1, -1)          # anche il vano dell'arco
buco = cv2.dilate(buco, np.ones((9, 9), np.uint8)); piccolo = cv2.resize(cielo, (400, 300), interpolation=cv2.INTER_AREA)
pieno = cv2.inpaint(piccolo, cv2.resize(buco, (400, 300), interpolation=cv2.INTER_NEAREST), 7, cv2.INPAINT_TELEA)
pieno = cv2.resize(pieno, (800, 600), interpolation=cv2.INTER_NEAREST); cielo[buco > 0] = pieno[buco > 0]
Image.fromarray(cielo).save(assets/'portale_fondo.webp', quality=90, method=6)

# ---- Balestra del sole: fusto (perno sul grilletto), un braccio dell'arco (perno all'attacco), dardo, piuma
LEGNO = [(58, 28, 16), (98, 52, 24), (146, 86, 38), (192, 126, 60), (226, 172, 98)]
FERRO = [(44, 42, 62), (82, 82, 110), (134, 138, 166), (190, 196, 214), (240, 246, 252)]
t = Tavola(80, 40)                                     # guarda a destra
t.forma([(4, 16), (13, 13), (22, 15), (24, 21), (18, 25), (5, 27)], LEGNO, 6, lambda X, Y: np.where((X+Y*.5) % 6 < 1, -.14, 0))        # calcio
t.forma([(18, 14), (66, 13.4), (69, 15), (69, 19), (44, 21), (18, 21.6)], LEGNO, 4, lambda X, Y: np.where((X*.3+Y) % 4 < .8, -.12, 0), morbido=False)
t.forma([(20, 12.4), (68, 11.6), (68, 14), (20, 14.8)], ORO, 2, morbido=False)                                                          # guida del dardo
t.forma([(27, 20), (32, 20), (29, 30), (24, 29)], LEGNO, 3); t.linea([(33, 21), (35, 25), (31.5, 27)], FERRO[1], 1.2)
t.forma([(60, 9), (68, 9), (69, 22), (61, 22)], ORO, 3, morbido=False)                                                                  # testa d'oro, dove entra l'arco
t.forma([(62.4, 12.6), (66, 12.6), (66, 18), (62.4, 18)], [(20, 70, 120), (40, 150, 220), (150, 230, 255), (240, 255, 255)], 2, morbido=False, bordo=.8)
t.forma([(38, 14.6), (46, 14.6), (45, 19), (39, 19)], ORO, 2, morbido=False, bordo=.8)
aggiungi('fusto', t.finita(), 31, 19)
t = Tavola(24, 34)                                     # il braccio alto: parte in basso e si curva indietro
t.forma([(13, 32), (17, 31), (18.4, 20), (15, 10), (8, 2.6), (5, 3.4), (10, 12), (12.6, 21)], ORO, 3.4, lambda X, Y: np.where(Y % 7 < 1.1, -.24, 0))
t.forma([(4, 1.4), (9, 2), (8, 5.4), (4, 5)], FERRO, 2, bordo=.9)
aggiungi('ramo', t.finita(), 15, 31)
t = Tavola(60, 14)
t.forma([(8, 5.8), (44, 5.8), (44, 8.2), (8, 8.2)], ORO, 1.6, morbido=False, bordo=1)
t.forma([(42, 2), (57, 7), (42, 12), (45, 7)], [(200, 90, 20), (255, 190, 60), (255, 246, 190), (255, 255, 246)], 4, morbido=False)
for q in (-1, 1): t.forma([(3, 7+4.6*q), (12, 7+4.2*q), (17, 7+q*.6), (8, 7+q*.6)], [(150, 60, 20), (230, 130, 30), (255, 214, 90)], 2, morbido=False, bordo=.9)
aggiungi('dardo', t.finita(), 40, 7)
def ritaglia_tesoro(y0, y1, nome, px, py):
    im = Image.open(assets/'tesoro11.png').convert('RGBA'); a = np.array(im); a[:y0] = 0; a[y1:] = 0; a[a[..., 3] < 200] = 0; a[a[..., 3] > 0, 3] = 255
    n, z, dd, _ = cv2.connectedComponentsWithStats((a[..., 3] > 0).astype(np.uint8)); a[z != 1+int(np.argmax(dd[1:, 4]))] = 0; aggiungi(nome, Image.fromarray(a), px, py)
ritaglia_tesoro(20, 77, 'piuma', 29, 74); ritaglia_tesoro(78, 120, 'piedistallo', 40, 80)
# ---- Bersaglio: disco del sole in pietra, spento e acceso
for nome, faccia, raggi in (('sole_spento', [(66, 70, 62), (104, 108, 92), (146, 148, 122), (186, 186, 154)], [(48, 60, 54), (84, 96, 80), (122, 130, 104)]), ('sole_acceso', ORO, [(196, 84, 20), (240, 150, 34), (255, 214, 90)])):
    t = Tavola(66, 66)
    for i in range(12):
        a = i*math.pi/6; l = 30 if i % 2 == 0 else 25; c, s_ = math.cos(a), math.sin(a)
        t.forma([(33+17*c-5*s_, 33+17*s_+5*c), (33+l*c, 33+l*s_), (33+17*c+5*s_, 33+17*s_-5*c)], raggi, 4, morbido=False)
    giro = [(33+19*math.cos(a), 33+19*math.sin(a)) for a in np.linspace(0, 2*math.pi, 25)[:-1]]; t.forma(giro, faccia, 9)
    X, Y = t.X, t.Y; r = np.hypot(X-33, Y-33); buio = (np.abs(r-14.5) < .8) & (t.a[..., 3] > 0); t.a[buio, :3] = (t.a[buio, :3]*.5).astype(np.uint8)
    scuro = (60, 40, 34) if nome == 'sole_spento' else (140, 60, 14)
    for x in (27, 39): t.forma([(x-3, 30), (x+3, 30), (x+2.4, 32.6), (x-2.4, 32.6)], [scuro]*2, 1, morbido=False, bordo=0)
    t.forma([(32, 31), (34, 31), (35.4, 36.6), (30.6, 36.6)], [scuro]*2, 1, morbido=False, bordo=0); t.forma([(28, 40), (38, 40), (36.6, 42.4), (29.4, 42.4)], [scuro]*2, 1, morbido=False, bordo=0)
    aggiungi(nome, t.finita(), 33, 33)

if __name__ == '__main__':
    sp.pezzi.clear(); sp.pezzi.update(pezzi); f, dove = sp.foglio(); f.save(assets/'isole_pezzi.png', optimize=True)
    (qui/'play'/'isole_dati.js').write_text('// Generato da isole.py. PEZZI_I: [x, y, larghezza, altezza, perno]; POSTI_I: dove stavano nello sfondo.\nconst PEZZI_I='+json.dumps(dove)+';\nconst POSTI_I='+json.dumps(posti)+';\n', encoding='utf8')
    print('isole_pezzi.png', f.size, (assets/'isole_pezzi.png').stat().st_size, len(posti['isole']), len(posti['nuvole']))
