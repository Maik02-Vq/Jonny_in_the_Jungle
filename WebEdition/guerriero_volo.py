"""Il guerriero alato in picchiata: una figura apposta, non quella in piedi girata.

Corpo teso come una freccia: braccia avanti con la lancia puntata, foglie del manto tirate
indietro dall'aria fila per fila, gambe unite in coda, ala piegata a punta sopra di lui.
Chiamato da guerriero.py; restituisce i fotogrammi (guardano a sinistra) e il centro del corpo.
"""
import math
import cv2
import numpy as np
from PIL import Image

W, H, CENTRO, FOTOGRAMMI = 364, 176, (190, 112), 4
DX, DY = 32, -14                                     # margini della tela
FOGLIE = [[(179, 30), (184, 27), (191, 37), (195, 50), (192, 70), (185, 60), (179, 45)], [(196, 30), (203, 28), (213, 40), (218, 50), (220, 69), (209, 59), (198, 45)],
          [(212, 32), (220, 27), (230, 37), (236, 50), (235, 63), (222, 55), (213, 42)], [(184, 72), (191, 71), (199, 82), (202, 95), (202, 117), (194, 105), (186, 88)]]

def gira(im, gradi, perno, k=1., ky=None):
    """Ruota e scala attorno al perno, che finisce al centro della tela restituita. Pixel netti."""
    r = int(math.hypot(im.width, im.height)*max(k, ky or k))+4
    a, c, s = math.radians(gradi), math.cos(math.radians(gradi)), math.sin(math.radians(gradi))
    kx, ky = k, ky or k
    m = np.float32([[kx*c, -ky*s, r-kx*c*perno[0]+ky*s*perno[1]], [kx*s, ky*c, r-kx*s*perno[0]-ky*c*perno[1]]])
    return Image.fromarray(cv2.warpAffine(np.array(im), m, (2*r, 2*r), flags=cv2.INTER_NEAREST)), r

def tinta(im, luce, freddo=1.):
    p = np.array(im).astype(float)
    p[..., :3] *= (luce*(2-freddo) if freddo != 1 else luce, luce, luce*freddo)
    return Image.fromarray(np.clip(p, 0, 255).astype(np.uint8))

def prepara(foglio, posti):
    """Pezzi sciolti da guerriero_pezzi.png: foglie singole, gambe, braccio, lancia, testa, ala intera e a meta'."""
    def pezzo(nome):
        x, y, w, h, px, py = posti[nome][:6]
        return foglio.crop((x, y, x+w, y+h)), (px, py)
    def ritaglio(punti):
        m = Image.fromarray(cv2.fillPoly(np.zeros((foglio.height, foglio.width), np.uint8), [np.array(punti, np.int32)], 255))
        f = Image.new('RGBA', foglio.size); f.paste(foglio, (0, 0), m)
        q = np.array(f); q[..., 3] = np.minimum(q[..., 3], np.array(m))
        q = q[..., :]
        bordo = (q[..., 3] > 0) & (cv2.erode((q[..., 3] > 0).astype(np.uint8), np.ones((3, 3), np.uint8)) == 0)
        q[bordo, :3] = (q[bordo, :3]*.35).astype(np.uint8)          # ogni foglia col suo contorno
        return Image.fromarray(q)
    foglie = [(ritaglio(p), (sum(a for a, _ in p[:2])/2, p[0][1])) for p in FOGLIE]
    # Le due gambe del foglio, una per volta.
    gx, gy = posti['gambe'][:2]
    gambe = [(foglio.crop((gx, gy, gx+40, gy+72)), (22, 4)), (foglio.crop((gx+48, gy, gx+84, gy+72)), (12, 2))]
    # Braccio e lancia separati: il braccio si stende, la lancia resta puntata in avanti.
    lx, ly = posti['lancia'][:2]
    intera = foglio.crop((lx, ly, lx+131, ly+83))
    yy, xx = np.indices((83, 131))
    a = np.array(intera)
    sul_braccio = (xx >= 73) & (xx <= 93) & (yy <= 52)
    asta = a.copy(); asta[sul_braccio | (abs((yy-45)*.92+(xx-84)*.39) > 9)] = 0
    m = np.zeros((83, 131), np.uint8)
    asta = np.array(Image.fromarray(asta))
    for k in range(73, 95):                          # l'asta continua dietro alla mano
        y = 45-(k-84)*.44
        for d, c in ((-3, (40, 18, 12)), (-2, (150, 86, 40)), (-1, (122, 62, 28)), (0, (98, 46, 22)), (1, (70, 32, 18)), (2, (34, 14, 10))):
            asta[int(round(y+d)), k] = (*c, 255)
    asta = Image.fromarray(asta)
    a[~sul_braccio] = 0
    arto = Image.fromarray(a)
    testa, collo = pezzo('testa')
    sx, dx = pezzo('ala_s')[0], pezzo('ala_d')[0]
    ala = Image.new('RGBA', (sx.width+dx.width-2, sx.height)); ala.paste(sx, (0, 0)); ala.paste(dx, (sx.width-2, 0), dx)
    return dict(foglie=foglie, gambe=gambe, asta=asta, arto=arto, testa=testa, collo=collo, ala=ala, sx=sx, dx=dx, penne=pezzo('penne'))

def tavolo(W, H, DX=0, DY=0):
    t = Image.new('RGBA', (W, H))
    def posa(im, perno, x, y, gradi, k=1., ky=None, luce=1., freddo=1.):
        g, r = gira(im, gradi, perno, k, ky)
        x, y = x+DX, y+DY
        t.alpha_composite(tinta(g, luce, freddo) if luce != 1 else g, (max(0, round(x-r)), max(0, round(y-r))), (max(0, r-round(x)), max(0, r-round(y))))
    def canna(x0, y0, x1, y1):
        m = np.array(t)
        for larga, c in ((6, (34, 20, 14, 255)), (3, (158, 108, 56, 255)), (1, (214, 164, 96, 255))):
            cv2.line(m, (round(x0+DX), round(y0+DY)), (round(x1+DX), round(y1+DY)), c, larga)
        t.paste(Image.fromarray(m))
    return t, posa, canna

def volo(p):
    foglie, gambe, asta, arto, testa, collo, ala, penne = (p[k] for k in ('foglie', 'gambe', 'asta', 'arto', 'testa', 'collo', 'ala', 'penne'))
    fuori = []
    for f in range(FOTOGRAMMI):
        fase = f/FOTOGRAMMI*2*math.pi
        t, posa, canna = tavolo(W, H, DX, DY)
        asse = lambda s: (96+s*112, 127+9*math.sin(s*2.6)-9*s)      # dalle spalle (0) ai fianchi (1)
        sbatte = 2*math.sin(fase)
        posa(ala, (0, 24), 30, 62, -15-sbatte, .86, .62, .5, 1.15)   # meta' lontana dell'ala, in ombra
        canna(118, 52, 100, 116); canna(172, 56, 182, 112)
        posa(*gambe[1], *asse(1.18), -80+5*math.sin(fase+1), 1.05, luce=.6)
        posa(arto, (84, 4), 104, 124, 74, 1.02, luce=.55)            # il braccio lontano regge anche lui l'asta
        posa(*gambe[0], asse(1.14)[0], asse(1.14)[1]+6, -86+5*math.sin(fase), 1.05)
        # Manto: file di foglie dalla coda alle spalle, ciascuna copre la radice di quella dietro.
        for riga, s in enumerate(np.linspace(1.16, -.04, 10)):
            x, y = asse(s)
            largo = 6+13*math.sin(math.pi*min(1, max(0, 1.02-s*.72)))
            for q in (1, -1, .45, -.35):
                im, perno = foglie[(riga+int(q*3)) % 4]
                onda = (5+9*max(0, s))*math.sin(fase-s*5+q*1.4)
                posa(im, perno, x, y+q*largo, -89-q*(9+7*s)+onda, 1.08+.42*max(0, s), .8+.12*max(0, s), luce=.66+.44*(1-q)/2+(.1 if s < .25 else 0))
        posa(penne[0], penne[1], 92, 104, 14+6*math.sin(fase+2), 1.25, .8)
        posa(asta, (84, 45), 74, 146, 12+math.sin(fase), 1.08)
        posa(arto, (84, 4), 108, 130, 62, 1.02)
        posa(testa, collo, 98, 134, -12+1.5*math.sin(fase), 1.04)
        posa(ala, (0, 24), 20, 60, -4+sbatte, .98, .78)              # meta' vicina: dal muso alla coda
        fuori.append(t)
    return fuori

# ---- Schianto: piomba in verticale con la lancia a due mani fra le gambe, poi resta accovacciato a cavallo dell'asta ----
WS, HS, PERNO_S = 280, 330, (140, 318)               # PERNO_S: punta in volo, foro nel legno a terra
COLONNE_S = 3                                        # 0-1 cade, 2 urto, 3 stordito, 4-5 strattona

def specchio(im, perno):
    return im.transpose(Image.FLIP_LEFT_RIGHT), (im.width-1-perno[0], perno[1])

def schianto(p):
    foglie, gambe, asta, arto, testa, collo = (p[k] for k in ('foglie', 'gambe', 'asta', 'arto', 'testa', 'collo'))
    braccio, gamba = (arto, (84, 4)), gambe[0]
    braccio_d, gamba_d = specchio(*braccio), specchio(*gamba)
    fuori = []
    # anche, spalle e mani: altezze dal suolo; piede (x, y), ginocchio (x, y); ali: gradi verso l'alto; soffio: foglie rovesciate in su
    pose = [
        dict(anca=118, spalle=166, mani=112, piede=(50, 58), ginocchio=(38, 122), ali=66, soffio=1., testa=-7),
        dict(anca=118, spalle=166, mani=112, piede=(52, 56), ginocchio=(38, 121), ali=61, soffio=.86, testa=-6),
        dict(anca=44, spalle=86, mani=58, piede=(56, 0), ginocchio=(60, 52), ali=34, soffio=.75, testa=-13),
        dict(anca=50, spalle=98, mani=64, piede=(50, 0), ginocchio=(54, 56), ali=-4, soffio=.06, testa=-9),
        dict(anca=56, spalle=109, mani=68, piede=(50, 0), ginocchio=(51, 59), ali=8, soffio=.16, testa=-3),
        dict(anca=47, spalle=94, mani=63, piede=(50, 0), ginocchio=(56, 54), ali=-2, soffio=.02, testa=-12)]
    for n, q in enumerate(pose):
        t, posa, canna = tavolo(WS, HS, *PERNO_S)
        def tira(pezzo, da, a, lungo, grosso=1., luce=1.):               # stende un arto fra due punti
            dx, dy = a[0]-da[0], a[1]-da[1]
            posa(*pezzo, *da, math.degrees(math.atan2(-dx, dy)), grosso, math.hypot(dx, dy)/lungo, luce)
        anca, spalle, mani = -q['anca'], -q['spalle'], -q['mani']
        posa(p['sx'], (158, 40), -4, spalle-8, q['ali'], .82, .8, .8, 1.05)
        posa(p['dx'], (1, 40), 4, spalle-8, -q['ali'], .86, .84, .92)
        for lato, g, b in ((-1, gamba, braccio), (1, gamba_d, braccio_d)):
            gx, gy = q['ginocchio']; px, py = q['piede']
            tira(b, (lato*12, anca), (lato*gx, -gy+4), 41, 1.5, .7)      # coscia
            tira(g, (lato*gx, -gy), (lato*px, -py), 64, 1., 1. if lato < 0 else .82)
        posa(asta, (84, 45), 0, mani, -66, 1.2)
        m = np.array(t)                                                  # busto scuro sotto alle foglie
        cv2.fillPoly(m, [np.array([(PERNO_S[0]+x, PERNO_S[1]+y) for x, y in ((-26, spalle+4), (26, spalle+4), (22, anca+2), (8, anca+16), (-8, anca+16), (-22, anca+2))], np.int32)], (16, 30, 16, 255))
        t.paste(Image.fromarray(m))
        for riga, s in enumerate(np.linspace(0, 1, 7)):                  # manto: dalle anche alle spalle
            y = anca+8+(spalle+6-anca-8)*s
            largo = 17+11*math.sin(math.pi*min(1, .25+.6*s))
            for u in (-1, 1, -.62, .62, -.25, .25):
                im, perno = foglie[(riga+int(u*4)) % 4]
                apri = 16+q['soffio']*(78+16*s)                          # 0 = pende, 90 = di lato, oltre = rovesciata in su
                if abs(u) < .3 and s < .3: continue                      # davanti si vedono mani e lancia
                posa(im, perno, u*largo, y-5*abs(u), -u*apri+3*math.sin(riga*2+n), 1.02+.16*(1-s), .82, .74+.46*(1-u)/2)
        posa(asta, (84, 45), 0, mani, -66, 1.2)
        tira(braccio_d, (22, spalle+10), (2, mani+3), 41, 1.05, .8)
        tira(braccio, (-22, spalle+10), (-1, mani-10), 41, 1.05)
        posa(testa, collo, 5, spalle+8, q['testa'], 1.04)
        m = np.array(t)
        if n > 1: m[PERNO_S[1]+1:, PERNO_S[0]-14:PERNO_S[0]+14] = 0      # la punta e' dentro il legno
        fuori.append(Image.fromarray(m))
    return fuori
