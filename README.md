# 🌴 Jonny in the Jungle

A pixel art jungle adventure about a stolen map, a golden feather and a sun that used to be a bird.

### ▶️ [Play it free in your browser](https://play.echomaikstudio.com)

Nothing to install. On a phone, turn it sideways. Also on [itch.io](https://echo-maik-games.itch.io/jonny-in-the-jungle).

<table>
<tr>
<td><img src="docs/screenshots/village.jpg" alt="Jonny in the village, where the villagers trade gems for useful things"></td>
<td><img src="docs/screenshots/golem.jpg" alt="Jonny fights the stone Golem"></td>
</tr>
<tr>
<td><img src="docs/screenshots/crocodile.jpg" alt="Jonny fights a crocodile from the canoe"></td>
<td><img src="docs/screenshots/feathered-serpent.jpg" alt="Jonny flies the glider against Karu and the feathered serpent"></td>
</tr>
</table>

## Controls

| Key | Action |
| --- | --- |
| Arrow keys | Move (double tap to run) |
| Space | Jump |
| A | Shoot |
| S | Whip |
| Enter | Continue the dialogue |
| P | Pause |

On a phone or tablet the buttons appear on the screen.

## The story, as a comic

<img src="docs/comic/jonny-comic-1.jpg" width="100%" alt="Comic page 1 of 5. The sun was once a bird. Jonny steals the map to its golden feather, parachutes into the jungle, finds a wooden house, and a soldier snatches the map.">

<img src="docs/comic/jonny-comic-2.jpg" width="100%" alt="Comic page 2 of 5. Jonny chases the soldier, duels a warrior who takes him for a thief, beats the stone Golem and meets Princess Jana, whose father Akamu is trapped in the temple.">

<img src="docs/comic/jonny-comic-3.jpg" width="100%" alt="Comic page 3 of 5. Jonny solves the riddle of the golden door, defeats Duskar and frees Akamu. The sun disc is whole again and points to Karu, in the sky.">

<details>
<summary><b>Read the ending</b> (pages 4 and 5, spoilers!)</summary>

<img src="docs/comic/jonny-comic-4.jpg" width="100%" alt="Comic page 4 of 5. Jonny takes the canoe past a crocodile, climbs to a rope bridge and beats the winged warrior who guards it.">

<img src="docs/comic/jonny-comic-5.jpg" width="100%" alt="Comic page 5 of 5. Jonny repairs the glider, flies through a storm, fights Karu on the feathered serpent and is given the golden feather. The sun becomes a bird once more.">

</details>

The panels come straight from the game.

## What is in this repository

| Folder | What it is |
| --- | --- |
| [`web/`](web) | The current game, version 1.4.1, the same one you play online. Plain JavaScript on a canvas, no framework and nothing to build. |
| [`Jonny_In_the_Jungle_Optimized.py`](Jonny_In_the_Jungle_Optimized.py) | The first version of the game, in Python with Pygame. It uses `Background/`, `Personaggi/` (characters) and `Testing_Sounds/`. |
| [`docs/`](docs) | The comic, the screenshots and the [original notes on the Python version](docs/prima-versione-python.md) (in Italian). |

### Run the web version on your computer

```bash
cd web
python -m http.server 8000
```

Then open http://localhost:8000.

### Run the first Python version

```bash
pip install -r requirements.txt
python Jonny_In_the_Jungle_Optimized.py
```

Comments and names in the code are mostly in Italian.

## Credits and rights

A game by [Echo Maik Studio](https://echomaikstudio.com). Art, code, music, voices and text were made with the help of AI tools. The full audio credits are in the game, under the ⓘ button.

**© 2025-2026 Echo Maik Studio. All rights reserved.** This is not open source: you are welcome to play it and read the code, but you need our written permission to reuse the code, the art or the audio. See [LICENSE](LICENSE). The sounds listed as CC0 in the credits stay free to use.
