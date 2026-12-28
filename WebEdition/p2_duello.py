"""Parte 2, il duello con la Capitana e il finale: dai disegni Figma ai pezzi del gioco. Uso: p2_duello.py [cartella dei disegni]

Scrive in play/assets p2_capitana (un foglio, le pose una accanto all'altra), p2_mantello (solo il cappotto, per farlo muovere),
p2_sciabola, p2_nave_ponte, p2_nave_cielo, p2_bandiere, p2_pezzo_a/b/c, p2_cannone, p2_cannone_rotto, p2_uncino, p2_spiaggia,
p2_maschera, p2_capitano (la sagoma dell'arrivo) e play/parte2_duello_dati.js (POSE_V: riquadro, perno, occhio).
"""
import json, sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd

D = Path(sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/parte-2/duello-capitana/figma')
play = Path(__file__).parent/'play'

def salva(im, nome, **k):
    im.save(play/'assets'/f'p2_{nome}.webp', method=6, **(k or {'lossless': True})); print(nome, im.size)

def pezzi(nome, minimo=6000, gonfia=4):
    a = np.array(Image.open(D/f'{nome}.png').convert('RGBA')); m = a[..., 3] > 60
    L, _ = nd.label(nd.binary_dilation(m, iterations=gonfia)); r = []
    for i, s in enumerate(nd.find_objects(L), 1):
        c = (L[s] == i) & m[s]
        if c.sum() < minimo: continue
        b = a[s].copy(); b[..., 3] = np.where(c, b[..., 3], 0); r.append((s[1].start, s[0].start, Image.fromarray(b)))
    return r

def pixel(im, k, tinte=64):
    s = im.resize((max(1, round(im.width*k)), max(1, round(im.height*k))), Image.BOX); a = s.getchannel('A').point(lambda v: 255 if v > 105 else 0)
    q = s.convert('RGB').quantize(tinte, dither=0).convert('RGBA'); q.putalpha(a); return q

def rifila(im):
    r = im.getbbox(); return im.crop(r), r

def togli(im, m):
    a = np.array(im); a[m] = 0; return Image.fromarray(a)

# --- La Capitana: tutte le pose guardano a sinistra; perno = le anche, piedi in basso
sci = [p[2] for p in sorted(pezzi('pose-sciabola'), key=lambda p: p[0]+p[2].width/2)]
occ = [p[2] for p in sorted(pezzi('pose-occhio'), key=lambda p: p[0]+p[2].width/2)]
V = [pixel(i, .282) for i in sci]+[pixel(i, .235) for i in occ]
yy, xx = np.mgrid[:V[0].height, :V[0].width]
lama = (yy < 62) & (xx < 5+yy*.235+4) & ~((yy > 14) & (xx > 17) & (yy < 40)) & (np.array(V[0])[..., 3] > 0)
lama &= ~((yy > 52) & (xx > 19))
L, _ = nd.label(lama); lama = L == np.argmax(np.bincount(L[lama]))
spada = rifila(togli(V[0], ~lama))[0]
def piantata(): # la sciabola nel legno: china in avanti, le mani sull'elsa, la lama giu'
    corpo = togli(V[0], lama); a = np.array(corpo); L, _ = nd.label(a[..., 3] > 0, np.ones((3, 3))); a[(L > 0) & (L != np.argmax(np.bincount(L[L > 0])))] = 0; corpo = Image.fromarray(a)
    t = Image.new('RGBA', (150, 170)); t.paste(corpo, (50, 170-corpo.height), corpo); t = t.rotate(11, resample=0, center=(92, 168))
    g = spada.resize((spada.width, round(spada.height*1.2)), 0).transpose(Image.FLIP_TOP_BOTTOM).rotate(-21, expand=True, resample=0)
    r = Image.new('RGBA', t.size); r.alpha_composite(g, (24, 170-g.height)); r.alpha_composite(t); return r
def senza_piuma():
    a = np.array(V[7]); y, x = np.mgrid[:a.shape[0], :a.shape[1]]; oro = (x > 58) & (y < 36); return togli(V[7], oro)
P = {'guardia': (V[0], 42, (33, 38)), 'affondo': (V[1], 104, (86, 22)), 'parata': (V[2], 30, (19, 40)), 'disarmata': (V[3], 38, (50, 25)), 'punta': (V[4], 46, (40, 25)),
     'uncino': (V[5], 66, (63, 25)), 'rotto': (V[6], 48, (27, 34)), 'piuma': (V[7], 43, (40, 32)), 'piantata': (piantata(), 92, (72, 72)), 'terra': (senza_piuma(), 43, (40, 32))}
# La camminata (sei fotogrammi, sciabola bassa) e il braccio davanti all'occhio: gia' alla misura delle altre pose, larghezza del berretto compresa
cam = Image.open(D.parent/'camminata'/'capitana-cammina.png').convert('RGBA')
P |= {f'passo{i}': (cam.crop((i*120, 0, i*120+112, 140)), 58, (47, 27)) for i in range(6)}
P |= {f'copre{i}': (Image.open(D.parent/'copre-occhio'/f'copre-{i}.png').convert('RGBA'), p, o) for i, p, o in ((1, 40, (22, 21)), (2, 41, (20, 24)), (3, 49, (13, 20)))}
def mantello(im): # il rosso del cappotto nella meta' bassa, coi bordi d'oro che tocca
    a = np.array(im).astype(int); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]; y = np.arange(a.shape[0])[:, None]
    rosso = (al > 0) & (r > 70) & (r > 2.2*g) & (r > 2*b) & (y > a.shape[0]*.52); oro = (al > 0) & (r > 120) & (g > 60) & (b < 90) & (y > a.shape[0]*.52)
    m = rosso | oro & nd.binary_dilation(rosso, iterations=2); L, n = nd.label(m, np.ones((3, 3))); grandi = [k for k in range(1, n+1) if (L == k).sum() > 90]
    return togli(im, ~np.isin(L, grandi))
w = sum(p[0].width+4 for p in P.values()); h = max(p[0].height for p in P.values())
foglio, manto, dati, x = Image.new('RGBA', (w, h)), Image.new('RGBA', (w, h)), {}, 0
for n, (im, perno, occhio) in P.items():
    foglio.paste(im, (x, 0)); manto.paste(mantello(im) if not n.startswith('passo') else Image.new('RGBA', im.size), (x, 0)); dati[n] = [x, im.width, im.height, perno, *occhio]; x += im.width+4
salva(foglio, 'capitana'); salva(manto, 'mantello'); salva(spada, 'sciabola')

# --- La nave
ponte = Image.open(D/'ponte.png').convert('RGB'); K = 998/1536
q = np.array(ponte); band = np.zeros(q.shape[:2], np.uint8) # le due bandiere si staccano dal cielo, per muoverle
for x0, y0, x1, y1 in ((398, 20, 512, 415), (1328, 165, 1476, 446)):
    z = q[y0:y1, x0:x1].astype(int); m = ((z[..., 0] > 1.75*z[..., 2]) & (z[..., 0] > 1.9*z[..., 1]) & (z[..., 0] < 175) & (z[..., 2] < 80) | (z.sum(2) < 95)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); n, et, st, _ = cv2.connectedComponentsWithStats(m)
    m = (et == 1+np.argmax(st[1:, 4])).astype(np.uint8); m = nd.binary_fill_holes(m).astype(np.uint8); band[y0:y1, x0:x1] = m
fondo = q.copy()
for x0, y0, x1, y1 in ((390, 185, 516, 418), (1328, 170, 1480, 446)): # sotto la bandiera: il cielo di fianco
    lato = q[y0:y1, x1+4:x1+4+(x1-x0)] if x0 < 1000 else q[y0:y1, x0-(x1-x0)-4:x0-4]
    m = cv2.dilate(band[y0:y1, x0:x1], np.ones((7, 7), np.uint8)); f = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 2)[..., None]; fondo[y0:y1, x0:x1] = np.where(m[..., None] > 0, lato[:, ::-1], fondo[y0:y1, x0:x1])
rid = lambda a: Image.fromarray(a).resize((998, 666), Image.LANCZOS)
salva(rid(fondo), 'nave_ponte', quality=90)
b = np.dstack([q, cv2.erode(band, np.ones((3, 3), np.uint8))*255]); salva(Image.fromarray(b).resize((998, 666), Image.BOX).crop((0, 0, 998, 300)), 'bandiere')
cielo = Image.fromarray(fondo).crop((540, 165, 1157, 628)).resize((860, 645), Image.LANCZOS); salva(cielo, 'nave_cielo', quality=88)
pz = [p[2] for p in sorted(pezzi('pezzi', 2500, 3), key=lambda p: (p[1] > 450, p[0]))]
for n, i, k in (('pezzo_a', 0, .5), ('pezzo_b', 1, .56), ('pezzo_c', 2, .5), ('cannone', 3, .36), ('cannone_rotto', 4, .36), ('uncino', 5, .3)): salva(pixel(pz[i], k), n)

# --- Il finale
salva(Image.open(D/'spiaggia.png').convert('RGB').resize((900, 600), Image.LANCZOS), 'spiaggia', quality=90)
m = np.array(Image.open('/mnt/project-files/parte-2/seconda-pistola-mantello/sorgenti/cos_0.png').convert('RGBA')); via = np.zeros(m.shape[:2], np.uint8) # del costume resta la testa vuota, con le penne spezzate
for q in ([(196, 262), (206, 170), (216, 138), (262, 122), (330, 132), (345, 175), (335, 262)], [(0, 246), (412, 246), (412, 753), (0, 753)], [(0, 92), (30, 110), (44, 150), (0, 160)], [(60, 0), (110, 0), (92, 24), (70, 34)], [(56, 196), (96, 190), (104, 240), (40, 240)]): cv2.fillPoly(via, [np.array(q)], 1)
m[via > 0] = 0; L, _ = nd.label(m[..., 3] > 0); m[(L > 0) & (L != np.argmax(np.bincount(L[L > 0])))] = 0; m = Image.fromarray(m); m = m.crop(m.getbbox()); salva(pixel(m, 74/m.width), 'maschera')

# --- La sagoma dell'arrivo, ora col berretto: controluce, bordo acceso
c = Image.open('/mnt/project-files/parte-2/figma/18-capitano-proposte.png').convert('RGBA'); a = np.array(c); L, _ = nd.label(nd.binary_dilation(a[..., 3] > 120, iterations=3))
s = nd.find_objects(L); i = min((i for i in range(len(s)) if (L[s[i]] == i+1).sum() > 40000), key=lambda i: s[i][1].start)
f = a[s[i]].astype(np.float32); al = ((L[s[i]] == i+1) & (f[..., 3] > 200)).astype(np.float32); h = 150; w = round(al.shape[1]*h/al.shape[0])
g = [np.asarray(Image.fromarray(v).resize((w, h), Image.BOX)) for v in (f[..., 0]*al, f[..., 1]*al, f[..., 2]*al, al)]
m = g[3] > .5; rgb = np.stack([v/np.maximum(g[3], .01) for v in g[:3]], -1); buio = np.array((20, 10, 30))+rgb*np.array((.2, .12, .18))
orlo = m & ~np.roll(m, -1, 1) | m & ~np.roll(m, 1, 0); buio[orlo] = (255, 136, 70)
salva(Image.fromarray(np.dstack([np.clip(buio, 0, 255), m*255]).astype(np.uint8)), 'capitano')
(play/'parte2_duello_dati.js').write_text('// Creato da p2_duello.py: per ogni posa della Capitana x, larghezza, altezza, perno e occhio nel foglio.\nconst POSE_V = '+json.dumps(dati)+';\n')
