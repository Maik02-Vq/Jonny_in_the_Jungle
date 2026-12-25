"""Crea il foglio delle animazioni di Jonny (play/assets/jonny_animazioni.png).

Contiene anche il soldato della casa e il guerriero con la lancia, ricomposti
allo stesso modo. Testa, busto, braccio con revolver e stivali vengono ritagliati dagli sprite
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
        dx, dy, g = [(-5, 9, -8), (-3, 8, -5), (-1, 9, -2), (0, 9, 0)][mira]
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

# ---- Jonny di spalle e di fronte (sentiero della scena 2) --------------------
CAPPELLO = Image.new('RGBA', TESTA.size)          # simmetrico, senza la piuma di lato
for _y in range(11, 28):
    for _x in range(39, 60):
        _c = TESTA.getpixel((_x, _y))
        if _c[3] and not (_y > 24 and _c[2] > _c[0]):
            CAPPELLO.putpixel((_x, _y), _c)
            CAPPELLO.putpixel((78-_x, _y), _c)
CAPPELLO = scurisci(CAPPELLO, .84)
_pieni = [(x, y) for y in range(1, 99) for x in range(1, 79) if CAPPELLO.getpixel((x, y))[3]]
for _x, _y in _pieni:                 # contorno completo, si stacca dal sentiero chiaro
    for _v in ((_x+1, _y), (_x-1, _y), (_x, _y+1), (_x, _y-1)):
        if _v not in _pieni:
            CAPPELLO.putpixel(_v, CONTORNO)
CAPELLI = [(104, 84, 118), (72, 54, 88), (46, 32, 62)]
def rettangolo(t, x0, y0, x1, y1, tinte, angolo=2):
    for y in range(round(y0)-1, round(y1)+2):
        for x in range(round(x0)-1, round(x1)+2):
            dx, dy = max(x0-x, x-x1, 0), max(y0-y, y-y1, 0)
            bordo = min(x-x0, x1-x)+min(y-y0, y1-y) < angolo
            if dx or dy or bordo:
                if dx+dy <= 1 and min(x-x0, x1-x)+min(y-y0, y1-y) >= angolo-2:
                    t.punto(x, y, CONTORNO)
            else:
                k = (x-x0)/(x1-x0)
                t.punto(x, y, tinte[0 if .5 < k < .85 and y < y1-2 else 2 if k < .14 or y > y1-2 else 1])

def dritto(f, spalle, cammina=True):
    """Jonny visto lungo il sentiero; f e' la fase del passo (0-1)."""
    t = Tela()
    s = math.sin(f*2*math.pi) if cammina else 0
    c = math.cos(f*2*math.pi) if cammina else 0
    su = -4-(abs(c)*1.6 if cammina else f*2)
    lato = 1.2*s                                     # il peso va sulla gamba d'appoggio
    cx = 34+lato
    for segno, k, q in sorted(((-1, s, c), (1, -s, -c)), key=lambda v: v[1] < 0):
        alza = max(0, k)*8                           # k > 0: gamba sollevata
        px, py = 34+segno*5.2-lato*.3, TERRA-alza+(q*1.5 if spalle else -q*1.5)-1
        anca = (cx+segno*5, 67+su)
        gin = ((anca[0]+px)/2+segno*.8, (anca[1]+py-6)/2+1)
        t.arto([anca, gin, (px, py-7)], [5, 4.3, 3.5], CALZONI if k <= .3 else CALZONI_DIETRO)
        rettangolo(t, px-4, py-7, px+4, py, CUOIO if k <= .3 else [CUOIO[1], CUOIO[2], CUOIO[2]], 1)
        if not spalle:
            t.punto(px-2, py-2, CUOIO[0]); t.punto(px+1, py-2, CUOIO[0])
        else:
            for x in range(-3, 4):
                t.punto(px+x, py, CUOIO[2])
    for segno, k in ((-1, -s), (1, s)):              # braccia opposte alle gambe
        sp, go = (cx+segno*12, 48+su), (cx+segno*15.5, 56+su-max(0, k)*1.5)
        ma = (cx+segno*(15-max(0, k)*3), 64+su-k*4)
        t.arto([go, ma], [2.6, 2.4], PELLE)
        t.arto([sp, go], [4, 3.4], CAMICIA)
        t.arto([ma, (ma[0], ma[1]+1)], [3, 3], PELLE)
    y = su
    if spalle:
        rettangolo(t, cx-11, 43+y, cx+11, 68+y, CUOIO, 3)
        rettangolo(t, cx-9, 47+y, cx+9, 63+y, [(196, 134, 74), (158, 96, 52), (110, 62, 40)], 3)
        for x in range(-8, 9):
            t.punto(cx+x, 54+y, CONTORNO if abs(x) > 1 else (232, 186, 74))
            t.punto(cx+x, 67+y, CUOIO[2])
        for x in (-6, -5, 5, 6):
            for v in range(47, 63):
                t.punto(cx+x, v+y, (232, 186, 74) if v in (56, 57) else CUOIO[2])
        t.arto([(cx-9, 44+y), (cx+9, 44+y)], [3.8, 3.8], [(206, 152, 92), (166, 106, 62), (112, 64, 46)])
        for x in (-6, 6):
            for v in range(41, 48):
                t.punto(cx+x, v+y, CUOIO[2])
        t.arto([(cx, 31+y), (cx, 34+y)], [9, 8], CAPELLI)
        for x, v in ((-8, 40), (-5, 42), (-1, 43), (3, 42), (7, 40)):   # ciocche sulla nuca
            t.arto([(cx+x, 36+y), (cx+x*.9, v-1+y)], [2, .7], CAPELLI)
        t.incolla(CAPPELLO.transpose(Image.FLIP_LEFT_RIGHT), cx-40, y+1)
    else:
        rettangolo(t, cx-11, 43+y, cx+11, 68+y, CUOIO, 3)
        for v in range(44, 65):                      # camicia aperta sotto il gilet
            for x in range(-4, 5):
                t.punto(cx+x, v+y, CAMICIA[0] if x > -2 else CAMICIA[1])
        for v in range(44, 65):                      # tracolla
            x = -9+(v-44)*.85
            for i in range(3):
                t.punto(cx+x+i, v+y, CUOIO[2] if i != 1 else (150, 90, 50))
        for x in range(-10, 11):
            for v in (65, 66, 67):
                t.punto(cx+x, v+y, (232, 186, 74) if abs(x) < 3 else CUOIO[2])
        for v in range(42, 50):                      # fazzoletto giallo
            for x in range(-(50-v), 51-v):
                t.punto(cx+x, v+y, (250, 214, 70) if x > -2 else (204, 150, 44))
        t.arto([(cx-5, 31+y), (cx+5, 31+y)], [6.5, 6.5], CAPELLI)
        t.arto([(cx, 31+y), (cx, 35+y)], [8, 6.6], PELLE)
        for x in range(-9, 10):                      # frangia
            for v in range(26, 30+(x*7 % 5)//2):
                t.punto(cx+x, v+y, CAPELLI[1 if x % 3 else 2])
        for x in (-4, 4):
            for v in range(32, 36):
                t.punto(cx+x-1, v+y, (250, 250, 250)); t.punto(cx+x, v+y, (44, 52, 110)); t.punto(cx+x+1, v+y, (44, 52, 110))
            t.punto(cx+x, 32+y, (250, 250, 250))
        for x in (-1, 0, 1):
            t.punto(cx+x, 39+y, PELLE[2])
        t.incolla(CAPPELLO, cx-39, y+1)
    return t.im
for nome, spalle in (('spalle', True), ('fronte', False)):
    fogli[nome] = [dritto(i/12, spalle) for i in range(12)]
    fogli[nome+'_fermo'] = [dritto(k, spalle, False) for k in (0, .5)]

# ---- Soldato della casa (guarda a sinistra, come l'originale) ----------------
def pezzo(im, dentro):
    out = im.copy()
    for y in range(im.height):
        for x in range(im.width):
            if not dentro(x, y):
                out.putpixel((x, y), (0, 0, 0, 0))
    return out
soldato = carica('nemico_spara.png')
S_BRACCIO = senza_briciole(ritaglia(soldato, [(0, 29), (25, 29), (32, 37), (44, 43), (45, 50), (33, 50), (12, 46), (9, 37), (0, 36)]))
S_TESTA = senza_briciole(ritaglia(soldato, [(25, 10), (66, 9), (66, 24), (58, 24), (57, 28), (51, 32), (38, 32), (37, 24), (25, 23)]))
_gambe = pezzo(soldato, lambda x, y: y >= 58 and not (x < 19 and y > 91) and not (y > 96 and 24 < x < 70) and not (41 <= x <= 53 and 71 <= y <= 81))
S_GAMBE = senza_briciole(_gambe, 25)
S_BUSTO = senza_briciole(pezzo(soldato, lambda x, y: y < 63 and not S_BRACCIO.getpixel((x, y))[3] and not S_TESTA.getpixel((x, y))[3] and not (y >= 58 and x < 40)), 25)
def guardia(angolo, su=0, testa=0, vampa=None, sbatte=False, indietro=0):
    t = Tela()
    t.incolla(S_GAMBE)
    t.incolla(S_BUSTO, indietro, su)
    t.incolla(S_TESTA, indietro, su+testa)
    if sbatte:
        for x in range(42, 48):
            for y in (24, 25, 26):
                t.punto(x+indietro, y+su+testa, (240, 150, 100) if y < 26 else CONTORNO)
    t.incolla(ruota(S_BRACCIO, angolo, (46, 45)), indietro*1.6, su)
    if vampa is not None:
        r = math.radians(angolo)
        dx, dy = 2-46, 33-45
        mx, my = 46+dx*math.cos(r)-dy*math.sin(r)+indietro*1.6, 45+dx*math.sin(r)+dy*math.cos(r)+su
        v = Tela()
        fiammata(v, 20, 40, vampa)
        f = v.im.transpose(Image.FLIP_LEFT_RIGHT)    # la bocca finisce in (W-1-20-OX, 40+OY)
        strato = Image.new('RGBA', (W, H))
        strato.paste(f, (round(mx)+OX-(W-1-20-OX), round(my)-40))
        t.im.alpha_composite(strato)
    return t.im
fogli['soldato_riposo'] = [guardia(-34+su*2, su, sbatte=n == 3) for n, su in enumerate((0, 0, 1, 1))]
fogli['soldato_alza'] = [guardia(a, 0) for a in (-22, -9, 3)]
fogli['soldato_mira'] = [guardia(0, 0), guardia(-1, 1)]
fogli['soldato_colpo'] = [guardia(11, 0, 0, 0, True, 2), guardia(7, 0, 0, 1, False, 1), guardia(3, 0, 0, 2)]

# ---- Guerriero con la lancia (costruito verso destra) ------------------------
BRONZO = [(250, 162, 94), (206, 98, 50), (134, 48, 32)]
BRONZO_DIETRO = [(172, 84, 48), (128, 52, 36), (84, 32, 34)]
FOGLIE = [(120, 226, 62), (36, 154, 48), (10, 82, 52)]
guerriero = carica('duello_cammina3.png').transpose(Image.FLIP_LEFT_RIGHT)
def spec(punti):                                     # coordinate dell'originale, non specchiato
    return [(79-x, y) for x, y in punti]
G_TESTA = senza_briciole(ritaglia(guerriero, spec([(32, 0), (54, 0), (68, 8), (68, 36), (60, 36), (50, 29), (46, 31), (45, 38), (39, 38), (33, 37), (32, 22)])))
G_BUSTO = senza_briciole(ritaglia(guerriero, spec([(34, 34), (47, 30), (52, 34), (52, 40), (47, 48), (47, 62), (33, 62), (34, 45)])))
def foglia(t, x, y, lung, ang, tinta):
    for k in range(int(lung)):
        px, py = x+k*math.sin(ang), y+k*math.cos(ang)
        for i in range(-1, 2):
            if k < lung-3 or i == 0:
                t.punto(px+i, py, FOGLIE[max(0, min(2, tinta+(i < 0)))])
def ciuffo(t, x, y, n, largo, lung, vento):
    for strato, d in ((CONTORNO, 1), (None, 0)):
        for i in range(n):
            u = i/(n-1)*2-1
            l, a = lung*(1-.25*abs(u))+(i*5 % 3), u*.35+vento
            if strato:
                for k in range(int(l)+1):
                    for j in (-2, 2):
                        t.punto(x+u*largo+k*math.sin(a)+j*(k < l-3), y+k*math.cos(a)+(k > l-1), CONTORNO)
            else:
                foglia(t, x+u*largo, y, l, a, i % 3 if i % 3 < 2 else 1)
def gamba_nuda(t, anca, piede, dietro):
    x, y, g = piede
    r = math.radians(g)
    cav = (x-3+5*math.sin(r), y-5*math.cos(r))
    tinte = BRONZO_DIETRO if dietro else BRONZO
    gin = ginocchio(anca, cav, 16.5, 15.5)
    punta = (cav[0]+8*math.cos(r)-2.5*math.sin(r), cav[1]+8*math.sin(r)+2.5*math.cos(r))
    t.arto([(cav[0]-1, cav[1]+1.5), punta], [2.8, 1.8], tinte)
    t.arto([anca, gin, cav], [5.4, 3.9, 2.6], tinte)
    k = .8
    ciuffo(t, gin[0]*(1-k)+cav[0]*k, gin[1]*(1-k)+cav[1]*k-5, 5, 3.6, 8, (gin[0]-cav[0])*.02)
def lancia(t, centro, gradi, vento=0):
    r = math.radians(gradi)
    c, s = math.cos(r), math.sin(r)
    p = lambda u, v=0: (centro[0]+u*c-v*s, centro[1]+u*s+v*c)
    for u in range(-68, 71):
        for v in (-2, 2):
            t.punto(*p(u/2, v), CONTORNO)
    for u in range(-68, 71):
        for v in (-1, 0, 1):
            t.punto(*p(u/2, v), CUOIO[1] if v < 1 else CUOIO[2])
    for u2 in range(0, 28):                          # punta di pietra
        u, largo = 34+u2/2, 4.4*(1-u2/28) if u2 > 5 else 2+u2*.45
        for v2 in range(-12, 13):
            v = v2/2
            if abs(v) <= largo+1:
                q = p(u, v)
                if abs(v) > largo:
                    t.punto(*q, CONTORNO)
    for u2 in range(0, 26):
        u, largo = 34+u2/2, 4.4*(1-u2/28) if u2 > 5 else 2+u2*.45
        for v2 in range(-12, 13):
            if abs(v2/2) <= largo:
                t.punto(*p(u, v2/2), (240, 244, 240) if v2 < 0 else (120, 146, 168))
    for u, tinte in ((31, FOGLIE), (27, [(255, 206, 80), (240, 112, 36), (176, 40, 28)])):
        x, y = p(u, 1)                               # piume appese
        for k in range(10):
            for i in (-1, 0, 1):
                t.punto(x+i-vento*k*.35, y+k, tinte[0 if i == 0 else 1] if k < 8 else tinte[2])
def bracciale(t, a, b):
    ciuffo(t, (a[0]+b[0]*2)/3, (a[1]+b[1]*2)/3-2, 4, 2.6, 6, 0)
def guerra(f, attacco):
    t = Tela()
    seno, cose = math.sin(f*2*math.pi), math.cos(f*2*math.pi)
    su = round(-1-1.6*math.cos((f-.42)*4*math.pi))
    av = 5 if attacco else 2                         # inclinazione in avanti nella carica
    base = (31, 62+su)
    def piede(u):
        x, y, g = misto(PASSO, u % 1)
        return 31+x*1.35, y+2-(TERRA-y)*.15, g
    spinta = 11*max(-.7, math.sin(f*2*math.pi)) if attacco else 0
    if attacco:
        ly = 44+su
        mano1, mano2 = (50+av+spinta, ly+1), (24+av+spinta*.8, ly+3)
        g1 = ((42+av+mano1[0])/2-1, ly+6)
    else:
        mano1 = (51+av+2*cose, 42+su-1.5*cose)
        g1 = (47+av+cose, 52+su)
    t.arto([(43+av, 41+su), g1], [3.6, 3], BRONZO_DIETRO)
    gamba_nuda(t, (base[0]-1, base[1]+3), piede(f+.5), True)
    if not attacco:
        lancia(t, mano1, -48+4*seno, cose)
    t.arto([g1, mano1], [3, 2.5], BRONZO_DIETRO)
    bracciale(t, g1, mano1)
    if not attacco:
        t.arto([mano1, (mano1[0]+.6, mano1[1])], [3.2, 3.2], BRONZO)
    gamba_nuda(t, (base[0]+2, base[1]+3), piede(f), False)
    ciuffo(t, base[0]+1, base[1]-2, 8, 8, 13, -.12*cose-(.15 if attacco else 0))
    t.incolla(G_BUSTO, -8, su)
    t.incolla(G_TESTA, -8+av*.6, su+(1 if abs(cose) < .3 else 0))
    if attacco:
        lancia(t, (30+av+spinta, ly), 0, 1.5)
        t.arto([mano1, (mano1[0]+.6, mano1[1])], [3.2, 3.2], BRONZO)
        g2 = (17+av+spinta*.5, 50+su)
    else:
        mano2 = (22-9*cose, 62+su-3*abs(cose))
        g2 = (19-4*cose, 52+su)
    t.arto([(24+av*.5, 41+su), g2, mano2], [4.2, 3.4, 2.6], BRONZO)
    bracciale(t, g2, mano2)
    t.arto([mano2, (mano2[0]+.6, mano2[1])], [3.2, 3.2], BRONZO)
    return t.im
fogli['guerriero'] = [guerra(i/12, False) for i in range(12)]
fogli['guerriero_attacca'] = [guerra(i/12, True) for i in range(12)]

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
