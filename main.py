from ursina import *
from ursina import Audio

app = Ursina()

# === CONFIGURAZIONE ===
def configure_window():
    window.fullscreen = True
    window.title = 'Co-Op_GAME - Personaggio Volante'
    window.borderless = False
    window.fps_counter.enabled = True
    window.exit_button.visible = False

# === SOUND ===
shoot_sound = Audio('Assets/Sounds/mitra_sound.mp3', loop=True, autoplay=False)
last_shoot_sound_time = 0

configure_window()

def input(key):
    if key == 'escape':  # Gestione del tasto ESC
        application.quit()
    else:
        game_manager.input(key)

# === SPRITE PATH ===
sprite_path = 'Assets/Sprites/'

def load_all_frames(sprite_path, base_name, start, end, idle_name):
    frames = [f'{sprite_path}{base_name}_{i:02}.png' for i in range(start, end + 1)]
    idle_frame = f'{sprite_path}{idle_name}'
    return frames, idle_frame

flying_frames, idle_frame = load_all_frames(sprite_path, 'flying', 1, 6, 'flying_idle.png')

# === TEXTURE MANAGER ===
class TextureManager:
    def __init__(self, sprite_path, background_path):
        self.sprite_path = sprite_path
        self.background_path = background_path

    def load_textures(self, category, names):
        path = self.sprite_path if category == 'sprite' else self.background_path
        return [load_texture(f"{path}{name}") for name in names]

# Initialize TextureManager
texture_manager = TextureManager(sprite_path='Assets/Sprites/', background_path='Assets/Background/')

# Load textures
flying_textures = texture_manager.load_textures('sprite', [f'flying_{i:02}.png' for i in range(1, 7)])
idle_texture, gun_texture, bullet_texture = texture_manager.load_textures('sprite', ['flying_idle.png', 'gun.png', 'bullet.png'])
background_textures = texture_manager.load_textures('background', ['background0.png', 'background1.png', 'background2.png'])

# === SCALING FUNCTION ===
def scale_sprite(base_scale, factor=1.0):
    """Scale the sprite dynamically with an optional factor."""
    return base_scale * factor

# === BACKGROUND ===
class BackgroundManager:
    def __init__(self, textures, scale, position, z_index):
        if not textures:
            raise ValueError("No valid background textures were provided.")
        
        self.textures = textures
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
    textures=background_textures,
    scale=(window.aspect_ratio * 10, 10),
    position=(0, 0),
    z_index=1
)

# === GAME MANAGER ===
class GameManager:
    def __init__(self, lives=3, icon_texture='life_icon.png', icon_scale=(0.1, 0.1), icon_offset=(-0.8, 0.4), icon_spacing=0.12):
        self.player_lives = lives
        self.icon_texture = load_texture(sprite_path + icon_texture)
        self.icon_scale = icon_scale
        self.icon_offset = icon_offset
        self.icon_spacing = icon_spacing
        self.life_icons = self._create_icons(self.player_lives, self.icon_texture, self.icon_scale, self.icon_offset, self.icon_spacing)

        self.current_weapon = "mitra"
        self.weapon_icon = self._create_icon(load_texture(sprite_path + 'mitra.png'), (0.1, 0.1), (0.8, 0.45))

        self.intro_active = True
        self.intro_image = self._create_icon(load_texture('Assets/Background/avvio.png'), (window.aspect_ratio, 1), (0, 0), z_index=-10)

    def input(self, key):
        if self.intro_active:
            self._handle_intro(key)
        else:
            self._handle_weapon_switch(key)

    def _handle_intro(self, key):
        if key in ('return', 'enter'):
            destroy(self.intro_image)
            self.intro_active = False
            print("Intro terminated, game started!")

    def _handle_weapon_switch(self, key):
        weapons = {'q': 'mitra.png', 'w': 'laser.png', 'e': 'cannone.png'}
        if key in weapons:
            self.current_weapon = key
            self.weapon_icon.texture = load_texture(sprite_path + weapons[key])
            print(f"Weapon switched to: {self.current_weapon}")

    def _create_icons(self, count, texture, scale, offset, spacing):
        return [
            self._create_icon(texture, scale, (offset[0] + i * spacing, offset[1]))
            for i in range(count)
        ]

    def _create_icon(self, texture, scale, position, z_index=-1):
        return Entity(
            parent=camera.ui,
            model='quad',
            texture=texture,
            scale=scale,
            position=position,
            z=z_index
        )

    def lose_life(self):
        if self.player_lives > 0:
            self.player_lives -= 1
            destroy(self.life_icons.pop())
            if self.player_lives == 0:
                self._game_over()

    def _game_over(self):
        print("Game Over!")
        application.quit()

# Initialize GameManager
game_manager = GameManager()

# === ENTITY ===
player = Entity(
    model='quad',
    texture=idle_texture,
    position=(0, -2),
    scale=2,
    collider='box',
    z=-1
)

# Funzione per gestire il danno al player
def take_damage():
    if getattr(player, 'invulnerable', False):
        return  

    player.invulnerable = True  
    original_texture = player.texture  
    player.texture = load_texture(sprite_path + 'colpito.png')  

    # Ripristina la texture originale e rimuovi l'invulnerabilità con un'unica funzione
    def reset_player_state():
        player.texture = original_texture
        player.invulnerable = False

    invoke(reset_player_state, delay=1) 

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
    
    if held_keys['s']:
        player.texture = load_texture(sprite_path + 'scudo.png') 
        player.scale = 1.8 
        player.collider = None 
    else:
        player.collider = 'box' 

# === BULLET CLASS ===
class Bullet(Entity):
    def __init__(self, position, direction, speed=10, scale=0.2, **kwargs):
        super().__init__(
            model='quad',
            texture=bullet_texture,
            position=position,
            scale=(scale, scale),
            collider='box',
            **kwargs
        )
        self.direction = direction.normalized()
        self.speed = speed

    def update(self):
        self.position += self.direction * self.speed * time.dt
        if not (-20 < self.x < 20 and -20 < self.y < 20):
            destroy(self)

# === SHOOTING FUNCTION ===
def shoot():
    if time.time() - shoot_timer > 0.1:
        Bullet(
            position=player.position + Vec3(0.7, -0.34, 0),
            direction=Vec3(1, 0, 0),
            scale=scale_sprite(0.2, 1.5)
        )
        shoot_sound.play()

# === ANIMATION VARS ===
frame_index = 0
frame_timer = 0
shoot_timer = 0

def update():
    global frame_index, frame_timer, shoot_timer
    speed = 4 * time.dt

    # Movement handling
    player.y += (held_keys['up arrow'] - held_keys['down arrow']) * speed
    player.x += (held_keys['right arrow'] - held_keys['left arrow']) * speed

    # Shooting handling
    if held_keys['a']:
        if time.time() - shoot_timer > 0.15:
            shoot()
            shoot_timer = time.time()
        if not shoot_sound.playing:
            shoot_sound.play()
        player.texture = gun_texture
        player.scale = 1.6
    else:
        shoot_sound.stop()

    # Smooth animation handling
    animate_player(flying_textures, idle_texture, any(held_keys[key] for key in ['up arrow', 'down arrow', 'left arrow', 'right arrow']), frame_speed=0.07)

app.run()
