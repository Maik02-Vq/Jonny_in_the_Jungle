"""Ritaglia dagli sfondi delle scene 0, 1, 2 e 4 le piante mosse dal vento.

Per ogni scena crea play/assets/vento_N.webp, che contiene le piante ritagliate e,
in cima, i pezzi di sfondo ricostruiti dietro di loro, e scrive play/vento.js con
posizione e perno di ogni pianta. Il resto dello sfondo non viene toccato.
Richiede: pip install pillow numpy opencv-python-headless. Uso: python paesaggi.py [cartella di controllo]
"""
import json, sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

qui = Path(__file__).resolve().parent
assets = qui/'play'/'assets'
def r(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]

# palma: (chioma, tronco, attacco della chioma, y della base, ampiezza in pixel)
# pianta: (contorno, perno, ampiezza in gradi)      liana: (riquadro, ampiezza in gradi)
SCENE = {
    0: ('giungla.webp', dict(
        piante=[
            ([(350, 200), (396, 214), (392, 277), (342, 266), (299, 263), (304, 224)], (350, 290), .9),
            ([(200, 89), (256, 99), (302, 168), (317, 212), (275, 236), (222, 214), (165, 233), (115, 216), (87, 206), (99, 155), (145, 108)], (205, 236), .8),
            ([(74, 372), (128, 352), (150, 398), (145, 436), (85, 436), (74, 402)], (113, 428), 1.8),
            ([(745, 420), (770, 400), (799, 396), (799, 450), (755, 450)], (782, 450), 1.8),
            ([(200, 495), (232, 470), (242, 470), (286, 494), (262, 540), (205, 540)], (238, 536), 1.8),
            ([(578, 473), (605, 480), (658, 482), (650, 505), (640, 540), (590, 540), (578, 510)], (618, 536), 1.8),
            ([(720, 485), (738, 460), (799, 470), (799, 545), (745, 545), (722, 505)], (768, 542), 1.5)],
        palme=[
            ([(50, 277), (95, 279), (138, 284), (140, 342), (118, 353), (99, 325), (78, 353), (52, 338)], r(82, 318, 99, 385), (95, 312), 385, 2.6),
            ([(140, 330), (172, 331), (208, 335), (210, 378), (190, 385), (173, 368), (150, 385), (138, 366)], r(166, 366, 178, 402), (172, 362), 402, 1.8),
            ([(617, 215), (650, 212), (681, 226), (683, 290), (660, 300), (650, 262), (634, 300), (618, 290)], r(645, 258, 655, 302), (650, 252), 302, 1.8)],
        liane=[])),
    1: ('giungla1.webp', dict(
        piante=[
            ([(90, 141), (118, 156), (134, 202), (90, 212), (48, 204), (55, 165)], (90, 240), 1),
            ([(690, 90), (725, 105), (748, 150), (742, 172), (690, 168), (634, 172), (640, 130), (662, 98)], (690, 215), .9),
            ([(303, 1), (506, 1), (511, 40), (492, 82), (450, 92), (440, 106), (350, 111), (304, 96), (301, 50)], (415, 145), .45),
            ([(633, 278), (660, 250), (698, 252), (719, 290), (712, 320), (677, 300), (650, 325), (634, 308)], (677, 296), 1.8),
            ([(56, 424), (72, 424), (106, 470), (134, 560), (120, 565), (84, 520), (60, 460)], (124, 568), 1.5),
            ([(196, 428), (202, 440), (176, 500), (150, 578), (128, 572), (126, 520), (150, 455)], (140, 580), 1.6),
            ([(255, 495), (258, 508), (222, 520), (196, 545), (180, 590), (150, 592), (160, 545), (205, 500)], (158, 594), 1.6)],
        palme=[
            ([(270, 77), (290, 79), (331, 111), (333, 135), (349, 192), (320, 213), (302, 206), (288, 182), (268, 176), (250, 207), (235, 213), (205, 197), (209, 160), (205, 140), (214, 121), (243, 90)],
             [(262, 168), (287, 172), (300, 228), (347, 275), (349, 314), (325, 316), (288, 270)], (276, 172), 312, 4)],
        liane=[(r(161, 62, 180, 357), 1.0)])),
    2: ('sentiero.webp', dict(
        piante=[
            ([(230, 440), (250, 434), (292, 436), (306, 480), (288, 514), (240, 514), (230, 478)], (266, 508), 1.6),
            ([(88, 510), (102, 462), (164, 455), (173, 520), (130, 542), (95, 522)], (124, 534), 1.6),
            ([(120, 545), (200, 537), (202, 560), (180, 599), (135, 599)], (155, 599), 1.5),
            ([(699, 555), (742, 506), (782, 488), (799, 492), (799, 599), (730, 599)], (785, 599), 1.3)],
        palme=[
            ([(243, 13), (277, 17), (291, 52), (289, 82), (275, 119), (262, 113), (243, 93), (222, 118), (211, 113), (211, 86), (197, 86), (199, 50), (209, 19)], r(236, 86, 252, 296), (244, 92), 296, 4.5),
            ([(295, 82), (326, 87), (335, 138), (318, 171), (302, 157), (293, 151), (279, 169), (266, 161), (255, 138), (259, 100), (275, 85)], r(287, 146, 301, 209), (294, 150), 209, 2.6),
            ([(192, 111), (239, 117), (250, 178), (241, 206), (224, 237), (210, 216), (192, 199), (175, 221), (155, 237), (144, 221), (147, 186), (134, 181), (137, 148), (147, 117)], r(182, 192, 202, 363), (192, 200), 363, 4.2),
            ([(512, 69), (549, 77), (559, 136), (542, 173), (524, 152), (512, 149), (500, 162), (488, 175), (479, 151), (465, 141), (469, 105), (475, 73)], r(504, 144, 521, 337), (512, 150), 337, 4.4),
            ([(620, 112), (663, 119), (672, 173), (654, 214), (640, 206), (621, 197), (598, 218), (587, 213), (587, 191), (570, 181), (573, 150), (581, 117)], [(618, 194), (634, 194), (646, 262), (632, 270)], (626, 199), 270, 2.8),
            ([(640, 254), (650, 275), (705, 271), (701, 296), (678, 312), (696, 390), (680, 391), (655, 362), (640, 345), (600, 380), (591, 371), (592, 340), (610, 318), (574, 318), (580, 291), (625, 292), (632, 257)],
             [(645, 350), (660, 350), (692, 480), (668, 486)], (651, 350), 482, 3.6)],
        liane=[])),
    4: ('casa1.webp', dict(
        piante=[
            ([(236, 402), (290, 399), (326, 419), (321, 461), (296, 479), (264, 479), (242, 445)], (244, 455), 1.6),
            ([(674, 201), (700, 185), (799, 187), (799, 268), (770, 232), (745, 216), (695, 272), (690, 240)], (766, 208), 1.3),
            ([(466, 455), (490, 408), (540, 410), (556, 440), (545, 476), (478, 476)], (540, 476), 1.4),
            ([(708, 455), (726, 410), (799, 396), (799, 486), (755, 487)], (796, 466), 1.4),
            ([(0, 410), (50, 410), (68, 452), (62, 484), (0, 492)], (2, 470), 1.3)],
        palme=[],
        liane=[(b, .9+i % 3*.35) for i, b in enumerate((
            r(278, 54, 293, 157), r(332, 50, 341, 159), r(346, 52, 369, 160), r(367, 40, 377, 133), r(452, 50, 466, 96),
            r(485, 72, 493, 124), r(508, 82, 517, 151), r(518, 60, 530, 131), r(605, 62, 613, 151), r(146, 52, 171, 109)))])),
}

# Piante che GrabCut non separa: regola di colore, indicata dal primo punto del contorno.
REGOLE = {
    (350, 200): 'scuro', (50, 277): 'scuro', (140, 330): 'scuro', (617, 215): 'scuro', (578, 473): 'scuro',
    (74, 372): 'chiaro', (745, 420): 'chiaro', (200, 495): 'fresco', (720, 485): 'fresco',
    (90, 141): 'saturo', (303, 1): 'saturo', (270, 77): 'saturo', (633, 278): 'chiaro', (674, 201): 'saturo',
    (243, 13): 'verde', (640, 254): 'verde', (230, 440): 'scuro', (88, 510): 'azzurro',
}
def poligono(punti):
    m = np.zeros((600, 800), np.uint8)
    cv2.fillPoly(m, [np.array(punti, np.int32)], 1)
    return m

def pianta(img, punti, stretto=False):
    """Contorno preciso con GrabCut a partire dal poligono indicato a mano."""
    zona = poligono(punti)
    regola = REGOLE.get(punti[0])
    if regola:
        b, g, rosso = (img[..., k].astype(int) for k in range(3))
        luce = ((b+g*2+rosso)//4).astype(np.uint8)
        soglia, _ = cv2.threshold(luce[zona > 0].reshape(-1, 1), 0, 255, cv2.THRESH_BINARY+cv2.THRESH_OTSU)
        out = {'scuro': luce <= soglia, 'chiaro': luce > soglia, 'fresco': g > rosso+6, 'saturo': np.minimum(np.minimum(b, g), rosso) < 125,
               'verde': (g > b+12) | (luce < 95), 'azzurro': b > rosso+18}[regola]
        out = cv2.morphologyEx(out.astype(np.uint8) & zona, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
        n, etichette, dati, _ = cv2.connectedComponentsWithStats(out, connectivity=8)
        for k in range(1, n):
            if dati[k, cv2.CC_STAT_AREA] < 60:
                out[etichette == k] = 0
        return out
    m = np.where(zona > 0, cv2.GC_PR_FGD, cv2.GC_BGD).astype(np.uint8)
    m[cv2.erode(zona, np.ones((5, 5), np.uint8), iterations=1 if stretto else 4) > 0] = cv2.GC_PR_FGD
    x, y, w, h = cv2.boundingRect(zona)
    x0, y0, x1, y1 = max(0, x-14), max(0, y-14), min(800, x+w+14), min(600, y+h+14)
    pezzo = m[y0:y1, x0:x1].copy()
    cv2.grabCut(img[y0:y1, x0:x1], pezzo, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    out = np.zeros_like(zona)
    out[y0:y1, x0:x1] = np.isin(pezzo, (cv2.GC_FGD, cv2.GC_PR_FGD))
    out = cv2.morphologyEx(out & zona, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    n, etichette, dati, _ = cv2.connectedComponentsWithStats(out)
    for k in range(1, n):
        if dati[k, cv2.CC_STAT_AREA] < 40:
            out[etichette == k] = 0
    if out.sum() < zona.sum()*.35:                   # ritaglio fallito: meglio il poligono
        print('  poligono intero per', punti[0])
        out = zona
    return out

def liana(img, punti):
    zona = poligono(punti)
    sfondo = cv2.medianBlur(img, 31).astype(int).sum(2)
    return (((img.astype(int).sum(2) < sfondo-60) | (img[..., 1].astype(int) > img[..., 0].astype(int)+40)) & (zona > 0)).astype(np.uint8)

if __name__ == '__main__':
    cv2.setRNGSeed(1)
    dati = {}
    for scena, (nome, gruppi) in SCENE.items():
        img = cv2.cvtColor(np.array(Image.open(assets/nome).convert('RGB')), cv2.COLOR_RGB2BGR)
        pezzi = []                                   # (maschera, tipo, parametri)
        for contorno, perno, amp in gruppi['piante']:
            pezzi.append((pianta(img, contorno), dict(t='pianta', px=perno[0], py=perno[1], a=amp)))
        for riquadro, amp in gruppi['liane']:
            pezzi.append((liana(img, riquadro), dict(t='liana', px=(riquadro[0][0]+riquadro[1][0])/2, py=riquadro[0][1], a=amp)))
        for chioma, tronco, collo, base, amp in gruppi['palme']:
            c = pianta(img, chioma)
            t = pianta(img, tronco, True) & (1-c)
            pezzi.append((t, dict(t='tronco', px=collo[0], py=collo[1], base=base, a=amp)))
            pezzi.append((c, dict(t='chioma', px=collo[0], py=collo[1], base=base, a=amp)))
        tutte = np.zeros((600, 800), np.uint8)
        for m, _ in pezzi:
            tutte |= m
        larga = cv2.dilate(tutte, np.ones((9, 9), np.uint8))
        dietro = cv2.inpaint(img, larga, 4, cv2.INPAINT_TELEA)
        strato = np.dstack([cv2.cvtColor(dietro, cv2.COLOR_BGR2RGB), larga*255])
        # Atlante: prima lo sfondo ricostruito 800x600, poi le piante in fila.
        x = y = alto = 0
        posti = []
        for m, d in pezzi:
            bx, by, bw, bh = cv2.boundingRect(m)
            if x+bw+2 > 800:
                x, y, alto = 0, y+alto+2, 0
            posti.append((x, 602+y, bx, by, bw, bh))
            x, alto = x+bw+2, max(alto, bh)
        atlante = Image.new('RGBA', (800, 602+y+alto))
        atlante.paste(Image.fromarray(strato), (0, 0))
        rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        lista = []
        for (m, d), (ax, ay, bx, by, bw, bh) in zip(pezzi, posti):
            s = np.dstack([rgb, m*255])[by:by+bh, bx:bx+bw]
            atlante.paste(Image.fromarray(s), (ax, ay))
            lista.append(dict(s=[ax, ay, bw, bh], x=bx, y=by, **d))
        file = assets/f'vento_{scena}.webp'
        atlante.save(file, lossless=True, quality=90, method=6)
        dati[scena] = lista
        print(nome, len(lista), 'pezzi', file.stat().st_size)
        if len(sys.argv) > 1:                        # controllo visivo: piante colorate nella cartella indicata
            k = img.copy()
            k[tutte > 0] = (k[tutte > 0]*.4+np.array([255, 0, 255])*.6).astype(np.uint8)
            cv2.imwrite(str(Path(sys.argv[1])/f'm{scena}.png'), k)
    (qui/'play'/'vento.js').write_text('// Generato da paesaggi.py: piante ritagliate dagli sfondi.\nconst VENTO='+json.dumps(dati)+';\n', encoding='utf8')
