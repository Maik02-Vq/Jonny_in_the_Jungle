"""Prepara le scenette animate (paracadute, capanna, Golem sconfitto, Jana, porta del tempio).

Da ogni illustrazione ritaglia personaggi, piante e aereo, ricostruisce lo sfondo
dietro di loro e scrive play/assets/scenetta_N.webp (i pezzi), scenetta_N_sfondo.webp
e play/scenette_dati.js con posizione e perno di ogni pezzo.
Richiede: pip install pillow numpy opencv-contrib-python-headless.
Uso: python scenette.py [cartella di controllo]
"""
import json, sys
from concurrent.futures import ProcessPoolExecutor
import cv2
import numpy as np
from PIL import Image
from paesaggi import assets, poligono, qui

# nome: (contorno, perno, modo).  modo: 'netto' = tutto il contorno, 'taglia' = GrabCut,
# 'acqua' = tutto quello che non e' azzurro.  I pezzi sono in ordine di disegno.
SCENE = {
    1: ('scena1.webp', dict(
        aereino=([(280, 45), (300, 42), (334, 34), (338, 40), (312, 52), (286, 57)], (308, 47), 'chiaro'),
        aereo=([(311, 88), (400, 85), (466, 84), (476, 64), (492, 64), (494, 88), (534, 88), (534, 98), (516, 106), (482, 108), (456, 122), (458, 133), (440, 134), (412, 125), (412, 133), (398, 133), (398, 124), (402, 108), (376, 98), (314, 98)], (430, 105), 'taglia'),
        palma1=([(62, 254), (90, 232), (118, 238), (134, 232), (168, 246), (196, 270), (196, 290), (178, 308), (152, 292), (146, 324), (128, 328), (116, 290), (90, 300), (68, 304)], (122, 276), 'taglia'),
        palma2=([(0, 435), (8, 414), (50, 418), (78, 404), (96, 414), (134, 416), (134, 430), (98, 444), (152, 456), (150, 468), (110, 470), (108, 520), (88, 512), (68, 480), (30, 496), (0, 504)], (66, 466), 'taglia'),
        palma4=([(745, 438), (770, 426), (786, 408), (799, 408), (799, 478), (786, 468), (770, 486), (750, 480)], (796, 450), 'taglia'),
        palma3=([(32, 536), (70, 522), (120, 522), (84, 476), (120, 470), (160, 484), (190, 510), (212, 482), (260, 476), (314, 480), (312, 492), (268, 506), (232, 528), (300, 524), (372, 548), (370, 562), (310, 558), (250, 562), (292, 599), (52, 599), (90, 566), (40, 550)], (194, 562), 'taglia'),
        vela=([(214, 318), (218, 300), (240, 276), (270, 262), (300, 250), (345, 240), (400, 236), (450, 240), (500, 256), (545, 274), (562, 296), (560, 318), (546, 334), (528, 326), (500, 304), (460, 288), (410, 276), (350, 278), (290, 292), (255, 306), (232, 324)], (388, 300), 'taglia'),
        gamba1=([(373, 470), (388, 472), (388, 480), (376, 488), (376, 502), (368, 514), (357, 514), (357, 507), (362, 502), (361, 482)], (380, 475), 'acqua'),
        gamba2=([(394, 474), (417, 466), (417, 486), (410, 500), (396, 510), (388, 522), (376, 522), (376, 514), (382, 503), (398, 492)], (405, 476), 'acqua'),
        corpo=([(380, 416), (392, 416), (394, 410), (408, 410), (410, 416), (419, 417), (418, 421), (410, 423), (410, 431), (418, 432), (430, 442), (431, 446), (429, 432), (434, 428), (439, 432), (440, 444), (434, 456), (424, 455), (416, 451), (416, 482), (400, 482), (394, 478), (380, 483), (372, 478), (372, 452), (360, 452), (354, 446), (358, 430), (367, 428), (366, 440), (378, 434), (390, 430), (390, 423)], (397, 432), 'acqua'))),
    2: ('scena2.webp', dict(
        felce1=([(232, 430), (240, 414), (256, 392), (290, 402), (296, 410), (330, 398), (384, 400), (384, 412), (352, 420), (370, 432), (372, 470), (352, 470), (334, 440), (306, 458), (290, 440), (264, 446), (242, 456)], (300, 446), 'taglia'),
        felce2=([(0, 424), (44, 440), (66, 412), (94, 410), (62, 436), (124, 434), (124, 444), (80, 450), (128, 474), (126, 486), (80, 474), (78, 508), (62, 500), (44, 470), (10, 496), (0, 494)], (42, 458), 'taglia'),
        felce3=([(0, 322), (24, 316), (54, 314), (54, 322), (26, 334), (90, 350), (88, 360), (48, 356), (46, 382), (34, 376), (14, 350), (0, 352)], (18, 340), 'taglia'),
        sinistra=([(343, 480), (352, 480), (354, 499), (362, 508), (364, 520), (358, 525), (347, 524), (344, 514)], (352, 484), 'netto'),
        stinco1=([(361, 544), (386, 544), (380, 560), (377, 572), (383, 580), (381, 585), (356, 584), (357, 562)], (374, 547), 'netto'),
        coscia1=([(371, 514), (414, 512), (414, 528), (400, 530), (392, 548), (384, 554), (361, 552), (364, 532), (370, 524)], (390, 520), 'netto'),
        stinco2=([(427, 542), (449, 540), (449, 552), (446, 562), (460, 572), (460, 580), (427, 580)], (438, 545), 'netto'),
        coscia2=([(402, 512), (434, 512), (448, 528), (450, 550), (428, 552), (420, 540), (404, 530)], (420, 520), 'netto'),
        busto=([(360, 460), (412, 458), (426, 462), (426, 506), (430, 522), (404, 528), (372, 526), (372, 506), (358, 500), (352, 494), (352, 480), (358, 470)], (398, 515), 'netto'),
        testa=([(382, 436), (388, 428), (390, 420), (402, 415), (430, 415), (442, 424), (446, 430), (442, 440), (435, 446), (434, 454), (426, 460), (398, 460), (390, 450)], (410, 456), 'netto'),
        destra=([(418, 466), (426, 463), (438, 467), (440, 486), (449, 492), (449, 498), (458, 508), (470, 507), (474, 514), (472, 524), (458, 525), (440, 510), (437, 503), (424, 503), (418, 490)], (430, 474), 'netto'))),
    3: ('scena3.webp', dict(
        farfalla=([(562, 166), (586, 170), (610, 161), (612, 172), (602, 193), (590, 194), (568, 186)], (588, 180), 'taglia'),
        fronda1=([(0, 0), (262, 0), (264, 10), (236, 26), (230, 50), (200, 52), (150, 44), (100, 58), (60, 68), (40, 44), (0, 60)], (60, 0), 'taglia'),
        fronda2=([(440, 40), (460, 20), (454, 0), (660, 0), (640, 30), (590, 48), (540, 44), (500, 60), (478, 66)], (640, 0), 'taglia'),
        fascia=([(78, 306), (92, 299), (130, 300), (172, 298), (176, 318), (130, 320), (104, 322), (96, 314)], (172, 308), 'taglia'),
        jonny=([(210, 196), (216, 182), (250, 190), (290, 184), (302, 200), (322, 212), (330, 236), (312, 268), (330, 292), (344, 312), (326, 326), (342, 362), (340, 416), (330, 424), (328, 464), (346, 472), (346, 522), (390, 546), (388, 562), (330, 564), (284, 552), (288, 508), (282, 480), (284, 420), (270, 400), (262, 370), (240, 424), (212, 430), (208, 466), (204, 484), (194, 548), (196, 574), (150, 577), (134, 564), (144, 540), (142, 470), (156, 466), (154, 446), (176, 418), (164, 400), (168, 352), (152, 340), (170, 326), (166, 300), (120, 278), (102, 262), (110, 246), (150, 208), (170, 198)], (255, 570), 'taglia'),
        braccio=([(306, 212), (322, 212), (350, 232), (364, 230), (374, 214), (366, 186), (354, 184), (342, 180), (350, 162), (346, 100), (340, 78), (350, 69), (374, 70), (374, 130), (404, 146), (406, 166), (438, 170), (438, 198), (420, 202), (416, 224), (402, 230), (400, 258), (384, 278), (358, 281), (330, 268), (310, 262)], (318, 240), 'taglia'),
        testa=([(156, 128), (164, 112), (206, 110), (214, 90), (250, 84), (276, 86), (300, 112), (338, 124), (338, 136), (318, 148), (312, 158), (296, 160), (290, 182), (272, 190), (244, 188), (222, 178), (218, 162), (202, 158), (196, 152), (168, 146)], (256, 188), 'taglia'))),
    4: ('scena4.webp', dict(
        bestia=([(100, 102), (106, 92), (114, 88), (112, 72), (120, 66), (132, 67), (140, 77), (134, 88), (134, 98), (126, 106), (106, 107)], (118, 104), 'taglia'),
        foglia1=([(460, 72), (456, 58), (472, 40), (478, 8), (500, 4), (550, 14), (550, 34), (520, 58), (484, 66)], (462, 70), 'taglia'),
        foglia2=([(728, 76), (752, 48), (799, 24), (799, 100), (752, 110), (758, 82)], (799, 60), 'taglia'),
        foglia3=([(350, 430), (380, 396), (440, 388), (500, 398), (540, 420), (556, 440), (520, 446), (508, 462), (460, 462), (430, 440), (396, 434)], (560, 440), 'taglia'),
        corpo=([(520, 292), (548, 286), (580, 268), (650, 262), (690, 290), (730, 288), (752, 318), (770, 350), (799, 392), (799, 412), (760, 440), (782, 466), (796, 500), (796, 530), (740, 540), (700, 536), (676, 560), (660, 599), (470, 599), (480, 570), (520, 545), (506, 538), (472, 526), (472, 500), (490, 470), (514, 462), (546, 455), (566, 440), (572, 400), (526, 384), (522, 340), (490, 330), (488, 312), (506, 300)], (620, 599), 'taglia'),
        braccio=([(267, 283), (300, 284), (340, 291), (366, 293), (396, 295), (416, 305), (420, 318), (456, 323), (490, 317), (506, 322), (522, 344), (500, 352), (470, 363), (432, 353), (405, 337), (372, 340), (350, 326), (322, 329), (302, 320), (298, 307), (284, 296), (267, 291)], (512, 330), 'taglia'),
        testa=([(498, 238), (522, 226), (522, 178), (545, 140), (574, 126), (566, 104), (574, 94), (584, 116), (582, 72), (632, 30), (652, 32), (652, 52), (704, 37), (714, 44), (704, 78), (772, 72), (774, 88), (736, 112), (770, 120), (799, 130), (799, 212), (770, 206), (742, 196), (770, 254), (798, 302), (740, 292), (700, 268), (694, 290), (690, 318), (670, 322), (654, 300), (654, 262), (636, 252), (604, 258), (586, 240), (574, 266), (570, 306), (548, 324), (534, 300), (500, 286), (506, 256), (528, 238)], (640, 262), 'taglia'),
        fiori=([(40, 556), (72, 548), (68, 500), (90, 474), (130, 452), (130, 500), (180, 496), (160, 530), (182, 546), (272, 546), (262, 560), (220, 596), (190, 599), (60, 599)], (120, 599), 'taglia'),
        foglia4=([(290, 560), (300, 540), (350, 508), (400, 502), (456, 518), (430, 528), (442, 536), (400, 560), (330, 599), (290, 599)], (300, 599), 'taglia'),
        foglia5=([(650, 599), (690, 566), (760, 542), (799, 532), (799, 599)], (799, 590), 'taglia'))),
    5: ('scena5.webp', dict(
        corpo=([(389, 404), (452, 404), (466, 424), (468, 446), (462, 470), (467, 502), (468, 572), (444, 572), (434, 530), (428, 508), (416, 508), (411, 535), (404, 572), (376, 572), (378, 540), (384, 506), (368, 498), (364, 478), (362, 452), (372, 428)], (420, 572), 'netto'),
        braccio=([(446, 424), (464, 422), (468, 446), (487, 455), (490, 440), (500, 436), (540, 452), (526, 474), (516, 488), (496, 480), (460, 474), (444, 452)], (454, 430), 'netto'),
        testa=([(383, 380), (402, 377), (404, 366), (410, 361), (438, 361), (444, 366), (445, 376), (463, 380), (463, 392), (448, 402), (446, 408), (402, 408), (401, 402), (384, 394)], (424, 406), 'netto'))),
}

def taglia(img, zona, cuore=5):
    """GrabCut con cuore sicuro: segue il bordo dentro il contorno indicato a mano."""
    m = np.full(zona.shape, cv2.GC_BGD, np.uint8)
    m[zona > 0] = cv2.GC_PR_FGD
    nucleo = cv2.erode(zona, np.ones((3, 3), np.uint8), iterations=cuore, borderType=cv2.BORDER_CONSTANT, borderValue=1)
    m[nucleo > 0] = cv2.GC_FGD
    x, y, w, h = cv2.boundingRect(zona)
    a, b, c, d = max(0, x-10), max(0, y-10), min(800, x+w+10), min(600, y+h+10)
    pezzo = m[b:d, a:c].copy()
    cv2.grabCut(img[b:d, a:c], pezzo, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    out = np.zeros_like(zona)
    out[b:d, a:c] = np.isin(pezzo, (cv2.GC_FGD, cv2.GC_PR_FGD))
    out = cv2.morphologyEx(out, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) & zona
    n, et, dati, _ = cv2.connectedComponentsWithStats(out)
    for k in range(1, n):
        if dati[k, cv2.CC_STAT_AREA] < 30:
            out[et == k] = 0
    # buchi piccoli chiusi: un occhio o una camicia chiara non devono diventare trasparenti
    n, et, dati, _ = cv2.connectedComponentsWithStats((1-out).astype(np.uint8), connectivity=4)
    for k in range(1, n):
        if dati[k, cv2.CC_STAT_AREA] < 260:
            out[et == k] = 1
    return out & zona, out.sum()/max(1, zona.sum())

def scena(voce):
    numero, (nome, pezzi) = voce
    cv2.setRNGSeed(1)
    img = cv2.cvtColor(np.array(Image.open(assets/nome).convert('RGB')), cv2.COLOR_RGB2BGR)
    if numero == 2:
        img[:7] = img[7:14][::-1]                    # via la riga bianca in alto
    maschere, tutte, note = {}, np.zeros((600, 800), np.uint8), []
    for chi, (punti, perno, modo) in pezzi.items():
        zona = poligono(punti)
        if modo == 'taglia':
            if numero == 3:
                zona = cv2.dilate(zona, np.ones((7, 7), np.uint8))
            m, quota = taglia(img, zona, CUORE.get(chi, 5))
            if quota < .3:
                m = zona
            note.append(f'{chi} {quota:.2f}')
        elif modo == 'acqua':                        # tutto cio' che non e' il fiume dietro a Jonny
            b, g, rosso = (img[..., k].astype(int) for k in range(3))
            m = (~((b > 150) & (g > 105) & (b > rosso+45))).astype(np.uint8) & zona
            m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
        elif modo == 'chiaro':
            m = cv2.dilate((img.min(2) > 95).astype(np.uint8), np.ones((2, 2), np.uint8)) & zona
        else:
            m = zona
        maschere[chi] = m
        tutte |= m
    if numero == 1:                                  # le corde sottili si ridisegnano nel gioco
        corde = poligono([(214, 316), (290, 285), (400, 276), (500, 300), (550, 330), (440, 412), (418, 436), (406, 432), (440, 395), (400, 330), (350, 395), (384, 434), (372, 432)])
        chiaro = cv2.morphologyEx(img.min(2), cv2.MORPH_TOPHAT, np.ones((7, 7), np.uint8)) > 14
        vicino = poligono([(330, 380), (376, 380), (384, 434), (372, 434)])|poligono([(424, 380), (470, 380), (424, 436), (406, 434)])
        tutte |= (chiaro.astype(np.uint8) & corde)|vicino
    larga = cv2.dilate(tutte, np.ones((9, 9), np.uint8))
    dietro, intero = img.copy(), larga.copy()
    for x0, y0, x1, y1, morbido in ZONE[numero]:      # si copia solo da vicino, per non duplicare scale o fiori
        p, buco = dietro[y0:y1, x0:x1], larga[y0:y1, x0:x1]
        if morbido:
            dietro[y0:y1, x0:x1] = cv2.inpaint(p, buco, 5, cv2.INPAINT_TELEA)
        else:
            lab = cv2.cvtColor(p, cv2.COLOR_BGR2Lab)
            pieno = np.zeros_like(lab)
            cv2.xphoto.inpaint(lab, ((1-buco)*255).astype(np.uint8), pieno, cv2.xphoto.INPAINT_SHIFTMAP)
            nuovo = cv2.cvtColor(pieno, cv2.COLOR_Lab2BGR)
            vuoti = ((pieno[..., 1] == 0) & (pieno[..., 2] == 0)).astype(np.uint8)      # punti che non ha saputo riempire
            vuoti = cv2.dilate(vuoti, np.ones((3, 3), np.uint8))
            dietro[y0:y1, x0:x1] = cv2.inpaint(nuovo, vuoti, 4, cv2.INPAINT_TELEA) if vuoti.any() else nuovo
        buco[:] = 0
    dietro[intero == 0] = img[intero == 0]
    Image.fromarray(cv2.cvtColor(dietro, cv2.COLOR_BGR2RGB)).save(assets/f'scenetta_{numero}_sfondo.webp', quality=90, method=5)
    x = y = alto = 0
    posti, rgb = {}, cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    atlante = Image.new('RGBA', (800, 1400))
    for chi, m in maschere.items():
        bx, by, bw, bh = cv2.boundingRect(m)
        if x+bw+2 > 800:
            x, y, alto = 0, y+alto+2, 0
        atlante.paste(Image.fromarray(np.dstack([rgb, m*255])[by:by+bh, bx:bx+bw]), (x, y))
        px, py = pezzi[chi][1]
        posti[chi] = [x, y, bw, bh, px-bx, py-by, px, py]
        x, alto = x+bw+2, max(alto, bh)
    atlante.crop((0, 0, 800, y+alto)).save(assets/f'scenetta_{numero}.webp', lossless=True, method=5)
    if len(sys.argv) > 1:
        k = img.copy()
        for i, m in enumerate(maschere.values()):
            k[m > 0] = (k[m > 0]*.45+np.array([(255, 0, 255), (0, 255, 255), (255, 80, 0)][i % 3])*.55).astype(np.uint8)
        cv2.imwrite(f'{sys.argv[1]}/t{numero}.png', np.hstack([k, dietro]))
    return numero, posti, note
ZONE = {1: [(270, 20, 560, 150, True), (200, 200, 640, 540, False), (0, 200, 420, 600, False), (560, 380, 800, 600, False)],
        2: [(170, 385, 482, 600, False), (0, 280, 200, 540, False)],
        3: [(0, 0, 800, 75, False), (60, 60, 450, 460, False), (100, 380, 440, 600, False), (540, 140, 640, 210, True)],
        4: [(260, 200, 526, 420, False), (0, 0, 800, 600, True)], 5: [(340, 340, 560, 590, True)]}
CUORE = dict(corpo=5, foglia1=3, foglia2=3, bestia=3, jonny=6, testa=6, braccio=6, vela=5, aereo=4, farfalla=4, fascia=4)

if __name__ == '__main__':
    with ProcessPoolExecutor(4) as gruppo:
        fatte = list(gruppo.map(scena, SCENE.items()))
    for numero, _, note in fatte:
        print(numero, ', '.join(note))
    (qui/'play'/'scenette_dati.js').write_text('// Generato da scenette.py. pezzo: [x, y, larghezza, altezza nel foglio, perno nel pezzo, perno nella scena].\nconst SCENETTE='+json.dumps({n: p for n, p, _ in fatte})+';\n', encoding='utf8')
