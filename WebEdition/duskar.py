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

# ---- La crosta di lava indurita: lastre di roccia sopra il corpo, in due meta' (1 e 2) che si rompono una alla volta,
# e le fessure che brillano (k). Le parti che bruciano restano scoperte.
ROCCIA = [(198, 184, 172), (158, 143, 136), (118, 104, 104), (82, 69, 76), (52, 40, 52)]
caso = np.random.default_rng(21)
def lastre(sagoma, passo, chiaro=0):                 # roccia a lastre dentro una sagoma: colori, lastra di ogni punto, fessure
    h, w = sagoma.shape
    yy, xx = np.mgrid[:h, :w]
    semi = np.array([(x+caso.uniform(-.42, .42)*passo, y+caso.uniform(-.42, .42)*passo) for y in np.arange(0, h+passo, passo) for x in np.arange(0, w+passo, passo)])
    d = np.stack([np.abs(xx-a)*.62+np.hypot(xx-a, yy-b)*.6 for a, b in semi])
    ordine = np.sort(d, axis=0); quale = d.argmin(0)
    fessura = ordine[1]-ordine[0] < 1.5
    dentro = cv2.erode(sagoma.astype(np.uint8), np.ones((3, 3), np.uint8), borderValue=0) > 0
    tono = caso.uniform(-.5, .8, len(semi))[quale]+((xx-semi[quale, 0])+1.5*(yy-semi[quale, 1]))/passo*1.5+caso.uniform(-.45, .45, (h, w))+1.5-chiaro
    # luce sul bordo in alto a sinistra di ogni lastra
    su = np.roll(np.roll(fessura | ~dentro, 1, 0), 1, 1) & ~fessura
    tono = np.where(su, tono-1.3, tono)
    col = np.array(ROCCIA)[np.clip(np.round(tono), 0, 4).astype(int)]
    col[fessura] = (30, 16, 26); col[~dentro] = (24, 10, 24)
    return col.astype(np.uint8), quale, fessura & dentro
def crosta(im):
    a = np.array(im).astype(int)
    scuro = (a[..., 3] > 120) & (a[..., :3].sum(2) < 235)
    m = cv2.morphologyEx(scuro.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    return m > 0
pezzi_crosta = {}
corpo = dict(tronco=pulisci(tronco), braccio_s=pulisci(braccio_s), braccio_d=pulisci(braccio_d), gamba_s=pulisci(gamba_s), gamba_d=pulisci(gamba_d))
for nome, im in corpo.items():
    m = crosta(im)
    if nome == 'tronco':                             # la cintura resta fuori, sotto e' stoffa
        m[196:] = False
    if nome == 'braccio_s':                          # le dita restano libere
        m[:, :58] = False
    if nome == 'braccio_d':
        m[182:] = False
    if nome.startswith('gamba'):
        m[290:] = False
    col, quale, fessura = lastre(m, 25 if nome == 'tronco' else 20)
    meta = caso.random(quale.max()+1) < .5
    for k in (1, 2):
        sua = m & (meta[quale] == (k == 1))
        bordo = sua & ~(cv2.erode(sua.astype(np.uint8), np.ones((3, 3), np.uint8), borderValue=0) > 0)
        c = col.copy(); c[bordo] = (28, 14, 26)
        pezzi_crosta[f'c{k}_{nome}'] = (Image.fromarray(np.dstack([c, sua*255]).astype(np.uint8)), PEZZI[nome][1])
    largo = cv2.dilate(fessura.astype(np.uint8), np.ones((2, 2), np.uint8)) > 0
    brace = np.zeros((*m.shape, 4), np.uint8)
    brace[largo & m] = (255, 106, 26, 255); brace[fessura] = (255, 214, 110, 255)
    pezzi_crosta['k_'+nome] = (Image.fromarray(brace), PEZZI[nome][1])
def sasso_lava(l):
    yy, xx = np.mgrid[:l+8, :l+8]; c = (l+7)/2
    g = np.arctan2(yy-c, xx-c); r = l/2*(.86+.09*np.sin(3*g+l)+.07*np.sin(5*g+2*l))
    m = np.hypot(xx-c, yy-c) < r
    col = lastre(m, l/2.6, .3)[0]
    out = np.dstack([col, m*255]).astype(np.uint8)
    return Image.fromarray(out), (c, c)
for i, l in enumerate((15, 22, 28)):
    pezzi_crosta[f'scoria{i}'] = sasso_lava(l)
# Il pezzo rovente si deve leggere al volo sul fondale di lava: palla di fuoco chiara, poche placche scure, contorno nero
def pezzo_rovente(l=52):
    n = l+8; yy, xx = np.mgrid[:n, :n]; c = (n-1)/2
    g, d = np.arctan2(yy-c, xx-c), np.hypot(xx-c, yy-c); r = l/2*(.9+.06*np.sin(3*g+1)+.05*np.sin(5*g+2))
    out = np.zeros((n, n, 4), np.uint8); out[d < r] = (34, 8, 16, 255)
    for q, t in ((3, (236, 82, 24)), (6, (255, 146, 36)), (10, (255, 206, 78)), (16, (255, 246, 190))):
        out[d < r-q] = (*t, 255)
    for x, y, q in ((-13, -9, 7), (9, -14, 6), (15, 6, 7), (-3, 15, 7), (-17, 8, 5)):
        placca = (np.abs(xx-c-x)+np.abs(yy-c-y)*1.2 < q) & (d < r-3)
        out[placca] = (92, 40, 38, 255); out[placca & (yy-c-y < -q*.3)] = (142, 74, 56, 255)
    return Image.fromarray(out), (c, c)
pezzi_crosta['rovente'] = pezzo_rovente()
# Il cuore di brace: un cristallo di fuoco a sfaccettature
def cuore_brace():
    l = 40; im = Image.new('RGBA', (l, l)); d = ImageDraw.Draw(im)
    giro = [(15, 37), (5, 28), (3, 14), (11, 4), (24, 2), (35, 9), (37, 23), (29, 35)]
    d.polygon(giro, fill=(220, 54, 22, 255))
    for f, t in (([(3, 14), (11, 4), (15, 13), (11, 23)], (255, 150, 50)), ([(11, 4), (24, 2), (25, 12), (15, 13)], (255, 212, 100)), ([(24, 2), (35, 9), (25, 12)], (255, 172, 60)),
                 ([(35, 9), (37, 23), (28, 24), (25, 12)], (236, 92, 28)), ([(3, 14), (11, 23), (5, 28)], (246, 118, 36)), ([(5, 28), (11, 23), (20, 27), (15, 37)], (206, 58, 28)),
                 ([(20, 27), (28, 24), (37, 23), (29, 35), (15, 37)], (150, 26, 28)), ([(15, 13), (25, 12), (28, 24), (20, 27), (11, 23)], (255, 190, 80)), ([(17, 15), (24, 14), (24, 20), (17, 21)], (255, 250, 214))):
        d.polygon(f, fill=(*t, 255))
    d.line(giro+[giro[0]], fill=(44, 10, 18, 255), width=2)
    return im, (20, 20)
pezzi_crosta['cuore'] = cuore_brace()
PEZZI.update(pezzi_crosta)
foglio, posti, x, y, alto = Image.new('RGBA', (560, 1400)), {}, 0, 0, 0
for nome, (im, (px, py)) in PEZZI.items():
    x0, y0, x1, y1 = im.getbbox()
    if x+x1-x0 > foglio.width:
        x, y, alto = 0, y+alto+2, 0
    foglio.paste(im.crop((x0, y0, x1, y1)), (x, y))
    posti[nome] = [x, y, x1-x0, y1-y0, round(px-x0), round(py-y0), round(px), round(py)]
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
