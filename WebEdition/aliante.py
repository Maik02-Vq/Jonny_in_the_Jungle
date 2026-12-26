"""Prepara il giochino del deltaplano (dopo il ponte, scena 17): bilancia le ali, accendi il motore.

Scrive play/assets/aliante_fondo.webp, play/assets/aliante_pezzi.png e play/aliante_dati.js.
Motore ed elica vengono dalla scenetta 13, le foglie dell'ala dal guerriero alato; foglie sciolte,
canne, sacca, ceppo e assito sono disegnati qui.
Richiede: pip install pillow numpy opencv-python-headless. Uso: python aliante.py (dopo scenette.py e guerriero.py)
"""
import json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw

qui = Path(__file__).resolve().parent
assets = qui/'play'/'assets'
BUIO = (38, 18, 30, 255)

def dati(nome):                                       # legge un file "const X={...};" scritto dagli altri script
    testo = (qui/'play'/nome).read_text(encoding='utf8')
    return json.loads(testo[testo.index('={')+1:testo.rindex('}')+1])
def contorno(im, tinta=BUIO):
    a = np.array(im); m = a[..., 3] > 0
    fuori = cv2.dilate(m.astype(np.uint8), np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], np.uint8)).astype(bool) & ~m
    a[fuori] = tinta
    return Image.fromarray(a)
def doppia(im):
    return im.resize((im.width*2, im.height*2), Image.NEAREST)
def scala(tinte, luce):
    tinte = np.array(tinte)
    return tinte[np.clip((luce*len(tinte)).astype(int), 0, len(tinte)-1)]
def tela(w, h):
    im = Image.new('RGBA', (w, h)); return im, ImageDraw.Draw(im)

# ---- Fondo: il cielo del ponte visto da vicino, sotto l'assito
ponte = Image.open(assets/'ponte.webp').convert('RGB').resize((800, 600), Image.NEAREST)
cielo = np.array(ponte.crop((190, 158, 590, 380))).astype(float)
W, H = 400, 84
yy, xx = np.mgrid[0:H, 0:W]
u = (xx-W/2+.5)/(.62+.62*yy/H)
n = np.floor(u/24).astype(int)
caso = np.random.default_rng(17).random(200)
luce = .74-.34*yy/H+.26*(caso[n+100]-.5)+.13*(caso[np.floor(u*.8).astype(int) % 200]-.5)
assito = scala([(74, 34, 20), (104, 50, 22), (134, 68, 24), (160, 86, 30), (188, 108, 40)], luce).astype(float)
filo = (u % 24)
assito[filo < 1.3] = (44, 20, 20)
assito[(filo >= 1.3) & (filo < 2.4)] = (206, 128, 52)
assito[:2] = (222, 150, 66); assito[2] = (44, 20, 20)
chiodi = (abs(filo-12) < 1) & ((abs(yy-9) < 1) | (abs(yy-66) < 1))
assito[chiodi] = (40, 22, 30)
fondo = np.vstack([cielo*.86+np.array([6, 16, 18]), assito])[:300]
Image.fromarray(np.clip(fondo, 0, 255).astype(np.uint8)).resize((800, 600), Image.NEAREST).save(assets/'aliante_fondo.webp', lossless=True)

pezzi = {}
# ---- Motore di fronte: la meta' sinistra di quello della scenetta, raddrizzata e specchiata
s13 = np.array(Image.open(assets/'scenetta_13_sfondo.webp').convert('RGB'))
cx, cy, rx, ry = 488, 231, 95, 80
R = 33
g = np.zeros((2*R+1, 2*R+1, 4), np.uint8)
for y in range(-R, R+1):
    for x in range(-R, 1):
        if x*x+y*y > (R+.4)**2: continue
        c = s13[int(cy+y/R*ry), int(cx+x/R*rx)].astype(int)
        if c[2] > 150 and c[2] > c[0]+40: c = np.array([20, 26, 48])     # cielo visto attraverso: qui e' ombra
        g[y+R, x+R] = g[y+R, R-x] = (*c, 255)
motore = Image.fromarray(g); d = ImageDraw.Draw(motore)
d.ellipse((0, 0, 2*R, 2*R), outline=(226, 220, 204, 255), width=2); d.arc((1, 1, 2*R-1, 2*R-1), 20, 170, fill=(120, 112, 116, 255), width=2)
for r, t in ((9, BUIO), (8, (110, 108, 120, 255)), (6, (170, 168, 172, 255)), (3, (232, 230, 214, 255))):
    d.ellipse((R-r-(r < 7), R-r-(r < 7), R+r-(r < 7), R+r-(r < 7)), fill=t)
pezzi['motore'] = (doppia(contorno(motore.crop((-1, -1, 2*R+2, 2*R+2)))), 2*R//2*2+3, 2*R//2*2+3)

# ---- Elica: stesa in orizzontale, perno al centro
x, y, w, h, px, py = dati('scenette_dati.js')['13']['elica'][:6]
el = Image.open(assets/'scenetta_13.webp').convert('RGBA').crop((x, y, x+w, y+h))
q = Image.new('RGBA', (360, 360)); q.paste(el, (180-px, 180-py))
q = q.rotate(-41, Image.BICUBIC).resize((180, 180), Image.BOX)
a = np.array(q); a[..., 3] = np.where(a[..., 3] > 120, 255, 0); a[:, 90:] = a[::-1, ::-1][:, 90:]   # le due pale uguali
riga = np.where(a[..., 3].any(1))[0]; col = np.where(a[..., 3].any(0))[0]
q = Image.fromarray(a[riga[0]-1:riga[-1]+2, col[0]-1:col[-1]+2])
pezzi['elica'] = (doppia(contorno(q)), (90-col[0]+1)*2, (90-riga[0]+1)*2)

# ---- Ala destra (la sinistra e' la stessa, specchiata): foglie del guerriero su due canne
G = dati('guerriero_dati.js'); foglio = Image.open(assets/'guerriero_pezzi.png').convert('RGBA')
x, y, w, h = G['ala_d'][:4]; foglia = foglio.crop((x, y, x+w, y+h))
ala = Image.new('RGBA', (330, 170)); d = ImageDraw.Draw(ala)
def canna(d, x0, y0, x1, y1, l, tinte=((38, 18, 30), (150, 62, 30), (206, 104, 52), (240, 170, 96))):
    for k, (s, t) in enumerate(((l+4, tinte[0]), (l, tinte[1]), (l-4, tinte[2]))):
        m = max(abs(x1-x0), abs(y1-y0))//2
        for i in range(m+1):
            X, Y = round((x0+(x1-x0)*i/m)/2)*2, round((y0+(y1-y0)*i/m)/2)*2
            d.rectangle((X-s//2, Y-s//2-(k == 2), X+s//2-1, Y+s//2-1-(k == 2)*2), fill=(*t, 255))
    for i in range(1, 6):                              # nodi della canna
        X, Y = round((x0+(x1-x0)*i/6)/2)*2, round((y0+(y1-y0)*i/6)/2)*2
        d.rectangle((X-1, Y-l//2, X+2, Y+l//2-1), fill=(*tinte[3], 255))
for gradi, X, Y, scuro in ((-6, 168, 14, .72), (-8, 82, 10, .82), (4, 150, 22, 1), (0, 72, 20, .94), (-2, 0, 18, 1)):
    f = foglia.rotate(gradi, Image.NEAREST, expand=True)
    a = np.array(f).astype(float); a[..., :3] *= scuro; ala.alpha_composite(Image.fromarray(a.astype(np.uint8)), (X, Y))
canna(d, 8, 118, 206, 62, 6); canna(d, 4, 56, 296, 66, 8)
for X in (105, 180, 255):                              # legature dove si appendono i pezzi
    Y = 56+10*(X-4)/292; d.rectangle((X-5, Y-8, X+4, Y+7), fill=(38, 18, 30, 255)); d.rectangle((X-3, Y-6, X+2, Y+5), fill=(232, 207, 138, 255)); d.rectangle((X-3, Y-1, X+2, Y), fill=(168, 126, 70, 255))
pezzi['ala'] = (ala, 0, 56)

# ---- Pezzi da appendere: perno = dove si legano
def foglia_sciolta(w, h, tinte, seme):
    yy, xx = np.mgrid[0:h, 0:w]; v = yy/(h-1); c = w/2-.5+w*.08*np.sin(v*3.1)
    mezzo = (w/2-1)*np.sin(np.pi*np.clip(v*.94+.05, 0, 1)**.72)
    tagli = (caso[(yy//4+seme) % 200] > .72) & (yy % 4 < 1) & (abs(xx-c) > mezzo*.45)
    dentro = (abs(xx-c) <= mezzo) & ~tagli
    luce = .72-.45*(xx-c)/w-.2*v+.22*(((yy+abs(xx-c)*.9).astype(int) % 5) < 1)
    a = np.zeros((h, w, 4), np.uint8); a[..., :3] = scala(tinte, luce); a[..., 3] = dentro*255
    nervo = (abs(xx-c) < .8) & (v < .97); a[nervo, :3] = tinte[-1]; a[nervo, 3] = 255
    im = Image.new('RGBA', (w+2, h+2)); im.paste(Image.fromarray(a), (1, 1)); return doppia(contorno(im))
VERDI = [(16, 62, 40), (30, 98, 44), (62, 138, 50), (108, 178, 62), (176, 218, 100)]
LIME = [(48, 92, 26), (84, 136, 30), (128, 182, 38), (176, 220, 62), (226, 248, 130)]
f = foglia_sciolta(34, 50, VERDI, 3); pezzi['foglia_g'] = (f, f.width//2, 4)
f = foglia_sciolta(17, 27, LIME, 9); pezzi['foglia_p'] = (f, f.width//2, 4)
im, d = tela(26, 42)
for k, X in enumerate((5, 12, 19)):
    y0, y1 = (3, 1, 4)[k], (38, 40, 36)[k]
    d.rectangle((X-2, y0, X+2, y1), fill=(176, 128, 56, 255)); d.line((X-2, y0, X-2, y1), fill=(232, 196, 108, 255)); d.line((X+2, y0, X+2, y1), fill=(118, 76, 38, 255))
    for Y in range(y0+5, y1, 9): d.line((X-2, Y+k, X+2, Y+k), fill=(92, 58, 34, 255))
for Y in (9, 28): d.rectangle((2, Y, 22, Y+3), fill=(38, 18, 30, 255)); d.rectangle((3, Y, 21, Y+2), fill=(240, 214, 150, 255)); d.line((3, Y+2, 21, Y+2), fill=(176, 130, 76, 255))
f = doppia(contorno(im)); pezzi['canne'] = (f, f.width//2, 4)
im, d = tela(32, 38)
d.ellipse((2, 10, 29, 36), fill=(150, 100, 58, 255)); d.ellipse((4, 11, 22, 32), fill=(186, 134, 80, 255)); d.ellipse((6, 13, 14, 22), fill=(216, 170, 112, 255))
d.polygon([(10, 11), (21, 11), (24, 3), (7, 3)], fill=(168, 116, 68, 255)); d.rectangle((9, 9, 22, 12), fill=(38, 18, 30, 255)); d.rectangle((10, 10, 21, 11), fill=(214, 60, 44, 255))
d.rectangle((17, 21, 24, 28), fill=(112, 70, 48, 255)); d.point([(18, 22), (23, 22), (18, 27), (23, 27)], fill=(240, 214, 150, 255))
f = doppia(contorno(im)); pezzi['sacca'] = (f, f.width//2, 6)
C = dati('canoa_dati.js')['corda']; f = Image.open(assets/'canoa_pezzi.png').convert('RGBA').crop((C[0], C[1], C[0]+C[2], C[1]+C[3]))
pezzi['corda'] = (f, f.width//2, 4)

# ---- Ceppo e sassi su cui l'ala dondola
im, d = tela(100, 84)
rng = np.random.default_rng(5)
for X, Y, a, b in ((22, 70, 20, 13), (78, 71, 21, 12), (50, 74, 22, 10), (8, 77, 9, 6), (93, 78, 8, 5)):
    d.ellipse((X-a-1, Y-b-1, X+a+1, Y+b+1), fill=BUIO); d.ellipse((X-a, Y-b, X+a, Y+b), fill=(98, 104, 92, 255)); d.ellipse((X-a+2, Y-b, X+a-5, Y+b-6), fill=(138, 144, 122, 255)); d.ellipse((X-a+5, Y-b+1, X, Y-3), fill=(176, 180, 148, 255))
d.rectangle((33, 12, 67, 74), fill=BUIO); d.rectangle((34, 13, 66, 73), fill=(112, 62, 34, 255)); d.rectangle((36, 13, 50, 73), fill=(146, 86, 44, 255)); d.rectangle((38, 13, 42, 73), fill=(182, 114, 60, 255))
for k in range(16):
    X, Y = int(rng.integers(35, 65)), int(rng.integers(20, 62)); d.line((X, Y, X, Y+int(rng.integers(4, 12))), fill=(74, 36, 28, 255))
d.ellipse((31, 5, 69, 19), fill=BUIO); d.ellipse((32, 6, 68, 18), fill=(214, 156, 92, 255)); d.ellipse((38, 8, 62, 16), outline=(160, 98, 52, 255)); d.ellipse((45, 10, 55, 14), outline=(160, 98, 52, 255))
for X, l in ((30, 9), (36, 15), (60, 11), (66, 20)):   # muschio che cola
    d.rectangle((X, 14, X+4, 14+l), fill=(62, 118, 40, 255)); d.rectangle((X, 14, X+1, 10+l), fill=(124, 176, 60, 255))
f = doppia(im); pezzi['ceppo'] = (f, 100, 12)

# ---- Foglio unico
larga, x, y, alta, posti = 700, 0, 0, 0, {}
for nome, (im, px, py) in sorted(pezzi.items(), key=lambda p: -p[1][0].height):
    if x+im.width > larga: x, y, alta = 0, y+alta+2, 0
    posti[nome] = [x, y, im.width, im.height, int(px), int(py)]; x += im.width+2; alta = max(alta, im.height)
foglio = Image.new('RGBA', (larga, y+alta))
for nome, (x, y, *_) in posti.items(): foglio.paste(pezzi[nome][0], (x, y))
foglio.save(assets/'aliante_pezzi.png')
(qui/'play'/'aliante_dati.js').write_text('// Generato da aliante.py. pezzo: [x, y, larghezza, altezza, perno].\nconst ALIANTE='+json.dumps(posti)+';\n', encoding='utf8')
print(foglio.size, posti)
