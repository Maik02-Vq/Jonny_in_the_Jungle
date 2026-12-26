"""Il dirigibile di ferro del Capitano, disegnato punto per punto: scafo a piastre rivettate, prua a rostro, navicella, cannoni.

Scrive play/assets/dirigibile.png (prua a destra). Eliche, bandiera e luce rossa si muovono: le disegna play/dirigibile.js.
Nella prima parte si vede solo da lontano e come ombra; lo stesso disegno serve per la seconda.
"""
from pathlib import Path
import numpy as np
from PIL import Image

L, H, CY = 300, 150, 62
FERRO = [(214, 222, 226), (160, 172, 182), (112, 124, 140), (76, 84, 104), (48, 52, 74), (30, 30, 50)]
ROSSO = [(236, 92, 70), (196, 44, 48), (138, 24, 42), (86, 14, 36)]
OTTONE = [(255, 226, 140), (214, 158, 62), (142, 92, 40)]
BORDO, LUCE = (20, 14, 30), (255, 190, 90)
a = np.zeros((H, L, 4), np.uint8)
caso = np.random.default_rng(8)


def punto(x, y, c):
    x, y = int(round(x)), int(round(y))
    if 0 <= x < L and 0 <= y < H:
        a[y, x] = (*c, 255)


def rett(x, y, w, h, c):
    a[max(0, y):y+h, max(0, x):x+w] = (*c, 255)


def poligono(p, c):  # pieno, a righe
    p = np.array(p, float)
    for y in range(int(p[:, 1].min()), int(np.ceil(p[:, 1].max()))+1):
        xs = []
        for (x0, y0), (x1, y1) in zip(p, np.roll(p, -1, 0)):
            if (y0 <= y) != (y1 <= y):
                xs.append(x0+(y-y0)*(x1-x0)/(y1-y0))
        for x0, x1 in zip(sorted(xs)[::2], sorted(xs)[1::2]):
            for x in range(int(round(x0)), int(round(x1))+1):
                punto(x, y, c(x, y) if callable(c) else c)


def mezza(x):  # mezza altezza dello scafo
    u = (x-22)/250
    if u < 0 or u > 1:
        return 0
    return 41*min(1, np.sin(min(u/.40, 1)*np.pi/2)**.62)*(1 if u < .52 else np.cos((u-.52)/.48*np.pi/2)**.72)


def bordo():  # contorno scuro attorno a tutto quello che c'e' gia'
    pieno = np.pad(a[..., 3] > 0, 1)
    vicino = pieno[:-2, 1:-1] | pieno[2:, 1:-1] | pieno[1:-1, :-2] | pieno[1:-1, 2:]
    a[vicino & (a[..., 3] == 0)] = (*BORDO, 255)


# --- Pinne di coda, dietro allo scafo
def pinna(x, y):
    return ROSSO[1 if (x+y) % 17 else 2] if x < 16 else FERRO[2 if (x-y) % 13 else 4]


poligono([(6, 18), (22, 14), (62, 30), (50, 46), (28, 52)], pinna)
poligono([(6, 106), (22, 110), (62, 94), (50, 78), (28, 72)], lambda x, y: ROSSO[2] if x < 16 else FERRO[3 if (x+y) % 13 else 5])
bordo()
# --- Scafo: un sigaro di piastre, luce dall'alto
CENTINE = [40, 62, 85, 109, 133, 157, 181, 204, 226, 245]
for x in range(22, 273):
    m = mezza(x)
    for y in range(int(CY-m), int(CY+m)+1):
        v = (y-CY)/max(m, 1)
        tono = 2.3+2.5*v+.5*np.sin((x*.9+y*.4)*.21)+.35*((x//12+y//9) % 2)-(1.4 if -.72 < v < -.5 else 0)
        c = FERRO[int(np.clip(round(tono), 0, 5))]
        if .02 < v < .24:  # fascia rossa dei cappotti rossi
            c = ROSSO[int(np.clip(round(.6+5*v+.4*np.sin(x*.3)), 0, 3))]
        punto(x, y, c)
for x0 in CENTINE:  # centine curve con i rivetti
    for y in range(CY-42, CY+43):
        v = (y-CY)/42
        x = x0+round(7*(1-v*v)**.5)-3
        if abs(y-CY) < mezza(x)-1:
            punto(x, y, FERRO[5])
            punto(x+1, y, FERRO[1] if v < .1 else FERRO[3])
            if y % 5 == 0:
                punto(x-2, y, FERRO[0] if v < .2 else FERRO[2])
                punto(x+3, y, FERRO[0] if v < .2 else FERRO[2])
for v in (-.45, .26, .62):  # corsi orizzontali
    for x in range(26, 262):
        if mezza(x) > 8:
            punto(x, CY+v*mezza(x), FERRO[5])
            if x % 6 == 0:
                punto(x, CY+v*mezza(x)-2, FERRO[0] if v < 0 else FERRO[2])
for _ in range(26):  # ruggine che cola
    x, l = caso.integers(40, 235), caso.integers(4, 13)
    y = CY+int(mezza(x)*caso.uniform(.28, .7))
    for j in range(l):
        if y+j < CY+mezza(x)-1:
            punto(x, y+j, (112, 66, 56) if j < l/2 else (78, 52, 62))
# --- Prua: rostro di ferro e ottone
poligono([(236, CY-22), (258, CY-13), (296, CY+2), (258, CY+15), (236, CY+24), (246, CY+1)], lambda x, y: FERRO[int(np.clip(round(1.4+(y-CY)*.11+(0 if (x+y) % 9 else 1)), 0, 5))])
poligono([(270, CY-8), (297, CY+2), (270, CY+10)], lambda x, y: OTTONE[int(np.clip(round(1+(y-CY)*.16), 0, 2))])
for y in range(CY-17, CY+20, 5):
    punto(247, y, FERRO[0]); punto(248, y+1, FERRO[5])
# --- Navicella corazzata, appesa sotto
for x in (104, 128, 152, 176, 200):
    for y in range(94, 112):
        punto(x+(y-94)*.25, y, BORDO); punto(x+1+(y-94)*.25, y, FERRO[3])
poligono([(88, 108), (216, 108), (232, 113), (214, 128), (104, 128), (92, 120)], lambda x, y: FERRO[int(np.clip(1+(y-107)//5+(1 if x % 19 == 0 else 0), 0, 5))])
rett(92, 114, 132, 2, ROSSO[1]); rett(92, 116, 126, 1, ROSSO[3])
for x in range(98, 214, 6):
    punto(x, 110, FERRO[0]); punto(x, 124, FERRO[1])
for x in range(112, 206, 16):  # oblo' accesi
    rett(x-1, 117, 9, 7, BORDO); rett(x, 118, 7, 5, LUCE); rett(x, 118, 7, 1, (255, 232, 170)); rett(x+3, 118, 1, 5, OTTONE[2])
poligono([(206, 100), (222, 102), (229, 112), (206, 112)], FERRO[2])  # plancia
rett(212, 104, 12, 5, LUCE); rett(217, 104, 1, 5, BORDO)
for x in (118, 166):  # cannoni
    rett(x, 128, 12, 5, FERRO[4]); rett(x+8, 130, 18, 4, FERRO[3]); rett(x+8, 130, 18, 1, FERRO[1]); rett(x+25, 129, 3, 6, OTTONE[1])
# --- Motori: due gondole con la traversa, l'elica gira dietro
for x in (62, 128):
    for y in range(92, 100):
        punto(x+8, y-4, FERRO[5]); punto(x+9, y-4, FERRO[3]); punto(x+18, y-4, FERRO[5])
poligono([(54, 96), (80, 95), (87, 100), (80, 106), (54, 105)], lambda x, y: FERRO[int(np.clip(1+(y-95)//2, 0, 5))])
rett(52, 97, 3, 8, OTTONE[1])
bordo()
# --- Asta della bandiera
rett(47, 4, 2, 26, FERRO[4]); punto(47, 3, OTTONE[0]); punto(48, 3, OTTONE[0])
Image.fromarray(a).save(Path(__file__).resolve().parent/'play/assets/dirigibile.png', optimize=True)
