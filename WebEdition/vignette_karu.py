"""Le due vignette con Karu (14 e 15 nel gioco): via il deltaplano dietro a Jonny, arco di Karu ridisegnato.

Parte dai disegni in sorgenti/ e riscrive play/assets/scena13.webp e scena14.webp, sulla griglia da 2 punti.
Poi: python scenette.py 14 15, e python storia.py per la piuma d'oro.
Il modello dell'arco e' quello del combattimento (karu_shoot.png, karu_idle1.png): una sola curva, corda sottile.
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

qui = Path(__file__).resolve().parent
SCURO, LEGNO, LUCE, OMBRA = (30, 15, 8), (166, 90, 22), (226, 142, 34), (104, 54, 16)

def apri(n):
    return np.array(Image.open(qui/f'sorgenti/scena{n}_col_deltaplano.webp').convert('RGB'))[::2, ::2].copy()

def salva(a, n):
    Image.fromarray(a.repeat(2, 0).repeat(2, 1)).save(qui/f'play/assets/scena{n}.webp', lossless=True, method=5)

def zona(*poligoni):
    m = np.zeros((300, 400), np.uint8)
    for p in poligoni:
        cv2.fillPoly(m, [np.array(p, np.int32)], 1)
    return m > 0

def cielo(a, m, colonne, caso, righe=None, azzurro=False):
    """Riempie la zona con tratti di cielo della stessa riga, presi dove il cielo e' libero."""
    sorgente = a.copy()
    for y in np.nonzero(m.any(1))[0]:
        voluta = righe(y) if righe else y
        for passo in (0, 1, -1, 2, -2, 3, -3, 4, -4, 6, -6, 8, -8, 10, -10):       # se la riga e' tutta coperta, la piu' vicina
            da = min(max(voluta+passo, 0), 299)
            x0, x1 = colonne(da)
            riga = sorgente[da, x0:x1].astype(int)
            libero = np.ones(len(riga), bool)
            if azzurro:                               # niente nuvole, ali o isolotti
                libero = (riga[:, 0] < 150) & (riga[:, 2] > 190) & (riga[:, 1] > 150) & (riga[:, 2] > riga[:, 0]+70)
            if libero.sum() < 6:
                continue
            libero &= np.abs(riga-np.median(riga[libero], 0)).max(1) < 13
            if libero.sum() >= 4:
                break
        buoni = riga[libero]
        xs, k = np.nonzero(m[y])[0], 0
        while k < len(xs):
            n = caso.integers(2, 7)
            i = caso.integers(0, max(1, len(buoni)-n))
            pezzo = buoni[i:i+n]
            pezzo = pezzo[:len(xs)-k]
            a[y, xs[k:k+len(pezzo)]] = pezzo
            k += len(pezzo)

def timbro(a, da, m, x0, y0, x1, y1, X, Y, specchio=False, solo=None):
    """Copia i punti scelti di un riquadro in un altro posto, anche allo specchio."""
    pezzo, mm = da[y0:y1, x0:x1], m[y0:y1, x0:x1]
    if specchio:
        pezzo, mm = pezzo[:, ::-1], mm[:, ::-1]
    for y, x in zip(*np.nonzero(mm)):
        if 0 <= Y+y < 300 and 0 <= X+x < 400 and (solo is None or solo[Y+y, X+x]):
            a[Y+y, X+x] = pezzo[y, x]

def vicino(a, m, buoni):
    """Ogni punto della zona prende il colore del piu' vicino fra quelli buoni."""
    da_fare, m = m, m | ~buoni
    _, et = cv2.distanceTransformWithLabels(m.astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(~m)
    colori = np.zeros((et.max()+1, 3), np.uint8)
    colori[et[ys, xs]] = a[ys, xs]
    a[da_fare] = colori[et[da_fare]]

def linea(a, punti, colori, dentro=None):
    for (xa, ya), (xb, yb) in zip(punti, punti[1:]):
        n = int(max(abs(xb-xa), abs(yb-ya)))+1
        for x, y in zip(np.linspace(xa, xb, n).round().astype(int), np.linspace(ya, yb, n).round().astype(int)):
            if dentro is None or dentro[y, x]:
                a[y, x] = colori[(x+y//3) % len(colori)]

def arco(a, pancia, punta, alto, basso, mano, davanti, corda):
    """Legno in una sola curva con la pancia a sinistra; corda di un punto dalle punte alla mano."""
    cy, meta = (alto+basso)/2, (basso-alto)/2
    legno = np.zeros((300, 400), np.uint8)
    for y in range(alto, basso+1):
        u = (y-cy)/meta
        x, largo = pancia+(punta-pancia)*u*u, 5 if abs(u) < .5 else 4 if abs(u) < .85 else 3
        x0 = round(x-largo/2)
        legno[y, x0:x0+largo] = {5: [2, 2, 1, 1, 3], 4: [2, 1, 1, 3], 3: [2, 1, 3]}[largo]
    pieno = (legno > 0).astype(np.uint8)
    # la corda va sotto al legno e alla mano
    for y in (alto+1, basso-1):
        linea(a, [(punta, y), mano if mano else (punta, cy)], corda, ~davanti)
    orlo = (cv2.dilate(pieno, np.ones((3, 3), np.uint8)) > 0) & (pieno == 0) & ~davanti
    a[orlo] = SCURO
    for k, c in ((1, LEGNO), (2, LUCE), (3, OMBRA)):
        a[(legno == k) & ~davanti] = c
    for y in (alto+1, basso-1):                       # la tacca dove si annoda la corda
        a[y, punta-1:punta+2] = SCURO
    return (pieno > 0) | orlo

def vignetta13():
    caso = np.random.default_rng(13)
    a = apri(13)
    prima = a.copy()
    # ---- il deltaplano: le ali, le canne, i pezzi in basso
    sopra = zona([(0, 12), (100, 12), (160, 23), (180, 19), (198, 22), (199, 42), (211, 84), (208, 91), (192, 82), (165, 71), (148, 65), (138, 71), (104, 98), (97, 102), (95, 106), (78, 106), (78, 84), (70, 93), (38, 121), (23, 119), (23, 109), (47, 92), (17, 67), (0, 67)])
    sotto = zona([(0, 126), (44, 125), (44, 132), (43, 160), (49, 168), (57, 174), (60, 182), (57, 188), (51, 195), (50, 203), (52, 208), (40, 206), (33, 203), (17, 203), (13, 205), (0, 205)])
    cielo(a, sopra, lambda y: (0, 200) if y < 15 else (196, 222), caso, None, True)
    cielo(a, sotto, lambda y: (180, 330), caso, lambda y: min(y, 190), True)
    a[107, 78:96] = SCURO
    a[206:208, 36:54] = SCURO
    # ---- al loro posto nuvole e un isolotto lontano, presi dalla stessa vignetta
    r, g, b = (prima[..., k].astype(int) for k in range(3))
    chiaro = (r > 128) & (b > 130)
    timbro(a, prima, chiaro, 210, 11, 304, 40, 62, 38, True, sopra)
    timbro(a, prima, chiaro, 189, 115, 219, 126, 9, 24, True, sopra)
    timbro(a, prima, chiaro & (r > 165), 184, 181, 238, 203, 6, 146, True, sotto)
    isolotto = zona([(222, 173), (228, 169), (235, 168), (236, 162), (247, 158), (258, 162), (260, 168), (271, 173), (267, 180), (256, 192), (247, 198), (236, 192), (227, 182)]) & ~((b > r+38) & (b > 150) & (g > 170))
    timbro(a, prima, isolotto, 222, 158, 272, 198, 24, 62, True)
    # ---- l'arco: via il vecchio
    nuovo = a.copy()
    legno = zona([(300, 45), (313, 46), (320, 58), (316, 64), (310, 76), (316, 83), (312, 85), (309, 87), (300, 81), (300, 70), (308, 58), (300, 50)],
                 [(311, 50), (319, 54), (342, 83), (338, 88), (334, 87), (312, 60)], [(307, 98), (318, 97), (316, 108), (326, 122), (327, 126), (320, 132), (313, 132), (313, 128), (317, 124), (308, 113), (306, 106)],
                 [(341, 96), (344, 99), (328, 125), (319, 123), (337, 100)])
    verde = (g > b+20) & (g > r)
    legno &= ~verde
    ciuffo = legno & zona([(312, 128), (326, 127), (328, 134), (310, 134)])
    cielo(a, legno & ~ciuffo, lambda y: (282, 345), caso, None, True)
    a[ciuffo] = (18, 74, 32)
    # ---- erba dietro ai bagagli, com'e' quella ai piedi di Karu
    ra, ga, ba = (a[..., k].astype(int) for k in range(3))
    erba = zona([(283, 111), (300, 111), (316, 122), (334, 122), (338, 134), (326, 139), (283, 139)]) & ((ga > ba+15) | (ra+ga+ba < 150))
    ciuffi = a.copy()
    for X, Y, sp in ((-14, 184, False), (22, 187, True), (-2, 188, False)):
        timbro(a, ciuffi, erba, 283, 111, 339, 140, X, Y, sp, sotto)
    # ---- il nuovo, dietro al pugno e alla freccia
    pugno = zona([(303, 88), (311, 87), (312, 84), (317, 84), (321, 88), (341, 90), (341, 97), (303, 97)])
    linea(a, [(299, 85), (312, 87)], [(20, 74, 34)])
    linea(a, [(299, 86), (312, 88)], [(14, 40, 20)], ~pugno)
    freccia = zona([(286, 83), (301, 83), (301, 88), (286, 90)])
    arco(a, 304, 324, 47, 133, (342, 91), pugno | freccia, [(70, 42, 20)])
    linea(a, [(301, 85), (311, 87)], [(38, 104, 40)])
    salva(a, 13)
    return prima, a

def vignetta14():
    caso = np.random.default_rng(14)
    a = apri(14)
    prima = a.copy()
    r, g, b = (prima[..., k].astype(int) for k in range(3))
    sopra = zona([(0, 69), (0, 60), (12, 49), (30, 43), (60, 33), (80, 31), (112, 31), (140, 39), (158, 44), (176, 42), (189, 42), (191, 54), (199, 88), (198, 97), (190, 94), (165, 85), (142, 79), (113, 100), (108, 105), (107, 113), (92, 113), (92, 103), (84, 104), (60, 121), (53, 119), (53, 111), (74, 98), (60, 88), (52, 80), (48, 77), (20, 80), (16, 76), (17, 66)])
    liana = zona([(64, 117), (76, 117), (76, 134), (64, 134)]) & (g > r+4) & (r+g+b < 300)
    tieni = liana | zona([(80, 104), (85, 104), (85, 117), (80, 117)]) & (g > r+4)
    vuoto = sopra & ~tieni
    cielo(a, vuoto, lambda y: (199, 214), caso)
    for y in range(44, 72):                           # il tronco che l'ala copriva
        destra = round(np.interp(y, [44, 50, 68], [25, 20, 17]))
        da = 67+min((y-44) % 8, 8-(y-44) % 8)
        for x in range(0, destra+1):
            if vuoto[y, x]:
                a[y, x] = prima[da, min(17, round(x*17/destra))]
    verdi = [(48, 74, 36), (66, 98, 44)]
    for punti in ([(29, 78), (29, 60), (28, 38)], [(36, 77), (36, 58), (38, 35)], [(53, 80), (55, 60), (56, 33)], [(24, 79), (24, 45)], [(44, 78), (45, 34)], [(83, 105), (84, 70), (83, 30)]):
        linea(a, punti, verdi, vuoto)
    for d in (0, 1):
        linea(a, [(69+d, 119), (67+d, 104), (68+d, 82), (66+d, 60), (67+d, 30)], verdi if d else [(34, 58, 32)], vuoto)
    # ---- in basso a sinistra: la rupe continua, davanti il verde
    sotto = zona([(0, 140), (12, 131), (30, 125), (46, 121), (61, 120), (61, 125), (51, 137), (42, 146), (45, 156), (50, 170), (50, 174), (47, 174), (48, 180), (67, 180), (67, 189), (56, 192), (64, 204), (62, 206), (54, 205), (44, 209), (40, 217), (28, 217), (20, 198), (0, 184)])
    bruno = (r > g+12)
    felce = zona([(0, 181), (30, 181), (40, 183), (40, 194), (30, 204), (40, 206), (40, 212), (32, 214), (40, 220), (0, 222)]) & ~cv2.dilate((bruno & (r+g+b > 60)).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    sotto &= ~felce
    for y, x in zip(*np.nonzero(sotto)):
        if x > np.interp(y, [120, 137, 150], [45, 51, 60]):
            a[y, x] = a[y, 62+(x+y) % 5]
        else:
            k, h = (x+3*(y//9)) % 32, (y-122) % 56
            a[y, x] = prima[150+min(h, 56-h), 52+min(k, 32-k)*13//16]
    scuro = (r+g+b < 420)
    cespo = zona([(300, 262), (306, 252), (318, 248), (330, 250), (344, 246), (360, 250), (372, 262), (374, 292), (300, 292)])
    timbro(a, prima, cespo, 300, 246, 375, 293, -22, 158, False, sotto)
    timbro(a, prima, cespo, 300, 246, 375, 293, 4, 172, True, sotto)
    pianta = zona([(331, 237), (345, 223), (342, 217), (365, 220), (361, 208), (370, 207), (372, 199), (385, 187), (399, 182), (399, 262), (380, 258), (360, 260), (350, 268), (347, 258), (332, 254), (350, 245), (345, 236)]) & (g > r-6) & (g > b+4) & scuro
    timbro(a, prima, pianta, 331, 182, 400, 270, -4, 128, True, sotto | zona([(0, 100), (70, 100), (70, 180), (0, 180)]))
    a[114, 92:107] = SCURO
    # ---- l'arco a riposo
    corda = zona([(277, 70), (293, 70), (294, 84), (296, 98), (301, 104), (299, 112), (294, 104), (289, 92), (287, 80), (281, 78)]) 
    legno = zona([(277, 70), (292, 70), (290, 80), (283, 86), (281, 98), (291, 104), (286, 106), (278, 105), (272, 98), (272, 88), (281, 77)], [(281, 115), (289, 115), (289, 124), (295, 132), (301, 138), (301, 143), (294, 142), (285, 134), (281, 124)])
    mano = zona([(275, 107), (279, 105), (291, 104), (300, 103), (301, 113), (290, 113), (287, 115), (279, 115), (275, 111)])
    gamba = zona([(296, 126), (312, 126), (312, 148), (288, 150), (290, 144), (301, 143), (299, 137), (296, 133)])
    via = (corda | legno) & ~mano & ~gamba
    giu = (r+g+b < 330) & zona([(284, 82), (292, 80), (291, 98), (281, 99)])          # briciole del vecchio contorno
    via |= giu
    manto = via & zona([(293, 80), (306, 80), (306, 112), (290, 112), (294, 98)])
    giallo = via & ~manto & zona([(270, 60), (296, 60), (296, 106), (270, 106)])
    luce = (r > 225) & (g > 145)
    foglie = (g > r) & (b < g)
    vicino(a, giallo, luce)
    vicino(a, manto, foglie)
    vicino(a, via & ~manto & ~giallo, luce | foglie)
    arco(a, 278, 292, 75, 142, None, mano | gamba, [(84, 44, 18)])
    salva(a, 14)
    return prima, a

if __name__ == '__main__':
    import sys
    fatte = [vignetta13(), vignetta14()]
    if len(sys.argv) > 1:
        for n, coppia in zip((13, 14), fatte):
            Image.fromarray(coppia[1]).resize((1600, 1200), 0).save(f'{sys.argv[1]}/nuova{n}.png')
