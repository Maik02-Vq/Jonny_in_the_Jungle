"""Prepara la schermata iniziale: sfondo, titolo, tucano, lanterna, foglie e Jonny di spalle.

Parte dalla copertina originale (../Background/Copertina.png), con Jonny vestito da jonny_uguale.py
e la pistola al posto della torcia elettrica.
Scrive play/assets/titolo.webp, titolo_pezzi.webp e play/titolo_dati.js.
Richiede: pip install pillow numpy opencv-contrib-python-headless.
Uso: python titolo.py [cartella di controllo]
"""
import json, sys
import cv2
import numpy as np
from PIL import Image
from paesaggi import assets, poligono, qui
from jonny_uguale import copertina, originale
from scenette import taglia

SPOSTA = 32                                          # di quanto tutto scorre a sinistra per avere luna e titolo al centro
P = lambda *punti: poligono([(x/2, y/2) for x, y in punti])     # contorni presi dall'ingrandimento a 1600x1200
img = originale('Copertina.png')
bgr = lambda i: cv2.cvtColor(i, cv2.COLOR_RGB2BGR)
cv2.setRNGSeed(1)

# ---- pezzi mobili della copertina: contorno, perno
MOBILI = dict(
    becco=(P((1186, 530), (1200, 490), (1250, 462), (1330, 450), (1360, 440), (1420, 445), (1440, 480), (1420, 520), (1400, 545), (1360, 530), (1335, 512), (1260, 518), (1200, 550)), (704, 262), 4),
    lanterna=(P((1485, 0), (1535, 0), (1535, 270), (1560, 320), (1555, 370), (1520, 385), (1480, 372), (1470, 325), (1490, 280)), (755, -6), 4),
    foglia1=(P((0, 965), (60, 970), (62, 1080), (110, 1010), (190, 965), (205, 975), (190, 1060), (130, 1140), (240, 1085), (400, 1088), (395, 1105), (300, 1150), (200, 1199), (0, 1199)), (20, 610), 3),
    fiore=(P((385, 1135), (480, 1150), (425, 1088), (480, 1100), (505, 1080), (530, 1140), (585, 1085), (590, 1110), (560, 1150), (648, 1155), (640, 1172), (570, 1165), (620, 1199), (410, 1199), (450, 1165)), (258, 600), 2),
    foglia2=(P((1335, 1060), (1420, 1070), (1500, 1110), (1470, 985), (1520, 1000), (1570, 1080), (1599, 1130), (1599, 1199), (1470, 1199), (1440, 1160), (1390, 1120)), (790, 605), 3))
pezzi = {}
for nome, (zona, perno, cuore) in MOBILI.items():
    m, quota = taglia(bgr(img), zona, cuore)
    print(nome, round(quota, 2))
    pezzi[nome] = (img.copy(), m if quota > .35 else zona, perno)

# ---- titolo: lettere calde piu' il loro bordo scuro
r, g, b = (img[..., k].astype(int) for k in range(3))
area = P((465, 60), (1260, 60), (1230, 285), (1190, 355), (560, 355), (555, 285), (465, 285))
caldo = ((r > 120) & (r > b+45)).astype(np.uint8) & area
caldo = cv2.morphologyEx(caldo, cv2.MORPH_OPEN, np.ones((6, 3), np.uint8))
n, et, dati, _ = cv2.connectedComponentsWithStats(caldo)
for k in range(1, n):
    if dati[k, cv2.CC_STAT_AREA] < 60:
        caldo[et == k] = 0
foglia = P((640, 135), (740, 135), (745, 190), (645, 190)) & (g > r).astype(np.uint8) & (g > 60).astype(np.uint8)
titolo = cv2.dilate(caldo, np.ones((5, 5), np.uint8)) | foglia
pezzi['titolo'] = (img.copy(), titolo, (431, 104))

# ---- Jonny di spalle: gambe ferme, busto e testa che respirano, la pistola dietro il pugno
corpo = copertina()
figura = P((758, 738), (768, 714), (804, 716), (810, 688), (892, 688), (900, 714), (948, 724), (950, 750), (898, 772), (900, 788), (934, 796), (954, 870), (968, 904), (1012, 914), (1010, 948), (964, 968), (940, 950), (914, 904), (926, 930), (956, 1052), (976, 1092), (866, 1092), (862, 970), (840, 940), (818, 1000), (810, 1092), (744, 1092), (762, 1040), (792, 936), (778, 952), (742, 966), (742, 1004), (722, 1028), (688, 1002), (682, 948), (704, 944), (714, 984), (728, 960), (732, 876), (768, 816), (800, 792), (816, 772), (768, 762))
m, quota = taglia(bgr(corpo), figura, 3)
print('jonny', round(quota, 2))
m |= cv2.erode(figura, np.ones((5, 5), np.uint8))

# ---- sfondo: via la torcia elettrica col suo fascio, Jonny e i pezzi che si muovono; il titolo resta
sfondo = img.copy()
fascio = P((960, 890), (1010, 905), (1110, 900), (1396, 874), (1396, 974), (1100, 957), (1030, 967), (950, 967))
siepe, felci = img[378:432, 484:574], img[436:490, 258:342]                 # due pezzi di giungla senza oggetti
foglie = img.copy()
foglie[434:488, 474:564], foglie[434:488, 564:648], foglie[434:488, 648:738] = siepe, felci[:, ::-1], siepe[:, ::-1]
bestia = P((1396, 860), (1500, 860), (1500, 980), (1396, 980)) > 0
sfondo[bestia] = foglie[bestia]                      # il bordo del fascio non deve schiarire la siepe
fx, fy, fw, fh = cv2.boundingRect(fascio)
sfondo = cv2.seamlessClone(foglie, sfondo, fascio*255, (fx+fw//2, fy+fh//2), cv2.NORMAL_CLONE)
sfondo[bestia] = img[bestia]
base = sfondo.copy()
buco = cv2.dilate(m, np.ones((9, 9), np.uint8))
for nome in ('becco', 'lanterna'):
    buco |= cv2.dilate(pezzi[nome][1], np.ones((11, 11), np.uint8))
buco &= 1-P((1362, 500), (1470, 490), (1470, 590), (1350, 590))        # il collo del tucano resta
for x0, y0, x1, y1 in ((560, 180, 740, 330), (690, 0, 800, 230), (300, 300, 620, 600)):
    p, q = sfondo[y0:y1, x0:x1], buco[y0:y1, x0:x1].copy()
    lab, pieno = cv2.cvtColor(p, cv2.COLOR_RGB2Lab), np.zeros_like(p)
    cv2.xphoto.inpaint(lab, ((1-q)*255).astype(np.uint8), pieno, cv2.xphoto.INPAINT_SHIFTMAP)
    nuovo = cv2.cvtColor(pieno, cv2.COLOR_Lab2RGB)
    vuoti = cv2.dilate(((pieno[..., 1] == 0) & (pieno[..., 2] == 0)).astype(np.uint8), np.ones((3, 3), np.uint8))
    if vuoti.any():
        nuovo = cv2.inpaint(nuovo, vuoti, 4, cv2.INPAINT_TELEA)
    p[q > 0] = nuovo[q > 0]
    buco[y0:y1, x0:x1] = 0
# 'vuoto' copre il posto di Jonny solo quando salta: da fermo resta il bordo di luce originale
pezzi['vuoto'] = (sfondo.copy(), cv2.dilate(m, np.ones((9, 9), np.uint8)), (430, 545))
fermo = pezzi['vuoto'][1] & (1-cv2.erode(m, np.ones((3, 3), np.uint8))) > 0
sfondo[fermo] = base[fermo]
# titolo, luna e Jonny vanno al centro; a destra chiude il tronco che esce da sinistra,
# allo specchio, cucito dove i due disegni si somigliano di piu'
SOPRA = 34                                           # larghezza della zona in comune
largo = np.hstack([sfondo[:, SPOSTA:], np.zeros((600, SPOSTA, 3), np.uint8)])
tronco = sfondo[:, :SPOSTA+SOPRA][:, ::-1]
inizio = 800-SPOSTA-SOPRA
costo = np.abs(largo[:, inizio:inizio+SOPRA].astype(float)-tronco[:, :SOPRA]).sum(2)
for y in range(1, 600):
    su = np.pad(costo[y-1], 1, constant_values=1e9)
    costo[y] += np.minimum(np.minimum(su[:-2], su[1:-1]), su[2:])
x = int(costo[-1].argmin())
for y in range(599, -1, -1):
    largo[y, inizio+x:] = tronco[y, x:]
    if y:
        x = max(0, x-1)+int(costo[y-1, max(0, x-1):x+2].argmin())
sfondo = largo
Image.fromarray(sfondo).save(assets/'titolo.webp', quality=92, method=5)

# ---- pezzi di Jonny
righe = np.arange(600)[:, None]
mani = P((670, 900), (788, 900), (788, 964), (760, 964), (760, 1030), (670, 1030)) | P((938, 900), (1030, 900), (1030, 980), (938, 980))
for nome, zona, perno in (('gambe', (righe >= 448) & (mani == 0), (430, 545)), ('busto', (righe < 458) | (mani > 0), (430, 456)), ('testa', righe < 393, (430, 392))):
    pezzi[nome] = (corpo.copy(), (m & zona).astype(np.uint8), perno)
pezzi['busto'][1][:391] = 0                          # la testa e' un pezzo a parte
DISEGNO = """
......................OO...
....OO...............OLO...
...OMLOOOOOOOOOOOOOOOOLOO..
..OMLLLLLLLLLLLLLLLLLLLLLO.
..OMMMMOOOOOOOMMMMMMMMMMMO.
.OBMMMODLLDLLDOMDDDDDDDDDO.
.OBBMMODMMDMMDOMOOOOOOOOO..
OBCBOMODDDDDDDOMOO.........
OBCBBOOOOOOOOOOMO..........
OBCBBO..OO..OOOO...........
OBCBBO...OOOO..............
OBBBO......................
.OOO.......................
""".split()
TINTE = dict(O=(30, 18, 34), M=(136, 150, 172), L=(226, 236, 246), D=(78, 88, 112), B=(128, 62, 36), C=(184, 104, 58))
arma, am = np.zeros_like(img), np.zeros((600, 800), np.uint8)
AX, AY = 490, 444                                    # angolo della pistola: il calcio sta nel pugno
for j, riga in enumerate(DISEGNO):
    for i, c in enumerate(riga):
        if c != '.':
            arma[AY+2*j:AY+2*j+2, AX+2*i:AX+2*i+2], am[AY+2*j:AY+2*j+2, AX+2*i:AX+2*i+2] = TINTE[c], 1
orlo = cv2.dilate(am, np.ones((5, 5), np.uint8))     # stesso bordo di luna della figura
arma[(orlo > 0) & (am == 0)] = (222, 244, 196)
pezzi['pistola'] = (arma, orlo, (498, 466))

# ---- foglio dei pezzi
x = y = alto = 0
posti, foglio = {}, Image.new('RGBA', (800, 1800))
for nome, (sorgente, m, (px, py)) in sorted(pezzi.items(), key=lambda v: -cv2.boundingRect(v[1][1])[3]):
    bx, by, bw, bh = cv2.boundingRect(m)
    if x+bw+2 > 800:
        x, y, alto = 0, y+alto+2, 0
    foglio.paste(Image.fromarray(np.dstack([sorgente, m*255])[by:by+bh, bx:bx+bw]), (x, y))
    px, bx = (px, bx) if nome == 'foglia2' else (px-SPOSTA, bx-SPOSTA)
    posti[nome] = [x, y, bw, bh, round(px-bx, 1), round(py-by, 1), round(px, 1), round(py, 1)]
    x, alto = x+bw+2, max(alto, bh)
foglio.crop((0, 0, 800, y+alto)).save(assets/'titolo_pezzi.webp', lossless=True, method=5)
(qui/'play'/'titolo_dati.js').write_text('// Generato da titolo.py. pezzo: [x, y, larghezza, altezza nel foglio, perno nel pezzo, perno sullo schermo].\nconst TITOLO='+json.dumps(posti)+';\n', encoding='utf8')
if len(sys.argv) > 1:
    prova = Image.fromarray(sfondo).convert('RGBA')
    for nome in ['titolo', 'becco', 'lanterna', 'gambe', 'pistola', 'busto', 'testa', 'foglia1', 'fiore', 'foglia2']:
        a, c, w, h, qx, qy, px, py = posti[nome]
        t = foglio.crop((a, c, a+w, c+h))
        prova.alpha_composite(t, (max(0, round(px-qx)), max(0, round(py-qy))))
    k = Image.new('RGB', (1600, 600))
    k.paste(Image.fromarray(sfondo), (0, 0)); k.paste(prova.convert('RGB'), (800, 0))
    k.save(sys.argv[1]+'/titolo.png')
