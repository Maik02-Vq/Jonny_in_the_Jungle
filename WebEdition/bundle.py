"""Package the hostable build and a self-contained offline preview."""
import base64,json,zipfile
from pathlib import Path
from assets import root,out
manifest=json.loads((out/'assets.js').read_text().split(' = ',1)[1].strip().rstrip(';'))
def data(name):
    if name.startswith('data:'):return name
    file=out/'assets'/name
    mime={'.webp':'image/webp','.mp3':'audio/mpeg','.wav':'audio/wav','.png':'image/png'}[file.suffix]
    return 'data:'+mime+';base64,'+base64.b64encode(file.read_bytes()).decode('ascii')
html=(out/'index.html').read_text(encoding='utf8')
css=(out/'screen.css').read_text(encoding='utf8')
html=html.replace('<link rel="stylesheet" href="screen.css">','<style>'+css+'</style>')
html=html.replace('assets/tesoro.png',data('tesoro.png'))
for k in ['titolo','giungla']:
    html=html.replace('url(assets/'+k+'.webp)','var(--'+k+')')
html=html.replace('<script src="assets.js"></script>','<script>const files='+json.dumps({k:data(v) for k,v in manifest.items()})+''';
for(const id of ['titolo','giungla'])document.documentElement.style.setProperty('--'+id,'url("'+files[id+'.png']+'")');
</script>''')
for name in ['game.js','animazioni.js','jonny.js','personaggi.js','combattimento.js','frusta.js','machete.js','ragni.js','passaggi.js','baratti.js','golem.js','vento.js','paesaggi.js','hud.js','storia.js','scenette_dati.js','scenette.js','scenette_finali.js','scenette_cielo.js','torre.js','aliante_dati.js','officina.js','volo_dati.js','volo.js','dirigibile.js','volo_tratti.js','karu_dati.js','serpente.js','karu.js','karu_finale.js','isole_dati.js','alba.js','portale.js','duskar_dati.js','duskar.js','guerriero_dati.js','guerriero.js','crollo.js','trappola.js','vulcano.js','colpi.js','grotta.js','acqua.js','capanna.js','soldati_dati.js','soldati.js','duello.js','suoni.js','musica_dati.js','fondo_dati.js','musica.js','voci_dati.js','voci.js','enigma.js','ritorno_dati.js','ritorno.js','canoa_dati.js','fiume.js','cantiere.js','parte2.js','parte2_ragno.js','parte2_citta.js','parte2_quartieri.js','parte2_api.js','parte2_rivolta_dati.js','parte2_rivolta.js','parte2_attacco.js','parte2_scudi.js','parte2_albatros_dati.js','parte2_armi.js','parte2_prova.js','parte2_duello_dati.js','parte2_duello.js','parte2_finale.js','parte2_lanterne_dati.js','parte2_lanterne.js','ripresa.js','titolo_dati.js','titolo.js','player.js']:
    html=html.replace('<script src="'+name+'"></script>','<script>\n'+(out/name).read_text(encoding='utf8')+'\n</script>')
audio=[f for k in ('mus_','fondo_','voce_') for f in sorted((out/'assets').glob(k+'*.mp3'))] # fuori dal manifest: il gioco li carica quando servono
html=html.replace('<script>\n'+(out/'voci.js').read_text(encoding='utf8'),'<script>Object.assign(audioPacchi,'+json.dumps({f.stem:base64.b64encode(f.read_bytes()).decode() for f in audio})+');</script>\n<script>\n'+(out/'voci.js').read_text(encoding='utf8'))
(root/'Jonny-Web-v4.html').write_text(html,encoding='utf8')
with zipfile.ZipFile(root/'Jonny-Web-v4.zip','w',zipfile.ZIP_DEFLATED) as z:
    for name in ['index.html','screen.css','game.js','assets.js','animazioni.js','jonny.js','personaggi.js','combattimento.js','frusta.js','machete.js','ragni.js','passaggi.js','baratti.js','golem.js','vento.js','paesaggi.js','hud.js','storia.js','scenette_dati.js','scenette.js','scenette_finali.js','scenette_cielo.js','torre.js','aliante_dati.js','officina.js','volo_dati.js','volo.js','dirigibile.js','volo_tratti.js','karu_dati.js','serpente.js','karu.js','karu_finale.js','isole_dati.js','alba.js','portale.js','duskar_dati.js','duskar.js','guerriero_dati.js','guerriero.js','crollo.js','trappola.js','vulcano.js','colpi.js','grotta.js','acqua.js','capanna.js','soldati_dati.js','soldati.js','duello.js','suoni.js','musica_dati.js','fondo_dati.js','musica.js','voci_dati.js','voci.js','enigma.js','ritorno_dati.js','ritorno.js','canoa_dati.js','fiume.js','cantiere.js','parte2.js','parte2_ragno.js','parte2_citta.js','parte2_quartieri.js','parte2_api.js','parte2_rivolta_dati.js','parte2_rivolta.js','parte2_attacco.js','parte2_scudi.js','parte2_albatros_dati.js','parte2_armi.js','parte2_prova.js','parte2_duello_dati.js','parte2_duello.js','parte2_finale.js','parte2_lanterne_dati.js','parte2_lanterne.js','ripresa.js','titolo_dati.js','titolo.js','player.js',*['assets/'+f for f in manifest.values() if not f.startswith('data:')],*['assets/'+f.name for f in audio]]:
        z.write(out/name,name)
