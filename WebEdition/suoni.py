"""Crea gli effetti sonori dei nemici (sintesi, nessun campione esterno): play/assets/s_*.mp3.

Richiede: pip install numpy scipy, ffmpeg. Uso: python suoni.py
"""
import json, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, lfilter, fftconvolve

qui = Path(__file__).resolve().parent
assets = qui/'play'/'assets'
SR = 44100
rng = np.random.default_rng(4)
T = lambda s: np.arange(int(SR*s))/SR
rumore = lambda s: rng.standard_normal(int(SR*s))
def curva(s, *punti):                                # inviluppo o glissato: (tempo, valore), ...
    x, y = zip(*punti)
    return np.interp(T(s), x, y)
def banda(x, basso, alto):
    return sosfilt(butter(2, [basso, alto], 'band', fs=SR, output='sos'), x)
def passa(x, f, tipo='low'):
    return sosfilt(butter(2, f, tipo, fs=SR, output='sos'), x)
def voce(f0, formanti, soffio=.05, ruvido=0., tremolo=0.):
    """Impulsi glottidei filtrati dalle formanti: base per versi e grida. formanti: [(curva o numero, larghezza, forza)]."""
    m = len(f0)
    lento = passa(rng.standard_normal(m), 30); lento /= abs(lento).max()+1e-9
    f = f0*(1+.03*lento+tremolo*np.sin(2*np.pi*8.5*np.arange(m)/SR))
    fase = np.cumsum(f)/SR
    sorg = 2*(fase % 1)-1
    sorg = np.append(0, np.diff(sorg*np.abs(sorg)))*6+sorg*.4
    if ruvido:
        sorg = sorg*(1+ruvido*np.sign(np.sin(np.pi*fase)))+ruvido*.4*rng.standard_normal(m)*(fase % 1 < .4)
    sorg = sorg+soffio*rng.standard_normal(m)
    out = np.zeros(m)
    for centro, largo, forza in formanti:            # risonatori a blocchi, cosi' le vocali possono scivolare
        c = np.broadcast_to(np.asarray(centro, float), m)
        zi = np.zeros(2)
        for a in range(0, m, 256):
            r = np.exp(-np.pi*largo/SR); w = 2*np.pi*c[a]/SR
            y, zi = lfilter([1-r], [1, -2*r*np.cos(w), r*r], sorg[a:a+256], zi=zi)
            out[a:a+256] += forza*y
    return out/(abs(out).max()+1e-9)
A = [(760, 110, 1), (1250, 130, .7), (2600, 200, .35)]
O = [(480, 90, 1), (860, 110, .7), (2500, 200, .2)]
U = [(340, 80, 1), (760, 100, .5), (2300, 200, .12)]
E = [(560, 90, 1), (1850, 140, .7), (2600, 200, .4)]
def scala(f, k): return [(c*k, l*k, g) for c, l, g in f]
def metti(durata, *pezzi):                           # (inizio, segnale, volume)
    out = np.zeros(int(SR*durata))
    for a, x, v in pezzi:
        i = int(a*SR); x = x[:max(0, len(out)-i)]; out[i:i+len(x)] += v*x
    return out
def stanza(x, coda=.5, quanto=.18, tono=3500):
    ir = passa(rumore(coda)*np.exp(-T(coda)*7/coda), tono); ir /= np.sqrt((ir**2).sum())
    return np.append(x, np.zeros(int(SR*coda*.6)))+quanto*fftconvolve(x, ir)[:len(x)+int(SR*coda*.6)]
def tonfo(f=60, s=.35, forza=1.):
    return forza*np.sin(2*np.pi*np.cumsum(f*(1+1.6*np.exp(-T(s)*40)))/SR)*np.exp(-T(s)*11)
def sasso(f=500, s=.16):
    x = sum(np.sin(2*np.pi*f*k*T(s)+k)*np.exp(-T(s)*(30+14*k))/k for k in (1, 1.57, 2.31, 3.4))
    return x*.5+banda(rumore(s), f*1.2, f*5)*np.exp(-T(s)*45)
def frana(s, quanti, primo=.0):
    pezzi = [(primo+(s-primo-.3)*rng.random()**.8, sasso(rng.uniform(140, 620), rng.uniform(.1, .28)), rng.uniform(.25, .9)) for _ in range(quanti)]
    return metti(s, *pezzi, (0, passa(rumore(s), 160)*curva(s, (0, .2), (.15, 1), (s*.6, .7), (s, 0)), 3.2), *[(primo+rng.random()*(s-.6), tonfo(rng.uniform(42, 70)), .8) for _ in range(max(2, quanti//7))])
def ruggito(s, f0, k, ruvido=.8):
    v = voce(f0, scala(O, k), .25, ruvido)
    return v+.5*passa(np.tanh(3*voce(f0*.5, scala(U, k*.8), .2, ruvido)), 700)
def fischio(s, a, b, largo=.35):                      # fruscio che taglia l'aria
    f = curva(s, (0, a), (s*.55, b), (s, a)); x = rumore(s); out = np.zeros(len(x)); zi = np.zeros(2)
    for i in range(0, len(x), 256):
        w = 2*np.pi*f[i]/SR; r = 1-largo*w/2
        out[i:i+256], zi = lfilter([1-r], [1, -2*r*np.cos(w), r*r], x[i:i+256], zi=zi)
    return out/abs(out).max()*np.sin(np.pi*T(s)/s)**1.5
def stridio(s, a, b, giri=1):
    f = curva(s, (0, a), (s*.35, b), (s, a*.8)); fa = 2*np.pi*np.cumsum(f)/SR
    return (np.sin(fa)+.4*np.sin(2*fa)+.25*np.sin(3.02*fa))*np.sin(np.pi*T(s)/s)**.7*(1+.5*np.sin(2*np.pi*70*giri*T(s)))
def sibilo(s, forma):
    return passa(banda(rumore(s), 3800, 9500)+.35*banda(rumore(s), 2000, 4200), 2500, 'high')*curva(s, *forma)

S = {}
S['serpente_sibilo'] = sibilo(1., [(0, 0), (.12, 1), (.6, .7), (1, 0)])*(1+.5*np.sin(2*np.pi*27*T(1.)))+.5*banda(rumore(1.), 5500, 7500)*(np.sin(2*np.pi*27*T(1.)) > .3)*curva(1., (0, 0), (.2, 1), (1, 0))
S['serpente_morso'] = metti(.42, (0, sibilo(.3, [(0, .2), (.12, 1), (.16, .1), (.3, 0)]), 1), (.15, sasso(900, .1), .9), (.17, tonfo(130, .15), .5))
S['serpente_morte'] = sibilo(.9, [(0, 1), (.2, .8), (.9, 0)])*curva(.9, (0, 1), (.9, .4))+.5*voce(curva(.9, (0, 420), (.9, 110)), scala(E, 1.5), .5, .5)*curva(.9, (0, 1), (.5, .3), (.9, 0))
hu = lambda f, s=.17: voce(curva(s, (0, f), (s*.5, f*1.35), (s, f*.95)), scala(U, 1.35), .06)*np.sin(np.pi*T(s)/s)**.6
ha = lambda f, s=.2: voce(curva(s, (0, f*1.2), (s*.4, f*1.7), (s, f)), scala(A, 1.4), .1, .25)*np.sin(np.pi*T(s)/s)**.5
S['scimmia_verso'] = stanza(metti(1.25, (0, hu(330), .6), (.22, hu(370), .7), (.43, hu(420), .8), (.63, ha(520), 1), (.84, ha(580), 1), (1.04, ha(500), .8)))
S['scimmia_lancio'] = stanza(metti(.5, (0, ha(470, .24), .9), (.08, fischio(.3, 500, 1900), .9)), .3, .12)
S['scimmia_morte'] = stanza(voce(curva(.95, (0, 700), (.15, 1050), (.95, 260)), scala(A, 1.45), .15, .35, .06)*curva(.95, (0, 0), (.05, 1), (.6, .7), (.95, 0)))
hey = curva(.42, (0, 150), (.12, 215), (.42, 140))
S['soldato_allarme'] = stanza(voce(hey, [(curva(.42, (0, 620), (.42, 330)), 100, 1), (curva(.42, (0, 1700), (.42, 2150)), 150, .7), (2700, 220, .35)], .12, .15)*curva(.42, (0, 0), (.04, 1), (.25, .8), (.42, 0)), .4, .15)
S['soldato_sparo'] = stanza(np.tanh(2.2*metti(.4, (0, banda(rumore(.4), 500, 7000)*np.exp(-T(.4)*38), 1), (0, passa(rumore(.4), 900)*np.exp(-T(.4)*20), 2.2), (0, tonfo(90, .2), 1.2))), .5, .3)
S['soldato_morte'] = stanza(voce(curva(.75, (0, 235), (.12, 290), (.75, 105)), [(curva(.75, (0, 780), (.75, 520)), 110, 1), (curva(.75, (0, 1300), (.75, 950)), 130, .7), (2600, 200, .3)], .15, .3)*curva(.75, (0, 0), (.03, 1), (.4, .75), (.75, 0)), .4, .15)
S['guerriero_grido'] = stanza(voce(curva(1.15, (0, 260), (.15, 390), (.8, 410), (1.15, 250)), scala(A, 1.08), .1, .2)*curva(1.15, (0, 0), (.08, 1), (.9, .8), (1.15, 0))*(.45+.55*(np.sin(2*np.pi*9*T(1.15)) > -.35)), .6, .22)
S['guerriero_attacco'] = stanza(metti(.45, (0, voce(curva(.22, (0, 200), (.06, 310), (.22, 170)), A, .2, .4)*curva(.22, (0, 0), (.02, 1), (.22, 0)), 1), (.03, fischio(.32, 400, 2400), .9)), .3, .12)
S['guerriero_colpito'] = stanza(metti(.35, (0, voce(curva(.24, (0, 240), (.24, 130)), O, .2, .4)*curva(.24, (0, 0), (.02, 1), (.24, 0)), 1), (0, tonfo(110, .2), .7)), .3, .12)
S['guerriero_morte'] = stanza(voce(curva(1., (0, 330), (.15, 400), (1, 120)), [(curva(1., (0, 800), (1, 480)), 110, 1), (curva(1., (0, 1300), (1, 850)), 130, .7), (2600, 200, .3)], .15, .35)*curva(1., (0, 0), (.04, 1), (.5, .7), (1, 0)), .5, .2)
S['golem_sorge'] = stanza(metti(2., (0, frana(1.7, 24, .05), .9), (.45, ruggito(1.4, curva(1.4, (0, 46), (.5, 78), (1.4, 48)), .62)*curva(1.4, (0, 0), (.35, 1), (.9, .9), (1.4, 0)), 1.5)), .9, .3, 2200)
S['golem_passo'] = stanza(metti(.45, (0, tonfo(52, .4), 1.2), (.01, sasso(190, .2), .45), (0, passa(rumore(.3), 300)*np.exp(-T(.3)*18), 1.2)), .4, .15, 1500)
S['golem_colpito'] = stanza(metti(.35, (0, sasso(420, .2), 1), (.03, sasso(760, .14), .6), (.07, sasso(330, .2), .5), (0, tonfo(95, .2), .6)), .3, .15)
S['golem_ruggito'] = stanza(ruggito(.75, curva(.75, (0, 62), (.25, 96), (.75, 55)), .68)*curva(.75, (0, 0), (.1, 1), (.45, .9), (.75, 0)), .7, .28, 2500)
S['golem_crollo'] = stanza(metti(2.3, (0, ruggito(1.1, curva(1.1, (0, 90), (1.1, 34)), .6)*curva(1.1, (0, 0), (.05, 1), (1.1, 0)), 1.3), (.2, frana(1.9, 38), 1.1), (1.05, tonfo(44, .5), 1.6)), .9, .28, 2600)
S['pipistrello_verso'] = stanza(metti(.5, (0, stridio(.07, 3100, 4600), .7), (.1, stridio(.08, 3400, 5200), .9), (.21, stridio(.07, 3000, 4700), .7), (.33, stridio(.11, 3300, 5000), .8)), .7, .3, 7000)
ali = lambda: passa(rumore(.09), 700)*np.sin(np.pi*T(.09)/.09)**2
S['pipistrello_picchia'] = stanza(metti(.8, (0, stridio(.38, 1900, 3300, 1.6), .9), (.12, fischio(.55, 300, 1300), .7), *[(.1+i*.12, ali(), 1.4) for i in range(5)]), .5, .22, 6000)
S['pipistrello_morte'] = stanza(stridio(.5, 3600, 3900, 1.3)*curva(.5, (0, 1), (.5, .1))*.8+voce(curva(.5, (0, 1500), (.5, 420)), scala(E, 1.9), .3, .6)*curva(.5, (0, 0), (.03, 1), (.5, 0)), .6, .25, 6000)
S['masso'] = stanza(metti(.7, (0, tonfo(58, .4), 1.2), (0, passa(rumore(.5), 700)*np.exp(-T(.5)*13), 2), *[(.02+i*.055, sasso(rng.uniform(250, 700), .14), .7-.08*i) for i in range(6)]), .7, .28, 2500)
S['terremoto'] = frana(3., 30, 0)*curva(3., (0, 0), (.25, 1), (2.5, 1), (3, 0))
S['mostro_colpito'] = stanza(ruggito(.4, curva(.4, (0, 120), (.4, 70)), .85)*curva(.4, (0, 0), (.03, 1), (.4, 0)), .4, .2)
S['mostro_morte'] = stanza(ruggito(1.5, curva(1.5, (0, 130), (.3, 150), (1.5, 40)), .8)*curva(1.5, (0, 0), (.06, 1), (.9, .8), (1.5, 0)), .9, .3)
S['jonny_colpito'] = stanza(voce(curva(.26, (0, 200), (.06, 235), (.26, 130)), scala(O, 1.05), .15, .2)*curva(.26, (0, 0), (.02, 1), (.26, 0)), .25, .1)
def salva(voce_):
    nome, x = voce_
    x = passa(x, 30, 'high')
    x = np.tanh(1.3*x/np.percentile(abs(x), 99.7))*.86   # volume pieno e uguale per tutti
    f = int(SR*.02); x[-f:] *= np.linspace(1, 0, f)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '64k', str(assets/f's_{nome}.mp3')], input=(x*32767).astype('<i2').tobytes(), check=True)
    return nome, round(len(x)/SR, 2), float(np.sqrt((x**2).mean()))
if __name__ == '__main__':
    with ThreadPoolExecutor(4) as p:
        for riga in p.map(salva, S.items()):
            print(*riga)
    print(sum(f.stat().st_size for f in assets.glob('s_*.mp3')))
