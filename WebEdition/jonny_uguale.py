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
CAPELLI = [(34, 16, 22), (72, 38, 30), (118, 70, 42), (160, 104, 60)]     # castani, come nell'illustrazione della scena 3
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

def testa_girata(verso, bocca='sorriso'):
    """La stessa testa vista di 'profilo' (guarda a destra) o di 'spalle': cappello della scena 3,
    il resto disegnato a quadretti con gli stessi colori. Le misure sono quelle della scena 3."""
    foto, _ = testa_jonny()
    k = 3                                            # lato di un quadretto
    t, m = np.zeros((600, 800, 3), np.uint8), np.zeros((600, 800), np.uint8)
    caso = np.random.default_rng(3)
    def riempi(punti, colore, bordo=None):
        z = poligono(punti)[1::k, 1::k]
        z = cv2.resize(z, None, fx=k, fy=k, interpolation=cv2.INTER_NEAREST)[:600, :800] > 0
        if bordo is not None:
            largo = cv2.dilate(z.astype(np.uint8), np.ones((2*k+1, 2*k+1), np.uint8)) > 0
            t[largo], m[largo] = bordo, 1
        t[z], m[z] = colore, 1
        return z
    def ciocche(z, cx):                              # capelli: strisce verticali, luce verso l'alto
        ys, xs = np.nonzero(z)
        riga = caso.uniform(-.16, .16, 300)
        u = .56-np.abs(xs-cx)/110-(ys-130)/190+riga[(xs//k+(ys//(3*k))) % 300]
        c = np.array(CAPELLI, float)
        t[ys, xs] = np.stack([np.interp(np.clip(u, 0, 1)*3, range(4), c[:, i]) for i in range(3)], 1)
    chiara, media, ombra, scuro = (255, 238, 184), (250, 206, 146), (226, 134, 98), (92, 28, 40)
    def foulard(punti, luce, nodo=None):
        riempi(punti, FOULARD[2], FOULARD[0])
        riempi(luce, FOULARD[3])
        if nodo:
            riempi(nodo, FOULARD[1])
    if verso == 'profilo':
        riempi([(238, 168), (276, 174), (276, 190), (238, 190)], ombra, scuro)
        foulard([(230, 180), (252, 184), (282, 184), (292, 190), (286, 204), (274, 212), (262, 203), (232, 197)], [(236, 184), (252, 188), (280, 188), (284, 191), (262, 194), (238, 190)], [(262, 198), (284, 196), (276, 206), (268, 203)])
        riempi([(252, 128), (305, 128), (306, 146), (304, 151), (311, 160), (305, 164), (306, 172), (303, 180), (295, 185), (278, 184), (262, 176), (254, 166)], chiara, scuro)
        riempi([(256, 168), (268, 176), (282, 181), (300, 180), (296, 185), (278, 185), (260, 176)], media)
        riempi([(256, 170), (264, 177), (274, 182), (262, 178)], ombra)
        ciocche(riempi([(218, 126), (308, 126), (310, 140), (304, 136), (300, 145), (293, 136), (286, 143), (279, 135), (272, 142), (268, 158), (262, 150), (256, 170), (250, 180), (240, 182), (228, 172), (219, 154)], CAPELLI[1], CAPELLI[0]), 246)
        riempi([(250, 150), (258, 147), (263, 153), (261, 164), (254, 167), (249, 160)], media, scuro)
        riempi([(254, 154), (259, 154), (258, 162), (254, 162)], ombra)
        riempi([(284, 146), (303, 145), (303, 149), (284, 150)] if bocca != 'seria' else [(283, 143), (303, 147), (303, 151), (283, 147)], CAPELLI[0])      # sopracciglio
        riempi([(287, 152), (299, 152), (299, 165), (287, 165)], (34, 20, 40))
        riempi([(290, 158), (296, 158), (296, 164), (290, 164)], (30, 104, 104))
        riempi([(287, 153), (291, 153), (291, 158), (287, 158)], (255, 255, 255))
        riempi([(278, 166), (285, 166), (285, 171), (278, 171)], media)
        riempi([(295, 174), (304, 174), (304, 176), (295, 176)] if bocca == 'seria' else [(292, 172), (296, 172), (298, 175), (305, 175), (305, 178), (296, 178)], (176, 58, 60))
    else:
        riempi([(244, 166), (282, 166), (284, 190), (242, 190)], ombra, scuro)
        ciocche(riempi([(218, 126), (302, 126), (302, 146), (297, 162), (287, 175), (278, 179), (272, 175), (264, 181), (256, 175), (248, 179), (238, 174), (226, 162), (219, 146)], CAPELLI[1], CAPELLI[0]), 256)
        riempi([(289, 146), (296, 143), (302, 148), (300, 160), (293, 164), (288, 157)], media, scuro)
        riempi([(293, 150), (298, 150), (296, 159), (293, 159)], ombra)
        foulard([(238, 180), (252, 184), (276, 184), (288, 180), (291, 190), (278, 197), (265, 208), (252, 198), (237, 190)], [(242, 184), (254, 188), (274, 188), (286, 184), (274, 192), (254, 192)], [(256, 197), (274, 196), (265, 205)])
    zona = poligono([(150, 80), (300, 80), (350, 118), (346, 140), (322, 146), (300, 140), (262, 131), (236, 129), (216, 137), (200, 142), (196, 153), (150, 146)])
    _, viva = testa_jonny()
    c = (zona > 0) & (viva > 0) & ~(poligono([(296, 106), (322, 106), (322, 118), (300, 118)]) > 0)
    c[128:] &= ~((foto.min(2) > 150) | ((foto[..., 0] > 190) & (foto[..., 1] < 190)))[128:]
    ombra_tesa = poligono([(206, 126), (312, 128), (312, 138), (206, 138)]) > 0
    t[ombra_tesa & (m > 0)] = (t[ombra_tesa & (m > 0)]*.62).astype(np.uint8)
    t[c], m[c] = foto[c], 1
    buio = (poligono([(192, 138), (222, 132), (216, 142), (205, 150), (190, 155)]) > 0) & (m == 0)       # sotto la tesa, dov'era l'orecchio
    t[buio], m[buio] = (62, 28, 40), 1
    return t, m

def testa_trequarti(bocca='sorriso', su=False):
    """Il viso della scena 3 girato verso destra: stesso cappello, stessa pelle, stessi occhi grandi.
    'su' alza lo sguardo. Da usare dove Jonny guarda qualcuno e il viso si deve leggere bene."""
    t, m = testa_jonny()
    k = 2
    def riempi(punti, colore, dentro=None):
        z = cv2.resize(poligono(punti)[::k, ::k], None, fx=k, fy=k, interpolation=cv2.INTER_NEAREST)[:600, :800] > 0
        if dentro is not None:
            z &= dentro
        t[z], m[z] = colore, 1
        return z
    pelle, rosa, ombra, rosso, nero = (255, 240, 186), (252, 206, 148), (236, 146, 104), (150, 24, 44), (22, 10, 24)
    m[142:200, 196:226] = 0
    m[158:172, 292:300] = 0
    m[(t.min(2) > 200) & (poligono([(299, 146), (322, 146), (322, 164), (299, 164)]) > 0)] = 0      # cielo tra i capelli
    riempi([(190, 138), (222, 132), (216, 144), (206, 151), (190, 155)], (62, 28, 40))              # sotto la tesa, dov'era l'orecchio
    # contorno del viso, poi pelle: la guancia vicina e' larga, il naso sporge a destra
    riempi([(222, 132), (298, 136), (299, 150), (305, 158), (304, 164), (298, 167), (298, 174), (292, 184), (282, 190), (254, 190), (238, 184), (224, 172), (218, 158)], rosso)
    viso = riempi([(224, 134), (296, 138), (296, 150), (302, 158), (301, 162), (295, 165), (295, 173), (289, 182), (280, 187), (256, 187), (241, 181), (228, 170), (222, 158)], pelle)
    riempi([(228, 168), (241, 177), (256, 183), (281, 183), (292, 174), (289, 183), (280, 188), (256, 188), (240, 182)], rosa, viso)
    riempi([(227, 169), (240, 180), (254, 186), (244, 186), (232, 178)], ombra, viso)
    riempi([(296, 160), (302, 160), (301, 164), (296, 165)], ombra)
    riempi([(242, 164), (252, 164), (252, 170), (242, 170)], rosa, viso)
    # capelli: nuca e basetta dietro l'orecchio, ciuffo sotto la tesa
    c = CAPELLI
    riempi([(204, 134), (236, 130), (240, 146), (236, 152), (238, 164), (230, 168), (228, 180), (218, 176), (208, 162), (203, 148)], c[0])
    riempi([(208, 136), (234, 134), (237, 144), (232, 154), (228, 172), (220, 172), (212, 160), (207, 148)], c[1])
    for x, y0, y1 in ((211, 138, 154), (217, 138, 166), (223, 138, 172), (229, 136, 146)):
        riempi([(x, y0), (x+3, y0), (x+3, y1), (x, y1)], c[2])
    riempi([(236, 128), (300, 132), (300, 140), (294, 137), (288, 142), (280, 137), (274, 139), (266, 136), (258, 139), (250, 136), (244, 146), (238, 148)], c[0])
    riempi([(240, 128), (298, 132), (290, 139), (282, 133), (276, 138), (268, 131), (260, 136), (250, 131), (242, 139)], c[1])
    # orecchio, piu' vicino al centro che nel viso di fronte
    riempi([(226, 144), (236, 142), (244, 146), (246, 156), (240, 166), (232, 168), (226, 160)], rosso)
    riempi([(228, 146), (236, 144), (242, 148), (244, 156), (238, 164), (232, 165), (228, 158)], rosa)
    riempi([(232, 150), (238, 150), (240, 155), (236, 161), (232, 160)], ombra)
    # occhi grandi, con l'iride verso destra
    d = -2 if su else 0
    serio = bocca == 'seria'
    riempi([(254, 139), (272, 143), (272, 147), (254, 143)] if serio else [(254, 140), (260, 137), (272, 138), (272, 142), (260, 141), (254, 143)], nero)      # sopracciglia
    riempi([(284, 143), (296, 140), (296, 144), (284, 147)] if serio else [(284, 138), (296, 139), (296, 143), (284, 142)], nero)
    for x0, x1, i0 in ((256, 272, 261), (284, 295, 287)):
        riempi([(x0, 147), (x1, 147), (x1, 160), (x0, 160)], (244, 246, 250))
        riempi([(x0-2, 146), (x1+1, 146), (x1+1, 149), (x0-2, 149)], nero)
        riempi([(i0, 148), (x1, 148), (x1, 160+d), (i0, 160+d)], (14, 18, 46))
        riempi([(i0+2, 153+d), (x1-3, 153+d), (x1-3, 158+d), (i0+2, 158+d)], (16, 84, 92))
        riempi([(x1-4, 150), (x1-1, 150), (x1-1, 153), (x1-4, 153)], (255, 255, 255))
    if serio:
        z = np.zeros(t.shape[:2], np.uint8)            # sotto gli occhi; pende di quanto la testa si alza, cosi' resta diritta
        cv2.fillPoly(z, [np.round(np.array([(269, 169.5), (291, 172.6), (291, 176), (269, 172.9)])*16).astype(np.int32)], 1, cv2.LINE_8, 4)
        t[z > 0] = rosso
    elif bocca == 'aperta':
        riempi([(272, 168), (286, 168), (289, 174), (286, 181), (274, 181), (270, 174)], rosso)
        riempi([(274, 171), (285, 171), (286, 175), (284, 179), (275, 179), (273, 175)], (54, 14, 30))
        riempi([(276, 176), (284, 176), (283, 179), (277, 179)], (206, 92, 84))
    else:
        riempi([(262, 168), (265, 168), (268, 173), (288, 172), (288, 175), (268, 177), (262, 173)], (200, 40, 44))
    dolce = cv2.GaussianBlur(t, (3, 3), .7)          # la stessa morbidezza del disegno originale
    interno = cv2.erode(m, np.ones((5, 5), np.uint8)) > 0
    t[interno] = dolce[interno]
    return t, m

def testa_unica(img, x, y, s, luce=(1, 1, 1), bocca=None, via=None, cielo=None, orlo=CAPPELLO[0], verso=None, gradi=0):
    """Mette la testa di Jonny col mento in (x, y). 'via' e' la testa vecchia: ai lati torna lo sfondo."""
    if verso:
        t, m = testa_trequarti(bocca, gradi > 0) if verso == 'trequarti' else testa_girata(verso, bocca)
        if gradi:                                    # alza lo sguardo
            M = cv2.getRotationMatrix2D((262, 187), gradi, 1)
            t, m = (cv2.warpAffine(q, M, (800, 600), flags=cv2.INTER_NEAREST) for q in (t, m))
        bocca = None
    else:
        t, m = testa_jonny()
    t[(m > 0) & (t.min(2) > 225) & (poligono([(300, 145), (330, 145), (330, 165), (300, 165)]) > 0) & (not verso)] = CAPELLI[1]
    if not verso:
        m[:, 300:][:118] = np.where(poligono([(297, 109), (320, 109), (320, 117), (297, 117)])[:118, 300:] > 0, 0, m[:, 300:][:118])
    if bocca:                                        # via il sorriso: seria o a bocca aperta
        zona = cv2.dilate(poligono([(239, 158), (247, 158), (256, 167), (276, 168), (279, 174), (252, 176), (240, 166)]), np.ones((3, 3), np.uint8))
        t[zona > 0] = (255, 240, 184)
        if bocca == 'seria':
            t[168:171, 250:271] = PELLE[0]
            t[171:173, 253:268] = (244, 196, 140)
        else:
            cv2.ellipse(t, (262, 170), (9, 9), 0, 0, 360, PELLE[0], -1)
            cv2.ellipse(t, (262, 171), (6, 6), 0, 0, 360, (54, 14, 30), -1)
            t[174:177, 257:268] = (206, 92, 84)
    if via is not None:
        via = cv2.dilate(via, np.ones((7, 7), np.uint8))
        img[:] = cv2.inpaint(img, via, 5, cv2.INPAINT_TELEA)
        if cielo:                                    # (da x, angolo di un pezzo di cielo pulito): niente sbavature
            da, cx, cy = cielo
            yy, xx = np.nonzero(via)
            yy, xx = yy[xx > da], xx[xx > da]
            img[yy, xx] = img[cy+yy % 12, cx+xx % 12]
    bx, by, w, h = cv2.boundingRect(m)
    grande = cv2.resize(t[by:by+h, bx:bx+w], None, fx=4, fy=4, interpolation=cv2.INTER_NEAREST)
    return incolla(img, grande, cv2.resize(m[by:by+h, bx:bx+w], None, fx=4, fy=4, interpolation=cv2.INTER_NEAREST), round(x-(262-bx)*s), round(y-(187-by)*s), s/4, luce, orlo)

def nodo(img, x, y, l):
    """Il foulard che spunta sotto il mento nelle figure piccole."""
    for k, c in ((2, FOULARD[0]), (0, FOULARD[2])):
        cv2.fillPoly(img, [np.array([(x-l-k, y-4), (x+l+k, y-4), (x+l-3+k, y+6), (x+3, y+13+k), (x-l+2-k, y+7)])], c)
    cv2.fillPoly(img, [np.array([(x-l+4, y+5), (x+l-6, y+4), (x+2, y+8)])], FOULARD[3])
    cv2.line(img, (x-6, y+9), (x+6, y+8), FOULARD[1], 1)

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

PELLE_SOLE = [(96, 36, 40), (190, 98, 62), (244, 172, 108), (255, 214, 150)]      # scene 13 e 14, luce calda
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

def senza_scritta(img, x0, y0, x1, y1):
    """Via la scritta rossa stampata sull'illustrazione: il testo lo mette il gioco."""
    z = img[y0:y1, x0:x1].astype(int)
    m = np.zeros((600, 800), np.uint8)
    m[y0:y1, x0:x1] = (z[..., 0] > z[..., 1]+55) & (z[..., 0] > z[..., 2]+40)
    img[:] = cv2.inpaint(img, cv2.dilate(m, np.ones((5, 5), np.uint8)), 4, cv2.INPAINT_TELEA)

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
    # l'ombra nera sotto i piedi resterebbe sul sentiero mentre Jonny cammina
    piedi = cv2.dilate(P((800, 772), (905, 772), (905, 885), (800, 885)) | P((1165, 765), (1300, 830), (1300, 870), (1165, 870)), np.ones((3, 3), np.uint8))
    ys, xs = np.nonzero((img[568:590, 305:462].max(2) < 62) & (piedi[568:590, 305:462] == 0))
    img[ys+568, xs+305] = img[590+ys % 9, xs+305]
    via = P((905, 45), (1250, 45), (1250, 200), (1200, 262), (1150, 262), (970, 264), (905, 180))
    vuoto = cv2.dilate(via, np.ones((3, 3), np.uint8)) > 0
    for y, x in zip(*np.nonzero(vuoto)):             # dietro la vecchia testa si ripete il verde accanto
        img[y, x] = img[y, x+66 if y > 432 else x+70] if x > 410 else img[y+4, x-66]
    print('testa 2', contorno(cv2.dilate(testa_unica(img, 412, 458, .54, (.95, .92, .88), verso='spalle'), np.ones((3, 3), np.uint8))))
    return img

def testa_molo():
    """Il volto dell'illustrazione originale, rivolto alla canoa, con i colori e l'occhio grande di Jonny."""
    t=np.array(Image.open(qui.parent/'Background'/'Vignetta_Jonny_Fuoco.png').convert('RGB'))[250:400,440:620].copy()
    def Z(*p):
        z=np.zeros(t.shape[:2],np.uint8);cv2.fillPoly(z,[np.round(np.array(p)/8).astype(np.int32)],1);return z
    def riga(p,c,s=1):cv2.polylines(t,[np.round(np.array(p)/8).astype(np.int32)],False,c,s)
    m=Z((82,720),(180,610),(290,548),(300,500),(268,430),(275,350),(330,308),(430,262),(540,215),(600,190),(720,190),(785,230),(822,300),(1095,296),(1195,360),(1190,480),(1135,492),(1120,550),(1070,585),(1020,650),(950,690),(935,730),(888,745),(895,870),(865,930),(835,960),(815,1005),(770,1030),(660,1015),(560,965),(440,955),(380,935),(330,905),(328,850),(140,855),(82,805))
    r,g,b=(t[...,k].astype(int) for k in range(3))
    fuori=((g>=r-12)&(g>70)&(b>40)).astype(np.uint8)      # la giungla rimasta dentro il contorno
    f=(1-m)|cv2.erode(Z((890,690),(920,690),(920,980),(850,980),(900,880)),np.ones((1,1),np.uint8))
    for _ in range(9):f=((f>0)|((cv2.dilate(f,np.ones((3,3),np.uint8))>0)&(fuori>0))).astype(np.uint8)
    m=cv2.morphologyEx((1-f).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    capelli=Z((330,700),(410,640),(500,590),(700,492),(860,460),(950,462),(1000,520),(1030,640),(940,745),(895,725),(870,625),(760,625),(690,650),(610,710),(550,800),(498,765),(490,665),(415,665),(400,760),(470,845),(520,860),(440,955),(380,940),(328,905))
    lume=t@np.array([.3,.59,.11])
    viso=Z((400,670),(480,655),(500,760),(550,800),(610,710),(690,650),(760,622),(880,622),(890,745),(895,870),(865,930),(835,960),(815,1005),(770,1025),(660,1010),(560,955),(440,950),(520,860),(420,810))
    pelle=(viso>0)&(r>120)&(r>b+45)|(viso>0)&(lume>150)
    cap=(m>0)&(capelli==0)&(viso==0)
    # cappello: marrone chiaro in alto, scuro sotto la tesa
    x=np.clip(lume/150,0,1);sotto=Z((85,800),(300,560),(560,520),(840,415),(1130,385),(1180,480),(1080,585),(950,470),(700,492),(410,645),(330,850),(140,850))>0
    def rampa(R,v):R=np.array(R,float);return np.stack([np.interp(v*(len(R)-1),range(len(R)),R[:,k]) for k in range(3)],-1)
    su=rampa(CAPPELLO,np.clip(.20+x*.95,0,1));giu=rampa(CAPPELLO,np.clip(.02+x*.7,0,1))
    nero=lume<16
    t[cap]=np.where((sotto|nero)[...,None],giu,su)[cap]
    h=(capelli>0)&~pelle
    t[h]=rampa(CAPELLI,np.clip(.22+(lume/120),0,1))[h]
    v=np.clip((lume-70)/130,0,1)
    t[pelle]=rampa([(196,96,70),(240,164,116),(255,212,154),(255,236,184),(255,248,214)],v)[pelle]
    # occhio grande come nella scena del Golem, sopracciglio e sorriso
    via=Z((672,655),(818,645),(818,790),(676,780))|Z((715,890),(815,890),(815,930),(715,930))
    t[:]=cv2.inpaint(t,via,3,cv2.INPAINT_TELEA)
    liscia=cv2.GaussianBlur(t,(9,9),2.5);t[via>0]=liscia[via>0]
    def q(x0,y0,x1,y1,c):t[round(y0/8):round(y1/8),round(x0/8):round(x1/8)]=c
    q(688,696,808,792,(246,248,250));q(728,696,808,792,(16,20,46));q(744,736,784,776,(18,92,98));q(776,704,800,728,(255,255,255))
    q(672,680,816,704,(24,10,24));q(664,696,688,712,(24,10,24))
    riga([(664,648),(720,626),(806,632)],(62,30,28),2)
    riga([(700,896),(728,916),(784,916),(824,892)],(186,40,46),2)
    riga([(600,860),(640,868)],(246,176,130),2)
    return t,m

def metti_testa_molo(img, k=1.14):
    """La testa della vignetta della canoa, un po' piu' grande dell'originale: la nuca resta sul collo."""
    t,m=testa_molo();sx,sy=.78125*k,.5859*k
    nodo(img,405,227,19)
    ax,ay=60,120;X,Y=394,219
    M=np.float32([[sx,0,X-ax*sx],[0,sy,Y-ay*sy]])
    p=cv2.warpAffine(cv2.GaussianBlur(t,(3,3),.5),M,(800,600),flags=cv2.INTER_LINEAR)
    q=(cv2.warpAffine(m.astype(np.float32),M,(800,600))>.5).astype(np.uint8)
    o=(cv2.dilate(q,np.ones((3,3),np.uint8))>0)&(q==0);img[o]=CAPPELLO[0];img[q>0]=p[q>0]

def canoa():
    img = originale('Vignetta_Jonny_Fuoco.png')
    P = dove(310, 150, 4.5, 720)
    r, g, b = canali(img)
    fondo = (g > r-6) & (g > 60)
    collo = P((1020, 292), (1050, 294), (1120, 304), (1190, 322), (1222, 318), (1200, 352), (1120, 338), (1010, 332))
    tinta(img, collo, FOULARD, .45, 1)
    tinta(img, P((890, 385), (1010, 332), (1190, 345), (1250, 372), (1130, 385), (1110, 420), (1150, 560), (1195, 700), (915, 680), (912, 520)), GILET, .1, .95)
    tinta(img, P((925, 750), (1060, 780), (1150, 860), (1200, 985), (1285, 1020), (1265, 1215), (1100, 1215), (1115, 990), (1080, 890), (1060, 960), (1000, 1080), (985, 1205), (855, 1205), (870, 1080), (915, 930)), PANTALONI, .12, 1, fondo & (b > r-10))
    tinta(img, P((840, 1205), (995, 1205), (1000, 1380), (960, 1410), (845, 1410)), SCARPONI, .1, 1)
    tinta(img, P((1100, 1215), (1270, 1212), (1270, 1370), (1405, 1395), (1405, 1450), (1115, 1465)), SCARPONI, .1, 1)
    z, m = zaino()
    incolla(img, z, m, 344, 223, 1.42, (.94, .88, .84), CUOIO[0])
    vecchia = P((895, 205), (985, 160), (975, 100), (1040, 62), (1130, 38), (1210, 38), (1240, 78), (1400, 78), (1405, 150), (1345, 205), (1280, 235), (1265, 275), (1225, 325), (1190, 335), (1090, 312), (1030, 300), (1015, 270), (900, 275))
    img[:] = cv2.inpaint(img, cv2.dilate(vecchia, np.ones((7, 7), np.uint8)), 5, cv2.INPAINT_TELEA)
    metti_testa_molo(img)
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
    tinta(img, P((440, 285), (480, 262), (560, 285), (580, 330), (500, 330), (455, 310)), FOULARD, .4, 1.1, cielo)
    tinta(img, P((490, 330), (560, 330), (590, 365), (600, 490), (650, 520), (640, 560), (500, 565), (478, 560), (482, 420)), CAMICIA, .1, .92, cielo)
    tinta(img, P((275, 670), (420, 640), (600, 625), (600, 800), (440, 800), (425, 750), (405, 810), (240, 800)), PANTALONI, .1, 1, cielo)
    gamba(img, P((240, 785), (412, 790), (375, 870), (330, 950), (312, 1045), (212, 1045), (222, 930), (238, 850)), .3)
    gamba(img, P((438, 785), (602, 785), (592, 900), (588, 1045), (482, 1045), (474, 930), (470, 840)), .36)
    tinta(img, P((590, 550), (640, 545), (700, 650), (720, 720), (700, 760), (650, 770), (620, 700)), PELLE, .2, .9, cielo)
    img[:] = cv2.inpaint(img, cv2.dilate(P((185, 215), (300, 160), (290, 80), (480, 30), (550, 85), (690, 78), (685, 115), (640, 135), (635, 170), (590, 270), (560, 285), (470, 270), (440, 290), (370, 275), (330, 235)), np.ones((7, 7), np.uint8)), 5, cv2.INPAINT_TELEA)
    # inquadratura piu' stretta: Jonny e Karu piu' grandi, il viso si legge
    x0, y0, z = 84, 78, 1.25
    img = cv2.resize(img[y0:y0+480, x0:x0+640], (800, 600), interpolation=cv2.INTER_CUBIC)
    nodo(img, round((227-x0)*z), round((334-y0)*z), 21)
    testa_unica(img, round((226-x0)*z), round((334-y0)*z), .74, (.98, .94, .9), 'seria', verso='trequarti', gradi=8)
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
    incolla(img, t[y:y+h, x:x+w], m[y:y+h, x:x+w], 384, 109, .48, (.92, .86, .8), CAPPELLO[0])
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
    # mani guantate, avambracci e scarponi come nelle altre scene
    pelle = [(120, 58, 48), (196, 116, 80), (238, 170, 120), (255, 214, 164)]
    scuro = fondo | luce | ((r < 95) & (b < 80))
    tinta(img, P((44, 500), (135, 500), (135, 612), (60, 615)), pelle, .1, .9, scuro)
    tinta(img, P((480, 515), (590, 490), (640, 560), (655, 590), (560, 600)), pelle, .1, .9, scuro)
    tinta(img, P((560, 585), (655, 570), (728, 575), (735, 650), (640, 690), (560, 700)), PELLE, .2, .95, fondo | luce)
    tinta(img, P((85, 838), (245, 838), (240, 985), (70, 985)), SCARPONI, .15, .8, fondo | luce)
    tinta(img, P((435, 838), (615, 838), (640, 990), (440, 990)), SCARPONI, .15, .8, fondo | luce)
    for a, b in ((118, 216), (458, 570)):
        cv2.line(img, (360+a//5, 507), (360+b//5, 507), (176, 108, 66), 2)
    return img

def scena9():
    img = originale('Scena9.png')
    r, g, b = canali(img)
    rosso = (r > g+45) & (r > b+30)
    tinta(img, poligono([(405, 158), (424, 150), (430, 138), (482, 138), (490, 160), (514, 170), (508, 182), (470, 184), (440, 178), (410, 172)]), CAPPELLO, .08, .95, (g > r-4) & (g > 80))
    tinta(img, poligono([(476, 186), (575, 180), (575, 212), (476, 212)]), FOULARD, .25, 1.05, ~rosso)
    return img

def scena12():
    img = originale('Scena12.png')
    P = dove(80, 200, 2.8)
    r, g, b = canali(img)
    cielo = (b > r+8) & (g > 100)
    grigio = np.abs(r-b) < 26
    tinta(img, P((352, 325), (395, 300), (460, 400), (525, 425), (500, 470), (440, 520), (400, 520), (355, 500)), GILET, .1, .95, cielo)
    tinta(img, P((420, 262), (500, 330), (560, 345), (590, 375), (545, 425), (470, 412), (405, 345), (385, 290)), FOULARD, .3, 1.1, cielo)
    for mano in (P((415, 560), (500, 560), (595, 590), (600, 640), (560, 668), (470, 640), (415, 610)), P((755, 420), (800, 380), (860, 360), (935, 370), (930, 460), (880, 475), (800, 480), (765, 460))):
        tinta(img, mano, PELLE, .3, 1.05, cielo | grigio & (r > 70))
    tinta(img, P((160, 580), (250, 580), (420, 615), (530, 660), (535, 745), (350, 745), (270, 690), (165, 650)), PANTALONI, .15, 1, cielo)
    tinta(img, P((470, 530), (720, 518), (770, 580), (770, 650), (600, 650), (595, 590), (470, 565)), PANTALONI, .15, 1, cielo)
    gamba(img, P((596, 640), (742, 640), (735, 700), (728, 745), (690, 735), (600, 722)), .05)
    gamba(img, P((360, 738), (512, 738), (500, 800), (490, 850), (440, 862), (372, 850)), .05)
    vecchia = poligono([(206, 262), (208, 244), (218, 228), (250, 218), (295, 216), (330, 230), (352, 240), (352, 262), (350, 280), (336, 288), (322, 306), (306, 322), (285, 322), (258, 308), (234, 300), (228, 282), (208, 278)])
    via = cv2.dilate(vecchia, np.ones((7, 7), np.uint8))
    for y, x in zip(*np.nonzero(via[:262, :300])):     # i tiranti dell'ala proseguono dietro il cappello
        img[y, x] = img[y-21, x-25]
    vecchia[:262, :300] = 0
    testa_unica(img, 290, 323, 1, via=vecchia)
    return img

def scena13():
    img = originale('Scena13.png')
    P = dove(70, 140, 952/360, 960)
    r, g, b = canali(img)
    cielo = (b > r+8) & (g > 90)
    verde = (g > r+8) & (b < g)
    for manica in (P((1255, 320), (1330, 300), (1385, 360), (1415, 500), (1310, 510), (1275, 560), (1245, 530), (1240, 420)), P((1600, 370), (1640, 400), (1705, 520), (1690, 555), (1600, 530), (1535, 505), (1590, 450))):
        tinta(img, manica, CAMICIA, .2, 1, cielo | verde & (g > r+25))
    tinta(img, P((1190, 440), (1250, 370), (1250, 550), (1150, 520)), GILET, .1, .9)
    tinta(img, P((1385, 300), (1430, 330), (1500, 410), (1590, 390), (1600, 430), (1530, 505), (1460, 520), (1415, 500)), GILET, .12, .95, cielo)
    tinta(img, P((1395, 285), (1440, 282), (1520, 355), (1595, 362), (1600, 385), (1560, 445), (1500, 432), (1440, 385)), FOULARD, .32, 1.1, cielo)
    tinta(img, P((1120, 515), (1240, 540), (1280, 570), (1450, 575), (1690, 550), (1768, 600), (1768, 760), (1700, 790), (1290, 790), (1275, 710), (1130, 680)), PANTALONI, .22, 1.1, ~((g > r+4) & (b < g*.72)))
    tinta(img, P((1450, 540), (1530, 525), (1600, 555), (1690, 600), (1690, 660), (1640, 715), (1560, 690), (1510, 640), (1455, 590)), PELLE_SOLE, .2, 1, verde | cielo)
    tinta(img, poligono([(84, 236), (112, 214), (150, 210), (196, 216), (196, 252), (176, 268), (150, 352), (110, 344), (92, 318)]), GILET, .08, 1, (b > r+30) & (g > 120))
    pelle = (r > g+30) & (g > b+25) & (r > 110)
    tinta(img, poligono([(188, 326), (262, 330), (272, 362), (240, 362), (188, 350)]), PELLE_SOLE, .1, 1, ~pelle)
    tinta(img, poligono([(286, 338), (350, 330), (352, 362), (330, 360), (300, 350)]), PELLE_SOLE, .1, 1, ~pelle)
    tinta(img, poligono([(250, 246), (276, 252), (300, 276), (322, 280), (318, 300), (280, 284), (262, 268)]), PELLE_SOLE, .1, .8, ~pelle)
    testa_unica(img, 318, 279, 1.18, (1, .95, .86), 'seria', cielo=(376, 402, 176), via=poligono([(220, 222), (226, 180), (262, 158), (308, 148), (350, 156), (384, 166), (388, 190), (402, 204), (396, 226), (366, 232), (366, 250), (344, 270), (324, 280), (300, 276), (276, 252), (250, 246), (244, 232)]))
    return img

def scena14():
    img = originale('Scena14.png')
    P = dove(100, 150, 3)
    r, g, b = canali(img)
    cielo = (g > r+4) & (b > 95)
    verde = (g > r+8) & (b < 90)
    for manica in (P((255, 420), (350, 365), (430, 355), (440, 470), (390, 545), (330, 545), (270, 545), (222, 598), (180, 560), (182, 510)), P((655, 415), (780, 520), (710, 560), (700, 615), (600, 560), (640, 500))):
        tinta(img, manica, CAMICIA, .15, .92, cielo)
    tinta(img, P((440, 350), (480, 400), (560, 465), (650, 430), (650, 520), (590, 560), (555, 600), (440, 580), (370, 560), (440, 480)), GILET, .1, .92, cielo | (r > 215))
    tinta(img, P((440, 335), (490, 345), (560, 405), (650, 405), (650, 435), (585, 480), (510, 450), (445, 390)), FOULARD, .3, 1.05, cielo)
    tinta(img, P((820, 560), (960, 470), (1005, 505), (985, 610), (880, 630), (825, 600)), PELLE_SOLE, .25, 1, (r > 235) & (g > 160) | cielo)
    tinta(img, P((225, 600), (330, 610), (440, 640), (580, 615), (720, 710), (715, 835), (500, 835), (440, 790), (430, 865), (238, 865), (250, 740)), PANTALONI, .12, 1.05, ~((g > r+4) & (b < g*.62)))
    tinta(img, P((95, 280), (140, 220), (390, 222), (408, 300), (270, 345), (140, 350)), CUOIO, .15, 1, ~verde)
    pelle = (r > g+30) & (g > b+25) & (r > 110)
    tinta(img, poligono([(168, 332), (212, 326), (258, 350), (258, 376), (224, 380), (170, 356)]), PELLE_SOLE, .1, 1, ~pelle)
    tinta(img, poligono([(328, 336), (374, 328), (378, 360), (340, 360)]), PELLE_SOLE, .1, 1, ~pelle)
    testa_unica(img, 316, 286, 1.13, (1, .95, .86), 'aperta', cielo=(338, 384, 214), via=poligono([(226, 226), (234, 194), (262, 178), (300, 170), (340, 174), (374, 186), (390, 212), (376, 234), (360, 236), (360, 256), (344, 280), (322, 286), (296, 282), (270, 262), (250, 252), (246, 234)]))
    return img

TUTTE = dict(scena1=scena1, scena2=scena2, scena3=scena3, scena5=scena5, scena7=scena7, scena9=scena9, scena10=scena10, scena11=scena11, scena12=scena12, scena13=scena13, scena14=scena14,
             vignetta_jonny_fuoco=canoa, copertina=copertina)

if __name__ == '__main__':
    for nome, fai in TUTTE.items():
        Image.fromarray(fai()).save(assets/f'{nome}.webp', quality=94, method=5)
