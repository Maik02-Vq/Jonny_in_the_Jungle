"""Il Golem senza foglie: stessi pezzi di golem_pezzi.png, con blocchi di pietra dove c'erano erba e fiori.

Da lanciare dopo animazioni.py. Scrive play/assets/golem_nudo.png, con le stesse posizioni di golem_pezzi.png.
"""
from pathlib import Path
import numpy as np
from PIL import Image

assets = Path(__file__).resolve().parent/'play/assets'
PIETRA = np.array([(222, 220, 204), (182, 178, 168), (142, 136, 134), (100, 92, 102)])
CREPA, MUSCHIO = (44, 30, 54), [(92, 128, 60), (62, 96, 56)]
caso = np.random.default_rng(5)
a = np.array(Image.open(assets/'golem_pezzi.png').convert('RGBA')).astype(int)
h, w = a.shape[:2]
r, g, b, pieno = a[..., 0], a[..., 1], a[..., 2], a[..., 3] > 60
sat = a[..., :3].max(2)-a[..., :3].min(2)
luce = a[..., :3]@(.3, .59, .11)
buio = pieno & (luce < 34) & (sat < 60)               # contorni e giunture restano com'erano
verde = pieno & ~buio & (sat > 34)
# blocchi: punti sparsi su una griglia storta, a quadretti di 2 come il disegno
yy, xx = np.indices((h//2, (w+1)//2))
semi = [(x+caso.uniform(-4, 4), y+caso.uniform(-3, 3)) for j, y in enumerate(range(0, h//2+10, 11)) for x in range(-(j % 2)*7, w//2+14, 14)]
d = np.array([np.hypot((xx-x)*.86, yy-y) for x, y in semi])
ordine = np.argsort(d, 0)[:2]
primo, secondo = np.take_along_axis(d, ordine, 0)
sx, sy = np.array(semi)[ordine[0]].transpose(2, 0, 1)
tono = caso.uniform(-.35, .35, len(semi))[ordine[0]]
quota = 1.5+tono+((xx-sx)*.10+(yy-sy)*.17)+caso.uniform(-.25, .25, xx.shape)      # piu' chiaro in alto a sinistra
colori = PIETRA[np.clip(quota.round(), 0, 3).astype(int)]
colori[secondo-primo < 1.25] = CREPA
macchia = (caso.random(xx.shape) < .30) & (np.sin(xx*.45)+np.cos(yy*.5+xx*.2) > 1.05)
colori[macchia] = np.array(MUSCHIO)[caso.integers(0, 2, macchia.sum())]
grande = colori.repeat(2, 0).repeat(2, 1)[:h, :w]
if grande.shape[0] < h:
    grande = np.vstack([grande, grande[-1:]])
lontani = np.zeros((h, w), bool)
lontani[:158, 437:], lontani[181:, :] = True, True      # braccio e gamba dietro: in ombra come gli altri
grande = np.where(lontani[..., None], grande*(.52, .48, .58), grande)
a[..., :3] = np.where(verde[..., None], grande, a[..., :3])
Image.fromarray(a.astype(np.uint8)).quantize(128, Image.FASTOCTREE, dither=Image.NONE).save(assets/'golem_nudo.png')
