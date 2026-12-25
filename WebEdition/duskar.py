"""Prepara Duskar, il padre di Jana e la discesa agli inferi (scene 9 e 10).

Scrive in play/assets: duskar_pezzi.png (ritagli di boss_fermo.png e indiano_legato.png), pozzo.webp
(pareti che scorrono durante la caduta), scenetta_6.webp e scenetta_6_sfondo.webp (Scena6 divisa in pezzi);
e play/duskar_dati.js. trappola.js e duskar.js li muovono.
Richiede: pip install pillow numpy opencv-python-headless. Uso: python duskar.py
"""
import json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw

qui = Path(__file__).resolve().parent
assets = qui/'play'/'assets'
BUIO = (24, 10, 28, 255)

def carica(nome):
    return Image.open(assets/nome).convert('RGBA')
def ritaglia(im, punti):
    m = Image.new('L', im.size); ImageDraw.Draw(m).polygon(punti, fill=255)
    a = np.minimum(np.array(im)[..., 3], np.array(m))
    out = np.array(im); out[..., 3] = a
    return Image.fromarray(out)
def togli(im, *pezzi):
    out = np.array(im)
    for p in pezzi:
        out[np.array(p)[..., 3] > 0, 3] = 0
    return Image.fromarray(out)
def pulisci(im, minimo=25):                          # via i puntini staccati
    out = np.array(im)
    n, et, dati, _ = cv2.connectedComponentsWithStats((out[..., 3] > 40).astype(np.uint8), connectivity=8)
    for k in range(1, n):
        if dati[k, cv2.CC_STAT_AREA] < minimo:
            out[et == k, 3] = 0
    return Image.fromarray(out)

boss = carica('boss_fermo.png')
testa = ritaglia(boss, [(120, 58), (128, 36), (150, 30), (172, 18), (215, 0), (262, 0), (250, 40), (232, 66), (206, 74), (202, 86), (180, 92), (166, 104), (150, 114), (128, 112), (122, 96)])
viso = ritaglia(boss, [(119, 60), (150, 58), (164, 66), (168, 84), (160, 104), (148, 114), (128, 114), (119, 96)])
braccio_s = ritaglia(boss, [(106, 114), (126, 100), (138, 116), (134, 140), (142, 162), (140, 178), (128, 200), (100, 214), (40, 214), (0, 184), (0, 138), (40, 138), (84, 150), (104, 162), (112, 146)])
braccio_d = ritaglia(boss, [(216, 90), (300, 84), (300, 216), (244, 216), (244, 168), (250, 140), (214, 136)])
gamba_s = ritaglia(boss, [(120, 210), (158, 212), (168, 246), (150, 262), (140, 270), (146, 300), (172, 350), (46, 350), (82, 290), (86, 244), (98, 224)])
gamba_d = ritaglia(boss, [(196, 214), (238, 214), (262, 268), (300, 326), (300, 350), (196, 350), (222, 290), (206, 252)])
def sfrangia(im):                                    # il fuoco dei piedi finisce a scintille, non con un taglio netto
    a = np.array(im); caso = np.random.default_rng(8)
    grana = np.kron(caso.random((117, 100)), np.ones((3, 3)))[:350, :300]
    onda = 332+9*np.sin(np.arange(300)/7)+6*np.sin(np.arange(300)/3.1)
    a[grana*16+onda[None, :]-8 < np.arange(350)[:, None], 3] = 0
    return Image.fromarray(a)
gamba_s, gamba_d = sfrangia(gamba_s), sfrangia(gamba_d)
tronco = Image.new('RGBA', boss.size)
d = ImageDraw.Draw(tronco)                           # buio dietro le giunture
d.ellipse((112, 104, 156, 158), fill=BUIO); d.ellipse((202, 96, 240, 134), fill=BUIO); d.ellipse((140, 78, 182, 118), fill=BUIO)
resto = togli(boss, testa, braccio_s, braccio_d)
r = np.array(resto); r[262:, :, 3] = 0; r[214:, :150, 3] = 0; r[222:, 236:, 3] = 0
tronco.alpha_composite(Image.fromarray(r))
padre = carica('indiano_legato.png')
busto = ritaglia(padre, [(54, 36), (90, 36), (90, 74), (80, 78), (80, 92), (60, 92), (60, 78), (54, 74)])
base = togli(padre, busto)
# Il masso senza di lui: pelle e corde dentro la sagoma diventano pietra.
a = np.array(padre); sagoma = np.zeros(a.shape[:2], np.uint8)
cv2.ellipse(sagoma, (70, 113), (28, 22), 0, 0, 360, 1, -1)
m = a[..., 3] > 0
rosso, g, b = (a[..., k].astype(int) for k in range(3))
sporco = (((rosso > g+22) | ~m) & (sagoma > 0)).astype(np.uint8)
sporco = cv2.dilate(sporco, np.ones((3, 3), np.uint8)) & sagoma
pietra = cv2.inpaint(a[..., :3].copy(), sporco, 3, cv2.INPAINT_TELEA)
rng = np.random.default_rng(3)
grana = rng.integers(-22, 22, a.shape[:2])[..., None]
pietra = np.where(sporco[..., None] > 0, np.clip(pietra.astype(int)+grana, 0, 255), pietra).astype(np.uint8)
bordo = sagoma-cv2.erode(sagoma, np.ones((3, 3), np.uint8))
pietra[(bordo > 0) & ~m] = (34, 26, 48)
sasso = Image.fromarray(np.dstack([pietra, sagoma*255]))

PEZZI = dict(testa=(pulisci(testa, 6), (168, 100)), viso=(viso, (168, 100)), braccio_s=(pulisci(braccio_s), (130, 130)), braccio_d=(pulisci(braccio_d), (226, 112)),
             gamba_s=(pulisci(gamba_s), (150, 224)), gamba_d=(pulisci(gamba_d), (214, 224)), tronco=(pulisci(tronco), (170, 210)),
             padre_busto=(busto, (70, 91)), padre_base=(base, (70, 91)), sasso=(sasso, (70, 91)))
foglio, posti, x, y, alto = Image.new('RGBA', (560, 900)), {}, 0, 0, 0
for nome, (im, (px, py)) in PEZZI.items():
    x0, y0, x1, y1 = im.getbbox()
    if x+x1-x0 > foglio.width:
        x, y, alto = 0, y+alto+2, 0
    foglio.paste(im.crop((x0, y0, x1, y1)), (x, y))
    posti[nome] = [x, y, x1-x0, y1-y0, px-x0, py-y0, px, py]
    x, alto = x+x1-x0+2, max(alto, y1-y0)
foglio = foglio.crop((0, 0, foglio.width, y+alto))
foglio.save(assets/'duskar_pezzi.png', optimize=True)

# ---- Il pozzo che porta agli inferi: pareti di roccia che si ripetono in verticale, disegnate a quadretti da 4
L, A = 200, 150
yy, xx = np.mgrid[0:A, 0:L]
semi = np.column_stack([rng.uniform(0, L, 190), rng.uniform(0, A, 190)])
dist = np.sqrt((xx[..., None]-semi[:, 0])**2+(((yy[..., None]-semi[:, 1]+A/2) % A)-A/2)**2*1.7)
ordine = np.sort(dist, axis=2); chi = dist.argmin(2)
crepa = ordine[..., 1]-ordine[..., 0]
def bordo(fasi):                                     # profilo irregolare che si ripete ogni A righe
    return sum(a*np.sin(2*np.pi*k*np.arange(A)/A+f) for a, k, f in fasi)
sx = 46+bordo([(7, 1, 0), (5, 3, 1), (3, 7, 2)])+rng.integers(-1, 2, A)
dx = L-46+bordo([(7, 1, 2), (5, 2, .4), (3, 5, 1)])+rng.integers(-1, 2, A)
fondo = np.minimum(sx[:, None]-xx, 99), np.minimum(xx-dx[:, None], 99)
dentro = np.maximum(*fondo)                          # > 0 nella roccia, quanto lontano dall'orlo
tinta = np.array([(26, 16, 34), (38, 23, 42), (52, 30, 46), (70, 38, 46)])[(chi*7 % 3)]
luce = np.clip(1.25-dentro/40, .45, 1.25)[..., None]*(1+.12*((yy-semi[chi, 1]+A/2) % A < A/2-1)[..., None])
muro = tinta*luce
muro[crepa < 1.6] = (12, 7, 18)
lava = (crepa < 1.3) & (np.sin(chi*1.7) > .25) & (dentro > 2)
muro[lava] = (255, 120, 30); muro[lava & (crepa < .55)] = (255, 214, 110)
muro[(dentro > 0) & (dentro < 2)] = (214, 84, 34)     # orlo acceso dal basso
pozzo = np.dstack([np.clip(muro, 0, 255), np.where(dentro > 0, 255, 0)]).astype(np.uint8)
Image.fromarray(pozzo).resize((L*4, A*4), 0).save(assets/'pozzo.webp', lossless=True, method=5)

# ---- Scena6 divisa in pezzi: corpo, chioma di fuoco, viso, mascella e fuochi volanti
scena = np.array(Image.open(assets/'scena6.webp').convert('RGB').resize((800, 600)))
r6, g6, b6 = (scena[..., k].astype(int) for k in range(3))
def dentro6(punti):
    m = Image.new('L', (800, 600)); ImageDraw.Draw(m).polygon(punti, fill=1); return np.array(m)
VISO = dentro6([(312, 196), (328, 186), (340, 176), (372, 190), (388, 174), (408, 176), (430, 194), (448, 236), (432, 264), (420, 292), (398, 318), (346, 318), (324, 292), (296, 240), (308, 212)])
BOCCA = dentro6([(311, 238), (330, 256), (350, 268), (372, 274), (394, 268), (412, 256), (431, 238), (446, 262), (420, 292), (398, 319), (346, 319), (324, 292), (298, 262)])
chiaro = cv2.dilate(((r6 > 205) & (g6 > 84)).astype(np.uint8), np.ones((2, 2), np.uint8))
INTERNO = cv2.erode(VISO, np.ones((3, 3), np.uint8), iterations=9)
VISO = VISO & (1-(chiaro & (1-(INTERNO | BOCCA))))   # via le punte dei capelli rimaste sul bordo
CORPO = dentro6([(100, 540), (150, 470), (140, 420), (180, 350), (250, 322), (330, 316), (420, 316), (500, 322), (560, 350), (600, 430), (600, 470), (650, 540), (560, 600), (190, 600)])
CHIOMA = chiaro & dentro6([(170, 200), (240, 150), (232, 100), (310, 84), (330, 62), (400, 80), (520, 104), (520, 160), (586, 210), (586, 340), (520, 336), (430, 316), (320, 316), (240, 340), (176, 334), (120, 340), (120, 300)]) & (1-VISO)
FUOCHI = [((645, 55, 725, 152), 'f1'), ((722, 145, 796, 248), 'f2'), ((700, 305, 775, 388), 'f3'), ((0, 190, 78, 298), 'f4'), ((92, 208, 130, 260), 'f5')]
pezzi6 = {'corpo': (CORPO, (372, 600)), 'chioma': (CHIOMA, (372, 300)), 'viso': (VISO & (1-BOCCA), (372, 300)), 'mascella': (BOCCA & VISO, (372, 250))}
via = np.zeros((600, 800), np.uint8)
for (x0, y0, x1, y1), nome in FUOCHI:
    zona = np.zeros((600, 800), np.uint8); zona[y0:y1, x0:x1] = 1
    m = zona & cv2.dilate(((r6 > 190) & (g6 > 110)).astype(np.uint8), np.ones((4, 4), np.uint8))
    n, et, dati, _ = cv2.connectedComponentsWithStats(cv2.dilate(m, np.ones((5, 5), np.uint8)))
    m = m & (et == 1+dati[1:, cv2.CC_STAT_AREA].argmax())
    pezzi6[nome] = (m, ((x0+x1)//2, y1)); via |= m
dietro = cv2.inpaint(scena, cv2.dilate(via | CHIOMA, np.ones((5, 5), np.uint8)), 4, cv2.INPAINT_TELEA)
Image.fromarray(dietro).save(assets/'scenetta_6_sfondo.webp', quality=90, method=5)
atlante, posti6, x, y, alto = Image.new('RGBA', (800, 1600)), {}, 0, 0, 0
for nome, (m, (px, py)) in pezzi6.items():
    bx, by, bw, bh = cv2.boundingRect(m)
    if x+bw+2 > 800:
        x, y, alto = 0, y+alto+2, 0
    atlante.paste(Image.fromarray(np.dstack([scena, m*255])[by:by+bh, bx:bx+bw]), (x, y))
    posti6[nome] = [x, y, bw, bh, px-bx, py-by, px, py]
    x, alto = x+bw+2, max(alto, bh)
atlante = atlante.crop((0, 0, 800, y+alto))
atlante.save(assets/'scenetta_6.webp', lossless=True, method=5)
(qui/'play'/'duskar_dati.js').write_text('// Generato da duskar.py. pezzo: [x, y, larghezza, altezza nel foglio, perno nel pezzo, perno nella figura].\nconst DUSKAR='+json.dumps(posti)+';\nSCENETTE[6]='+json.dumps(posti6)+';\n', encoding='utf8')
print(foglio.size, atlante.size, [(n, (assets/n).stat().st_size) for n in ('duskar_pezzi.png', 'pozzo.webp', 'scenetta_6.webp', 'scenetta_6_sfondo.webp')])
