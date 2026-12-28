# 🌴 Jonny in the Jungle

A pixel art jungle adventure about a stolen map, a golden feather and a sun that used to be a bird.

### ▶️ [Play it free in your browser](https://play.echomaikstudio.com)

Nothing to install. On a phone, turn it sideways. Also on [itch.io](https://echo-maik-games.itch.io/jonny-in-the-jungle).

## The story, as a comic

<img src="docs/comic/jonny-comic-1.jpg" width="100%" alt="Comic page 1 of 5. The sun was once a bird. Jonny steals the map to its golden feather, parachutes into the jungle, finds a wooden house, and a soldier snatches the map.">

<img src="docs/comic/jonny-comic-2.jpg" width="100%" alt="Comic page 2 of 5. Jonny chases the soldier, duels a warrior who takes him for a thief, beats the stone Golem and meets Princess Jana, whose father Akamu is trapped in the temple.">

<img src="docs/comic/jonny-comic-3.jpg" width="100%" alt="Comic page 3 of 5. Jonny solves the riddle of the golden door, defeats Duskar and frees Akamu. The sun disc is whole again and points to Karu, in the sky.">

<details>
<summary><b>Read the ending</b> (pages 4 and 5, spoilers!)</summary>

<img src="docs/comic/jonny-comic-4.jpg" width="100%" alt="Comic page 4 of 5. Jonny takes the canoe past a crocodile, climbs to a rope bridge and beats the winged warrior who guards it.">

<img src="docs/comic/jonny-comic-5.jpg" width="100%" alt="Comic page 5 of 5. Jonny repairs the glider, flies through a storm, fights Karu on the feathered serpent and is given the golden feather. The sun becomes a bird once more.">

</details>

The panels come straight from the game. Art, code and sound were made with the help of AI tools.
A game by Echo Maik Studio.

---

# 🐍 La prima versione, in Python

Questo repository contiene la prima versione del gioco, scritta in Python con Pygame. Quella da giocare oggi è la versione per browser, al link qui sopra.

**Jonny in the Jungle** è un'avventura 2D in stile platform sviluppata in Python con Pygame. Segui Jonny, un giovane esploratore armato di frusta e coraggio, in un viaggio attraverso giungle misteriose, templi sacri, fiumi pericolosi e cieli fluttuanti, alla ricerca di antichi tesori e piume sacre.

---

## 🎮 Trama

Jonny trova una mappa che lo guida verso un misterioso tesoro nascosto nella giungla. Il suo viaggio lo porterà ad affrontare:

- Un **duello con un guerriero indigeno**
- L'incontro con **Jana**, principessa del villaggio
- La **liberazione del padre** di Jana dalle rovine
- L'esplorazione di **fiumi in piena a bordo di una canoa**
- Lo scontro con mostri alati e creature mitiche nei **cieli fluttuanti**
- L'epica battaglia finale contro il guardiano sacro: **Karu**

---

## 🧩 Gameplay e Scene

Il gioco è suddiviso in diverse **scene interattive** (background 0 → 23), con puzzle, combattimenti e raccolta oggetti.

- 🪵 **Scena 0–2**: Introduzione nella giungla e primo sentiero
- 🏠 **Scena 3–4**: Esplorazione della casa misteriosa
- ⚔️ **Scena 5–6**: Duello e incontro con Jana
- 🏛️ **Scena 7–11**: Il tempio e lo scontro con il golem
- 🌊 **Scena 13–17**: Fiume pericoloso, piragna e coccodrilli a bordo canoa
- 🌤️ **Scena 18–22**: Volando tra le isole celesti e combattendo condor e mostri alati
- 🏹 **Scena 23**: Scontro finale con Karu
- ✨ **Scene intermedie**: Raccolta delle **10 piume sacre** e scene narrative animate

---

## 💎 Obiettivi

- Raccogli tutti i **10 tesori** sparsi nel mondo.
- Sopravvivi ai boss: serpenti giganti, golem di pietra, condor maledetti e il guardiano Karu.
- Risolvi enigmi con le lettere (SUN) per progredire.
- Usa la frusta, i proiettili e il deltaplano per superare ogni ostacolo.

---

## 🧠 Features Tecniche

- 🌆 Più di **23 background**/livelli esplorabili
- 🎨 Grafica in **pixel art** personalizzata
- 🔊 Effetti sonori e **musica ambientale** indie
- 💬 Scene di dialogo e narrazione animate
- 📦 Struttura ottimizzata e **modulare**

---

## 🔧 Requisiti

- Python 3.x
- `pygame` (installabile via `pip install pygame`)

---

## ▶️ Avvio del gioco

```bash
python Jonny_In_the_Jungle_Optimized.py
