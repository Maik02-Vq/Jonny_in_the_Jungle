"""Prepara la schermata iniziale: sfondo, titolo, tucano, lanterna, foglie e Jonny a figura intera.

Parte dalla copertina originale (../Background/Copertina.png) e dal Jonny unico di jonny_uguale.py.
Scrive play/assets/titolo.webp, titolo_pezzi.webp e play/titolo_dati.js.
Richiede: pip install pillow numpy opencv-contrib-python-headless.
Uso: python titolo.py [cartella di controllo]
"""
import json, sys
import cv2
import numpy as np
from PIL import Image
from paesaggi import assets, poligono, qui
from jonny_uguale import originale, scena3
from scenette import SCENE, taglia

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

# ---- sfondo: via il titolo, il vecchio Jonny di spalle, la torcia e i pezzi mobili
buco = cv2.dilate(titolo, np.ones((7, 7), np.uint8))
for nome in ('becco', 'lanterna'):
    buco |= cv2.dilate(pezzi[nome][1], np.ones((11, 11), np.uint8))
jonny = P((760, 700), (850, 680), (900, 680), (955, 720), (940, 770), (900, 790), (960, 890), (1010, 905), (1110, 900), (1420, 870), (1520, 900), (1500, 970), (1400, 970), (1100, 955), (1000, 965), (940, 950), (985, 1080), (900, 1130), (860, 980), (830, 1090), (700, 1160), (770, 1000), (770, 970), (730, 1030), (670, 1000), (680, 930), (730, 930), (725, 860), (780, 790), (820, 770), (765, 750))
buco |= cv2.dilate(jonny, np.ones((9, 9), np.uint8))
buco &= 1-P((1362, 500), (1470, 490), (1470, 590), (1350, 590))        # il collo del tucano resta
sfondo = img.copy()
for x0, y0, x1, y1 in ((190, 0, 690, 240), (560, 180, 740, 330), (690, 0, 800, 230), (260, 300, 800, 600)):
    p, q = sfondo[y0:y1, x0:x1], buco[y0:y1, x0:x1].copy()
    lab, pieno = cv2.cvtColor(p, cv2.COLOR_RGB2Lab), np.zeros_like(p)
    cv2.xphoto.inpaint(lab, ((1-q)*255).astype(np.uint8), pieno, cv2.xphoto.INPAINT_SHIFTMAP)
    nuovo = cv2.cvtColor(pieno, cv2.COLOR_Lab2RGB)
    vuoti = cv2.dilate(((pieno[..., 1] == 0) & (pieno[..., 2] == 0)).astype(np.uint8), np.ones((3, 3), np.uint8))
    if vuoti.any():
        nuovo = cv2.inpaint(nuovo, vuoti, 4, cv2.INPAINT_TELEA)
    p[q > 0] = nuovo[q > 0]
    buco[y0:y1, x0:x1] = 0
def blocchi(zona, base, chiaro, seme, lato=3):
    """Riempie una zona a quadretti, piu' chiara in alto, come le pietre delle altre scene."""
    caso = np.random.default_rng(seme)
    rumore = cv2.resize(caso.uniform(-1, 1, (600//lato, 800//lato)), (800, 600), interpolation=cv2.INTER_NEAREST)
    ys, xs = np.nonzero(zona)
    t = np.clip(.75-(ys-ys.min())/max(1, np.ptp(ys))*.75+rumore[ys, xs]*.12, 0, 1)[:, None]
    sfondo[ys, xs] = np.array(base)*(1-t)+np.array(chiaro)*t

# il tempio lontano davanti alla luna, con la porta illuminata
for i, (mezzo, su) in enumerate(((54, 264), (45, 252), (36, 240), (27, 228), (18, 216))):
    gradone = poligono([(432-mezzo, su+12), (432-mezzo+3, su), (432+mezzo-3, su), (432+mezzo, su+12)])
    blocchi(gradone, (16, 50, 74), (44, 104, 122), i)
    sfondo[su:su+2, 432-mezzo+3:432+mezzo-3] = (104, 178, 178)
blocchi(poligono([(422, 216), (422, 203), (442, 203), (442, 216)]), (16, 50, 74), (44, 104, 122), 9)
sfondo[200:203, 419:445] = (104, 178, 178)
sfondo[207:217, 428:436] = (255, 196, 84)
for y in range(218, 276, 4):
    sfondo[y:y+2, 426:438] = (92, 158, 160)

# la roccia su cui sta Jonny
roccia = poligono([(104, 600), (112, 572), (128, 552), (158, 541), (236, 537), (318, 541), (352, 550), (372, 570), (384, 600)])
blocchi(roccia, (34, 40, 58), (138, 148, 148), 21, 4)
for a, c in (((150, 548), (138, 600)), ((214, 545), (228, 572)), ((228, 572), (218, 600)), ((290, 546), (300, 600)), ((338, 556), (326, 582))):
    cv2.line(sfondo, a, c, (20, 20, 36), 2)
    cv2.line(sfondo, (a[0]+2, a[1]), (c[0]+2, c[1]), (130, 142, 142), 1)
caso = np.random.default_rng(4)
for x in range(110, 380, 3):                         # muschio sul bordo
    y = int(np.nonzero(roccia[:, x])[0][0])
    for k in range(int(caso.integers(4, 13))):
        sfondo[min(599, y+k-2), x:x+3] = ((150, 214, 74), (74, 158, 52), (30, 92, 48))[min(2, k//3)]
# luna e tempio vanno al centro, sotto il titolo; a destra chiude il tronco che esce da sinistra,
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

# ---- Jonny: gli stessi pezzi della scenetta del Golem, rimpiccioliti e nella luce della notte
K, X0, Y0 = .72, 108, 208
corpo = scena3()
for nome in ('fascia', 'jonny', 'braccio', 'testa'):
    punti, (px, py), _ = SCENE[3][1][nome]
    m, quota = taglia(bgr(corpo), cv2.dilate(poligono(punti), np.ones((7, 7), np.uint8)), dict(jonny=6, testa=6, braccio=6, fascia=4)[nome])
    if nome == 'braccio':                            # al posto della pistola la frusta, disegnata dal gioco
        m &= 1-poligono([(90+x/3, 60+y/3) for x, y in ((745, 90), (948, 90), (948, 326), (900, 322), (852, 338), (826, 380), (745, 380))])
        m &= 1-poligono([(408, 160), (450, 160), (450, 210), (413, 210), (408, 199)])      # il calcio
    M = np.float32([[K, 0, X0-K*102], [0, K, Y0-K*84]])
    piccolo = cv2.warpAffine(cv2.GaussianBlur(corpo, (3, 3), .55), M, (800, 600), flags=cv2.INTER_LINEAR)
    m = (cv2.warpAffine(m.astype(np.float32), M, (800, 600), flags=cv2.INTER_LINEAR) > .5).astype(np.uint8)
    luce = np.clip(piccolo*np.array((.86, .9, .96)), 0, 255).astype(np.uint8)
    pezzi[nome] = (luce, m, (px*K+X0-K*102, py*K+Y0-K*84))
    bordo = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    pezzi['orlo_'+nome] = (np.full_like(img, (196, 255, 232)), bordo, pezzi[nome][2])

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
    for nome in ['titolo', 'becco', 'lanterna', *['orlo_'+n for n in ('fascia', 'jonny', 'braccio', 'testa')], 'fascia', 'jonny', 'braccio', 'testa', 'foglia1', 'fiore', 'foglia2']:
        a, c, w, h, qx, qy, px, py = posti[nome]
        t = foglio.crop((a, c, a+w, c+h))
        prova.alpha_composite(t, (max(0, round(px-qx)), max(0, round(py-qy))))
    k = Image.new('RGB', (1600, 600))
    k.paste(Image.fromarray(sfondo), (0, 0)); k.paste(prova.convert('RGB'), (800, 0))
    k.save(sys.argv[1]+'/titolo.png')
