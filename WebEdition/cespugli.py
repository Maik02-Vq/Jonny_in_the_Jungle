"""I due cespugli della scena 1, i loro ceppi tagliati e il machete: ritagliati dal disegno intero, ridotti e coi pixel netti.
Uso: python3 cespugli.py <disegno>  ->  play/assets/cespugli.webp"""
import sys
from pathlib import Path
from PIL import Image

src = Image.open(sys.argv[1]).convert('RGBA')
PEZZI = [  # ritaglio nel disegno, larghezza nel gioco
    ((35, 62, 635, 665), 124), ((664, 62, 1241, 666), 122),
    ((36, 747, 383, 889), 118), ((436, 741, 744, 889), 112),
    ((798, 778, 1245, 843), 58)]
foglio = Image.new('RGBA', (300, 200))
posti, x, y, alta = [], 0, 0, 0
for box, largo in PEZZI:
    im = src.crop(box)
    k = largo/im.width
    im = im.resize((largo, round(im.height*k)), Image.LANCZOS)
    alfa = im.getchannel('A').point(lambda v: 255 if v > 120 else 0)
    im = im.convert('RGB').quantize(96, dither=Image.Dither.NONE).convert('RGB').convert('RGBA')
    im.putalpha(alfa)
    if x+largo > foglio.width:
        x, y, alta = 0, y+alta+1, 0
    foglio.paste(im, (x, y))
    posti.append([x, y, *im.size])
    x, alta = x+largo+1, max(alta, im.height)
foglio = foglio.crop((0, 0, 300, y+alta))
foglio.save(Path(__file__).parent/'play/assets/cespugli.webp', lossless=True)
print('POSTI', posti)
