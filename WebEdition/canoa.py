"""Prepara la canoa, il giochino per ripararla, i piranha e il coccodrillo (scene 13-16).

Scrive play/assets/canoa_pezzi.png, play/assets/canoa_alto.webp e play/canoa_dati.js.
La canoa (di lato e dall'alto), le assi, le falle e gli attrezzi sono disegnati qui; piranha e
coccodrillo sono ritagliati dagli sprite originali, per far scattare mascelle, zampe e coda.
Richiede: pip install pillow numpy opencv-python-headless. Uso: python canoa.py
"""
import json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw

qui = Path(__file__).resolve().parent
assets = qui/'play'/'assets'
rng = np.random.default_rng(14)
BUIO = np.array([38, 18, 30])
LEGNO = np.array([[84, 42, 34], [122, 64, 40], [160, 90, 48], [196, 122, 62], [226, 160, 88]])
ORO = np.array([[134, 74, 30], [206, 134, 44], [246, 190, 84], [255, 226, 138]])
CHIARO = np.array([[126, 82, 48], [176, 122, 68], [214, 160, 92], [240, 196, 128]])   # assi nuove

def scala(tinte, luce):                              # luce 0-1 -> tinta piena, come nella pixel art
    return tinte[np.clip((luce*len(tinte)).astype(int), 0, len(tinte)-1)]
def venature(h, w, passo=7, forza=.12, seme=0):
    g = np.random.default_rng(seme)
    a = np.repeat(g.random((h, w//passo+2)), passo, 1)[:, :w]
    return (a-.5)*2*forza
def immagine(rgb, dentro):
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.where(dentro, 255, 0)]).astype(np.uint8))
def contorno(im, tinta=BUIO):
    a = np.array(im); m = a[..., 3] > 0
    fuori = cv2.dilate(m.astype(np.uint8), np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], np.uint8)).astype(bool) & ~m
    a[fuori] = (*tinta, 255)
    return Image.fromarray(a)

# ---- La canoa di lato (verso destra), in due strati: Jonny ci sta in mezzo
W, H = 240, 84
xx, yy = np.meshgrid(np.arange(W), np.arange(H))
u = (xx-W/2+.5)/115
bordo = 40-25*abs(u)**3.2                            # orlo vicino
fondo_ = 68-21*abs(u)**4.5                            # chiglia
punta = 1-.055*np.clip((yy-bordo)/30, 0, 1)**1.5     # le estremita' rientrano verso il basso
scafo = (abs(u) < punta) & (yy >= bordo) & (yy <= fondo_)
v = np.clip((yy-bordo)/np.maximum(1, fondo_-bordo), 0, 1)
def fianco(rotta):
    luce = .78-.62*v+venature(H, W, 9, .13, 3)+.1*(np.sin(xx*.05+1))
    rgb = scala(LEGNO, luce).astype(float)
    for s in (.36, .68):                              # giunture fra le tavole
        rgb[abs(v-s) < .035] = BUIO*1.25
    zig = abs(((xx-W/2) % 16)-8)/8                    # fregio dipinto
    fascia = (v > .1) & (v < .33) & (abs(u) < .93)
    rgb[fascia & (abs((v-.1)/.23-zig) < .27)] = (232, 214, 170)
    rgb[fascia & (abs((v-.1)/.23-zig) >= .27) & ((v-.1)/.23 > zig)] = (178, 58, 44)
    im = immagine(rgb, scafo)
    d = ImageDraw.Draw(im)
    if rotta:
        for cx, cy, r in ((86, 55, 13), (150, 54, 10)):
            a = np.linspace(0, 2*np.pi, 14)[:-1]
            p = [(cx+r*1.35*np.cos(t)*(1+.35*(i % 2)), cy+r*.72*np.sin(t)*(1+.35*(i % 2))) for i, t in enumerate(a)]
            d.polygon(p, fill=(20, 12, 22, 255), outline=(232, 176, 104, 255))
        for p in ([(112, 46), (118, 52), (115, 57), (122, 64)], [(178, 42), (183, 49), (180, 55)], [(52, 44), (57, 50), (55, 56)]):
            d.line(p, fill=(24, 12, 22, 255), width=2)
    else:
        for cx, cy, w, g in ((86, 55, 40, -4), (150, 54, 32, 5)):
            t = Image.new('RGBA', (w+4, 22)); q = ImageDraw.Draw(t)
            q.rectangle((1, 2, w+2, 19), fill=(38, 18, 30, 255)); q.rectangle((2, 3, w+1, 18), fill=(214, 160, 92, 255)); q.rectangle((2, 3, w+1, 5), fill=(240, 196, 128, 255)); q.rectangle((2, 15, w+1, 18), fill=(176, 122, 68, 255))
            for k in range(6, w, 9): q.line((k, 8+k % 3, k+5, 8+k % 3), fill=(176, 122, 68, 255))
            for k in (5, w-3):
                q.rectangle((k-1, 5, k, 6), fill=(60, 40, 44, 255)); q.rectangle((k-1, 14, k, 15), fill=(60, 40, 44, 255))
            for k in (w//2-5, w//2+3): q.line((k, 1, k+4, 20), fill=(38, 18, 30, 255), width=4); q.line((k, 1, k+4, 20), fill=(246, 222, 160, 255), width=2)
            im.alpha_composite(t.rotate(g, Image.NEAREST, expand=True), (cx-w//2-2, cy-12))
        a = np.array(im); a[~scafo] = 0; im = Image.fromarray(a)
    rgb = np.array(im)
    o = scafo & (yy-bordo < 4.2)                       # orlo d'ottone e prua rinforzata
    p = scafo & (abs(u) > punta-.045)
    rgb[o | p, :3] = scala(ORO, .95-((yy-bordo)/5)*.8+venature(H, W, 11, .1, 5))[o | p]
    for k in range(-5, 6):                             # legature lungo l'orlo
        c = int(W/2+k*21); rgb[o & (abs(xx-c) < 2), :3] = (112, 58, 40)
    return contorno(Image.fromarray(rgb))
lontano = bordo-9.5*(1-np.clip(abs(u), 0, 1)**2.2)
interno = (abs(u) < .985) & (yy >= lontano) & (yy <= bordo+3)
luce = .12+.45*np.clip((bordo-yy)/9, 0, 1)
rgb = scala(LEGNO, luce+venature(H, W, 8, .1, 7)).astype(float)
rgb[(xx-W//2) % 15 < 2] *= .62                          # ordinate
rgb[interno & (yy-lontano < 2.6)] = ORO[2]
for c in (-62, 62):                                    # panche
    rgb[interno & (abs(xx-W/2-c) < 9) & (yy-lontano >= 2.6) & (yy < bordo-1)] = CHIARO[1]
dietro = contorno(immagine(rgb, interno))

# ---- La canoa vista dall'alto, disegnata a quadretti da 2
LA, HA = 330, 104
xa, ya = np.meshgrid(np.arange(LA), np.arange(HA))
ua, va = (xa-LA/2+.5)/160, (ya-HA/2+.5)
mezza = 45*np.clip(1-abs(ua)**2.3, 0, 1)**.72
dentro = (abs(ua) < 1) & (abs(va) <= mezza)
w = va/np.maximum(1, mezza)
luce = .62-.34*w-.24*(1-abs(w))+venature(HA, LA, 12, .13, 11)  # la conca: chiara in basso, scura sul fondo
alto = scala(LEGNO, luce).astype(float)
for s in (-.62, -.3, .0, .3, .62): alto[abs(w-s)*mezza < .7] = BUIO*1.5
ordinata = (xa-LA//2) % 17
alto[ordinata < 3] = scala(LEGNO, .74-.3*w+venature(HA, LA, 5, .05, 2))[ordinata < 3]
alto[ordinata == 3] *= .55
for c in (-84, 84):                                    # panche
    p = abs(xa-LA/2-c) < 9
    alto[p] = scala(CHIARO, .62-.2*w+venature(HA, LA, 6, .14, 4))[p]; alto[abs(abs(xa-LA/2-c)-9) < 1] = BUIO
spesso = mezza-abs(va)
orlo = dentro & (spesso < 5)
alto[dentro & (spesso >= 5) & (spesso < 7)] = BUIO
alto[orlo] = scala(ORO, .75-.35*np.sign(va)*.8-.06*spesso+venature(HA, LA, 13, .1, 9))[orlo]
alto[orlo & ((xa-LA//2) % 22 < 3)] = (112, 58, 40)
alto[dentro & (abs(ua) > .93)] = scala(ORO, .6-.3*w)[dentro & (abs(ua) > .93)]
canoa_alto = contorno(immagine(alto, dentro)).resize((LA*2, HA*2), 0)

# ---- Assi e falle: quattro forme, ognuna combacia in un solo verso
FORME = [
    [(4, 6), (70, 6), (70, 18), (58, 18), (58, 34), (4, 34)],
    [(4, 8), (62, 4), (74, 20), (60, 36), (4, 30), (14, 18)],
    [(4, 4), (40, 4), (40, 12), (72, 12), (72, 36), (4, 36)],
    [(12, 4), (72, 4), (62, 20), (72, 36), (4, 36), (4, 16)]]
LF, HF = 78, 40
def asse(k):
    im = Image.new('L', (LF, HF)); ImageDraw.Draw(im).polygon(FORME[k], fill=255); m = np.array(im) > 0
    y, x = np.mgrid[0:HF, 0:LF]
    t = scala(CHIARO, .74-.012*y+venature(HF, LF, 10, .2, 20+k)).astype(float)
    t[y % 11 == 5] *= .72
    giu = m & ~np.roll(m, -3, 0); t[giu] = CHIARO[0]
    su = m & ~np.roll(m, 1, 0); t[su] = (255, 226, 168)
    for cx, cy in ((9, 12), (9, 28), (50, 16), (50, 28)):
        q = (abs(x-cx) < 2) & (abs(y-cy) < 2) & m; t[q] = (74, 52, 60)
    return contorno(immagine(t, m)).resize((LF*2, HF*2), 0)
def falla(k):
    im = Image.new('L', (LF, HF)); ImageDraw.Draw(im).polygon(FORME[k], fill=255)
    m = cv2.erode((np.array(im) > 0).astype(np.uint8), np.ones((3, 3), np.uint8))
    y, x = np.mgrid[0:HF, 0:LF]
    t = scala(np.array([[14, 44, 66], [22, 74, 92], [38, 112, 122], [96, 176, 170]]), .35+.25*np.sin(x*.24+y*.5)+venature(HF, LF, 6, .2, 40+k)).astype(float)
    d = cv2.distanceTransform(m, cv2.DIST_L2, 3); g = np.repeat(np.repeat(np.random.default_rng(60+k).random((HF//2+1, LF//3+1)), 2, 0), 3, 1)[:HF, :LF]
    rotto = (m > 0) & (d < 1.2+3.6*g)
    t[rotto] = scala(LEGNO, .3+.6*g)[rotto]; t[(m > 0) & (d >= 1.2+3.6*g) & (d < 2.4+3.6*g)] = (16, 14, 30)
    return contorno(immagine(t, m > 0), np.array([28, 12, 20])).resize((LF*2, HF*2), 0)

# ---- Attrezzi: pagaia (dall'alto), corda, vaso di resina, asse da raccogliere
def pagaia():
    im = Image.new('RGBA', (104, 18)); d = ImageDraw.Draw(im)
    d.rectangle((6, 7, 74, 10), fill=(196, 122, 62, 255)); d.line((6, 7, 74, 7), fill=(240, 196, 128, 255)); d.rectangle((0, 4, 6, 13), fill=(160, 90, 48, 255)); d.line((0, 4, 6, 4), fill=(226, 160, 88, 255))
    d.polygon([(70, 7), (78, 2), (98, 1), (102, 5), (102, 12), (98, 16), (78, 15), (70, 10)], fill=(178, 58, 44, 255)); d.polygon([(76, 5), (80, 3), (97, 3), (99, 6), (76, 7)], fill=(222, 104, 70, 255)); d.line((72, 8, 100, 8), fill=(232, 214, 170, 255))
    d.rectangle((26, 6, 32, 11), fill=(232, 214, 170, 255)); d.rectangle((44, 6, 50, 11), fill=(232, 214, 170, 255))
    return contorno(im).resize((208, 36), 0)
def corda():
    im = Image.new('RGBA', (30, 26)); d = ImageDraw.Draw(im)
    for i, (r, c) in enumerate(((12, (176, 122, 68)), (11, (232, 200, 132)), (8, (176, 122, 68)), (7, (246, 222, 160)), (4, (126, 82, 48)))):
        d.ellipse((15-r, 13-r*.8, 15+r, 13+r*.8), outline=(*c, 255), width=2)
    for a in np.linspace(0, 6.28, 14): d.point((15+11*np.cos(a), 13+8.8*np.sin(a)), fill=(126, 82, 48, 255))
    d.line((24, 18, 29, 24), fill=(232, 200, 132, 255), width=2)
    return contorno(im).resize((60, 52), 0)
def resina():
    im = Image.new('RGBA', (26, 30)); d = ImageDraw.Draw(im)
    d.ellipse((2, 9, 23, 28), fill=(160, 74, 48, 255)); d.ellipse((4, 11, 14, 23), fill=(206, 110, 66, 255)); d.rectangle((6, 5, 19, 11), fill=(134, 58, 42, 255)); d.ellipse((5, 2, 20, 9), fill=(206, 110, 66, 255)); d.ellipse((7, 3, 18, 8), fill=(255, 176, 40, 255)); d.line((9, 4, 13, 4), fill=(255, 236, 150, 255))
    d.rectangle((16, 7, 18, 15), fill=(255, 176, 40, 255)); d.rectangle((16, 7, 16, 14), fill=(255, 236, 150, 255)); d.line((4, 19, 22, 19), fill=(232, 214, 170, 255))
    return contorno(im).resize((52, 60), 0)
def assetta():
    im = Image.new('RGBA', (36, 15)); d = ImageDraw.Draw(im)
    d.rectangle((1, 2, 34, 12), fill=(214, 160, 92, 255)); d.rectangle((1, 2, 34, 3), fill=(255, 226, 168, 255)); d.rectangle((1, 10, 34, 12), fill=(126, 82, 48, 255)); d.line((5, 6, 18, 6), fill=(176, 122, 68, 255)); d.line((14, 8, 30, 8), fill=(176, 122, 68, 255))
    for x in (4, 30): d.rectangle((x, 5, x+1, 6), fill=(74, 52, 60, 255))
    return contorno(im).resize((72, 30), 0)

# ---- Piranha e coccodrillo, tagliati a pezzi
def ritaglio(im, punti):
    m = Image.new('L', im.size); ImageDraw.Draw(m).polygon(punti, fill=255)
    a = np.array(im); a[..., 3] = np.minimum(a[..., 3], np.array(m)); return Image.fromarray(a)
def pulisci(im, minimo=30):
    a = np.array(im); a[..., 3] = np.where(a[..., 3] > 110, 255, 0)
    n, et, dati, _ = cv2.connectedComponentsWithStats((a[..., 3] > 0).astype(np.uint8), connectivity=8)
    for k in range(1, n):
        if dati[k, cv2.CC_STAT_AREA] < minimo: a[et == k, 3] = 0
    return Image.fromarray(a)
def dividi(nome, tagli):
    tutto = pulisci(Image.open(assets/nome).convert('RGBA')); a = np.array(tutto); out = {}
    for k, punti in tagli.items():
        p = ritaglio(Image.fromarray(a), punti); out[k] = pulisci(p, 10); a[np.array(p)[..., 3] > 0, 3] = 0
    out['corpo'] = pulisci(Image.fromarray(a), 20)
    return out
pir = dividi('mostro_pirana2.png', dict(
    mandibola=[(12, 54), (17, 52), (33, 50), (37, 55), (35, 62), (29, 71), (18, 71), (12, 65)],
    zampa1=[(0, 50), (12, 50), (15, 66), (18, 80), (18, 96), (8, 101), (0, 99)],
    zampa2=[(33, 64), (44, 60), (50, 52), (60, 50), (59, 58), (51, 68), (55, 80), (46, 88), (33, 88)],
    coda=[(42, 82), (66, 82), (72, 76), (80, 78), (80, 110), (42, 110)]))
d = ImageDraw.Draw(pir['corpo'])
strato = Image.new('RGBA', pir['corpo'].size); ImageDraw.Draw(strato).polygon([(20, 48), (36, 46), (38, 58), (30, 66), (22, 64)], fill=(66, 10, 22, 255)); strato.alpha_composite(pir['corpo']); pir['corpo'] = strato   # gola
croc = dividi('crocodile_2.png', dict(mascella=[(52, 0), (94, 4), (142, 38), (160, 54), (152, 62), (139, 53), (116, 53), (100, 49), (86, 49), (58, 36)]))

PEZZI = {'dietro': (dietro, (120, 40)), 'davanti': (fianco(False), (120, 40)), 'rotta': (fianco(True), (120, 40)),
         'pagaia': (pagaia(), (104, 18)), 'corda': (corda(), (30, 26)), 'resina': (resina(), (26, 30)), 'assetta': (assetta(), (36, 15)),
         **{f'asse{k}': (asse(k), (LF, HF)) for k in range(4)}, **{f'falla{k}': (falla(k), (LF, HF)) for k in range(4)},
         'p_corpo': (pir['corpo'], (40, 45)), 'p_mandibola': (pir['mandibola'], (36, 51)), 'p_zampa1': (pir['zampa1'], (12, 54)), 'p_zampa2': (pir['zampa2'], (54, 54)), 'p_coda': (pir['coda'], (71, 80)),
         'c_corpo': (croc['corpo'], (140, 52)), 'c_mascella': (croc['mascella'], (140, 52))}
foglio, posti, x, y, riga = Image.new('RGBA', (560, 1400)), {}, 0, 0, 0
for nome, (im, (px, py)) in PEZZI.items():
    x0, y0, x1, y1 = im.getbbox()
    if x+x1-x0 > foglio.width: x, y, riga = 0, y+riga+2, 0
    foglio.paste(im.crop((x0, y0, x1, y1)), (x, y))
    posti[nome] = [x, y, x1-x0, y1-y0, px-x0, py-y0, px, py]
    x, riga = x+x1-x0+2, max(riga, y1-y0)
foglio = foglio.crop((0, 0, foglio.width, y+riga))
foglio.save(assets/'canoa_pezzi.png', optimize=True)
canoa_alto.save(assets/'canoa_alto.webp', lossless=True, method=6)
(qui/'play'/'canoa_dati.js').write_text('// Generato da canoa.py. pezzo: [x, y, larghezza, altezza nel foglio, perno nel pezzo, perno nella figura].\nconst CANOA='+json.dumps(posti)+';\n', encoding='utf8')
print(foglio.size, canoa_alto.size, [(n, (assets/n).stat().st_size) for n in ('canoa_pezzi.png', 'canoa_alto.webp')])
