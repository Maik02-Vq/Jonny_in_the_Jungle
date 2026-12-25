"""Prepara i personaggi da muovere nelle scene 11, 12 e 13 (ritorno.js).

Taglia in pezzi il padre di Jana (seduto e in piedi), il guerriero, la scimmietta dipinta nello
sfondo della scena 12 e il piranha; ricostruisce lo sfondo dietro la scimmietta.
Scrive play/assets/ritorno_pezzi.png, jana_city_vuota.webp e play/ritorno_dati.js.
Richiede: pip install pillow numpy opencv-python-headless. Uso: python ritorno.py
"""
import json
import cv2
import numpy as np
from PIL import Image, ImageDraw
from paesaggi import assets, poligono, qui

def carica(nome):
    im = Image.open(assets/nome).convert('RGBA')
    im.putalpha(im.getchannel('A').point(lambda v: 255 if v > 110 else 0))
    return im
def ritaglia(im, punti):
    m = Image.new('L', im.size); ImageDraw.Draw(m).polygon(punti, fill=255)
    out = np.array(im); out[..., 3] = np.minimum(out[..., 3], np.array(m))
    return Image.fromarray(out)
def togli(im, *pezzi):
    out = np.array(im)
    for p in pezzi:
        out[np.array(p)[..., 3] > 0, 3] = 0
    return Image.fromarray(out)
def pulisci(im, minimo=10):                          # via i puntini staccati
    out = np.array(im)
    n, et, dati, _ = cv2.connectedComponentsWithStats((out[..., 3] > 0).astype(np.uint8), connectivity=8)
    for k in range(1, n):
        if dati[k, cv2.CC_STAT_AREA] < minimo:
            out[et == k, 3] = 0
    return Image.fromarray(out)
def sotto(im, *giunture):                            # ombra di pelle dietro le giunture, per non lasciare buchi
    fondo = Image.new('RGBA', im.size); d = ImageDraw.Draw(fondo)
    for x, y, r, tinta in giunture:
        d.ellipse((x-r, y-r, x+r, y+r), fill=tinta)
    fondo.alpha_composite(im)
    return fondo
PELLE, OMBRA = (150, 74, 44, 255), (52, 26, 34, 255)

# ---- Il padre seduto sulla roccia (indiano_legato1.png, 110x140) ----------------------------------
seduto = carica('indiano_legato1.png')
s_testa = ritaglia(seduto, [(40, 0), (84, 0), (86, 30), (78, 44), (66, 42), (63, 36), (60, 40), (48, 40), (44, 46), (38, 40)])
s_mano = ritaglia(seduto, [(30, 44), (40, 42), (44, 48), (43, 58), (36, 70), (27, 75), (24, 80), (20, 94), (12, 94), (12, 76), (16, 69), (27, 60)])
s_busto = ritaglia(togli(seduto, s_testa, s_mano), [(34, 36), (110, 36), (110, 90), (80, 90), (79, 74), (70, 76), (58, 78), (44, 78), (40, 66), (43, 52)])
s_base = togli(seduto, s_testa, s_mano, s_busto)
# ---- Il padre in piedi (amako_padre.png, 70x120, guarda a sinistra) --------------------------------
padre = carica('amako_padre.png')
p_testa = ritaglia(padre, [(8, 0), (69, 0), (69, 56), (54, 40), (50, 32), (42, 36), (36, 30), (22, 30), (16, 34), (13, 34)])
p_sin = ritaglia(padre, [(5, 31), (14, 31), (15, 44), (13, 60), (13, 76), (2, 76), (3, 64), (6, 52)])
p_des = ritaglia(togli(padre, p_testa), [(43, 31), (54, 31), (61, 44), (61, 76), (45, 76), (47, 64), (50, 55), (44, 46)])
p_corpo = sotto(togli(padre, p_testa, p_sin, p_des), (46, 38, 3.4, PELLE), (14, 36, 2.6, PELLE), (28, 33, 7, OMBRA))
# Mani giunte: braccia di sopra ritagliate, avambracci e palmi disegnati con i suoi colori. Per l'inchino il corpo e' diviso alla cintura.
def mani_giunte():
    im = Image.new('RGBA', padre.size)
    im.alpha_composite(ritaglia(p_sin, [(0, 28), (16, 28), (16, 49), (0, 49)]))
    im.alpha_composite(ritaglia(p_des, [(42, 28), (64, 28), (64, 53), (42, 53)]))
    d = ImageDraw.Draw(im)
    def braccio(punti, tinte):
        for largo, tinta in zip((9, 7, 3), tinte):
            d.line(punti, fill=tinta, width=largo, joint='curve')
            x, y = punti[0]; r = largo/2-.5; d.ellipse((x-r, y-r, x+r, y+r), fill=tinta)
    braccio([(11, 49), (23, 45)], ((40, 18, 22, 255), (122, 54, 38, 255), (156, 78, 52, 255)))
    braccio([(56, 51), (45, 51), (32, 46)], ((58, 24, 22, 255), (190, 96, 54, 255), (232, 142, 84, 255)))
    d.line([(38, 44), (36, 52)], fill=(58, 24, 22, 255), width=4); d.line([(18, 43), (19, 51)], fill=(40, 18, 22, 255), width=3)  # polsini
    d.polygon([(23, 48), (22, 41), (25, 33), (28, 31), (31, 33), (33, 41), (32, 48), (28, 50)], fill=(58, 24, 22, 255))   # palmi uniti, dita in su
    d.polygon([(24, 47), (23, 41), (26, 34), (27, 33), (27, 48)], fill=(196, 104, 62, 255))
    d.polygon([(29, 48), (29, 33), (30, 34), (32, 41), (31, 47)], fill=(240, 158, 98, 255))
    d.line([(28, 33), (28, 48)], fill=(96, 42, 30, 255), width=1)
    return im
p_grazie = mani_giunte()
p_su, p_giu = ritaglia(p_corpo, [(0, 0), (70, 0), (70, 64), (0, 64)]), ritaglia(p_corpo, [(0, 57), (70, 57), (70, 120), (0, 120)])
# ---- Il guerriero con la lancia (amico_indiano2.png, 110x140) ---------------------------------------
guerriero = carica('amico_indiano2.png')
g_lancia = ritaglia(guerriero, [(78, 0), (109, 0), (109, 60), (94, 66), (92, 139), (80, 139), (84, 74), (76, 72), (66, 62), (66, 50), (74, 50), (80, 58), (78, 50)])
g_mano = ritaglia(guerriero, [(29, 50), (39, 50), (38, 62), (33, 72), (35, 86), (24, 86), (23, 68), (26, 58)])
g_testa = ritaglia(togli(guerriero, g_lancia, g_mano), [(36, 6), (56, 4), (72, 16), (70, 40), (62, 46), (52, 44), (44, 40), (30, 48), (28, 58), (2, 68), (0, 30)])
g_corpo = sotto(togli(guerriero, g_lancia, g_mano, g_testa), (68, 55, 3.4, PELLE), (38, 54, 3.4, PELLE), (52, 42, 7, OMBRA))
# ---- La scimmietta dello sfondo: sagoma a mano, piu' due braccia alzate disegnate con i suoi colori -----
citta = cv2.cvtColor(np.array(Image.open(assets/'jana_city.webp').convert('RGB').resize((800, 600))), cv2.COLOR_RGB2BGR)
SAGOMA = [(57, 386), (61, 383), (70, 383), (75, 389), (74, 401), (71, 406), (71, 424), (70, 438), (66, 441), (62, 436), (57, 437), (57, 442), (50, 443), (47, 436), (40, 435), (33, 439), (33, 431), (36, 420), (41, 414), (48, 412), (54, 402), (57, 396)]
m = poligono(SAGOMA)
rgb = cv2.cvtColor(citta, cv2.COLOR_BGR2RGB)
scimmia = Image.fromarray(np.dstack([rgb, m*255])[370:450, 20:100])
buco = cv2.dilate(m, np.ones((5, 5), np.uint8)) | poligono([(46, 434), (84, 436), (84, 444), (46, 444)])
vuota = cv2.inpaint(citta, buco, 4, cv2.INPAINT_TELEA)
vuota[434:446, 44:86] = citta[434:446, 96:138]         # il ciglio d'erba e i cespugli, copiati da li' accanto
piu = cv2.GaussianBlur(buco[396:434, 30:80].astype(np.float32), (5, 5), 0)[..., None]
vuota[396:434, 30:80] = vuota[396:434, 30:80]*(1-piu)+citta[396:434, 104:154]*piu
Image.fromarray(cv2.cvtColor(vuota, cv2.COLOR_BGR2RGB)).save(assets/'jana_city_vuota.webp', quality=92, method=5)
def zampa(alta):                                     # braccio: spalla in (8, 26), mano in alto o a mezz'altezza
    im = Image.new('RGBA', (20, 32)); d = ImageDraw.Draw(im)
    for largo, tinta in ((9, (92, 22, 16, 255)), (6, (214, 74, 30, 255)), (2, (244, 128, 56, 255))):
        d.line([(9, 26), (13, 15), (8, 5)] if alta else [(9, 26), (15, 20), (17, 9)], fill=tinta, width=largo, joint='curve')
    x, y = (8, 5) if alta else (17, 9)
    d.ellipse((x-4, y-4, x+3, y+3), fill=(92, 22, 16, 255)); d.ellipse((x-3, y-3, x+2, y+2), fill=(250, 200, 120, 255))
    return im
piranha = carica('mostro_pirana.png')

PEZZI = dict(
    seduto_testa=(pulisci(s_testa), (56, 40)), seduto_mano=(pulisci(s_mano), (39, 48)), seduto_busto=(sotto(s_busto, (41, 50, 3.4, PELLE), (56, 38, 7, OMBRA)), (57, 80)), seduto_base=(pulisci(s_base), (57, 100)),
    padre_testa=(pulisci(p_testa), (29, 32)), padre_sin=(p_sin, (11, 36)), padre_des=(pulisci(p_des), (47, 37)), padre_corpo=(pulisci(p_corpo), (30, 119)),
    padre_su=(sotto(pulisci(p_su), (47, 33, 6, OMBRA)), (30, 62)), padre_giu=(pulisci(p_giu), (30, 119)), padre_grazie=(p_grazie, (30, 62)),
    guerriero_testa=(pulisci(g_testa), (54, 44)), guerriero_mano=(pulisci(g_mano), (36, 54)), guerriero_lancia=(pulisci(g_lancia), (69, 56)), guerriero_corpo=(pulisci(g_corpo), (52, 138)),
    scimmia=(scimmia, (33, 72)), zampa_su=(zampa(True), (9, 26)), zampa_giu=(zampa(False), (9, 26)), piranha=(piranha, (40, 50)))
foglio, posti, x, y, alto = Image.new('RGBA', (400, 700)), {}, 0, 0, 0
for nome, (im, (px, py)) in PEZZI.items():
    x0, y0, x1, y1 = im.getbbox()
    if x+x1-x0 > foglio.width:
        x, y, alto = 0, y+alto+2, 0
    foglio.paste(im.crop((x0, y0, x1, y1)), (x, y))
    posti[nome] = [x, y, x1-x0, y1-y0, px-x0, py-y0, px, py]
    x, alto = x+x1-x0+2, max(alto, y1-y0)
foglio = foglio.crop((0, 0, foglio.width, y+alto))
foglio.save(assets/'ritorno_pezzi.png', optimize=True)
(qui/'play'/'ritorno_dati.js').write_text('// Generato da ritorno.py. pezzo: [x, y, larghezza, altezza nel foglio, perno nel pezzo, perno nella figura].\nconst RITORNO='+json.dumps(posti)+';\n', encoding='utf8')
print(foglio.size, (assets/'ritorno_pezzi.png').stat().st_size)
