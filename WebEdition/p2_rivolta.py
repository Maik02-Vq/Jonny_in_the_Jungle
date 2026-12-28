"""I cittadini che si ribellano ai soldati, sullo sfondo della strada in fiamme (disegni di Figma, scelti nel briefing).
Uso: python3 p2_rivolta.py. Scrive play/assets/p2_rivolta.webp e play/parte2_rivolta_dati.js: per ogni figura [x, larghezza, altezza].
Piu' piccoli e piu' scuri dei soldati veri: nessuno deve sparargli per sbaglio. Tinta e misure di cittadini-rivolta/prova.py."""
import json
from pathlib import Path
import numpy as np
from PIL import Image

QUI = Path(__file__).parent; D = Path('/mnt/project-files/parte-2/cittadini-rivolta')
CHI = {'fabbra': (76, .86), 'vola': (76, .82), 'panettiere': (76, .86), 'para': (76, .8), 'vecchio': (76, .86), 'scappa': (76, .82),  # davanti
       'guardia': (56, .84), 'para_su': (56, .8), 'erborista': (56, .84), 'scappa_su': (56, .82)}                                     # sul ponticello e sulle tende
alta = Image.open(D/'fabbra.png').height; pezzi, dati, x = [], {}, 0
for n, (h, luce) in CHI.items():
    f = n.removesuffix('_su'); s = Image.open(D/((f if f in ('fabbra', 'panettiere', 'vecchio', 'guardia', 'erborista') else 'soldato_'+f)+'.png')).convert('RGBA')
    k = h/2/alta; s = s.resize((round(s.width*k), round(s.height*k)), Image.BOX); a = np.array(s).astype(float); v = a[..., 3] > 110
    a[..., :3] = a[..., :3]*luce*np.array([1.06, .80, .84])+np.array([26, 6, 14])
    q = Image.fromarray(a[..., :3].clip(0, 255).astype('uint8')).quantize(32, dither=0).convert('RGBA'); q.putalpha(Image.fromarray((v*255).astype('uint8')))
    q = q.resize((q.width*2, q.height*2), 0); pezzi.append((x, q)); dati[n] = [x, q.width, q.height]; x += q.width+2
foglio = Image.new('RGBA', (x, max(q.height for _, q in pezzi)))
for x, q in pezzi: foglio.paste(q, (x, 0))
foglio.save(QUI/'play'/'assets'/'p2_rivolta.webp', lossless=True, method=6)
(QUI/'play'/'parte2_rivolta_dati.js').write_text('// Creato da p2_rivolta.py: dove sta ogni figura nel foglio p2_rivolta [x, larghezza, altezza].\nconst FIGURE_R='+json.dumps(dati, separators=(',', ':'))+';\n')
print(foglio.size, dati)
