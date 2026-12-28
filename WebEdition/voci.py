"""Prepara le voci dei personaggi per il gioco: toglie il silenzio attorno e le comprime.

Uso: python3 voci.py <cartella delle voci: battute/, narratore/ e villaggio/, ognuna con il suo .json>
Scrive play/assets/voce_*.mp3 e play/voci_dati.js: per ogni testo (solo lettere e cifre, minuscole) il file e i millesimi.
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np

SR = 24000
src, play = Path(sys.argv[1]), Path(__file__).parent/'play'
GRUPPI = [  # si caricano un gruppo alla volta, quello delle scene in corso
    ('e', 'narratore_16'),
    ('f', 'anziana_09'),
    ('a', 'bimba|macina|vasaio|anziano|saggio|guerriero_0|soldato_0[1-3]|jana_0[12]|narratore_0[1-5]'),
    ('b', 'akamu|duskar|jana|narratore_0'),
    ('c', 'guerriero_alato|karu_0[1-3]|narratore'),
    ('d', 'soldato_0[4-9]|soldato_1[0-4]|karu_0'),
    ('g', 'capitano_0[4-9]|capitano_1'),
    ('f', 'soldato_15|mercante_0[67]|bambina_0[78]|erborista_0[68]|fabbra_0[34]|karu_1[2345]|capitano'),
    ('e', ''),
]
DOPPIE = {'mercante_06': 'mercante:help'}  # stesso testo, due voci: qui il gioco dice chi parla

dati = {}
for v in [v | {'file': c+'/'+v['file']} for c in ('battute', 'narratore', 'villaggio') for v in json.loads((src/c/(c+'.json')).read_text(encoding='utf8'))]:
    nome = Path(v['file']).stem
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(src/v['file']), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    n = SR//100; forza = np.sqrt((x[:len(x)//n*n].reshape(-1, n)**2).mean(1))
    voce = np.nonzero(forza > max(.006, forza.max()*.02))[0]
    a, b = max(0, voce[0]*n-int(.03*SR)), min(len(x), (voce[-1]+1)*n+int(.12*SR))
    y = x[a:b].copy(); r = int(.015*SR); y[:r] *= np.linspace(0, 1, r); y[-r:] *= np.linspace(1, 0, r)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '72k', str(play/'assets'/f'voce_{nome}.mp3')], input=y.astype('<f4').tobytes(), check=True)
    chiave = DOPPIE.get(nome) or re.sub('[^a-z0-9]', '', v['testo'].lower())
    assert chiave not in dati, v
    dati[chiave] = [nome, round(len(y)/SR*1000), next(g for g, r in GRUPPI if re.match(r, nome))]
(play/'voci_dati.js').write_text('// Creato da voci.py: testo della battuta, file della voce, durata in millesimi, gruppo.\nconst VOCI = '+json.dumps(dati, indent=0)+';\n')
print(len(dati), 'voci,', sum(f.stat().st_size for f in (play/'assets').glob('voce_*.mp3'))//1024, 'KB,', sum(d for _, d, _ in dati.values())//1000, 's')
