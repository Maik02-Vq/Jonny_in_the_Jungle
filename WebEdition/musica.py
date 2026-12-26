"""Compone e suona la colonna sonora del gioco: play/assets/tema_giungla.mp3.

Brano originale scritto qui sotto nota per nota, suonato con i campioni di FluidR3 GM (licenza MIT).
Richiede: apt install fluidsynth fluid-soundfont-gm, ffmpeg. Uso: python musica.py
"""
import random, struct, subprocess, tempfile
from pathlib import Path

qui = Path(__file__).resolve().parent
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
BPM, TPQ = 118, 480
random.seed(7)
NOMI = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def n(nome):                                         # 'Bb4' -> 70
    return NOMI[nome[0]]+{'b': -1, '#': 1}.get(nome[1], 0)+12*(int(nome[-1])+1)
CANALI = dict(marimba=(0, 12, 92, 40), kalimba=(1, 108, 78, 96), flauto=(2, 75, 100, 76), corni=(3, 60, 108, 52), trombe=(4, 56, 84, 72), tromboni=(5, 57, 82, 84),
              archi=(6, 48, 74, 64), pizzicato=(7, 45, 88, 44), basso=(8, 33, 104, 64), tamburi=(9, 0, 104, 64), taiko=(10, 116, 112, 64), timpani=(11, 47, 104, 58),
              chitarra=(12, 24, 78, 30), legnetti=(13, 73, 80, 100), staccato=(14, 48, 84, 80), coro=(15, 52, 62, 64))
eventi = []
def nota(chi, quando, nomi, dura, forza):
    for v in ([nomi] if isinstance(nomi, (str, int)) else nomi):
        k = v if isinstance(v, int) else n(v)
        a = max(0, quando+random.uniform(-.008, .008))
        eventi.append((a, a+dura*.94, CANALI[chi][0], k, max(1, min(127, round(forza+random.uniform(-5, 5))))))
def linea(chi, battuta, testo, forza=96, su=0):
    """'D4:1 F4:.5 -:.5' = note e durate in quarti, '-' = pausa."""
    t = battuta*4
    for pezzo in testo.split():
        nome, d = pezzo.split(':')
        if nome != '-':
            nota(chi, t, n(nome)+su, float(d), forza+(6 if t % 4 == 0 else 0))
        t += float(d)
ACCORDI = {'Dm': ('D', 'F', 'A'), 'Bb': ('Bb', 'D', 'F'), 'C': ('C', 'E', 'G'), 'Gm': ('G', 'Bb', 'D'), 'G': ('G', 'B', 'D'), 'F': ('F', 'A', 'C'), 'A': ('A', 'C#', 'E')}
def grado(acc, i, basso):                            # i-esima nota dell'accordo salendo da "basso"
    toni = sorted((n(x+'0')-n(ACCORDI[acc][0]+'0')) % 12 for x in ACCORDI[acc])
    radice = basso+(n(ACCORDI[acc][0]+'0')-basso) % 12
    return radice+toni[i % 3]+12*(i//3)

OSTINATO = [(0, 0, 100), (.75, 2, 76), (1.5, 3, 88), (2, 1, 72), (2.5, 2, 84), (3, 4, 80), (3.5, 2, 70)]
def marimba(b, acc, forza=0, doppia=False):
    for t, i, f in OSTINATO:
        nota('marimba', b*4+t, grado(acc, i, 50), .4, f+forza)
        if doppia:
            nota('marimba', b*4+t, grado(acc, i, 62), .4, f+forza-16)
def basso(b, acc, spinta=False):
    r = grado(acc, 0, 33)
    for t, k, d, f in ([(0, r, .7, 104), (.75, r, .6, 82), (1.5, r+7, .45, 90), (2, r, .7, 98), (2.75, r+12, .3, 78), (3, r+7, .4, 88), (3.5, r+10 if acc != 'A' else r+4, .4, 84)] if spinta
                       else [(0, r, 1.3, 98), (1.5, r+7, .5, 84), (2.5, r, .9, 90), (3.5, r+7, .4, 78)]):
        nota('basso', b*4+t, k, d, f)
def percussioni(b, piano=0, taiko=False, piena=False):
    q = b*4
    for i in range(16):                              # shaker
        nota('tamburi', q+i*.25, 70, .1, (62 if i % 4 == 0 else 34 if i % 2 else 48)-piano)
    for t, k, f in ((0, 64, 96), (.5, 62, 58), (.75, 63, 84), (1.5, 63, 92), (1.75, 62, 54), (2, 64, 88), (2.5, 63, 76), (2.75, 63, 60), (3, 62, 70), (3.25, 64, 82), (3.5, 63, 94), (3.75, 63, 66)):
        nota('tamburi', q+t, k, .2, f-piano)
    for t in (.5, 1.25, 2.5, 3.25):
        nota('tamburi', q+t, 76 if t < 2 else 77, .1, 58-piano)
    if taiko:
        for t, k, f in ((0, 40, 118), (1.5, 45, 92), (2, 40, 104), (3, 47, 88), (3.5, 45, 96)):
            nota('taiko', q+t, k, .8, f)
    if piena:
        for t in (0, 1.5, 2.5):
            nota('tamburi', q+t, 36, .2, 100)
        for t in (1, 3):
            nota('tamburi', q+t, 41, .3, 84); nota('tamburi', q+t, 39, .1, 40)
def rullata(b, forte=1.):                            # ultimo movimento della battuta
    for i in range(8):
        nota('tamburi', b*4+2+i*.25, [50, 50, 48, 48, 45, 45, 41, 41][i], .2, (62+i*7)*forte)
        nota('taiko', b*4+2+i*.25, 52-i, .3, (60+i*7)*forte)
def tappeto(b, acc, chi='archi', forza=62, dura=4, basso_=55):
    nota(chi, b*4, [grado(acc, i, basso_) for i in range(3)], dura, forza)

b = 0
# Introduzione: la giungla si sveglia
for i in range(4):
    percussioni(b+i, piano=22-i*6)
    if i > 0: marimba(b+i, 'Dm', -18+i*5)
linea('legnetti', b+1, '-:2 A5:.25 C6:.25 A5:1.5', 62); linea('legnetti', b+3, '-:1 D6:.25 E6:.25 D6:.5 A5:1', 66)
nota('timpani', b*4, 38, 3, 70)
b += 4
# A: esplorazione, flauto di Pan
GIRO_A = ['Dm', 'Dm', 'G', 'Dm', 'Dm', 'F', 'C', 'Dm']
FLAUTO = ('-:1 A5:.5 C6:.5 D6:1 C6:.5 A5:.5 G5:1 A5:3 -:1 B5:.5 D6:.5 B5:1 A5:.5 G5:.5 A5:1 F5:.5 D5:2.5 '
          '-:1 A5:.5 C6:.5 D6:1 F6:1 E6:.5 D6:.5 C6:1 A5:2 G5:1 C6:1 E6:.5 D6:.5 C6:1 D6:3.5 -:.5')
for giro in range(2):
    for i, acc in enumerate(GIRO_A):
        percussioni(b+i, piano=8-giro*4, taiko=giro == 1 and i % 2 == 0)
        marimba(b+i, acc, 0, giro == 1); basso(b+i, acc)
        if giro:
            tappeto(b+i, acc, forza=58)
            for t in (.5, 1.5, 2.25, 3):
                nota('kalimba', (b+i)*4+t, grado(acc, int(t*2) % 5, 74), .5, 66)
    linea('flauto', b, FLAUTO, 88+giro*8)
    if giro:                                         # risposta dei corni in lontananza
        linea('corni', b+3, '-:2 A3:.5 D4:.5 F4:1', 70); linea('corni', b+7, '-:1 D4:1 F4:1 A4:1', 80)
    b += 8
rullata(b-1); nota('tamburi', b*4, 49, 3, 104)
# B: il tema dell'avventura, ottoni
GIRO_B = ['Dm', 'Bb', 'C', 'Dm', 'Gm', 'Bb', 'A', 'A', 'Dm', 'Bb', 'F', 'C', 'Gm', 'Dm', 'A', 'Dm']
TEMA = ('D4:1 F4:.5 A4:1.5 G4:.5 F4:.5 D5:2 C5:.5 Bb4:.5 A4:1 G4:1 C5:1 E5:1 D5:.5 C5:.5 A4:3 -:.5 A4:.5 '
        'Bb4:1.5 A4:.5 G4:1 Bb4:1 D5:1.5 C5:.5 Bb4:1 F4:1 E4:1 A4:1 C#5:1 E5:1 C#5:2 -:1 A4:.5 C5:.5 '
        'D5:1 C5:.5 A4:1.5 F4:.5 A4:.5 Bb4:1.5 C5:.5 D5:2 C5:1 A4:1 F5:1 E5:.5 D5:.5 E5:3 G4:.5 C5:.5 '
        'D5:1.5 C5:.5 Bb4:1 G4:1 A4:1.5 G4:.5 F4:1 D4:1 E4:1 G4:1 A4:1 C#5:1 D5:3 -:1')
def eroico(b, giro, tema, forza=0, trombe=True):
    linea('corni', b, tema, 104+forza)
    if trombe: linea('trombe', b, tema, 78+forza)
    for i, acc in enumerate(giro):
        percussioni(b+i, taiko=True, piena=True); basso(b+i, acc, True); marimba(b+i, acc, -10)
        tappeto(b+i, acc, forza=70+forza, basso_=57)
        for t, d in ((0, .5), (1.5, .4), (2.5, .4), (3.5, .4)):       # colpi dei tromboni
            nota('tromboni', (b+i)*4+t, [grado(acc, 0, 45), grado(acc, 2, 45)], d, 74+forza)
        for k in range(8):                           # archi che galoppano
            nota('staccato', (b+i)*4+k*.5, grado(acc, (0, 2, 1, 2)[k % 4], 62), .22, 66+(10 if k % 4 == 0 else 0))
            if k % 4 == 3: nota('staccato', (b+i)*4+k*.5+.25, grado(acc, 2, 62), .2, 58)
        if i % 4 == 0: nota('timpani', (b+i)*4, grado(acc, 0, 36), 1.5, 92)
        if i % 8 == 7: rullata(b+i, .95)
        if i % 8 == 0 and i: nota('tamburi', (b+i)*4, 49, 2, 92)
eroico(b, GIRO_B, TEMA); b += 16
# C: rovine e trabocchetti
GIRO_C = ['Dm', 'Bb', 'Gm', 'A', 'Dm', 'Bb', 'Gm', 'A']
PIZZ = ('D5:.5 -:.5 C#5:.5 D5:.5 -:.5 F5:.5 -:1 D5:.5 -:.5 Bb4:.5 D5:.5 -:.5 A4:.5 -:1 '
        'G4:.5 -:.5 Bb4:.5 D5:.5 -:.5 G5:.5 -:1 E5:.5 -:.5 C#5:.5 A4:.5 -:.5 Bb4:.5 A4:1 ')
nota('tamburi', b*4, 49, 3, 70)
for i, acc in enumerate(GIRO_C):
    q = (b+i)*4
    for k in range(16):
        nota('tamburi', q+k*.25, 70, .1, 44 if k % 4 == 0 else 26)
    for t, k in ((0, 77), (1.5, 76), (2.5, 77), (3.25, 76)): nota('tamburi', q+t, k, .1, 72)
    for t, f in ((0, 96), (.25, 60), (2, 84)): nota('taiko', q+t, 38, .8, f)
    basso(b+i, acc); tappeto(b+i, acc, 'coro', 54+i*3, basso_=57)
    if i >= 4:
        marimba(b+i, acc, -8); tappeto(b+i, acc, forza=44+i*5)
        for t in (.75, 1.75, 2.75, 3.75): nota('tamburi', q+t, 63, .1, 70)
linea('pizzicato', b, PIZZ*2, 96)
linea('legnetti', b+4, 'A5:3 Bb5:.5 A5:.5 F5:3 -:1 G5:2 Bb5:2 A5:1 C#6:1 E6:2', 78)
rullata(b+7, 1.05); b += 8
# B finale: tema intero con flauto sopra, poi si torna alla giungla
nota('tamburi', b*4, 49, 3, 112)
eroico(b, GIRO_B[8:], TEMA[TEMA.index('D5:1 C5:.5 A4:1.5'):], 8)
linea('flauto', b, 'F6:3 E6:.5 F6:.5 D6:4 C6:2 F6:1 E6:.5 D6:.5 C6:4 D6:3 C6:.5 Bb5:.5 A5:4 C#6:2 E6:2 D6:4', 80); b += 8
BATTUTE = b

def variabile(v):
    out = [v & 127]
    while v > 127: v >>= 7; out.append(v & 127 | 128)
    return bytes(reversed(out))
def midi(file, giri):
    righe = []
    for c, prog, vol, pan in CANALI.values():
        if c != 9: righe.append((0, 0, bytes([0xC0 | c, prog])))
        for cc, v in ((7, vol), (10, pan), (91, 46), (93, 8)): righe.append((0, 1, bytes([0xB0 | c, cc, v])))
    for g in range(giri):
        for a, z, c, k, f in eventi:
            righe.append((round((a+g*BATTUTE*4)*TPQ), 3, bytes([0x90 | c, k, f]))); righe.append((round((z+g*BATTUTE*4)*TPQ), 2, bytes([0x80 | c, k, 0])))
    righe.sort(key=lambda v: v[:2])
    dati, prima = b'\0\xff\x51\x03'+struct.pack('>I', round(6e7/BPM))[1:], 0
    for t, _, m in righe:
        dati += variabile(t-prima)+m; prima = t
    dati += b'\0\xff\x2f\0'
    Path(file).write_bytes(b'MThd'+struct.pack('>IHHH', 6, 0, 1, TPQ)+b'MTrk'+struct.pack('>I', len(dati))+dati)
if __name__ == '__main__':
    giro = BATTUTE*4*60/BPM
    with tempfile.TemporaryDirectory() as d:
        midi(d+'/t.mid', 2)                          # due giri: si tiene il secondo, che comincia con le code del primo
        subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.42', '-r', '44100', '-o', 'synth.polyphony=512', '-o', 'synth.reverb.room-size=.62', '-o', 'synth.reverb.level=.5', '-F', d+'/t.wav', SF2, d+'/t.mid'], check=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(giro), '-t', str(giro), '-i', d+'/t.wav', '-af', 'acompressor=threshold=-16dB:ratio=2.5:attack=12:release=160,loudnorm=I=-17:TP=-1.5:LRA=9', '-ar', '44100', '-b:a', '128k', str(qui/'play'/'assets'/'tema_giungla.mp3')], check=True)
    print(BATTUTE, 'battute', round(giro, 1), 's')
