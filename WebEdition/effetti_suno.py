"""Mette nel gioco gli effetti sonori registrati (Suno, voci di Google e raccolte CC0 di OpenGameArt) e i due sottofondi di giungla.

Uso: python3 effetti_suno.py <cartella con gli MP3 gia' tagliati>
Scrive play/assets/s_*.mp3, play/assets/fondo_*.mp3 e play/fondo_dati.js (secondi di inizio e fine del ciclo).
I volumi stanno in play/suoni.js (VARIANTI) e in play/musica.js (FONDI).
"""
import json, shutil, subprocess, sys
from pathlib import Path
import numpy as np

SR, PRIMA, DOPO = 44100, .3, .5
EFFETTI = ['revolver_1', 'revolver_2', 'revolver_3', 'fucile_1', 'fucile_2', 'scimmia_verso_1', 'scimmia_verso_2', 'scimmia_verso_3',
           'scimmia_lancio', 'scimmia_morte', 'golem_ruggito', 'golem_sorge',
           'guerriero_grido_1', 'guerriero_grido_2', *[f'{n}_{i}' for n in ('serpente', 'pipistrello', 'legno', 'masso', 'volante') for i in (1, 2, 3)],
           'soldato_hey', 'soldato_there', 'soldato_gethim', 'soldato_stop', 'soldato_colpito_1', 'soldato_colpito_2',
           'soldato_morte_1', 'soldato_morte_2', 'soldato_morte_3', 'soldato_ride',
           'guerriero_attacco_1', 'guerriero_attacco_2', 'guerriero_attacco_3', 'guerriero_colpito_1', 'guerriero_colpito_2', 'guerriero_colpito_3',
           'guerriero_morte', 'jonny_salto_1', 'jonny_salto_2', 'jonny_caduta',
           # il duello con la Capitana (parte 2): suoni/sorgenti/duello.py
           'occhio', 'raggio_occhio', 'cannone_lontano', 'torretta', 'uncino', 'vetro', 'tuffo', *[f'{n}_{i}' for n in ('parata', 'catena', 'capitana_affondo', 'capitana_colpita') for i in (1, 2, 3)],
           *[f'{n}_{i}' for n in ('spada_legno', 'cannone', 'esplosione', 'colpo_giacca', 'capitana_sconfitta') for i in (1, 2)]]
FONDI = {'giungla': 'giungla_1', 'strana': 'giungla_2', 'mare': 'mare_1', 'vento': 'vento_1'}
play = Path(__file__).parent/'play'

if __name__ == '__main__':
    da = Path(sys.argv[1])
    for n in EFFETTI: shutil.copyfile(da/f'{n}.mp3', play/'assets'/f's_{n}.mp3')
    dati = {}
    for nome, file in FONDI.items():
        p = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(da/f'{file}.mp3'), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
        x = np.frombuffer(p.stdout, np.float32).reshape(-1, 2)
        # Il ciclo e' gia' chiuso: se ne ripete un pezzo prima e uno dopo, cosi' il silenzio che l'MP3 aggiunge ai bordi resta fuori.
        y = np.concatenate([x[-int(PRIMA*SR):], x, x[:int(DOPO*SR)]])
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '112k', str(play/'assets'/f'fondo_{nome}.mp3')], input=y.astype('<f4').tobytes(), check=True)
        dati[nome] = [PRIMA, round(PRIMA+len(x)/SR, 5)]
        print(nome, dati[nome], (play/'assets'/f'fondo_{nome}.mp3').stat().st_size//1024, 'KB')
    (play/'fondo_dati.js').write_text('// Creato da effetti_suno.py: secondi di inizio e fine del ciclo dei sottofondi.\nconst CICLI_FONDO = '+json.dumps(dati)+';\n')
