"""La mappa della piuma d'oro (vignetta 1): pergamena con le tappe del gioco, dalla giungla al sole.

Scrive play/assets/mappa_tesoro.png: a sinistra la mappa a solo inchiostro, a destra la stessa a colori.
play/storia.js apre la prima e scopre la seconda tappa per tappa. TAPPE va tenuto uguale a TAPPE_MAPPA li'.
"""
from pathlib import Path
import numpy as np
from PIL import Image

L, H = 240, 158
TAPPE = [(24, 132), (54, 108), (86, 131), (113, 104), (146, 130), (178, 106), (213, 128), (212, 82), (165, 56), (122, 50), (80, 32), (35, 50)]
caso = np.random.default_rng(3)
SCURO, BRUCIO, CARTA, OMBRA, CHIARO, INK = [np.array(c, float) for c in
    [(58, 28, 20), (138, 90, 44), (224, 182, 115), (206, 158, 92), (238, 204, 142), (90, 44, 28)]]


def carta():
    a = np.zeros((H, L, 4))
    yy, xx = np.indices((H, L))
    lento = caso.random((H//9+2, L//9+2)).repeat(9, 0).repeat(9, 1)[:H, :L]
    a[..., :3] = CARTA
    a[lento > .82, :3] = OMBRA*.16+CARTA*.84
    a[(caso.random((H, L)) < .05) & (lento < .6), :3] = CHIARO
    a[caso.random((H, L)) < .03, :3] = OMBRA
    dente = lambda n: (2.2*caso.random(n//4+1).repeat(4)[:n]+1.4*caso.random(n)+1).round()
    d = np.minimum(np.minimum(yy-dente(L)[None], H-1-yy-dente(L)[None]), np.minimum(xx-dente(H)[:, None], L-1-xx-dente(H)[:, None]))
    a[..., 3] = np.where(d >= 0, 255, 0)
    a[d < 4.5, :3] = OMBRA
    a[d < 3, :3] = BRUCIO
    a[d < 1, :3] = SCURO
    for x in (80, 160):  # pieghe
        a[5:-5, x, :3] = OMBRA
        a[5:-5, x+1, :3] = CHIARO
    a[79, 5:-5, :3] = a[79, 5:-5, :3]*.5+OMBRA*.5
    return a


class Foglio:  # disegno a colori, trasparente dove non c'e' niente
    def __init__(s):
        s.a = np.zeros((H, L, 4))

    def p(s, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < L and 0 <= y < H:
            s.a[y, x] = (*c, 255)

    def r(s, x, y, w, h, c):
        for j in range(h):
            for i in range(w):
                s.p(x+i, y+j, c)

    def arte(s, x, y, righe, tinte):  # x,y = centro in basso
        w = max(map(len, righe))
        for j, riga in enumerate(righe):
            for i, k in enumerate(riga):
                if k in tinte:
                    s.p(x-w//2+i, y-len(righe)+1+j, tinte[k])


T = {'#': (52, 26, 30), 'g': (76, 140, 54), 'G': (142, 196, 66), 'd': (40, 92, 50), 't': (222, 170, 86), 'T': (178, 118, 52), 'b': (122, 74, 40), 'B': (84, 48, 32),
     's': (196, 192, 178), 'S': (146, 140, 134), 'D': (98, 92, 100), 'k': (34, 22, 36), 'r': (226, 62, 40), 'R': (150, 30, 34), 'o': (255, 150, 44), 'y': (255, 220, 96),
     'w': (250, 246, 232), 'W': (198, 214, 222), 'c': (64, 156, 178), 'C': (124, 206, 214), 'v': (96, 60, 120)}
PALMA = ["..##..##...", ".#GG##GG#..", "#GgdGGdgG#.", "#g##Gg##g#.", ".#.#b##.#..", "...#b#.....", "...#b#.....", "..#b#......", "..#b#......"]
CAPANNA = [".......##.......", ".....##tt##.....", "...##ttTttt##...", ".##tTttttTttt##.", "#tttTtttttTtttT#", "##TTTTTTTTTTTT##", "..#bBbkkkbBb#...", "..#bBbkkkbBb#...", "..#bBbkkkbBb#...", ".#############..", "..#b#....#b#....", "..#b#....#b#...."]
PONTE = ["##..................##", "#b#................#b#", "#b##..............##b#", "#b#.##..........##.#b#", "#b#...###....###...#b#", "#b#TtTt..####..tTtT#b#", "#b##b#bTtTttTtTb#b##b#", ".##..##b#b##b#b##..##.", "........##..##........"]
GOLEM = ["......####......", ".....#GggG#.....", ".....#sSsS#.....", ".....#ysys#.....", "..####sSSs####..", ".#GGg#####gGGG#.", "#sGgSSsoosSSgGs#", "#sS#SsoyyosS#Ss#", "#SS#SSsooSSS#SS#", "#sS##SSSSSS##Ss#", "#SD#.#SDDS#.#DS#", "#ss#.#SDDS#.#ss#", ".##.#gS##Sg#.##.", "....#SS##SS#....", "...#gsS##Ssg#...", "...##########..."]
GROTTA = ["......######......", "....##sSsSss##....", "..##SsSSSSSsSs##..", ".#sSSS####SSSSs#..", ".#SSS#kkkk#SDSS#..", "#sSS#kykykk#SSDS#.", "#SSD#kkkkkk#DSSS#.", "#SD#kkkykykk#DSS#.", "#SD#kkkkkkkk#DDS#.", "##################"]
PIPI = ["#..##..#", "###vv###", "#vvvvvv#", ".#.##.#."]
PORTA = ["....########....", "..##ssssssss##..", ".#sSSSSSSSSSSs#.", ".#S##########S#.", ".#S#yyyooyyy#S#.", ".#S#yoyyyyoy#S#.", ".#S#yyo##oyy#S#.", ".#S#yo#oo#oy#S#.", ".#S#yo#oo#oy#S#.", ".#S#yyo##oyy#S#.", ".#S#yoyyyyoy#S#.", ".#S#yyyooyyy#S#.", "#sSs########sSs#", "################"]
VULCANO = ["........####........", ".......#oyyo#.......", "......#royyor#......", ".....#DroooorD#.....", "....#SD#roor#DS#....", "...#SDDD#oo#DDDS#...", "...#SDDDDroDDDDDS#..", "..#SDDvDDroDDvDDDS#.", ".#SDDvDDDroDDDvDDDS#", ".#DDvDDDrooDDDDvDDD#", "####################"]
TESCHIO = [".####.", "#wwww#", "#k##k#", "#wwww#", ".#ww#."]
VILLA = ["....#.............", "...#t#.......#....", "..#tTt#.....#t#...", ".#tTtTt#...#tTt#..", "#tTtTtTt#.#tTtTt#.", "###TTTT####tTtTtT#", ".#bBkBb#..##TTTT##", ".#bBkBb#r#.#bkkb#.", ".#bBkBb#y#.#bkkb#.", ".#########.#####.."]
CANOA = ["...........#......", "..........#b#.....", "##.......#b#....##", "#T##....#b#...##T#", "#rTT#####b####TTr#", ".#TrTTTTbTTTTrTT#.", "..##bbbTbbbbbb##..", "....#####b####....", "........#b#......."]
TORRE = ["#r#....", "#rr#...", "#rrr#..", "#r##...", "#.#.#.#", "#######", "#sSsSD#", "#S#kSD#", "#sSkSD#", ".#SSD#.", ".#sSD#.", ".#SkD#.", ".#skD#.", ".#SSD#.", ".#sSD#.", ".#SSD#.", "#sSkSD#", "#SSkSD#", "#######"]
NUVOLA = ["......####........", "....##wwww##.###..", "..##wwwwwwww#www#.", ".#wwwwwwwwwwwwwww#", "#wwWwwwwWWwwwwWWw#", "#WWWWWWWWWWWWWWWW#", ".################."]
ALIANTE = ["......####....", "...###dGgG###.", ".##GgGGdGgGgG#", "#############.", "....#..#......", "....#bb#......", ".....##......."]


def tappe(f):
    x, y = TAPPE[0]
    f.arte(x-9, y-3, PALMA, T); f.arte(x+9, y-5, PALMA, T); f.arte(x, y+2, PALMA, T)
    for (x, y), arte in zip(TAPPE[1:10], [CAPANNA, PONTE, GOLEM, GROTTA, PORTA, VULCANO, VILLA, CANOA, TORRE]):
        f.arte(x, y+(9 if arte is TORRE else 5), arte, T)
    x, y = TAPPE[4]; f.arte(x-13, y-8, PIPI, T); f.arte(x+14, y-11, PIPI, T)
    x, y = TAPPE[6]; f.arte(x+1, y-8, TESCHIO, T)
    x, y = TAPPE[10]; f.arte(x-8, y+8, NUVOLA, T); f.arte(x+13, y+3, NUVOLA, T); f.arte(x, y-4, ALIANTE, T)
    x, y = TAPPE[11]  # il sole
    for i in range(16):
        a = i*np.pi/8
        for q in np.arange(16.5, 22 if i % 2 else 26, .5):
            f.p(x+np.cos(a)*q, y+np.sin(a)*q, T['o'] if q < 20 else (206, 110, 30))
    for j in range(-15, 16):
        for i in range(-15, 16):
            q = np.hypot(i, j)
            if q < 15:
                f.p(x+i, y+j, T['#'] if q > 13.8 else (236, 140, 40) if q > 11.5 else T['y'] if q > 4 else (255, 240, 160))


def paesaggio(f):  # fiume, monti e alberi: ci sono sempre
    pts = np.array([(186, 4), (172, 22), (160, 42), (170, 62), (150, 78), (112, 80), (74, 86), (40, 78), (5, 88)], float)
    q = np.vstack([2*pts[0]-pts[1], pts, 2*pts[-1]-pts[-2]])
    corso = [.5*(2*q[i]+(q[i+1]-q[i-1])*u+(2*q[i-1]-5*q[i]+4*q[i+1]-q[i+2])*u*u+(3*q[i]-q[i-1]-3*q[i+1]+q[i+2])*u**3) for i in range(1, len(pts)) for u in np.linspace(0, 1, 80)]
    for largo in (3, 2):  # prima la riva, poi l'acqua
        for x, y in corso:
            for o in range(-largo, largo+1):
                for i in range(-largo, largo+1):
                    if i*i+o*o > largo*largo+1:
                        continue
                    f.p(x+i, y+o, (52, 116, 142) if largo == 3 else (92, 172, 190) if (int(x+i)//2+int(y+o)*2) % 9 else (164, 222, 224))
    for x, y, h in [(206, 34, 15), (222, 38, 11), (192, 40, 8), (8, 112, 9), (130, 74, 6), (100, 66, 9), (90, 70, 6), (232, 100, 8)]:
        for j in range(h):
            for i in range(-j, j+1):
                f.p(x+i, y-h+j, (62, 38, 40) if abs(i) == j else (208, 186, 170) if i < 0 and j < h*.4 else (164, 134, 120) if i < 0 else (122, 96, 98))
    for x, y in [(36, 118), (70, 122), (68, 134), (100, 140), (128, 146), (132, 112), (160, 144), (196, 142), (192, 120), (228, 146), (228, 62), (194, 66), (188, 88), (146, 34), (142, 66), (102, 28), (108, 36), (56, 66), (20, 74), (64, 146), (44, 146), (90, 104), (150, 98), (232, 82)]:
        if min(np.hypot(x-a, (y-b)*1.1) for a, b in TAPPE) < 14:
            continue
        for j in range(-3, 3):
            for i in range(-3, 4):
                if i*i+j*j*1.4 < 11:
                    f.p(x+i, y+j, (58, 112, 50) if i+j > 1 else (108, 164, 62))
        f.r(x, y+3, 1, 3, T['B'])
    x, y = 142, 15  # rosa dei venti
    for i in range(-8, 9):
        f.p(x+i, y, T['#']); f.p(x, y+i, T['r'] if i < 0 else T['#'])
        if abs(i) < 5:
            f.p(x+i, y+i, T['b']); f.p(x+i, y-i, T['b'])
    f.r(x-1, y-1, 3, 3, T['y'])


def inchiostro(f):  # lo stesso disegno come schizzo a penna sulla carta
    q = f.a.copy()
    luce = q[..., :3]@(.3, .59, .11)/255
    s = np.clip(.18+luce*.95, 0, 1)[..., None]
    q[..., :3] = INK*(1-s)+(CARTA*.97)*s
    return q


def sopra(base, q):
    m = q[..., 3:] > 0
    return np.where(m, q, base)


base = carta()
terra, posti = Foglio(), Foglio()
paesaggio(terra)
tappe(posti)
penna = sopra(sopra(base, inchiostro(terra)), inchiostro(posti))
terra.a[..., :3] = terra.a[..., :3]*.82+CARTA*.18
colore = sopra(sopra(base, terra.a), posti.a)
for a in (penna, colore):
    a[..., 3] = base[..., 3]
img = Image.fromarray(np.hstack([penna, colore]).astype(np.uint8))
img.save(Path(__file__).resolve().parent/'play/assets/mappa_tesoro.png', optimize=True)
