"""Parte 2, scenetta 16: Jonny seduto accanto alla bambina col costume dell'albatros.

Il disegno e' di Figma, versione 1 scelta da Michele (appoggiato sulle mani), gia' a quadretti da 2 punti e con la luce del tramonto.
Qui si separa solo la testa, che nel gioco si inclina: taglio sotto la sciarpa rossa. La sciarpa resta anche sul corpo, cosi' il collo non si apre.
Uso: python3 p2_spalle.py ; scrive play/assets/p2_spalle.webp e stampa SPALLE_L (parte2_lanterne.js).
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image
PLAY = Path(__file__).parent/'play'
X0, Y0 = 188, 172 # dove sta il disegno nella scena 800x600
COLLO = (284, 294) # attorno a questo punto si inclina la testa
im = Image.open('/mnt/project-files/parte-2/lanterne-costume/jonny-1.png').convert('RGBA'); a = np.array(im); yy, xx = np.indices(a.shape[:2]); r, g, b, v = (a[..., k].astype(int) for k in range(4))
sciarpa = (v > 0) & (r > 95) & (r > 2.1*g) & (r > 1.7*b) & (yy > 104) & (yy < 134) & (xx > 70)
testa = (yy < 112) | sciarpa & (yy < 130)
corpo = (yy >= 116) | sciarpa | (yy >= 108) & (xx > 84) & (xx < 136)
foglio, dati, x = Image.new('RGBA', (420, 260)), {}, 0
for nome, m, (PX, PY) in (('corpo', corpo, (280, 424)), ('testa', testa, COLLO)):
    q = a.copy(); q[~m] = 0; q = Image.fromarray(q); c = [v//2*2 for v in q.getbbox()[:2]]+[(v+1)//2*2 for v in q.getbbox()[2:]]
    foglio.paste(q.crop(c), (x, 0)); dati[nome] = [x, 0, c[2]-c[0], c[3]-c[1], PX-X0-c[0], PY-Y0-c[1], PX, PY]; x += c[2]-c[0]+2
foglio = foglio.crop(foglio.getbbox()); foglio.save(PLAY/'assets/p2_spalle.webp', lossless=True, method=5); print(json.dumps(dati), foglio.size)
