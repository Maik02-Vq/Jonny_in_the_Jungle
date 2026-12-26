"""Tratti che uniscono due scene senza cambiare schermata (play/passaggi.js), e la riva della scena 1.
Uso: python3 passaggi.py <cartella dei disegni interi>"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

qui, dis = Path(__file__).parent/'play/assets', Path(sys.argv[1])
# fondali: (file, scala, spostamento in basso, larghezza finale); il suolo cade a y=494
for n, f, k, su, largo in ((0, 'passaggio-0-giungla', .66, -14, 1000), (3, 'passaggio-3-passerella', .86, -13, 1300)):
    im = Image.open(dis/f'{f}.png').convert('RGB')
    im = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS).crop((0, -su, largo, 600-su))
    im.save(qui/f'passaggio_{n}.webp', quality=90, method=6)

def riduci(im, k):                                   # senza aloni ai bordi
    a = np.asarray(im).astype(np.float32); al = a[..., 3:]/255
    w, h = round(im.width*k), round(im.height*k)
    c = [np.asarray(Image.fromarray(v).resize((w, h), Image.LANCZOS if i < 3 else Image.BOX)) for i, v in enumerate((*np.moveaxis(a[..., :3]*al, -1, 0), a[..., 3]))]
    al = np.clip(c[3], 1, 255); m = c[3] > 128
    rgb = np.stack([np.clip(v/al*255, 0, 255) for v in c[:3]], -1)
    return Image.fromarray(np.dstack([rgb*m[..., None], np.where(m, 255, 0)]).astype(np.uint8))

pezzi = Image.open(dis/'passaggio-pezzi.png').convert('RGBA')
riva = np.asarray(pezzi.crop((668, 124, 1509, 316))).copy()
r, g, b = (riva[..., i].astype(int) for i in range(3)) # via l'acqua dipinta ai lati: c'e' gia' quella della scena
lati = np.abs(np.arange(riva.shape[1])-riva.shape[1]/2) > 235
riva[(b > r+14) & (b > g-26) & lati & (np.arange(riva.shape[0])[:, None] > 96), 3] = 0
lista = [('tronco', pezzi.crop((8, 16, 458, 1008)), .64), ('muro', pezzi.crop((470, 35, 640, 994)), .66), ('riva', Image.fromarray(riva), .66),
         ('botte', pezzi.crop((927, 352, 1195, 624)), .21), ('rotta', pezzi.crop((913, 640, 1225, 970)), .21)]
fatti = [(n, riduci(p, k)) for n, p, k in lista]
foglio, x, y, posti = Image.new('RGBA', (980, 660)), 0, 0, {}
for n, p in fatti:
    if n == 'botte': x, y = 402, 140
    foglio.paste(p, (x, y)); posti[n] = [x, y, *p.size]; x += p.width+2
foglio.crop((0, 0, 980, 640)).save(qui/'passaggio_pezzi.webp', lossless=True, method=6)
print(posti)
