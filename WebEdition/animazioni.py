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

def castani(im):
    """Capelli castani: il viola sotto la tesa diventa bruno, con le stesse luci. Occhio e pelle restano."""
    q = im.load()
    for y in range(24, 46):
        for x in range(15, 60):
            r, g, b, a = q[x, y]
            if not a or 36 <= x <= 45 and 30 <= y <= 38 or b < r*.72 or r+g+b > 520 or g > 170:
                continue
            q[x, y] = bruno(.3*r+.5*g+.2*b)+(255,)
    return im

def bruno(lume):
    """Dal piu' scuro al piu' chiaro, sulle tinte delle scenette (jonny_uguale.py)."""
    tinte = [(38, 18, 26), (84, 44, 28), (130, 76, 42), (178, 116, 64)]
    t = max(0, min(2.999, (lume-18)/35))
    i = int(t)
    return tuple(round(p+(d-p)*(t-i)) for p, d in zip(tinte[i], tinte[i+1]))

spara, fermo = carica('jonny_spara.png'), carica('jonny_fermo.png')
TESTA = castani(senza_briciole(senza_alone(ritaglia(spara, [(15, 11), (59, 11), (59, 28), (52, 30), (52, 35), (48, 36), (47, 42), (44, 45), (38, 44), (30, 40), (27, 36), (23, 35), (23, 29), (15, 28)]), lambda x, y: y < 30 or y > 42)))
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
        xs, ys, r = [p[0] for p in punti], [p[1] for p in punti], max(raggi)+2
        for y in range(max(-OY, math.floor(min(ys)-r)), min(H-OY, math.ceil(max(ys)+r)+1)):
            for x in range(max(-OX, math.floor(min(xs)-r)), min(W-OX, math.ceil(max(xs)+r)+1)):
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
        if sferza[2]:                                # senza punti: la frusta la disegna il gioco (frusta.js)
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
    if vicino:                                       # None: quel braccio va sopra a tutto (balestra)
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
CAPELLI = [(134, 80, 44), (92, 50, 30), (58, 30, 26)]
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

def dritto(f, spalle, cammina=True, scala=None, mani=None, piega=0):
    """Jonny visto lungo il sentiero; f e' la fase del passo (0-1)."""
    t = Tela()
    s = math.sin(f*2*math.pi) if cammina else 0
    c = math.cos(f*2*math.pi) if cammina else 0
    su = -4-(abs(c)*1.6 if cammina else f*2)
    lato = 1.2*s+piega                               # il peso va sulla gamba d'appoggio
    cx = 34+lato
    for segno, k, q in sorted(((-1, s, c), (1, -s, -c)), key=lambda v: v[1] < 0):
        alza = max(0, k)*8                           # k > 0: gamba sollevata
        px, py = 34+segno*5.2-lato*.3, TERRA-alza+(q*1.5 if spalle else -q*1.5)-1
        anca = (cx+segno*5, 67+su)
        gin = ((anca[0]+px)/2+segno*.8, (anca[1]+py-6)/2+1)
        if scala is not None:                        # un piede per piolo, a turno
            px, py = 34+segno*7, TERRA-3-max(0, segno*scala)*17
            gin = (px+segno*3, (anca[1]+py-6)/2-max(0, segno*scala)*3); k = 0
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
        if scala is not None:                        # la mano opposta al piede che sale va piu' in alto
            alta = max(0, -segno*scala)*13
            sp, go, ma = (cx+segno*11, 47+su), (cx+segno*16, 36+su-alta*.55), (34+segno*12, 23+su-alta)
        if mani is not None:                         # le mani sul muro davanti a lui (capanna.js)
            ma = mani[segno > 0]; sp = (cx+segno*11, 47+su)
            go = ((sp[0]+ma[0])/2+segno*3, (sp[1]+ma[1])/2+6)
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
fogli['scala'] = [dritto(0, True, False, math.sin(i/8*2*math.pi)) for i in range(8)]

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
def ferito(f, giu=0, china=0):
    """Battuto ma vivo: un ginocchio a terra, la mano sul fianco, la lancia posata davanti. Respira."""
    t = Tela()
    su = 17+giu+round(.5-.5*math.cos(f*2*math.pi))
    anca = (31, 63+su)
    lancia(t, (50, 93), 2)
    t.im.paste((0, 0, 0, 0), (0, 98+OY, W, H))         # le piume appese non passano sotto al ponte
    t.arto([(42, 42+su), (52, 53+su), (50, 65+su*.6)], [3.6, 3, 2.5], BRONZO_DIETRO)      # l'altra mano sul ginocchio
    t.arto([(anca[0]-3, anca[1]+1), (24, 91), (9, 92)], [5.2, 3.9, 2.6], BRONZO_DIETRO)   # il ginocchio a terra
    t.arto([(8, 91), (3, 93)], [2.6, 1.8], BRONZO_DIETRO)
    ciuffo(t, 12, 86, 5, 3.6, 7, 0)
    gamba_nuda(t, (anca[0]+3, anca[1]+1), (47, TERRA, 0), False)
    ciuffo(t, anca[0]+1, anca[1]-3, 8, 8, 12, .05)
    t.incolla(G_BUSTO, -7, su)
    t.incolla(ruota(G_TESTA, 12+china, (39, 34)), -4+china*.1, su+2)
    g, m = (13, 54+su), (28, 57+su)
    t.arto([(24, 42+su), g, m], [4.2, 3.4, 2.6], BRONZO)
    bracciale(t, g, m)
    t.arto([m, (m[0]+1.5, m[1])], [3.2, 3], BRONZO)
    return t.im
fogli['guerriero_ferito'] = [ferito(i/8, 0, (0, 0, 1, 2, 3, 3, 2, 1)[i]) for i in range(8)]

# ---- L'indiano saggio della scena 4 (guarda a sinistra) ------------------------
amico = carica('amico_indiano.png')
A_TESTA = senza_briciole(ritaglia(amico, [(22, 0), (65, 0), (65, 24), (50, 24), (43, 25), (41, 33), (35, 33), (34, 26), (24, 26), (22, 21)]))
A_GAMBE = senza_briciole(pezzo(amico, lambda x, y: 66 <= y < 98 and x < 66 and not (y > 95 and 28 < x < 48)), 25)
A_BUSTO = senza_briciole(pezzo(amico, lambda x, y: y < 75 and x < 68 and not A_TESTA.getpixel((x, y))[3]
                               and not (x < 22 and y > 40 and x < 16+(y < 58)*4) and not (x > 48 and 39 < y < 68 and x > 51-(y > 58)*2)), 25)
def saggio(su=0, testa=(0, 0), bocca=False, sinistra=((11, 50), (9, 61)), asta=(71, 58), inclina=-90, vento=0., occhi=True):
    """sinistra = gomito e mano del braccio libero; asta = punto in cui impugna la lancia."""
    t = Tela()
    t.incolla(A_GAMBE)
    gomito = ((56+asta[0])/2-2, max(43, (41+asta[1])/2+7)+su)
    lancia(t, (asta[0], asta[1]+2), inclina, vento)
    t.incolla(A_BUSTO, 0, su)
    t.incolla(A_TESTA, testa[0], su+testa[1])
    if bocca:
        for x in range(25, 29):
            t.punto(x+testa[0], 24+su+testa[1], (92, 22, 34))
            t.punto(x+testa[0], 25+su+testa[1], (150, 44, 46) if x > 25 else CONTORNO)
            t.punto(x+testa[0], 26+su+testa[1], BRONZO[1])
    t.arto([(54, 41+su), gomito, asta], [3.9, 3.3, 2.6], BRONZO)
    bracciale(t, gomito, asta)
    t.arto([asta, (asta[0]+.6, asta[1])], [3.3, 3.3], BRONZO)
    g, m = [(x, y+su) for x, y in sinistra]
    t.arto([(17, 41+su), g, m], [3.7, 3.1, 2.5], BRONZO)
    bracciale(t, g, m)
    t.arto([m, (m[0]-.6, m[1])], [3.2, 3.2], BRONZO)
    return t.im
fogli['amico'] = [saggio(round(.5-.5*math.cos(i/8*2*math.pi)), (0, 1 if i in (4, 5, 6) else 0), vento=math.sin(i/8*2*math.pi)) for i in range(8)]
GESTI = [((9, 50), (3, 40)), ((8, 50), (-1, 36)), ((8, 49), (-4, 34)), ((9, 50), (-3, 41)), ((10, 51), (-1, 47)), ((9, 51), (1, 44)),
         ((9, 50), (4, 36)), ((10, 49), (8, 32)), ((10, 49), (7, 30)), ((9, 50), (2, 35)), ((9, 51), (-2, 42)), ((9, 51), (0, 45))]
fogli['amico_parla'] = [saggio(1 if i % 6 in (2, 3) else 0, (-1 if i in (1, 2, 3, 9, 10) else 0, 1 if i % 4 == 2 else 0), i % 3 != 2,
                               g, vento=math.sin(i/12*2*math.pi)) for i, g in enumerate(GESTI)]
fogli['amico_esulta'] = [saggio(s, (0, -1 if s < 1 else 0), s < 1, ((7, 38+s*3), (3, 24+s*6)), (68, y), -90, v)
                         for s, y, v in ((1, 46, 0), (0, 34, -1), (-1, 24, -1), (0, 32, 1), (1, 42, 1), (0, 38, 0))]
# Il saggio che corre: costruito verso destra come il guerriero, poi girato. Le gambe seguono un passo vero;
# nel gioco il fotogramma dipende dai pixel percorsi, cosi' i piedi non scivolano.
A_TESTA2, A_BUSTO2 = [im.transpose(Image.FLIP_LEFT_RIGHT) for im in (A_TESTA, senza_briciole(pezzo(A_BUSTO, lambda x, y: y < 63)))]
A_PERIZOMA = senza_briciole(pezzo(amico, lambda x, y: 50 <= y < 75 and 22 <= x < 40), 25).transpose(Image.FLIP_LEFT_RIGHT)
CALZARE, CALZARE_DIETRO = [(150, 62, 48), (104, 34, 40), (62, 18, 38)], [(94, 36, 40), (66, 22, 36), (42, 12, 32)]
CAMMINA = [(0, 11, TERRA, -14), (.1, 8, TERRA, 0), (.3, 0, TERRA, 0), (.5, -9, TERRA, 12), (.6, -12, TERRA-2, 34),
           (.72, -7, TERRA-7, 34), (.84, 3, TERRA-6, 10), (.94, 10, TERRA-3, -10), (1, 11, TERRA, -14)]
def gamba_saggio(t, anca, piede, dietro):
    x, y, g = piede
    r = math.radians(g)
    cav = (x-3+7*math.sin(r), y-7*math.cos(r))
    gin = ginocchio(anca, cav, 17, 16)
    t.arto([anca, gin, cav], [5.8, 4.4, 3.2], BRONZO_DIETRO if dietro else BRONZO)
    punta = (cav[0]+10*math.cos(r)-4*math.sin(r), cav[1]+10*math.sin(r)+4*math.cos(r))
    tallone = (cav[0]-1-3.5*math.sin(r), cav[1]+3.5*math.cos(r))
    t.arto([cav, tallone, punta], [3.4, 3, 2.2], CALZARE_DIETRO if dietro else CALZARE)
    ciuffo(t, gin[0]*.3+cav[0]*.7, gin[1]*.3+cav[1]*.7-5, 5, 4.4, 8, (gin[0]-cav[0])*.025)
def saggio_va(f, di_corsa):
    t, corpo = Tela(), Tela()
    seno, cose = math.sin(f*2*math.pi), math.cos(f*2*math.pi)
    passo, largo = (PASSO, 1.55) if di_corsa else (CAMMINA, 1.45)
    su = round(-4-1.8*math.cos((f-.42)*4*math.pi)) if di_corsa else round(-1.5-.8*math.cos(f*4*math.pi+math.pi))
    av = 3 if di_corsa else 1
    k = 1 if di_corsa else .55                       # ampiezza delle braccia
    base = (39, 64+su)
    def piede(u):
        x, y, g = misto(passo, u % 1)
        return (43 if di_corsa else 41)+x*largo, y+1-(TERRA-y)*(.25 if di_corsa else 0), g
    m1 = (59+av+7*k*cose, 58+su-3*k*cose)            # la mano lontana porta la lancia, quasi in piano
    g1 = (57+av+2*k*cose, 53+su)
    t.arto([(52+av, 42+su), g1], [3.8, 3.2], BRONZO_DIETRO)
    gamba_saggio(t, (base[0]+2, base[1]), piede(f+.5), True)
    lancia(t, (m1[0]-2, m1[1]), (-16 if di_corsa else -58)+3*seno, cose)
    t.arto([g1, m1], [3.2, 2.7], BRONZO_DIETRO)
    bracciale(t, g1, m1)
    t.arto([m1, (m1[0]+.6, m1[1])], [3.3, 3.3], BRONZO)
    t.incolla(ruota(A_PERIZOMA, 9*seno+(8 if di_corsa else 0), (48, 54)), 0, su)
    gamba_saggio(t, (base[0]-2, base[1]), piede(f), False)
    ciuffo(t, base[0]-4, base[1]-5, 5, 6, 9, -.2*cose-(.25 if di_corsa else 0))
    corpo.incolla(A_BUSTO2, 0, su)
    corpo.incolla(A_TESTA2, av*.4, su+(1 if abs(cose) < .4 else 0))
    t.im.alpha_composite(ruota(corpo.im, 9 if di_corsa else 3, (40+OX, 66+su+OY)))
    m2 = (24+av-13*k*cose, 62+su-5*k*abs(cose))      # la mano vicina va al contrario della gamba vicina
    g2 = (20+av-6*k*cose, 53+su)
    t.arto([(26+av*2, 42+su), g2, m2], [4.2, 3.5, 2.8], BRONZO)
    bracciale(t, g2, m2)
    t.arto([m2, (m2[0]+.6, m2[1])], [3.4, 3.4], BRONZO)
    girato = Image.new('RGBA', (W, H))
    girato.paste(t.im.transpose(Image.FLIP_LEFT_RIGHT), (2*OX+80-W, 0))
    return girato
fogli['amico_corre'] = [saggio_va(i/12, True) for i in range(12)]
fogli['amico_cammina'] = [saggio_va(i/12, False) for i in range(12)]
# ---- Jonny colpito e appeso al paracadute ------------------------------------
def inclina(im, gradi):                              # tutta la figura attorno ai piedi
    return ruota(im, gradi, (31+OX, TERRA+OY))
fogli['colpito'] = [
    inclina(figura(anca=(-3, -4), davanti=(12, 88, -26), dietro=(-6, TERRA, 0), busto=(-2, 0), testa=(-3, 0), vicino=((22, 50), (31, 42)), lontano=((49, 47), (58, 40)), sbatte=True), -15),
    inclina(figura(anca=(-3, -2), davanti=(12, 92, -14), dietro=(-9, TERRA, 0), busto=(-1, 0), testa=(-1, 1), vicino=((21, 54), (29, 51)), lontano=((48, 52), (56, 50)), sbatte=True), -9),
    figura(anca=(-1, 1), davanti=(9, TERRA, 0), dietro=(-10, TERRA, 0), testa=(1, 3), vicino=((17, 56), (17, 65)), lontano=((45, 57), (48, 64)), sbatte=True)]
fogli['colpito_aria'] = [
    inclina(figura(anca=(-1, -3), davanti=(16, 82, -34), dietro=(5, 88, -14), busto=(-2, 0), testa=(-3, 0), vicino=((22, 49), (31, 40)), lontano=((49, 46), (57, 37)), sbatte=True), -20)]
SU = dict(vicino=((17, 40), (19, 28)), lontano=((47, 39), (51, 27)))   # mani alle cinghie
fogli['paracadute'] = [figura(anca=(0, -4), davanti=(5+3*k, 97-abs(k), 12-10*k), dietro=(-5+3*k, 99, 26-10*k), testa=(0, -1), **SU) for k in (-1, 0, 1, 0)]
fogli['trascinato'] = [inclina(figura(anca=(-2, 2+k), davanti=(15+k, 91, -24), dietro=(6-k, 92, -18), testa=(1, 1), sbatte=k == 1,
                                      vicino=((17, 41), (15, 30)), lontano=((46, 41), (45, 29))), -20) for k in (0, 1)]
# Scatto (doppio tocco sulla freccia): falcata piu' lunga e busto in avanti
def scatto(i):
    p = corsa(i)
    for k in ('davanti', 'dietro'):
        x, y, g = p[k]
        p[k] = (x*1.35, y-(TERRA-y)*.25, g)
    f = math.cos(i/PASSI*2*math.pi)
    p.update(anca=(1, p['anca'][1]-1), testa=(3, 1), vicino=((14-6*f, 53), (18-16*f, 60-5*abs(f))), lontano=((45+6*f, 54), (51+9*f, 52-8*f)))
    return inclina(figura(**p), 11)
fogli['scatto'] = [scatto(i) for i in range(PASSI)]

# Scena 9: chino sul padre di Jana taglia le corde col coltello, avanti e indietro
def taglia_corde(k):
    a = 5*math.sin(k/6*2*math.pi)
    p = figura(anca=(3, 7), davanti=(15, TERRA, 0), dietro=(-9, TERRA, 0), busto=(3, 1), testa=(2, 1), vicino=((25, 53), (38+a, 50)), lontano=((48, 50), (60+a, 46)), sbatte=k == 4)
    t = Tela(); t.im = p
    x, y = 63+a, 53
    t.arto([(x, y), (x+3, y-2)], [2.2, 2], CUOIO+[CUOIO[1]] if len(CUOIO) < 3 else CUOIO)
    t.arto([(x+5, y-3), (x+17, y-9)], [1.9, .8], [(250, 252, 255), (196, 206, 222), (120, 130, 156)])
    return t.im
fogli['taglia'] = [taglia_corde(k) for k in range(6)]

# ---- La principessa Jana (scena 6): di fronte e di profilo verso sinistra --------
jana, jana_p = carica('jana.png'), carica('jana_profilo.png')
PELLE_J = [(255, 170, 116), (232, 124, 84), (148, 58, 58)]
J_SIN = ritaglia(jana, [(18, 27), (24, 27), (24, 37), (17, 45), (13, 51), (12, 59), (3, 59), (4, 50), (7, 42), (13, 34)])
J_DES = ritaglia(jana, [(45, 28), (50, 29), (53, 38), (60, 46), (64, 53), (64, 59), (56, 58), (54, 51), (47, 42)])
J_PIUME_S = ritaglia(jana, [(0, 2), (19, 2), (19, 21), (17, 27), (0, 27)])
J_PIUME_D = ritaglia(jana, [(47, 6), (64, 6), (64, 27), (55, 27), (47, 17)])
_sparsi = (J_SIN, J_DES, J_PIUME_S, J_PIUME_D)
J_RESTO = senza_briciole(pezzo(jana, lambda x, y: not any(p.getpixel((x, y))[3] for p in _sparsi)), 6)
J_TESTA, J_CORPO = pezzo(J_RESTO, lambda x, y: y < 27), pezzo(J_RESTO, lambda x, y: y >= 26)
def principessa(su=0, testa=0, vento=0, sin=0, des=0, chiusi=False, bocca=False):
    t = Tela()
    t.incolla(J_CORPO, 0, 0)
    if su:                                           # il petto sale, i piedi restano a terra
        t.incolla(pezzo(J_CORPO, lambda x, y: y < 46), 0, -su)
    y = testa-su
    t.incolla(ruota(J_PIUME_S, vento, (19, 15)), 0, y)
    t.incolla(ruota(J_PIUME_D, -vento, (47, 13)), 0, y)
    t.incolla(J_TESTA, 0, y)
    if chiusi:
        for a, b in ((25, 31), (36, 43)):
            for x in range(a, b):
                for v in range(13, 19):
                    t.punto(x, v+y, CONTORNO if v == 17 else PELLE_J[0])
    if bocca:
        for x in range(32, 35):
            t.punto(x, 21+y, (110, 24, 40)); t.punto(x, 22+y, (190, 70, 70))
    t.incolla(ruota(J_SIN, sin, (21, 30)), 0, -su)
    t.incolla(ruota(J_DES, des, (47, 31)), 0, -su)
    return t.im
fogli['jana'] = [principessa([0, 0, 1, 1, 1, 1, 0, 0][i], [0, 0, 0, 0, 1, 1, 1, 0][i], 5*math.sin(i/8*2*math.pi), 2*math.sin(i/8*2*math.pi), -2*math.sin(i/8*2*math.pi), i == 5) for i in range(8)]
fogli['jana_aiuto'] = [principessa(1 if i % 4 < 2 else 0, 0, 9*math.sin(i/8*4*math.pi), 128+16*math.sin(i/8*4*math.pi), -128+16*math.sin(i/8*4*math.pi), False, i % 4 < 3) for i in range(8)]
P_PIUME = ritaglia(jana_p, [(34, 2), (54, 2), (54, 25), (44, 27), (36, 16)])
P_RESTO = pezzo(jana_p, lambda x, y: not P_PIUME.getpixel((x, y))[3])
P_TESTA = ritaglia(P_RESTO, [(0, 0), (38, 0), (38, 18), (26, 20), (22, 24), (8, 24), (0, 16)])
P_CORPO = pezzo(P_RESTO, lambda x, y: not P_TESTA.getpixel((x, y))[3])
def profilo(testa, vento, gomito, mano, bocca):
    """Parla e indica col braccio lontano; disegnata 6 pixel piu' in basso, come nel gioco."""
    t = Tela()
    t.arto([(20, 36), gomito, mano], [3.4, 2.9, 2.2], [scurito for scurito in PELLE_J])
    t.arto([((gomito[0]+mano[0]*2)/3, (gomito[1]+mano[1]*2)/3), mano], [2.8, 2.6], CUOIO)
    t.arto([mano, (mano[0]-2.5, mano[1]-1)], [2.5, 1.6], PELLE_J)
    t.incolla(P_CORPO, 0, 6)
    t.incolla(ruota(P_PIUME, vento, (35, 13)), 0, 6+testa)
    t.incolla(P_TESTA, 0, 6+testa)
    if bocca:
        for x in (11, 12, 13):
            t.punto(x, 27+testa, (110, 24, 40)); t.punto(x, 28+testa, (190, 70, 70) if x > 11 else CONTORNO)
    return t.im
_g = [((10, 40), (2, 36)), ((10, 38), (1, 31)), ((11, 36), (3, 26)), ((11, 36), (2, 25)), ((11, 37), (2, 28)), ((10, 40), (2, 36)), ((11, 43), (3, 44)), ((11, 42), (3, 42))]
fogli['jana_parla'] = [profilo(1 if i in (2, 3, 6) else 0, 5*math.sin(i/8*2*math.pi), *_g[i], i % 3 != 1) for i in range(8)]
# ---- Scene 6-12: mani ai fianchi, esultanza, Jana in citta' e l'abbraccio ----------------------
fogli['fianchi'] = [figura(anca=(0, -5+s), davanti=(12, TERRA, 0), dietro=(-10, TERRA, 0), testa=(0, h), vicino=((11, 56), (23, 65)), lontano=((54, 54), (43, 65)), sbatte=i == 5)
                    for i, (s, h) in enumerate(((0, 0), (0, -1), (0, -1), (1, 0), (1, 0), (1, 0), (0, 0), (0, 0)))]
fogli['esulta'] = [figura(anca=(0, -5+s), davanti=(9+k, TERRA-p, 0), dietro=(-9-k, TERRA-p, 0), testa=(0, -1), vicino=((12, 46), (8, 30+b)), lontano=((55, 43), (62, 27+b)), sbatte=i == 1)
                   for i, (s, k, p, b) in enumerate(((4, 0, 0, 6), (1, 0, 0, 2), (-2, 1, 0, -2), (-1, 0, 0, -1), (1, 0, 0, 2), (3, 0, 0, 5)))]
citta = carica('jana_profilo2.png')                  # guarda a sinistra
C_PIUME = ritaglia(citta, [(34, 0), (54, 0), (54, 27), (45, 25), (37, 18), (34, 8)])
C_BRACCIO = ritaglia(citta, [(27, 33), (36, 33), (37, 42), (43, 44), (43, 57), (27, 58), (28, 44)])
C_TESTA = ritaglia(pezzo(citta, lambda x, y: not C_PIUME.getpixel((x, y))[3]), [(0, 0), (38, 0), (38, 18), (28, 22), (22, 22), (8, 22), (0, 18)])
_tolti = (C_PIUME, C_BRACCIO, C_TESTA)
C_RESTO = pezzo(citta, lambda x, y: not any(p.getpixel((x, y))[3] for p in _tolti))
C_BUSTO, C_GAMBE = pezzo(C_RESTO, lambda x, y: y < 58), pezzo(C_RESTO, lambda x, y: y >= 52)
PELLE_C = [(232, 140, 84), (196, 104, 62), (120, 54, 46)]
def cittadina(testa=0, vento=0, su=0, braccio_=None, bocca=False, gambe=None):
    """Jana nel costume della citta'; braccio_ = gomito e mano, gambe = fase della corsa."""
    t = Tela()
    if gambe is None:
        t.incolla(C_GAMBE, 0, 5)
    else:                                            # si corre verso sinistra: gambe disegnate e poi specchiate
        g = Tela()
        for d in (.5, 0):
            x, y, a = misto(PASSO, (gambe+d) % 1)
            gamba_nuda(g, (28+d*3, 62+su), (30+x*1.15, y+1, a), d > 0)
        t.im.alpha_composite(g.im.transpose(Image.FLIP_LEFT_RIGHT).crop((W-1-55-2*OX, 0, W, H)))
    y = 5+su
    t.incolla(C_BUSTO, 0, y)
    t.incolla(ruota(C_PIUME, vento, (35, 11)), 0, y+testa)
    t.incolla(C_TESTA, 0, y+testa)
    if bocca:
        for x in (12, 13, 14):
            t.punto(x, 18+y+testa, (110, 24, 40)); t.punto(x, 19+y+testa, (196, 84, 70))
    if braccio_ is None:
        t.incolla(C_BRACCIO, 0, y)
    else:
        go, ma = [(a, b+su) for a, b in braccio_]
        t.arto([(31, 38+su), go, ma], [3.3, 2.8, 2.2], PELLE_C)
        t.arto([(go[0]*.3+ma[0]*.7, go[1]*.3+ma[1]*.7), ma], [2.7, 2.4], [(240, 250, 230), (96, 200, 170), (40, 110, 100)])
        t.arto([ma, (ma[0]-1, ma[1]-1)], [2.6, 2.2], PELLE_C)
    return t.im
def _onda(i, n=8, f=0.):
    return math.sin((i/n+f)*2*math.pi)
fogli['citta'] = [cittadina(1 if i in (4, 5, 6) else 0, 5*_onda(i)) for i in range(8)]
_c = [((19, 47), (9, 42)), ((18, 45), (8, 36)), ((19, 43), (10, 30)), ((19, 44), (9, 33)), ((20, 47), (11, 45)), ((21, 48), (14, 48)), ((20, 47), (10, 44)), ((19, 45), (8, 38))]
fogli['citta_parla'] = [cittadina(1 if i in (2, 3, 6) else 0, 5*_onda(i), 0, _c[i], i % 3 != 1) for i in range(8)]
fogli['citta_festa'] = [cittadina(-1, 9*_onda(i, 6), s, ((39, 28), (34+3*(i % 2), 10+2*(i % 2))), True) for i, s in enumerate((0, -1, -2, -2, -1, 0))]
fogli['citta_corre'] = [cittadina(0, 8+6*_onda(i, 12), round(-2-1.6*math.cos((i/12-.42)*4*math.pi)), ((16, 38), (4, 34+2*(i % 3))), True, i/12) for i in range(12)]
def abbraccio(i):
    """Jana appoggia la testa sulla spalla di Jonny, che la stringe."""
    s = [0, 0, 1, 1, 1, 0][i]
    t = Tela()
    t.im = figura(anca=(0, -5+s), davanti=(9, TERRA, 0), dietro=(-9, TERRA, 0), testa=(-2, 0), vicino=((24, 54), (36, 56)), lontano=((52, 52), (62, 52)), sbatte=True)
    j = Tela()
    for im, a, p in ((C_GAMBE, 0, (0, 0)), (C_BUSTO, 0, (0, 0)), (C_PIUME, 4*_onda(i, 6), (35, 11)), (C_TESTA, 0, (0, 0))):
        j.incolla(ruota(im, a, p) if a else im, 0, 0)
    for x in range(8, 14):                           # occhi chiusi
        if C_TESTA.getpixel((x, 14))[3]:
            j.punto(x, 13, PELLE_C[0]); j.punto(x, 14, CONTORNO)
    t.im.alpha_composite(inclina(j.im, -4), (33, 5))
    y = -5+s
    t.incolla(TESTA, -4, y)
    for x in range(37, 44):                          # anche lui chiude gli occhi
        for v in range(32, 38):
            c = TESTA.getpixel((x, v))
            if c[2] > c[0]-12:
                t.punto(x-4, v+y, CONTORNO if v == 35 else (240, 164, 114))
    t.arto([(60, 44+s), (45, 46+s), (29, 50+s)], [3.3, 2.8, 2.3], PELLE_C)          # il braccio di lei sulle spalle
    t.arto([(34, 48+s), (30, 50+s)], [2.7, 2.4], [(240, 250, 230), (96, 200, 170), (40, 110, 100)])
    t.arto([(20, 52+s), (38, 60+s), (61, 57+s)], [3.6, 2.8, 2.4], PELLE)             # quello di lui sulla schiena
    t.arto([(20, 51+s), (32, 57+s)], [4, 3.6], CAMICIA)
    t.arto([(61, 57+s), (63, 56+s)], [3, 2.8], PELLE)
    return t.im
fogli['abbraccio'] = [abbraccio(i) for i in range(6)]
def salva(fogli, colonne, nome, variabile):
    """Scrive il foglio PNG e restituisce la riga JavaScript con l'indice."""
    tutti = [im for k in fogli.values() for im in k]
    foglio = Image.new('RGBA', (colonne*W, -(-len(tutti)//colonne)*H))
    for i, im in enumerate(tutti):
        foglio.paste(im, (i % colonne*W, i//colonne*H))
    foglio.save(assets/nome, optimize=True)
    indice, n = {}, 0
    for k, v in fogli.items():
        indice[k] = [n, len(v)]
        n += len(v)
    print(nome, len(tutti), foglio.size, (assets/nome).stat().st_size)
    return f'const {variabile}={json.dumps(dict(foglio=nome, w=W, h=H, ox=OX, oy=OY, colonne=colonne, serie=indice))};\n'
# ---- Jonny nella canoa: pagaia a destra e a sinistra, colpo di pagaia, esultanza ----
# Le gambe non servono: le copre lo scafo. "rema_d" e' la parte che passa davanti alla canoa.
REMO, PALA = [(240, 196, 128), (196, 122, 62), (126, 70, 42)], [(232, 116, 78), (190, 62, 46), (122, 36, 40)]
def remo(t, centro, gradi):
    """gradi: 0 = pala in basso, 90 = in avanti, 180 = in alto. Restituisce i punti dell'asta."""
    r = math.radians(gradi)
    p = lambda u: (centro[0]+u*math.sin(r), centro[1]+u*math.cos(r))
    t.arto([p(-24), p(24)], [1.3, 1.3], REMO)
    t.arto([p(-25), p(-23)], [2.2, 2.2], REMO)
    t.arto([p(24), p(29), p(38)], [1.8, 3.8, 3.4], PALA)
    return p
def in_canoa(centro, gradi, davanti, busto=(0, 0), testa=(0, 0), alta=-20, bassa=-1, sbatte=False):
    """davanti: la pagaia sta fra Jonny e chi guarda."""
    f, d = Tela(), Tela()
    bx, by = busto
    r = d if davanti else f
    p = remo(r, (centro[0]+bx*.6, centro[1]+by), gradi) if not davanti else (lambda u: (centro[0]+bx*.6+u*math.sin(math.radians(gradi)), centro[1]+by+u*math.cos(math.radians(gradi))))
    lontana, vicina = (p(alta), p(bassa)) if davanti else (p(bassa), p(alta))
    def piega(sp, ma, giu):                          # il gomito scende verso il basso
        return (sp[0]+ma[0])/2+(1 if ma[0] > sp[0] else -1), (sp[1]+ma[1])/2+giu
    sl, sv = (39+bx, 50+by), (18+bx, 54+by)
    braccio(f, sl, piega(sl, lontana, 4), lontana)
    f.incolla(BUSTO, bx, by)
    hx, hy = bx+testa[0], by+testa[1]
    f.incolla(TESTA, hx, hy)
    if sbatte:
        for x in range(37, 44):
            for y in range(32, 38):
                c = TESTA.getpixel((x, y))
                if c[2] > c[0]-12:
                    f.punto(x+hx, y+hy, CONTORNO if y == 35 else (240, 164, 114))
    if davanti:
        remo(d, (centro[0]+bx*.6, centro[1]+by), gradi)
        d.arto([lontana, (lontana[0]+.6, lontana[1]+.6)], [3.1, 3.1], PELLE)
    g = piega(sv, vicina, 5)
    d.arto([g, vicina], [2.7, 2.4], PELLE); d.arto([vicina, (vicina[0]+.6, vicina[1]+.6)], [3.1, 3.1], PELLE)
    return f.im, d.im
fogli['rema'], fogli['rema_d'] = [], []
for i in range(16):
    lato, k = i < 8, i % 8
    if k < 6:                                        # la pala entra davanti e viene tirata indietro
        q = k/5
        gradi, cx, cy, avanti = 40-84*q, 47-13*q, 63-1.5*math.sin(q*math.pi), 4-7*q
    else:                                            # la pala esce e passa dall'altra parte
        q = (k-5)/3
        gradi, cx, cy, avanti = -44+84*q, 34+13*q, 63-15*math.sin(q*math.pi), -3+7*q
    a, b = in_canoa((cx+(0 if lato else 7), cy-(0 if lato else 3)), gradi, lato, (avanti, abs(avanti)*.25), (avanti*.25, 0))
    fogli['rema'].append(a); fogli['rema_d'].append(b)
def unito(*a, **k):
    f, d = in_canoa(*a, **k); f.alpha_composite(d); return f
fogli['rema_fermo'] = [unito((45, 61), 78, True, (0, su), (0, 1 if i in (4, 5, 6) and not su else 0), -16, 6, i == 2) for i, su in enumerate((0, 0, 0, 1, 1, 1, 1, 0))]
fogli['rema_colpo'] = [unito((c, y), g, True, (b, 0), (b*.3, 0), -18, -4) for c, y, g, b in ((28, 34, 212, -4), (36, 30, 176, -2), (48, 38, 128, 3), (54, 50, 92, 5), (52, 58, 62, 4))]
fogli['rema_festa'] = [unito((35, y), 90, True, (0, s), (0, -1), -11, 11) for y, s in ((8, 0), (5, -1), (3, -2), (5, -1))]

fogli['rema_para'] = [unito((c, y), g, True, (b, 0), (b*.4, 0), -17, 9) for c, y, g, b in ((44, 50, 130, 0), (50, 40, 166, 2), (45, 41, 160, -2))]

# ---- Tirato su dalla frusta (torre.js): braccio disteso in alto, gambe nel vuoto. La mano sta in 55,17 ----
fogli['tira'] = [figura(anca=(0, -3), davanti=(a, b, c), dietro=(d, e, f), testa=(0, -1), vicino=((15, 58), (9, 66+k)), lontano=((49, 34), (55, 17)))
                 for a, b, c, d, e, f, k in ((8, 90, -10, -8, 94, 30, 0), (11, 86, -4, -10, 92, 44, -2), (6, 93, 6, -6, 97, 34, 1), (1, 97, 14, -9, 95, 40, 2))]

# ---- Frusta con la pietra (frusta.js): S tenuto la fa girare sopra la testa, poi la schianta a terra ----
GIRA = [((49, 36), (53, 14), []), ((50, 36), (58, 16), []), ((49, 37), (55, 19), []), ((48, 36), (50, 16), [])]
IN_GUARDIA = dict(anca=(0, -4), davanti=(13, TERRA, 0), dietro=(-12, TERRA, 0), vicino=((15, 55), (8, 61)))
SCHIANTA = [
    dict(anca=(-1, -4), davanti=(11, TERRA-3, -10), dietro=(-13, TERRA, 0), busto=(-4, 0), testa=(0, -1), vicino=((17, 57), (13, 66)), sferza=((41, 33), (31, 15), [])),
    dict(anca=(0, -3), davanti=(14, TERRA, 0), dietro=(-13, TERRA, 6), busto=(1, 0), testa=(1, 0), vicino=((14, 54), (6, 58)), sferza=((51, 40), (61, 22), [])),
    dict(anca=(2, 5), davanti=(17, TERRA, 0), dietro=(-15, TERRA, 16), busto=(5, 1), testa=(2, 2), vicino=((14, 52), (5, 48)), sferza=((50, 56), (60, 65), [])),
    dict(anca=(1, 3), davanti=(16, TERRA, 0), dietro=(-14, TERRA, 8), busto=(3, 0), testa=(1, 1), vicino=((15, 54), (7, 54)), sferza=((49, 56), (58, 62), [])),
]
pose = {'gira': [dict(**IN_GUARDIA, sferza=s) for s in GIRA],
        'corsa_gira': [dict(**corsa(i), sferza=GIRA[i % 4]) for i in range(PASSI)],
        'salto_gira': [dict(**p, sferza=GIRA[n % 4]) for n, p in enumerate(SALTO)],
        'schianta': SCHIANTA,
        'salto_schianta': [dict(**p, sferza=((51, 55), (60, 63), [])) for p in SALTO]}
for k, v in pose.items():
    fogli[k] = [figura(**p) for p in v]
# ---- Fendente col machete (machete.js): dietro la spalla, in alto, davanti, fino in fondo, ritorno. La lama la disegna il gioco.
MACHETE = [
    dict(anca=(-1, -4), davanti=(11, TERRA, 0), dietro=(-12, TERRA, 0), busto=(-3, 0), testa=(0, 0), vicino=((17, 56), (13, 65)), sferza=((43, 36), (33, 20), [])),
    dict(anca=(0, -4), davanti=(13, TERRA, 0), dietro=(-12, TERRA, 4), busto=(0, 0), testa=(1, 0), vicino=((15, 54), (7, 59)), sferza=((50, 38), (57, 20), [])),
    dict(anca=(2, -2), davanti=(16, TERRA, 0), dietro=(-14, TERRA, 12), busto=(4, 0), testa=(1, 1), vicino=((14, 53), (5, 52)), sferza=((51, 48), (62, 45), [])),
    dict(anca=(2, 0), davanti=(16, TERRA, 0), dietro=(-14, TERRA, 14), busto=(5, 1), testa=(1, 2), vicino=((14, 52), (5, 48)), sferza=((49, 56), (57, 65), [])),
    dict(anca=(0, -4), davanti=(12, TERRA, 0), dietro=(-11, TERRA, 0), busto=(1, 0), testa=(0, 0), vicino=((16, 55), (11, 62)), sferza=((46, 56), (54, 60), [])),
]
pose['machete'] = MACHETE; fogli['machete'] = [figura(**p) for p in MACHETE]
for n, p in enumerate(MACHETE):
    pose[f'salto_machete{n}'] = [dict(**q, sferza=p['sferza']) for q in SALTO]
    fogli[f'salto_machete{n}'] = [figura(**q) for q in pose[f'salto_machete{n}']]
# ---- Balestra imbracciata (alba.js): 0 dritta, 1 a 30 gradi, 2 a 60. Il gioco la disegna fra il corpo e il braccio vicino ("_d").
ARCO = [((48, 61), (60, 57), (38, 54)), ((49, 54), (58, 44), (38, 51)), ((47, 46), (50, 34), (37, 49))]   # gomito e mano lontani, mano sul grilletto
grilletto = {}
def in_mira(nome, passi):
    for n, (gomito, lontana, tiro) in enumerate(ARCO):
        corpo, sopra = [], []
        for p in passi:
            p = {**p, 'vicino': None}; p.pop('lontano', None); corpo.append(figura(**p, sferza=(gomito, lontana, [])))
            t = Tela(); (ax, ay), (bx, by) = p['anca'], p.get('busto', (0, 0)); m = [(x+ax+bx, y+ay+by) for x, y in ((18, 55), (25, 61), tiro)]
            t.arto(m, [2.7, 2.6, 2.4], PELLE); t.arto([m[2], (m[2][0]+.6, m[2][1]+.6)], [3.1, 3.1], PELLE); sopra.append(t.im)
        fogli[f'{nome}{n}'], fogli[f'{nome}{n}_d'] = corpo, sopra; grilletto[f'{nome}{n}'] = [spostato(p, tiro) for p in passi]
def spostato(p, punto):                              # segue anca e busto, come in figura()
    (ax, ay), (bx, by) = p['anca'], p.get('busto', (0, 0))
    return [round(ax+bx+punto[0]), round(ay+by+punto[1])]
# ---- Fucile dei soldati (baratti.js): calcio alla spalla, guancia sul legno. 0 vampa, 1 rinculo, 2 torna giu', 3 tira l'otturatore, 4 mira.
LEGNO, ACCIAIO = [(214, 138, 74), (164, 92, 48), (104, 54, 38)], [(206, 214, 226), (128, 138, 160), (70, 76, 100)]
def fucile(aperto=False):
    """Il fucile da solo: calcio in 0, bocca in 74, asse della canna sulla riga 0. Restituisce l'immagine e il suo punto 0,0."""
    im, ox, oy = Image.new('RGBA', (84, 26)), 4, 7
    def riga(x, y0, y1, tinte):                      # una colonna di pixel, dal chiaro in alto allo scuro in basso
        for y in range(y0, y1+1):
            q = (y-y0)/max(1, y1-y0)
            im.putpixel((x+ox, y+oy), tuple(tinte[0 if q < .3 else 1 if q < .75 else 2])+(255,))
    for x in range(0, 20): riga(x, round(1.6-x*.05), round(11-x*.27), LEGNO)      # calcio
    for x in range(20, 28): riga(x, 0, 5 if x < 25 else 4, LEGNO)                 # impugnatura
    for x in range(28, 57): riga(x, 1, 4 if x < 50 else 3, LEGNO)                 # astina
    for x in (0, 1): riga(x, 2, 11, ACCIAIO)                                      # calciolo
    for x in range(25, 39): riga(x, -2, 1, ACCIAIO)                               # castello
    for x in range(39, 74): riga(x, -1, 0, ACCIAIO)                               # canna
    for x in (45, 46, 56, 57): riga(x, -1, 4 if x < 50 else 3, ACCIAIO)           # fascette
    for x, y in ((38, -3), (37, -3), (71, -2), (71, -3)): riga(x, y, y, ACCIAIO[2:]*3)
    for x, y in ((27, 6), (27, 7), (28, 8), (29, 8), (30, 8), (31, 8), (32, 7), (32, 6), (32, 5)): riga(x, y, y, ACCIAIO[1:]*2)
    if aperto:
        for x in range(17, 25): riga(x, -2, -1, ACCIAIO)
    a = im.getchannel('A'); orlo = Image.new('L', im.size)
    for dx, dy in ((0, 1), (1, 0), (0, -1), (-1, 0)):
        orlo.paste(255, (dx, dy), a)
    f = Image.new('RGBA', im.size, CONTORNO); f.putalpha(orlo); f.alpha_composite(im)
    return f, (ox, oy)
# arretra, alza (gradi), busto indietro, otturatore aperto, mano destra (sul fucile: 26,5 l'impugnatura)
IMBRACCIA = [(4, -3, -1, False, (26, 5)), (6, -9, -3, False, (26, 5)), (2, -4, -1, False, (26, 5)), (0, 2, 0, True, (19, 0)), (0, 0, 0, False, (26, 5))]
def col_fucile(p, n):
    dietro, gradi, schiena, aperto, tiro = IMBRACCIA[n]
    p = {k: v for k, v in p.items() if k not in ('lontano', 'vicino')}
    (ax, ay), (bx, by), (tx, ty) = p['anca'], p.get('busto', (0, 0)), p.get('testa', (0, 0))
    p['busto'] = (bx+schiena, by); X, Y = ax+bx+schiena, ay+by
    cx, cy, r = 25-dietro+X, 47+Y, math.radians(gradi)
    def sul(x, y): return cx+x*math.cos(r)-y*math.sin(r), cy+x*math.sin(r)+y*math.cos(r)
    sin, des = sul(43, 6), sul(*tiro)
    t = Tela(); t.im = figura(**{**p, 'testa': (tx+2, ty+2)}, vicino=None, sferza=((53, 61), (sin[0]-X, sin[1]-Y), []))
    f, (ox, oy) = fucile(aperto); s = Image.new('RGBA', (200, 200)); s.alpha_composite(f, (100-ox, 100-oy))
    t.incolla(ruota(s, gradi, (100, 100)), cx-100, cy-100)
    for i in range(3):                               # le dita della mano davanti chiudono sul legno
        x, y = sul(40.5+2.4*i, 3.6)
        for j in range(3): t.punto(x, y+j, PELLE[0 if j < 1 else 1]); t.punto(x+1, y+j, PELLE[1 if j < 2 else 2])
    g = (27+X-dietro*.4, 60+Y) if not aperto else (22+X, 58+Y)
    t.arto([(18+X, 53+Y), g, des], [2.8, 2.7, 2.4], PELLE); t.arto([des, (des[0]+.6, des[1]+.6)], [3.1, 3.1], PELLE)
    return t.im, [round(v) for v in sul(75, 0)]
armati, bocca = {}, {}                              # foglio a parte: quello di Jonny e' gia' alto quasi 8192, il limite di molti telefoni
def imbraccia(nome, passi):
    for n in range(len(IMBRACCIA)):
        fatti = [col_fucile(p, n) for p in passi]
        armati[f'{nome}{n}'] = [im for im, _ in fatti]; bocca[f'{nome}{n}'] = [b for _, b in fatti]
# ---- Scena 3 (capanna.js): di spalle sposta il quadro, poi gira la manovella dell'ingranaggio (centro 64,8; raggio 11).
def alla_manovella(i):
    a = i/8*2*math.pi
    return dritto(.5+.5*math.sin(a), True, False, mani=((8, 34), (64+11*math.cos(a), 8+11*math.sin(a))), piega=1.6*math.cos(a))
fogli['sposta_quadro'] = [dritto(.3*i, True, False, mani=((26-7*i, 18+4*i), (58-9*i, 16+4*i)), piega=1.5-1.5*i) for i in range(4)]
fogli['manovella'] = [alla_manovella(i) for i in range(8)]
# Dove sta la mano nelle pose nuove, e dove finisce la frusta in quelle di prima (li' va la pietra).
mani = {k: [spostato(p, p['sferza'][1]) for p in v] for k, v in pose.items()}
in_mira('arco', [IN_GUARDIA, {**IN_GUARDIA, 'busto': (-3, 0)}]); in_mira('corsa_arco', [corsa(i) for i in range(PASSI)]); in_mira('salto_arco', SALTO)
mani.update(grilletto)
imbraccia('fucile', [IN_GUARDIA]); imbraccia('corsa_fucile', [corsa(i) for i in range(PASSI)]); imbraccia('salto_fucile', SALTO)
mani.update(bocca)                                   # qui "la mano" e' la bocca della canna
_solo = Tela(); _solo.incolla(fucile()[0], 34-41, 50-9); armati['fucile_solo'] = [_solo.im]   # buttato via: gira attorno a 34,50
punte = {'frusta': [spostato({**MIRA, 'busto': ([-2, -2, 0, 2, 2, 0][n], 0)}, f[2][-1]) for n, f in enumerate(FRUSTA)]}
for n, f in enumerate(FRUSTA):
    punte[f'corsa_frusta{n}'] = [spostato(corsa(i), f[2][-1]) for i in range(PASSI)]
    punte[f'salto_frusta{n}'] = [spostato(p, f[2][-1]) for p in SALTO]

righe = salva(fogli, 12, 'jonny_animazioni.png', 'ANIM')
righe += salva(armati, 12, 'jonny_fucile.png', 'ANIM_FUCILE')
righe += f'const MANI={json.dumps(mani)},PUNTE={json.dumps(punte)};\n'

# ==== Serpente (scena 0) e scimmia (scena 1): celle piu' grandi, guardano a sinistra
W, H, OX, OY = 200, 176, 45, 48
animali = {}
serpente = carica('mostro_serpente.png')
def _tieni(x, y):                                    # via l'anello grigio e gli schizzi isolati
    return not (x < 29 and 42 < y < 63) and not (x < 12 and y > 62) and not (x < 24 and y < 32) and not (x < 34 and 31 < y < 41)
serpente = senza_briciole(pezzo(serpente, _tieni), 14)
MASCELLA = ritaglia(serpente, [(31, 27), (44, 24), (47, 30), (43, 44), (30, 46)])
CRANIO = ritaglia(serpente, [(22, 9), (34, 4), (50, 3), (50, 26), (44, 26), (32, 27), (32, 34), (22, 34)])
RESTO = pezzo(serpente, lambda x, y: not MASCELLA.getpixel((x, y))[3] and not CRANIO.getpixel((x, y))[3])
def striscia(f, morso=0., apre=0.):
    """f fase dell'ondulazione; morso sposta collo e testa in avanti; apre la mascella."""
    t = Tela()
    w = 2*math.pi*f
    def sposta(x, y):
        su = max(0, min(1, (66-y)/50))               # quanto il collo e' libero di muoversi
        dx = su*(3.2*math.sin(w+y*.05)-morso*16*su)
        dy = su*(1.6*math.cos(w)+morso*7)
        if y > 56:                                   # spire: onda che scorre lungo il corpo
            k = min(1, (y-56)/12)
            dx += k*1.3*math.sin(w+x*.09)
            dy += k*1.5*math.sin(w-x*.11)*(1 if y < 90 else .4)
        return dx, dy
    for y in range(-24, 112):
        for x in range(-34, 114):
            dx, dy = sposta(x, y)
            dx, dy = sposta(x-dx, y-dy)
            sx, sy = round(x-dx), round(y-dy)
            if 0 <= sx < 100 and 0 <= sy < 100:
                c = RESTO.getpixel((sx, sy))
                if c[3]:
                    t.punto(x, y, c)
    hx, hy = sposta(44, 16)
    if .1 < f % 1 < .55 and not morso:               # lingua biforcuta che guizza
        lung = 15*math.sin((f-.1)/.45*math.pi)
        for k in range(int(lung)):
            y = 33+math.sin(k*.5+w*2)*1.4
            t.punto(33-k+hx, y+hy, (196, 40, 66)); t.punto(33-k+hx, y+1+hy, (110, 18, 44))
            if k > lung-4:
                t.punto(33-k+hx, y+hy-(k-lung+4), (196, 40, 66)); t.punto(33-k+hx, y+hy+(k-lung+4), (196, 40, 66))
    t.incolla(ruota(MASCELLA, -apre, (45, 26)), hx, hy)
    t.incolla(ruota(CRANIO, apre*.55, (47, 22)), hx, hy)
    if math.sin(w) > .3 or morso:                    # occhio acceso
        for i, j in ((38, 16), (39, 16), (38, 17), (39, 17), (40, 17), (39, 18)):
            t.punto(i+hx, j+hy, (214, 255, 190))
    return t.im
animali['serpente'] = [striscia(i/16, 0, 5*max(0, math.sin(i/16*4*math.pi))) for i in range(16)]
animali['serpente_morde'] = [striscia(f, m, a) for f, m, a in ((0, -.35, 8), (.05, -.5, 16), (.1, .5, 22), (.15, 1, 20), (.2, .8, 2), (.25, .3, 0))]

scimmia, roccia = carica('mostro_scimmia.png'), carica('roccia.png')
PELO = [(66, 78, 124), (28, 32, 78), (10, 12, 48)]
PELO_DIETRO = [(40, 46, 88), (18, 20, 58), (6, 8, 36)]
PELLE_S = [(255, 200, 98), (240, 116, 34), (156, 26, 54)]
M_TESTA = senza_briciole(ritaglia(scimmia, [(18, 14), (27, 5), (39, 4), (42, 10), (47, 10), (50, 18), (48, 28), (42, 30), (43, 38), (42, 51), (31, 52), (24, 45), (23, 36), (16, 31)]))
M_PETTO = senza_briciole(ritaglia(scimmia, [(44, 30), (56, 32), (56, 62), (51, 77), (47, 74), (40, 62), (32, 56), (30, 51), (42, 51)]))
def mano(t, x, y, dietro=False, r=5):
    t.arto([(x, y), (x-1, y+1)], [r, r], PELLE_S)
    for k in (-2, 0, 2):                             # dita
        t.punto(x-r+1, y+k, PELLE_S[2]); t.punto(x-r+2, y+k, PELLE_S[2])
def scim(corpo=(0, 0), testa=(0, 0), piedi=((34, 0), (68, 0)), mani=((22, 74), (74, 72)), gomiti=((24, 60), (70, 58)), coda=0., sasso=None, inclina=0):
    """piedi = (x, sollevamento dal suolo); si guarda a sinistra, suolo a y=115."""
    t = Tela()
    bx, by = corpo
    c = lambda k: math.sin(coda*2*math.pi+k)
    t.arto([(58+bx, 76+by), (74+bx, 84+by+c(0)), (88+bx+c(.6)*2, 72+by+c(.6)*2), (92+bx+c(1.2)*4, 54+by+c(1.2)*2), (84+bx+c(1.8)*6, 41+by+c(1.8)*3)],
           [5, 4.6, 4.2, 3.8, 3.4], PELO_DIETRO)
    t.arto([(84+bx+c(1.8)*6, 41+by+c(1.8)*3), (75+bx+c(2.4)*7, 42+by+c(2.4)*3), (75+bx+c(2.6)*7, 49+by+c(2.6)*3)], [3.4, 3, 2.6], PELLE_S)
    def gamba_s(anca, p, dietro):
        x, su = p
        cav = (x+3, 110-su)
        dx, dy = cav[0]-anca[0], cav[1]-anca[1]
        d = min(math.hypot(dx, dy), 41)
        a = math.atan2(dy, dx)+math.acos(max(-1, min(1, d/42)))   # ginocchio verso sinistra
        gin = (anca[0]+21*math.cos(a), anca[1]+21*math.sin(a))
        t.arto([anca, gin, cav], [9, 6.8, 4.6], PELO_DIETRO if dietro else PELO)
        t.arto([(cav[0], 111-su), (cav[0]-11, 112-su)], [3.8, 3], PELLE_S)
        for k in (-12, -9, -6):
            t.punto(cav[0]+k, 113-su, PELLE_S[2])
    def braccio_s(spalla, g, m, dietro):
        t.arto([spalla, g, m], [7.4, 6, 4.8], PELO_DIETRO if dietro else PELO)
        mano(t, m[0], m[1]+2, dietro)
    gamba_s((57+bx, 80+by), piedi[1], True)
    braccio_s((57+bx, 42+by), (gomiti[1][0]+bx, gomiti[1][1]+by), (mani[1][0]+bx, mani[1][1]+by), True)
    t.arto([(49+bx-inclina, 42+by), (52+bx, 76+by)], [13, 11.5], PELO)
    t.incolla(M_PETTO, bx-inclina*.6, by)
    gamba_s((46+bx, 80+by), piedi[0], False)
    if sasso:
        t.incolla(roccia, sasso[0]+bx-20, sasso[1]+by-20)
    t.incolla(M_TESTA, bx+testa[0]-inclina, by+testa[1])
    braccio_s((40+bx-inclina, 46+by), (gomiti[0][0]+bx, gomiti[0][1]+by), (mani[0][0]+bx, mani[0][1]+by), False)
    return t.im
animali['scimmia'] = [scim((0, 4+1.6*math.sin(i/8*2*math.pi)), (0, 1.2*math.sin(i/8*2*math.pi-.8)), coda=i/8,
                           mani=((20, 76+math.sin(i/8*2*math.pi)), (72, 74)), gomiti=((22, 60), (72, 58))) for i in range(8)]
animali['scimmia_petto'] = [scim((0, 1), (0, -3 if i % 2 else -2), coda=i/4,
                                 mani=((38, 54), (76, 36)) if i < 2 else ((14, 38), (54, 54)), gomiti=((20, 60), (76, 52)) if i < 2 else ((18, 54), (66, 58))) for i in range(4)]
animali['scimmia_carica'] = [
    scim((2, 7), (0, 3), coda=.1, mani=((18, 98), (40, 100)), gomiti=((18, 78), (44, 80)), sasso=(28, 98)),
    scim((3, 5), (0, 1), coda=.3, mani=((18, 40), (56, 36)), gomiti=((16, 58), (68, 50)), sasso=(34, 26)),
    scim((5, 3), (1, -1), coda=.5, mani=((30, 2), (62, 2)), gomiti=((20, 24), (72, 22)), sasso=(46, -12), inclina=-3)]
animali['scimmia_lancia'] = [
    scim((-3, 4), (0, 1), coda=.6, mani=((-4, 26), (20, 20)), gomiti=((16, 30), (42, 24)), inclina=5),
    scim((-4, 8), (0, 4), coda=.8, mani=((-2, 62), (20, 64)), gomiti=((14, 52), (40, 56)), inclina=7),
    scim((-1, 6), (0, 2), coda=.95, mani=((14, 76), (66, 74)), gomiti=((18, 60), (70, 58)), inclina=2)]
animali['scimmia_salta'] = [
    scim((0, 13), (0, 3), coda=.2, mani=((24, 84), (80, 80)), gomiti=((20, 66), (74, 64))),
    scim((0, 0), (0, -2), ((40, 2), (72, 8)), ((12, 14), (82, 14)), ((18, 34), (76, 32)), .4),
    scim((0, 0), (0, 0), ((26, 22), (66, 20)), ((8, 34), (90, 32)), ((18, 46), (78, 46)), .6),
    scim((0, 0), (0, 2), ((32, 8), (70, 4)), ((6, 26), (92, 24)), ((16, 40), (78, 38)), .8)]
# ---- Pipistrelli della grotta (scena 7), 80x80 ----------------------------------
pipi = carica('mostro_pipistrello_destra.png').resize((80, 80), Image.NEAREST)
_k = lambda *punti: [(x*4/3, y*4/3) for x, y in punti]
B_ALA_S = senza_briciole(ritaglia(pipi, _k((0, 7), (19, 7), (22, 20), (28, 24), (25, 34), (14, 40), (6, 46), (0, 46))), 14)
B_ALA_D = senza_briciole(ritaglia(pipi, _k((45, 7), (59, 7), (59, 46), (50, 42), (42, 36), (36, 32), (35, 24), (40, 20))), 14)
B_CORPO = senza_briciole(ritaglia(pipi, _k((21, 0), (43, 0), (41, 18), (37, 24), (38, 38), (47, 42), (46, 58), (18, 58), (18, 42), (26, 38), (26, 24), (22, 18))), 14)
def stringi(im, k, perno):                           # ala piu' stretta, attaccata alla spalla
    g = im.resize((max(1, round(80*k)), 80), Image.NEAREST)
    out = Image.new('RGBA', (160, 160))
    out.alpha_composite(g, (40+round(perno*(1-k)), 40))
    return out.crop((40, 40, 120, 120))
def pipistrello(ala, k=1., giro=0., dorme=False, su=0):
    t = Tela()
    t.incolla(ruota(stringi(B_ALA_S, k, 35), ala, (35, 32)), 0, su)
    t.incolla(ruota(stringi(B_ALA_D, k, 47), -ala, (47, 32)), 0, su)
    c = B_CORPO.copy()
    if dorme:
        for y in range(16, 26):
            for x in range(80):
                r, g, b, a = c.getpixel((x, y))
                if a and r > 150 and g < 90:
                    c.putpixel((x, y), CONTORNO)
    t.incolla(c, 0, su)
    im = t.im
    if giro:
        im = ruota(im, giro, (40+OX, 36+OY))
    return im
animali['pipistrello'] = [pipistrello(34*math.cos(i/8*2*math.pi), 1-.28*max(0, math.sin(i/8*2*math.pi)), 0, False, round(-4*math.sin(i/8*2*math.pi))) for i in range(8)]
animali['pipistrello_picchia'] = [pipistrello(a, .7, 24) for a in (52, 58)]
animali['pipistrello_dorme'] = [pipistrello(-34-s, .42, 180, True) for s in (0, 3)]
animali['pipistrello_morto'] = [pipistrello(64, .6, 0, True), pipistrello(-40, .5, 0, True)]
righe += salva(animali, 10, 'animali_animati.png', 'ANIMALI')
# ==== Golem (scena 5): pezzi da muovere nel gioco (golem.js) ===================
golem = carica('golem_cammina.png')
def poli(*punti):
    return senza_briciole(ritaglia(golem, punti), 20)
G_CAPO = poli((50, 0), (90, 0), (98, 18), (96, 28), (89, 32), (87, 52), (82, 63), (72, 69), (60, 65), (54, 52), (52, 36))
G_AVAMB = poli((0, 118), (34, 118), (50, 118), (62, 124), (78, 138), (74, 150), (62, 166), (52, 184), (42, 199), (0, 204))
G_BRACCIO = poli((150, 50), (172, 58), (190, 66), (199, 100), (199, 204), (150, 204), (150, 122), (142, 104), (138, 86), (143, 74), (150, 68))
G_COSCIA = poli((70, 176), (78, 160), (100, 148), (128, 148), (140, 158), (140, 182), (128, 192), (108, 212), (86, 214), (52, 212), (50, 190), (58, 178))
G_STINCO = poli((52, 180), (66, 177), (80, 180), (88, 196), (88, 206), (100, 214), (100, 250), (89, 256), (89, 274), (54, 274))
G_PIEDE = poli((54, 260), (89, 260), (89, 299), (24, 299), (30, 284), (50, 266))
G_TRONCO = Image.new('RGBA', golem.size)
_d = ImageDraw.Draw(G_TRONCO)                        # buio dietro le giunture
_d.ellipse((62, 24, 104, 92), fill=(38, 0, 52, 255))
_d.ellipse((128, 62, 164, 112), fill=(38, 0, 52, 255))
_d.ellipse((84, 130, 142, 192), fill=(38, 0, 52, 255))
G_TRONCO.alpha_composite(pezzo(golem, lambda x, y: y < 188 and x < 152 and not G_CAPO.getpixel((x, y))[3] and not (G_AVAMB.getpixel((x, y))[3] and x < 74)
                               and not (x < 86 and y > 138) and not (x < 50) and not (x > 140 and y > 100)))
def spento(im):                                      # arti lontani: stessi pezzi, in ombra
    return scurisci(im, .52)
PEZZI_GOLEM = dict(
    tronco=(G_TRONCO, (118, 165)), capo=(G_CAPO, (88, 52)), braccio=(G_BRACCIO, (158, 84)),
    coscia=(G_COSCIA, (120, 168)), stinco=(G_STINCO, (70, 197)), piede=(G_PIEDE, (72, 270)),
    braccio2=(spento(G_BRACCIO), (158, 84)), coscia2=(spento(G_COSCIA), (120, 168)), stinco2=(spento(G_STINCO), (70, 197)), piede2=(spento(G_PIEDE), (72, 270)))
foglio, posti, x, y, alto = Image.new('RGBA', (512, 640)), {}, 0, 0, 0
for nome, (im, (px, py)) in PEZZI_GOLEM.items():
    x0, y0, x1, y1 = im.getbbox()
    if x+x1-x0 > foglio.width:
        x, y, alto = 0, y+alto+2, 0
    foglio.paste(im.crop((x0, y0, x1, y1)), (x, y))
    posti[nome] = [x, y, x1-x0, y1-y0, px-x0, py-y0]
    x, alto = x+x1-x0+2, max(alto, y1-y0)
foglio = foglio.crop((0, 0, 512, y+alto))
foglio.save(assets/'golem_pezzi.png', optimize=True)
print('golem_pezzi.png', foglio.size)
righe += 'const GOLEM='+json.dumps(posti)+';\n'
(qui/'play'/'animazioni.js').write_text(
    "// Generato da animazioni.py. serie: nome -> [primo fotogramma, numero di fotogrammi].\n"+righe, encoding='utf8')
