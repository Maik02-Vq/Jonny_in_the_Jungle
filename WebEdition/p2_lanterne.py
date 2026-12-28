"""Parte 2, scenetta 16 (le lanterne, prima dell'attacco): dai quattro disegni approvati agli sfondi e ai pezzi che si muovono.

Tutto e' sulla griglia delle altre scenette (400x300, quadretti da 2 punti): le coordinate qui sotto sono quelle.
Scrive p2_lanterne1..4.webp (sfondi), p2_lanterne_pezzi.webp e play/parte2_lanterne_dati.js. Uso: p2_lanterne.py <assets> [cartella di controllo]
"""
import json, sys
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = '/mnt/project-files/parte-2/scenetta-attacco/'
OUT = sys.argv[1]
W, H = 400, 300
apri = lambda f: np.array(Image.open(D+f).convert('RGB').resize((W, H), Image.LANCZOS))
def pol(*forme):
    m = np.zeros((H, W), np.uint8)
    for p in forme:
        cv2.fillPoly(m, [np.array(p, np.int32)], 1)
    return m > 0
luce = lambda a: a @ np.array([.3, .59, .11])
gonfia = lambda m, n: cv2.dilate(m.astype(np.uint8), np.ones((n, n), np.uint8)) > 0
chiudi = lambda m, n: cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((n, n), np.uint8)) > 0
def pulisci(m, minimo):
    n, et, dati, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
    return np.isin(et, [k for k in range(1, n) if dati[k, cv2.CC_STAT_AREA] >= minimo])
def riempi(a, buco, raggio=3):
    return cv2.inpaint(a, buco.astype(np.uint8), raggio, cv2.INPAINT_TELEA)
def taglia(a, zona, giri=4): # la figura dentro alla zona, col suo contorno
    m = np.full((H, W), cv2.GC_BGD, np.uint8); m[gonfia(zona, 3)] = cv2.GC_PR_BGD; m[zona] = cv2.GC_PR_FGD
    m[cv2.erode(zona.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0] = cv2.GC_FGD
    cv2.setRNGSeed(1); cv2.grabCut(cv2.cvtColor(a, cv2.COLOR_RGB2BGR), m, None, np.zeros((1, 65)), np.zeros((1, 65)), giri, cv2.GC_INIT_WITH_MASK)
    return pulisci((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD), 12)
PEZZI, SFONDI = {}, {}
def pezzo(nome, a, m, perno):
    ys, xs = np.nonzero(m); x0, x1, y0, y1 = xs.min(), xs.max()+1, ys.min(), ys.max()+1
    PEZZI[nome] = (np.dstack([a, np.where(m, 255, 0).astype(np.uint8)])[y0:y1, x0:x1], perno[0]-x0, perno[1]-y0, *perno)

# --- 1. Jonny e la bambina di spalle, la festa, le lanterne
a = apri('1.png'); buco = np.zeros((H, W), bool)
LANTERNE = [(148, 17, 16, 22), (308, 24, 16, 22), (225, 34, 11, 15), (198, 54, 14, 19), (261, 58, 12, 15), (169, 37, 7, 9), (164, 88, 10, 14), (216, 83, 9, 11), (250, 88, 9, 11), (239, 68, 7, 9), (195, 111, 9, 12), (280, 103, 8, 10),
            (226, 126, 9, 12), (287, 52, 5, 7), (271, 33, 5, 7), (176, 65, 5, 6), (189, 78, 5, 6), (133, 36, 4, 5), (195, 19, 5, 6), (250, 20, 5, 6), (345, 27, 4, 5), (330, 7, 4, 6), (229, 10, 4, 5), (199, 92, 5, 6), (218, 106, 5, 6), (260, 12, 3, 4),
            (112, 5, 3, 4), (183, 97, 4, 5), (233, 97, 4, 5), (227, 57, 3, 4), (324, 95, 3, 4), (251, 39, 3, 4), (282, 79, 3, 4), (129, 80, 3, 5)]
for i, (x, y, l, h) in enumerate(LANTERNE):
    z = np.zeros((H, W), bool); z[max(0, y-h//2-1):y+h//2+2, x-l//2-1:x+l//2+2] = True; buco |= z
    if i in (0, 2, 5):
        r, g, b = (a[..., k].astype(int) for k in range(3))
        pezzo('lanterna'+str((0, 2, 5).index(i)), a, pulisci(z & (r > 170) & (r > b+45), 8), (x, y))
TESTA = [(111, 126), (112, 114), (121, 108), (126, 98), (147, 93), (154, 104), (169, 107), (170, 114), (161, 122), (162, 131), (156, 139), (130, 141), (121, 135)]
JONNY = [(122, 134), (130, 138), (156, 137), (164, 146), (170, 160), (171, 168), (178, 164), (186, 170), (186, 204), (176, 204), (182, 211), (162, 212), (150, 210), (120, 209), (112, 204), (104, 208), (88, 206), (97, 198), (100, 184), (99, 178), (108, 152), (116, 144)]
BIMBA_T = [(178, 134), (185, 136), (189, 143), (197, 135), (207, 136), (219, 136), (223, 147), (224, 158), (219, 167), (208, 171), (190, 170), (184, 164), (183, 156), (177, 150)]
BIMBA = [(188, 160), (221, 160), (224, 172), (225, 186), (233, 188), (234, 204), (222, 209), (190, 209), (181, 206), (186, 196), (188, 184), (186, 172)]
BRACCIO = [(230, 139), (234, 139), (235, 146), (239, 149), (236, 157), (232, 163), (231, 174), (222, 178), (218, 170), (222, 162), (227, 152)]
figure = {n: taglia(a, pol(p)) for n, p in dict(testa=TESTA, jonny=JONNY, bimba_t=BIMBA_T, bimba=BIMBA, braccio=BRACCIO).items()}
figure['jonny'] |= pol([(130, 132), (156, 132), (156, 139), (130, 139)]) & figure['testa'] # la nuca resta sotto alla testa che si inclina
figure['bimba'] |= figure['bimba_t'] & pol([(192, 160), (216, 160), (216, 170), (192, 170)])
for n, perno in dict(jonny=(140, 208), testa=(142, 138), bimba=(207, 208), bimba_t=(205, 168), braccio=(223, 173)).items():
    pezzo(n, a, figure[n], perno)
for m in figure.values():
    buco |= m
# chi fa festa: sagome scure sul cielo, ognuna salta per conto suo
scuro = luce(a) < 74
for n, (x0, y0, x1, y1) in dict(a0=(55, 107, 63, 120), a1=(63, 102, 75, 120), a2=(75, 106, 81, 120), b0=(273, 155, 280, 168), b1=(280, 153, 288, 168), b2=(288, 152, 295, 168), b3=(295, 153, 303, 168), b4=(303, 155, 312, 168), c0=(33, 124, 45, 143), c1=(16, 125, 26, 143)).items():
    z = np.zeros((H, W), bool); z[y0:y1, x0:x1] = True; m = pulisci(z & scuro, 9)
    pezzo('gente_'+n, a, m, ((x0+x1)//2, y1)); buco |= m & ~pol([(0, y1-3), (400, y1-3), (400, y1), (0, y1)])
yy, xx = np.indices((H, W)); r, g, b = (a[..., k].astype(int) for k in range(3))
pale = pulisci((np.hypot(xx-380, yy-97) < 16) & (r < 185) & (b < g+14) & ~pol([(375, 102), (385, 102), (387, 116), (373, 116)]), 10)
pezzo('pale', a, pale, (380, 97)); buco |= pale
SFONDI[1] = riempi(a, gonfia(buco, 3))
# dietro alle figure che si muovono non resta una macchia sfocata: nuvole vere, prese a destra della bambina e ripetute a specchio
dietro = np.zeros((H, W), bool)
for m in figure.values():
    dietro |= m
n = a[134:160, 241:283]; n = np.concatenate([n, n[::-1]], 0); n = np.concatenate([n, n[:, ::-1]], 1); n = np.tile(n, (2, 3, 1))[:203-126, :240-88]; f = np.zeros((H, W), np.float32)
f[126:203, 88:240] = gonfia(dietro, 5)[126:203, 88:240]; f = (cv2.GaussianBlur(f, (0, 0), 1.6)*np.clip((yy-126)/14, 0, 1))[126:203, 88:240, None]
SFONDI[1][126:203, 88:240] = SFONDI[1][126:203, 88:240]*(1-f)+n*f
davanti = pol([(0, 203), (400, 203), (400, 299), (0, 299)]) | taglia(a, pol([(236, 200), (240, 188), (252, 181), (264, 184), (274, 196), (276, 203), (236, 203)])) # tavolato, cespuglio e corda stanno davanti alle lanterne che salgono
corda = pol([(232, 175), (250, 174), (270, 171), (296, 167), (319, 161), (319, 164), (296, 170), (270, 174), (250, 177), (232, 178)])
pezzo('davanti', SFONDI[1], (davanti & (yy < 212)) | corda & ~gonfia(figure['bimba'], 3), (0, 0))

# --- 2. l'albatros da lontano: via la scia dipinta, che nel gioco si muove
a = apri('2.png'); riga = np.median(a[:, 262:330], 1, keepdims=True); r, g, b = (a[..., k].astype(int) for k in range(3))
UCCELLO = [(199, 87), (207, 86), (208, 76), (213, 66), (222, 66), (223, 60), (236, 58), (236, 69), (243, 71), (244, 80), (257, 82), (257, 88), (246, 93), (241, 97), (255, 118), (251, 121), (226, 97), (222, 93), (208, 99), (192, 104), (190, 101)]
diverso = np.abs(a.astype(int)-riga).max(2) > 26
uccello = pulisci(chiudi(diverso & pol(UCCELLO), 3), 30)
ala = uccello & pol([(227, 93), (238, 91), (256, 118), (252, 122), (238, 108)]); coda = uccello & pol([(188, 102), (203, 90), (214, 91), (208, 100), (192, 106)])
pezzo('uccello', a, uccello & ~(ala & (yy > 95)) & ~(coda & (xx < 208)), (228, 88)); pezzo('ala', a, ala, (233, 93)); pezzo('coda', a, coda, (212, 91))
scia = (yy < 126) & (xx < 262) & (gonfia(uccello, 7) | gonfia((r > riga[..., 0]+9) & (r+g > 60), 5))
caso = np.random.default_rng(6); cielo = np.clip(riga+caso.normal(0, 1.6, (H, W, 1)), 0, 255).astype(np.uint8)
SFONDI[2] = np.where(scia[..., None], cielo, a)
pezzo('nuvole', a, yy > 212, (200, 299)); PEZZI['nuvole'][0][..., 3] = np.clip((np.arange(213, H)-212)/24, 0, 1)[:, None]*255 # le nuvole piu' vicine scorrono piu' in fretta

# --- 3. il dirigibile nascosto fra le nuvole
a = apri('3.png'); buco = np.zeros((H, W), bool); r, g, b = (a[..., k].astype(int) for k in range(3))
telo = pulisci(chiudi((r > 33) & (r > 1.6*g) & (r > 1.5*b) & pol([(17, 102), (40, 108), (62, 112), (84, 136), (112, 138), (120, 129), (130, 132), (142, 160), (154, 205), (146, 220), (140, 242), (128, 232), (118, 206), (104, 232), (92, 212), (80, 210), (78, 186), (64, 182), (48, 172), (38, 172), (28, 160)]), 3), 14)
telo &= ~((yy > 172+(xx-20)*.17) & (yy < 197+(xx-20)*.13) & (r < 56) & ~gonfia(r > 70, 5)) # sotto passa la striscia rossa dello scafo
telo = pulisci(telo, 20)
pezzo('telo', a, telo, (85, 104)); buco |= telo
gancio = taglia(a, pol([(175, 57), (180, 57), (180, 88), (182, 98), (181, 114), (179, 129), (171, 135), (160, 130), (158, 119), (164, 108), (166, 96), (174, 87)]))
gancio |= pol([(176, 57), (178, 57), (178, 92), (175, 92)])
pezzo('gancio', a, gancio, (177, 57)); buco |= gancio
arpione = pol([(341, 42), (336, 60), (330, 67), (320, 72), (320, 86), (310, 102), (296, 116), (278, 136), (268, 134), (252, 120), (266, 102), (298, 71), (317, 65), (318, 56)]) & (luce(a) < 66)
arpione = pulisci(chiudi(arpione, 3), 30)
pezzo('arpione', a, arpione, (281, 120)); buco |= arpione & ~pol([(262, 112), (296, 112), (296, 140), (262, 140)])
SFONDI[3] = riempi(a, gonfia(buco, 3))
sold = {}
for n, p in dict(s1=[(68, 116), (72, 96), (88, 84), (90, 73), (109, 73), (109, 84), (114, 98), (124, 116), (118, 118), (108, 112), (110, 128), (76, 122)], s2=[(196, 103), (212, 104), (212, 114), (217, 126), (212, 150), (188, 146), (189, 134), (182, 138), (180, 132), (192, 116)], s3=[(231, 106), (247, 107), (248, 114), (255, 126), (252, 156), (224, 152), (225, 136), (219, 136), (220, 128), (228, 116)]).items():
    m = pol(p) & (luce(a) < 46) & ~((b > r+22) & (luce(a) > 30)); m = pulisci(chiudi(m, 3), 40); sold[n] = m
    pezzo(n, a, m, (p[-1][0]+14, p[-1][1])); 
for k, (x0, y0, l, h) in enumerate(((302, 114, 98, 56), (304, 88, 96, 60))): # due banchi di nuvole che passano davanti
    n = a[y0:y0+h, x0:x0+l]; Y, X = np.indices((h, l)); f = 1-np.hypot((X-l/2)/(l/2), (Y-h/2)/(h/2))
    m = np.zeros((H, W), bool); m[y0:y0+h, x0:x0+l] = True
    pezzo(f'banco{k}', np.clip(a*1.15+8, 0, 255).astype(np.uint8), m, (x0+l//2, y0+h//2)); PEZZI[f'banco{k}'][0][..., 3] = np.clip(f*2.2, 0, 1)**1.5*225

# --- 4. il cannocchiale: dentro alla lente la citta' del gioco, senza lanterne dipinte (come in sorgenti/lente.py)
SFONDI[4] = apri('4.png'); cx, cy, R = 243.5, 111, 59.5
c = Image.open('/mnt/project-files/parte-2/figma/9-citta-da-lontano.png').convert('RGB').crop((0, 40, 1280, 960)).resize((163, 117), Image.LANCZOS)
c = np.array(c); c = np.pad(c, ((14, 14), (0, 0), (0, 0)), mode='reflect'); c = (c*(.45+.55*np.array([120, 95, 190])/255)).astype(np.uint8)
PEZZI['lente'] = (np.dstack([c, np.full(c.shape[:2], 255, np.uint8)]), 83, 70, 244, 111)
n = 122; Y, X = np.indices((n, n)); d = np.hypot(X-60.5, Y-60.5); k = Image.fromarray(np.where(d < 58.5, 255, 0).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5)); v = np.clip((np.asarray(k).astype(float)-110)*2, 0, 255)
rif = Image.new('RGB', (n, n)); q = ImageDraw.Draw(rif); q.arc((6, 6, 115, 115), 285, 335, fill=(150, 140, 170), width=3); q.arc((6, 6, 115, 115), 110, 140, fill=(80, 75, 110), width=2); rif = np.asarray(rif.filter(ImageFilter.GaussianBlur(1.2))).max(2)
ombra = (1-(90+v*165/255)/255); alfa = np.maximum(ombra*255, rif*.95)*(d < R); col = np.where((rif > ombra*255)[..., None], (214, 206, 236), (10, 4, 20))
PEZZI['vetro'] = (np.dstack([col, alfa]).astype(np.uint8), 60, 60, 243, 111)

# --- foglio dei pezzi, a quadretti da 2 punti
foglio, posti, x, y, alto = np.zeros((900, 402, 4), np.uint8), {}, 0, 0, 0
for nome, (im, px, py, X, Y) in sorted(PEZZI.items(), key=lambda p: -p[1][0].shape[0]):
    h, l = im.shape[:2]
    if x+l > 402:
        x, y, alto = 0, y+alto+1, 0
    im = im.copy(); im[im[..., 3] == 0] = 0; foglio[y:y+h, x:x+l] = im
    posti[nome] = [int(v)*2 for v in (x, y, l, h, px, py, X, Y)]; x, alto = x+l+1, max(alto, h)
doppio = lambda q: q.repeat(2, 0).repeat(2, 1)
Image.fromarray(doppio(foglio[:y+alto])).save(f'{OUT}/p2_lanterne_pezzi.webp', lossless=True, method=5)
for n, q in SFONDI.items():
    Image.fromarray(doppio(q)).save(f'{OUT}/p2_lanterne{n}.webp', lossless=True, method=5)
open('play/parte2_lanterne_dati.js', 'w').write("'use strict';\n// Generato da p2_lanterne.py. pezzo: [x, y, larghezza, altezza nel foglio, perno nel pezzo, perno nella scena].\nconst LANTERNE_D="+json.dumps(posti)+',LANTERNE_CIELO='+json.dumps([[q*2 for q in l] for l in LANTERNE])+';\n')
if len(sys.argv) > 2:
    f = Image.new('RGB', (foglio.shape[1]*2, (y+alto)*2), (0, 190, 90)); i = Image.fromarray(doppio(foglio[:y+alto])); f.paste(i, (0, 0), i); f.save(sys.argv[2]+'/pezzi.png')
    t = Image.new('RGB', (1600, 1200)); [t.paste(Image.fromarray(doppio(q)), ((n-1) % 2*800, (n-1)//2*600)) for n, q in SFONDI.items()]; t.save(sys.argv[2]+'/sfondi.png')
