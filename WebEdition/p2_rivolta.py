"""I cittadini che lottano con i soldati, sullo sfondo della strada in fiamme (disegni di Figma, quattro fogli di pose).
Uso: python3 p2_rivolta.py. Scrive play/assets/p2_rivolta.webp e play/parte2_rivolta_dati.js: per ogni figura le sue pose [x, y, larghezza, altezza, perno].
Il perno e' il punto fra i due piedi. I cittadini guardano a destra, il soldato a sinistra (scappa verso destra).
Un po' piu' piccoli e piu' scuri di chi si puo' colpire: nessuno deve sparargli per sbaglio."""
import json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

QUI = Path(__file__).parent; D = Path('/mnt/project-files/parte-2/cittadini-rivolta/pose')
# foglio, riga (None = tutte e due), pose da girare, altezza in piedi: davanti e sul ponticello (0 = non serve)
CHI = {'soldato': ('soldato', None, (0, 1, 4, 5), 80, 60), 'guardia': ('guardia-fabbra', 0, (), 80, 60), 'fabbra': ('guardia-fabbra', 1, (), 80, 0),
       'vecchio': ('vecchio-mercante', 0, (), 78, 0), 'mercante': ('vecchio-mercante', 1, (), 80, 0),
       'erborista': ('erborista-bambina', 0, (), 0, 62), 'bambina': ('erborista-bambina', 1, (), 66, 0)}

def pose(foglio, riga):
    a = np.array(Image.open(D/f'figma-{foglio}.png').convert('RGBA')); pieno = a[..., 3] > 110
    lab, n = nd.label(nd.binary_dilation(pieno, iterations=5)); out = [[], []]
    aree = nd.sum(pieno, lab, range(1, n+1))
    for i, o in enumerate(nd.find_objects(lab), 1):
        if aree[i-1] < 4000: continue  # goccioline e scintille
        b = a[o].copy(); b[(lab[o] != i) | ~pieno[o]] = 0; f = Image.fromarray(b); q = f.getbbox()
        out[(o[0].start+o[0].stop)//2 > a.shape[0]/2].append((o[1].start, f.crop(q)))
    r = [[f for _, f in sorted(x, key=lambda p: p[0])] for x in out]; assert all(len(x) == 4 for x in r), [len(x) for x in r]
    return r[0]+r[1] if riga is None else r[riga]

pezzi, dati, X = [], {}, 0
for n, (foglio, riga, gira, *alte) in CHI.items():
    P = [f.transpose(0) if i in gira else f for i, f in enumerate(pose(foglio, riga))]; base = P[0].height
    for su, h in enumerate(alte):
        if not h: continue
        d = dati[n+('_su' if su else '')] = []; k = h/base; Y = 0; largo = 0
        for i, f in enumerate(P):
            s = f.resize((round(f.width*k), round(f.height*k)), Image.BOX); a = np.array(s).astype(float); v = a[..., 3] > 120
            luce = .8 if n == 'soldato' else .9
            a[..., :3] = a[..., :3]*luce*np.array([1.04, .88, .90])+np.array([18, 5, 12])
            q = Image.fromarray(a[..., :3].clip(0, 255).astype('uint8')).quantize(48, dither=0).convert('RGBA'); q.putalpha(Image.fromarray((v*255).astype('uint8')))
            piedi = np.where(v[int(v.shape[0]*.93):].any(0))[0]; pezzi.append((X, Y, q)); d.append([X, Y, q.width, q.height, int((piedi[0]+piedi[-1])/2)]); Y += q.height+2; largo = max(largo, q.width)
        X += largo+2
foglio = Image.new('RGBA', (X, max(y+q.height for _, y, q in pezzi)))
for x, y, q in pezzi: foglio.paste(q, (x, y))
foglio.save(QUI/'play'/'assets'/'p2_rivolta.webp', lossless=True, method=6)
(QUI/'play'/'parte2_rivolta_dati.js').write_text('// Creato da p2_rivolta.py: le pose di ogni figura nel foglio p2_rivolta [x, y, larghezza, altezza, perno].\nconst POSE_R='+json.dumps(dati, separators=(',', ':'))+';\n')
print(foglio.size, {n: len(d) for n, d in dati.items()})
