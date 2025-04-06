from ursina import *

app = Ursina()

# === CONFIGURAZIONE ===
def configure_window():
    window.fullscreen = True
    window.title = 'Co-Op_GAME - Personaggio Volante'
    window.borderless = False
    window.fps_counter.enabled = True
    window.exit_button.visible = False

configure_window()

def input(key):
    if key == 'escape':
        application.quit()

# === SPRITE PATH ===
sprite_path = 'Assets/Sprites/'

def load_all_frames(sprite_path, base_name, start, end, idle_name):
    frames = [f'{sprite_path}{base_name}_{i:02}.png' for i in range(start, end + 1)]
    idle_frame = f'{sprite_path}{idle_name}'
    return frames, idle_frame

flying_frames, idle_frame = load_all_frames(sprite_path, 'flying', 1, 6, 'flying_idle.png')

# === TEXTURES ===
class TextureManager:
    def __init__(self, sprite_path):
        self.sprite_path = sprite_path

    def load_textures(self, filenames):
        textures = []
        for filename in filenames:
            texture = self.load_texture(filename)
            if texture:
                textures.append(texture)
        return textures

    def load_texture(self, filename):
        texture = load_texture(self.sprite_path + filename)
        if texture is None:
            print(f"Warning: Texture '{self.sprite_path + filename}' could not be loaded.")
        return texture

    def validate_textures(self, filenames):
        for filename in filenames:
            if not load_texture(self.sprite_path + filename):
                print(f"Error: Texture '{self.sprite_path + filename}' is missing or invalid.")

texture_manager = TextureManager(sprite_path)

# Validate and load textures for flying animation and idle state
flying_textures = texture_manager.load_textures([f'flying_{i:02}.png' for i in range(1, 7)])
idle_texture = texture_manager.load_texture('flying_idle.png')
gun_texture = texture_manager.load_texture('gun.png')
bullet_texture = texture_manager.load_texture('bullet.png')

# Validate and load background textures
background_textures = ['background0.png', 'background1.png', 'background2.png']  # Add new backgrounds here
texture_manager.validate_textures([f'background/{bg}' for bg in background_textures])

# === SCALING FUNCTION ===
def scale_sprite(base_scale, factor=1.0):
    """Scale the sprite dynamically with an optional factor."""
    return base_scale * factor

# === BACKGROUND ===
class BackgroundManager:
    def __init__(self, texture_list, scale, position, z_index):
        self.textures = [load_texture(f'background/{texture}') for texture in texture_list]
        self.textures = [tex for tex in self.textures if tex]  # Filter out None values
        if not self.textures:
            raise ValueError("No valid background textures were loaded.")
        self.background = Entity(
            model='quad',
            texture=self.textures[0],
            scale=scale,
            position=position,
            z=z_index
        )
        self.current_index = 0

    def set_background(self, index):
        if 0 <= index < len(self.textures):
            self.background.texture = self.textures[index]
            self.current_index = index
        else:
            print(f"Warning: Background index {index} is out of range.")

    def next_background(self):
        self.current_index = (self.current_index + 1) % len(self.textures)
        self.background.texture = self.textures[self.current_index]

background_manager = BackgroundManager(
    texture_list=background_textures,
    scale=(window.aspect_ratio * 10, 10),
    position=(0, 0),
    z_index=1
)

# === ENTITY ===
player = Entity(
    model='quad',
    texture=idle_texture,
    position=(0, -2),
    scale=2,
    collider='box',
    z=-1  # Ensure the player is rendered above the background
)

# === ANIMAZIONE ===
def animate_player(frames, idle_frame, moving, frame_speed=0.1):
    global frame_index, frame_timer
    player.scale = 1.5 if moving else 2
    frame_timer += time.dt

    if moving and frame_timer >= frame_speed:
        frame_index = (frame_index + 1) % len(frames)
        player.texture = frames[frame_index]
        frame_timer = 0
    elif not moving:
        player.texture = idle_frame

    if held_keys['a']:
        player.texture = gun_texture
        player.scale = 1.6


# === BULLET CLASS ===
class Bullet(Entity):
    def __init__(self, position, direction, speed=10, **kwargs):
        super().__init__(
            model='quad',
            texture=bullet_texture,
            position=position,
            scale=(0.2, 0.2),
            collider='box',
            **kwargs
        )
        self.direction = direction
        self.speed = speed

    def update(self):
        self.position += self.direction * self.speed * time.dt
        if abs(self.x) > 20 or abs(self.y) > 20:  # Remove bullet if out of bounds
            destroy(self)

# === SHOOTING FUNCTION ===
def shoot():
    bullet = Bullet(
        position=player.position + Vec3(0.7, -0.34, 0),  # Adjust spawn position slightly lower
        direction=Vec3(1, 0, 0)  # Bullets move to the right
    )
    bullet.set_scale(scale_sprite(0.2, 1.5))  # Scale the bullet

# === ANIMATION VARS ===
frame_index = 0
frame_timer = 0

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
    
    if held_keys['a']:
        player.texture = gun_texture
        player.scale = 1.6
        if time.time() % 0.1 < time.dt:  # Fire bullets at a rapid rate
            shoot()

    animate_player(flying_textures, idle_texture, moving)

app.run()
