"""Prepara il portone dorato della scenetta 5: play/assets/portone.webp.

Parte da scenetta_5_sfondo.webp (scenette.py). Toglie l'alone rimasto dove stava Jonny, alza il sole e
mette al posto dei glifi una lastra d'oro liscia, su cui scenette.js scolpisce l'indovinello.
Richiede: pip install pillow numpy. Uso: python portone.py
"""
from pathlib import Path
import numpy as np
from PIL import Image

assets = Path(__file__).resolve().parent/'play'/'assets'
LASTRA = (260, 195, 590, 498)
SOLE = (425, 301, 76)                                # centro e raggio nello sfondo di partenza
SOLE_NUOVO = (425, 234, 60)

def sfuma(dst, src, x, y, w, h, x2, y2, specchio=False, bordo=10):
    pezzo = src[y2:y2+h, x2:x2+w].astype(float)
    if specchio:
        pezzo = pezzo[:, ::-1]
    a = np.minimum(np.minimum(np.arange(w)+1, np.arange(w)[::-1]+1)/bordo, 1)[None, :, None]
    dst[y:y+h, x:x+w] = dst[y:y+h, x:x+w]*(1-a)+pezzo*a

def main():
    base = np.array(Image.open(assets/'scenetta_5_sfondo.webp').convert('RGB')).astype(float)
    out = base.copy()
    sfuma(out, base, 350, 492, 76, 56, 288, 492)     # gradini
    sfuma(out, base, 414, 492, 80, 56, 488, 492)
    sfuma(out, base, 316, 546, 100, 54, 520, 546, True)   # pavimento
    sfuma(out, base, 402, 546, 104, 54, 506, 546)
    # cornici di glifi un po' piu' strette, per fare posto alla lastra
    x0, y0, x1, y1 = LASTRA
    for a, b, na, nb in ((213, 281, 213, x0+2), (569, 641, x1-2, 641)):
        q = Image.fromarray(base[y0:y1, a:b].astype(np.uint8)).resize((nb-na, y1-y0), Image.LANCZOS)
        out[y0:y1, na:nb] = np.array(q)
    # lastra: pietra dorata a pixel grossi, piu' chiara sotto il sole
    rng = np.random.default_rng(8)
    h, w = (y1-y0+2)//3, (x1-x0)//3
    yy, xx = np.mgrid[0:h, 0:w]
    luce = np.exp(-(((xx-w/2)/(w*.62))**2+((yy-h*.22)/(h*.85))**2))
    grana = np.zeros((h, w))
    for passo, forza in ((1, .035), (2, .035), (4, .02)):
        n = rng.standard_normal((h//passo+2, w//passo+2))
        grana += forza*np.kron(n, np.ones((passo, passo)))[:h, :w]
    v = .24+.52*luce+grana*.8
    for r in (0, h//4, h//2, 3*h//4):                # corsi di pietra
        v[r, :] -= .13; v[min(h-1, r+1), :] += .06
    for r, c in ((0, w//3), (0, 2*w//3), (h//4, w//2), (h//2, w//4), (h//2, 3*w//4), (3*h//4, w//2)):
        v[r:r+h//4, c] -= .09
    for k, tono in ((5, -.2), (6, .16)):             # filetto inciso con gli angoli a gradino
        v[k, 10:w-10] += tono; v[h-1-k, 10:w-10] += tono; v[10:h-10, k] += tono; v[10:h-10, w-1-k] += tono
        for a, b in ((k+4, k), (k, k+4)):
            for r0, c0 in ((a, b), (a, w-1-b), (h-1-a, b), (h-1-a, w-1-b)):
                v[r0-1:r0+2, c0-1:c0+2] += tono
    v[:, :2] = .2; v[:, -2:] = .2; v[-2:, :] = .2; v[:, 2] += .16; v[-3, :] += .1; v[:2, :] = .2
    v = np.round(np.clip(v, .08, 1)*11)/11           # pochi toni, come il resto del disegno
    toni = np.array([[22, 11, 10], [70, 40, 18], [122, 76, 30], [176, 118, 50], [222, 168, 84], [250, 214, 132]], float)
    p = v*(len(toni)-1); i = np.minimum(p.astype(int), len(toni)-2); f = (p-i)[..., None]
    lastra = toni[i]*(1-f)+toni[i+1]*f
    out[y0:y1, x0:x1] = np.kron(lastra, np.ones((3, 3, 1)))[:y1-y0, :x1-x0]
    # sole
    cx, cy, r = SOLE; nx, ny, nr = SOLE_NUOVO
    disco = np.array(Image.fromarray(base[cy-r:cy+r, cx-r:cx+r].astype(np.uint8)).resize((2*nr, 2*nr), Image.LANCZOS)).astype(float)
    yy, xx = np.mgrid[-nr:nr, -nr:nr]+.5
    d = np.hypot(xx, yy)
    zona = out[ny-nr-6:ny+nr+6, nx-nr-6:nx+nr+6]
    Y, X = np.mgrid[-nr-6:nr+6, -nr-6:nr+6]+.5
    zona *= np.clip((np.hypot(X, Y-3)-nr+4)/9, .25, 1)[..., None]      # ombra attorno
    a = np.clip((nr-1-d)/1.5, 0, 1)[..., None]
    q = out[ny-nr:ny+nr, nx-nr:nx+nr]
    q[:] = q*(1-a)+disco*a
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(assets/'portone.webp', quality=88, method=6)

if __name__ == '__main__':
    main()
