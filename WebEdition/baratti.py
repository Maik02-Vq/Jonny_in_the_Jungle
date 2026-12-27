"""Ritaglia gli oggetti dei baratti al villaggio Maya (play/baratti.js): pane, fiasca, polvere di sole, fucile, cartuccia.

Uso: python3 baratti.py <oggetti-villaggio.png>
Scrive play/assets/baratti.webp e stampa le posizioni da mettere in PEZZI_BARATTI. Il disegno (Figma) ha il fondo grigio piatto.
"""
import sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image

im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
fondo = (np.abs(im-np.median(im[:40].reshape(-1, 3), 0)).max(2) < 14).astype(np.uint8)
n, et, st, _ = cv2.connectedComponentsWithStats(fondo, connectivity=4)
via = np.isin(et, [i for i in range(1, n) if st[i, 4] > 400])
tutto = Image.fromarray(np.dstack([im, np.where(via, 0, 255)]).astype(np.uint8))

def riduci(box, alto=None, largo=None, luce=1, contorno=(38, 18, 44)):
    p = tutto.crop(box); p = p.crop(p.getbbox()); k = alto/p.height if alto else largo/p.width
    w, h = round(p.width*k), round(p.height*k); a = np.asarray(p).astype(np.float32); al = a[..., 3:]/255
    c = np.asarray(Image.fromarray(np.dstack([a[..., :3]*al, a[..., 3]]).astype(np.uint8)).resize((w, h), Image.BOX)).astype(np.float32)
    _, e, s, _ = cv2.connectedComponentsWithStats((c[..., 3] > 110).astype(np.uint8)); m = np.pad(e == 1+s[1:, 4].argmax(), 1)
    rgb = np.pad(np.clip(c[..., :3]/np.maximum(c[..., 3:], 1)*255*luce, 0, 255), ((1, 1), (1, 1), (0, 0)))
    orlo = cv2.dilate(m.astype(np.uint8), np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], np.uint8)) > 0   # contorno scuro, come gli altri personaggi
    return Image.fromarray(np.dstack([np.where(m[..., None], rgb, contorno), orlo*255]).astype(np.uint8))
PANE, FIASCA, POLVERE, FUCILE, COLPO = (90, 120, 500, 520), (600, 100, 960, 530), (1060, 190, 1450, 535), (40, 660, 1045, 880), (1095, 620, 1175, 885)
fatti = [('pane', riduci(PANE, 40)), ('fiasca', riduci(FIASCA, 46)), ('polvere', riduci(POLVERE, 40)), ('fucile', riduci(FUCILE, largo=88)),
         ('fiasca_p', riduci(FIASCA, 25, luce=1.25)), ('fucile_p', riduci(FUCILE, largo=52, luce=1.7, contorno=(214, 170, 104))),  # sul riquadro scuro della barra: piu' chiaro
         ('colpo_p', riduci(COLPO, 19)),
         ('polvere_i', riduci(POLVERE, 24, luce=1.3)), ('fucile_i', riduci(FUCILE, largo=44, luce=1.5, contorno=(214, 170, 104)))]
foglio, x, posti = Image.new('RGBA', (sum(p.width+2 for _, p in fatti), 48)), 0, {}
for nome, p in fatti: foglio.paste(p, (x, 0)); posti[nome] = [x, 0, *p.size]; x += p.width+2
foglio.save(Path(__file__).parent/'play'/'assets'/'baratti.webp', lossless=True, method=6)
print(posti)
