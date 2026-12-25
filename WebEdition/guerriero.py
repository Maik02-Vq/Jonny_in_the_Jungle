"""Guerriero alato (boss della scena 17) e deltaplano di foglia.

Il guerriero viene dai pezzi della scenetta 10, a meta' misura: cosi' e' lo stesso della vignetta.
L'ala viene da Mostro_Volante_Attacca.png, senza il vecchio guerriero e divisa in due meta'.
Scrive play/assets/guerriero_pezzi.png e play/guerriero_dati.js. Richiede: pip install pillow numpy opencv-python-headless.
"""
import json
import cv2
import numpy as np
from PIL import Image
from paesaggi import assets, qui
from guerriero_volo import prepara, volo, schianto, CENTRO, PERNO_S, COLONNE_S

ALA = [(0, 50), (40, 42), (100, 34), (170, 28), (262, 28), (308, 38), (352, 50), (396, 66), (426, 76), (470, 104), (508, 134), (538, 158), (538, 180), (512, 174), (476, 166), (440, 172), (404, 170),
       (360, 172), (330, 168), (300, 158), (262, 150), (216, 146), (180, 140), (150, 132), (134, 122), (100, 102), (92, 98), (60, 82), (20, 64), (0, 58)]
SOTTO = np.array([(110, 80), (160, 82), (216, 98), (262, 112), (300, 138), (352, 176), (262, 176), (150, 140), (100, 102)], np.int32)

def ala():
    img = np.array(Image.open(qui.parent/'Personaggi'/'Mostro_Volante_Attacca.png').convert('RGBA'))
    dentro = np.zeros(img.shape[:2], np.uint8)
    cv2.fillPoly(dentro, [np.array(ALA, np.int32)], 1)
    r, g, b, a = (img[..., k].astype(int) for k in range(4))
    foglia = (g >= r) & (g > b) & (a > 128)
    foglia = cv2.morphologyEx(foglia.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    sotto = np.zeros_like(dentro)
    cv2.fillPoly(sotto, [SOTTO], 1)
    figura = (a > 128) & ~foglia & (dentro > 0)                      # testa, penne e braccio del vecchio guerriero
    figura = cv2.dilate(figura.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    rifare = (dentro > 0) & (sotto > 0) & (figura | (a < 128))
    y, x = np.indices(dentro.shape)
    vena = (x*.7+y) % 34
    for soglia, tinta in ((99, (24, 56, 48)), (12, (30, 72, 52)), (3, (12, 30, 34))):
        img[rifare & (vena < soglia), :3] = tinta
    img[..., 3] = np.where((dentro > 0) & ((a > 128) & ~figura | rifare), 255, 0)
    w, h = 300, round(418*300/539)
    piccola = np.array(Image.fromarray(img).resize((w, h), Image.BOX))
    piccola[..., 3] = np.where(piccola[..., 3] > 120, 255, 0)
    p = piccola[8:104].copy()
    m = (p[..., 3] > 0).astype(np.uint8)
    n, et, dati, _ = cv2.connectedComponentsWithStats(m)
    m = (et == 1+dati[1:, cv2.CC_STAT_AREA].argmax()).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    fuori = cv2.copyMakeBorder(1-m, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=1)
    _, et = cv2.connectedComponents(fuori, connectivity=4)
    m[(et[1:-1, 1:-1] != et[0, 0])] = 1                               # niente buchi nella foglia
    p[(m > 0) & (p[..., 3] == 0)] = (24, 56, 48, 255)
    p[m == 0] = 0
    bordo = (m > 0) & (cv2.erode(m, np.ones((3, 3), np.uint8), borderValue=0) == 0)
    p[bordo, :3] = (p[bordo, :3]*.35+np.array((8, 18, 16))*.65).astype(np.uint8)
    return Image.fromarray(p)

if __name__ == '__main__':
    dati = json.loads((qui/'play'/'scenette_dati.js').read_text(encoding='utf8').split('const SCENETTE=')[1].strip().rstrip(';'))['10']
    foglio10 = Image.open(assets/'scenetta_10.webp').convert('RGBA')
    pezzi = {}
    for nome in ('penne', 'gambe', 'manto', 'lancia', 'testa'):
        x, y, w, h, px, py, X, Y = dati[nome]
        i = foglio10.crop((x, y, x+w, y+h)).resize((w//2, h//2), Image.NEAREST)
        pezzi[nome] = (i, px/2, py/2, (X-520)/2, (Y-530)/2)               # origine: fra i piedi
    a = ala()
    ALBERO = 158                                                          # albero dell'ala, nel suo disegno
    pezzi['ala_s'] = (a.crop((0, 0, ALBERO+1, a.height)), ALBERO, 40, 0, 0)
    pezzi['ala_d'] = (a.crop((ALBERO-1, 0, a.width, a.height)), 1, 40, 0, 0)
    foglio, posti, x, y, alto = Image.new('RGBA', (420, 700)), {}, 0, 0, 0
    for nome, (i, px, py, X, Y) in pezzi.items():
        if x+i.width+2 > 420:
            x, y, alto = 0, y+alto+2, 0
        foglio.paste(i, (x, y))
        posti[nome] = [x, y, i.width, i.height, px, py, X, Y]
        x, alto = x+i.width+2, max(alto, i.height)
    sciolti = prepara(foglio, posti)                                      # figure intere: picchiata e schianto
    sotto = max(q[1]+q[3] for q in posti.values())+2
    tutto = Image.new('RGBA', (840, 1400))
    tutto.paste(foglio.crop((0, 0, 420, sotto)), (0, 0))
    for nome, figure, perno, colonne in (('volo', volo(sciolti), CENTRO, 2), ('schianto', schianto(sciolti), PERNO_S, COLONNE_S)):
        L, A = figure[0].size
        for i, f in enumerate(figure):
            tutto.paste(f, (i % colonne*L, sotto+i//colonne*A))
        posti[nome] = [0, sotto, L, A, *perno, 0, 0]
        sotto += A*2
    tutto = tutto.crop((0, 0, 840, sotto))
    tutto.save(assets/'guerriero_pezzi.png', optimize=False)
    (qui/'play'/'guerriero_dati.js').write_text('// Generato da guerriero.py. pezzo: [x, y, larghezza, altezza, perno nel pezzo, perno dai piedi].\nconst GUERRIERO='+json.dumps(posti)+';\n', encoding='utf8')
