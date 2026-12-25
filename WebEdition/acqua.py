"""Rifa' l'acqua della scena 1: toglie le righe bianche e prepara i due strati che paesaggi.js muove.

Crea play/assets/acqua_1.webp: sopra l'acqua pulita, sotto tutto quello che le sta davanti
(riva, molo, pali, rocce) con i bordi sfumati. Va lanciato dopo paesaggi.py.
Richiede: pip install pillow numpy opencv-python-headless. Uso: python acqua.py [cartella di controllo]
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

qui = Path(__file__).resolve().parent
assets = qui/'play'/'assets'
ALTO = 370                                           # prima riga d'acqua
def r(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
DAVANTI = [
    [(0, 360), (108, 360), (112, 384), (116, 410), (142, 424), (142, 432), (70, 435), (0, 437)],
    [(90, 360), (240, 360), (236, 373), (165, 376), (104, 382)],
    [(236, 360), (800, 360), (800, 425), (640, 425), (505, 432), (490, 435), (450, 434), (380, 431), (310, 423), (262, 416), (220, 406), (206, 404), (212, 392), (228, 376)],
    [(481, 441), (500, 430), (640, 424), (800, 424), (800, 474), (744, 470), (620, 466), (520, 457), (482, 452)],
    r(494, 395, 519, 530), r(488, 523, 525, 537), r(566, 390, 587, 498), r(561, 492, 591, 504),
    r(622, 400, 648, 536), r(616, 528, 654, 540), r(743, 400, 769, 536), r(737, 528, 775, 540),
    [(516, 480), (540, 460), (547, 465), (518, 494)], [(598, 463), (607, 463), (627, 486), (624, 498)], [(645, 488), (661, 463), (671, 466), (648, 498)],
    [(725, 469), (735, 469), (747, 488), (745, 498)], [(767, 488), (783, 469), (793, 472), (769, 498)],
    [(0, 470), (6, 474), (20, 556), (30, 516), (60, 476), (64, 488), (52, 538), (105, 518), (111, 524), (82, 548), (130, 565), (112, 580), (112, 600), (0, 600)],
    [(110, 600), (110, 580), (140, 578), (204, 572), (222, 557), (250, 557), (261, 576), (258, 546), (284, 538), (300, 506), (306, 520), (298, 543), (308, 558), (292, 580), (302, 590), (322, 600)],
    [(516, 577), (534, 574), (536, 550), (556, 558), (578, 560), (572, 574), (612, 578), (648, 566), (668, 540), (704, 522), (724, 527), (740, 556), (764, 578), (790, 560), (784, 508), (800, 500), (800, 600), (512, 600)],
]
def senza_righe(img, dove):
    """Le righe sono sottili in verticale e lunghe in orizzontale: si trovano e si ricuciono dall'alto e dal basso."""
    luce = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    base = cv2.morphologyEx(luce, cv2.MORPH_OPEN, np.ones((6, 1), np.uint8))
    riga = ((luce.astype(int)-base > 13) & dove).astype(np.uint8)
    riga = cv2.morphologyEx(riga, cv2.MORPH_OPEN, np.ones((1, 5), np.uint8))
    riga = cv2.dilate(riga, np.ones((3, 3), np.uint8)) & dove
    out = img.astype(np.float32)
    for x in range(800):
        buone = np.flatnonzero(riga[:, x] == 0)
        rotte = np.flatnonzero(riga[:, x])
        for k in range(3):
            out[rotte, x, k] = np.interp(rotte, buone, out[buone, x, k])
    return out.round().astype(np.uint8), riga

if __name__ == '__main__':
    fondo = Image.open(assets/'giungla1.webp').convert('RGBA')
    fondo.alpha_composite(Image.open(assets/'vento_1.webp').convert('RGBA').crop((0, 0, 800, 600)))   # l'acqua dietro le piante
    img = cv2.cvtColor(np.array(fondo.convert('RGB')), cv2.COLOR_RGB2BGR)
    pieno = np.zeros((600, 800), np.uint8)
    for p in DAVANTI:
        cv2.fillPoly(pieno, [np.array(p, np.int32)], 1)
    dove = np.zeros_like(pieno)
    dove[ALTO:] = 1
    pulita, riga = senza_righe(img, dove & (1-pieno))
    pulita, altra = senza_righe(pulita, dove & (1-pieno))      # secondo giro: resti delle righe doppie
    acqua = cv2.bilateralFilter(pulita, 5, 22, 2)
    # Dietro gli oggetti l'acqua continua: cosi' muovendosi non trascina i loro bordi.
    largo = cv2.dilate(pieno, np.ones((5, 5), np.uint8))
    dietro = cv2.inpaint(acqua, largo, 3, cv2.INPAINT_TELEA)
    sopra = cv2.GaussianBlur(cv2.dilate(pieno, np.ones((3, 3), np.uint8))*255, (5, 5), 0)
    foglio = np.zeros(((600-ALTO)*2, 800, 4), np.uint8)
    foglio[:600-ALTO] = np.dstack([cv2.cvtColor(dietro, cv2.COLOR_BGR2RGB), np.full((600, 800), 255, np.uint8)])[ALTO:]
    foglio[600-ALTO:] = np.dstack([cv2.cvtColor(pulita, cv2.COLOR_BGR2RGB), sopra])[ALTO:]
    Image.fromarray(foglio).save(assets/'acqua_1.webp', quality=92, method=6)
    print('acqua_1.webp', (assets/'acqua_1.webp').stat().st_size, int(riga.sum()), int(altra.sum()))
    if len(sys.argv) > 1:
        c = pulita.copy(); c[pieno > 0] = (c[pieno > 0]*.6+np.array([255, 0, 255])*.4).astype(np.uint8)
        cv2.imwrite(sys.argv[1]+'/acqua.png', cv2.resize(np.vstack([pulita[ALTO:], dietro[ALTO:], c[ALTO:]]), None, fx=1.6, fy=1.6, interpolation=0))
