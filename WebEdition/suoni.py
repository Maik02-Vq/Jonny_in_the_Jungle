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
    """Voce per somma di armoniche: niente gradini ne' tagli, quindi niente graffi. formanti: [(curva o numero, larghezza, forza)].

    ruvido (0-1) aggiunge il gorgoglio della gola come lento battimento a mezza e a un terzo della nota."""
    m = len(f0); passo = 64; ctl = np.arange(0, m+passo, passo); x = np.arange(m)
    lento = passa(rng.standard_normal(m+SR), 7)[SR:]; lento /= abs(lento).max()+1e-9
    f = f0*(1+.018*lento+tremolo*np.sin(2*np.pi*8.5*x/SR))
    fase = 2*np.pi*np.cumsum(f)/SR; fc = np.interp(ctl, x, f)
    forma = [(np.interp(ctl, x, np.broadcast_to(np.asarray(c, float), m)), l*1.5, g) for c, l, g in formanti]
    def timbro(h):                                   # quanto passa la bocca alla frequenza h
        return sum(g/np.sqrt(1+((h-c)/l)**2) for c, l, g in forma)+.03
    out = np.zeros(m)
    for k in range(1, int(5200/f.min())+1):
        h = k*fc
        forza = timbro(h)*k**-.9*np.clip((5200-h)/1500, 0, 1)
        if forza.max() > 1e-4:
            out += np.interp(x, ctl, forza)*np.sin(k*fase+rng.uniform(0, 6.28))
    if ruvido:
        gola = .5+.5*np.sin(fase/2+1.5*lento); gola2 = .5+.5*np.sin(fase/3+1)
        out *= 1-.75*ruvido*gola*(.6+.4*gola2)
    out /= out.std()+1e-9
    c0, c1 = formanti[0][0], formanti[1][0]
    aria = banda(rng.standard_normal(m), float(np.min(c0))*.8, min(4500, float(np.max(c1))*1.8)); aria /= aria.std()+1e-9
    out += (soffio+.12*ruvido)*aria*(.7+.3*np.sin(fase))
    return out/(np.percentile(abs(out), 99.8)+1e-9)
A = [(760, 110, 1), (1250, 130, .7), (2600, 200, .35)]
O = [(480, 90, 1), (860, 110, .7), (2500, 200, .2)]
U = [(340, 80, 1), (760, 100, .5), (2300, 200, .12)]
E = [(560, 90, 1), (1850, 140, .7), (2600, 200, .4)]
I = [(300, 70, 1), (2250, 150, .55), (3000, 200, .35)]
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
    return v+.55*passa(voce(f0*.5, scala(U, k*.8), .1, ruvido), 700)
def fischio(s, a, b, largo=.35):                      # fruscio che taglia l'aria
    f = curva(s, (0, a), (s*.55, b), (s, a)); x = rumore(s); out = np.zeros(len(x)); zi = np.zeros(2)
    for i in range(0, len(x), 256):
        w = 2*np.pi*f[i]/SR; r = 1-largo*w/2
        out[i:i+256], zi = lfilter([1-r], [1, -2*r*np.cos(w), r*r], x[i:i+256], zi=zi)
    return out/abs(out).max()*np.sin(np.pi*T(s)/s)**1.5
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
S['soldato_sparo'] = stanza(np.tanh(1.2*metti(.4, (0, banda(rumore(.4), 500, 7000)*np.exp(-T(.4)*38), 1), (0, passa(rumore(.4), 900)*np.exp(-T(.4)*20), 2.2), (0, tonfo(90, .2), 1.2))), .5, .3)
S['soldato_morte'] = stanza(voce(curva(.75, (0, 235), (.12, 290), (.75, 105)), [(curva(.75, (0, 780), (.75, 520)), 110, 1), (curva(.75, (0, 1300), (.75, 950)), 130, .7), (2600, 200, .3)], .15, .3)*curva(.75, (0, 0), (.03, 1), (.4, .75), (.75, 0)), .4, .15)
S['guerriero_grido'] = stanza(voce(curva(1.15, (0, 260), (.15, 390), (.8, 410), (1.15, 250)), scala(A, 1.08), .1, .2)*curva(1.15, (0, 0), (.08, 1), (.9, .8), (1.15, 0))*(.62+.38*np.sin(2*np.pi*7.5*T(1.15))), .6, .22)
S['guerriero_attacco'] = stanza(metti(.45, (0, voce(curva(.22, (0, 200), (.06, 310), (.22, 170)), A, .2, .4)*curva(.22, (0, 0), (.02, 1), (.22, 0)), 1), (.03, fischio(.32, 400, 2400), .9)), .3, .12)
S['guerriero_colpito'] = stanza(metti(.35, (0, voce(curva(.24, (0, 240), (.24, 130)), O, .2, .4)*curva(.24, (0, 0), (.02, 1), (.24, 0)), 1), (0, tonfo(110, .2), .7)), .3, .12)
S['guerriero_morte'] = stanza(voce(curva(1., (0, 330), (.15, 400), (1, 120)), [(curva(1., (0, 800), (1, 480)), 110, 1), (curva(1., (0, 1300), (1, 850)), 130, .7), (2600, 200, .3)], .15, .35)*curva(1., (0, 0), (.04, 1), (.5, .7), (1, 0)), .5, .2)
S['golem_sorge'] = stanza(metti(2., (0, frana(1.7, 24, .05), .9), (.45, ruggito(1.4, curva(1.4, (0, 46), (.5, 78), (1.4, 48)), .62)*curva(1.4, (0, 0), (.35, 1), (.9, .9), (1.4, 0)), 1.5)), .9, .3, 2200)
S['golem_passo'] = stanza(metti(.45, (0, tonfo(52, .4), 1.2), (.01, sasso(190, .2), .45), (0, passa(rumore(.3), 300)*np.exp(-T(.3)*18), 1.2)), .4, .15, 1500)
S['golem_colpito'] = stanza(metti(.35, (0, sasso(420, .2), 1), (.03, sasso(760, .14), .6), (.07, sasso(330, .2), .5), (0, tonfo(95, .2), .6)), .3, .15)
S['golem_ruggito'] = stanza(ruggito(.75, curva(.75, (0, 62), (.25, 96), (.75, 55)), .68)*curva(.75, (0, 0), (.1, 1), (.45, .9), (.75, 0)), .7, .28, 2500)
S['golem_crollo'] = stanza(metti(2.3, (0, ruggito(1.1, curva(1.1, (0, 90), (1.1, 34)), .6)*curva(1.1, (0, 0), (.05, 1), (1.1, 0)), 1.3), (.2, frana(1.9, 38), 1.1), (1.05, tonfo(44, .5), 1.6)), .9, .28, 2600)
def mostro(s, *nota, k=.85, ruvido=.9):               # gola grossa: la nota, la stessa un'ottava sotto e una appena scordata
    f = curva(s, *nota)
    return .8*voce(f, scala(A, k), .25, ruvido, .02)+.7*voce(f*.5, scala(O, k), .15, ruvido)+.45*voce(f*.53, scala(A, k*.8), .2, ruvido, .03)
ali = lambda: passa(rumore(.16), 420)*np.sin(np.pi*T(.16)/.16)**2
S['pipistrello_verso'] = stanza(metti(1.15, (0, mostro(.95, (0, 150), (.25, 215), (.6, 190), (.95, 105))*curva(.95, (0, 0), (.12, .8), (.35, 1), (.6, .8), (.95, 0)), 1), (.05, sibilo(.8, [(0, 0), (.3, .5), (.8, 0)]), .12)), .8, .3, 2600)
S['pipistrello_picchia'] = stanza(metti(1.2, (0, mostro(.9, (0, 210), (.3, 400), (.55, 370), (.9, 170), k=.95)*curva(.9, (0, 0), (.06, .8), (.3, 1), (.6, .8), (.9, 0)), 1), *[(.08+i*.19, ali(), 2.6) for i in range(5)]), .7, .26, 2800)
S['pipistrello_morte'] = stanza(mostro(1.05, (0, 380), (.1, 430), (.5, 230), (1.05, 70), k=.9)*curva(1.05, (0, 0), (.03, 1), (.4, .8), (1.05, 0)), .8, .3, 2600)
S['masso'] = stanza(metti(.7, (0, tonfo(58, .4), 1.2), (0, passa(rumore(.5), 700)*np.exp(-T(.5)*13), 2), *[(.02+i*.055, sasso(rng.uniform(250, 700), .14), .7-.08*i) for i in range(6)]), .7, .28, 2500)
S['terremoto'] = frana(3., 30, 0)*curva(3., (0, 0), (.25, 1), (2.5, 1), (3, 0))
S['mostro_colpito'] = stanza(ruggito(.4, curva(.4, (0, 120), (.4, 70)), .85)*curva(.4, (0, 0), (.03, 1), (.4, 0)), .4, .2)
S['mostro_morte'] = stanza(ruggito(1.5, curva(1.5, (0, 130), (.3, 150), (1.5, 40)), .8)*curva(1.5, (0, 0), (.06, 1), (.9, .8), (1.5, 0)), .9, .3)
S['jonny_colpito'] = stanza(voce(curva(.26, (0, 200), (.06, 235), (.26, 130)), scala(O, 1.05), .15, .2)*curva(.26, (0, 0), (.02, 1), (.26, 0)), .25, .1)
# ---- Portone e enigma SUN
def nota(f, s, coda=5., corpo=(1, 2.76, 5.4)):        # campana di pietra
    return sum(np.sin(2*np.pi*f*k*T(s)+i)*np.exp(-T(s)*coda*(1+i*1.4))/(1+i*1.7) for i, k in enumerate(corpo))
def coro(s, note, forma):                             # tante voci un po' scordate che entrano piano
    return sum(np.sin(2*np.pi*f*d*T(s)+rng.uniform(0, 6))*g for f in note for d, g in ((.996, .5), (1, .8), (1.0045, .5), (2.001, .28), (3.002, .1)))*curva(s, *forma)/len(note)
colpetti = metti(1.3, *[(a+rng.uniform(0, .03), sasso(rng.uniform(700, 1500), .07), rng.uniform(.25, .6)) for a in np.arange(0, 1.15, .085)])
S['incisione'] = stanza(colpetti+passa(banda(rumore(1.3), 250, 1500), 1800)*curva(1.3, (0, 0), (.1, 1), (1.1, .8), (1.3, 0))*(.6+.4*np.sin(2*np.pi*11.7*T(1.3))**2)*.9, .5, .2, 2500)
S['sole'] = stanza(coro(3.2, (146.8, 220, 293.7, 370, 440), [(0, 0), (1.1, 1), (2.2, .8), (3.2, 0)])+metti(3.2, (.7, nota(587.3, 2.2, 2.2), .35), (1., nota(880, 2.1, 2.4), .25)), .8, .25)
for i, f in enumerate((293.7, 370, 440), 1):
    S[f'runa_{i}'] = stanza(metti(1.2, (0, nota(f, 1.15, 3.6), .8), (0, nota(f*2, 1.1, 4.5), .4), (0, sasso(420, .12), .5), (0, tonfo(100, .15), .4)), .8, .28)
S['enigma_errore'] = stanza(metti(1.3, (0, nota(98, 1.25, 2.6, (1, 1.48, 2.09, 2.9)), 1), (0, nota(103.8, 1.25, 2.6, (1, 1.51, 2.2)), .8), (0, tonfo(55, .4), .9), (.1, frana(1., 8), .35)), .7, .25, 2200)
S['freccia_cade'] = fischio(.55, 1900, 700)*curva(.55, (0, .5), (.45, 1), (.55, 0))
S['freccia_pianta'] = stanza(metti(.45, (0, tonfo(140, .14), .9), (0, sasso(820, .07), .7), (.01, np.sin(2*np.pi*165*T(.4)+3*np.sin(2*np.pi*23*T(.4)))*np.exp(-T(.4)*13), .45)), .3, .12)
S['lettere_crollo'] = stanza(metti(2., *[(.08+i*.13, metti(.9, (0, tonfo(62+i*5, .3), 1), (0, passa(rumore(.5), 1100)*np.exp(-T(.5)*12), 1.4), *[(rng.uniform(.02, .6), sasso(rng.uniform(260, 900), .14), rng.uniform(.25, .7)) for _ in range(12)]), .8) for i in range(5)]), .8, .25, 3000)
S['raggio'] = stanza(metti(3., (0, tonfo(48, .7), 1.3), (0, passa(rumore(1.2), 900)*np.exp(-T(1.2)*5), 1), (0, coro(3., (146.8, 220, 293.7, 370, 587.3), [(0, 0), (.25, 1), (1.6, .8), (3, 0)]), 1.1), *[(.15+i*.09, nota(f, 1.6, 2.6), .22) for i, f in enumerate((587.3, 740, 880, 1174.7))]), .9, .28)
S['ascesa'] = stanza(coro(3., (293.7, 440, 587.3), [(0, 0), (.8, .6), (2.4, 1), (3, 0)])*.7+metti(3., (0, fischio(2.9, 350, 1500), .35), *[(i*.19, nota(f, 1.4, 3), .4) for i, f in enumerate((293.7, 370, 440, 587.3, 740, 880, 1174.7, 1480, 1760))]), .9, .3)
# ---- La trappola di Duskar (scene 9 e 10)
def fuoco(s, forma, basso=90, alto=1400):             # soffio di fiamma con scoppiettii
    x = banda(rumore(s), basso, alto)*(.75+.25*passa(rumore(s), 9)/.01*.004)
    schiocchi = metti(s, *[(rng.random()*max(.05, s-.05), banda(rumore(.03), 900, 5200)*np.exp(-T(.03)*160), rng.uniform(.1, .5)) for _ in range(int(s*26))])
    return (x/abs(x).max()+.5*schiocchi/(abs(schiocchi).max()+1e-9))*curva(s, *forma)
def demone(s, f, k=.74, vocale=A, ruvido=.75):        # gola enorme: la nota, una sotto e una quinta appena storta
    return voce(f, scala(vocale, k), .12, ruvido)+.8*voce(f*.5, scala(O, k*.95), .1, ruvido)+.3*voce(f*1.49, scala(vocale, k), .1, ruvido, .02)
def parlato(sillabe, f0):                             # (durata, vocale, nota): frase senza parole, da mostro
    pezzi, a = [], .0
    for d, v, n in sillabe:
        pezzi.append((a, demone(d, curva(d, (0, f0*n*1.08), (d*.3, f0*n*1.14), (d, f0*n*.9)), vocale=v)*curva(d, (0, 0), (min(.05, d*.2), 1), (d*.7, .8), (d, 0)), 1)); a += d*.94
    return metti(a+.1, *pezzi)
S['padre_sforzo'] = stanza(voce(curva(.7, (0, 118), (.25, 150), (.7, 104)), scala(U, 1.15), .3, .4)*curva(.7, (0, 0), (.12, 1), (.45, .7), (.7, 0)), .3, .15)
S['coltello'] = metti(.5, (0, sum(np.sin(2*np.pi*f*T(.45))*np.exp(-T(.45)*(9+i*3))/(1+i) for i, f in enumerate((2350, 3710, 5230))), .5), (0, banda(rumore(.12), 3000, 8000)*np.exp(-T(.12)*30), .6))
S['corda'] = stanza(metti(.4, *[(i*.045, banda(rumore(.035), 1200, 4200)*np.exp(-T(.035)*70), .5) for i in range(3)], (.15, sasso(240, .1), .8), (.15, np.sin(2*np.pi*190*T(.2)*(1+.4*np.exp(-T(.2)*30)))*np.exp(-T(.2)*22), .8)), .2, .1)
S['duskar_discesa'] = stanza(metti(2.7, (0, fuoco(2.6, [(0, 0), (.25, .7), (1.6, .8), (2.5, 1), (2.6, 0)], 70, 900), 1), (0, coro(2.6, (55, 58.3, 82.4, 110), [(0, 0), (1.6, .8), (2.5, 1), (2.6, 0)]), 1.1), (0, fischio(2.6, 240, 900), .4)), .6, .25, 2400)
S['duskar_impatto'] = stanza(metti(1.7, (0, tonfo(38, .9), 1.9), (0, passa(rumore(1.1), 520)*np.exp(-T(1.1)*5), 2.6), (.03, frana(1.5, 26), .8), (.05, fuoco(1.5, [(0, 1), (.5, .5), (1.5, 0)]), .9)), 1., .3, 2400)
risata = lambda f0, colpi: metti(sum(d for d, _ in colpi)+.2, *[(sum(q for q, _ in colpi[:i]), demone(d*.92, curva(d*.92, (0, f0*n*1.25), (d*.3, f0*n), (d*.92, f0*n*.82)))*curva(d*.92, (0, 0), (.03, 1), (d*.5, .6), (d*.92, 0)), 1-.04*i) for i, (d, n) in enumerate(colpi)])
S['duskar_risata'] = stanza(risata(76, [(.34, 1.12), (.27, 1.2), (.25, 1.12), (.25, 1.05), (.28, .98), (.46, .86)]), 1.1, .32, 2600)
S['duskar_voce_1'] = stanza(parlato([(.24, A, 1), (.2, E, 1.05), (.3, U, 1.12), (.5, A, .86), (.18, A, 1), (.32, O, 1.1), (.24, A, .95), (.2, E, 1), (.22, A, .9), (.55, A, .74)], 72), .8, .28, 2600)
S['duskar_voce_2'] = stanza(parlato([(.2, U, 1), (.3, E, 1.15), (.2, A, 1), (.5, E, .85), (.34, A, 1), (.22, U, 1), (.2, A, 1.1), (.75, A, .72)], 74), .8, .28, 2600)
S['duskar_carica'] = stanza(metti(1.25, (0, demone(1.1, curva(1.1, (0, 62), (.35, 112), (.8, 100), (1.1, 58)))*curva(1.1, (0, 0), (.15, .8), (.5, 1), (1.1, 0)), 1), (0, fuoco(1.2, [(0, 0), (.6, .8), (1.2, 0)]), .5)), .8, .28, 2800)
S['corsa_fuoco'] = metti(1.5, (0, fuoco(1.45, [(0, 0), (.12, 1), (1., .8), (1.45, 0)], 80, 1800), 1), (0, fischio(1.4, 260, 1150), .7), *[(.05+i*.17, tonfo(54, .2), .7) for i in range(8)])
S['duskar_pugno'] = stanza(metti(.95, (0, demone(.4, curva(.4, (0, 82), (.4, 104)))*curva(.4, (0, 0), (.1, .7), (.4, 0)), .7), (.28, fischio(.25, 400, 1700), .8), (.46, tonfo(48, .4), 1.5), (.46, fuoco(.45, [(0, 1), (.45, 0)]), .9)), .5, .2, 2600)
S['duskar_emerge'] = stanza(metti(1., (0, fuoco(.95, [(0, 0), (.3, 1), (.95, 0)], 70, 1100), 1), (0, frana(.95, 9), .5)), .5, .2)
S['presa'] = stanza(metti(.7, (0, fischio(.24, 500, 1800), .7), (.14, tonfo(85, .25), 1.2), (.15, sasso(210, .16), .6), (.17, voce(curva(.4, (0, 250), (.08, 330), (.4, 210)), scala(A, 1.05), .15, .15)*curva(.4, (0, 0), (.02, 1), (.4, 0)), 0)), .5, .2)  # lo sforzo finto e' muto dal 27/12/2026 (peso 0: toglierlo cambierebbe il caso degli altri)
S['voragine'] = stanza(metti(2.4, (0, frana(2.2, 40), 1), (0, tonfo(36, .9), 1.5), (.3, fuoco(2., [(0, 0), (.5, 1), (1.6, .8), (2., 0)], 60, 800), 1)), .8, .26, 2300)
# Il grido finto e' muto dal 27/12/2026: sopra la caduta si suona jonny_caduta, registrato.
grido = voce(curva(2.1, (0, 330), (.2, 420), (1.2, 330), (2.1, 170)), scala(A, 1.05), .12, .1, .012)*curva(2.1, (0, 0), (.06, 1), (1.1, .55), (2.1, 0))
S['caduta'] = stanza(metti(3.4, (0, banda(rumore(3.4), 180, 900)*curva(3.4, (0, 0), (.5, .6), (3.2, 1.4), (3.4, 0)), 2.2), (0, fischio(3.3, 300, 1300), .5), (.1, grido, 0), (1.4, fuoco(1.9, [(0, 0), (1.7, 1), (1.9, 0)]), .7)), .6, .25, 2800)
S['duskar_morte'] = stanza(metti(3.5, (0, demone(2.3, curva(2.3, (0, 90), (.3, 124), (1.2, 96), (2.3, 38)))*curva(2.3, (0, 0), (.08, 1), (1.3, .85), (2.3, 0)), 1.1), *[(.15+i*.15, tonfo(rng.uniform(50, 85), .22), .5) for i in range(14)], (2.3, tonfo(34, 1.), 2.2), (2.3, passa(rumore(1.1), 700)*np.exp(-T(1.1)*4), 2.2), (2.35, fuoco(1.1, [(0, 1), (1.1, 0)]), .8)), 1.1, .3, 2600)
# ---- Dopo Duskar: eruzione, vittoria, il padre, la citta' di Jana e i piranha (scene 10-13)
def uomo(sillabe, f0, k=1.08, soffio=.08):           # come parlato, ma con una gola umana e senza gorgoglio
    pezzi, a = [], .0
    for d, v, n in sillabe:
        pezzi.append((a, voce(curva(d, (0, f0*n*1.05), (d*.35, f0*n*1.1), (d, f0*n*.9)), scala(v, k), soffio)*curva(d, (0, 0), (min(.04, d*.25), 1), (d*.65, .8), (d, 0)), 1)); a += d*.93
    return metti(a+.1, *pezzi)
S['eruzione'] = stanza(metti(3.4, (0, tonfo(36, 1.1), 1.9), (0, passa(rumore(1.6), 480)*np.exp(-T(1.6)*3), 2.6), (.05, frana(2.8, 34), .8), (.1, fuoco(3., [(0, 0), (.15, 1), (1.4, .7), (3., 0)], 60, 1100), 1), (.9, tonfo(44, .6), 1.1), (1.7, tonfo(40, .6), .8)), 1., .3, 2300)
S['lava'] = metti(1.1, (0, passa(rumore(.5), 700)*np.exp(-T(.5)*10), 1.4), (.03, sibilo(1., [(0, 0), (.06, 1), (.3, .5), (1., 0)]), .9), (.05, fuoco(.9, [(0, 1), (.9, 0)]), .7))
def tromba(f, s): return sum(np.sin(2*np.pi*f*k*T(s)+.12*np.sin(2*np.pi*5.5*T(s))*k)*g for k, g in ((1, 1), (2, .7), (3, .5), (4, .28), (5, .15)))*curva(s, (0, 0), (.03, 1), (s*.7, .75), (s, 0))
S['vittoria'] = stanza(metti(3.2, *[(a, sum(tromba(f*q, d) for q in ((1, 1.26, 1.5) if lungo else (1, .5))), v) for a, f, d, v, lungo in ((0, 392, .2, .5, 0), (.2, 392, .16, .5, 0), (.37, 392, .16, .5, 0), (.55, 523.3, .5, .55, 0), (1., 466.2, .3, .5, 0), (1.3, 523.3, 1.7, .6, 1))], *[(a, tonfo(70, .35), 1.6) for a in (0, .37, .55, 1., 1.3, 1.5, 1.7)]), .8, .25, 4200)
S['reliquia_appare'] = stanza(metti(3., (0, fischio(1.3, 300, 1900), .4), (0, coro(2.9, (220, 330, 440, 554.4), [(0, 0), (1.2, .9), (1.7, 1), (2.9, 0)]), .9), *[(.12*i, nota(f, 1.2, 3.4), .25+.02*i) for i, f in enumerate((440, 554.4, 659.3, 880, 1108.7, 1318.5, 1760, 2217.5, 2637))], (1.25, tonfo(60, .5), 1.1), (1.25, nota(880, 1.7, 1.9), .7)), .9, .28)
S['teletrasporto'] = stanza(metti(4.2, (0, fischio(3.8, 180, 1700), .6), (0, passa(rumore(4.), 500)*curva(4., (0, 0), (2.6, 1), (3.4, 1.2), (4., 0)), 1.6), (0, coro(4.1, (146.8, 220, 293.7, 440, 587.3), [(0, 0), (1., .5), (3.2, 1), (4.1, 0)]), 1.1), *[(.14*i, nota(f, 1.1, 3.2), .28) for i, f in enumerate((293.7, 370, 440, 587.3, 740, 880, 1174.7, 1480, 1760, 2349.3)*2)]), 1., .3)
S['arrivo_luce'] = stanza(metti(1.8, (0, tonfo(58, .6), 1.4), (0, passa(rumore(.7), 1400)*np.exp(-T(.7)*7), 1), *[(i*.05, nota(f, 1.5, 2.6), .4) for i, f in enumerate((1174.7, 880, 740, 587.3))]), .8, .28)
S['padre_ride'] = stanza(uomo([(.2, A, 1.15), (.18, A, 1.25), (.17, A, 1.18), (.17, A, 1.1), (.2, A, 1.02), (.3, A, .92)], 138, 1.1, .16), .4, .14)
for i, frase in enumerate(([(.2, A, 1), (.32, A, 1.1), (.5, U, .95), (.2, E, 1.05), (.45, E, .9)], [(.16, A, 1), (.16, A, 1.05), (.3, U, 1.1), (.2, A, .95), (.3, O, 1), (.4, A, .85)], [(.2, U, 1), (.3, E, 1.12), (.2, A, 1), (.34, E, 1.1), (.42, A, .86)], [(.18, A, 1.05), (.36, U, 1.15), (.2, E, 1), (.2, A, 1), (.5, A, .84)]), 1):
    S[f'padre_voce_{i}'] = stanza(uomo(frase, 122), .4, .14)
S['jana_gioia'] = stanza(uomo([(.16, A, 1), (.2, E, 1.25), (.3, E, 1.4), (.22, A, 1.15)], 330, 1.22, .1), .4, .15)
for i, frase in enumerate(([(.18, O, 1.1), (.22, E, 1.2), (.16, U, 1), (.4, A, 1.05)], [(.2, A, 1), (.24, E, 1.1), (.18, O, 1), (.34, E, .92)], [(.16, U, 1), (.26, E, 1.12), (.36, A, .95)], [(.2, E, 1), (.2, A, 1.12), (.26, E, 1.2), (.42, A, .95)]), 1):
    S[f'jana_voce_{i}'] = stanza(uomo(frase, 265, 1.2, .09), .4, .14)
S['abbraccio'] = stanza(coro(2.8, (261.6, 329.6, 392, 493.9), [(0, 0), (.5, 1), (1.6, .8), (2.8, 0)])*.8+metti(2.8, *[(i*.16, nota(f, 1.5, 2.6, (1, 2, 3)), .35) for i, f in enumerate((523.3, 659.3, 784, 987.8, 1046.5))]), .8, .25)
S['scimmietta'] = stanza(metti(.8, (0, ha(640, .13), .7), (.15, ha(760, .13), .9), (.3, ha(820, .14), 1), (.48, hu(700, .22), .8)), .3, .14)
S['guerriero_festa'] = stanza(uomo([(.22, O, 1), (.5, A, 1.35), (.3, A, 1.1)], 165, 1.05, .12), .5, .2)
S['pirana_salto'] = metti(.8, (0, passa(rumore(.5), 1700)*np.exp(-T(.5)*9), 1.2), (.02, banda(rumore(.6), 900, 4200)*curva(.6, (0, 0), (.06, 1), (.6, 0))**2, .8), (0, tonfo(120, .15), .5), *[(.2+i*.07, np.sin(2*np.pi*curva(.06, (0, 500+90*i), (.06, 900+120*i)).cumsum()/SR)*np.sin(np.pi*T(.06)/.06), .16) for i in range(6)])
S['pirana_morso'] = metti(.3, (0, sasso(980, .06), .8), (.05, sasso(700, .08), 1), (.04, tonfo(150, .12), .7))
S['acqua_tuffo'] = metti(.7, (0, passa(rumore(.6), 900)*np.exp(-T(.6)*9), 1.6), (.04, banda(rumore(.5), 700, 3000)*np.exp(-T(.5)*8), .6))
S['quadro'] = stanza(metti(1., (0, banda(rumore(.4), 250, 1500)*curva(.4, (0, 0), (.08, 1), (.3, .7), (.4, 0))*(.6+.4*np.sin(2*np.pi*31*T(.4))), 1), (.42, sasso(520, .1), 1), (.44, tonfo(120, .2), 1), (.62, sasso(860, .07), .7)), .4, .14)
S['carrucola'] = stanza(metti(1.7, *[(i*.075, sasso(rng.uniform(640, 760), .05), .55) for i in range(19)], (0, banda(rumore(1.5), 180, 700)*curva(1.5, (0, 0), (.2, .7), (1.3, .6), (1.5, 0)), .8), *[(.9+i*.22, nota(f, .9, 4), .4) for i, f in enumerate((1174.7, 1480, 1760))]), .5, .18)
S['crepa'] = stanza(metti(.7, *[(t, banda(rumore(.05), 900, 4600)*np.exp(-T(.05)*60), .9-i*.1) for i, t in enumerate((0, .035, .09, .17, .2, .31))], (0, sasso(170, .2), 1.1), (.02, tonfo(64, .3), 1), (.34, sasso(420, .06), .35), (.45, sasso(560, .05), .25)), .5, .2)
# Canoa: raccolta, montaggio e discesa del fiume.
S['pezzo'] = stanza(metti(.9, *[(i*.07, nota(f, .7, 5, (1, 2, 3)), .5) for i, f in enumerate((659.3, 880, 1318.5))], (0, sasso(620, .07), .5)), .3, .14)
S['pagaiata'] = metti(.55, (0, passa(rumore(.35), 1100)*curva(.35, (0, 0), (.05, 1), (.35, 0)), 1.2), (.05, banda(rumore(.45), 700, 2600)*curva(.45, (0, 0), (.12, 1), (.45, 0))**2, .5), *[(.25+i*.06, np.sin(2*np.pi*curva(.05, (0, 620+80*i), (.05, 1000+90*i)).cumsum()/SR)*np.sin(np.pi*T(.05)/.05), .1) for i in range(4)])
S['fendente'] = metti(.35, (0, fischio(.3, 380, 1500), 1))
S['pagaiata_colpo'] = stanza(metti(.4, (0, sasso(360, .12), 1.2), (.005, sasso(690, .07), .7), (0, tonfo(110, .2), 1), (.02, passa(rumore(.2), 1800)*np.exp(-T(.2)*22), .8)), .3, .15)
S['legno_prendi'] = metti(.2, (0, sasso(540, .06), .8), (.05, sasso(720, .05), .5))
S['legno_gira'] = metti(.18, (0, sasso(820, .05), .8), (.06, sasso(980, .04), .4))
S['legno_incastro'] = stanza(metti(.75, (0, sasso(300, .16), 1.2), (0, tonfo(120, .2), 1), *[(.2+i*.15, metti(.12, (0, sasso(1050, .05), 1), (0, sasso(420, .08), .7)), .8) for i in range(3)]), .3, .14)
S['legno_no'] = metti(.34, (0, sasso(210, .12), 1), (.13, sasso(170, .14), 1), (0, tonfo(90, .15), .6))
S['legno_spezza'] = stanza(metti(.6, *[(t, banda(rumore(.06), 500, 3200)*np.exp(-T(.06)*45), v) for t, v in ((0, 1.1), (.04, .7), (.09, .9), (.17, .4), (.26, .3))], (0, sasso(260, .16), 1), (.02, tonfo(105, .2), .8)), .3, .15)
S['ramo'] = stanza(metti(.9, *[(t, banda(rumore(.04), 700, 3800)*np.exp(-T(.04)*70), .8) for t in (0, .09, .15, .3, .34, .52)], (.1, banda(rumore(.7), 1500, 5000)*curva(.7, (0, 0), (.2, .5), (.7, 0)), .5)), .4, .18)
S['resina'] = metti(.35, (0, passa(rumore(.3), 700)*curva(.3, (0, 0), (.06, 1), (.3, 0)), 1.2), (.03, np.sin(2*np.pi*curva(.16, (0, 210), (.16, 420)).cumsum()/SR)*np.sin(np.pi*T(.16)/.16), .4), (.16, np.sin(2*np.pi*curva(.12, (0, 300), (.12, 520)).cumsum()/SR)*np.sin(np.pi*T(.12)/.12), .3))
S['urto_scafo'] = stanza(metti(.7, (0, tonfo(74, .35), 1.3), (0, sasso(180, .2), .8), (.06, passa(rumore(.5), 900)*np.exp(-T(.5)*8), .8)), .4, .18)
S['croc_ringhio'] = stanza(ruggito(.8, curva(.8, (0, 52), (.5, 66), (.8, 48)), .8)*curva(.8, (0, 0), (.2, .8), (.6, 1), (.8, 0)), .5, .2, 2200)
S['croc_ruggito'] = stanza(metti(1.2, (0, mostro(1.05, (0, 88), (.2, 128), (.6, 112), (1.05, 60), k=.8)*curva(1.05, (0, 0), (.06, 1), (.6, .8), (1.05, 0)), 1), (0, passa(rumore(.7), 900)*np.exp(-T(.7)*6), .8)), .6, .22)
S['croc_morso'] = stanza(metti(.45, (0, sasso(520, .09), 1.2), (.01, sasso(300, .14), 1), (.02, tonfo(92, .25), 1.1), (.09, sasso(700, .06), .4)), .35, .16)
# ---- Il filo della storia: il disco del sole, Akamu, l'ombra finale (in fondo: le voci di prima restano identiche)
S['duskar_voce_3'] = stanza(parlato([(.2, U, 1.05), (.24, O, 1.12), (.2, E, 1), (.18, A, 1), (.3, A, 1.15), (.4, E, .9), (.24, A, 1), (.22, U, 1.08), (.24, O, 1), (.6, A, .76)], 73), .8, .28, 2600)
for i, frase in ((5, [(.2, A, 1), (.24, E, 1.08), (.34, O, 1.12), (.2, A, 1), (.2, E, 1.05), (.5, A, .86)]), (6, [(.2, U, 1), (.3, E, 1.15), (.2, A, 1.05), (.22, O, 1), (.46, A, .88)])):
    S[f'padre_voce_{i}'] = stanza(uomo(frase, 122), .4, .14)
S['ombra'] = stanza(metti(4.2, (0, banda(rumore(4.), 90, 620)*curva(4., (0, 0), (1.5, 1), (2.6, .9), (4., 0))**1.5, 2.2), *[(.5+i*1.05, passa(rumore(.8), 260)*np.sin(np.pi*T(.8)/.8)**2, 3.) for i in range(3)], (1.2, voce(curva(1.9, (0, 118), (.5, 176), (1.3, 150), (1.9, 88)), scala(O, .72), .3, .25)*curva(1.9, (0, 0), (.4, 1), (1.2, .7), (1.9, 0)), .8)), 1.2, .34, 2200)
# ---- I soldati dal cappotto rosso: quello di fronte, quello sul soppalco, il fucile che si ricarica
S['soldato_voce_1'] = stanza(uomo([(.12, U, 1), (.3, A, 1.15), (.14, I, 1.05), (.2, O, .98), (.12, E, 1), (.26, O, 1.12), (.14, E, 1.04), (.34, E, .92), (.2, U, .8), (.16, I, 1.05), (.28, E, 1.12), (.16, A, 1), (.62, A, 1.32)], 136, .98, .12), .4, .14)
S['soldato_voce_2'] = stanza(uomo([(.14, I, 1.1), (.1, U, 1), (.34, I, 1.4), (.16, E, 1.25), (.46, I, 1.05)], 188, 1.12, .14), .4, .16)
S['soldato_ricarica'] = stanza(metti(.8, (0, sasso(1500, .05), .8), (.05, sasso(900, .06), .7), (.3, banda(rumore(.2), 1800, 5200)*curva(.2, (0, 0), (.05, 1), (.2, 0)), .5), (.52, sasso(1250, .05), 1), (.56, sasso(640, .08), .8)), .2, .1)
# ---- Mancavano: il gioco li chiamava, ma il file non c'era e restavano muti (condor, serpente e Karu; anelli presi; lo slancio finale)
S['mostro_ruggito'] = stanza(metti(2.1, (0, mostro(1.8, (0, 74), (.3, 132), (.9, 118), (1.8, 48), k=.72)*curva(1.8, (0, 0), (.14, .8), (.45, 1), (1.1, .85), (1.8, 0)), 1.1), (.05, ruggito(1.7, curva(1.7, (0, 48), (.5, 72), (1.7, 40)), .6)*curva(1.7, (0, 0), (.2, 1), (1.7, 0)), .7), (0, passa(rumore(1.4), 1100)*curva(1.4, (0, 0), (.25, 1), (1.4, 0))**2, .5)), 1., .32, 2800)
S['gemma'] = stanza(metti(.8, *[(.06*i, nota(f, .6, 7.), .6-.1*i) for i, f in enumerate((987.8, 1318.5, 1975.5))]), .4, .18, 6000)
S['jonny_salto'] = stanza(metti(.5, (0, voce(curva(.34, (0, 215), (.09, 300), (.34, 225)), scala(A, 1.05), .16, .18)*curva(.34, (0, 0), (.03, 1), (.2, .8), (.34, 0)), 1), (.02, fischio(.3, 600, 1700), .35)), .3, .12)
# ---- Il ragno di ferro (parte 2): la sega, il colpo sulla corazza, il vapore
def lama(s, f): return np.tanh(3*np.sin(2*np.pi*np.cumsum(f)/SR+1.6*np.sin(2*np.pi*np.cumsum(f*.5)/SR)))
_f = curva(.75, (0, 120), (.12, 330), (.5, 360), (.75, 150))
S['motosega'] = stanza((passa(lama(.75, _f), 2600)*.7+banda(rumore(.75), 2200, 6500)*(.6+.4*np.sin(2*np.pi*np.cumsum(_f*.25)/SR)))*curva(.75, (0, 0), (.06, 1), (.5, .8), (.75, 0)), .3, .12)
S['metallo'] = stanza(metti(.7, (0, sum(np.sin(2*np.pi*f*T(.6)+f)*np.exp(-T(.6)*d)*g for f, d, g in ((411, 9, 1), (873, 11, .8), (1391, 14, .6), (2217, 18, .4), (3310, 24, .25))), 1), (0, sasso(900, .06), .8), (0, tonfo(80, .2), .7)), .5, .2, 5000)
S['vapore'] = stanza(banda(rumore(1.5), 1500, 7000)*curva(1.5, (0, 0), (.04, 1), (.35, .7), (1.5, 0))+passa(rumore(1.5), 300)*curva(1.5, (0, 0), (.1, .8), (.6, 0), (1.5, 0)), .4, .15)
S['ape'] = S['pipistrello_verso']  # le api giganti della parte 2 tengono il verso che avevano i pipistrelli
for i in (1, 2):                                      # rombo lontano del dirigibile: entra e sfuma piano, i due si danno il cambio
    S[f'rombo_{i}'] = (passa(np.cumsum(passa(rumore(6.4), 20, 'high')), 210)/40+.35*banda(rumore(6.4), 70, 190))*(1+.35*np.sin(2*np.pi*5*T(6.4)))*curva(6.4, (0, 0), (1.9, 1), (4.4, 1), (6.4, 0))
# Questi oggi sono registrazioni (effetti_suno.py): restano qui perche' toglierli cambierebbe il caso di tutti gli altri.
REGISTRATI = {'scimmia_verso', 'scimmia_lancio', 'scimmia_morte', 'soldato_sparo', 'golem_sorge', 'golem_ruggito',
              'guerriero_grido', 'serpente_sibilo', 'pipistrello_verso', 'pipistrello_picchia', 'legno_spezza', 'masso',
              'soldato_allarme', 'soldato_morte', 'soldato_voce_1', 'soldato_voce_2',
              'guerriero_attacco', 'guerriero_colpito', 'guerriero_morte', 'jonny_salto', 'jonny_colpito'}
# Versi finti tolti il 27/12/2026: chi parla ha una voce vera (voci.py)
REGISTRATI |= {n for n in S if n.startswith(('padre_', 'jana_', 'duskar_voce'))} | {'guerriero_festa'}
def salva(voce_):
    nome, x = voce_
    x = passa(x, 35, 'high')
    x = x*min(.23/np.sqrt((x[abs(x) > abs(x).max()*.05]**2).mean()), .8/abs(x).max())   # stesso volume per tutti, senza mai schiacciare i picchi
    a, f = int(SR*.006), int(SR*.03); x[:a] *= np.linspace(0, 1, a); x[-f:] *= np.linspace(1, 0, f)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '112k', str(assets/f's_{nome}.mp3')], input=(x*32767).astype('<i2').tobytes(), check=True)
    return nome, round(len(x)/SR, 2), float(np.sqrt((x**2).mean()))
if __name__ == '__main__':
    with ThreadPoolExecutor(4) as p:
        for riga in p.map(salva, [v for v in S.items() if v[0] not in REGISTRATI]):
            print(*riga)
    print(sum(f.stat().st_size for f in assets.glob('s_*.mp3')))
