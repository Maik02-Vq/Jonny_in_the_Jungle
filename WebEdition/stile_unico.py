"""Le scene della prima parte ridisegnate con Figma, nello stile della seconda. Poi: SCENE_SOLO=0 python3 paesaggi.py
Ogni disegno e' 1280x960: k lo riduce, dx taglia a sinistra, dy in alto, cosi' il suolo resta all'altezza di prima.
La luce segue la storia, una giornata sola: alba (0) ... tramonto (parte 2)."""
from pathlib import Path
from PIL import Image
F=Path('/mnt/project-files/stile-unico/figma');A=Path(__file__).parent/'play'/'assets'
SCENE={'giungla':('s00-alba.png',.685,60,0)}
for nome,(f,k,dx,dy) in SCENE.items():
    a=Image.open(F/f).convert('RGB');a=a.resize((round(a.width*k),round(a.height*k)),Image.LANCZOS).crop((dx,dy,dx+800,dy+600))
    a.save(A/f'{nome}.webp',quality=92,method=6);print(nome,a.size)
