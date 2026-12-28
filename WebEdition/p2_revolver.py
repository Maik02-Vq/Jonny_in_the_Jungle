"""Seconda pistola della fabbra: il revolver bianco perla col tamburo d'oro (Figma, numero 1 fra quattro, scelto da Michele).
Uso: python3 p2_revolver.py [cartella dei disegni]. Scrive play/assets/p2_revolver.webp: a sinistra piccolo (cartello), a destra grande (consegna)."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

QUI = Path(__file__).parent
D = Path(sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/parte-2/revolver-perla')
a = np.array(Image.open(D/'figma-originale.png').convert('RGBA'))
L, _ = nd.label(nd.binary_dilation(a[..., 3] > 60, iterations=4))
zone = [(i, s) for i, s in enumerate(nd.find_objects(L), 1) if (L[s] == i).sum() > 9000 and s[0].start < 450]
i, s = min(zone, key=lambda z: z[1][1].start)                # quello in alto a sinistra
b = a[s].copy(); b[L[s] != i] = 0; intero = Image.fromarray(b)

def a_pixel(im, largo, tinte):
    p = im.resize((largo, round(im.height*largo/im.width)), Image.BOX); v = p.getchannel('A').point(lambda x: 255 if x > 110 else 0)
    q = p.convert('RGB').quantize(tinte, dither=0).convert('RGBA'); q.putalpha(v)
    pieno = np.pad(np.array(v) > 0, 1); orlo = nd.binary_dilation(pieno)
    o = Image.fromarray(np.where(orlo[..., None], np.array([26, 13, 20, 255]), 0).astype('uint8')); o.alpha_composite(q, (1, 1)); return o

piccolo = Image.open(D/'revolver-1.png').convert('RGBA'); grande = a_pixel(intero, 88, 40)
f = Image.new('RGBA', (piccolo.width+grande.width, max(piccolo.height, grande.height))); f.paste(piccolo, (0, 0)); f.paste(grande, (piccolo.width, 0))
f.save(QUI/'play'/'assets'/'p2_revolver.webp', lossless=True, method=6); print('p2_revolver', piccolo.size, grande.size)
