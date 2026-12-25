"""Compone e suona la musica dei duelli con i boss: play/assets/tema_boss.mp3.

Stesso tema dell'avventura di musica.py, piu' veloce e cattivo: chitarra distorta, taiko, ottoni e coro.
Richiede quello che richiede musica.py. Uso: python musica_boss.py
"""
import subprocess, tempfile
import musica as m
from musica import nota, linea, grado, basso, tappeto, rullata, qui

m.eventi.clear(); m.random.seed(11)
m.BPM = 152
m.CANALI.update(chitarra=(12, 30, 66, 36), coro=(15, 52, 88, 64), archi=(6, 48, 80, 64), staccato=(14, 48, 96, 84))
m.ACCORDI.update(Eb=('Eb', 'G', 'Bb'))

RIFF = [(0, 0), (.5, 0), (.75, 0), (1, 0), (1.5, 1), (2, 0), (2.5, 0), (2.75, 0), (3, 3), (3.5, 1)]
def riff(b, radice, forza=0):                        # quinte distorte, con il semitono che graffia
    for t, su in RIFF:
        d = .42 if t % .5 == 0 else .2
        nota('chitarra', b*4+t, [radice+su, radice+su+7], d, 92+forza+(10 if t in (0, 1.5, 3) else 0))
        nota('basso', b*4+t, radice+su-12 if radice > 40 else radice+su, d, 100+forza)
def batteria(b, piena=True):
    q = b*4
    for k in range(8):
        nota('tamburi', q+k*.5, 42 if k % 2 else 46 if piena and k == 6 else 42, .1, 78 if k % 2 == 0 else 56)
    for t in ((0, .75, 1.5, 2, 2.75) if piena else (0, 2)):
        nota('tamburi', q+t, 36, .2, 116)
    for t in (1, 3):
        nota('tamburi', q+t, 38, .2, 112)
    for t, k, f in ((0, 40, 122), (.75, 45, 88), (1.5, 45, 100), (2, 40, 108), (2.5, 47, 84), (3.25, 45, 92), (3.5, 43, 104)):
        nota('taiko', q+t, k, .7, f-(0 if piena else 14))
def galoppo(b, acc, forza=0, alto=62):               # archi in sedicesimi
    for k in range(16):
        if k % 4 != 1:
            nota('staccato', b*4+k*.25, grado(acc, (0, 0, 1, 2, 0, 0, 2, 1)[k % 8], alto), .2, 70+forza+(14 if k % 4 == 0 else 0))

b = 0
nota('tamburi', 0, 49, 3, 116); nota('timpani', 0, 38, 2, 112)
# Il nemico si fa avanti
for i in range(8):
    riff(b+i, 38); batteria(b+i, i >= 4)
    if i >= 2: galoppo(b+i, 'Dm', -14+i*2)
    if i % 4 == 3: nota('tromboni', (b+i)*4+2, ['Eb3', 'Bb3'], 1.6, 104)
    elif i % 2 == 0: nota('tromboni', (b+i)*4, ['D3', 'A3'], 1.2, 96)
linea('coro', b+4, 'D4:4 Eb4:4 F4:4 E4:2 C#4:2', 100); linea('coro', b+4, 'A4:4 Bb4:4 A4:4 A4:4', 92)
rullata(b+7, 1.1); b += 8
# Il tema dell'avventura, in battaglia
GIRO = ['Dm', 'Bb', 'C', 'Dm', 'Gm', 'Bb', 'Eb', 'A']
TEMA = ('D4:1 F4:.5 A4:1.5 G4:.5 F4:.5 D5:2 C5:.5 Bb4:.5 A4:1 G4:1 C5:1 E5:1 D5:.5 C5:.5 A4:2.5 A4:.5 '
        'Bb4:1.5 A4:.5 G4:1 Bb4:1 D5:1.5 C5:.5 Bb4:1 F4:1 G4:1 Bb4:1 Eb5:1 D5:1 C#5:2 A4:.5 C#5:.5 E5:1')
RADICI = dict(Dm=38, Bb=34, C=36, Gm=43, Eb=39, A=33, F=41)
def battaglia(b, giro, tema, forza=0):
    nota('tamburi', b*4, 49, 3, 112)
    linea('corni', b, tema, 106+forza); linea('trombe', b, tema, 86+forza)
    for i, acc in enumerate(giro):
        q = (b+i)*4
        batteria(b+i); galoppo(b+i, acc, forza-4); tappeto(b+i, acc, 'coro', 66+forza, basso_=57)
        for t, d in ((0, .4), (.5, .2), (.75, .2), (1, .4), (1.5, .9), (2.5, .4), (3, .4), (3.5, .4)):
            nota('chitarra', q+t, [RADICI[acc], RADICI[acc]+7], d, 88+forza); nota('basso', q+t, RADICI[acc], d, 102)
        for t in (0, 1.5, 3):
            nota('tromboni', q+t, [grado(acc, 0, 45), grado(acc, 2, 45)], .4, 90+forza)
        if i % 4 == 0: nota('timpani', q, RADICI[acc], 1.2, 104)
    rullata(b+len(giro)-1, 1.1)
battaglia(b, GIRO, TEMA); b += 8
# Il boss carica: cromatismi e tamburi soli
for i in range(8):
    q = (b+i)*4
    batteria(b+i, i >= 4)
    for k in range(8):
        nota('staccato', q+k*.5, 62+(0, 1, 0, 3, 0, 1, 4, 3)[k]+(i//2), .3, 84+i*3)
        nota('basso', q+k*.5, 38+(i//2), .3, 96)
    if i % 2 == 0: nota('tromboni', q, [50+i//2, 57+i//2], 1.5, 104); nota('trombe', q+3, [62+i//2, 63+i//2], .8, 92)
    if i >= 4: nota('chitarra', q, [38+i//2, 45+i//2], 3.6, 92)
    nota('coro', q, [62+i//2, 69+i//2], 4, 78+i*4)
rullata(b+7, 1.15); b += 8
# Il colpo finale: il tema un'ottava piu' brillante, con gli archi sopra
FINE = ['Dm', 'Bb', 'F', 'C', 'Gm', 'Dm', 'A', 'Dm']
TEMA2 = ('D5:1 C5:.5 A4:1.5 F4:.5 A4:.5 Bb4:1.5 C5:.5 D5:2 C5:1 A4:1 F5:1 E5:.5 D5:.5 E5:3 G4:.5 C5:.5 '
         'D5:1.5 C5:.5 Bb4:1 G4:1 A4:1.5 G4:.5 F4:1 D4:1 E4:1 G4:1 A4:1 C#5:1 D5:3 Eb5:1')
battaglia(b, FINE, TEMA2, 4)
linea('archi', b, 'F5:3 E5:.5 F5:.5 D5:4 C5:2 F5:2 E5:4 D5:3 C5:.5 Bb4:.5 A4:4 C#5:2 E5:2 D5:4', 96, 12); b += 8
m.BATTUTE = b

if __name__ == '__main__':
    giro = b*4*60/m.BPM
    with tempfile.TemporaryDirectory() as d:
        m.midi(d+'/t.mid', 2)
        subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.36', '-r', '44100', '-o', 'synth.polyphony=512', '-o', 'synth.reverb.room-size=.5', '-o', 'synth.reverb.level=.35', '-F', d+'/t.wav', m.SF2, d+'/t.mid'], check=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(giro), '-t', str(giro), '-i', d+'/t.wav', '-af', 'acompressor=threshold=-16dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-1.5:LRA=7', '-ar', '44100', '-b:a', '128k', str(qui/'play'/'assets'/'tema_boss.mp3')], check=True)
    print(b, 'battute', round(giro, 1), 's')
