"""Prepara la schermata iniziale: Jonny appeso alla frusta al tramonto, Duskar che esce dal vulcano.

Parte da originali/apertura.jpg, portata alla grana delle vignette e abbassata di GIU punti per
lasciare posto al titolo, che resta quello della prima copertina (../Background/Copertina.png).
Scrive play/assets/titolo.webp, titolo_pezzi.webp e play/titolo_dati.js.
Richiede: pip install pillow numpy opencv-contrib-python-headless.
Uso: python titolo.py [cartella di controllo]
"""
import json, sys
import cv2
import numpy as np
from PIL import Image
from paesaggi import assets, poligono, qui
from jonny_uguale import intera, originale
from scenette import taglia

GIU = 56                                             # di quanto scende il disegno: sopra si aggiunge altra chioma
P = lambda *punti: poligono(punti)
img = intera('apertura.jpg', colori=236, figure=[(300, 165, 635, 485), (165, 60, 378, 236)])
bgr = cv2.cvtColor(img, cv2.COLOR_RGB2BGR)
cv2.setRNGSeed(1)

# ---- pezzi mobili: contorno, perno, sicurezza del cuore
MOBILI = dict(
    jonny=(P((398, 228), (402, 219), (410, 207), (418, 200), (419, 196), (424, 195), (432, 189), (436, 186), (430, 182), (435, 171), (446, 165), (453, 164), (458, 167), (463, 161), (467, 158), (472, 163), (468, 171), (464, 175), (465, 182), (462, 192), (455, 199), (455, 210), (451, 213), (450, 225), (456, 232), (470, 242), (483, 249), (488, 244), (483, 237), (483, 226), (471, 222), (465, 216), (469, 208), (492, 206), (495, 195), (508, 190), (522, 190), (533, 198), (537, 216), (561, 221), (562, 228), (548, 238), (536, 243), (531, 252), (527, 257), (531, 263),
               (541, 269), (549, 287), (553, 297), (567, 302), (572, 309), (577, 302), (583, 298), (579, 291), (586, 283), (597, 279), (599, 273), (625, 256), (633, 261), (633, 268), (625, 275), (614, 282), (611, 291), (607, 300), (606, 306), (605, 322), (597, 333), (586, 337), (576, 333), (568, 329), (556, 335), (546, 321), (537, 313), (530, 313), (537, 330), (533, 348), (520, 358), (514, 343), (506, 341), (509, 352), (507, 376), (497, 378), (489, 377), (485, 379), (475, 393), (450, 403), (431, 406), (421, 429), (409, 439), (399, 449), (381, 464), (366, 481), (350, 487), (334, 482), (326, 470), (327, 461), (340, 454), (352, 454), (371, 432), (379, 425), (381, 411), (399, 399), (411, 384), (434, 367), (425, 361), (403, 361), (389, 379), (381, 393), (363, 408), (357, 421), (346, 435), (334, 431), (314, 411), (303, 394), (309, 383), (325, 383), (336, 392), (349, 387), (354, 375), (357, 360), (371, 339), (384, 326), (410, 324), (422, 325), (440, 316), (449, 314), (454, 308), (461, 293), (441, 303), (428, 314), (429, 304), (439, 293), (457, 281), (463, 274), (440, 255), (426, 245), (425, 236), (429, 225), (431, 208), (429, 205), (431, 199), (425, 206), (421, 214), (413, 232), (404, 236)), (592, 70), 3),
    foulard=(P((524, 249), (541, 248), (558, 246), (560, 250), (551, 259), (561, 266), (558, 270), (546, 273), (524, 266)), (527, 257), 2),
    lampada1=(P((112, 88), (118, 88), (118, 134), (127, 149), (127, 181), (118, 193), (110, 191), (101, 181), (101, 151), (111, 137)), (115, 90), 3),
    lampada2=(P((715, 138), (721, 138), (722, 167), (730, 177), (730, 207), (706, 207), (706, 177), (714, 167)), (718, 140), 3),
    palma=(P((744, 229), (759, 213), (775, 211), (790, 219), (799, 227), (799, 246), (785, 251), (765, 259), (754, 251)), (777, 232), 2),
    foglia1=(P((0, 498), (60, 488), (114, 484), (101, 521), (60, 562), (0, 592)), (0, 578), 3),
    foglia2=(P((703, 498), (745, 504), (750, 470), (777, 508), (799, 516), (799, 592), (720, 572)), (770, 566), 3))
pezzi = {}
for nome, (zona, perno, cuore) in MOBILI.items():
    m, quota = taglia(bgr, zona, cuore)
    print(nome, round(quota, 2))
    if quota < .4:
        m = zona
    pezzi[nome] = (img, m, perno)
n, et, dati, _ = cv2.connectedComponentsWithStats(pezzi['jonny'][1])
pezzi['jonny'][1][et != 1+dati[1:, cv2.CC_STAT_AREA].argmax()] = 0
pezzi['jonny'][1][P((407, 226), (409, 217), (414, 209), (419, 205), (419, 212), (415, 221), (411, 228)) > 0] = 0      # si vede il cielo nel cappio
corda = P((466, 162), (470, 168), (592, 74), (589, 66))
c, _ = taglia(bgr, corda, 1)
pezzi['corda'] = (img, c | cv2.erode(corda, np.ones((3, 3), np.uint8)), (592, 70))
# Duskar resta anche nello sfondo: il pezzo sopra cresce soltanto, quando respira, e non scopre mai niente
duskar = P((224, 90), (232, 104), (245, 101), (262, 100), (266, 92), (272, 72), (278, 80), (285, 78), (293, 82), (300, 80), (308, 76), (311, 90), (309, 108), (318, 115), (324, 112), (328, 128), (332, 130), (331, 148), (340, 160), (349, 162), (356, 180), (362, 196), (374, 207), (375, 224), (366, 233), (352, 226), (342, 220), (338, 205), (346, 195), (330, 180), (322, 170), (308, 152), (300, 168), (285, 186), (262, 192), (240, 188), (234, 172), (225, 158), (222, 152), (205, 156), (198, 165), (193, 178), (203, 183), (211, 195), (208, 204), (200, 213), (192, 216), (184, 219), (172, 212), (168, 205), (172, 190), (176, 170), (176, 145), (180, 132), (190, 137), (208, 125), (216, 110))
pezzi['duskar'] = (img, duskar, (265, 212))
pezzi['muso'] = (img, P((264, 98), (268, 80), (272, 72), (279, 82), (286, 78), (294, 83), (301, 80), (308, 76), (311, 92), (308, 110), (304, 124), (297, 135), (287, 139), (276, 132), (270, 116)), (286, 132))

# ---- sfondo: via cio' che si muove, le due fiamme e le foglie in volo
sfondo = img.copy()
via = np.zeros((600, 800), np.uint8)
for nome in [*MOBILI, 'corda']:
    via |= cv2.dilate(pezzi[nome][1], np.ones((13, 13) if nome == 'corda' else (7, 7), np.uint8))
via[:78, 584:] = 0                                   # il nodo attorno al ramo
for zona in (P((618, 194), (646, 192), (646, 220), (618, 220)), P((220, 417), (250, 417), (250, 440), (220, 440)), P((145, 187), (158, 187), (158, 200), (145, 200)),
             P((52, 262), (47, 240), (55, 212), (68, 214), (71, 250), (68, 270), (54, 271)), P((725, 290), (722, 268), (730, 244), (742, 248), (745, 284), (742, 292), (727, 292))):
    via |= zona
for x0, y0, x1, y1, morbido in ((380, 60, 660, 300, True), (280, 290, 660, 560, False), (90, 80, 160, 240, True), (690, 130, 760, 230, True), (0, 0, 800, 600, False)):
    p, q = sfondo[y0:y1, x0:x1], via[y0:y1, x0:x1].copy()
    if morbido:
        p[:] = cv2.inpaint(p, q, 5, cv2.INPAINT_TELEA)
    elif q.any():
        lab, pieno = cv2.cvtColor(p, cv2.COLOR_RGB2Lab), np.zeros_like(p)
        cv2.xphoto.inpaint(lab, ((1-q)*255).astype(np.uint8), pieno, cv2.xphoto.INPAINT_SHIFTMAP)
        nuovo = cv2.cvtColor(pieno, cv2.COLOR_Lab2RGB)
        vuoti = cv2.dilate(((pieno[..., 1] == 0) & (pieno[..., 2] == 0)).astype(np.uint8), np.ones((3, 3), np.uint8))
        if vuoti.any():
            nuovo = cv2.inpaint(nuovo, vuoti, 4, cv2.INPAINT_TELEA)
        p[q > 0] = nuovo[q > 0]
    via[y0:y1, x0:x1] = 0
# ---- la fascia in piu' in alto: fumo e cielo che salgono nel buio, coperti dalle chiome ai lati
alto = np.zeros((GIU, 800, 3), float)
riga = cv2.GaussianBlur(img[:6].mean(0, keepdims=True).astype(np.float32), (61, 1), 0)[0]
for y in range(GIU):
    alto[y] = riga*(.62+.38*y/GIU)
fumo = img[2:2+GIU, 330:430][::-1].astype(float)     # nuvole di fumo vere, a specchio
for x in range(250, 520, 100):
    q = min(100, 520-x)
    alto[:, x:x+q] = fumo[:, :q] if (x-250)//100 % 2 == 0 else fumo[:, ::-1][:, :q]
chioma = img[0:GIU, 0:250][::-1]
rng = np.random.default_rng(2)
def frastaglio(n):                                   # bordo irregolare delle foglie
    return np.repeat(np.cumsum(rng.integers(-3, 4, n//4+1)), 4)[:n]
for x in range(250, 520):                            # il fumo si perde nel buio delle chiome
    alto[:, x] *= .5+.5*min(1, (x-250)/70, (519-x)/70)
f = 6*np.abs(frastaglio(GIU))+6*(np.arange(GIU)//4 % 3)
for y in range(GIU):
    a = 250-min(56, int(f[y]))
    alto[y, :a] = chioma[y, :a]
    b = 520+min(50, int(f[::-1][y]))
    ramo = np.concatenate([img[GIU-1-y, 0:250][::-1], img[GIU-1-y, 0:250]])[-(800-b):]
    alto[y, b:] = ramo[:800-b]
tutto = np.vstack([alto.clip(0, 255).astype(np.uint8), sfondo[:600-GIU]])
s = tutto[GIU-10:GIU+4].copy()                       # la cucitura
for y in range(GIU-4, GIU+2):
    k = rng.random(800) < .5
    tutto[y, k] = tutto[2*GIU-y, k]
tutto = tutto[::2, ::2].repeat(2, 0).repeat(2, 1)
Image.fromarray(tutto).save(assets/'titolo.webp', lossless=True, method=5)

# ---- titolo della prima copertina: lettere calde piu' il loro bordo scuro, all'80%
prima = originale('Copertina.png')
r, g, b = (prima[..., k].astype(int) for k in range(3))
Q = lambda *punti: poligono([(x/2, y/2) for x, y in punti])
area = Q((465, 60), (1260, 60), (1230, 285), (1190, 355), (560, 355), (555, 285), (465, 285))
caldo = ((r > 120) & (r > b+45)).astype(np.uint8) & area
caldo = cv2.morphologyEx(caldo, cv2.MORPH_OPEN, np.ones((6, 3), np.uint8))
n, et, dati, _ = cv2.connectedComponentsWithStats(caldo)
for k in range(1, n):
    if dati[k, cv2.CC_STAT_AREA] < 60:
        caldo[et == k] = 0
foglia = Q((640, 135), (740, 135), (745, 190), (645, 190)) & (g > r).astype(np.uint8) & (g > 60).astype(np.uint8)
lettere = cv2.dilate(caldo, np.ones((5, 5), np.uint8)) | foglia
x, y, w, h = cv2.boundingRect(lettere)
insegna = Image.fromarray(np.dstack([prima, lettere*255])[y:y+h, x:x+w]).resize((round(w*.8), round(h*.8)), Image.LANCZOS)

# ---- foglio dei pezzi
x = y = alto = 0
posti, foglio = {}, Image.new('RGBA', (800, 1800))
fogli = {'titolo': (insegna, insegna.width/2, insegna.height/2, 400, 66)}
for nome, (sorgente, m, (px, py)) in pezzi.items():
    m = (cv2.resize(m.astype(np.float32), (400, 300), interpolation=cv2.INTER_AREA) >= .5).astype(np.uint8).repeat(2, 0).repeat(2, 1)
    bx, by, bw, bh = cv2.boundingRect(m)
    fogli[nome] = (Image.fromarray(np.dstack([sorgente, m*255])[by:by+bh, bx:bx+bw]), px-bx, py-by, px, py+GIU)
for nome, (pezzo, qx, qy, px, py) in sorted(fogli.items(), key=lambda v: -v[1][0].height):
    if x+pezzo.width+2 > 800:
        x, y, alto = 0, y+alto+2, 0
    foglio.paste(pezzo, (x, y))
    posti[nome] = [x, y, *pezzo.size, qx, qy, px, py]
    x, alto = x+pezzo.width+2, max(alto, pezzo.height)
foglio.crop((0, 0, 800, y+alto)).save(assets/'titolo_pezzi.webp', lossless=True, method=5)
(qui/'play'/'titolo_dati.js').write_text('// Generato da titolo.py. pezzo: [x, y, larghezza, altezza nel foglio, perno nel pezzo, perno sullo schermo].\nconst TITOLO='+json.dumps(posti)+';\n', encoding='utf8')
if len(sys.argv) > 1:
    viola = Image.new('RGB', (800, 900), (255, 0, 255)); viola.paste(foglio.crop((0, 0, 800, 900)), (0, 0), foglio.crop((0, 0, 800, 900)))
    k = Image.new('RGB', (1600, 900)); k.paste(Image.fromarray(tutto), (0, 0)); k.paste(viola, (800, 0)); k.save(sys.argv[1]+'/titolo.png')
