"""Alveare dei giardini, bersagli della fabbra, pergamena del tutorial e icone dell'arma scelta (disegni di Figma).
Uso: python3 p2_prove.py. Scrive play/assets/p2_alveare, p2_bersagli (paglia, scudo), p2_pergamena, p2_armi (pistole, balestra), p2_paura."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

QUI = Path(__file__).parent; A = QUI/'play'/'assets'; P = Path('/mnt/project-files/parte-2')
a = np.array(Image.open(P/'alveare-bersagli'/'figma-originale.png').convert('RGBA'))
L, _ = nd.label(nd.binary_dilation(a[..., 3] > 60, iterations=8))
zone = sorted((s for i, s in enumerate(nd.find_objects(L), 1) if (L[s] == i).sum() > 20000), key=lambda s: s[1].start)
assert len(zone) == 3, zone

def a_pixel(im, alto, tinte=48):  # disegnato a meta' misura: nel gioco si raddoppia
    p = im.crop(im.getbbox()); p = p.resize((round(p.width*alto/p.height), alto), Image.BOX); v = p.getchannel('A').point(lambda x: 255 if x > 110 else 0)
    q = p.convert('RGB').quantize(tinte, dither=0).convert('RGBA'); q.putalpha(v); return q.resize((q.width*2, q.height*2), 0)

def salva(im, nome, **k): im.save(A/f'p2_{nome}.webp', method=6, **(k or {'lossless': True})); print(nome, im.size)

alveare, paglia, scudo = (Image.fromarray(a[s]) for s in zone)
salva(a_pixel(alveare, 62), 'alveare')
b = [a_pixel(i, 58) for i in (paglia, scudo)]; w = max(i.width for i in b); f = Image.new('RGBA', (2*w, b[0].height))
for i, im in enumerate(b): f.paste(im, (i*w+(w-im.width)//2, 0))
salva(f, 'bersagli')
salva(Image.open(P/'tutorial-armi'/'pergamena-figma.png').convert('RGB').resize((744, 496), Image.BOX), 'pergamena', quality=86)
i = [Image.open(P/'tutorial-armi'/f'icona-{n}.png').convert('RGBA') for n in ('pistole', 'balestra')]; f = Image.new('RGBA', (60, 20))
for k, im in enumerate(i): f.paste(im, (k*30+(30-im.width)//2, (20-im.height)//2))
salva(f, 'armi')
salva(Image.open(P/'cima-alle-strette'/'jonny-paura-3.png').convert('RGBA'), 'paura')
