"""Rifa' l'acqua delle scene 1 e 13-16: toglie le righe bianche e prepara i due strati che acqua.js muove.

Crea play/assets/acqua_N.webp: sopra l'acqua pulita, sotto tutto quello che le sta davanti
(riva, molo, pali, rocce, ninfee) con i bordi sfumati. Va lanciato dopo paesaggi.py.
Richiede: pip install pillow numpy opencv-python-headless. Uso: python acqua.py [cartella di controllo]
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

qui = Path(__file__).resolve().parent
assets = qui/'play'/'assets'
def r(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
# scena: (sfondo, prima riga d'acqua, contorno dell'acqua o None, oggetti che le stanno davanti)
MOLO = [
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
PONTE_ACQUA = [(352, 432), (540, 432), (545, 492), (562, 508), (640, 522), (700, 530), (752, 520), (762, 512), (799, 508), (799, 600), (0, 600), (0, 507), (65, 507), (125, 509), (168, 507), (205, 507), (300, 505), (328, 513), (344, 500), (352, 497)]
PONTE = [
    r(398, 430, 416, 499), r(453, 430, 471, 499), r(508, 430, 528, 499), r(352, 463, 387, 488),
    [(0, 512), (22, 520), (46, 540), (78, 530), (70, 556), (80, 566), (96, 560), (104, 531), (122, 524), (140, 536), (152, 548), (158, 530), (172, 552), (184, 526), (190, 545), (209, 536), (204, 572), (168, 576), (200, 588), (330, 592), (312, 574), (336, 578), (348, 590), (356, 562), (390, 545), (410, 554), (422, 600), (0, 600)],
    [(228, 562), (238, 552), (236, 536), (244, 518), (260, 512), (276, 522), (281, 540), (276, 552), (292, 549), (297, 562), (290, 582), (264, 580), (232, 577)],
    [(433, 554), (470, 545), (470, 538), (496, 536), (518, 542), (530, 535), (548, 540), (552, 536), (572, 540), (590, 550), (622, 556), (624, 566), (600, 574), (580, 566), (552, 568), (548, 576), (518, 574), (500, 580), (478, 574), (478, 562), (440, 564)],
    [(764, 540), (780, 528), (799, 528), (799, 550), (770, 548)], [(655, 600), (690, 584), (704, 566), (728, 556), (750, 568), (756, 580), (786, 566), (799, 562), (799, 600)]]
SCENE = {1: ('giungla1.webp', 370, None, MOLO), 13: ('villaggio_fiume.webp', 430, PONTE_ACQUA, PONTE)}
def o(x, y, rx, ry):                                 # ninfee e fiori: un ovale
    return [(round(x+rx*np.cos(a)), round(y+ry*np.sin(a))) for a in np.linspace(0, 2*np.pi, 25)[:-1]]
SCENE[14] = ('fiume.webp', 392, [(330, 393), (537, 393), (522, 410), (520, 438), (716, 442), (712, 462), (694, 480), (692, 500), (678, 506), (678, 540), (620, 546), (560, 562), (520, 576), (514, 584), (325, 584), (322, 566), (296, 548), (272, 552), (266, 506), (140, 506), (118, 500), (72, 480), (68, 462), (330, 430)], [
    [(44, 427), (428, 427), (433, 440), (420, 453), (402, 462), (60, 463)],
    *[r(a, 405, b, c) for a, b, c in ((59, 71, 477), (85, 97, 477), (116, 130, 500), (139, 151, 477), (167, 181, 500), (212, 225, 487), (256, 270, 500), (292, 304, 483), (311, 325, 500), (345, 358, 484), (373, 388, 500), (410, 425, 488))],
    r(496, 457, 523, 492), o(607, 467, 23, 10), o(466, 492, 23, 10), o(560, 500, 26, 12), o(440, 524, 28, 13), o(469, 558, 21, 10), o(367, 571, 27, 10), o(365, 546, 21, 21), o(500, 408, 25, 7),
    r(618, 489, 679, 557), [(576, 512), (584, 506), (606, 504), (612, 548), (580, 552)]])
SCENE[15] = ('fiume2.webp', 238, [(350, 240), (418, 240), (440, 262), (455, 285), (520, 292), (680, 297), (690, 304), (540, 304), (532, 325), (538, 368), (799, 370), (799, 599), (0, 599), (0, 392), (60, 385), (130, 375), (165, 362), (150, 335), (200, 320), (205, 300), (290, 272), (330, 262)], [
    *[o(*v) for v in ((395, 287, 12, 6), (379, 301, 11, 5), (242, 329, 15, 7), (334, 334, 19, 8), (395, 376, 23, 9), (459, 389, 18, 7), (494, 414, 26, 11), (201, 384, 27, 9), (200, 369, 16, 15), (303, 394, 21, 9),
        (250, 452, 30, 10), (248, 435, 18, 17), (378, 449, 14, 9), (310, 487, 35, 16), (400, 496, 23, 11), (435, 512, 6, 25), (272, 538, 41, 22), (364, 571, 48, 25), (562, 560, 48, 25), (634, 508, 41, 18), (638, 490, 26, 22),
        (694, 452, 28, 11), (780, 465, 23, 14), (720, 527, 27, 28))],
    [(0, 520), (30, 545), (60, 565), (130, 572), (200, 555), (222, 556), (245, 580), (245, 600), (0, 600)], [(640, 600), (648, 556), (700, 575), (745, 555), (799, 580), (799, 600)]])
SCENE[16] = ('fiume3.webp', 352, [(340, 352), (560, 352), (520, 395), (545, 412), (620, 430), (760, 432), (745, 470), (715, 490), (690, 525), (672, 545), (660, 575), (520, 575), (430, 528), (265, 520), (255, 495), (150, 478), (70, 478), (0, 470), (0, 436), (446, 434), (500, 432), (460, 420), (443, 408), (440, 395), (390, 385), (360, 365)], [
    *[o(*v) for v in ((531, 446, 17, 7), (626, 460, 26, 10), (626, 447, 16, 14), (703, 443, 23, 8), (703, 434, 15, 13), (307, 488, 36, 14), (382, 508, 33, 15), (548, 510, 39, 14), (549, 492, 18, 17), (635, 498, 22, 12),
        (737, 483, 26, 12), (52, 464, 29, 9), (53, 450, 17, 15), (536, 561, 33, 13), (620, 562, 47, 15), (620, 555, 27, 23))],
    [(60, 480), (90, 458), (150, 470), (200, 476), (258, 505), (264, 528), (60, 528)], [(450, 425), (470, 415), (502, 433), (455, 436)]])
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

def prepara(scena, nome, alto, acqua_, davanti):
    fondo = Image.open(assets/nome).convert('RGBA')
    fondo.alpha_composite(Image.open(assets/f'vento_{scena}.webp').convert('RGBA').crop((0, 0, 800, 600)))   # l'acqua dietro le piante
    img = cv2.cvtColor(np.array(fondo.convert('RGB')), cv2.COLOR_RGB2BGR)
    pieno = np.zeros((600, 800), np.uint8)
    if acqua_:
        pieno = 1-cv2.fillPoly(pieno, [np.array(acqua_, np.int32)], 1)
    for p in davanti:
        cv2.fillPoly(pieno, [np.array(p, np.int32)], 1)
    dove = np.zeros_like(pieno)
    dove[alto:] = 1
    pulita, riga = senza_righe(img, dove & (1-pieno))
    pulita, altra = senza_righe(pulita, dove & (1-pieno))      # secondo giro: resti delle righe doppie
    acqua = cv2.bilateralFilter(pulita, 5, 22, 2)
    # Dietro gli oggetti l'acqua continua: cosi' muovendosi non trascina i loro bordi.
    largo = cv2.dilate(pieno, np.ones((5, 5), np.uint8))
    dietro = cv2.inpaint(acqua, largo, 3, cv2.INPAINT_TELEA)
    sopra = cv2.GaussianBlur(cv2.dilate(pieno, np.ones((3, 3), np.uint8))*255, (5, 5), 0)
    foglio = np.zeros(((600-alto)*2, 800, 4), np.uint8)
    foglio[:600-alto] = np.dstack([cv2.cvtColor(dietro, cv2.COLOR_BGR2RGB), np.full((600, 800), 255, np.uint8)])[alto:]
    foglio[600-alto:] = np.dstack([cv2.cvtColor(pulita, cv2.COLOR_BGR2RGB), sopra])[alto:]
    Image.fromarray(foglio).save(assets/f'acqua_{scena}.webp', quality=92, method=6)
    print(f'acqua_{scena}.webp', (assets/f'acqua_{scena}.webp').stat().st_size, int(riga.sum()), int(altra.sum()))
    if len(sys.argv) > 1:
        c = pulita.copy(); c[pieno > 0] = (c[pieno > 0]*.6+np.array([255, 0, 255])*.4).astype(np.uint8)
        cv2.imwrite(f'{sys.argv[1]}/acqua{scena}.png', cv2.resize(np.vstack([pulita[alto:], dietro[alto:], c[alto:]]), None, fx=1.6, fy=1.6, interpolation=0))

if __name__ == '__main__':
    for scena, voce in SCENE.items():
        prepara(scena, *voce)
