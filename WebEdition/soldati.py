"""Crea il foglio dei soldati dal cappotto rosso (play/assets/soldati.png) e play/soldati_dati.js.

Testa, busto e fucile vengono ritagliati dal mercenario dell'immagine di prova della parte 2
(sorgenti/mercenario.png), cosi' sono gli stessi che torneranno la'; gambe, braccia alzate, lembo del
cappotto e fiammate sono disegnati con la stessa tavolozza. Guardano a destra; il gioco li specchia.
Richiede: pip install pillow. Uso: python soldati.py
"""
import json, math
from pathlib import Path
from PIL import Image, ImageDraw

qui = Path(__file__).resolve().parent
W, H, OX, OY = 150, 130, 30, 24       # cella e origine dello sprite 80x100, come quello di Jonny
TERRA = 94
CONTORNO = (38, 18, 30, 255)
ROSSO = [(186, 60, 48), (138, 40, 38), (90, 26, 34)]
ROSSO_DIETRO = [(116, 32, 38), (84, 22, 34), (54, 14, 28)]
CALZONI = [(148, 130, 110), (108, 92, 82), (70, 56, 58)]
CALZONI_DIETRO = [(100, 86, 78), (74, 60, 60), (48, 36, 44)]
CUOIO = [(146, 96, 56), (100, 62, 40), (60, 34, 32)]
CUOIO_DIETRO = [(100, 64, 42), (70, 42, 34), (44, 24, 28)]

originale = Image.open(qui/'sorgenti'/'mercenario.png').convert('RGB')

def acceso(c):
    """Il rosso del cappotto e del fazzoletto regge anche sullo sfondo verde."""
    r, g, b = c
    if r > g*1.45 and r > 60 and g-b < 26:
        return min(255, round(r*1.24+10)), round(g*.9), round(b*.98)
    return tuple(min(255, round(v*1.16)) for v in c)

def ritaglia(poligono, colori=20, buchi=False):
    """Dentro il poligono, senza il cielo che tocca il bordo; pochi colori e bordi netti."""
    m = Image.new('L', originale.size)
    ImageDraw.Draw(m).polygon(poligono, fill=255)
    m, p = m.load(), originale.load()
    w, h = originale.size
    cielo = lambda x, y: p[x, y][0] > 176 and p[x, y][1] > 118 and p[x, y][2] > 78
    fuori = {(x, y) for x in range(w) for y in range(h) if not m[x, y]}
    if buchi:                                        # il cielo che si vede fra braccio e fucile
        fuori |= {(x, y) for x in range(w) for y in range(h) if cielo(x, y)}
    coda = list(fuori)
    while coda:
        x, y = coda.pop()
        for v in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):
            if 0 <= v[0] < w and 0 <= v[1] < h and v not in fuori and cielo(*v):
                fuori.add(v); coda.append(v)
    dentro = [(x, y) for x in range(w) for y in range(h) if (x, y) not in fuori]
    striscia = Image.new('RGB', (len(dentro), 1))    # la tavolozza conta solo i pixel del soldato
    striscia.putdata([p[v] for v in dentro])
    striscia = striscia.quantize(colori, Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    pochi = dict(zip(dentro, striscia.get_flattened_data()))
    out = Image.new('RGBA', originale.size)
    for x in range(w):
        for y in range(h):
            if (x, y) in fuori:
                continue
            c = pochi[x, y]
            bordo = any(v in fuori or not (0 <= v[0] < w and 0 <= v[1] < h) for v in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)))
            out.putpixel((x, y), CONTORNO if bordo or sum(c) < 130 else acceso(c)+(255,))
    q, visti = out.load(), set()                     # via le briciole rimaste
    for v in dentro:
        if v in visti:
            continue
        gruppo, coda = [v], [v]
        visti.add(v)
        while coda:
            x, y = coda.pop()
            for u in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):
                if u not in visti and u in pochi:
                    visti.add(u); gruppo.append(u); coda.append(u)
        if len(gruppo) < 25:
            for u in gruppo:
                q[u] = (0, 0, 0, 0)
    return out

TESTA = ritaglia([(16, 23), (24, 25), (29, 29), (29, 18), (34, 12), (42, 10), (50, 13), (55, 20), (55, 28), (53, 40), (47, 46), (40, 43), (34, 38), (30, 34), (18, 34)])
BUSTO = ritaglia([(12, 55), (13, 45), (19, 38), (29, 32), (40, 40), (53, 34), (58, 36), (66, 46), (92, 46), (99, 47), (99, 59), (84, 60), (74, 62), (60, 63), (54, 67), (45, 70), (32, 67), (30, 63), (20, 62), (13, 60)], buchi=True)
LEMBO = ritaglia([(31, 64), (47, 68), (42, 78), (38, 86), (32, 98), (23, 88), (24, 79)])

def ruota(im, gradi, perno):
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
        for y in range(-OY, H-OY):
            for x in range(-OX, W-OX):
                m = (99, 0)
                for (ax, ay), (bx, by), ra, rb in tratti:
                    dx, dy = bx-ax, by-ay
                    t = max(0, min(1, ((x-ax)*dx+(y-ay)*dy)/((dx*dx+dy*dy) or 1)))
                    ex, ey, r = x-ax-t*dx, y-ay-t*dy, ra+(rb-ra)*t
                    d = math.hypot(ex, ey)-r
                    if d < m[0]:
                        m = (d, (ex*.75-ey*.66)/r)
                if m[0] <= 0:
                    self.punto(x, y, tinte[0 if m[1] > .28 else 1 if m[1] > -.38 else 2])
                elif m[0] <= 1:
                    self.punto(x, y, CONTORNO)

def ginocchio(anca, caviglia, a=14, b=13):
    dx, dy = caviglia[0]-anca[0], caviglia[1]-anca[1]
    d = min(math.hypot(dx, dy), a+b-.1)
    base = math.atan2(dy, dx)
    ang = math.acos(max(-1, min(1, (a*a+d*d-b*b)/(2*a*d))))
    return anca[0]+a*math.cos(base-ang), anca[1]+a*math.sin(base-ang)

def gamba(t, anca, piede, dietro=False):
    x, y = piede
    cav = (x-3, y-5)
    gin = ginocchio(anca, cav)
    c, s = (CALZONI_DIETRO, CUOIO_DIETRO) if dietro else (CALZONI, CUOIO)
    mezzo = (gin[0]*.55+cav[0]*.45, gin[1]*.55+cav[1]*.45)
    t.arto([anca, gin, mezzo], [6.2, 5, 4.4], c)
    t.arto([cav, (x+5, y-2.5)], [3.6, 2.4], s)
    t.arto([mezzo, cav], [4.6, 3.7], s)
    for i in range(-4, 9):                           # suola
        t.punto(x+i, y, CONTORNO)

def fiammata(t, x, y, gradi, n):
    g = math.radians(gradi)
    if n == 0:
        for i in range(-16, 26):
            for j in range(-24, 25):
                a = math.atan2(j, i)-g
                r = math.hypot(i, j)
                raggio = 6+6*abs(math.cos(a*3))**5+(10 if abs(math.atan2(math.sin(a), math.cos(a))) < .28 else 0)
                if r <= raggio and i*math.cos(g)+j*math.sin(g) > -5:
                    t.punto(x+i+4*math.cos(g), y+j+4*math.sin(g), (255, 255, 236) if r < raggio*.42 else (255, 222, 74) if r < raggio*.75 else (248, 132, 32))
    else:
        cx, cy, r = x+(6 if n == 1 else 8)*math.cos(g), y+6*math.sin(g)-(4 if n == 1 else 9), 3.2 if n == 1 else 2.4
        for i in range(-5, 6):
            for j in range(-5, 6):
                if math.hypot(i, j) <= r:
                    t.punto(cx+i, cy+j, (236, 236, 240) if j < 0 else (184, 186, 200))

BOCCA = (97, 53)                      # canna del fucile, nello spazio del busto
PERNO = (36, 62)                      # il busto ruota sulla cintura
def bocca(gradi, su=0, indietro=0):
    r = math.radians(gradi)
    dx, dy = BOCCA[0]-PERNO[0], BOCCA[1]-PERNO[1]
    return PERNO[0]+dx*math.cos(r)-dy*math.sin(r)+indietro, PERNO[1]+dx*math.sin(r)+dy*math.cos(r)+su

def figura(gradi=0, su=0, indietro=0, testa=None, vento=0, piedi=(54, 25), vampa=None, solo_busto=False):
    """gradi: inclinazione di busto e fucile (positivi = verso il basso)."""
    t = Tela()
    testa = gradi*.45 if testa is None else testa
    if not solo_busto:
        gamba(t, (35, 68+su), (piedi[1], TERRA), True)
        t.incolla(ruota(LEMBO, 6+vento, (38, 66)), -2+indietro*.5, su)
        gamba(t, (42, 68+su), (piedi[0], TERRA))
    t.incolla(ruota(BUSTO, gradi, PERNO), indietro, su)
    r = math.radians(gradi)                          # il collo segue il busto
    cx, cy = PERNO[0]+(42-PERNO[0])*math.cos(r)-(40-PERNO[1])*math.sin(r), PERNO[1]+(42-PERNO[0])*math.sin(r)+(40-PERNO[1])*math.cos(r)
    t.incolla(ruota(TESTA, testa, (42, 40)), cx-42+indietro, cy-40+su)
    if vampa is not None:
        x, y = bocca(gradi, su, indietro)
        fiammata(t, x, y, gradi, vampa)
    return t.im

MANI_ASTA = []
def asta(i):
    """Braccia alzate: con un'asta cerca di staccare una gemma dal soffitto."""
    a = math.sin(i/4*2*math.pi)
    t = Tela()
    su = round(-1+a)
    gamba(t, (35, 68+su), (28, TERRA), True)
    t.incolla(ruota(LEMBO, 4+3*a, (38, 66)), -2, su)
    gamba(t, (41, 68+su), (48, TERRA))
    mano1, mano2 = (55+a, 19+su), (52-a, 32+su)
    t.arto([(44, 42+su), (54, 40+su), mano2], [4.6, 4.2, 3.6], ROSSO_DIETRO)
    t.arto([mano2, (mano2[0]+.5, mano2[1])], [3.6, 3.6], CUOIO_DIETRO)
    t.arto([(37, 44+su), (38, 62+su)], [10, 8.4], ROSSO)
    for x in range(29, 48):                          # cintura con la fibbia
        for y in (62, 63, 64):
            t.punto(x, y+su, (226, 186, 74) if 40 <= x <= 43 else CUOIO[1 if y < 64 else 2])
    t.incolla(ruota(TESTA, -24, (40, 40)), -3, su+1)
    t.arto([(31, 43+su), (40, 31+su), mano1], [5, 4.4, 3.6], ROSSO)
    t.arto([mano1, (mano1[0]+.5, mano1[1]-1)], [3.8, 3.8], CUOIO)
    MANI_ASTA.append([round(mano1[0], 1), round(mano1[1], 1), round(mano2[0], 1), round(mano2[1], 1)])
    return t.im

GIU = 27
def corre(i):                                        # il fucile in spalla, un passo ogni quattro disegni
    f = i/8*2*math.pi
    piede = lambda a: (39+15*math.cos(a), TERRA-max(0, -9*math.sin(a)))
    su = -2+round(1.5*math.cos(2*f))
    t = Tela()
    gamba(t, (36, 68+su), piede(f+math.pi), True)
    t.incolla(ruota(LEMBO, 26+6*math.sin(2*f), (38, 66)), -3, su)
    gamba(t, (40, 68+su), piede(f))
    b = figura(-30, su, 0, testa=4, solo_busto=True)
    t.im.alpha_composite(b)
    return t.im
fogli = {
    'riposo': [figura(15, [0, 0, 1, 1][i], testa=[0, 0, 2, 2][i], vento=[0, 3, 5, 2][i]) for i in range(4)],
    'mira': [figura(0, 0, vento=0), figura(0, 1, vento=3)],
    'colpo': [figura(-5, 0, -3, vento=-8, vampa=0), figura(-3, 0, -2, vento=-6, vampa=1), figura(-1, 0, 0, vento=-2, vampa=2)],
    'mira_giu': [figura(GIU, 0), figura(GIU, 1, vento=3)],
    'colpo_giu': [figura(GIU-6, 0, -3, vento=-8, vampa=0), figura(GIU-3, 0, -2, vento=-6, vampa=1), figura(GIU, 0, 0, vampa=2)],
    'ricarica': [figura(-34, 1, testa=8), figura(-38, 0, testa=12, vento=3), figura(-34, 1, testa=8), figura(-30, 2, testa=6, vento=2)],
    'colpito': [figura(-16, 1, -5, testa=-22, vento=-16, piedi=(56, 30))],
    'asta': [asta(i) for i in range(4)],
    'corsa': [corre(i) for i in range(8)],
}
colonne, serie, celle = 8, {}, []
for nome, f in fogli.items():
    serie[nome] = [len(celle), len(f)]
    celle += f
foglio = Image.new('RGBA', (colonne*W, -(-len(celle)//colonne)*H))
for n, c in enumerate(celle):
    foglio.paste(c, (n % colonne*W, n//colonne*H))
foglio.quantize(96, Image.FASTOCTREE, dither=Image.NONE).save(qui/'play'/'assets'/'soldati.png')
dati = dict(w=W, h=H, ox=OX, oy=OY, colonne=colonne, serie=serie, asta=MANI_ASTA, giu=GIU,
            bocca=[round(v) for v in bocca(0)], bocca_giu=[round(v) for v in bocca(GIU)])
(qui/'play'/'soldati_dati.js').write_text('// Generato da soldati.py\nconst SOLDATI='+json.dumps(dati)+';\n')
print(foglio.size, serie, dati['bocca'], dati['bocca_giu'])
