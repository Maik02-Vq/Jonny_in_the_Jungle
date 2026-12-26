"""Il disco del sole in tre pezzi e la piuma d'oro.

Da lanciare dopo assets.py e scenette.py (parte dalle immagini originali in ../Background). Scrive in play/assets:
- tesoro3.png: la reliquia della scena 6 ha il centro vuoto, manca qualcosa;
- disco_pezzi.png: cornice (100x100) e volto (100x100) del disco, da comporre in play/storia.js;
- tesoro10.png e la piuma di scenetta_15.webp in oro; tesoro6.png turchese, perche' la piuma d'oro e' una sola.
"""
import json, re
from pathlib import Path
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parent
assets = root/'play/assets'
fondo = root.parent/'Background'
def leggi(nome, lato):
    return Image.open(fondo/nome).convert('RGBA').resize((lato, lato), Image.NEAREST)
def rampa(img, tinte, scuro=1.):
    """Ricolora tenendo le luci e le ombre del disegno: dal piu' scuro al piu' chiaro lungo le tinte date."""
    a = np.array(img).astype(float)
    luce = a[..., :3]@(.35, .5, .15)
    pieni = a[..., 3] > 60
    lo, hi = np.percentile(luce[pieni], (2, 98))
    u = np.clip((luce-lo)/(hi-lo), 0, 1)**scuro
    for c in range(3):
        a[..., c] = np.interp(u, np.linspace(0, 1, len(tinte)), [t[c] for t in tinte])
    return Image.fromarray(a.astype(np.uint8))
ORO = [(92, 44, 10), (176, 92, 14), (238, 160, 24), (255, 214, 70), (255, 246, 184)]
TURCHESE = [(10, 60, 84), (16, 120, 140), (40, 184, 186), (130, 232, 214), (226, 255, 246)]

# ---- La reliquia: cornice con l'incavo
CX, CY, R = 47, 50, 23
reliquia = np.array(leggi('Tesoro3.png', 100))
yy, xx = np.indices((100, 100))
d = np.hypot(xx-CX, (yy-CY))
cornice = reliquia.copy()
cornice[d < R, 3] = 0
vuota = reliquia.copy()
for (a, b), t in (((0, R), (38, 18, 26)), ((R-3, R), (24, 10, 18))):
    vuota[(d >= a) & (d < b)] = (*t, 255)
luce = (d >= R-1.2) & (d < R+1.2)
for img in (vuota, cornice):                         # il bordo dell'incavo: chiaro sotto, scuro sopra
    img[luce & (yy > CY)] = (255, 224, 128, 255)
    img[luce & (yy <= CY)] = (104, 56, 16, 255)
Image.fromarray(vuota).save(assets/'tesoro3.png')
volto = Image.open(fondo/'Tesoro4.png').convert('RGBA')
volto = volto.crop(volto.getbbox())
k = 2*(R+1)/max(volto.size)
volto = volto.resize((round(volto.width*k), round(volto.height*k)), Image.LANCZOS)
foglio = Image.new('RGBA', (200, 100))
foglio.paste(Image.fromarray(cornice), (0, 0))
foglio.paste(volto, (100+CX-volto.width//2, CY-volto.height//2), volto)
foglio.save(assets/'disco_pezzi.png')

# ---- Le piume
rampa(leggi('Tesoro10.png', 120), ORO, .8).save(assets/'tesoro10.png')
rampa(leggi('Tesoro6.png', 80), TURCHESE).save(assets/'tesoro6.png')
pezzi = json.loads(re.search(r'const SCENETTE=(\{.*\})', (root/'play/scenette_dati.js').read_text()).group(1))
x, y, w, h = pezzi['15']['piuma'][:4]
atlante = Image.open(assets/'scenetta_15.webp').convert('RGBA')
atlante.paste(rampa(atlante.crop((x, y, x+w, y+h)), ORO, .8), (x, y))
atlante.save(assets/'scenetta_15.webp', lossless=True, method=5)

# ---- L'ombra del finale: la sagoma dell'albatros della parte 2 (il disegno sta fra i file del progetto, non nel repository)
disegno = Path('/mnt/project-files/parte-2/01-albatros-citta-di-karu.jpg')
if disegno.exists():
    import cv2
    CONTORNO = [(70, 35), (130, 60), (240, 110), (330, 140), (400, 190), (428, 212), (420, 172), (396, 160), (402, 138), (440, 130), (478, 142), (484, 98), (505, 82), (522, 100), (524, 140), (560, 134), (586, 152), (604, 188), (612, 160), (640, 156), (640, 214), (664, 224), (700, 180), (760, 120), (820, 70), (848, 57), (845, 110), (810, 180), (760, 215), (705, 250), (684, 290), (722, 294), (748, 325), (790, 350), (800, 384), (770, 375), (720, 365), (650, 405), (590, 435), (520, 445), (450, 435), (380, 435), (310, 425), (305, 395), (350, 385), (420, 365), (370, 330), (300, 270), (180, 215), (100, 150), (55, 95), (50, 62)]
    img = cv2.resize(cv2.imread(str(disegno)), (900, 675), interpolation=cv2.INTER_AREA)
    zona = np.zeros(img.shape[:2], np.uint8)
    cv2.fillPoly(zona, [np.array(CONTORNO, np.int32)], 1)
    m = np.full(zona.shape, cv2.GC_BGD, np.uint8)
    m[cv2.dilate(zona, np.ones((3, 3), np.uint8), iterations=9) > 0] = cv2.GC_PR_BGD
    m[zona > 0] = cv2.GC_PR_FGD
    m[cv2.erode(zona, np.ones((3, 3), np.uint8), iterations=8) > 0] = cv2.GC_FGD
    cv2.grabCut(img, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    sagoma = np.isin(m, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8)
    n, et, dati, _ = cv2.connectedComponentsWithStats(sagoma)
    sagoma = (et == 1+dati[1:, cv2.CC_STAT_AREA].argmax()).astype(np.uint8)
    sagoma = cv2.morphologyEx(sagoma, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))[24:456, 42:858]
    sagoma = cv2.resize(sagoma*255, (sagoma.shape[1]//3, sagoma.shape[0]//3), interpolation=cv2.INTER_AREA) > 120
    ombra = np.zeros((*sagoma.shape, 4), np.uint8)
    ombra[sagoma] = (6, 12, 28, 255)
    Image.fromarray(ombra).save(assets/'ombra_albatros.png')
    print('ombra', ombra.shape)
