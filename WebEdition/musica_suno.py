"""Prepara i brani di Suno per il gioco: li porta allo stesso volume e ne fa cicli senza stacchi.

Uso: python3 musica_suno.py <cartella con i WAV>
Per ogni brano CICLI dice dove comincia e dove finisce il ciclo: due punti uguali, a battute intere.
Scrive play/assets/mus_*.mp3 e play/musica_dati.js (secondi di inizio e fine del ciclo).
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

SR, SFUMA, CODA = 44100, .06, .5
CICLI = {  # nome nel gioco: (file di Suno, inizio, fine)
    'giungla': ('jungle-call', 14.18, 87.85),
    'strana': ('jungle-call-1', 5.38, 61.88),
    'boss': ('masked-swashbuckler', 4.10, 94.61),
    'battaglia': ('masked-swashbuckler-1', 21.38, 109.98),
    'capitana': ('d-minor-assault-1', 16.86, 96.86),  # duello della parte 2: 50 battute giuste
    'karu': ('d-minor-assault', 30.74, 88.34),
    'citta': ('first-light', 3.88, 117.28),
    'belvedere': ('first-light-1', 11.35, 120.05),
}
VOLUME = -16  # LUFS
play = Path(__file__).parent/'play'

def leggi(f):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).reshape(-1, 2)

def lufs(f):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(f), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(r.rsplit('I:', 1)[1].split('LUFS')[0])

def allinea(x, a, b):
    """Sposta la fine di pochi millesimi, fin dove le due onde combaciano meglio."""
    m = x.mean(1); w = int(.35*SR); r = int(.012*SR); rif = m[a-w:a+w]
    voti = [float(np.dot(rif, m[b+d-w:b+d+w])/(np.linalg.norm(rif)*np.linalg.norm(m[b+d-w:b+d+w])+1e-9)) for d in range(-r, r+1)]
    i = int(np.argmax(voti)); return b+i-r, voti[i]

dati = {}
for nome, (file, da, a) in CICLI.items():
    f = Path(sys.argv[1])/(file+'.wav'); x = leggi(f); A = int(da*SR); B, voto = allinea(x, A, int(a*SR))
    n = int(SFUMA*SR); u = np.linspace(0, np.pi/2, n)[:, None]
    coda = x[A:A+int(CODA*SR)]  # dopo la fine riparte l'inizio: cosi' il ritardo del decodificatore non si sente
    y = np.concatenate([x[:B-n], x[B-n:B]*np.cos(u)+x[A-n:A]*np.sin(u), coda])*10**((VOLUME-lufs(f))/20)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '128k', str(play/'assets'/f'mus_{nome}.mp3')], input=np.clip(y, -1, 1).astype('<f4').tobytes(), check=True)
    dati[nome] = [round(A/SR, 4), round(B/SR, 4)]
    print(nome, dati[nome], 'somiglianza delle onde %.2f' % voto, (play/'assets'/f'mus_{nome}.mp3').stat().st_size//1024, 'KB')
(play/'musica_dati.js').write_text('// Creato da musica_suno.py: secondi di inizio e fine del ciclo di ogni brano.\nconst CICLI_MUSICA = '+json.dumps(dati)+';\n')
