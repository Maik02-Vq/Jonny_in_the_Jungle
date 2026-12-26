"""La torre di legno attorno all'albero gigante, che Jonny scala con la frusta.

Tutto viene dai disegni del gioco (fiume4, fiume3, jana_city): corteccia ricucita a tessere,
pali, assi e rampicanti ritagliati. Meta' risoluzione: torre.js la raddoppia, quadretti da 2 punti.
Crea in play/assets: torre.webp (torre trasparente), torre_cielo.webp (sfondo lontano), torre_pezzi.png.
"""
from pathlib import Path
import cv2, json
import numpy as np
from PIL import Image

qui = Path(__file__).resolve().parent
assets = qui/'play'/'assets'
L, ALTA, SUOLO = 400, 1350, 1295                     # misure dimezzate; SUOLO = quota zero della torre
caso = np.random.default_rng(7)

def apri(nome):
    return np.array(Image.open(assets/f'{nome}.webp').convert('RGB').resize((400, 300), Image.LANCZOS))

ponte, citta, palude = apri('fiume4'), apri('jana_city_vuota'), apri('fiume3')

def scorza(h, w):
    """Corteccia a costole verticali, coi colori del grande albero di fiume4."""
    toni = ponte[80:131, 353:384].reshape(-1, 3).astype(float)
    toni = toni[(toni[:, 0] > toni[:, 1]+12) & (toni.sum(1) > 90)]
    toni = toni[np.argsort(toni.sum(1))]
    scala = np.array([toni[int(q*(len(toni)-1))-8:int(q*(len(toni)-1))+8].mean(0) if 8 < q*(len(toni)-1) < len(toni)-8 else toni[int(q*(len(toni)-1))] for q in (.02, .12, .3, .48, .66, .82, .95)])
    y = np.arange(h)
    luce = np.full((h, w), .5)
    x, k = -4., 0
    while x < w+10:                                  # una costola alla volta: chiara a sinistra, crepa scura a destra
        larga = caso.uniform(6, 13)
        def filo(a):
            f = caso.uniform(0, 7, 3)
            return 2.6*np.sin(y/47+f[0])+1.5*np.sin(y/19+f[1]+a)+.7*np.sin(y/8+f[2])
        sin_, des = x+filo(0), x+larga+filo(1)
        for r in range(h):
            a, b = int(round(sin_[r])), int(round(des[r]))
            for c in range(max(0, a), min(w, b+1)):
                u = (c-a)/max(1, b-a)
                luce[r, c] = .78-.5*u if u < .86 else .03
        x += larga; k += 1
    grana = cv2.GaussianBlur(caso.random((h, w)).astype(np.float32), (0, 0), sigmaX=.6, sigmaY=5)
    luce += (grana-.5)*2.4
    chiazze = cv2.GaussianBlur(caso.random((h, w)).astype(np.float32), (0, 0), sigmaX=9, sigmaY=22)
    luce += (chiazze-.5)*3.2
    for _ in range(h*w//900):                        # spacchi brevi
        r, c, n = int(caso.integers(0, h-20)), int(caso.integers(0, w)), int(caso.integers(5, 18))
        luce[r:r+n, c] -= .45
    return scala[np.clip((luce*len(scala)).astype(int), 0, len(scala)-1)]

def verde(im, y0, y1, x0, x1, minimo=12, chioma=False):
    """Ritaglia foglie: pixel piu' verdi che rossi, senza briciole."""
    p = im[y0:y1, x0:x1].astype(int)
    m = (p[..., 1] > p[..., 0]+4) & (p[..., 1] > p[..., 2]+10) & (p[..., 1]-p[..., 2] > .24*p[..., 1])
    if chioma:                                       # tutto tranne il cielo chiaro
        m = p.sum(2) < 400
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    n, et, dati, _ = cv2.connectedComponentsWithStats(m)
    for k in range(1, n):
        if dati[k, cv2.CC_STAT_AREA] < minimo:
            m[et == k] = 0
    return np.dstack([p.astype(np.uint8), m*255])

tela = np.zeros((ALTA, L, 4), np.uint8)
def posa(pezzo, x, y, specchio=False, luce=1.):
    p = pezzo[:, ::-1] if specchio else pezzo
    h, w = p.shape[:2]
    a, b, c, d = max(0, y), min(ALTA, y+h), max(0, x), min(L, x+w)
    if a >= b or c >= d:
        return
    q = p[a-y:b-y, c-x:d-x]
    m = q[..., 3] > 127
    tela[a:b, c:d][m] = np.dstack([np.clip(q[..., :3]*luce, 0, 255).astype(np.uint8), q[..., 3]])[m]

SCURO = (30, 16, 22)
def trave(x0, y0, x1, y1, larga, toni):
    """Trave dritta con contorno e venature."""
    n = np.hypot(x1-x0, y1-y0)
    ux, uy = (x1-x0)/n, (y1-y0)/n
    yy, xx = np.mgrid[max(0, int(min(y0, y1)-larga)):min(ALTA, int(max(y0, y1)+larga)+1), max(0, int(min(x0, x1)-larga)):min(L, int(max(x0, x1)+larga)+1)]
    s, t = (xx-x0)*ux+(yy-y0)*uy, (xx-x0)*-uy+(yy-y0)*ux
    dentro = (s >= 0) & (s <= n) & (abs(t) <= larga/2)
    bordo = dentro & ((abs(t) > larga/2-1.1) | (s < 1.2) | (s > n-1.2))
    vena = (np.sin(s*.33+np.round(t)*2.1)+np.sin(s*.11+t*1.7)) > 1.05
    u = np.clip((t/larga+.5)*len(toni), 0, len(toni)-1).astype(int)
    c = np.array(toni, np.uint8)[u]
    c[vena] = (c[vena]*.72).astype(np.uint8)
    c[bordo] = SCURO
    tela[yy[dentro], xx[dentro]] = np.dstack([c, np.full(c.shape[:2], 255, np.uint8)])[dentro]

def corda(x0, y0, x1, y1, pancia=0, grossa=2):
    n = int(np.hypot(x1-x0, y1-y0)*1.4)+1
    for i in range(n+1):
        u = i/n
        x, y = x0+(x1-x0)*u, y0+(y1-y0)*u+pancia*4*u*(1-u)
        for j in range(-grossa, grossa+1):
            a, b = int(round(y+j)), int(round(x))
            if 0 <= a < ALTA and 0 <= b < L:
                tela[a, b] = (*(SCURO if abs(j) == grossa else [(214, 160, 96), (164, 106, 58), (110, 66, 38)][(i//2+j) % 3]), 255)

# ---- Tronco ------------------------------------------------------------------------
meta = 62
grezza = scorza(ALTA, meta*2+70)
# Travi in croce dietro al tronco, poi il tronco.
LEGNO, OMBRA = [(178, 112, 66), (150, 88, 52), (112, 62, 42)], [(112, 66, 46), (92, 52, 40), (70, 38, 34)]
for i, y in enumerate(range(SUOLO-20, 330, -150)):
    trave(84, y, 316, y-130, 9, OMBRA); trave(316, y, 84, y-130, 9, OMBRA)
for y in range(ALTA):
    q = y/9.
    base = max(0, (y-(SUOLO-90))/90)**2*46
    cima = max(0, (230-y)/230)**2*18
    sx = 200-meta-base-cima+2.2*np.sin(q*.7)+1.5*np.sin(q*1.9)
    dx = 200+meta+base+cima+2.2*np.sin(q*.6+2)+1.5*np.sin(q*2.1+1)
    a, b = int(sx), int(dx)
    a, b = max(0, a), min(L, b)
    u = (np.arange(a, b)-sx)/(dx-sx)
    col = np.clip((np.arange(a, b)-200)/(1+(base+cima)/meta)+97, 0, grezza.shape[1]-1).astype(int)
    ombra = .3+.56*np.sin(np.pi*np.clip(u*.92+.1, 0, 1))**.8
    riga = np.clip(grezza[y, col]*ombra[:, None]*(1, 1, 1.06), 0, 255)
    riga[:2] = SCURO; riga[-2:] = SCURO
    tela[y, a:b, :3], tela[y, a:b, 3] = riga, 255
# Corde avvolte al tronco, come nella scena del ponte.
for i, y in enumerate(range(SUOLO-120, 120, -118)):
    k = 1 if i % 2 else -1
    for giro in range(3 if i % 3 == 0 else 1):
        corda(200-meta-3, y+giro*5-9*k, 200+meta+3, y+giro*5+9*k, 7)
# ---- Pali e traverse ------------------------------------------------------------------
palo = ponte[243:262, 143:158]                       # legno liscio, poi la fasciatura di corda
fascia = ponte[262:296, 141:160]
for x in (76, 309):
    y, n = SUOLO+30, 0
    while y > 160:
        for pezzo, sposta in ((palo, 2), (palo[::-1], 2), (palo, 2), (fascia, 0)):
            y -= pezzo.shape[0]
            posa(np.dstack([pezzo, np.full(pezzo.shape[:2], 255, np.uint8)]), x+sposta-1, y)
for y in range(SUOLO-70, 160, -150):
    trave(70, y, 330, y, 11, LEGNO)
    for x in (84, 316):
        corda(x-9, y-6, x+9, y+6); corda(x-9, y+6, x+9, y-6)
# ---- Rampicanti --------------------------------------------------------------------------
ciuffi = [verde(citta, 40, 78, 281, 312), verde(citta, 66, 104, 281, 314), verde(palude, 32, 60, 86, 105), verde(ponte, 24, 60, 108, 138), verde(citta, 98, 130, 281, 310)]
for i, y in enumerate(range(SUOLO-40, 60, -37)):
    c = ciuffi[int(caso.integers(0, len(ciuffi)))]
    lato = i % 2
    x = (200-meta-int(caso.integers(4, 16))) if lato else (200+meta-c.shape[1]+int(caso.integers(4, 16)))
    posa(c, x, y+int(caso.integers(-9, 9)), bool(caso.integers(0, 2)), .82+.2*caso.random())
for i in range(16):                                  # e qualche ciuffo sui pali
    c = ciuffi[int(caso.integers(0, len(ciuffi)))][:26]
    posa(c, (68 if i % 2 else 300)+int(caso.integers(-6, 6)), SUOLO-60-i*72, bool(i % 3), .8)
# ---- Chioma in cima e base ------------------------------------------------------------------
fronda, fronda2 = verde(ponte, 0, 40, 108, 228, 60, True), verde(ponte, 0, 34, 246, 352, 60, True)
for f, x, y, v in ((fronda2, 262, 6, 1), (fronda, 20, 8, 0), (fronda, 140, 14, 1), (fronda2, 60, 0, 0), (fronda, 210, 2, 0), (fronda2, 150, 0, 1), (fronda, -30, 0, 1), (fronda2, 320, -4, 0)):
    posa(f, x, y, bool(v))
Image.fromarray(tela).save(assets/'torre.webp', lossless=True, method=6)

# ---- Sfondo lontano: palude in basso, montagne e cielo del ponte in alto --------------------------
alto = cv2.inpaint(ponte, np.zeros((300, 400), np.uint8), 3, cv2.INPAINT_TELEA)[:168]
lontano = np.zeros((465, L, 3), np.float32)
nebbia = np.array([168, 214, 196], np.float32)
lontano[165:465] = palude*.62+nebbia*.2
lontano[:168] = alto
for y in range(118, 250):                            # la nebbia della valle unisce i due disegni
    k = max(0, 1-(166-y)/48) if y < 166 else max(0, 1-(y-166)/84)
    k = k*k*(3-2*k)
    lontano[y] = lontano[y]*(1-k)+nebbia*k
luce = np.linspace(1, .7, 465)[:, None, None]
Image.fromarray(np.clip(lontano*luce, 0, 255).astype(np.uint8)).save(assets/'torre_cielo.webp', quality=92, method=6)

# ---- Pezzi: asse di pontile, anello d'aggancio, asse marcia -----------------------------------------
strato = Image.new('RGBA', (170, 60))
assi = ponte[219:242, 122:288].copy()                # bordo del pontile visto di fronte
strato.paste(Image.fromarray(assi), (0, 0))
marcia = np.clip(assi.astype(float)*(.78, .8, .74)+(0, 14, 0), 0, 255).astype(np.uint8)
for i in range(9):                                   # crepe e buchi
    x = int(caso.integers(4, 160)); marcia[int(caso.integers(2, 9)):int(caso.integers(11, 22)), x:x+1] = SCURO
strato.paste(Image.fromarray(marcia), (0, 24))
strato.save(assets/'torre_pezzi.png')
print({p: (assets/p).stat().st_size for p in ('torre.webp', 'torre_cielo.webp', 'torre_pezzi.png')})
