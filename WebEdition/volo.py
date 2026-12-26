"""Prepara il volo col deltaplano (scene 18-21): paesaggio che scorre, deltaplano a strati, uccelli a pezzi.

Scrive play/assets/volo_pezzi.png, play/assets/volo_fondo*.webp e play/volo_dati.js.
Deltaplano e uccelli vengono dagli sprite originali: l'ala e le ali sono ritagliate per poterle muovere,
al posto del vecchio pilota c'e' il Jonny delle animazioni. Frecce, nuvole e scheletro sono disegnati qui.
Richiede: pip install pillow numpy opencv-python-headless. Uso: python volo.py (dopo animazioni.py)
"""
import json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw

qui = Path(__file__).resolve().parent
assets = qui/'play'/'assets'
BUIO = (38, 18, 30, 255)
apri = lambda n: Image.open(assets/n).convert('RGBA')

def contorno(im, tinta=BUIO):
    a = np.array(im); m = a[..., 3] > 0
    fuori = cv2.dilate(m.astype(np.uint8), np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], np.uint8)).astype(bool) & ~m
    a[fuori] = tinta
    return Image.fromarray(a)
def maschera(dim, *poligoni):
    m = Image.new('L', dim); d = ImageDraw.Draw(m)
    for p in poligoni: d.polygon(p, fill=255)
    return np.array(m) > 0
def tieni(im, m):                                     # lascia solo i punti della maschera
    a = np.array(im); a[~m] = 0; a[a[..., 3] < 110] = 0; a[a[..., 3] > 0, 3] = 255
    return Image.fromarray(a)
def tela(w, h):
    im = Image.new('RGBA', (w, h)); return im, ImageDraw.Draw(im)
def scala(tinte, luce):
    tinte = np.array(tinte); return tinte[np.clip((luce*len(tinte)).astype(int), 0, len(tinte)-1)]

pezzi = {}
def intero(im):                                        # solo il pezzo piu' grande: via le briciole del ritaglio
    a = np.array(im); _, zone, dati_, _ = cv2.connectedComponentsWithStats((a[..., 3] > 0).astype(np.uint8), connectivity=4)
    a[zone != 1+int(np.argmax(dati_[1:, 4]))] = 0; return Image.fromarray(a)
def aggiungi(nome, im, px=0, py=0):                   # px,py = perno, nelle misure dell'immagine di partenza
    if nome.startswith(('condor', 'corvo', 'tuono')): im = intero(im)
    x0, y0, x1, y1 = im.getbbox(); pezzi[nome] = (im.crop((x0, y0, x1, y1)), px-x0, py-y0)

# ---- Deltaplano (160x120): ala, telaio, manubrio, cesta. Perni sullo stesso punto: il centro (85, 62)
v = apri('jonny_deltaplano.png'); D = v.size; C = (85, 62)
yy, xx = np.mgrid[0:D[1], 0:D[0]]
bordo = np.interp(xx, [0, 27, 28, 50, 52, 68, 100, 101, 160], [26, 28, 28, 31, 31, 35, 35, 40, 41])
ala = tieni(v, yy < bordo)
aggiungi('ala_veloce', ala, 90, 33)
a = np.array(ala).astype(float); verde = (a[..., 1] > a[..., 0]*1.02)          # quella stabile: foglie scure, doppio strato
a[verde, :3] = a[verde, :3]*np.array([.42, .72, .62])+np.array([0, 10, 14])
scura = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); doppia = Image.new('RGBA', (180, 60))
b = np.array(scura); b[..., :3] = b[..., :3]*.72
doppia.alpha_composite(Image.fromarray(b.astype(np.uint8)).crop((0, 0, 160, 60)), (3, 9)); doppia.alpha_composite(scura.crop((0, 0, 160, 60)), (10, 0))
aggiungi('ala_stabile', doppia, 100, 33)
cuori = maschera(D, [(17, 30), (43, 30), (43, 50), (17, 50)], [(46, 34), (56, 34), (67, 33), (69, 50), (46, 51)])
rgb = np.array(v).astype(int); corda = (xx < 97) & (yy < 68) & (rgb[..., 0] > 90) & (rgb[..., 0] > rgb[..., 2]*2)
pilota = maschera(D, [(93, 41), (139, 41), (139, 57), (128, 70), (110, 70), (110, 97), (87, 97), (87, 66), (93, 62)]) & ~corda
manubrio = maschera(D, [(110, 72), (120, 68), (126, 68), (128, 72), (145, 70), (146, 84), (126, 84), (110, 84)])
telaio = tieni(v, (yy >= bordo) & ~cuori & ~pilota & ~manubrio)
aggiungi('telaio', telaio, *C); aggiungi('manubrio', tieni(v, manubrio), *C)
im, d = tela(*D)                                       # la cesta davanti alle gambe
for y in range(81, 101):
    k = (y-81)/19; x0, x1 = round(80+7*k*k), round(121-9*k*k)
    for x in range(x0, x1):
        luce = .72-.45*k+(.2 if ((x//3+y//2) % 2) else -.08); d.point((x, y), fill=(*[int(t) for t in scala([(70, 28, 14), (112, 50, 18), (154, 78, 28), (198, 116, 48)], np.array(luce))], 255))
d.rectangle((79, 80, 121, 82), fill=(222, 146, 70, 255)); d.rectangle((79, 82, 121, 82), fill=(128, 62, 24, 255))
aggiungi('cesta', contorno(im), *C)

# Jonny alla guida: busto della corsa, col pugno in avanti sul manubrio
A = json.loads((qui/'play'/'animazioni.js').read_text(encoding='utf8').split('const ANIM=')[1].split(';')[0])
foglio = apri(A['foglio'])
def posa(nome, i):
    n = A['serie'][nome][0]+i; c = A['colonne']; return foglio.crop((n % c*A['w'], n//c*A['h'], n % c*A['w']+A['w'], n//c*A['h']+A['h']))
def busto(nome, i, taglio=88):                         # perno alla cintura
    f = posa(nome, i); a = np.array(f); a[taglio:] = 0
    Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]; a[(X < 50) & (Y > 70)] = 0     # il braccio dietro resta nella cesta
    return Image.fromarray(a)
aggiungi('pilota', busto('corsa', 0), 68, 88); aggiungi('pilota_occhi', busto('colpito', 0, 90), 60, 90); aggiungi('pilota_festa', busto('esulta', 2, 90), 68, 90)
s = busto('corsa', 0); a = np.array(s); dentro = a[..., 3] > 0; a[dentro, :3] = (16, 20, 58); im = Image.fromarray(a); d = ImageDraw.Draw(im)   # ai raggi X: la scossa
O = (236, 250, 255, 255); B = (16, 20, 58, 255); x0, y0, x1, y1 = im.getbbox()
d.ellipse((61, 41, 80, 57), fill=O); d.rectangle((66, 55, 78, 62), fill=O); d.rectangle((68, 47, 71, 51), fill=B); d.rectangle((75, 47, 78, 51), fill=B); d.point([(74, 54), (74, 53)], fill=B)
for x in range(67, 79, 2): d.line((x, 58, x, 61), fill=B)
d.line((67, 63, 65, 86), fill=O, width=2)
for k in range(5): d.arc((56, 65+k*4, 78, 72+k*4), 10, 170, fill=O)
d.line((70, 66, 82, 71), fill=O, width=2); d.line((82, 71, 94, 70), fill=O, width=2); d.ellipse((92, 67, 97, 73), fill=O); d.ellipse((80, 69, 84, 73), fill=O)
d.rectangle((60, 84, 74, 87), fill=O)
aggiungi('pilota_ossa', im, 68, 88)

# ---- Uccelli: corpo e due ali, perno sulla spalla
f1 = apri('falco1.png'); F = f1.size
vicina = maschera(F, [(61, 97), (74, 74), (79, 55), (84, 39), (95, 30), (96, 0), (140, 0), (140, 62), (126, 76), (122, 88), (104, 99), (86, 101), (70, 101)])
lontana = maschera(F, [(0, 30), (14, 12), (50, 20), (68, 40), (78, 62), (74, 76), (64, 91), (52, 90), (24, 70)]) & ~vicina
aggiungi('falco_corpo', tieni(f1, ~vicina & ~lontana), 68, 98); aggiungi('falco_ala', tieni(f1, vicina), 68, 98); aggiungi('falco_ala2', tieni(f1, lontana), 63, 90)
c2 = apri('condor2.png')
ala = maschera(c2.size, [(36, 46), (40, 18), (84, 24), (96, 60), (94, 84), (76, 86), (56, 84), (48, 66)])
corpo = tieni(c2, ~ala); a = np.array(corpo)
toppa = maschera(c2.size, [(50, 78), (92, 80), (92, 92), (50, 92)]) & (a[..., 3] == 0); a[toppa] = (24, 20, 24, 255)      # la schiena sotto l'ala
corpo = Image.fromarray(a); w = tieni(c2, ala)
aggiungi('condor_corpo', corpo, 68, 86); aggiungi('condor_ala', w, 66, 84)
def corvo(im):                                         # il corvo: piu' piccolo, bluastro, senza collare
    a = np.array(im).astype(float); l = a[..., :3].mean(-1); chiaro = (l > 120) & (a[..., 0]-a[..., 2] < 70)
    a[chiaro, :3] = (52, 58, 84); blu = (abs(a[..., 0]-a[..., 2]) < 26) & (a[..., 3] > 0); a[blu, :3] = a[blu, :3]*np.array([.9, 1.05, 1.7])+np.array([0, 2, 10])
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); im = im.resize((im.width*6//10, im.height*6//10), Image.BOX); a = np.array(im); a[..., 3] = np.where(a[..., 3] > 120, 255, 0); return Image.fromarray(a)
aggiungi('corvo_corpo', corvo(corpo), 41, 52); aggiungi('corvo_ala', corvo(w), 40, 50)

# ---- Il condor dei fulmini: corpo, testa a becco chiuso e aperto, due ali, zampa. Le saette dipinte vanno via: nel gioco si muovono
def senza_saette(nome):
    a = np.array(apri(nome)); r, g, b, op = (a[..., k].astype(int) for k in range(4)); Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    giallo = (op > 0) & (r > 120) & (g > 108) & (g > r*.78) & (b < 125) & ~maschera((180, 182), TESTA_T) & (Y < 152) & ~((X < 100) & (Y > 90) & (b > 100))
    m = cv2.dilate(giallo.astype(np.uint8), np.ones((3, 3), np.uint8)); pieno = ((op > 0) & (m == 0)).astype(np.float32)
    dentro = cv2.morphologyEx(pieno, cv2.MORPH_CLOSE, np.ones((13, 13), np.uint8)) > 0; rgb = cv2.inpaint(a[..., :3].copy(), (m | (op == 0)).astype(np.uint8), 3, cv2.INPAINT_TELEA)
    q = m > 0; a[q, :3] = rgb[q]; a[q, 3] = np.where(dentro[q], 255, 0); return Image.fromarray(a)
TESTA_T = [(17, 112), (30, 103), (44, 98), (52, 98), (62, 90), (78, 92), (85, 110), (83, 130), (72, 143), (57, 143), (50, 134), (40, 141), (22, 143), (17, 132)]
TESTA_T2 = [(8, 112), (17, 106), (24, 98), (42, 95), (50, 88), (64, 86), (76, 98), (78, 122), (68, 136), (58, 141), (50, 134), (44, 130), (34, 141), (10, 141)]
t1 = senza_saette('mostro_condor1.png'); T = t1.size; Y, X = np.mgrid[0:T[1], 0:T[0]]
testa = maschera(T, TESTA_T); vicina = maschera(T, [(97, 106), (97, 92), (103, 70), (105, 48), (118, 37), (155, 6), (178, 22), (179, 44), (174, 64), (164, 84), (151, 92), (140, 106), (124, 124), (110, 124), (101, 116)])
lontana = maschera(T, [(8, 14), (45, 14), (60, 50), (77, 65), (85, 90), (87, 106), (70, 98), (50, 98), (44, 87), (26, 82), (8, 40)]) & ~testa; piedi = Y > 156
corpo = np.array(tieni(t1, (Y > 100) & ~testa & ~vicina & ~lontana & ~piedi)); toppa = maschera(T, [(66, 104), (88, 98), (112, 104), (118, 126), (100, 142), (74, 140), (64, 124)]) & (corpo[..., 3] == 0)
corpo[toppa] = (12, 54, 84, 255); aggiungi('tuono_corpo', Image.fromarray(corpo), 92, 116)
aggiungi('tuono_ala', tieni(t1, vicina), 102, 108); aggiungi('tuono_ala2', tieni(t1, lontana), 78, 98)
aggiungi('tuono_testa', tieni(t1, testa), 78, 118)
aggiungi('tuono_testa2', tieni(apri('mostro_condor4.png'), maschera(T, TESTA_T2)), 70, 114)
aggiungi('tuono_zampa', tieni(t1, piedi & (X > 88) & (X < 122)), 107, 157)

# ---- Freccia, nuvole chiare, piuma che si stacca
im, d = tela(40, 11)
d.rectangle((5, 5, 33, 6), fill=(196, 134, 66, 255)); d.line((5, 5, 33, 5), fill=(240, 196, 120, 255))
d.polygon([(31, 2), (39, 5), (39, 6), (31, 9)], fill=(214, 222, 230, 255)); d.line((32, 7, 36, 6), fill=(120, 130, 150, 255)); d.line((32, 4, 36, 5), fill=(255, 255, 255, 255))
d.polygon([(1, 1), (8, 1), (12, 5), (5, 5)], fill=(214, 60, 44, 255)); d.polygon([(1, 10), (8, 10), (12, 6), (5, 6)], fill=(150, 34, 34, 255))
aggiungi('freccia', contorno(im), 20, 5)
# nuvolette bianche: quelle dipinte nel secondo cielo, senza il cielo attorno
for i, (nome, x0, y0, x1, y1) in enumerate((('cielo1.webp', 24, 32, 200, 76), ('cielo1.webp', 632, 192, 790, 274), ('cielo2.webp', 488, 30, 798, 104))):
    a = np.array(apri(nome).resize((800, 600), Image.NEAREST))[y0:y1, x0:x1].copy(); r = a[..., 0].astype(int)
    m = (r > np.percentile(r, 12, axis=1)[:, None]+26).astype(np.uint8)
    n, zone, dati_, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)))
    a[zone != 1+int(np.argmax(dati_[1:, 4]))] = 0; im = Image.fromarray(a); w, h = im.size
    aggiungi('bianca'+str(i), im, w//2, h//2)

# ---- Foglio unico
larga, x, y, alta, posti = 900, 0, 0, 0, {}
for nome, (im, px, py) in sorted(pezzi.items(), key=lambda p: -p[1][0].height):
    if x+im.width > larga: x, y, alta = 0, y+alta+2, 0
    posti[nome] = [x, y, im.width, im.height, int(px), int(py)]; x += im.width+2; alta = max(alta, im.height)
foglio = Image.new('RGBA', (larga, y+alta))
for nome, (x, y, *_) in posti.items(): foglio.paste(pezzi[nome][0], (x, y))
foglio.save(assets/'volo_pezzi.png')

# ---- Paesaggio: cielo e quattro fasce di giungla, specchiati per scorrere senza stacchi
FASCE = [(384, 436), (424, 486), (474, 546), (532, 600)]
OLTRE = 130                                            # quanto si sovrappongono due pezzi nella cucitura
def cuci(a, b):                                        # attacca b dopo a lungo il taglio che si nota meno
    p, q = a[:, -OLTRE:].astype(float), b[:, :OLTRE].astype(float); e = ((p[..., :3]-q[..., :3])**2).sum(-1)[::2, ::2]
    H, W = e.shape; costo = e.copy()
    for y in range(1, H):
        s = np.pad(costo[y-1], 2, constant_values=1e18); costo[y] += np.min([s[k:W+k] for k in range(5)], 0)
    x = int(np.argmin(costo[-1])); m = np.zeros((H, W), bool)
    for y in range(H-1, -1, -1):
        m[y, x:] = True
        if y: v = range(max(0, x-2), min(W, x+3)); x = min(v, key=lambda i: costo[y-1, i])
    m = np.repeat(np.repeat(m, 2, 0), 2, 1)[:a.shape[0], :OLTRE, None]
    return np.concatenate([a[:, :-OLTRE], np.where(m, q, p).astype(np.uint8), b[:, OLTRE:]], 1)
def anello(a):                                         # a, poi a specchiata, poi di nuovo a: si ripete senza stacchi
    L = cuci(cuci(a, a[:, ::-1]), a); inizio = a.shape[1]//2; giro = 2*(a.shape[1]-OLTRE)
    return L[:, inizio:inizio+giro]
def tramonto(a, cielo):                                # ora dorata: cielo dal viola al giallo, foreste calde
    return rampa(a, [(70, 52, 112), (168, 78, 108), (236, 122, 84), (255, 184, 100), (255, 238, 178)], .86) if cielo else a*np.array([1.32, .84, .52])+np.array([16, 0, 0])
def tempesta(a, cielo):                                # nubi di piombo, foreste quasi spente
    return rampa(a, [(20, 20, 44), (42, 46, 82), (74, 80, 118), (118, 126, 158), (176, 184, 204)], .9) if cielo else a*np.array([.38, .44, .62])+np.array([4, 6, 16])
def rampa(a, tinte, quanto):
    l = a @ np.array([.3, .59, .11]); basso, alto = np.percentile(l, (2, 99)); t = np.clip((l-basso)/(alto-basso), 0, 1)*(len(tinte)-1); r = np.array(tinte, float)
    return a*(1-quanto)+np.stack([np.interp(t, range(len(r)), r[:, k]) for k in range(3)], -1)*quanto
def paesaggio(nome, uscita, x0=130, x1=734, orizzonte=388, luce=None):
    s = np.array(apri(nome).resize((800, 600), Image.NEAREST))
    if luce:
        s[:orizzonte, :, :3] = np.clip(luce(s[:orizzonte, :, :3].astype(float), True), 0, 255); s[orizzonte:, :, :3] = np.clip(luce(s[orizzonte:, :, :3].astype(float), False), 0, 255)
    L = 2*(x1-x0-OLTRE); strati = [anello(s[:orizzonte, x0:x1])]
    for k, (a, b) in enumerate(FASCE):
        f = s[a:b, x0:x1].copy()
        if k < 3:                                      # via le punte delle palme nere: al loro posto altre chiome
            nero = cv2.dilate((f[..., :3].astype(int).sum(-1) < 105).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
            f[nero] = np.roll(f, 210, 1)[nero]
        f = anello(f); g = np.random.default_rng(k+1); cima = np.full(L, 14.)
        if k:                                          # il bordo segue chiome tonde, a quadretti
            X = 0
            while X < L:
                r = 16+10*k+g.integers(0, 14); xx = np.arange(L); d = np.minimum(abs(xx-X), L-abs(xx-X)); q = d < r; cima[q] = np.minimum(cima[q], (14-13*np.sqrt(np.maximum(0, 1-(d/r)**2)))[q]); X += int(r*1.25)
            cima = np.repeat(cima[::2], 2)[:L]//2*2
            yy = np.arange(b-a)[:, None]; f[yy < cima[None]] = 0
            orlo = (yy >= cima[None]) & (yy < cima[None]+2); f[orlo, :3] = np.clip(f[orlo, :3]*1.12+12, 0, 255)
        f[..., :3] = np.clip(f[..., :3]*(1-.05*k), 0, 255); strati.append(f)
    a = np.concatenate(strati); Image.fromarray(a).save(assets/uscita, lossless=True, method=6)
    righe = [0]
    for s_ in strati: righe.append(righe[-1]+s_.shape[0])
    return a.shape[1], righe
largo, righe = paesaggio('cielo.webp', 'volo_fondo1.webp')
paesaggio('cielo2.webp', 'volo_fondo2.webp', luce=tramonto)
paesaggio('cielo1.webp', 'volo_fondo3.webp', luce=tempesta)
(qui/'play'/'volo_dati.js').write_text('// Generato da volo.py. pezzo: [x, y, larghezza, altezza, perno]; FONDO_V: larghezza e righe di cielo e fasce.\nconst VOLO='+json.dumps(posti)+';\nconst FONDO_V='+json.dumps({'largo': largo, 'righe': righe, 'fasce': FASCE})+';\n', encoding='utf8')
print(foglio.size, posti, largo, righe)
