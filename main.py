from ursina import *

app = Ursina()

# === CONFIG ===
window.title = 'Co-Op_GAME - Personaggio Volante'
window.borderless = False
window.fps_counter.enabled = True
window.exit_button.visible = False

# === SPRITE PATH ===
sprite_path = 'Assets/Sprites/'
flying_frames = [sprite_path + f'flying_0{i}.png' for i in range(1, 5)]
idle_frame = sprite_path + 'flying_idle.png'

# === TEXTURES ===
flying_textures = [load_texture(tex) for tex in flying_frames]
idle_texture = load_texture(idle_frame)

# === ENTITY ===
player = Entity(
    model='quad',
    texture=idle_texture,
    position=(-5, 0),
    scale=1.5
)

# === ANIMATION VARS ===
frame_index = 0
frame_timer = 0
frame_speed = 0.1

def update():
    global frame_index, frame_timer
    speed = 4 * time.dt
    moving = False

    if held_keys['w']:
        player.y += speed
        moving = True
    if held_keys['s']:
        player.y -= speed
        moving = True
    if held_keys['a']:
        player.x -= speed
        moving = True
    if held_keys['d']:
        player.x += speed
        moving = True

    # === ANIMATION ===
    if moving:
        frame_timer += time.dt
        if frame_timer >= frame_speed:
            frame_index = (frame_index + 1) % len(flying_textures)
            player.texture = flying_textures[frame_index]
            frame_timer = 0
    else:
        player.texture = idle_texture

app.run()
