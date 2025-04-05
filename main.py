from ursina import *

app = Ursina()

# === CONFIGURAZIONE ===
window.fullscreen = True
window.title = 'Co-Op_GAME - Personaggio Volante'
window.borderless = False
window.fps_counter.enabled = True
window.exit_button.visible = False

# === SPRITE PATH ===
sprite_path = 'Assets/Sprites/'

def load_all_frames(sprite_path, base_name, start, end, idle_name):
    frames = [sprite_path + f'{base_name}_{i:02}.png' for i in range(start, end + 1)]
    idle_frame = sprite_path + idle_name
    return frames, idle_frame

flying_frames, idle_frame = load_all_frames(sprite_path, 'flying', 1, 6, 'flying_idle.png')

# === TEXTURES ===
class TextureManager:
    def __init__(self, sprite_path):
        self.sprite_path = sprite_path

    def load_textures(self, filenames):
        return [load_texture(self.sprite_path + filename) for filename in filenames]

texture_manager = TextureManager(sprite_path)
flying_textures = texture_manager.load_textures([f'flying_0{i}.png' for i in range(1, 5)])
idle_texture = texture_manager.load_textures(['flying_idle.png'])[0]

# === BACKGROUND TEXTURE ===
background_texture = load_texture('background/background0.png')
background = Entity(
    model='quad',
    texture=background_texture,
    scale=(window.aspect_ratio * 10, 10),
    position=(0, 0),
    z=1
)

# === ENTITY ===
player = Entity(
    model='quad',
    texture=idle_texture,
    position=(-5, 0),
    scale=1.5
)

# === ANIMATION VARS / FRAME ===
frame_index = 0
frame_timer = 0
frame_speed = 0.1

def update():
    global frame_index, frame_timer
    speed = 4 * time.dt
    moving = False

    if held_keys['up arrow']:
        player.y += speed
        moving = True
    if held_keys['down arrow']:
        player.y -= speed
        moving = True
    if held_keys['left arrow']:
        player.x -= speed
        moving = True
    if held_keys['right arrow']:
        player.x += speed
        moving = True

    # === ANIMAZIONE ===
    def animate_player(frames, idle_frames, moving):
        global frame_index, frame_timer
        if moving:
            frame_timer += time.dt
            if frame_timer >= frame_speed:
                frame_index = (frame_index + 1) % len(frames)
                player.texture = frames[frame_index]
                frame_timer = 0
        else:
            frame_timer += time.dt
            if frame_timer >= frame_speed:
                frame_index = (frame_index + 1) % len(idle_frames)
                player.texture = idle_frames[frame_index]
                frame_timer = 0

    animate_player(flying_textures, [idle_texture], moving)

app.run()
