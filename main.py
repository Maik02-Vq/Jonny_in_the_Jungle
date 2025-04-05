from ursina import *

app = Ursina()

player = Entity(model='quad', color=color.orange, scale=(1, 1), position=(0, -3))

def update():
    if held_keys['a']:
        player.x -= 4 * time.dt
    if held_keys['d']:
        player.x += 4 * time.dt

app.run()
print("Test GitHub funzionante!")