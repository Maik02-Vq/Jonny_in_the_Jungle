"""Build a case-normalized bundle at the game's actual display sizes."""
import ast, json, shutil
from pathlib import Path
from base64 import b64decode
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
src = root.parent / 'Jonny_In_the_Jungle_Optimized.py'
out = root / 'play'
assets = out / 'assets'

def sizes():
    tree = ast.parse(src.read_text(encoding="utf-8"))
    paths = {n.targets[0].id:n.value for n in ast.walk(tree) if isinstance(n,ast.Assign) and isinstance(n.targets[0],ast.Name) and n.targets[0].id.endswith('_path')}
    result = {'scena11.png':(800,600)}
    for n in ast.walk(tree):
        if not isinstance(n, ast.Call) or ast.unparse(n.func) not in ('load_image','load_images_with_size'): continue
        if n.lineno == 543: continue
        size = (800,600) if 'WINDOW_WIDTH' in ast.unparse(n.args[-1]) else ast.literal_eval(n.args[-1])
        if len(n.args)==3:
            names = ast.literal_eval(n.args[1])
        else:
            name = n.args[0]
            if isinstance(name,ast.Name): name=paths[name.id]
            last=name.args[-1]
            names = ['Lettera_'+c+'.png' for c in 'SUNCD'] if isinstance(last,ast.JoinedStr) else [last.value]
        for name in names:
            key=name.lower()
            if key not in result or result[key][0]<size[0]: result[key]=size
    return result

def web_audio(files, manifest):
    from effects import EFFECTS, render
    for name,file in files.items():
        if name.endswith('.mp3') and name[:-4] not in EFFECTS and name not in ('indie_1.mp3','jonny_shoot.mp3','mostrovoltante_attack_sound.mp3'): # musica e sparo ora sono altri file
            shutil.copyfile(file, assets/name)
            manifest[name]=name
    for key, params in EFFECTS.items():
        name = key+'.mp3'
        sample = render(key, *params)
        # Do not ship an old, unreferenced MP3 in the static site.
        (assets/name).unlink(missing_ok=True)
        (assets/(key+'.wav')).write_bytes(sample)
        manifest[name]=key+'.wav'


def build():
    assets.mkdir(parents=True,exist_ok=True)
    files={p.name.lower():p for folder in ['Background','Personaggi','Testing_Sounds'] for p in (src.parent/folder).iterdir()}
    manifest={}
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',headless=True)
        page=browser.new_page()
        page.set_content('<input type=file>')
        for name,(w,h) in sizes().items():
            file=files[name]
            dest = assets / (file.stem.lower()+('.webp' if w==800 else '.png'))
            if not dest.exists() or dest.stat().st_mtime<file.stat().st_mtime:
                page.set_input_files('input',str(file))
                data=page.evaluate("""async ([w,h])=>{
                    const bitmap=await createImageBitmap(document.querySelector('input').files[0]);
                    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
                    const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
                    ctx.drawImage(bitmap,0,0,w,h);bitmap.close();
                    return canvas.toDataURL(w===800?'image/webp':'image/png',0.94).split(',')[1];
                }""",[w,h])
                dest.write_bytes(b64decode(data))
            manifest[name]=dest.name
        browser.close()
    web_audio(files, manifest)
    for nome in ['jonny_animazioni.png','jonny_fucile.png','animali_animati.png','golem_pezzi.png']:manifest[nome]=nome # creati da animazioni.py
    manifest['mappa_tesoro.png']='mappa_tesoro.png' # creato da mappa.py
    manifest['cespugli.png']='cespugli.webp' # creato da cespugli.py
    for nome in ['passaggio_0','passaggio_3','passaggio_4','passaggio_5','passaggio_pezzi','rocce','ragno','villaggio','baratti']:manifest[nome+'.png']=nome+'.webp' # creati da passaggi.py e baratti.py
    manifest['dirigibile.png']='dirigibile.png' # creato da dirigibile.py
    manifest['golem_nudo.png']='golem_nudo.png' # creato da golem_nudo.py, dopo animazioni.py
    for n in [0,1,2,4,5,6,8,12,13,14,15,16,17]:manifest[f'vento_{n}.png']=f'vento_{n}.webp' # creati da paesaggi.py
    for n in [1,2,3,4,5]: # creati da scenette.py
        manifest[f'scenetta_{n}.png']=f'scenetta_{n}.webp';manifest[f'scenetta_{n}_sfondo.png']=f'scenetta_{n}_sfondo.webp'
    for n in [1,13,14,15,16]:manifest[f'acqua_{n}.png']=f'acqua_{n}.webp' # create da acqua.py
    manifest['disco_pezzi.png']='disco_pezzi.png';manifest['ombra_albatros.png']='ombra_albatros.png' # create da storia.py, che ricolora anche tesoro3, tesoro6, tesoro10 e la piuma di scenetta_15
    manifest['soldati.png']='soldati.png' # creato da soldati.py
    manifest['portone.png']='portone.webp' # creata da portone.py
    manifest['duskar_pezzi.png']='duskar_pezzi.png' # questa e le due sotto: duskar.py
    manifest['pozzo.png']='pozzo.webp'
    for n in [6,7,8,9,10,11,12,13,14,15]:manifest[f'scenetta_{n}.png'],manifest[f'scenetta_{n}_sfondo.png']=f'scenetta_{n}.webp',f'scenetta_{n}_sfondo.webp'
    manifest['guerriero_pezzi.png']='guerriero_pezzi.png' # creata da guerriero.py
    manifest['ritorno_pezzi.png']='ritorno_pezzi.png' # questa e la prossima: ritorno.py
    manifest['jana_city.png']='jana_city_vuota.webp'
    manifest['karu_pezzi.png']='karu_pezzi.png' # da serpente.py
    manifest.update({'isole_pezzi.png':'isole_pezzi.png','isole_fondo.png':'isole_fondo.webp','portale_fondo.png':'portale_fondo.webp'}) # da isole.py
    manifest['volo_pezzi.png']='volo_pezzi.png' # da volo.py, come i tre paesaggi
    for i in (1,2,3):manifest[f'volo_fondo{i}.png']=f'volo_fondo{i}.webp'
    manifest['aliante_pezzi.png'],manifest['aliante_fondo.png']='aliante_pezzi.png','aliante_fondo.webp' # create da aliante.py
    manifest['canoa_pezzi.png'],manifest['canoa_alto.png']='canoa_pezzi.png','canoa_alto.webp' # create da canoa.py
    manifest['titolo.png'],manifest['titolo_pezzi.png']='titolo.webp','titolo_pezzi.webp' # creata da titolo.py
    manifest|={'torre.png':'torre.webp','torre_cielo.png':'torre_cielo.webp','torre_pezzi.png':'torre_pezzi.png'} # create da torre.py
    manifest['ringhiera.png']='ringhiera.png' # creata da paesaggi.py
    manifest.pop('indie_1.mp3',None) # musica e voci non stanno qui: si caricano quando servono (musica_suno.py, voci.py)
    for f in sorted(assets.glob('s_*.mp3')):
        if f.stem not in ('s_motosega','s_metallo','s_vapore'):manifest[f.name]=f.name # questi tre sono della parte 2; gli altri creati da suoni.py ed effetti_suno.py
    (out/'assets.js').write_text('const files = '+json.dumps(manifest,indent=2)+';\n')
    print(len(manifest),sum(p.stat().st_size for p in assets.iterdir()))
if __name__=='__main__':build()
