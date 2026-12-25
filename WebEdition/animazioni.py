"""Crea il foglio delle animazioni di Jonny (play/assets/jonny_animazioni.png).

Testa, busto, braccio con revolver e stivali vengono ritagliati dagli sprite
originali Jonny_Spara e Jonny_Fermo; gambe e braccia sono disegnate con la stessa
tavolozza. Cosi' Jonny resta lo stesso personaggio in tutte le pose.
Richiede: pip install pillow. Uso: python animazioni.py
"""
import json, math
from pathlib import Path
from PIL import Image, ImageDraw

qui = Path(__file__).resolve().parent
assets = qui/'play'/'assets'
W, H, OX, OY = 170, 130, 35, 24       # cella e origine dello sprite 80x100
TERRA = 94                            # riga su cui poggiano le suole
CONTORNO = (38, 18, 44, 255)
PELLE = [(255, 206, 142), (238, 150, 108), (176, 78, 78)]
CAMICIA = [(250, 250, 246), (212, 210, 222), (138, 134, 176)]
CALZONI = [(216, 160, 74), (164, 106, 56), (104, 58, 62)]
CALZONI_DIETRO = [(150, 98, 60), (112, 66, 60), (74, 40, 58)]
CUOIO = [(178, 116, 62), (118, 68, 40), (70, 38, 34)]

def carica(nome):
    im = Image.open(assets/nome).convert('RGBA')
    im.putalpha(im.getchannel('A').point(lambda v: 255 if v > 128 else 0))
    return im

def ritaglia(im, poligono, buchi=()):
    m = Image.new('L', im.size)
    d = ImageDraw.Draw(m)
    d.polygon(poligono, fill=255)
    for b in buchi:
        d.polygon(b, fill=0)
    out = Image.new('RGBA', im.size)
    out.paste(im, (0, 0), Image.composite(im.getchannel('A'), Image.new('L', im.size), m))
    return out

def senza_alone(im, zona):
    """Sostituisce l'alone bianco esterno dello sprite con il contorno scuro."""
    out, p = im.copy(), im.load()
    q = out.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = p[x, y]
            if a and zona(x, y) and min(r, g, b) > 150 and max(r, g, b)-min(r, g, b) < 60:
                vicini = [(x+i, y+j) for i in (-1, 0, 1) for j in (-1, 0, 1)]
                if any(not (0 <= i < im.width and 0 <= j < im.height) or not p[i, j][3] for i, j in vicini):
                    q[x, y] = CONTORNO
    return out

def senza_briciole(im, minimo=12):
    """Toglie i pixel isolati rimasti dal ritaglio."""
    q, visti = im.load(), set()
    for y in range(im.height):
        for x in range(im.width):
            if not q[x, y][3] or (x, y) in visti:
                continue
            gruppo, coda = [(x, y)], [(x, y)]
            visti.add((x, y))
            while coda:
                i, j = coda.pop()
                for v in ((i+1, j), (i-1, j), (i, j+1), (i, j-1)):
                    if 0 <= v[0] < im.width and 0 <= v[1] < im.height and v not in visti and q[v][3]:
                        visti.add(v); gruppo.append(v); coda.append(v)
            if len(gruppo) < minimo:
                for v in gruppo:
                    q[v] = (0, 0, 0, 0)
    return im

spara, fermo = carica('jonny_spara.png'), carica('jonny_fermo.png')
TESTA = senza_briciole(senza_alone(ritaglia(spara, [(15, 11), (59, 11), (59, 28), (52, 30), (52, 35), (48, 36), (47, 42), (44, 45), (38, 44), (30, 40), (27, 36), (23, 35), (23, 29), (15, 28)]), lambda x, y: y < 30 or y > 42))
BUSTO = senza_briciole(senza_alone(ritaglia(spara, [(11, 35), (27, 35), (31, 40), (38, 44), (41, 45), (41, 63), (38, 67), (24, 69), (20, 66), (16, 61), (18, 56), (15, 51), (11, 50)]), lambda x, y: y < 45 or y > 57 or x < 14))
PISTOLA = ritaglia(spara, [(41, 43), (49, 42), (55, 42), (55, 31), (79, 31), (79, 42), (70, 46), (67, 51), (64, 56), (41, 57)])
STIVALE = ritaglia(fermo, [(35, 82), (47, 82), (51, 89), (51, 94), (35, 94)])
for _y in range(100):                 # via l'erba e la terra dello sprite originale
    for _x in range(80):
        _r, _g, _b, _a = STIVALE.getpixel((_x, _y))
        if _a and (_y > 93 or _g > _r+4):
            STIVALE.putpixel((_x, _y), (0, 0, 0, 0))
STIVALE = STIVALE.crop(STIVALE.getbbox())
print('stivale', STIVALE.size)

def ruota(im, gradi, perno):
    """Rotazione che conserva i pixel netti."""
    if not gradi:
        return im
    k = 6
    g = im.resize((im.width*k, im.height*k), Image.NEAREST).rotate(-gradi, Image.NEAREST, center=(perno[0]*k, perno[1]*k))
    return g.resize(im.size, Image.NEAREST)

class Tela:
    def __init__(self):
        self.im = Image.new('RGBA', (W, H))
    def incolla(self, im, x=0, y=0):
        self.im.alpha_composite(im, (round(x)+OX, round(y)+OY))
    def punto(self, x, y, c):
        x, y = round(x)+OX, round(y)+OY
        if 0 <= x < W and 0 <= y < H:
            self.im.putpixel((x, y), tuple(c)+((255,) if len(c) == 3 else ()))
    def arto(self, punti, raggi, tinte):
        """Catena di capsule con contorno e tre toni, luce da destra in alto."""
        tratti = list(zip(punti, punti[1:], raggi, raggi[1:]))
        def dist(x, y):
            m = (99, 0, 0)
            for (ax, ay), (bx, by), ra, rb in tratti:
                dx, dy = bx-ax, by-ay
                t = max(0, min(1, ((x-ax)*dx+(y-ay)*dy)/((dx*dx+dy*dy) or 1)))
                ex, ey, r = x-ax-t*dx, y-ay-t*dy, ra+(rb-ra)*t
                d = math.hypot(ex, ey)-r
                if d < m[0]:
                    m = (d, (ex*.75-ey*.66)/r, r)
            return m
        for y in range(-OY, H-OY):
            for x in range(-OX, W-OX):
                d, luce, _ = dist(x, y)
                if d <= 0:
                    self.punto(x, y, tinte[0 if luce > .28 else 1 if luce > -.38 else 2])
                elif d <= 1:
                    self.punto(x, y, CONTORNO)

def ginocchio(anca, caviglia, a=13, b=12.2):
    dx, dy = caviglia[0]-anca[0], caviglia[1]-anca[1]
    d = min(math.hypot(dx, dy), a+b-.1)
    base = math.atan2(dy, dx)
    ang = math.acos(max(-1, min(1, (a*a+d*d-b*b)/(2*a*d))))
    return anca[0]+a*math.cos(base-ang), anca[1]+a*math.sin(base-ang)

def scurisci(im, k):
    r, g, b, a = im.split()
    return Image.merge('RGBA', [c.point(lambda v, f=f: int(v*f)) for c, f in ((r, k), (g, k*.92), (b, k*1.12))]+[a])

def gamba(t, anca, piede, dietro=False):
    """piede = (x, y della suola, inclinazione della punta in gradi)."""
    x, y, g = piede
    r = math.radians(g)
    cav = (x+8*math.sin(r), y-8*math.cos(r))
    gin = ginocchio(anca, cav)
    t.arto([anca, gin, cav], [4.6, 3.6, 2.7], CALZONI_DIETRO if dietro else CALZONI)
    s = Image.new('RGBA', (44, 44))
    s.alpha_composite(scurisci(STIVALE, .68) if dietro else STIVALE, (16, 11))
    t.incolla(ruota(s, g, (22, 22)), x-22, y-22)

def braccio(t, spalla, gomito, mano, manica=True):
    if manica:
        t.arto([gomito, mano], [2.6, 2.3], PELLE)
        t.arto([spalla, ((spalla[0]+gomito[0]*2)/3, (spalla[1]+gomito[1]*2)/3)], [4, 3.7], CAMICIA)
    else:
        t.arto([gomito, mano], [2.7, 2.4], PELLE)
    t.arto([mano, (mano[0]+.6, mano[1]+.6)], [3.1, 3.1], PELLE)

def fiammata(t, x, y, n):
    if n == 0:
        for i in range(-13, 22):
            for j in range(-12, 13):
                a = math.atan2(j, i)
                r = math.hypot(i, j)
                raggio = 6+6*abs(math.cos(a*3))**5+(8 if abs(a) < .28 else 0)
                if r <= raggio and i > -5:
                    t.punto(x+4+i, y+j, (255, 255, 236) if r < raggio*.42 else (255, 222, 74) if r < raggio*.75 else (248, 132, 32))
    elif n == 1:
        for i, j in [(2, 0), (3, 0), (3, -1), (4, -1), (4, 0), (5, 0), (3, 1), (7, -2)]:
            t.punto(x+i, y+j, (255, 206, 80))
        fumo(t, x+7, y-4, 3)
    elif n == 2:
        fumo(t, x+8, y-8, 2.4)

def fumo(t, x, y, r):
    for i in range(-5, 6):
        for j in range(-5, 6):
            if math.hypot(i, j) <= r:
                t.punto(x+i, y+j, (236, 236, 240) if j < 0 else (184, 186, 200))

def frusta(t, punti):
    """Curva morbida a due toni, che si assottiglia verso la punta."""
    c = []
    n = len(punti)-1
    for s in range(400):
        u = s/399*n
        i = min(int(u), n-1)
        f = u-i
        p = [punti[max(0, min(n, i+k))] for k in (-1, 0, 1, 2)]
        c.append([.5*(2*p[1][a]+(p[2][a]-p[0][a])*f+(2*p[0][a]-5*p[1][a]+4*p[2][a]-p[3][a])*f*f+(3*p[1][a]-p[0][a]-3*p[2][a]+p[3][a])*f**3) for a in (0, 1)])
    for k, (x, y) in enumerate(c):
        for i, j in ((-1, 0), (1, 0), (0, -1), (0, 1), (1, 1)) if k < 300 else ((0, 1),):
            t.punto(x+i, y+j, CONTORNO)
    for k, (x, y) in enumerate(c):
        t.punto(x, y, CUOIO[0] if k//14 % 2 else CUOIO[1])
        if k < 150:
            t.punto(x, y+1, CUOIO[1])

def figura(anca=(0, 0), davanti=(4, TERRA, 0), dietro=(-4, TERRA, 0), testa=(0, 0), busto=(0, 0),
           vicino=((18, 55), (13, 64)), lontano=((45, 56), (50, 62)), mira=None, sferza=None, sbatte=False):
    """Coordinate dei piedi relative a x=31; il resto nello spazio 80x100."""
    t = Tela()
    ax, ay = anca
    bx, by = ax+busto[0], ay+busto[1]
    base = (30+ax, 67+ay)
    gamba(t, (base[0]-1.5, base[1]), (31+dietro[0], dietro[1], dietro[2]), True)
    if sferza:
        frusta(t, [(x+bx, y+by) for x, y in sferza[2]])
        braccio(t, (39+bx, 50+by), (sferza[0][0]+bx, sferza[0][1]+by), (sferza[1][0]+bx, sferza[1][1]+by))
    elif mira is None:
        braccio(t, (38+bx, 50+by), (lontano[0][0]+bx, lontano[0][1]+by), (lontano[1][0]+bx, lontano[1][1]+by))
    gamba(t, (base[0]+2.5, base[1]), (31+davanti[0], davanti[1], davanti[2]))
    t.incolla(BUSTO, bx, by)
    if mira is not None:
        dx, dy, g = [(-5, 0, -13), (-3, -1, -8), (-1, 0, -3), (0, 0, 0)][mira]
        t.incolla(ruota(PISTOLA, g, (43, 50)), bx+dx, by+dy)
        if mira < 3:
            r = math.radians(g)
            mx, my = 43+37*math.cos(r)+14*math.sin(r), 50+37*math.sin(r)-14*math.cos(r)
            fiammata(t, mx+bx+dx, my+by+dy, mira)
    (gx, gy), (mx, my) = vicino
    braccio(t, None, (gx+bx, gy+by), (mx+bx, my+by), False)
    hx, hy = bx+testa[0]-(1 if mira == 0 else 0), by+testa[1]
    t.incolla(TESTA, hx, hy)
    if sbatte:
        for x in range(37, 44):
            for y in range(32, 38):
                c = TESTA.getpixel((x, y))
                if c[2] > c[0]-12:                   # solo il bianco e il blu dell'occhio
                    t.punto(x+hx, y+hy, CONTORNO if y == 35 else (240, 164, 114))
    return t.im

# ---- Pose delle gambe -------------------------------------------------------
PASSI = 12                            # fotogrammi di un ciclo completo di corsa
def misto(punti, u):
    """Interpola con dolcezza una lista di (istante, valori...)."""
    for a, b in zip(punti, punti[1:]):
        if u <= b[0]:
            k = (u-a[0])/(b[0]-a[0])
            return tuple(p+(q-p)*k for p, q in zip(a[1:], b[1:]))
    return punti[-1][1:]

# Un passo: tallone a terra, gamba distesa sotto il bacino, spinta sulla punta,
# tallone verso il sedere, ginocchio avanti, di nuovo a terra.
PASSO = [(0, 13, TERRA, -16), (.08, 9, TERRA, 0), (.2, 0, TERRA, 0), (.32, -9, TERRA, 14), (.42, -15, TERRA-2, 42),
         (.54, -17, TERRA-11, 72), (.66, -8, TERRA-14, 62), (.78, 6, TERRA-11, 26), (.9, 15, TERRA-6, -8), (1, 13, TERRA, -16)]
def corsa(i):
    f = i/PASSI
    su = -4-1.6*math.cos((f-.42)*4*math.pi)          # si alza nella spinta, cede all'appoggio
    osc = math.cos(f*2*math.pi)
    return dict(anca=(1, round(su)), davanti=misto(PASSO, f), dietro=misto(PASSO, (f+.5) % 1), testa=(1, 0),
                vicino=((17-4*osc, 55-abs(osc)), (19-11*osc, 62-3*abs(osc))), lontano=((44+4*osc, 56-abs(osc)), (49+6*osc, 55-5*osc)))

SALTO = [
    dict(anca=(2, -4), davanti=(3, 96, 34), dietro=(-9, 97, 48), testa=(1, -1), vicino=((16, 56), (9, 64)), lontano=((46, 47), (51, 38))),
    dict(anca=(2, -3), davanti=(14, 86, -8), dietro=(-13, 92, 62), testa=(1, 0), vicino=((15, 55), (7, 60)), lontano=((47, 50), (54, 43))),
    dict(anca=(1, -3), davanti=(13, 81, 4), dietro=(-9, 84, 66), testa=(0, 0), vicino=((15, 53), (6, 52)), lontano=((48, 52), (56, 49))),
    dict(anca=(0, -3), davanti=(13, 88, -16), dietro=(-9, 90, 34), testa=(0, -2), vicino=((14, 50), (6, 44)), lontano=((48, 47), (55, 39))),
    dict(anca=(0, -3), davanti=(9, 95, -10), dietro=(-5, 95, 14), testa=(0, -2), vicino=((14, 49), (7, 41)), lontano=((47, 46), (53, 37))),
]
ATTERRA = [
    dict(anca=(0, 8), davanti=(12, TERRA, 0), dietro=(-12, TERRA, 0), testa=(1, 3), vicino=((15, 53), (7, 58)), lontano=((47, 55), (54, 58))),
    dict(anca=(0, 3), davanti=(8, TERRA, 0), dietro=(-8, TERRA, 0), testa=(0, 1), vicino=((17, 55), (10, 62)), lontano=((46, 56), (51, 60))),
]
MIRA = dict(anca=(0, -5), davanti=(12, TERRA, 0), dietro=(-11, TERRA, 0), vicino=((15, 55), (9, 63)))
FRUSTA = [
    ((46, 42), (47, 30), [(47, 30), (36, 8), (10, 4), (-14, 20), (-24, 44), (-14, 60)]),
    ((47, 41), (50, 27), [(50, 27), (44, 2), (18, -12), (-12, -4), (-22, 14)]),
    ((49, 44), (58, 34), [(58, 34), (72, 12), (62, -8), (36, -14), (12, -4)]),
    ((50, 48), (62, 45), [(62, 45), (84, 34), (106, 38), (128, 52)]),
    ((50, 50), (61, 50), [(61, 50), (80, 52), (98, 66), (112, 84), (126, 86)]),
    ((47, 54), (55, 57), [(55, 57), (68, 68), (72, 84), (60, 92), (46, 90)]),
]

fogli = {'fermo': [], 'corsa': [], 'salto': [], 'atterra': [], 'spara': [], 'frusta': []}
for i in range(8):
    su = [0, 0, 0, 1, 1, 1, 1, 0][i]
    fogli['fermo'].append(figura(anca=(0, -5+su), testa=(0, 1 if i in (4, 5, 6, 7) and not su else 0), vicino=((18, 55), (15, 65)), lontano=((43, 57), (46, 65)), sbatte=i == 2))
fogli['corsa'] = [figura(**corsa(i)) for i in range(PASSI)]
fogli['salto'] = [figura(**p) for p in SALTO]
fogli['atterra'] = [figura(**p) for p in ATTERRA]
fogli['spara'] = [figura(**{**MIRA, 'busto': (-1 if m == 0 else 0, 0)}, mira=m) for m in range(4)]
fogli['frusta'] = [figura(**{**MIRA, 'busto': ([-2, -2, 0, 2, 2, 0][n], 0)}, sferza=f) for n, f in enumerate(FRUSTA)]
for m in range(4):
    fogli[f'corsa_spara{m}'] = [figura(**corsa(i), mira=m) for i in range(PASSI)]
    fogli[f'salto_spara{m}'] = [figura(**p, mira=m) for p in SALTO]
for n, f in enumerate(FRUSTA):
    fogli[f'corsa_frusta{n}'] = [figura(**corsa(i), sferza=f) for i in range(PASSI)]
    fogli[f'salto_frusta{n}'] = [figura(**p, sferza=f) for p in SALTO]

COLONNE = 12
tutti = [im for k in fogli.values() for im in k]
foglio = Image.new('RGBA', (COLONNE*W, -(-len(tutti)//COLONNE)*H))
for i, im in enumerate(tutti):
    foglio.paste(im, (i % COLONNE*W, i//COLONNE*H))
foglio.save(assets/'jonny_animazioni.png', optimize=True)
indice, n = {}, 0
for k, v in fogli.items():
    indice[k] = [n, len(v)]
    n += len(v)
(qui/'play'/'animazioni.js').write_text(
    '// Generato da animazioni.py: [primo fotogramma, numero di fotogrammi] nel foglio.\n'
    f'const ANIM={json.dumps(dict(w=W, h=H, ox=OX, oy=OY, colonne=COLONNE, serie=indice))};\n', encoding='utf8')
print(len(tutti), foglio.size, (assets/'jonny_animazioni.png').stat().st_size)
