"""Disegna i pulsanti in rilievo per il telefono: croce, sparo, frusta, salto, cambio arma, Enter.

Uso: python3 tasti.py [cartella dove salvare anche i PNG]
Li scrive dentro play/screen.css come variabili (--tasto-...), cosi' valgono anche nella pagina unica di bundle.py.
Ogni pulsante ha due disegni uno sotto l'altro: alzato e premuto.
"""
import base64, io, math, re, sys
from pathlib import Path
from PIL import Image, ImageDraw

SCURO = (27, 13, 8, 255)
ORO = [(255, 232, 150), (244, 190, 84), (196, 130, 44), (128, 74, 24)]
SPESSO = 5                                   # quanto sporge un pulsante alzato
GEMME = {'a': [(255, 150, 120), (226, 70, 48), (176, 38, 34), (118, 20, 30)],
         's': [(255, 214, 120), (232, 150, 40), (186, 100, 22), (124, 58, 16)],
         'salto': [(150, 240, 150), (58, 178, 92), (28, 126, 74), (14, 80, 56)],
         'd': [(160, 214, 255), (66, 132, 216), (38, 84, 170), (24, 48, 112)]}
LETTERE = {'A': '01110 10001 10001 11111 10001 10001 10001', 'S': '01111 10000 10000 01110 00001 00001 11110',
           'E': '11111 10000 10000 11110 10000 10000 11111', 'N': '10001 11001 10101 10101 10011 10001 10001',
           'T': '11111 00100 00100 00100 00100 00100 00100', 'R': '11110 10001 10001 11110 10100 10010 10001',
           'J': '00111 00010 00010 00010 00010 10010 01100', 'U': '10001 10001 10001 10001 10001 10001 01110',
           'M': '10001 11011 10101 10101 10001 10001 10001', 'P': '11110 10001 10001 11110 10000 10000 10000',
           'D': '11110 10001 10001 10001 10001 10001 11110'}
ICONE = {'a': '''
...............#..
.#################
.################.
..###############.
..########........
.####.#..#........
.####..##.........
####..............
####..............
###...............''', 's': '''
.....#####......
...##.....##....
..#..#####..#...
.#..#.....#..#..
.#.#..###..#.#..
.#.#..#..#.#.#..
.#..#...#..#.#..
..#..###..#..##.
...##...##.#..##
.....###..#....#
.........#....##
..............#.''', 'salto': '''
.......##.......
......####......
.....######.....
....########....
...##########...
..############..
.##############.
.....######.....
.....######.....
.....######.....
................
.....######.....
.....######.....''', 'pistole': '''
....aaaaaaaaaaa
...aabbaaaaaaaa
....mmaa.a.....
...mmm.........
...mm..........
...............
.pooopppppp....
ppooopppppppp..
.ppoo.p........
ppp............
pp.............''', 'balestra': '''
.......##.....
.........##...
.......#..##..
......#....#..
.....#.....##.
##############
##############
.....#.....##.
......#....#..
.......#..##..
.........##...
.......##.....'''}

def scrivi(im, testo, x, y, colore):
    for c in testo:
        for r, riga in enumerate(LETTERE[c].split()):
            for k, v in enumerate(riga):
                if v == '1': im.putpixel((x+k, y+r), colore)
        x += 6
def stampa(im, testo, x, y, chiaro=(255, 248, 220, 255)):
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1)): scrivi(im, testo, x+dx, y+dy, SCURO)
    scrivi(im, testo, x, y, chiaro)
# le due pistole: sopra quella di sempre (acciaio, impugnatura di legno), sotto quella della fabbra (perla e oro)
TINTE_I = {'a': (206, 210, 220, 255), 'b': (118, 122, 138, 255), 'm': (176, 88, 40, 255), 'p': (255, 252, 244, 255), 'o': (255, 206, 70, 255)}
def icona(im, nome, cx, cy):
    righe = ICONE[nome].strip('\n').split('\n'); w = max(map(len, righe)); x0, y0 = round(cx-w/2), round(cy-len(righe)/2)
    punti = [(x0+x, y0+y) for y, r in enumerate(righe) for x, v in enumerate(r) if v != '.']
    colori = {(x0+x, y0+y): TINTE_I[v] for y, r in enumerate(righe) for x, v in enumerate(r) if v in TINTE_I}
    for x, y in punti:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): im.putpixel((x+dx, y+dy), SCURO)
    for x, y in punti: im.putpixel((x, y), colori.get((x, y)) or ((255, 248, 220, 255) if y < cy+2 else (246, 214, 150, 255)))
def tinta(colori, luce):
    return (*colori[min(3, max(0, int((1-luce)*4)))], 255)

def frecce(im, cx, cy, r, archi, colore=(255, 222, 96, 255)):
    """Due archi con la punta: il segno dello scambio."""
    punti = set()
    for a0, a1 in archi:
        for k in range(200):
            a = math.radians(a0+(a1-a0)*k/199)
            for q in (r, r-1): punti.add((round(cx+q*math.cos(a)), round(cy+q*math.sin(a))))
        a = math.radians(a1); tx, ty, ex, ey = -math.sin(a), math.cos(a), cx+(r-.5)*math.cos(a), cy+(r-.5)*math.sin(a)
        for y in range(im.height):
            for x in range(im.width):
                u, v = (x-ex)*tx+(y-ey)*ty, abs((x-ex)*-ty+(y-ey)*tx)
                if -1 <= u <= 4 and v <= (4-u)*.95: punti.add((x, y))
    for x, y in punti:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): im.putpixel((x+dx, y+dy), SCURO)
    for p in punti: im.putpixel(p, colore)
def gemma(nome, n, testo, arma=None):
    """Cupola colorata con la ghiera d'oro. n: diametro in punti del disegno. arma: quella attiva, fra le due frecce."""
    due = Image.new('RGBA', (n, 2*(n+SPESSO)))
    for stato in (0, 1):
        im, r, giu = Image.new('RGBA', (n, n+SPESSO)), n/2, SPESSO-1 if stato else 0
        for y in range(n+SPESSO):
            for x in range(n):
                X, Y = x+.5-r, y+.5-r-giu; d = math.hypot(X, Y)
                if d > r:                                      # il fianco, sotto la ghiera
                    if abs(X) < r and any(math.hypot(X, Y-k) <= r for k in range(1, SPESSO+1-giu)):
                        bordo = math.hypot(X, Y-(SPESSO-giu)) > r-1.2 and Y > 0
                        im.putpixel((x, y), SCURO if bordo or abs(X) > r-1.2 else (*ORO[3], 255) if X < r*.3 else (92, 50, 18, 255))
                    continue
                luce = .5-(X*.35+Y*.75)/r*.55
                if d > r-1.1: c = SCURO
                elif d > r-4.1: c = tinta(ORO, luce+.05)
                elif d > r-5.2: c = SCURO
                else:
                    c = tinta(GEMME[nome], (luce+.1 if not stato else 1-luce)+(.06 if (x+y) % 2 else -.02))
                    if not stato and ((X+r*.28)/(r*.42))**2+((Y+r*.52)/(r*.16))**2 < 1: c = (255, 255, 236, 255) if (x+y) % 2 else tinta(GEMME[nome], 1)
                im.putpixel((x, y), c)
        if arma:
            c = r-.5+giu; frecce(im, r-.5, c-.5, 14.5, [(150, 268), (-42, 28)]); icona(im, arma, r, c-1); stampa(im, testo, round(r-2.5), round(c+9)); due.paste(im, (0, stato*(n+SPESSO))); continue
        icona(im, nome, r, r+giu-(6 if n > 36 else 3))
        stampa(im, testo, round(r-(len(testo)*6-1)/2), round(r+giu+n*(.09 if n > 36 else .16)))
        due.paste(im, (0, stato*(n+SPESSO)))
    return due

def targa(testo, w, h):
    """Targa di legno con la cornice d'oro, come i pulsanti della schermata iniziale."""
    due = Image.new('RGBA', (w, 2*(h+4)))
    for stato in (0, 1):
        im = Image.new('RGBA', (w, h+4)); d = ImageDraw.Draw(im); g = 3 if stato else 0
        d.rounded_rectangle((0, g, w-1, h+3), 4, fill=(92, 50, 18, 255), outline=SCURO)
        d.rounded_rectangle((0, g, w-1, h-1+g), 4, fill=(*ORO[1], 255), outline=SCURO)
        d.line((3, g+1, w-4, g+1), fill=(*ORO[0], 255)); d.line((3, h-2+g, w-4, h-2+g), fill=(*ORO[2], 255))
        d.rectangle((3, g+3, w-4, h-4+g), fill=(104, 58, 28, 255) if not stato else (150, 88, 36, 255), outline=SCURO)
        for y in range(g+5, h-5+g, 3): d.line((5+(y*7) % 9, y, w-8-(y*5) % 11, y), fill=(84, 44, 22, 255) if not stato else (124, 70, 30, 255))
        stampa(im, testo, round(w/2-(len(testo)*6-1)/2), g+(h-7)//2, (255, 216, 110, 255))
        due.paste(im, (0, stato*(h+4)))
    return due

def croce(n):
    """Croce in un pezzo solo, di legno: si inclina sotto il dito (lo fa screen.css)."""
    im = Image.new('RGBA', (n, n+SPESSO)); d = ImageDraw.Draw(im); a, b = round(n*.31), n-1-round(n*.31)
    def forma(giu, cresce, colore):
        for box in ((a-cresce, -cresce, b+cresce, n-1+cresce), (-cresce, a-cresce, n-1+cresce, b+cresce)):
            x0, y0, x1, y1 = box; d.rounded_rectangle((x0, y0+giu, x1, y1+giu), max(1, 6+cresce), fill=colore)
    forma(SPESSO, 0, SCURO); forma(SPESSO-1, -1, (74, 38, 18, 255))
    forma(0, 0, SCURO); forma(0, -1, (*ORO[1], 255)); forma(1, -2, (*ORO[2], 255)); forma(0, -3, SCURO); forma(0, -4, (122, 70, 34, 255))
    px = im.load()
    for y in range(4, n-4):                                    # luce in alto a sinistra e venature
        for x in range(4, n-4):
            if px[x, y] == (122, 70, 34, 255):
                if px[x, y-1] == SCURO or px[x-1, y] == SCURO: px[x, y] = (170, 106, 52, 255)
                elif (y*3+x//7) % 11 == 0: px[x, y] = (102, 56, 27, 255)
                elif px[x, y+1] == SCURO: px[x, y] = (88, 46, 22, 255)
    for x in range(n):
        for y in range(3):
            if px[x, y] == (*ORO[1], 255): px[x, y] = (*ORO[0], 255)
    c, m = (n-1)/2, round(n*.155)                              # frecce incise e pomello in mezzo
    for gx, gy in ((0, -1), (1, 0), (0, 1), (-1, 0)):
        X, Y, L = c+gx*(c-m), c+gy*(c-m), n*.075
        t = lambda k, e=0: [(X+gx*(L+k)+e, Y+gy*(L+k)+e), (X-gx*L*.8+gy*(L*1.25+k)+e, Y-gy*L*.8+gx*(L*1.25+k)+e), (X-gx*L*.8-gy*(L*1.25+k)+e, Y-gy*L*.8-gx*(L*1.25+k)+e)]
        d.polygon(t(2), fill=SCURO); d.polygon(t(0), fill=(255, 216, 110, 255))
    r = n*.1
    d.ellipse((c-r-2, c-r-2, c+r+2, c+r+2), fill=SCURO); d.ellipse((c-r, c-r, c+r, c+r), fill=(*ORO[2], 255)); d.ellipse((c-r+1, c-r+1, c+r-2, c+r-2), fill=(94, 52, 25, 255))
    return im

fatti = {'croce': croce(75), 'a': gemma('a', 35, 'A'), 's': gemma('s', 35, 'S'), 'salto': gemma('salto', 43, 'JUMP'), 'enter': targa('ENTER', 46, 19),
         'd': gemma('d', 47, 'D', 'pistole'), 'db': gemma('d', 47, 'D', 'balestra')}
righe = []
for nome, im in fatti.items():
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
    righe.append(f'--tasto-{nome}:url(data:image/png;base64,{base64.b64encode(b.getvalue()).decode()})')
    if len(sys.argv) > 1: im.resize((im.width*4, im.height*4), Image.NEAREST).save(Path(sys.argv[1])/f'tasto_{nome}.png')
foglio = Image.new('RGBA', (94, 52))                         # le stesse due gemme accanto alla vita, sul computer (parte 2)
for i, n in enumerate(('d', 'db')): foglio.paste(fatti[n].crop((0, 0, 47, 52)), (47*i, 0))
foglio.save(Path(__file__).parent/'play'/'assets'/'p2_scambio.webp', lossless=True)
css = Path(__file__).parent/'play'/'screen.css'; s = css.read_bytes().decode()
blocco = '/* tasti.py */aside{'+';'.join(righe)+'}/* fine tasti.py */'
s = re.sub(r'/\* tasti\.py \*/.*?/\* fine tasti\.py \*/', lambda _: blocco, s, flags=re.S) if '/* tasti.py */' in s else s.rstrip()+'\n'+blocco+'\n'
css.write_bytes(s.encode()); print({n: i.size for n, i in fatti.items()}, len(blocco), 'byte')
