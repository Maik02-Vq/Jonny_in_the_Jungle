"""Costume dell'albatros e doppia pistola di Jonny (seconda parte).

Scrive play/assets/p2_albatros.webp, play/assets/p2_pistole.webp e play/parte2_albatros_dati.js.
Le pose sono quelle di animazioni.py, rifatte coi pezzi del costume scelto da Michele (cos_0.png): cosi' la mano,
la frusta e la balestra restano dove il gioco se le aspetta e la maschera e' sempre la stessa.
Uso: python3 p2_albatros.py [cartella coi disegni]
"""
import json, math, sys
from pathlib import Path
from PIL import Image, ImageDraw

DISEGNI = Path(sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/parte-2/seconda-pistola-mantello/sorgenti')
QUI = Path(__file__).resolve().parent
sorgente = (QUI/'animazioni.py').read_text(encoding='utf8')
exec(sorgente.split('\nfogli = ')[0])
def ripeti(da, a):
    """Rifa' un tratto di animazioni.py coi pezzi in uso adesso."""
    assert sorgente.count(da) == 1 and sorgente.count(a) == 1, (da, a)
    exec(sorgente[sorgente.index(da):sorgente.index(a)], globals())

def a_punti(im, k, tinte):
    """Rimpicciolisce un disegno grande e gli mette il contorno a un pixel."""
    w, h = max(1, round(im.width*k)), max(1, round(im.height*k))
    s = im.resize((w, h), Image.BOX); a = s.getchannel('A').point(lambda v: 255 if v > 110 else 0)
    q = s.convert('RGB').quantize(tinte, dither=0).convert('RGBA'); q.putalpha(a)
    orlo = Image.new('L', (w+2, h+2))
    for d in ((0, 1), (2, 1), (1, 0), (1, 2)): orlo.paste(255, d, a)
    out = Image.new('RGBA', (w+2, h+2), CONTORNO); out.putalpha(orlo); out.alpha_composite(q, (1, 1)); return out

# ---- I pezzi, ritagliati da cos_0.png (coordinate prese sulla tavola dei modelli) ----
K = .1275
modello = Image.open(DISEGNI/'cos_0.png').convert('RGBA'); modello.putalpha(modello.getchannel('A').point(lambda v: 255*(v > 128)))
def B(x, y): return (x-90)/1.0226, (y-100)/1.0226
def taglia(*punti): return ritaglia(modello, [B(*p) for p in punti])
TESTA_G = taglia((100, 90), (475, 90), (475, 270), (425, 262), (412, 330), (395, 358), (345, 362), (320, 350), (305, 372), (280, 350), (240, 335), (180, 330), (100, 250))
BUSTO_G = taglia((180, 390), (185, 355), (290, 335), (320, 350), (345, 362), (395, 358), (416, 385), (402, 420), (386, 440), (378, 480), (385, 520), (410, 560), (408, 610), (365, 640), (330, 645), (300, 600), (225, 625), (212, 600), (262, 500), (262, 470), (250, 440), (200, 410))
MANICA_V = taglia((180, 400), (262, 415), (262, 455), (242, 505), (222, 560), (218, 605), (185, 600), (100, 650), (85, 630), (130, 500))
MANICA_L = taglia((383, 425), (420, 405), (430, 450), (470, 500), (512, 635), (470, 610), (440, 590), (410, 575), (385, 480))
PIEDE_G = taglia((338, 775), (420, 770), (486, 810), (486, 862), (420, 866), (338, 836))
_g = Image.open(DISEGNI/'g2_0.png').convert('RGBA')                 # l'ala stesa con la canna che spunta
ALA_G = ritaglia(_g, [((x-480)/1.2147, (y-20)/1.2147) for x, y in ((806, 335), (848, 326), (1170, 276), (1250, 290), (1250, 345), (1180, 352), (1145, 445), (1085, 478), (985, 510), (915, 495), (830, 455), (804, 415))])
KA = 96/708

# ---- La seconda pistola: bianco perla, tamburo d'oro ----
PERLA, ORO_P = [(58, 38, 54), (150, 128, 132), (226, 212, 206), (255, 250, 240)], [(74, 42, 24), (170, 104, 34), (232, 172, 60), (255, 232, 140)]
def rampa(tinte, v):
    v = max(0, min(2.999, v/255*3)); i = int(v); return tuple(round(a+(b-a)*(v-i)) for a, b in zip(tinte[i], tinte[i+1]))
def di_perla(im, metallo, oro):
    """Ricolora secondo la luce: metallo(x, y, r, g, b) dice quali punti, oro(x, y) quali di quelli sono d'oro."""
    o = im.copy()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = im.getpixel((x, y))
            if a and metallo(x, y, r, g, b): o.putpixel((x, y), (*rampa(ORO_P if oro(x, y) else PERLA, 50+(r+g+b)/3*.95), a))
    return o
PISTOLA_PERLA = di_perla(PISTOLA, lambda x, y, r, g, b: x > 54 and y < 51 and b > r+6, lambda x, y: 62 <= x <= 67 and 34 <= y <= 42)
def _canna(x, y, r, g, b):                           # la canna che spunta dall'ala: oltre l'anello d'oro
    return x > (1172-480)/1.2147 and y < (365-20)/1.2147 and max(r, g, b)-min(r, g, b) < 60
ALA_PERLA = di_perla(ALA_G, _canna, lambda x, y: False)
_pronti = {}
def girato(im, perno, g=0, k=K):
    """Il pezzo ruotato di g gradi (in senso orario) attorno al perno, e dov'e' finito il perno."""
    c = (id(im), perno, round(g), k)
    if c not in _pronti:
        largo = Image.new('RGBA', (im.width+700, im.height+700)); largo.paste(im, (350, 350)); px, py = perno[0]+350, perno[1]+350
        if g: largo = largo.rotate(-round(g), Image.BICUBIC, center=(px, py))
        b = largo.getchannel('A').getbbox()
        _pronti[c] = senza_briciole(a_punti(largo.crop(b), k, 26)), ((px-b[0])*k+1, (py-b[1])*k+1)
    return _pronti[c]
def metti(t, im, perno, x, y, g=0, k=K, ombra=False):
    s, (a, b) = girato(im, perno, g, k); t.incolla(scurisci(s, .84) if ombra else s, x-a, y-b)

CREMA, CREMA_D = [(255, 250, 232), (226, 214, 204), (160, 146, 168)], [(196, 186, 190), (158, 146, 160), (108, 96, 126)]
FASCE, FASCE_D = [(150, 84, 56), (110, 58, 46), (70, 34, 42)], [(104, 58, 48), (76, 40, 42), (50, 26, 38)]
def gamba_a(t, anca, piede, dietro=False):
    """Calzoni a sbuffo, polsino ricamato, fasce e artigli d'oro. Il piede sta dove starebbe lo stivale."""
    x, y, g = piede; r = math.radians(g); cav = (x+8*math.sin(r), y-8*math.cos(r)); gin = ginocchio(anca, cav)
    t.arto([gin, cav], [3.1, 2.6], FASCE_D if dietro else FASCE)
    t.arto([anca, ((anca[0]+gin[0])/2, (anca[1]+gin[1])/2), gin], [5, 6, 4.8], CREMA_D if dietro else CREMA)
    dx, dy = cav[0]-gin[0], cav[1]-gin[1]; l = math.hypot(dx, dy) or 1
    for s in range(-3, 4):
        for u in (2, 3, 4):
            t.punto(gin[0]+dx/l*u-dy/l*s, gin[1]+dy/l*u+dx/l*s, (132, 36, 42) if dietro else (236, 92, 72) if u == 3 and s % 2 else (196, 52, 44))
    s, (a, b) = girato(PIEDE_G, B(372, 835), g)
    t.incolla(scurisci(s, .68) if dietro else s, x-2-a, y-1.5-b)
SPALLA_V, SPALLA_L, COLLO, VITA, SPALLA_ALA = B(228, 425), B(400, 425), B(345, 352), B(320, 600), ((845-480)/1.2147, (365-20)/1.2147)
def verso_mano(s, m): return math.degrees(math.atan2(m[1]-s[1], m[0]-s[0]))
def manica(t, s, m, vicina=False, mano=False):
    """Manica di piume dalla spalla verso la mano; se la mano tiene qualcosa si vede."""
    if vicina: g = (verso_mano(s, m)-90-24)*.9
    else: g = verso_mano(s, m)-62
    if mano: t.arto([s, m], [3, 2.4], CREMA)
    metti(t, MANICA_V if vicina else MANICA_L, SPALLA_V if vicina else SPALLA_L, *s, g)
    if mano: t.arto([m, (m[0]+.6, m[1]+.6)], [3.1, 3.1], PELLE)
def testa_a(t, x, y, sbatte=False, g=0):
    metti(t, TESTA_G, COLLO, x, y, g)
    if sbatte:                                       # palpebra di Jonny, sotto il becco
        for i, j in PALPEBRA: t.punto(x+i, y+j, CONTORNO if j == max(q for p, q in PALPEBRA if p == i) else (240, 164, 114))
PALPEBRA = [(i, j) for i in range(-1, 4) for j in range(-10, -5)]
def corpo_a(t, p, ali=None):
    """Gambe e busto; ali: None, oppure (gradi della vicina o None, gradi della lontana o None)."""
    (ax, ay), (qx, qy) = p['anca'], p.get('busto', (0, 0)); bx, by = ax+qx, ay+qy; b = (30+ax, 67+ay)
    d, i = p.get('davanti', (4, TERRA, 0)), p.get('dietro', (-4, TERRA, 0))
    gamba_a(t, (b[0]-1.5, b[1]), (31+i[0], i[1], i[2]), True)
    if ali and ali[1] is not None: metti(t, ALA_G, SPALLA_ALA, 41+bx, 49+by, ali[1], KA, ali[0] is not None)
    return bx, by, b, d
def figura_a(anca=(0, 0), davanti=(4, TERRA, 0), dietro=(-4, TERRA, 0), testa=(0, 0), busto=(0, 0),
             vicino=((18, 55), (13, 64)), lontano=((45, 56), (50, 62)), mira=None, sferza=None, sbatte=False):
    """Come figura() di animazioni.py, col costume."""
    if mira is not None: return None                 # gli spari escono dalle ali: vedi ala()
    t = Tela(); bx, by, b, d = corpo_a(t, dict(anca=anca, busto=busto, davanti=davanti, dietro=dietro))
    s = 41+bx, 47+by
    if sferza: manica(t, s, (sferza[1][0]+bx, sferza[1][1]+by), mano=True)
    else: manica(t, s, (lontano[1][0]+bx, lontano[1][1]+by))
    gamba_a(t, (b[0]+2.5, b[1]), (31+d[0], d[1], d[2]))
    metti(t, BUSTO_G, VITA, 31+bx, 67+by)
    if vicino: manica(t, (24+bx, 47+by), (vicino[1][0]+bx, vicino[1][1]+by), True)
    testa_a(t, 35+bx+testa[0], 38+by+testa[1], sbatte)
    return t.im
def in_mira(nome, passi):                            # la balestra passa fra il corpo e la manica vicina
    for n, (gomito, lontana, tiro) in enumerate(ARCO):
        corpo, sopra = [], []
        for p in passi:
            p = {**p, 'vicino': None}; p.pop('lontano', None); corpo.append(figura(**p, sferza=(gomito, lontana, [])))
            t = Tela(); (ax, ay), (bx, by) = p['anca'], p.get('busto', (0, 0)); x, y = ax+bx, ay+by; m = (tiro[0]+x, tiro[1]+y)
            t.arto([(25+x, 60+y), m], [3.2, 2.5], CREMA); metti(t, MANICA_V, SPALLA_V, 24+x, 47+y, -4)
            t.arto([m, (m[0]+.6, m[1]+.6)], [3.1, 3.1], PELLE); sopra.append(t.im)
        fogli[f'{nome}{n}'], fogli[f'{nome}{n}_d'] = corpo, sopra

# ---- Spari da sotto le piume: una pistola = solo l'ala davanti; due = tutte e due. La vampa la mette il gioco.
def bocca_ala(x, y, g):                              # la punta della canna dopo la rotazione
    dx, dy, r = ((1240-845)/1.2147)*KA, ((316-365)/1.2147)*KA, math.radians(g)
    return [round(x+dx*math.cos(r)-dy*math.sin(r)), round(y+dx*math.sin(r)+dy*math.cos(r))]
def ala(p, due):
    vicina, lontana = (7, -9) if due else (None, 0)
    t = Tela(); bx, by, b, d = corpo_a(t, p, (vicina, lontana)); tx, ty = p.get('testa', (0, 0))
    gamba_a(t, (b[0]+2.5, b[1]), (31+d[0], d[1], d[2]))
    metti(t, BUSTO_G, VITA, 31+bx, 67+by)
    bocche = [bocca_ala(41+bx, 49+by, lontana)]
    if due: metti(t, ALA_PERLA, SPALLA_ALA, 33+bx, 52+by, vicina, KA); bocche = [bocca_ala(33+bx, 52+by, vicina)]+bocche
    else: manica(t, (24+bx, 47+by), (13+bx, 63+by), True)
    testa_a(t, 35+bx+tx, 38+by+ty); return t.im, bocche

# ---- Planata: corpo steso, ali grandi (g1_*.png), testa di sempre. 0 ali in su, 1 larghe, 2 spinta in giu'
KG, CELLA_V = .255, (180, 176, 40, 50)               # cella piu' grande: le ali non ci starebbero
VOLO = [(Image.open(DISEGNI/f'g1_{i}.png').convert('RGBA'), mento) for i, mento in enumerate(((370, 357), (360, 160), (350, 160)))]
CAPI = [((262, 215), (290, 195), (300, 195), (430, 235), (437, 300), (412, 345), (380, 358), (345, 340), (322, 318), (292, 318), (268, 290)),
        ((258, 0), (400, 0), (412, 60), (432, 75), (432, 108), (400, 152), (365, 162), (338, 142), (310, 135), (270, 110)),
        ((245, 0), (400, 0), (415, 80), (415, 110), (385, 155), (352, 162), (325, 142), (300, 135), (245, 110))]
ALA_L = [((250, 0, 439, 222), (4, 62)), ((398, 30, 504, 125), (-38, 22)), None]   # l'ala lontana si riavvicina alla testa, che qui e' piu' piccola
def canna(t, x, y, perla=False):
    anello, chiaro, scuro = ((236, 178, 62), (255, 248, 236), (206, 190, 190)) if perla else ((222, 170, 60), (170, 178, 196), (112, 118, 146))
    for i in range(13):
        for j in range(-2, 3):
            t.punto(x+i, y+j, CONTORNO if abs(j) == 2 or i == 12 else (anello if i < 7 else chiaro if j < 1 else scuro))
def plana(i, armi=0):
    t = Tela(); im, (cx, cy) = VOLO[i]; m = Image.new('L', im.size, 255)
    ImageDraw.Draw(m).polygon(CAPI[i], fill=0); a = Image.new('L', im.size); a.paste(im.getchannel('A'), (0, 0), m)
    corpo = im.copy(); corpo.putalpha(a.point(lambda v: 255 if v > 128 else 0))
    if ALA_L[i]:
        zona, dove = ALA_L[i]; pezzo = corpo.crop(zona)
        if i == 0: ImageDraw.Draw(pezzo).polygon([(0, 0), (0, 222), (14, 222), (0, 90)], fill=(0, 0, 0, 0))
        corpo.paste((0, 0, 0, 0), zona, pezzo.getchannel('A')); sotto = Image.new('RGBA', corpo.size); sotto.paste(pezzo, (zona[0]+dove[0], zona[1]+dove[1])); sotto.alpha_composite(corpo); corpo = sotto
    s = senza_briciole(a_punti(corpo, KG, 34), 30)
    X, Y = 54, 54                                    # il mento sta sempre qui: la testa non salta fra un disegno e l'altro
    if armi == 2: canna(t, 74, 42, True)
    if armi: canna(t, 30, 65)
    t.incolla(s, X-cx*KG, Y-cy*KG)
    testa_a(t, X, Y, g=5); return t.im, [[43, 65], [87, 42]]

if __name__ == '__main__':
    ripeti('def salva(fogli', '# ---- Jonny nella canoa: pagaia')
    # ---- Jonny col cappello e due pistole ----
    def con_due(p, tiro):
        """tiro: None, oppure (mano 0 vicina / 1 lontana, momento del rinculo)."""
        POSE_M = [(-5, 9, -8), (-3, 8, -5), (-1, 9, -2), (0, 9, 0)]; m = [3, 3]
        if tiro: m[tiro[0]] = tiro[1]
        t = Tela(); (ax, ay), (qx, qy) = p['anca'], p.get('busto', (0, 0)); bx, by, b = ax+qx, ay+qy, (30+ax, 67+ay); bocche = [None, None]
        def pistola(mano):
            x, y, g = POSE_M[m[mano]]; x, y = (x-9, y+6-6) if not mano else (x+6, y-6); r = math.radians(g)
            t.incolla(ruota(PISTOLA if mano else PISTOLA_PERLA, g, (43, 50)), bx+x, by+y)
            bocche[mano] = [round(43+37*math.cos(r)+14*math.sin(r)+bx+x), round(50+37*math.sin(r)-14*math.cos(r)+by+y)]
        i, d = p['dietro'], p['davanti']; gamba(t, (b[0]-1.5, b[1]), (31+i[0], i[1], i[2]), True)
        pistola(1); gamba(t, (b[0]+2.5, b[1]), (31+d[0], d[1], d[2])); t.incolla(BUSTO, bx, by)
        t.arto([(24+bx, 49+by), (34+bx, 56+by)], [4, 3.6], CAMICIA); pistola(0)
        tx, ty = p.get('testa', (0, 0)); t.incolla(TESTA, bx+tx, by+ty); return t.im, bocche
    due, bocche, tiri = {}, {}, {'': None, '_v0': (0, 0), '_v1': (0, 2), '_l0': (1, 0), '_l1': (1, 2)}
    for base, passi in (('due', [MIRA]), ('corsa_due', [corsa(i) for i in range(PASSI)]), ('salto_due', SALTO)):
        for nome, tiro in tiri.items():
            fatti = [con_due(p, tiro) for p in passi]; due[base+nome] = [f for f, _ in fatti]; bocche[base+nome] = [b for _, b in fatti]
    due['vampa'] = []
    for n in range(3): t = Tela(); fiammata(t, 34, 50, n); due['vampa'].append(t.im)
    # ---- Il costume: tutte le pose del gioco ----
    figura = figura_a
    _in_mira = in_mira
    ripeti("fogli = {'fermo'", '# ---- Jonny di spalle')
    ripeti('def inclina', 'SU = dict(')
    ripeti('# Scatto (doppio', '# Scena 9: chino')
    ripeti('# ---- Tirato su dalla frusta', '# ---- Fendente col machete')
    ripeti('# ---- Balestra imbracciata', '# ---- Fucile dei soldati')
    in_mira = _in_mira
    ripeti("in_mira('arco'", 'mani.update(grilletto)')
    fogli = {k: v for k, v in fogli.items() if 'spara' not in k}
    for n in (1, 2):
        for base, passi in ((f'ala{n}', [MIRA]), (f'corsa_ala{n}', [corsa(i) for i in range(PASSI)]), (f'salto_ala{n}', SALTO)):
            fatti = [ala(p, n == 2) for p in passi]; fogli[base] = [f for f, _ in fatti]; bocche[base] = [b for _, b in fatti]

    def foglio(serie, nome, variabile):
        r = salva(serie, min(12, sum(map(len, serie.values()))), nome+'.png', variabile); png = assets/(nome+'.png')
        Image.open(png).save(assets/(nome+'.webp'), lossless=True, quality=100, method=6); png.unlink()
        print(nome, (assets/(nome+'.webp')).stat().st_size, 'byte'); return r
    righe = foglio(fogli, 'p2_albatros', 'ANIM_ALBATROS')+foglio(due, 'p2_pistole', 'ANIM_PISTOLE')
    W, H, OX, OY = CELLA_V; volo = {'plana': [plana(i)[0] for i in range(3)]}
    for n in (1, 2): f, b = plana(1, n); volo[f'plana_ala{n}'] = [f]; bocche[f'plana_ala{n}'] = [b[:n]]
    righe += foglio(volo, 'p2_planata', 'ANIM_PLANATA')
    (QUI/'play'/'parte2_albatros_dati.js').write_text('// Generato da p2_albatros.py: pose col costume, pose con due pistole, bocche delle canne (vicina, lontana).\n'
                                                      + righe+f'const BOCCHE_P={json.dumps(bocche)};\n', encoding='utf8')
