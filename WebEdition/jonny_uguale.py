"""Veste Jonny sempre allo stesso modo nelle illustrazioni delle scenette.

Il riferimento e' il Jonny del gioco (jonny_animazioni.png): capelli scuri, cappello marrone
chiaro, foulard giallo, camicia bianca, gilet marrone, tracolla, pantaloni cuoio, scarponi.
Parte dalle illustrazioni originali (../Background) e scrive play/assets/scenaN.webp; dopo va
rifatto scenette.py. Il viso e' uno solo, quello della scena 3.
Richiede: pip install pillow numpy opencv-contrib-python-headless.
Uso: python jonny_uguale.py
"""
import cv2
import numpy as np
from PIL import Image
from paesaggi import assets, poligono, qui
from scenette import SCENE, taglia

# Colori presi dallo sprite, dal piu' scuro al piu' chiaro
CAPPELLO = [(38, 18, 44), (96, 50, 34), (164, 92, 34), (218, 140, 52), (250, 214, 140)]
FASCIA = [(38, 18, 44), (70, 36, 40), (104, 58, 40)]
CAPELLI = [(24, 12, 36), (48, 28, 62), (82, 54, 90)]
FOULARD = [(86, 48, 20), (170, 116, 24), (226, 186, 36), (250, 232, 110)]
GILET = [(38, 18, 44), (88, 44, 36), (150, 84, 44), (204, 128, 70)]
PELLE = [(92, 34, 44), (182, 90, 66), (242, 164, 112), (255, 214, 158)]
PANTALONI = [(52, 28, 46), (106, 66, 54), (164, 108, 58), (216, 162, 76)]
SCARPONI = [(38, 18, 34), (92, 42, 40), (150, 76, 54), (204, 112, 76)]
CUOIO = [(38, 18, 44), (110, 58, 44), (176, 104, 68)]

def originale(nome):
    return np.array(Image.open(qui.parent/'Background'/nome).convert('RGB').resize((800, 600), Image.NEAREST))

def tinta(img, zona, rampa, da=0, a=1, tieni=None):
    """Ricolora la zona lasciando luci e ombre: la luminosita' sceglie il colore nella rampa."""
    m = (zona > 0) if tieni is None else (zona > 0) & ~tieni
    if not m.any():
        return
    lume = img[m] @ np.array([.3, .59, .11])
    basso, alto = np.percentile(lume, (3, 97))
    t = da+np.clip((lume-basso)/max(1, alto-basso), 0, 1)*(a-da)
    r = np.array(rampa, float)
    img[m] = np.stack([np.interp(t*(len(r)-1), range(len(r)), r[:, k]) for k in range(3)], 1)

def testa_jonny():
    """Il viso unico, dalla scena 3: ritaglio con cappello e capelli del gioco."""
    img = originale('Scena3.png')
    zona = cv2.dilate(poligono(SCENE[3][1]['testa'][0]), np.ones((7, 7), np.uint8))
    cv2.setRNGSeed(1)
    m, _ = taglia(cv2.cvtColor(img, cv2.COLOR_RGB2BGR), zona, 6)
    m[(img.min(2) > 110) & (poligono([(288, 102), (335, 102), (335, 126), (288, 122)]) > 0)] = 0    # cielo dietro la tesa
    vesti_testa3(img)
    return img, m

def vesti_testa3(img):
    r, g, b = (img[..., k].astype(int) for k in range(3))
    orecchio = poligono([(200, 142), (222, 142), (224, 168), (206, 168)])
    pelle = ((r > 200) & (g > 105)) | ((orecchio > 0) & (r > 120))
    tesa = poligono([(150, 108), (206, 108), (212, 84), (292, 82), (302, 112), (345, 124), (345, 140), (322, 158), (300, 143), (262, 131), (236, 128), (226, 140), (204, 156), (150, 146)])
    capelli = poligono([(203, 146), (222, 134), (236, 126), (262, 130), (302, 141), (322, 146), (320, 160), (300, 158), (292, 142), (258, 132), (240, 132), (230, 138), (228, 156), (216, 158), (204, 156)])
    tinta(img, tesa, CAPPELLO, .08, 1, (g > r-4) & (g > 90))
    tinta(img, capelli, CAPELLI, tieni=pelle)

def contorno(m, passo=1.2):
    c = max(cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
    return [tuple(int(v) for v in p[0]) for p in cv2.approxPolyDP(c, passo, True)]

def accorcia(img, dove, passo, tieni):
    """Canna piu' corta: la punta scorre di 'passo' verso il tamburo e dietro resta il cielo."""
    punta = poligono(tieni)
    pezzo, (dx, dy) = img.copy(), passo
    if dx:
        img[:] = cv2.inpaint(img, poligono(dove), 5, cv2.INPAINT_TELEA)
    else:                                            # canna verticale: il cielo passa da un lato all'altro
        (x0, y0), (x1, y1) = dove
        k = np.linspace(0, 1, x1-x0)[None, :, None]
        img[y0:y1, x0:x1] = img[y0:y1, x0-1:x0]*(1-k)+img[y0:y1, x1:x1+1]*k
    y, x = np.nonzero(punta)
    img[y+dy, x+dx] = pezzo[y, x]

def duskar7(img):
    """La bestia dello sfondo diventa il Duskar del combattimento."""
    vecchia = poligono([(536, 262), (552, 246), (580, 240), (650, 238), (700, 258), (722, 282), (738, 330), (736, 350), (712, 378), (700, 399), (556, 399), (552, 390), (590, 340), (580, 330), (596, 316), (558, 315), (556, 285), (544, 280)])
    larga = cv2.dilate(vecchia, np.ones((13, 13), np.uint8))
    pulita = cv2.inpaint(img, larga, 5, cv2.INPAINT_TELEA)
    piu = cv2.GaussianBlur(larga.astype(np.float32), (13, 13), 0)[..., None]
    piu *= np.clip((np.arange(800)-570)/14, 0, 1)[None, :, None]      # a sinistra lo specchio prenderebbe il braccio di Jonny
    img[:] = (pulita*(1-piu)+pulita[:, ::-1]*piu).astype(np.uint8)
    boss = np.array(Image.open(qui.parent/'Personaggi'/'Boss_Fermo.png').convert('RGBA'))
    m = (boss[..., 3] > 110).astype(np.uint8)
    q = incolla(img, boss[..., :3], m, 556, 178, .54)
    print('bestia 7', contorno(q, .8))

def scena7():
    img = originale('Scena7.png')
    duskar7(img)
    accorcia(img, [(138, 124), (142, 114), (168, 112), (206, 132), (216, 138), (210, 178), (186, 164), (144, 150)], (38, 19),
             [(143, 122), (146, 119), (168, 116), (184, 125), (177, 160), (146, 145)])
    P = lambda *punti: poligono([(140+x/3, 20+y/3) for x, y in punti])
    r, g, b = (img[..., k].astype(int) for k in range(3))
    luce = ((r > 225) & (g > 170)) | ((r > 170) & (r > g+75))        # il bordo acceso dal fuoco resta
    rosso = (r > g+28) & (r > b+22)
    tinta(img, P((680, 460), (930, 445), (945, 500), (905, 565), (800, 640), (735, 610), (690, 555)), FOULARD, .34, 1.15, ~rosso & (r > 60))
    gilet = P((652, 600), (700, 548), (735, 600), (775, 640), (752, 800), (712, 800), (695, 745), (668, 720)) | P((905, 540), (945, 470), (985, 500), (1000, 580), (1060, 590), (1030, 700), (1020, 800), (905, 800), (880, 660))
    tinta(img, gilet, GILET, .12, .95, luce & (b < 120))
    tinta(img, P((1050, 580), (1090, 565), (1140, 600), (1140, 800), (1110, 840), (1030, 830), (1040, 700)), CUOIO, 0, 1, luce)
    tinta(img, P((560, 880), (700, 862), (1040, 930), (1030, 1060), (1100, 1230), (1065, 1255), (930, 1245), (885, 1020), (820, 985), (630, 1050), (612, 1135), (440, 1130), (420, 1010)), PANTALONI, .08, 1, luce)
    tinta(img, P((450, 1130), (605, 1130), (612, 1385), (480, 1405), (330, 1395), (470, 1310)), SCARPONI, .1, .95, luce)
    tinta(img, P((925, 1240), (1075, 1240), (1100, 1450), (1140, 1530), (950, 1490)), SCARPONI, .1, .95, luce)
    for mano in (P((325, 585), (470, 565), (478, 655), (525, 690), (500, 745), (400, 722), (320, 670)), P((1105, 165), (1148, 40), (1212, 40), (1218, 110), (1290, 130), (1285, 185), (1258, 280), (1150, 280), (1145, 205))):
        tinta(img, mano, [(96, 34, 36), (176, 80, 52), (234, 144, 88), (250, 190, 128)], .3, 1.05, luce)
    cv2.line(img, (140+925//3, 20+560//3), (140+735//3, 20+800//3), CUOIO[1], 6)      # tracolla
    cv2.line(img, (140+918//3, 20+556//3), (140+728//3, 20+796//3), CUOIO[2], 2)
    # testa: via la vecchia, dentro quella unica con lo stesso bordo di luce
    vecchia = P((545, 390), (560, 330), (690, 215), (850, 212), (890, 255), (1035, 258), (1042, 350), (945, 425), (926, 462), (745, 468), (720, 470), (600, 462))
    img[:] = cv2.inpaint(img, vecchia, 5, cv2.INPAINT_TELEA)
    t, m = testa_jonny()
    s = .93
    M = np.float32([[s, 0, 405-s*250], [0, s, 181-s*187]])
    t2 = cv2.warpAffine(t, M, (800, 600), flags=cv2.INTER_NEAREST)
    m2 = cv2.warpAffine(m, M, (800, 600), flags=cv2.INTER_NEAREST)
    cv2.fillPoly(img, [np.array([(442, 160), (449, 158), (452, 172), (444, 176)])], (255, 240, 196))   # luce tra collo e spalla
    collo = P((720, 455), (740, 425), (925, 430), (930, 480), (720, 490))
    alone = cv2.dilate(m2, np.ones((7, 7), np.uint8)) & ~collo
    orlo = cv2.dilate(m2, np.ones((5, 5), np.uint8)) & ~collo
    img[alone > 0] = (255, 176, 70)
    img[orlo > 0] = (255, 240, 196)
    caldo = t2.astype(float)*(.99, .85, .72)+(6, 0, 0)
    img[m2 > 0] = np.clip(caldo, 0, 255)[m2 > 0]
    print('testa 7', contorno(alone | m2))
    return img

PELLE_SOLE = [(84, 38, 20), (176, 92, 34), (226, 146, 62), (246, 182, 96)]      # scene 13 e 14, luce arancione
CAMICIA = [(74, 60, 98), (150, 144, 176), (216, 214, 226), (255, 253, 244)]

def dove(x0, y0, s, dx=0):
    """Contorni presi da un ingrandimento: punto in alto a sinistra, scala, spostamento nel foglio."""
    return lambda *punti: poligono([(x0+(x-dx)/s, y0+y/s) for x, y in punti])

def canali(img):
    return (img[..., k].astype(int) for k in range(3))

def gamba(img, zona, buio=0, orlo=True):
    """Pantalone lungo sopra una gamba scoperta: pieghe a blocchi, luce al centro, bordo scuro."""
    caso = np.random.default_rng(5)
    piega = cv2.resize(caso.uniform(-.07, .07, (120, 100)), (800, 600), interpolation=cv2.INTER_NEAREST)
    r = np.array(PANTALONI, float)
    for y in np.unique(np.nonzero(zona)[0]):
        xs = np.nonzero(zona[y])[0]
        u = (xs-xs[0])/max(1, xs[-1]-xs[0])
        t = np.clip(.88-1.5*np.abs(u-.4)**1.3-buio+piega[y, xs]+(-.16 if (y//3) % 7 == 0 else 0), 0, 1)
        img[y, xs] = np.stack([np.interp(t*3, range(4), r[:, k]) for k in range(3)], 1)
    if orlo:
        bordo = (zona > 0) & (cv2.erode(zona, np.ones((1, 5), np.uint8)) == 0)
        img[bordo] = PANTALONI[0]

def incolla(img, pezzo, m, x, y, s, luce=(1, 1, 1), orlo=None):
    """Mette un pezzo di un'altra illustrazione: (x, y) e' l'angolo in alto a sinistra."""
    w, h = max(1, round(pezzo.shape[1]*s)), max(1, round(pezzo.shape[0]*s))
    p = cv2.resize(pezzo, (w, h), interpolation=cv2.INTER_NEAREST if s >= .8 else cv2.INTER_AREA)
    q = np.zeros((600, 800), np.uint8)
    q[y:y+h, x:x+w] = cv2.resize(m, (w, h), interpolation=cv2.INTER_NEAREST)
    if orlo is not None:
        img[(cv2.dilate(q, np.ones((3, 3), np.uint8)) > 0) & (q == 0)] = orlo
    v = np.zeros_like(img)
    v[y:y+h, x:x+w] = np.clip(p*np.array(luce), 0, 255)
    img[q > 0] = v[q > 0]
    return q

def zaino():
    """Lo zaino visto da dietro, dalla scena 1, con il rotolo in cima."""
    img = originale('Scena1.png')
    p = img[432:474, 372:415].copy()
    m = np.ones(p.shape[:2], np.uint8)
    m[:3, :4] = m[:3, -8:] = m[-3:, -4:] = 0
    r, g, b = canali(p)
    m[(b > r+30)] = 0
    spesso = 12
    su = spesso-3
    alto = np.zeros((p.shape[0]+su, p.shape[1]+6, 3), np.uint8)
    mm = np.zeros(alto.shape[:2], np.uint8)
    alto[su:, 3:-3], mm[su:, 3:-3] = p, m
    for y in range(spesso):                          # rotolo di coperta
        t = 1-abs(y-spesso*.38)/(spesso*.55)
        alto[y] = np.clip(np.array(CUOIO[0])*(1-t)+np.array((206, 132, 74))*t, 0, 255)
        lato = 2 if y in (0, spesso-1) else 0
        mm[y, lato:mm.shape[1]-lato] = 1
    for x in (0, 1, -1, -2, 12, 13, 35, 36):
        alto[1:spesso-1, x] = CUOIO[0]
    return alto, mm

def scena1():
    img = originale('Scena1.png')
    P = dove(345, 400, 6)
    r, g, b = canali(img)
    acqua = b > r+25
    tinta(img, P((205, 55), (445, 55), (445, 145), (205, 145)), CAPPELLO, .15, 1, acqua)
    tinta(img, P((270, 138), (390, 138), (390, 178), (270, 178)), CAPELLI, 0, 1, acqua)
    tinta(img, P((262, 176), (392, 176), (392, 197), (262, 197)), FOULARD, .3, 1, acqua)
    for manica in (P((120, 205), (208, 195), (188, 262), (165, 305), (60, 305), (60, 250), (118, 252)), P((418, 212), (470, 230), (508, 262), (566, 262), (566, 330), (480, 330), (424, 300))):
        tinta(img, manica, CAMICIA, .2, 1, acqua)
    for mano in (P((58, 165), (140, 165), (130, 218), (116, 255), (58, 255)), P((500, 175), (570, 175), (570, 265), (506, 265))):
        tinta(img, mano, PELLE, .3, 1, acqua)
    tinta(img, P((90, 435), (180, 430), (300, 465), (440, 400), (440, 560), (350, 655), (255, 620), (320, 560), (310, 480), (240, 470), (190, 530), (180, 582), (90, 582)), PANTALONI, .15, 1, acqua)
    return img

def scena2():
    img = originale('Scena2.png')
    P = dove(335, 405, 5, 680)
    r, g, b = canali(img)
    verde = g > r+4
    tinta(img, P((862, 515), (1130, 515), (1215, 580), (1245, 640), (1215, 690), (1150, 690), (1060, 640), (980, 640), (960, 690), (900, 715), (835, 700), (850, 610)), PANTALONI, .1, 1, verde)
    gamba(img, P((832, 690), (962, 690), (925, 740), (905, 785), (800, 785), (810, 735)), .12)
    gamba(img, P((1145, 670), (1252, 640), (1256, 700), (1240, 775), (1160, 775)), .12)
    tinta(img, P((805, 772), (890, 772), (905, 885), (800, 885)), SCARPONI, .1, .9)
    tinta(img, P((1165, 765), (1240, 765), (1300, 830), (1300, 870), (1165, 870)), SCARPONI, .1, .9)
    # stessa testa col cappello della scena della canoa, un po' piu' piccola
    via = P((905, 45), (1250, 45), (1250, 200), (1200, 262), (1150, 262), (970, 264), (905, 180))
    t, m = testa_dietro()
    vuoto = cv2.dilate(via, np.ones((3, 3), np.uint8)) > 0
    for y, x in zip(*np.nonzero(vuoto)):             # dietro la vecchia testa si ripete il verde accanto
        img[y, x] = img[y, x+66 if y > 432 else x+70] if x > 410 else img[y+4, x-66]
    print('testa 2', contorno(incolla(img, t, m, 370, 403, .86)))
    return img

def testa_dietro():
    """Jonny girato di tre quarti, dalla scenetta della canoa: testa con cappello e foulard."""
    img = canoa()
    P = dove(310, 150, 4.5, 720)
    m = P((912, 205), (1000, 160), (990, 105), (1040, 75), (1130, 50), (1200, 48), (1232, 88), (1390, 90), (1395, 140), (1330, 200), (1272, 225), (1258, 262), (1222, 322), (1190, 345), (1110, 330), (1020, 325), (1040, 290), (1020, 262), (915, 262))
    x, y, w, h = cv2.boundingRect(m)
    return img[y:y+h, x:x+w].copy(), m[y:y+h, x:x+w]

def canoa():
    img = originale('Vignetta_Jonny_Fuoco.png')
    P = dove(310, 150, 4.5, 720)
    r, g, b = canali(img)
    fondo = (g > r-6) & (g > 60)
    pelle = ((r > 185) & (g > 90) & (b < 190)) & (P((1045, 200), (1100, 200), (1180, 180), (1262, 185), (1262, 300), (1190, 330), (1050, 262)) > 0)
    tinta(img, P((905, 205), (995, 160), (985, 105), (1040, 72), (1130, 45), (1205, 45), (1235, 85), (1392, 85), (1396, 142), (1345, 158), (1250, 128), (1150, 150), (1060, 195), (1025, 265), (905, 265)), CAPPELLO, .1, 1, fondo)
    tinta(img, P((1030, 215), (1060, 190), (1150, 148), (1250, 130), (1345, 155), (1335, 200), (1275, 222), (1250, 175), (1180, 185), (1120, 240), (1090, 262), (1100, 295), (1050, 300), (1022, 262)), CAPELLI, 0, 1, fondo | pelle)
    collo = P((1020, 292), (1050, 294), (1120, 304), (1190, 322), (1222, 318), (1200, 352), (1120, 338), (1010, 332))
    tinta(img, collo, FOULARD, .45, 1)
    tinta(img, P((890, 385), (1010, 332), (1190, 345), (1250, 372), (1130, 385), (1110, 420), (1150, 560), (1195, 700), (915, 680), (912, 520)), GILET, .1, .95)
    tinta(img, P((925, 750), (1060, 780), (1150, 860), (1200, 985), (1285, 1020), (1265, 1215), (1100, 1215), (1115, 990), (1080, 890), (1060, 960), (1000, 1080), (985, 1205), (855, 1205), (870, 1080), (915, 930)), PANTALONI, .12, 1, fondo & (b > r-10))
    tinta(img, P((840, 1205), (995, 1205), (1000, 1380), (960, 1410), (845, 1410)), SCARPONI, .1, 1)
    tinta(img, P((1100, 1215), (1270, 1212), (1270, 1370), (1405, 1395), (1405, 1450), (1115, 1465)), SCARPONI, .1, 1)
    z, m = zaino()
    incolla(img, z, m, 344, 223, 1.42, (.94, .88, .84), CUOIO[0])
    return img

def scena3():
    img = originale('Scena3.png')
    P = dove(90, 60, 3)
    r, g, b = canali(img)
    chiaro = (g > r-4) & (g > 90)
    accorcia(img, ((337, 64), (380, 100)), (0, 30), [(340, 69), (376, 69), (376, 92), (340, 92)])
    vesti_testa3(img)
    tinta(img, P((412, 420), (610, 425), (590, 520), (540, 555), (455, 525), (420, 480)), FOULARD, .3, 1.1)
    tinta(img, P((826, 345), (880, 325), (950, 325), (955, 415), (990, 415), (980, 490), (850, 490), (858, 430), (830, 400)), PELLE, .3, 1.05, chiaro)
    tinta(img, P((228, 700), (270, 685), (345, 705), (420, 740), (415, 795), (330, 805), (270, 795), (270, 765), (228, 755)), PELLE, .3, 1.05)
    borchia = P((280, 716), (346, 716), (346, 768), (280, 768))      # il bottone del guanto
    img[:] = cv2.inpaint(img, borchia, 3, cv2.INPAINT_TELEA)
    tinta(img, P((365, 860), (560, 820), (690, 800), (755, 910), (750, 1000), (560, 1000), (510, 930), (450, 1010), (330, 1010), (345, 910)), PANTALONI, .15, 1, chiaro)
    gamba(img, P((232, 1000), (452, 1000), (440, 1090), (385, 1190), (345, 1262), (176, 1262), (196, 1160), (228, 1085)))
    gamba(img, P((556, 1000), (764, 1000), (752, 1100), (740, 1258), (578, 1258), (582, 1110)))
    return img

def scena5():
    img = originale('Scena5.png')
    P = dove(355, 350, 5)
    r, g, b = canali(img)
    luce = (r > 205) & (g > 130)
    tinta(img, P((160, 160), (240, 160), (258, 118), (420, 118), (440, 155), (525, 155), (520, 200), (440, 262), (240, 262), (165, 205)), CAPPELLO, 0, .74, luce)
    tinta(img, P((170, 285), (490, 285), (490, 345), (180, 340)), FOULARD, .1, .95, luce)
    for manica in (P((50, 500), (100, 430), (130, 380), (200, 350), (275, 365), (275, 610), (60, 600)), P((440, 380), (525, 375), (520, 470), (560, 520), (665, 560), (665, 625), (560, 625), (470, 580))):
        tinta(img, manica, CAMICIA, 0, .8, luce)
    tinta(img, P((280, 350), (440, 370), (440, 590), (535, 625), (530, 755), (275, 750)), GILET, 0, .8, luce)
    tinta(img, P((140, 780), (300, 780), (270, 960), (240, 1040), (250, 1100), (100, 1100), (115, 960), (140, 860)), PANTALONI, .08, .8, luce)
    tinta(img, P((380, 780), (530, 780), (550, 960), (560, 1100), (440, 1100), (410, 1000), (400, 870)), PANTALONI, .08, .8, luce)
    z, m = zaino()
    incolla(img, z, m, 386, 416, 1.28, (.72, .66, .7), CUOIO[0])
    return img

def scena10():
    img = originale('Scena10.png')
    P = dove(125, 270, 5)
    r, g, b = canali(img)
    cielo = (b > r-10) & (g > 110)
    tinta(img, P((185, 215), (300, 160), (290, 80), (480, 30), (550, 85), (685, 80), (680, 110), (560, 160), (430, 220), (330, 232)), CAPPELLO, .12, 1, cielo)
    tinta(img, P((330, 228), (440, 218), (490, 175), (560, 150), (640, 130), (635, 165), (560, 195), (500, 200), (480, 250), (440, 285), (370, 270)), CAPELLI, 0, 1, cielo | (r > 150))
    tinta(img, P((440, 285), (480, 262), (560, 285), (580, 330), (500, 330), (455, 310)), FOULARD, .4, 1.1, cielo)
    tinta(img, P((490, 330), (560, 330), (590, 365), (600, 490), (650, 520), (640, 560), (500, 565), (478, 560), (482, 420)), CAMICIA, .1, .92, cielo)
    tinta(img, P((275, 670), (420, 640), (600, 625), (600, 800), (440, 800), (425, 750), (405, 810), (240, 800)), PANTALONI, .1, 1, cielo)
    gamba(img, P((240, 785), (412, 790), (375, 870), (330, 950), (312, 1045), (212, 1045), (222, 930), (238, 850)), .3)
    gamba(img, P((438, 785), (602, 785), (592, 900), (588, 1045), (482, 1045), (474, 930), (470, 840)), .36)
    return img

def scena11():
    img = originale('Scena11.png')
    P = dove(365, 105, 5, 620)
    r, g, b = canali(img)
    luce = g > 140
    via = P((765, 90), (870, 70), (960, 20), (1075, 20), (1075, 110), (1100, 200), (1010, 255), (870, 255), (765, 200))
    img[:] = cv2.inpaint(img, via, 4, cv2.INPAINT_TELEA)
    for manica in (P((660, 480), (690, 390), (740, 320), (790, 290), (800, 460), (740, 490)), P((1060, 300), (1130, 320), (1190, 400), (1215, 490), (1130, 480), (1060, 450))):
        tinta(img, manica, CAMICIA, .05, .9, luce)
    tinta(img, P((790, 290), (850, 265), (1010, 265), (1060, 300), (1055, 520), (810, 520), (805, 400)), GILET, .05, .9, luce)
    tinta(img, P((890, 300), (975, 300), (960, 420), (930, 470), (905, 420)), CAMICIA, .1, .9, luce)
    tinta(img, P((845, 262), (1010, 262), (990, 320), (930, 372), (870, 320)), FOULARD, .25, 1, luce)
    cv2.line(img, (365+(1040-620)//5, 105+300//5), (365+(820-620)//5, 105+510//5), CUOIO[1], 4)
    cv2.line(img, (365+(1036-620)//5, 105+298//5), (365+(816-620)//5, 105+508//5), CUOIO[2], 1)
    tinta(img, P((750, 600), (900, 575), (1110, 600), (1120, 760), (1135, 880), (1015, 880), (940, 715), (900, 740), (870, 880), (745, 880), (740, 700)), PANTALONI, .08, .92, luce)
    t, m = testa_jonny()
    x, y, w, h = cv2.boundingRect(m)
    incolla(img, t[y:y+h, x:x+w], m[y:y+h, x:x+w], 391, 117, .41, (.82, .76, .7), CAPPELLO[0])
    return img

def copertina():
    img = originale('Copertina.png')
    P = dove(360, 340, 5)
    r, g, b = canali(img)
    fondo = (g > r) & (g > 60)
    luce = (r > 225) & (g > 200) & (b > 150)
    tinta(img, P((115, 100), (235, 95), (245, 30), (430, 25), (450, 95), (560, 110), (555, 165), (430, 215), (240, 210), (125, 165)), CAPPELLO, .1, 1, fondo | luce)
    tinta(img, P((235, 205), (440, 205), (425, 255), (250, 255)), CAPELLI, 0, 1, fondo | luce)
    tinta(img, P((225, 295), (265, 250), (420, 250), (520, 290), (515, 325), (400, 325), (380, 300), (230, 305)), FOULARD, .3, 1.05, fondo | luce)
    tinta(img, P((45, 490), (150, 330), (190, 330), (190, 440), (160, 530)), CAMICIA, .1, .95, fondo)
    tinta(img, P((405, 340), (510, 320), (575, 490), (470, 530), (420, 480)), CAMICIA, .1, 1, fondo)
    tinta(img, P((190, 310), (400, 310), (420, 540), (210, 550)), GILET, .1, .95, fondo | luce)
    tinta(img, P((55, 610), (120, 600), (165, 630), (155, 695), (70, 700)), PELLE, .25, 1, fondo | luce)
    tinta(img, P((215, 590), (510, 590), (560, 800), (600, 960), (460, 985), (430, 800), (350, 660), (280, 700), (240, 960), (100, 960), (120, 800)), PANTALONI, .05, 1, fondo | luce)
    z, m = zaino()
    incolla(img, z, m, 392, 397, 1.12, (.86, .78, .84), CUOIO[0])
    return img

def tesa(img, x, y, rx, ry, gradi, sopra=None, forza=1):
    """Tesa larga intorno al berretto da volo: diventa il cappello di sempre, con gli occhialoni sopra."""
    prima = img.copy()
    yy, xx = np.mgrid[0:600, 0:800]//2*2             # a quadretti, come il resto
    a = np.radians(gradi)
    u = ((xx-x)*np.cos(a)+(yy-y)*np.sin(a))/rx
    v = (-(xx-x)*np.sin(a)+(yy-y)*np.cos(a))/ry
    v = v+.55*np.abs(u)**2.2-.25                     # i lati salgono un poco
    d = u*u+v*v
    dentro = d < 1
    t = np.clip(.62-.42*v-.12*np.abs(u), .12, .95)
    t = np.where((v > .1) & (v < .34), .9, np.where(v >= .34, .2, t))      # filo di luce, poi il sotto in ombra
    r = np.array(CAPPELLO, float)
    colore = np.stack([np.interp(t*4*forza, range(5), r[:, k]) for k in range(3)], -1)
    img[dentro] = colore[dentro]
    img[(d >= .86) & dentro] = CAPPELLO[0]
    if sopra is not None:
        img[sopra > 0] = prima[sopra > 0]

def scena12():
    img = originale('Scena12.png')
    P = dove(80, 200, 2.8)
    r, g, b = canali(img)
    cielo = (b > r+8) & (g > 100)
    pelle = (r > 225) & (g > 150) & (b > 95)
    grigio = np.abs(r-b) < 26
    occhiali = P((535, 118), (560, 104), (640, 108), (655, 125), (680, 118), (690, 104), (760, 112), (760, 168), (735, 176), (690, 170), (672, 150), (650, 150), (640, 186), (550, 188))
    capelli = P((355, 190), (755, 195), (755, 232), (690, 272), (670, 240), (590, 232), (550, 245), (520, 275), (470, 262), (425, 240), (418, 285), (380, 262))
    tinta(img, capelli, CAPELLI, 0, 1, cielo | pelle)
    tinta(img, P((350, 175), (360, 110), (420, 65), (520, 48), (640, 62), (690, 85), (755, 175), (755, 205), (560, 200), (355, 195)) & ~occhiali, CAPPELLO, .1, 1, cielo)
    tesa(img, 80+560/2.8, 200+194/2.8, 102, 13, 2, occhiali)
    tinta(img, P((352, 325), (395, 300), (460, 400), (525, 425), (500, 470), (440, 520), (400, 520), (355, 500)), GILET, .1, .95, cielo)
    tinta(img, P((420, 262), (500, 330), (560, 345), (590, 375), (545, 425), (470, 412), (405, 345), (385, 290)), FOULARD, .3, 1.1, cielo)
    for mano in (P((415, 560), (500, 560), (595, 590), (600, 640), (560, 668), (470, 640), (415, 610)), P((755, 420), (800, 380), (860, 360), (935, 370), (930, 460), (880, 475), (800, 480), (765, 460))):
        tinta(img, mano, PELLE, .3, 1.05, cielo | grigio & (r > 70))
    tinta(img, P((160, 580), (250, 580), (420, 615), (530, 660), (535, 745), (350, 745), (270, 690), (165, 650)), PANTALONI, .15, 1, cielo)
    tinta(img, P((470, 530), (720, 518), (770, 580), (770, 650), (600, 650), (595, 590), (470, 565)), PANTALONI, .15, 1, cielo)
    gamba(img, P((596, 640), (742, 640), (735, 700), (728, 745), (690, 735), (600, 722)), .05)
    gamba(img, P((360, 738), (512, 738), (500, 800), (490, 850), (440, 862), (372, 850)), .05)
    return img

def scena13():
    img = originale('Scena13.png')
    P = dove(70, 140, 952/360, 960)
    r, g, b = canali(img)
    cielo = (b > r+8) & (g > 90)
    verde = (g > r+8) & (b < g)
    pelle = (r > 200) & (g > 120)
    occhiali = P((1598, 70), (1640, 58), (1700, 66), (1722, 80), (1770, 66), (1795, 100), (1785, 136), (1740, 130), (1700, 128), (1650, 135), (1605, 125))
    tinta(img, P((1362, 195), (1560, 185), (1845, 165), (1822, 222), (1765, 240), (1722, 195), (1600, 190), (1545, 215), (1548, 268), (1502, 225), (1440, 222), (1435, 292), (1385, 240)), CAPELLI, 0, 1, cielo | pelle)
    tinta(img, P((1362, 200), (1375, 110), (1430, 55), (1540, 28), (1650, 32), (1720, 60), (1795, 130), (1850, 160), (1600, 190)) & ~occhiali, CAPPELLO, .08, 1, cielo)
    tesa(img, 70+(1600-960)/2.644, 140+176/2.644, 116, 13, -2, occhiali, .92)
    for manica in (P((1255, 320), (1330, 300), (1385, 360), (1415, 500), (1310, 510), (1275, 560), (1245, 530), (1240, 420)), P((1600, 370), (1640, 400), (1705, 520), (1690, 555), (1600, 530), (1535, 505), (1590, 450))):
        tinta(img, manica, CAMICIA, .2, 1, cielo | verde & (g > r+25))
    tinta(img, P((1190, 440), (1250, 370), (1250, 550), (1150, 520)), GILET, .1, .9)
    tinta(img, P((1385, 300), (1430, 330), (1500, 410), (1590, 390), (1600, 430), (1530, 505), (1460, 520), (1415, 500)), GILET, .12, .95, cielo)
    tinta(img, P((1395, 285), (1440, 282), (1520, 355), (1595, 362), (1600, 385), (1560, 445), (1500, 432), (1440, 385)), FOULARD, .32, 1.1, cielo)
    tinta(img, P((1120, 515), (1240, 540), (1280, 570), (1450, 575), (1690, 550), (1768, 600), (1768, 760), (1700, 790), (1290, 790), (1275, 710), (1130, 680)), PANTALONI, .22, 1.1, ~((g > r+4) & (b < g*.72)))
    tinta(img, P((1450, 540), (1530, 525), (1600, 555), (1690, 600), (1690, 660), (1640, 715), (1560, 690), (1510, 640), (1455, 590)), PELLE_SOLE, .2, 1, verde | cielo)
    return img

def scena14():
    img = originale('Scena14.png')
    P = dove(100, 150, 3)
    r, g, b = canali(img)
    cielo = (g > r+4) & (b > 95)
    verde = (g > r+8) & (b < 90)
    pelle = (r > 205) & (g > 105)
    occhiali = P((604, 95), (650, 84), (712, 95), (735, 110), (770, 98), (815, 115), (815, 155), (770, 162), (735, 150), (690, 160), (625, 158))
    tinta(img, P((385, 215), (600, 205), (860, 190), (825, 250), (780, 235), (770, 212), (620, 222), (570, 240), (560, 292), (530, 262), (455, 255), (455, 330), (410, 300)), CAPELLI, 0, 1, cielo | pelle)
    tinta(img, P((382, 235), (400, 160), (460, 95), (590, 65), (690, 68), (820, 110), (862, 190), (800, 210), (560, 215)) & ~occhiali, CAPPELLO, .06, 1, cielo | verde)
    tesa(img, 100+625/3, 150+192/3, 104, 12, -2, occhiali, .88)
    for manica in (P((255, 420), (350, 365), (430, 355), (440, 470), (390, 545), (330, 545), (270, 545), (222, 598), (180, 560), (182, 510)), P((655, 415), (780, 520), (710, 560), (700, 615), (600, 560), (640, 500))):
        tinta(img, manica, CAMICIA, .15, .92, cielo)
    tinta(img, P((440, 350), (480, 400), (560, 465), (650, 430), (650, 520), (590, 560), (555, 600), (440, 580), (370, 560), (440, 480)), GILET, .1, .92, cielo | (r > 215))
    tinta(img, P((440, 335), (490, 345), (560, 405), (650, 405), (650, 435), (585, 480), (510, 450), (445, 390)), FOULARD, .3, 1.05, cielo)
    tinta(img, P((820, 560), (960, 470), (1005, 505), (985, 610), (880, 630), (825, 600)), PELLE_SOLE, .25, 1, (r > 235) & (g > 160) | cielo)
    tinta(img, P((225, 600), (330, 610), (440, 640), (580, 615), (720, 710), (715, 835), (500, 835), (440, 790), (430, 865), (238, 865), (250, 740)), PANTALONI, .12, 1.05, ~((g > r+4) & (b < g*.62)))
    tinta(img, P((95, 280), (140, 220), (390, 222), (408, 300), (270, 345), (140, 350)), CUOIO, .15, 1, ~verde)
    return img

TUTTE = dict(scena1=scena1, scena2=scena2, scena3=scena3, scena5=scena5, scena7=scena7, scena10=scena10, scena11=scena11, scena12=scena12, scena13=scena13, scena14=scena14,
             vignetta_jonny_fuoco=canoa, copertina=copertina)

if __name__ == '__main__':
    for nome, fai in TUTTE.items():
        Image.fromarray(fai()).save(assets/f'{nome}.webp', quality=94, method=5)
