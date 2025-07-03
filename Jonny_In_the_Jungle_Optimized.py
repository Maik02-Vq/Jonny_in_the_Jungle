import os
import pygame
import sys
import random
import math

def quit_game():
    pygame.quit()
    sys.exit()

def show_final_credits_on_image(screen, credits_image):
    credits_lines = [
        "",
        "Game, Code & Art:",
        "Echo_Maik Games & Generative Design",
        ""
    ]
    font = pygame.font.Font(None, 54)
    text_color = (255, 140, 0)  # Arancione
    border_color = (0, 0, 0)
    line_height = 70
    total_height = len(credits_lines) * line_height
    y_start = screen.get_height() // 2 - total_height // 2 + 80  # Centra verticalmente, più in basso
    x_center = screen.get_width() // 2
    fade_surface = pygame.Surface((screen.get_width(), screen.get_height()))
    fade_surface.fill((0, 0, 0))
    # Dissolvenza in entrata
    for alpha in range(255, -1, -10):
        screen.blit(credits_image, (0, 0))
        fade_surface.set_alpha(alpha)
        screen.blit(fade_surface, (0, 0))
        pygame.display.update()
        pygame.time.delay(20)
    y = y_start
    for line in credits_lines:
        displayed = ""
        for char in line:
            displayed += char
            screen.blit(credits_image, (0, 0))
            temp_y = y_start
            # Stampa tutte le linee precedenti già complete
            for prev_line in credits_lines[:credits_lines.index(line)]:
                text_surface = font.render(prev_line, True, text_color)
                text_rect = text_surface.get_rect(center=(x_center, temp_y))
                screen.blit(text_surface, text_rect)
                temp_y += line_height
            # Bordo per la linea corrente
            text_surface = font.render(displayed, True, text_color)
            text_rect = text_surface.get_rect(center=(x_center, y))
            for dx, dy in [(-2, 0), (2, 0), (0, -2), (0, 2)]:
                border = font.render(displayed, True, border_color)
                border_rect = border.get_rect(center=(x_center + dx, y + dy))
                screen.blit(border, border_rect)
            screen.blit(text_surface, text_rect)
            pygame.display.update()
            pygame.time.delay(80)
        y += line_height
        pygame.time.delay(500)
    pygame.time.delay(4000)
    
# Inizializzazione di pygame
pygame.init()
pygame.mixer.init()

# Determina il percorso base in base al contesto (eseguibile o script)
BASE_PATH = getattr(sys, '_MEIPASS', os.path.dirname(__file__))

# Percorsi delle risorse
BACKGROUND_PATH = os.path.join(BASE_PATH, "Background")
CHARACTER_PATH = os.path.join(BASE_PATH, "Personaggi")
SOUND_PATH = os.path.join(BASE_PATH, "Testing_Sounds")

# Tracce musicali
music_tracks = [
    os.path.join(SOUND_PATH, track) for track in [
        "Indie_1.mp3"
    ]
]

jonny_shoot_sound = pygame.mixer.Sound(os.path.join(SOUND_PATH, "Jonny_Shoot.mp3"))
jonny_shoot_sound.set_volume(0.1)  # Riduci ulteriormente il volume per evitare saturazione

jonny_treasure_sound = pygame.mixer.Sound(os.path.join(SOUND_PATH, "Jonny_Treasure.mp3"))
jonny_treasure_sound.set_volume(0.2)  # Regola il volume se necessario

jump_sound = pygame.mixer.Sound(os.path.join(SOUND_PATH, "Jump_Sound.mp3"))
jump_sound.set_volume(0.2)  # Regola il volume se vuoi

golem_attack_sound = pygame.mixer.Sound(os.path.join(SOUND_PATH, "Golem_Attack_Sound.mp3"))
golem_attack_sound.set_volume(0.2)

jonny_whip_sound = pygame.mixer.Sound(os.path.join(SOUND_PATH, "Jonny_Whip.mp3"))
jonny_whip_sound.set_volume(0.2)

duskar_attack_sound = pygame.mixer.Sound(os.path.join(SOUND_PATH, "Duskar_Attack_Sound.mp3"))
duskar_attack_sound.set_volume(1.0)

mostro_volante_attack_sound = pygame.mixer.Sound(os.path.join(SOUND_PATH, "MostroVoltante_Attack_Sound.mp3"))
mostro_volante_attack_sound.set_volume(1.0)

karu_attack_sound = pygame.mixer.Sound(os.path.join(SOUND_PATH, "Karu_Attack_Sound.mp3"))
karu_attack_sound.set_volume(1.0)

# Verifica l'esistenza delle risorse audio
if not os.path.exists(SOUND_PATH) or not all(os.path.exists(track) for track in music_tracks):
    sys.exit("Errore: File audio mancanti.")

# Configurazione audio
pygame.mixer.music.load(music_tracks[0])
pygame.mixer.music.play(loops=-1)
pygame.mixer.music.set_volume(0.5)
pygame.mixer.music.set_endevent(pygame.USEREVENT)

# Configurazione finestra
WINDOW_WIDTH, WINDOW_HEIGHT, FPS = 800, 600, 60
screen = pygame.display.set_mode((WINDOW_WIDTH, WINDOW_HEIGHT))
pygame.display.set_caption("Jonny in the Jungle")
clock = pygame.time.Clock()

def load_image(filename, scale_size=None):
    """Carica un'immagine e la ridimensiona se necessario."""
    for base_path in [BACKGROUND_PATH, CHARACTER_PATH]:
        full_path = os.path.join(base_path, filename)
        if os.path.exists(full_path):
            img = pygame.image.load(full_path)
            return pygame.transform.scale(img, scale_size) if scale_size else img
    sys.exit(f"Errore: file non trovato - {filename}")

    return img

def draw_text(text, font, color, x, y):
    """Draws text on the screen at the specified position."""
    text_obj = font.render(text, True, color)
    screen.blit(text_obj, (x, y))

def fade_in_image(image, screen, clock, duration=3):
    """Performs a fade-in effect for the given image."""
    fade_surface = pygame.Surface((WINDOW_WIDTH, WINDOW_HEIGHT))
    fade_surface.fill((0, 0, 0))  # Black screen for fade-in
    alpha_step = 255 // (duration * 30)  # Calculate alpha increment per frame
    for alpha in range(0, 256, alpha_step):
        fade_surface.set_alpha(255 - alpha)
        screen.blit(image, (0, 0))
        screen.blit(fade_surface, (0, 0))
        pygame.display.update()
        clock.tick(30)

def type_text(screen, text, font, color, x, y, speed=50):
    """Displays text one letter at a time."""
    for i in range(len(text)):
        draw_text(text[:i + 1], font, color, x, y)
        pygame.display.update()
        pygame.time.delay(speed)

def draw_speech_bubble(text, x, y, font, bubble_width=250, bubble_height=60):
    """Draws a speech bubble with text above a character."""
    bubble_x = x - bubble_width // 2
    bubble_y = y - bubble_height - 20
    pygame.draw.rect(screen, (255, 255, 255), (bubble_x, bubble_y, bubble_width, bubble_height), border_radius=10)
    pygame.draw.rect(screen, (0, 0, 0), (bubble_x, bubble_y, bubble_width, bubble_height), 2, border_radius=10)
    line_height = font.size("Tg")[1]
    for i, line in enumerate(text.split("\n")):
        draw_text(line, font, (0, 0, 0), bubble_x + 10, bubble_y + 10 + i * line_height)

def pause_game():
    """Pauses the game until the player presses 'P'."""
    while True:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                quit_game()
            if event.type == pygame.KEYDOWN and event.key == pygame.K_p:
                return
        screen.blit(pause_image, (0, 0))
        pygame.display.update()
        clock.tick(5)

def game_over():
    """Displays a fade-out effect before showing the 'Game Over' image, then restarts the game after 3 seconds."""
    fade_surface = pygame.Surface((WINDOW_WIDTH, WINDOW_HEIGHT))
    fade_surface.fill((0, 0, 0))
    for alpha in range(0, 180, 10):
        fade_surface.set_alpha(alpha)
        screen.blit(screen.copy(), (0, 0))
        screen.blit(fade_surface, (0, 0))
        pygame.display.update()
        pygame.time.delay(30)
    scaled_game_over = pygame.transform.scale(game_over_image, (WINDOW_WIDTH, WINDOW_HEIGHT))
    screen.blit(scaled_game_over, (0, 0))
    pygame.display.update()
    wait_time = 3000
    start_time = pygame.time.get_ticks()
    while pygame.time.get_ticks() - start_time < wait_time:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                quit_game()
        pygame.time.delay(50)
    restart_game()

def restart_game():
    """Resets the game state to its initial values as if starting for the first time."""
    global current_background, jonny_x, jonny_y, velocity, is_jumping, jump_count, score, life, bullets, rocks
    global snake_alive, mostro_scimmia_data, nemico, nemico_bullet_velocity, bushes, treasures, treasures1, treasures2, treasures3, treasures4
    global treasures6, treasure6_falling, treasure6_x, treasure6_y, treasure6_dx, treasure6_direction
    global treasures7, treasure7_falling, treasure7_x, treasure7_y, treasure7_dx, treasure7_direction
    global treasures8, treasure8_falling, treasure8_x, treasure8_y, treasure8_dx, treasure8_direction
    global treasures9, treasure9_falling, treasure9_x, treasure9_y, treasure9_dx, treasure9_direction
    global treasures10
    global treasures11
    global golem_data, duello_indiano1, pipistrelli, woods
    global falco_data, condor_list, nuvola_list, mostro_condor_data
    global last_whip_time, whip_cooldown
    global falling_rocks, shake_screen, shake_intensity, shake_start_time, rocks_falling, rock_fall_start_time, last_rock_spawn_time, rock_spawn_interval
    global transition_delay, transition_start_time, allow_transition
    global attack_delay, last_attack_time
    global falling_branches, branch_spawn_interval, last_branch_spawn_time
    global jana_data
    global canoa_x, canoa_y, is_on_canoa
    global mostro_volante_alive
    global previous_background
    global scroll_x
    global boss_karu
    global indiano_message_index, waiting_for_input, indiano_interacted, show_dialog, tesoro5_visible, teletrasporto_attivo, teletrasporto_timer
    global jana_message_index, jana_interacted, jana_show_dialog, jana_waiting_for_input
    global pirana
    global mostro_dialogo_finito, scena_mostrata, dialogo_start_time, mostro_volante_attivo, mostro_volante_vita, mostro_volante_x, mostro_volante_y, mostro_volante_velocita, mostro_attacco_start_time
    global materializing_phase, materialization_start_time, speech_start_time
    global boss_fermo_x, boss_fermo_y, attack_timer, boss_timer, boss_direction, boss_walk_index, boss_state, attack_target_x, attack_target_y, boss_life, punch_timer, boss_image
    global entry_time
    global amico_indiano_data
    global letters, letter_positions, collected_letters, errors, arrows, light_active, light_alpha, light_height
    global boss_walk_frames
    global arrow_image  # <-- aggiunto per evitare errore se non esiste
    indiano_legato_image.set_alpha(255)
    global pirana_list
    pirana_list = [{"x": x, "y": 650, "jumping": False, "jump_timer": 0, "jump_height": h}
                   for x, h in [(200, 350), (400, 380), (600, 400)]]

    # Reset main variables
    current_background = 0
    jonny_x, jonny_y = 100, 400
    velocity = 3
    is_jumping = False
    jump_count = 15
    score = 0
    life = 100
    bullets.clear()
    rocks.clear()
    snake_alive = True
    mostro_scimmia_data.update({"x": 600, "y": 150, "alive": True, "is_jumping": False, "jump_count": 10})
    nemico.update({"x": 600, "y": 400, "alive": True, "bullets": []})
    nemico_bullet_velocity = -5
    bushes[:] = [{"x": x, "y": 400, "cut": False} for x in [250, 400]]
    treasures[:] = [{"x": x, "y": y, "collected": False, "background": 0} for x, y in [(300, 150), (500, 200), (700, 250)]]
    treasures += [{"x": 420, "y": 250, "collected": False, "background": 1}]
    treasures1[:] = [{"x": x, "y": 150, "collected": False, "background": 3} for x in [100, 300, 500]]
    treasures2[:] = [{"x": 200, "y": 400, "collected": False, "background": 5}]
    treasures3[:] = [{"x": x, "y": 200, "collected": False, "background": 6} for x in [150, 550]]
    treasures4[:] = [{"x": 400, "y": 300, "collected": False, "background": 7}]
    treasures6[:] = [{"x": random.randint(300, 500), "y": 250, "collected": False, "background": 18}]
    treasure6_falling = False
    treasure6_x = random.randint(300, 500)
    treasure6_y = -100
    treasure6_dx = 2
    treasure6_direction = 1
    treasures7[:] = [{"x": random.randint(300, 500), "y": 250, "collected": False, "background": 19}]
    treasure7_falling = False
    treasure7_x = random.randint(300, 500)
    treasure7_y = -100
    treasure7_dx = 2
    treasure7_direction = 1
    treasures8[:] = [{"x": random.randint(300, 500), "y": 250, "collected": False, "background": 20}]
    treasure8_falling = False
    treasure8_x = random.randint(300, 500)
    treasure8_y = -100
    treasure8_dx = 2
    treasure8_direction = 1
    treasures9[:] = [{"x": random.randint(300, 500), "y": 250, "collected": False, "background": 20}]
    treasure9_falling = False
    treasure9_x = random.randint(300, 500)
    treasure9_y = -100
    treasure9_dx = 2
    treasure9_direction = 1
    treasures10[:] = [{"x": 400, "y": 300, "collected": False, "background": 22}]
    treasures11 = [{"x": 400, "y": 305, "collected": False, "background": 23}]
    golem_data.update({"x": 600, "y": 200, "alive": False, "speed": 2, "direction": -1, "life": 100, "current_frame": 0, "frame_delay": 15, "frame_counter": 0, "attacking": False, "attack_timer": 0})
    duello_indiano1.update({"x": 500, "y": 400, "life": 100, "alive": True, "width": 80, "height": 100, "attacking": False, "direction": 1, "speed": 2, "frame_index": 0, "frame_delay": 10, "frame_counter": 0})
    pipistrelli[:] = [{"x": x, "y": y, "direction": -1, "attacking": False, "attack_timer": t, "alive": True, "speed": 2} for x, y, t in [(650, 80, 0), (800, 100, 2500)]]
    woods[:] = [
        {"x": 400, "y": 300},
        {"x": 600, "y": 250}
    ]
    falco_data.update({"x": 700, "y": 100, "direction": -1, "speed": 3, "frame_index": 0, "frame_delay": 10, "frame_counter": 0, "alive": True, "attacking": False})
    condor_list[:] = [{
        "x": x, "y": y, "direction": -1, "dy": random.uniform(0.5, 2.0), "speed": random.randint(6, 10),
        "frame_index": 0, "frame_counter": 0, "frame_delay": 8, "attacking": False,
        "attack_timer": pygame.time.get_ticks() + random.randint(2500, 5000), "alive": True, "visible": True,
        "visibility_timer": pygame.time.get_ticks()
    } for x, y in [(650, 100), (850, 180), (1050, 140)]]
    nuvola_list[:] = [{"x": x, "y": y, "collided": False} for x, y in [(380, 100), (100, 150), (550, 260)]]
    mostro_condor_data.update({
        "x": 600, "y": 200, "alive": True, "attacking": False, "frame_index": 0, "frame_counter": 0,
        "frame_delay": 10, "frames": mostro_condor_frames, "speed": 3, "attack_cooldown": 1000, "health": 100
    })
    last_whip_time = 0
    whip_cooldown = 500
    falling_rocks.clear()
    shake_screen = False
    shake_intensity = 5
    shake_start_time = 0
    rocks_falling = False
    rock_fall_start_time = 0
    last_rock_spawn_time = 0
    rock_spawn_interval = 700
    transition_delay = 3000
    transition_start_time = 0
    allow_transition = False
    attack_delay = 5000
    last_attack_time = 0
    falling_branches.clear()
    branch_spawn_interval = 2000
    last_branch_spawn_time = 0
    jana_data.update({
        "x": 400,
        "y": 410,
        "message": "HELP!",
        "interacted": False,
        "image": "normal",
        "profilo_offset": 20
    })
    canoa_x, canoa_y = 500, 380
    is_on_canoa = False
    mostro_volante_alive = True
    previous_background = 0
    scroll_x = WINDOW_WIDTH

    # Reset boss Karu
    boss_karu.__init__()

    # Reset amico_indiano_data for full dialog
    amico_indiano_data.update({
        "x": 600,
        "y": 400,
        "messages": [
            "Impressive, you’ve proven your strength",
            "but beware, the treasure guards its light.",
            "Take it, and something ancient will stir,",
            "a force as old as the sun itself"
        ],
        "current_message_index": 0,
        "interacted": False
    })

    # Reset all variables for the light puzzle in Tempio1 (background 8)
    letters = random.sample(["S", "U", "N", "C", "D"], 5)
    letter_positions = [
        (WINDOW_WIDTH // 2 - 250 + i * 120, WINDOW_HEIGHT // 2)
        for i in range(len(letters))
    ]
    collected_letters = []
    errors = 0
    arrows = []
    light_active = False
    light_alpha = 0
    light_height = 0

    # Resize letter images for Tempio1 puzzle (ensure correct size after restart)
    for letter in ["S", "U", "N", "C", "D"]:
        letter_images[letter] = pygame.transform.scale(letter_images[letter], (80, 80))

    # Ricrea arrow_image per evitare errore se non esiste (come all'avvio)
    arrow_image = pygame.transform.scale(freccia_destra, (70, 70))

    # --- FIX: Delay Duskar's first attack in background 10 ---
    boss_fermo_x, boss_fermo_y = 400, 150  # Initial boss position
    if hasattr(restart_game, "_has_reset"):
        # This is a reset, wait 2 seconds before first attack
        attack_timer = pygame.time.get_ticks() + 2000
    else:
        # First game start: random delay as at first launch
        attack_timer = pygame.time.get_ticks() + random.randint(2000, 4000)
        restart_game._has_reset = True
    boss_timer = pygame.time.get_ticks() + random.randint(1000, 2000)
    boss_direction = 1
    boss_walk_index = 0
    boss_walk_frames = [boss_cammina1, boss_cammina2]
    boss_state = "idle"
    attack_target_x, attack_target_y = 0, 0
    boss_life = 100
    punch_timer = 0
    boss_image = boss_fermo

    # Reset dialog and scene variables
    indiano_message_index = 0
    waiting_for_input = False
    indiano_interacted = False
    show_dialog = False
    tesoro5_visible = False
    teletrasporto_attivo = False
    teletrasporto_timer = 0

    jana_message_index = 0
    jana_interacted = False
    jana_show_dialog = False
    jana_waiting_for_input = False

    pirana = {"x": random.randint(850, 950), "y": 50, "jumping": False, "jump_timer": pygame.time.get_ticks() + random.randint(1000, 3000), "t": 0}

    # Reset flying monster fight variables
    mostro_dialogo_finito = False
    scena_mostrata = False
    dialogo_start_time = None
    mostro_volante_attivo = False
    mostro_volante_vita = 100
    mostro_volante_x = WINDOW_WIDTH + 100
    mostro_volante_y = 230
    mostro_volante_velocita = -5
    mostro_attacco_start_time = 0

    # Reset entry time for background 7
    entry_time = None
background_images = [
    load_image(os.path.join(BACKGROUND_PATH, "Giungla.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 0
    load_image(os.path.join(BACKGROUND_PATH, "Giungla1.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 1
    load_image(os.path.join(BACKGROUND_PATH, "Sentiero.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 2
    load_image(os.path.join(BACKGROUND_PATH,"Casa.png"),(WINDOW_WIDTH,WINDOW_HEIGHT)),  # Background 3
    load_image(os.path.join(BACKGROUND_PATH, "Casa1.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 4
    load_image(os.path.join(BACKGROUND_PATH, "Test5.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 5
    load_image(os.path.join(BACKGROUND_PATH, "Rifugio.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 6
    load_image(os.path.join(BACKGROUND_PATH, "Tempio.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 7
    load_image(os.path.join(BACKGROUND_PATH, "Tempio1.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 8
    load_image(os.path.join(BACKGROUND_PATH, "Tempio2.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 9
    load_image(os.path.join(BACKGROUND_PATH, "Regno_Fuoco.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 10
    load_image(os.path.join(BACKGROUND_PATH, "Tempio3.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 11
    load_image(os.path.join(BACKGROUND_PATH, "Jana_City.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 12
    load_image(os.path.join(BACKGROUND_PATH, "Villaggio_Fiume.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 13
    load_image(os.path.join(BACKGROUND_PATH, "Fiume.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 14
    load_image(os.path.join(BACKGROUND_PATH, "Fiume2.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 15
    load_image(os.path.join(BACKGROUND_PATH, "Fiume3.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 16
    load_image(os.path.join(BACKGROUND_PATH, "Fiume4.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 17
    load_image(os.path.join(BACKGROUND_PATH, "Cielo.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 18
    load_image(os.path.join(BACKGROUND_PATH, "Cielo1.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 19
    load_image(os.path.join(BACKGROUND_PATH, "Cielo2.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 20
    load_image(os.path.join(BACKGROUND_PATH, "Cielo3.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 21
    load_image(os.path.join(BACKGROUND_PATH, "Cielo4.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 22
    load_image(os.path.join(BACKGROUND_PATH, "Ponte.png"), (WINDOW_WIDTH, WINDOW_HEIGHT)),  # Background 23        

]
cover_image = load_image(os.path.join(BACKGROUND_PATH, "Copertina.png"), (WINDOW_WIDTH, WINDOW_HEIGHT))
scena1_image = load_image(os.path.join(BACKGROUND_PATH, "Scena1.png"), (WINDOW_WIDTH, WINDOW_HEIGHT))
scena2_image = load_image(os.path.join(BACKGROUND_PATH, "Scena2.png"), (WINDOW_WIDTH, WINDOW_HEIGHT))
jonny_fermo = load_image(os.path.join(CHARACTER_PATH, "Jonny_Fermo.png"), (80, 100))
jonny_salta = load_image(os.path.join(CHARACTER_PATH, "Jonny_Salta.png"), (80, 100))
jonny_salta_spara = load_image(os.path.join(CHARACTER_PATH, "Jonny_Salta_Spara.png"), (80, 100))
jonny_spara = load_image(os.path.join(CHARACTER_PATH, "Jonny_Spara.png"), (80, 100))
jonny_rema = load_image(os.path.join(CHARACTER_PATH, "Jonny_Rema.png"), (60, 80))
jonny_frusta = load_image(os.path.join(CHARACTER_PATH, "Jonny_Frusta.png"), (80, 100))
monster_snake = load_image(os.path.join(CHARACTER_PATH, "Mostro_Serpente.png"), (100, 100))
erbusto1 = load_image(os.path.join(BACKGROUND_PATH, "Erbusto1.png"), (100, 100))
erbusto2 = load_image(os.path.join(BACKGROUND_PATH, "Erbusto2.png"), (100, 100))
treasure_image = load_image(os.path.join(BACKGROUND_PATH, "Tesoro.png"), (50, 50))
rock_image = load_image(os.path.join(BACKGROUND_PATH, "Roccia.png"), (40, 40))
bullet_image = load_image(os.path.join(BACKGROUND_PATH, "Proiettile.png"), (5, 5))
enemy_bullet_image = load_image(os.path.join(BACKGROUND_PATH, "Proiettile.png"), (5, 5))
tesoro1_image = load_image(os.path.join(BACKGROUND_PATH, "Tesoro1.png"), (50, 50))
nemico_spara = load_image(os.path.join(CHARACTER_PATH, "Nemico_Spara.png"), (80, 100))
mostro_scimmia = load_image(os.path.join(CHARACTER_PATH, "Mostro_Scimmia.png"), (100, 120))
mostro_pipistrello_destra = load_image(os.path.join(CHARACTER_PATH, "Mostro_Pipistrello_Destra.png"), (60, 60))
mostro_pipistrello_sinistra = load_image(os.path.join(CHARACTER_PATH, "Mostro_Pipistrello_Sinistra.png"), (60, 60))
amico_indiano_image = load_image(os.path.join(CHARACTER_PATH, "Amico_Indiano.png"), (80, 100))
duello_indiano1_image = load_image(os.path.join(CHARACTER_PATH, "Duello_Indiano1.png"), (80, 100))
duello_indiano2_image = load_image(os.path.join(CHARACTER_PATH, "Duello_Indiano2.png"), (80, 100))
golem_image = load_image(os.path.join(CHARACTER_PATH, "Golem.png"), (200, 300))
golem_cammina = load_image(os.path.join(CHARACTER_PATH, "Golem_Cammina.png"), (200, 300))
golem_cammina1 = load_image(os.path.join(CHARACTER_PATH, "Golem_Cammina1.png"), (200, 300))
golem_attacca = load_image(os.path.join(CHARACTER_PATH, "Golem_Attacca.png"), (200, 300))
tesoro2_image = load_image(os.path.join(BACKGROUND_PATH, "Tesoro2.png"), (100, 100))
jana_image = load_image(os.path.join(CHARACTER_PATH, "Jana.png"), (65, 95))
jana_profilo_image = load_image(os.path.join(CHARACTER_PATH, "Jana_Profilo.png"), (55, 90))
tesoro3_image = load_image(os.path.join(BACKGROUND_PATH, "Tesoro3.png"), (100, 100))
tesoro4_image = load_image(os.path.join(BACKGROUND_PATH, "Tesoro4.png"), (80, 80))
rocks_image = load_image(os.path.join(BACKGROUND_PATH, "Rocce_Caduta.png"), (100, 100))
freccia_destra = load_image(os.path.join(BACKGROUND_PATH, "Freccia_Destra.png"), (50, 50))
freccia_sinistra = load_image(os.path.join(BACKGROUND_PATH, "Freccia_Sinistra.png"), (50, 50))
indiano_legato_image = load_image(os.path.join(CHARACTER_PATH, "indiano_legato.png"), (120, 150))
boss_posa_image = load_image(os.path.join(CHARACTER_PATH, "Boss_Posa.png"), (300, 350))
boss_fermo = load_image(os.path.join(CHARACTER_PATH, "Boss_Fermo.png"), (300, 350))
boss_cammina1 = load_image(os.path.join(CHARACTER_PATH, "Boss_Cammina1.png"), (300, 350))
boss_cammina2 = load_image(os.path.join(CHARACTER_PATH, "Boss_Cammina2.png"), (300, 350))
boss_scatto = load_image(os.path.join(CHARACTER_PATH, "Boss_Scatto.png"), (300, 350))
boss_pugno = load_image(os.path.join(CHARACTER_PATH, "Boss_Pugno.png"), (320, 370))
indiano1_legato_image = load_image(os.path.join(CHARACTER_PATH, "Indiano_Legato1.png"), (110, 140))
tesoro5_image = load_image(os.path.join(BACKGROUND_PATH, "Tesoro5.png"), (80, 80))
jana_profilo2_image = load_image(os.path.join(CHARACTER_PATH, "Jana_Profilo2.png"), (55, 90))
amico_indiano2_image = load_image(os.path.join(CHARACTER_PATH, "Amico_Indiano2.png"), (110, 140))
amako_padre_image = load_image(os.path.join(CHARACTER_PATH, "Amako_Padre.png"), (70, 120))
mostro_pirana_image = load_image(os.path.join(CHARACTER_PATH, "Mostro_Pirana.png"), (80, 110))
mostro_pirana2_image = load_image(os.path.join(CHARACTER_PATH, "Mostro_Pirana2.png"), (80, 110))
canoa_image = load_image(os.path.join(BACKGROUND_PATH, "Canoa.png"), (210, 100))
rami_image = load_image(os.path.join(BACKGROUND_PATH, "Rami.png"), (200, 200))
crocodile_image = load_image(os.path.join(CHARACTER_PATH, "Crocodile_1.png"), (170, 71))
crocodile2_image = load_image(os.path.join(CHARACTER_PATH, "Crocodile_2.png"), (270, 115))
mostro_volante_fermo_image = load_image(os.path.join(CHARACTER_PATH, "Mostro_Volante_Fermo.png"), (205, 200))
mostro_volante_attacca_image = load_image(os.path.join(CHARACTER_PATH, "Mostro_Volante_Attacca.png"), (216, 167))
jonny_deltaplano_image = load_image(os.path.join(CHARACTER_PATH, "Jonny_Deltaplano.png"), (160, 120))
falco1_image = load_image(os.path.join(CHARACTER_PATH, "Falco1.png"), (140, 142))
falco2_image = load_image(os.path.join(CHARACTER_PATH, "Falco2.png"), (140, 142))
condor1_image = load_image(os.path.join(CHARACTER_PATH, "Condor1.png"), (140, 142))
condor2_image = load_image(os.path.join(CHARACTER_PATH, "Condor2.png"), (140, 142))
nuvola_image = load_image(os.path.join(BACKGROUND_PATH, "Nuvola.png"), (200, 150))
nuvola_tuono_image = load_image(os.path.join(BACKGROUND_PATH, "Nuvola_Tuono.png"), (160, 160))
mostro_condor1_image = load_image(os.path.join(CHARACTER_PATH, "mostro_condor1.png"), (180, 182))
mostro_condor2_image = load_image(os.path.join(CHARACTER_PATH, "mostro_condor2.png"), (180, 182))
mostro_condor3_image = load_image(os.path.join(CHARACTER_PATH, "mostro_condor3.png"), (180, 182))
mostro_condor4_image = load_image(os.path.join(CHARACTER_PATH, "mostro_condor4.png"), (180, 182))
mostro_condor_attack_image = load_image(os.path.join(CHARACTER_PATH, "mostro_condor5.png"), (180, 182))
karu_idle1_image = load_image(os.path.join(CHARACTER_PATH, "Karu_idle1.png"), (104, 153))
karu_idle2_image = load_image(os.path.join(CHARACTER_PATH, "Karu_idle2.png"), (110, 153))
karu_shoot_image = load_image(os.path.join(CHARACTER_PATH, "Karu_shoot.png"), (114, 153))
karu_shoot_release_image = load_image(os.path.join(CHARACTER_PATH, "Karu_shoot_release.png"), (114, 153))
karu_aimup_image = load_image(os.path.join(CHARACTER_PATH, "Karu_aim_up.png"), (110, 153))
karu_aimup_release_image = load_image(os.path.join(CHARACTER_PATH, "Karu_aim_up_release.png"), (107, 153))
freccia_karu_image = load_image(os.path.join(CHARACTER_PATH, "Freccia_Karu.png"), (90, 22))
freccia_karu_diagonale_image = load_image(os.path.join(CHARACTER_PATH, "Freccia_diagonale_Karu.png"), (70, 40))
freccia_karu_verticale_image = load_image(os.path.join(CHARACTER_PATH, "Freccia_verticale_Karu.png"), (28, 135))
tesoro6_image = load_image(os.path.join(BACKGROUND_PATH, "Tesoro6.png"), (80, 80))
tesoro7_image = load_image(os.path.join(BACKGROUND_PATH, "Tesoro7.png"), (80, 80))
tesoro8_image = load_image(os.path.join(BACKGROUND_PATH, "Tesoro8.png"), (100, 100))
tesoro9_image = load_image(os.path.join(BACKGROUND_PATH, "Tesoro9.png"), (100, 100))
tesoro10_image = load_image(os.path.join(BACKGROUND_PATH, "Tesoro10.png"), (120, 120))
legenda_image = load_image(os.path.join(BACKGROUND_PATH, "legenda.png"), (180, 120))
legenda1_image = load_image(os.path.join(BACKGROUND_PATH, "legenda1.png"), (180, 120))
game_over_image = load_image(os.path.join(BACKGROUND_PATH, "game_over.png"), (WINDOW_WIDTH, WINDOW_HEIGHT))
legenda2_image = load_image(os.path.join(BACKGROUND_PATH, "legenda2.png"), (180, 120))
legenda3_image = load_image(os.path.join(BACKGROUND_PATH, "legenda3.png"), (180, 120))
jonny_deltaplano_move_image = load_image(os.path.join(CHARACTER_PATH, "Jonny_Deltaplano_Move.png"), (160, 120))
pause_image = load_image(os.path.join(BACKGROUND_PATH, "pause.png"), (WINDOW_WIDTH, WINDOW_HEIGHT))
legenda4_image = load_image(os.path.join(BACKGROUND_PATH, "legenda4.png"), (180, 120))
tesoro11_image = load_image(os.path.join(BACKGROUND_PATH, "Tesoro11.png"), (80, 120))


# Define a helper function to load multiple images with the same size
def load_images_with_size(base_path, filenames, size):
    return [load_image(os.path.join(base_path, filename), size) for filename in filenames]

# Load letter images
letter_images = {letter: load_image(os.path.join(BACKGROUND_PATH, f"Lettera_{letter}.png"), (50, 50)) 
                 for letter in ["C", "D", "N", "S", "U"]}

# Load Jonny's walking frames on the path
jonny_sentiero_frames = load_images_with_size(
    CHARACTER_PATH, ["Jonny_Sentiero.png", "Jonny_Sentiero1.png"], (80, 100)
)

# Load Jonny's walking frames
jonny_cammina_frames = load_images_with_size(
    CHARACTER_PATH, ["Jonny_Cammina.png", "Jonny_Cammina1.png"], (80, 100)
)

# Load duel walking frames
duello_cammina_frames = load_images_with_size(
    CHARACTER_PATH, ["Duello_Cammina1.png", "Duello_Cammina2.png", "Duello_Cammina3.png"], (80, 100)
)
wood_image = load_image(os.path.join(BACKGROUND_PATH, "Legno.png"), (100, 20))  # Caricamento immagine piattaforma

# Variabili di stato iniziali
current_background = 0
jonny_x, jonny_y = 100, 400
velocity, jump_count, score, life = 3, 15, 0, 100
is_jumping, snake_alive, running = False, True, True
showing_light_portal = False
portal_radius = 0
portal_max_radius = 400
portal_center = (WINDOW_WIDTH // 2, WINDOW_HEIGHT // 2 + 50)
jonny_portal_x = 0
jonny_portal_y = 0
jonny_portal_scale = 1.0
jonny_being_teleported = False
portal_start_time = 0

# Animazione
frame_index, frame_delay, frame_counter = 0, 10, 0

# Proiettili e oggetti
bullets, rocks = [], []
bullet_velocity = 7

# --- Testo scorrevole per i credits (da mostrare solo nel background 0) ---
scroll_text = "echo_maik games presents: Jonny in the Jungle"
scroll_font = pygame.font.Font(None, 32)
scroll_color = (255, 255, 0)  # Giallo
scroll_border_color = (0, 0, 0)  # Nero per il bordo
scroll_speed = 2
scroll_x = WINDOW_WIDTH  # Inizia fuori dallo schermo a destra

def draw_scrolling_text():
    global scroll_x
    if "scroll_x" not in globals() or current_background != 0:
        scroll_x = WINDOW_WIDTH
    if current_background == 0:
        text_surface = scroll_font.render(scroll_text, True, scroll_color)
        border_surface = scroll_font.render(scroll_text, True, scroll_border_color)
        y = WINDOW_HEIGHT - 40
        # Bordo nero per maggiore visibilità
        for dx, dy in [(-2, 0), (2, 0), (0, -2), (0, 2)]:
            screen.blit(border_surface, (scroll_x + dx, y + dy))
        screen.blit(text_surface, (scroll_x, y))
        scroll_x -= scroll_speed
        if scroll_x < -text_surface.get_width():
            scroll_x = WINDOW_WIDTH

# Oggetti di gioco
bushes = [{"x": x, "y": 400, "cut": False} for x in [250, 400]]
treasures = [{"x": x, "y": y, "collected": False, "background": 0} for x, y in [(300, 150), (500, 200), (700, 250)]]
treasures += [{"x": 420, "y": 250, "collected": False, "background": 1}]
treasures1 = [{"x": x, "y": 150, "collected": False, "background": 3} for x in [100, 300, 500]]
treasures2 = [{"x": 200, "y": 400, "collected": False, "background": 5}]
treasures3 = [{"x": x, "y": 200, "collected": False, "background": 6} for x in [150, 550]]
treasures4 = [{"x": 400, "y": 300, "collected": False, "background": 7}]
treasures6 = [{"x": random.randint(300, 500), "y": 250, "collected": False, "background": 18}]
treasure6_falling = False  # Diventa True solo quando il falco viene eliminato
treasure6_x = random.randint(300, 500)  # verrà impostato alla posizione del falco quando serve
treasure6_y = -100  # parte fuori dallo schermo
treasure6_dx = 2    # velocità orizzontale per effetto piuma
treasure6_direction = 1  # 1=destra, -1=sinistra
treasures7 = [{"x": random.randint(300, 500), "y": 250, "collected": False, "background": 19}]
treasure7_falling = False
treasure7_x = random.randint(300, 500)
treasure7_y = -100
treasure7_dx = 2
treasure7_direction = 1
treasures8 = [{"x": random.randint(300, 500), "y": 250, "collected": False, "background": 20}]
treasure8_falling = False
treasure8_x = random.randint(300, 500)
treasure8_y = -100
treasure8_dx = 2
treasure8_direction = 1
treasures9 = [{"x": random.randint(300, 500), "y": 250, "collected": False, "background": 20}]
treasure9_falling = False
treasure9_x = random.randint(300, 500)
treasure9_y = -100
treasure9_dx = 2
treasure9_direction = 1
treasures10 = [{"x": 400, "y": 300, "collected": False, "background": 22}]
treasures11 = [{"x": 400, "y": 305, "collected": False, "background": 23}]

# Nemici e NPC
snake = {"x": 600, "y": 400, "direction": -1}
nemico = {"x": 600, "y": 400, "alive": True, "bullets": []}
nemico_bullet_velocity = -5
mostro_scimmia_data = {"x": 600, "y": 150, "alive": True, "is_jumping": False, "jump_count": 10}
amico_indiano_data = {
    "x": 600, "y": 400, "messages": [
        "Impressive, you’ve proven your strength",
        "but beware, the treasure guards its light.",
        "Take it, and something ancient will stir,",
        "a force as old as the sun itself"
    ],
    "current_message_index": 0, "interacted": False
}
woods = [
    {"x": 400, "y": 300},  # Seconda piattaforma
    {"x": 600, "y": 250}   # Terza piattaforma
]
duello_indiano1 = {
    "x": 500, "y": 400, "life": 100, "alive": True, "width": 80, "height": 100,
    "attacking": False, "direction": 1, "speed": 2, "frame_index": 0,
    "frame_delay": 10, "frame_counter": 0
}
golem_data = {
    "x": 600, "y": 200, "alive": False, "speed": 2, "direction": -1,
    "life": 100, "current_frame": 0, "frame_delay": 15, "frame_counter": 0,
    "attacking": False, "attack_timer": 0
}
pipistrelli = [{"x": x, "y": y, "direction": -1, "attacking": False, "attack_timer": t, "alive": True, "speed": 2}
               for x, y, t in [(650, 80, 0), (800, 100, 2500)]]

class BossKaru:
    def __init__(self):
        self.x = WINDOW_WIDTH - 220
        self.y = 200
        self.state = "idle"
        self.idle_images = [karu_idle1_image, karu_idle2_image]
        self.shoot_images = [karu_shoot_image, karu_shoot_release_image]
        self.aimup_images = [karu_aimup_image, karu_aimup_release_image]
        self.current_frame = 0
        self.frame_counter = 0
        self.frame_delay = 20
        self.attack_timer = pygame.time.get_ticks() + random.randint(3000, 5000)
        self.attack_phase = 0
        self.attack_start_time = 0
        self.life = 100
        self.can_be_hit = True
        self.arrows = []

    def update(self):
        now = pygame.time.get_ticks()
        if self.state == "idle":
            self.can_be_hit = True
            self.frame_counter = (self.frame_counter + 1) % self.frame_delay
            if self.frame_counter == 0:
                self.current_frame = 1 - self.current_frame
            if now >= self.attack_timer:
                self.state = random.choice(["attack_horizontal", "attack_vertical"])
                self.attack_phase = 0
                self.attack_start_time = now
                self.can_be_hit = False
        else:
            self.can_be_hit = False
            if self.state == "attack_horizontal":
                if self.attack_phase == 0 and now - self.attack_start_time > 500:
                    self.attack_phase = 1
                    self.attack_start_time = now
                elif self.attack_phase == 1:
                    karu_attack_sound.stop()
                    karu_attack_sound.play()
                    self.arrows.append({"x": self.x, "y": self.y + 60, "dx": -12, "dy": 0, "image": freccia_karu_image})
                    self.attack_phase = 2
                    self.attack_start_time = now
                elif self.attack_phase == 2 and now - self.attack_start_time > 400:
                    self.state = "idle"
                    self.attack_timer = now + random.randint(1200, 2000)
            elif self.state == "attack_vertical":
                if self.attack_phase == 0 and now - self.attack_start_time > 500:
                    self.attack_phase = 1
                    self.attack_start_time = now
                elif self.attack_phase == 1:
                    karu_attack_sound.stop()
                    karu_attack_sound.play()
                    self.arrows.append({
                        "x": self.x + 40,
                        "y": self.y + 30,
                        "dx": -12,
                        "dy": -6,
                        "image": freccia_karu_diagonale_image
                    })
                    self.attack_phase = 2
                    self.attack_start_time = now
                elif self.attack_phase == 2 and now - self.attack_start_time > 400:
                    self.state = "idle"
                    self.attack_timer = now + random.randint(1200, 2000)
        # Update arrows
        for arrow in self.arrows[:]:
            arrow["x"] += arrow.get("dx", 0)
            arrow["y"] += arrow.get("dy", 0)
            # Diagonal arrow spawns vertical arrow if out of bounds
            if arrow.get("image") == freccia_karu_diagonale_image and (
                arrow["x"] < 0 or arrow["y"] < 0 or arrow["x"] > WINDOW_WIDTH or arrow["y"] > WINDOW_HEIGHT
            ):
                x_vert = random.randint(0, WINDOW_WIDTH - 260)
                self.arrows.append({
                    "x": x_vert,
                    "y": 0,
                    "dx": 0,
                    "dy": 12,
                    "image": freccia_karu_verticale_image
                })
                self.arrows.remove(arrow)
                continue
            # Remove arrows out of bounds
            if arrow["x"] < -50 or arrow["y"] < -50 or arrow["x"] > WINDOW_WIDTH + 50 or arrow["y"] > WINDOW_HEIGHT + 50:
                self.arrows.remove(arrow)
        jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)
        for arrow in self.arrows[:]:
            arrow_rect = pygame.Rect(arrow["x"], arrow["y"], 40, 20)
            if jonny_rect.colliderect(arrow_rect):
                global life
                life -= 20 if arrow.get("image") == freccia_karu_verticale_image else 10
                self.arrows.remove(arrow)
                if life <= 0:
                    game_over()
        # Abbassa leggermente il rettangolo di collisione del boss Karu
        karu_rect = pygame.Rect(self.x, self.y + 20, 114, 133)
        for bullet in bullets[:]:
            bullet_rect = pygame.Rect(bullet["x"], bullet["y"], 5, 5)
            if karu_rect.colliderect(bullet_rect) and self.can_be_hit:
                self.life -= 2
                bullets.remove(bullet)  # Il proiettile sparisce con la collisione
                if self.life <= 0:
                    self.life = 0

    def draw(self, screen):
        if self.state == "idle":
            img = self.idle_images[self.current_frame]
        elif self.state == "attack_horizontal":
            img = self.shoot_images[1 if self.attack_phase >= 1 else 0]
        elif self.state == "attack_vertical":
            img = self.aimup_images[1 if self.attack_phase >= 1 else 0]
        else:
            img = self.idle_images[0]
        screen.blit(img, (self.x, self.y))
        for arrow in self.arrows:
            screen.blit(arrow["image"], (arrow["x"], arrow["y"]))
        bar_width = 250
        bar_height = 20
        bar_x = WINDOW_WIDTH - bar_width - 20
        bar_y = 10
        pygame.draw.rect(screen, (255, 0, 0), (bar_x, bar_y, bar_width, bar_height))
        current_health_width = int(bar_width * self.life / 100)
        pygame.draw.rect(screen, (0, 255, 0), (bar_x, bar_y, current_health_width, bar_height))
        font = pygame.font.Font(None, 36)
        text_surface = font.render("Karu", True, (255, 255, 255))
        text_x = bar_x + (bar_width - text_surface.get_width()) // 2
        text_y = bar_y + (bar_height - text_surface.get_height()) // 2
        screen.blit(text_surface, (text_x, text_y))

boss_karu = BossKaru()

# Nemici acquatici
pirana_list = [{"x": x, "y": 650, "jumping": False, "jump_timer": 0, "jump_height": h}
               for x, h in [(200, 350), (400, 380), (600, 400)]]
crocodile_data = {
    "x": 400, "y": 400, "width": 80, "height": 110, "direction": 1, "speed": 2,
    "frame": 0, "frame_delay": 20, "frame_counter": 0, "is_moving": True,
    "pause_timer": pygame.time.get_ticks() + random.randint(2000, 5000),
    "pause_duration": random.randint(1000, 3000)
}

# Nemici volanti
falco_data = {"x": 700, "y": 100, "direction": -1, "speed": 3, "frame_index": 0, "frame_delay": 10, "frame_counter": 0, "alive": True}
condor_list = [{
    "x": x, "y": y, "direction": -1, "dy": random.uniform(0.5, 2.0), "speed": random.randint(6, 10),
    "frame_index": 0, "frame_counter": 0, "frame_delay": 8, "attacking": False,
    "attack_timer": pygame.time.get_ticks() + random.randint(2500, 5000), "alive": True, "visible": True,
    "visibility_timer": pygame.time.get_ticks()
} for x, y in [(650, 100), (850, 180), (1050, 140)]]

# Nuvole
nuvola_list = [{"x": x, "y": y, "collided": False} for x, y in [(380, 100), (100, 150), (550, 260)]]

mostro_condor_frames = [
    mostro_condor1_image,
    mostro_condor2_image,
    mostro_condor3_image,
    mostro_condor4_image
]

mostro_condor_data = {
    "x": 600,
    "y": 200,
    "alive": True,
    "attacking": False,  # Stato d'attacco
    "frame_index": 0,
    "frame_counter": 0,
    "frame_delay": 10,
    "frames": mostro_condor_frames  # Lista dei frame normali
}

# Timer per frustata
last_whip_time, whip_cooldown = 0, 500


# Variabili per la gestione delle rocce in caduta
falling_rocks = []
shake_screen = False
shake_intensity = 5
shake_duration = 2000
shake_start_time = 0
rocks_falling = False
rock_fall_start_time = 0
rock_spawn_interval = 700
last_rock_spawn_time = 0

# Variabili per la transizione tra background
transition_delay = 3000
transition_start_time = 0
allow_transition = False

# Variabili per la gestione degli attacchi
attack_delay = 5000
last_attack_time = 0

# Variabili per la gestione dei rami in caduta
falling_branches = []
branch_spawn_interval = 2000
last_branch_spawn_time = 0

# Dati relativi a Jana
jana_data = {
    "x": 400,
    "y": 410,
    "message": "HELP!",
    "interacted": False,
    "image": "normal",
    "profilo_offset": 20
}
def show_start_screen():
    font = pygame.font.Font(None, 74)
    clock = pygame.time.Clock()
    while True:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                quit_game()
            if event.type == pygame.KEYDOWN and event.key == pygame.K_RETURN:  # Premi INVIO per iniziare
                return  # Esci dalla funzione e avvia il gioco
        screen.blit(cover_image, (0, 0))
        # Scritta arancione con bordo rosso
        text = "Press ENTER to start"
        text_color = (255, 140, 0)  # Arancione
        border_color = (200, 0, 0)  # Rosso
        x = WINDOW_WIDTH // 2 - 250
        y = WINDOW_HEIGHT - 100
        # Disegna bordo
        for dx, dy in [(-2, 0), (2, 0), (0, -2), (0, 2)]:
            border_surface = font.render(text, True, border_color)
            screen.blit(border_surface, (x + dx, y + dy))
        # Disegna testo principale
        text_surface = font.render(text, True, text_color)
        screen.blit(text_surface, (x, y))
        pygame.display.update()
        clock.tick(30)

def show_intro_scene():
    jungle_font = pygame.font.Font(None, 36)  # Font per il testo
    text_color = (34, 139, 34)  # Verde stile giungla
    border_color = (0, 0, 0)  # Nero per il bordo
    story = [
        "Jonny, once again, follows the glowing sun,",
        "chasing adventure, toward a treasure that can't be outrun.",
        "A true explorer at heart, his journey has only just begun!"
    ]
    fade_in_image(scena1_image, screen, clock, duration=3)
    text_y = WINDOW_HEIGHT  # Il testo inizia fuori dallo schermo
    scroll_speed = 1  # Velocità di scorrimento del testo
    running = True
    
    while running:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                quit_game()
            elif event.type == pygame.KEYDOWN and event.key == pygame.K_RETURN:
                return  # Interrompi lo scorrimento e inizia il gioco

        screen.blit(scena1_image, (0, 0))  # Disegna l'immagine di sfondo

        # Disegna il testo con effetto di scorrimento
        for idx, line in enumerate(story):
            line_y = text_y + idx * 40  # Posizione verticale di ogni riga
            text_x = WINDOW_WIDTH // 2  # Centra il testo orizzontalmente

            # Disegna il bordo del testo
            text_surface = jungle_font.render(line, True, border_color)
            for offset_x, offset_y in [(-2, -2), (2, -2), (-2, 2), (2, 2)]:
                screen.blit(text_surface, (text_x - text_surface.get_width() // 2 + offset_x, line_y + offset_y))

            # Disegna il testo principale
            text_surface = jungle_font.render(line, True, text_color)
            screen.blit(text_surface, (text_x - text_surface.get_width() // 2, line_y))

        text_y -= scroll_speed  # Scorri il testo verso l'alto

        # Interrompi lo scorrimento quando il testo è completamente fuori dallo schermo
        if text_y + len(story) * 40 < 0:
            running = False

        pygame.display.update()  # Aggiorna il display
        clock.tick(60)  # Limita il frame rate

    pygame.time.delay(1000)  # Pausa finale prima di iniziare il gioco

show_start_screen()
show_intro_scene()

def smooth_transition_to_background(image, screen, clock, duration=2):
    """Effettua una transizione fluida verso un nuovo background."""
    fade_surface = pygame.Surface((screen.get_width(), screen.get_height()))
    fade_surface.fill((0, 0, 0))  # Schermo nero per la transizione
    alpha_step = 255 // (duration * 60)  # Calcola il passo per l'opacità basato sui frame
    for alpha in range(0, 256, alpha_step):  # Transizione graduale
        for event in pygame.event.get():  # Gestisce eventi per non bloccare il gioco
            if event.type == pygame.QUIT:
                quit_game()
        screen.blit(image, (0, 0))  # Disegna il nuovo background
        fade_surface.set_alpha(255 - alpha)  # Diminuisce gradualmente la copertura nera
        screen.blit(fade_surface, (0, 0))  # Applica il livello di dissolvenza
        pygame.display.update()
        clock.tick(60)  # Sincronizza con il frame rate

canoa_x, canoa_y = 500, 380
is_on_canoa = False
mostro_volante_alive = True

while running:
    for event in pygame.event.get():
        if event.type == pygame.USEREVENT:  # Loop traccia se finisce
            pygame.mixer.music.play(loops=-1)

    keys = pygame.key.get_pressed()

    key_to_background = {
        pygame.K_0: (0, 100, 400),  # Giungla
        pygame.K_1: (1, None, None),  # Giungla1
        pygame.K_2: (2, None, None),  # Sentiero
        pygame.K_3: (3, None, None),  # Casa
        pygame.K_4: (4, None, None),  # Casa1
        pygame.K_5: (5, None, None),  # Test5
        pygame.K_6: (6, None, None),  # Rifugio
        pygame.K_7: (7, None, None),  # Tempio
        pygame.K_8: (8, None, None),  # Tempio1
        pygame.K_9: (9, None, None),  # Tempio2
        pygame.K_F1: (10, None, None),  # Regno Fuoco
        pygame.K_F2: (11, None, None),  # Tempio3
        pygame.K_F3: (12, None, None),  # Rifugio2
        pygame.K_F4: (13, None, None),  # Villaggio Fiume
        pygame.K_F5: (14, None, None),  # Fiume1
        pygame.K_F6: (15, None, None),  # Fiume2
        pygame.K_F7: (16, None, None),  # Fiume3
        pygame.K_F8: (17, None, None),  # Fiume3
        pygame.K_F9: (18, None, None),  # Cielo
        pygame.K_F10: (19, None, None),  # Cielo1
        pygame.K_F11: (20, None, None),  # Cielo2
        pygame.K_F12: (21, None, None),  # Cielo3
        pygame.K_q: (22, None, None),  # Cielo4
        pygame.K_w: (23, None, None),  # Cielo5
    }

    for key, (background, x, y) in key_to_background.items():
        if keys[key]:
            current_background = background
            jonny_x, jonny_y = (x, y) if x is not None and y is not None else (jonny_x, jonny_y)
            break

    screen.blit(background_images[current_background], (0, 0))

    if current_background == 3 and nemico["alive"]:
        screen.blit(nemico_spara, (nemico["x"], nemico["y"]))
        draw_speech_bubble("These diamonds are mine!", nemico["x"], nemico["y"], pygame.font.Font(None, 27))

        # Spara ogni 2 secondi circa (solo se non ha già sparato di recente)
        if "nemico_last_shot" not in nemico or pygame.time.get_ticks() - nemico.get("nemico_last_shot", 0) > 2000:
            # Fai partire il proiettile leggermente più in alto (altezza petto)
            nemico["bullets"].append({"x": nemico["x"], "y": nemico["y"] + 30})
            nemico["nemico_last_shot"] = pygame.time.get_ticks()

        jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)
        for bullet in nemico["bullets"][:]:
            bullet["x"] += nemico_bullet_velocity
            # Disegna il proiettile solo come sprite, non come rettangolo lungo
            screen.blit(enemy_bullet_image, (bullet["x"], bullet["y"]))

            bullet_rect = pygame.Rect(bullet["x"], bullet["y"], 5, 5)
            if jonny_rect.colliderect(bullet_rect):
                life -= 10
                nemico["bullets"].remove(bullet)
                if life <= 0:
                    game_over()
            elif bullet["x"] < 0:  # Rimuove il proiettile se esce dallo schermo
                nemico["bullets"].remove(bullet)

        # Blocca i proiettili di Jonny dal colpire il nemico se non siamo nel background 3
        for bullet in bullets[:]:
            bullet_rect = pygame.Rect(bullet["x"], bullet["y"], 5, 5)
            nemico_rect = pygame.Rect(nemico["x"], nemico["y"], 80, 100)
            if nemico_rect.colliderect(bullet_rect):
                bullets.remove(bullet)
                nemico["alive"] = False

    showing_scene5 = False

    if current_background == 7:
        if "entry_time" not in globals():
            entry_time = pygame.time.get_ticks()  # Memorizza il tempo di ingresso

        attack_delay_time = 3000  # Ritardo in millisecondi (3 secondi)

        for pipistrello in pipistrelli:
            if not pipistrello["alive"]:
                continue

            # Alterna immagine del pipistrello
            pipistrello_image = mostro_pipistrello_destra if pygame.time.get_ticks() % 400 < 200 else mostro_pipistrello_sinistra
            pipistrello_image = pygame.transform.scale(pipistrello_image, (80, 80))  # Aumenta la dimensione

            # Gestione attacco
            if not pipistrello["attacking"] and pygame.time.get_ticks() >= pipistrello["attack_timer"]:
                pipistrello["attacking"] = True
                pipistrello["speed"] = 2

            if pipistrello["attacking"]:
                pipistrello["x"] -= pipistrello["speed"]
                pipistrello["y"] += pipistrello["speed"]
                pipistrello["speed"] += 0.5  # Accelera mentre scende

                jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)
                pipistrello_rect = pygame.Rect(pipistrello["x"], pipistrello["y"], 60, 60)

                # Collisione con Jonny
                if jonny_rect.colliderect(pipistrello_rect):
                    life -= 10
                    pipistrello.update({
                        "x": random.randint(WINDOW_WIDTH // 2, WINDOW_WIDTH - 60),
                        "y": random.randint(50, 150),
                        "attacking": False,
                        "attack_timer": pygame.time.get_ticks() + 2000
                    })
                    if life <= 0:
                        game_over()

                # Ripristina pipistrello se esce dallo schermo
                if pipistrello["y"] > WINDOW_HEIGHT:
                    pipistrello.update({
                        "x": random.randint(WINDOW_WIDTH // 2, WINDOW_WIDTH - 60),
                        "y": random.randint(50, 150),
                        "attacking": False,
                        "attack_timer": pygame.time.get_ticks() + 2000
                    })

            # Rimuove pipistrello se colpito
            if (keys[pygame.K_s] or keys[pygame.K_k]) and jonny_rect.colliderect(pipistrello_rect):
                pipistrello["alive"] = False

            # Disegna il pipistrello
            screen.blit(pipistrello_image, (pipistrello["x"], pipistrello["y"]))

        for treasure4 in treasures4:
            treasure["x"] = WINDOW_WIDTH // 2 - 20  # Posiziona il tesoro a 1/4 della larghezza dello schermo
            treasure["y"] = WINDOW_HEIGHT // 2 - 50
            screen.blit(tesoro4_image, (treasure["x"], treasure["y"]))
            if abs(jonny_x - treasure["x"]) < 50 and abs(jonny_y - treasure["y"]) < 50:
                    treasure["collected"] = True
                    score += 100
                    jonny_treasure_sound.stop()
                    jonny_treasure_sound.play()

                    # Attiva il tremore dello schermo
                    shake_screen = True
                    shake_start_time = pygame.time.get_ticks()

                    # Avvia la caduta delle rocce
                    rocks_falling = True
                    rock_fall_start_time = pygame.time.get_ticks()
       
        # Effetto tremore dello schermo e rocce in caduta
        if shake_screen and current_background == 7:
                offset_x = random.randint(-shake_intensity, shake_intensity)
                offset_y = random.randint(-shake_intensity, shake_intensity)
                screen.blit(background_images[current_background], (offset_x, offset_y))  # Tremore dello sfondo
        else:
            shake_screen = False

        if rocks_falling:
            current_time = pygame.time.get_ticks()
            if current_time - last_rock_spawn_time > rock_spawn_interval:
                last_rock_spawn_time = current_time
                falling_rocks.append({"x": random.randint(0, WINDOW_WIDTH - 80), "y": -40, "dy": 2})

        for rock in falling_rocks[:]:
            rock["y"] += rock["dy"]
            screen.blit(rocks_image, (rock["x"], rock["y"]))

        for bullet in nemico["bullets"]:
            screen.blit(enemy_bullet_image, (bullet["x"], bullet["y"]))
            bullet_rect = pygame.Rect(bullet["x"], bullet["y"], 5, 5)  # Rettangolo del proiettile (dimensioni proiettile)
            if jonny_rect.colliderect(bullet_rect):  # Verifica sovrapposizione dei rettangoli
                life -= 10  # Jonny subisce danni
                nemico["bullets"].remove(bullet)  # Rimuove il proiettile
                if life <= 0:
                    game_over()

        if jonny_x > WINDOW_WIDTH - 120 and not showing_scene5:
            showing_scene5 = True  # Segnala che stiamo mostrando Scena5

            scena5_path = os.path.join(BACKGROUND_PATH, "Scena5.png")
            if os.path.exists(scena5_path):
               scena5_image = load_image(scena5_path, (WINDOW_WIDTH, WINDOW_HEIGHT))

               smooth_transition_to_background(scena5_image, screen, clock, duration=2)

               screen.blit(scena5_image, (0, 0))
               pygame.display.update()

               # Narrazione breve per Scena5
               font = pygame.font.Font(None, 36)  # Font per il testo della narrazione
               text_color = (255, 223, 0)  # Giallo
               border_color = (0, 0, 0)  # Bordo nero per il testo

               narration_lines = [
                   "Deep in the jungle, shadows play,",
                   "A golden glow guides the way.",
                   "Three symbols bright, a hidden key,",
                   "Unravel the light, and you shall see."
               ]

               y_position = 100  # Posizione verticale del testo
               completed_lines = []

               for line in narration_lines:
                   displayed_text = ""

                   for i in range(0, len(line), 2):
                       displayed_text += line[i:i+2]

                       screen.blit(scena5_image, (0, 0))

                       temp_y_position = 100
                       for completed_line in completed_lines:
                           completed_surface = font.render(completed_line, True, border_color)
                           screen.blit(completed_surface, (WINDOW_WIDTH // 2 - completed_surface.get_width() // 2 - 2, temp_y_position - 2))  # Bordo alto-sinistra
                           screen.blit(completed_surface, (WINDOW_WIDTH // 2 - completed_surface.get_width() // 2 + 2, temp_y_position - 2))  # Bordo alto-destra
                           screen.blit(completed_surface, (WINDOW_WIDTH // 2 - completed_surface.get_width() // 2 - 2, temp_y_position + 2))  # Bordo basso-sinistra
                           screen.blit(completed_surface, (WINDOW_WIDTH // 2 - completed_surface.get_width() // 2 + 2, temp_y_position + 2))  # Bordo basso-destra
                           completed_surface = font.render(completed_line, True, text_color)
                           screen.blit(completed_surface, (WINDOW_WIDTH // 2 - completed_surface.get_width() // 2, temp_y_position))
                           temp_y_position += 40

                        # Disegna la riga corrente in fase di scrittura
                       text_surface = font.render(displayed_text, True, border_color)
                       screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 - 2, y_position - 2))  # Bordo alto-sinistra
                       screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 + 2, y_position - 2))  # Bordo alto-destra
                       screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 - 2, y_position + 2))  # Bordo basso-sinistra
                       screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 + 2, y_position + 2))  # Bordo basso-destra


                       # Disegna il testo principale in verde chiaro
                       text_surface = font.render(displayed_text, True, text_color)
                       screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2, y_position))

                       pygame.display.update()
                       pygame.time.delay(100)

                   completed_lines.append(line)  # Aggiunge la riga completata alla lista
                   y_position += 40 
               pygame.time.delay(3000)

            current_background = 8
            jonny_x = 50  # Reset position for the new background
            showing_scene5 = False  # Reset state

    if current_background == 8:
        # Initialize variables if not already defined
        if "letters" not in globals():
            letters = random.sample(["S", "U", "N", "C", "D"], 5)
            letter_positions = [
                (WINDOW_WIDTH // 2 - 250 + i * 120, WINDOW_HEIGHT // 2)
                for i in range(len(letters))
            ]
            collected_letters = []
            errors = 0
            arrows = []
            light_active = False
            light_alpha = 0
            light_height = 0

            # Resize letter images and arrows
            for letter in letters:
                letter_images[letter] = pygame.transform.scale(letter_images[letter], (80, 80))
            arrow_image = pygame.transform.scale(freccia_destra, (70, 70))

        # Handle letter collection
        jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)
        for i, letter in enumerate(letters[:]):
            letter_rect = pygame.Rect(letter_positions[i][0], letter_positions[i][1], 80, 80)
            if jonny_rect.colliderect(letter_rect):
                collected_letters.append(letter)
                letters.pop(i)
                letter_positions.pop(i)
                break
            else:
                screen.blit(letter_images[letter], letter_positions[i])

        # Display collected word
        font = pygame.font.Font(None, 74)
        collected_word = "".join(collected_letters)

        if collected_word == "SUN":
            draw_text(collected_word, font, (0, 255, 0), WINDOW_WIDTH // 2 - 100, 50)
            if not light_active:
                light_active = True
                light_alpha = 0
                light_height = 0
        elif len(collected_word) > 0 and not "SUN".startswith(collected_word):
            errors += 1
            if errors >= 3:
                # Spawn arrows after 3 errors
                arrows = [
                    {"x": random.randint(50, WINDOW_WIDTH - 50), "y": random.randint(-200, -50), "dy": 8, "image": arrow_image}
                    for _ in range(10)
                ]
                errors = 0
            collected_letters.clear()
            letters = random.sample(["S", "U", "N", "C", "D"], 5)
            letter_positions = [
                (WINDOW_WIDTH // 2 - 250 + i * 120, WINDOW_HEIGHT // 2)
                for i in range(len(letters))
            ]
            draw_text("RESET", font, (255, 0, 0), WINDOW_WIDTH // 2 - 100, 50)
        else:
            draw_text(collected_word, font, (255, 255, 255), WINDOW_WIDTH // 2 - 100, 50)

        # Handle arrow movement and collision
        for arrow in arrows[:]:
            arrow["y"] += arrow["dy"]
            screen.blit(arrow["image"], (arrow["x"], arrow["y"]))
            arrow_rect = pygame.Rect(arrow["x"], arrow["y"], 70, 70)
            if jonny_rect.colliderect(arrow_rect):
                life -= 10
                arrows.remove(arrow)
                if life <= 0:
                    game_over()
            elif arrow["y"] > WINDOW_HEIGHT:
                arrows.remove(arrow)

        # Handle light beam activation
        if light_active:
            light_alpha = min(light_alpha + 5, 150)  # Gradually increase light opacity
            light_height = min(light_height + 10, WINDOW_HEIGHT)  # Gradually increase light height

            # Draw light beam
            light_surface = pygame.Surface((200, light_height), pygame.SRCALPHA)
            light_surface.fill((255, 255, 0, light_alpha))
            light_x = WINDOW_WIDTH // 2 - 100
            light_y = 0
            screen.blit(light_surface, (light_x, light_y))

            # Check if Jonny enters the light beam
            light_rect = pygame.Rect(light_x, light_y, 200, light_height)
            if light_height >= WINDOW_HEIGHT and jonny_rect.colliderect(light_rect):
                jonny_y = max(jonny_y - 5, -100)  # Lift Jonny upwards
                if jonny_y <= -100:  # Teleport Jonny when he exits the screen
                    pygame.time.delay(500)
                    current_background = 9
                    light_active = False
                    collected_letters.clear()
                    # Reset Jonny's position and state for background 9
                    jonny_x = 100
                    jonny_y = 400
                    is_jumping = False
                    jump_count = 15
                    # Add a short invulnerability or delay before boss can attack
                    if "materializing_phase" in globals():
                        materializing_phase = 0
                    if "materialization_start_time" in globals():
                        materialization_start_time = 0
                    if "speech_start_time" in globals():
                        speech_start_time = 0

    if current_background == 2:  # Terzo background (Sentiero)
        # Gestione animazione camminata
        frame_counter += 1
        if frame_counter >= frame_delay:
            frame_counter = 0
            frame_index = (frame_index + 1) % len(jonny_sentiero_frames)

        # Movimento orizzontale
        if keys[pygame.K_LEFT]:
            if jonny_x > 0:
                jonny_x = max(0, jonny_x - velocity)
            current_image = jonny_cammina_frames[frame_index]
        elif keys[pygame.K_RIGHT]:
            jonny_x = min(WINDOW_WIDTH - 80, jonny_x + velocity)
            current_image = jonny_cammina_frames[frame_index]
        else:
            current_image = jonny_fermo

        # Movimento verticale (UP/DOWN) solo in questo background
        # Jonny può salire solo fino a metà finestra, poi è bloccato
        upper_limit = WINDOW_HEIGHT // 2
        if keys[pygame.K_UP]:
            if jonny_y > upper_limit:
                jonny_y = max(upper_limit, jonny_y - 3)
                current_image = jonny_sentiero_frames[frame_index]
        if keys[pygame.K_DOWN]:
            jonny_y = min(480 - 100, jonny_y + 3)
            current_image = jonny_sentiero_frames[frame_index]

        # Salto (sprite Jonny_Salta)
        if is_jumping:
            current_image = jonny_salta

        # Spara
        if keys[pygame.K_a]:
            current_image = jonny_spara
        # Frusta
        if keys[pygame.K_s]:
            current_image = jonny_frusta

        # Limita il movimento verticale superiore e inferiore
        jonny_y = max(upper_limit, min(480 - 100, jonny_y))

        # Controllo collisione con la casa
        house_center_x = WINDOW_WIDTH // 2
        house_width = 150
        house_top_y = 250
        house_bottom_y = 450
        if house_center_x - house_width // 2 <= jonny_x <= house_center_x + house_width // 2 and \
           house_top_y <= jonny_y <= house_bottom_y:
            # Azione specifica se Jonny entra nella casa (aggiungi logica qui)
            pass

            current_background = 3
            jonny_x, jonny_y = 100, 400
            font = pygame.font.Font(None, 36)  # Font per il testo
            story = "Through the jungle, Jonny pressed on,\nuntil a wooden house appeared at dawn.\nIs someone inside, where the sun hasn’t shone?"
            fade_in_image(scena2_image, screen, clock, duration=3)  # Dissolvenza dell'immagine
            y_position = 100  # Posizione del testo sotto l'immagine
            x_position = 150  # Sposta il testo più verso destra

            def draw_text_with_border(screen, text, font, text_color, border_color, x, y):
                offsets = [(-2, -2), (2, -2), (-2, 2), (2, 2)]  # Spostamenti per il bordo
                for dx, dy in offsets:
                    border_surface = font.render(text, True, border_color)
                    screen.blit(border_surface, (x + dx, y + dy))
                text_surface = font.render(text, True, text_color)
                screen.blit(text_surface, (x, y))

            skip = False
            for line in story.split("\n"):
                displayed_text = ""  # Testo progressivo
                for char in line:
                    for event in pygame.event.get():
                        if event.type == pygame.KEYDOWN and event.key == pygame.K_RETURN:
                            skip = True
                            break
                    if skip:
                        break
                    displayed_text += char  # Aggiungi una lettera alla volta
                    draw_text_with_border(screen, displayed_text, font, (144, 238, 144), (0, 0, 0), x_position, y_position)
                    pygame.display.update()  # Aggiorna lo schermo per ogni lettera
                    pygame.time.delay(50)  # Ritardo tra le lettere
                if skip:
                    break
                y_position += 40  # Sposta il testo verso il basso per la riga successiva

            if not skip:
                pygame.time.delay(1000)  # Breve pausa prima di continuare il gioco
            screen.blit(current_image, (jonny_x, jonny_y))

    if current_background != 2:  # Escludi il terzo background
        if is_on_canoa:
            current_image = jonny_rema
            # Blocca il salto quando Jonny è sulla canoa
            is_jumping = False
        elif current_background in [18, 19, 20, 21, 22]:
            current_image = jonny_deltaplano_image
            
            # Blocca il salto quando Jonny è sul deltaplano
            is_jumping = False

            # Movimento del deltaplano
            deltaplano_moving = False
            if keys[pygame.K_LEFT]:
                jonny_x = max(0, jonny_x - velocity)
                deltaplano_moving = True
                # Non permettere mai di cambiare background andando a sinistra
            if keys[pygame.K_RIGHT]:
                # Blocca Jonny al bordo destro nel background 17 per evitare transizione automatica
                if current_background == 17:
                    # Limita Jonny a tre quarti della finestra (ponte non arriva a tutto lo schermo)
                    max_bridge_x = int(WINDOW_WIDTH * 0.65)
                    if jonny_x < max_bridge_x:
                        jonny_x = min(max_bridge_x, jonny_x + velocity)
                    else:
                        jonny_x = max_bridge_x
                else:
                    jonny_x = min(WINDOW_WIDTH - 80, jonny_x + velocity)
                deltaplano_moving = True
            if keys[pygame.K_UP]:
                jonny_y = max(-100, jonny_y - velocity)
                deltaplano_moving = True
            if keys[pygame.K_DOWN]:
                jonny_y = min(WINDOW_HEIGHT, jonny_y + velocity)
                deltaplano_moving = True

            # Cambia immagine se Jonny si muove col deltaplano
            if deltaplano_moving:
                current_image = jonny_deltaplano_move_image
            else:
                current_image = jonny_deltaplano_image

            # Transizioni tra i background del cielo
            if current_background == 18 and jonny_y > WINDOW_HEIGHT:
                current_background = 19
                jonny_y = -100
            elif current_background == 19 and jonny_y > WINDOW_HEIGHT:
                current_background = 20
                jonny_y = -100
        else:
            # Gestione animazioni di Jonny
            if is_jumping and keys[pygame.K_a]:
                current_image = jonny_salta_spara
            elif is_jumping:
                current_image = jonny_salta
            elif keys[pygame.K_s]:
                current_image = jonny_frusta
            elif keys[pygame.K_a]:
                current_image = jonny_spara
            elif keys[pygame.K_LEFT] or keys[pygame.K_RIGHT]:
                frame_counter += 1
                if frame_counter >= frame_delay:
                    frame_counter = 0
                    frame_index = (frame_index + 1) % len(jonny_cammina_frames)
                current_image = jonny_cammina_frames[frame_index]
            else:
                current_image = jonny_fermo

        screen.blit(current_image, (jonny_x, jonny_y))

    # Movimento orizzontale e transizioni tra background
    if keys[pygame.K_RIGHT]:
        jonny_x += velocity

        # Blocca Jonny a metà schermo nel background 9
        if current_background == 9 and jonny_x > WINDOW_WIDTH // 2.5:
            jonny_x = WINDOW_WIDTH // 2.5

        # Blocca Jonny al bordo destro nel background 17 per evitare transizione automatica
        elif current_background == 17:
            max_bridge_x = int(WINDOW_WIDTH * 0.65)
            if jonny_x > max_bridge_x:
                jonny_x = max_bridge_x

        # Blocca Jonny al bordo destro nel background 6 (NO cambio background)
        elif current_background == 6 and jonny_x > WINDOW_WIDTH - 80:
            jonny_x = WINDOW_WIDTH - 80

        # Blocca Jonny al bordo destro nel background 8 finché non prende la reliquia (tesoro4)
        elif current_background == 8 and not treasures4[0]["collected"] and jonny_x > WINDOW_WIDTH - 80:
            jonny_x = WINDOW_WIDTH - 80

        # Blocca avanzamento su background 5 finché il golem è vivo
        elif current_background == 5 and golem_data["alive"] and jonny_x > WINDOW_WIDTH - 80:
            jonny_x = WINDOW_WIDTH - 80

        # Blocca avanzamento su background 8 finché non si completa il teletrasporto
        elif current_background == 8 and jonny_x > WINDOW_WIDTH - 80:
            jonny_x = WINDOW_WIDTH - 80

        # Blocca avanzamento su background 4 finché il duello_indiano1 è vivo
        elif current_background == 4 and duello_indiano1["alive"] and jonny_x > WINDOW_WIDTH - 80:
            jonny_x = WINDOW_WIDTH - 80

        # Permetti a Jonny di avanzare fino a 3/4 della finestra, poi blocca
        elif current_background == 22 and not treasures10[0]["collected"] and jonny_x > int(WINDOW_WIDTH * 0.75):
            jonny_x = int(WINDOW_WIDTH * 0.75)

        # Blocca Jonny al bordo destro nel background 11
        elif current_background == 11 and jonny_x > WINDOW_WIDTH - 80:
            jonny_x = WINDOW_WIDTH - 80

        # Permetti il passaggio dal background 4 al 5 solo se il duello_indiano1 è sconfitto
        elif current_background == 4 and not duello_indiano1["alive"] and jonny_x > WINDOW_WIDTH - 80:
            current_background = 5
            jonny_x = 100
            jonny_y = 400

        # --- Credits e ritorno al menu dopo background 23 ---
        elif current_background == 23 and jonny_x > WINDOW_WIDTH - 80:
            # Mostra l'immagine dei credits
            credits_image_path = os.path.join(BACKGROUND_PATH, "Credits.png")
            if os.path.exists(credits_image_path):
                credits_image = load_image(credits_image_path, (WINDOW_WIDTH, WINDOW_HEIGHT))
                screen.blit(credits_image, (0, 0))
                show_final_credits_on_image(screen, credits_image)

            # Torna al menu iniziale
            restart_game()
            show_start_screen()
            show_intro_scene()
            current_background = 0
            jonny_x, jonny_y = 100, 400

        # Passaggi tra background speciali (canoa, ponte, ecc.)
        elif jonny_x > WINDOW_WIDTH - 80:
            if current_background == 14 and is_on_canoa:
                current_background = 15
                canoa_x = 100
                jonny_x = canoa_x + 65
                jonny_y = canoa_y - 20
            elif current_background == 15 and is_on_canoa:
                current_background = 16
                canoa_x = 100
                jonny_x = canoa_x + 65
                jonny_y = canoa_y - 20
            elif current_background == 17:
                jonny_x = WINDOW_WIDTH - 80  # Non permettere la transizione automatica dal 17 al 18
            else:
                current_background = (current_background + 1) % len(background_images)
                jonny_x = 100

    # Disabilita il movimento a sinistra tra i background: Jonny non può mai tornare indietro
    if keys[pygame.K_LEFT]:
        jonny_x -= velocity
        if jonny_x < 0:
            jonny_x = 0  # Blocca Jonny al bordo sinistro, senza cambiare background

    if current_background == 3:  # Quando Jonny è nel background "Casa"
        if jonny_x >= WINDOW_WIDTH - 80:  # Verifica se Jonny ha raggiunto il bordo destro dello schermo
            current_background = 4  # Cambia al background "Casa1"
            jonny_x, jonny_y = 100, 400  # Posiziona Jonny all'inizio di Casa1


    if current_background == 6:
        # Disegna Jana con l'immagine appropriata
        jana_image_to_draw = jana_profilo_image if jana_data["image"] == "profilo" else jana_image
        screen.blit(jana_image_to_draw, (jana_data["x"], jana_data["y"] - (4 if jana_data["image"] == "profilo" else 10)))

        # Mostra il messaggio iniziale di Jana se non è stata ancora interagita
        if not jana_data["interacted"] and abs(jonny_x - jana_data["x"]) >= 100:
            font = pygame.font.Font(None, 28)
            draw_speech_bubble(
                jana_data["message"],
                jana_data["x"] + 50,  # Sposta la nuvoletta più a destra
                jana_data["y"],
                font,
                bubble_width=80,  # Riduci la larghezza
                bubble_height=40   # Altezza opzionale
            )

        # Interazione con Jana
        if abs(jonny_x - jana_data["x"]) < 100 and abs(jonny_y - jana_data["y"]) < 100:
            jana_data["image"] = "profilo"  # Cambia immagine a "profilo"
            font = pygame.font.Font(None, 28)
            draw_speech_bubble(
                "Take the relic, follow the sun, and it’ll guide you there",
                jana_data["x"],
                jana_data["y"] - 20,
                font,
                bubble_width=510
            )
            if not jana_data["interacted"]:  # Prima interazione
                scena4_image = load_image(os.path.join(BACKGROUND_PATH, "Scena4.png"), (WINDOW_WIDTH, WINDOW_HEIGHT))  # Carica Scena4
                screen.blit(scena4_image, (0, 0))  # Mostra Scena4
                pygame.display.update()
                pygame.time.delay(1000)  # Breve pausa per transizione

                # Narrazione
                narration_lines = [
                    "Jonny, moving deeper into the jungle,",
                    "meets Princess Jana, her plea clear and humble.",
                    "Her father, the one who sent his best to fight,",
                    "is trapped in the temple, hidden from the light."
                ]
                font = pygame.font.Font(None, 36)
                text_color = (0, 255, 0)  # Verde
                border_color = (0, 0, 0)  # Nero (per i bordi)
                y = WINDOW_HEIGHT  # Inizia dal fondo dello schermo
                line_spacing = 40  # Spaziatura tra le righe
                speed = 30

                while y > -len(narration_lines) * line_spacing:
                    for event in pygame.event.get():
                        if event.type == pygame.QUIT:
                            quit_game()
                        if event.type == pygame.KEYDOWN and event.key == pygame.K_RETURN:
                            y = -len(narration_lines) * line_spacing
                    screen.blit(scena4_image, (0, 0))  # Ridisegna l'immagine di sfondo
                    for i, line in enumerate(narration_lines):
                        line_y = y + i * line_spacing
                        for dx, dy in [(-2, -2), (2, -2), (-2, 2), (2, 2)]:
                            border_surface = font.render(line, True, border_color)
                            screen.blit(border_surface, (100 + dx, line_y + dy))
                        text_surface = font.render(line, True, text_color)
                        screen.blit(text_surface, (100, line_y))
                    pygame.display.update()  # Aggiorna lo schermo
                    pygame.time.delay(speed)  # Velocità dello scrolling
                    y -= 2  # Muovi il testo verso l'alto

                jana_data["interacted"] = True  # Segna l'interazione come completata
        else:
            jana_data["image"] = "normal"  # Torna all'immagine normale

        # Gestione dei tesori
        for treasure3 in treasures3:
            if not treasure3["collected"]:
                screen.blit(tesoro3_image, (treasure3["x"], treasure3["y"]))  # Disegna il tesoro
                if abs(jonny_x - treasure3["x"]) < 50 and abs(jonny_y - treasure3["y"]) < 50:
                    treasure3["collected"] = True  # Segna il tesoro come raccolto
                    score += 50  # Incrementa il punteggio di Jonny

                    # Effetto speciale per un tesoro specifico
                    if treasure3["x"] == 550 and treasure3["y"] == 200:
                        for angle in range(0, 360, 10):  # Ruota Jonny
                            rotated_jonny = pygame.transform.rotate(jonny_fermo, angle)  # Ruota l'immagine di Jonny
                            screen.blit(background_images[current_background], (0, 0))  # Disegna il background corrente
                            jonny_rect = rotated_jonny.get_rect(center=(WINDOW_WIDTH // 2, WINDOW_HEIGHT // 2))  # Centra Jonny
                            screen.blit(rotated_jonny, jonny_rect.topleft)  # Disegna Jonny ruotato
                            pygame.display.update()  # Aggiorna lo schermo
                            clock.tick(30)  # Limita il frame rate

                        current_background = 7
                        jonny_x, jonny_y = 100, 500

    if current_background == 5:
        # Mostra la legenda3 in alto a destra
        legenda3_width, legenda3_height = 180, 120
        legenda3_x = WINDOW_WIDTH - legenda3_width - 20
        legenda3_y = 20
        screen.blit(legenda3_image, (legenda3_x, legenda3_y))

        for treasure2 in treasures2:
            if not treasure2["collected"]:
                screen.blit(tesoro2_image, (treasure2["x"], treasure2["y"]))
                if abs(jonny_x - treasure2["x"]) < 50 and abs(jonny_y - treasure2["y"]) < 50:
                    treasure2["collected"] = True
                    score += 50
                    if all(t["collected"] for t in treasures2):
                        golem_data["alive"] = True

    if golem_data["alive"]:
        distance_to_jonny = abs(jonny_x - golem_data["x"])
        golem_rect = pygame.Rect(golem_data["x"], golem_data["y"], 200, 300)
        jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)

        # Il Golem attacca solo se Jonny è abbastanza vicino
        if distance_to_jonny < 150:
            golem_data["attacking"] = True
        else:
            golem_data["attacking"] = False

        if golem_data["attacking"]:
            screen.blit(golem_attacca, (golem_data["x"], golem_data["y"]))
            current_time = pygame.time.get_ticks()
            # Attacco ogni 800ms
            if current_time - golem_data.get("attack_timer", 0) > 800:
                if jonny_rect.colliderect(golem_rect):
                    golem_attack_sound.stop()
                    golem_attack_sound.play()
                    golem_mid_y = golem_data["y"] + 150
                    jonny_bottom_y = jonny_y + 100
                    # Jonny schiva SEMPRE se è in volo (cioè sta saltando, anche in discesa)
                    if is_jumping:
                        golem_data["attack_timer"] = current_time
                    else:
                        # Jonny subisce il colpo
                        life -= 20
                        golem_data["attack_timer"] = current_time
                        if life <= 0:
                            game_over()
                        # Tremore schermo solo se colpito
                        for _ in range(10):
                            offset_x = random.randint(-10, 10)
                            offset_y = random.randint(-10, 10)
                            screen.blit(background_images[current_background], (offset_x, offset_y))
                            screen.blit(jonny_fermo, (jonny_x + offset_x, jonny_y + offset_y))
                            screen.blit(golem_attacca, (golem_data["x"] + offset_x, golem_data["y"] + offset_y))
                            pygame.display.update()
                            clock.tick(60)
        else:
            golem_data["frame_counter"] += 1
            if golem_data["frame_counter"] >= golem_data["frame_delay"]:
                golem_data["frame_counter"] = 0
                golem_data["current_frame"] = 1 - golem_data["current_frame"]
            current_golem_image = golem_cammina if golem_data["current_frame"] == 0 else golem_cammina1
            screen.blit(current_golem_image, (golem_data["x"], golem_data["y"]))

        # Barra della vita del Golem
        golem_bar_width = 200
        golem_bar_height = 10
        golem_bar_x = golem_data["x"]
        golem_bar_y = golem_data["y"] - 20
        current_health_width = max(0, int(golem_bar_width * golem_data["life"] / 100))
        pygame.draw.rect(screen, (255, 0, 0), (golem_bar_x, golem_bar_y, golem_bar_width, golem_bar_height))
        pygame.draw.rect(screen, (0, 255, 0), (golem_bar_x, golem_bar_y, current_health_width, golem_bar_height))

        # Scritta "GOLEM" centrata sopra la barra della vita
        font = pygame.font.Font(None, 28)
        golem_text = font.render("GOLEM", True, (128, 128, 128))
        golem_text_rect = golem_text.get_rect(center=(golem_bar_x + golem_bar_width // 2, golem_bar_y - 15))
        for dx, dy in [(-2, 0), (2, 0), (0, -2), (0, 2)]:
            border_text = font.render("GOLEM", True, (0, 0, 0))
            screen.blit(border_text, (golem_text_rect.x + dx, golem_text_rect.y + dy))
        screen.blit(golem_text, golem_text_rect)

        # Movimento del Golem: avanti e indietro tra x=100 e x=WINDOW_WIDTH-300, senza inseguire Jonny
        golem_data["speed"] = 2  # Velocità più lenta
        golem_data["x"] += golem_data["direction"] * golem_data["speed"]
        if golem_data["x"] <= 100:
            golem_data["x"] = 100
            golem_data["direction"] = 1
        elif golem_data["x"] >= WINDOW_WIDTH - 300:
            golem_data["x"] = WINDOW_WIDTH - 300
            golem_data["direction"] = -1

        # Collisione con i proiettili
        for bullet in bullets[:]:
            bullet_rect = pygame.Rect(bullet["x"], bullet["y"], 5, 5)
            if bullet_rect.colliderect(golem_rect):
                golem_data["life"] -= 2  # Ridotto il danno dei proiettili
                bullets.remove(bullet)

        if golem_data["life"] <= 0:
            golem_data["life"] = 0
            golem_data["alive"] = False
            while golem_data["x"] > -200:
                golem_data["x"] -= 5
                screen.blit(background_images[current_background], (0, 0))
                screen.blit(jonny_fermo, (jonny_x, jonny_y))
                screen.blit(golem_cammina, (golem_data["x"], golem_data["y"]))
                pygame.display.update()
                clock.tick(FPS)

            # Mostra "MISSION COMPLETED"
            font = pygame.font.Font(None, 74)
            def draw_text_with_border(text, font, color, border_color, x, y):
                offsets = [(-2, -2), (2, -2), (-2, 2), (2, 2)]
                for dx, dy in offsets:
                    border_surface = font.render(text, True, border_color)
                    screen.blit(border_surface, (x + dx, y + dy))
                text_surface = font.render(text, True, color)
                screen.blit(text_surface, (x, y))

            draw_text_with_border("MISSION COMPLETED", font, (0, 255, 0), (0, 0, 0), WINDOW_WIDTH // 2 - 250, WINDOW_HEIGHT // 2 - 50)
            pygame.display.update()
            pygame.time.wait(2000)

            # Mostra Scena3
            scena3_image = load_image(os.path.join(BACKGROUND_PATH, "Scena3.png"), (WINDOW_WIDTH, WINDOW_HEIGHT))
            screen.blit(scena3_image, (0, 0))
            pygame.display.update()
            pygame.time.wait(500)

            # Narrazione
            font = pygame.font.Font(None, 36)
            narration_lines = [
                "Jonny moved through the jungle, brave and bold,",
                "defeating the beast, guarding treasures of old.",
                "With the sun as his guide, he pushed on ahead,",
                "toward a village where others needed to be helped."
            ]
            y = WINDOW_HEIGHT
            skip = False  # Flag per sapere se l'utente vuole skippare
            while y > -len(narration_lines) * 40:
                for event in pygame.event.get():
                    if event.type == pygame.QUIT:
                        quit_game()
                    if event.type == pygame.KEYDOWN and event.key == pygame.K_RETURN:
                        skip = True
                        break
                if skip:
                    break
                screen.blit(scena3_image, (0, 0))
                for i, line in enumerate(narration_lines):
                    draw_text_with_border(line, font, (0, 255, 0), (0, 0, 0), WINDOW_WIDTH // 2 - 200, y + i * 40)
                pygame.display.update()
                pygame.time.delay(30)
                y -= 2

            if skip:
                # Mostra immediatamente tutto il testo se SPACE è premuto
                screen.blit(scena3_image, (0, 0))
                for i, line in enumerate(narration_lines):
                    draw_text_with_border(line, font, (0, 255, 0), (0, 0, 0), WINDOW_WIDTH // 2 - 200, y + i * 40 + i * 40)
                pygame.display.update()

            life = 100  # Ripristina la vita di Jonny

    if not golem_data["alive"] and jonny_x > WINDOW_WIDTH - 80:
        smooth_transition_to_background(background_images[6], screen, clock, duration=2)
        current_background = 6
        jonny_x, jonny_y = 50, 400
        
    # Reset duello_indiano1 life when Jonny enters background 4
    if "duello_indiano1_last_bg" not in globals():
        duello_indiano1_last_bg = None
    if current_background == 4 and duello_indiano1_last_bg != 4:
        duello_indiano1["life"] = 100
        duello_indiano1["alive"] = True
        duello_indiano1["attacking"] = False
        duello_indiano1["frame_index"] = 0
        duello_indiano1["frame_counter"] = 0
        duello_indiano1_last_bg = 4
    elif current_background != 4:
        duello_indiano1_last_bg = current_background

    if current_background == 4:
        legenda2_width, legenda2_height = 180, 120
        legenda2_x = WINDOW_WIDTH - legenda2_width - 20
        legenda2_y = 20
        screen.blit(legenda2_image, (legenda2_x, legenda2_y))
        screen.blit(amico_indiano_image, (amico_indiano_data["x"], amico_indiano_data["y"]))
        duello_indiano1["x"] += duello_indiano1["direction"] * (duello_indiano1["speed"] * 2)  # Aumenta la velocità
        # Permetti a duello_indiano1 di muoversi su tutta la larghezza della finestra
        if duello_indiano1["x"] < 0 or duello_indiano1["x"] > WINDOW_WIDTH - duello_indiano1["width"]:
            duello_indiano1["direction"] *= -1  # Cambia direzione
            # Correggi la posizione se va fuori dallo schermo
            duello_indiano1["x"] = max(0, min(WINDOW_WIDTH - duello_indiano1["width"], duello_indiano1["x"]))
        if duello_indiano1["alive"]:
            if duello_indiano1["attacking"]:
                screen.blit(duello_indiano2_image, (duello_indiano1["x"], duello_indiano1["y"]))  # Usa l'immagine di attacco
                jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)  # Rettangolo di Jonny
                duello_indiano1_rect = pygame.Rect(duello_indiano1["x"], duello_indiano1["y"], 80, 100)  # Rettangolo del duellante
                if jonny_rect.colliderect(duello_indiano1_rect):  # Verifica collisione
                    life -= 5  # Riduce la vita di Jonny
                    if life <= 0:
                        game_over()  # Termina il gioco
            else:
                duello_indiano1["frame_counter"] += 1
                if duello_indiano1["frame_counter"] >= duello_indiano1["frame_delay"]:
                    duello_indiano1["frame_counter"] = 0
                    duello_indiano1["frame_index"] = (duello_indiano1["frame_index"] + 1) % len(duello_cammina_frames)
                current_frame = duello_cammina_frames[duello_indiano1["frame_index"]]
                screen.blit(current_frame, (duello_indiano1["x"], duello_indiano1["y"]))
            pygame.draw.rect(screen, (255, 0, 0), (duello_indiano1["x"], duello_indiano1["y"] - 20, 100, 10))  # Sfondo rosso
            pygame.draw.rect(screen, (0, 255, 0), (duello_indiano1["x"], duello_indiano1["y"] - 20, duello_indiano1["life"], 10))  # Vita verde
            if abs(jonny_x - duello_indiano1["x"]) < 100 and not duello_indiano1["attacking"]:
                duello_indiano1["attacking"] = True  # Attiva l'attacco
                attack_timer = pygame.time.get_ticks()  # Memorizza il tempo di attacco
            elif duello_indiano1["attacking"]:
                if pygame.time.get_ticks() - attack_timer > 1000:  # Intervallo di 1 secondo
                    duello_indiano1["attacking"] = False

            for bullet in bullets[:]:
                bullet_rect = pygame.Rect(bullet["x"], bullet["y"], 5, 5)  # Rettangolo del proiettile
                duello_indiano1_rect = pygame.Rect(duello_indiano1["x"], duello_indiano1["y"], duello_indiano1["width"], duello_indiano1["height"])  # Rettangolo del duellante
                if duello_indiano1["alive"] and duello_indiano1_rect.colliderect(bullet_rect):  # Collisione
                    duello_indiano1["life"] -= 3  # Riduce la vita
                    if bullet in bullets:
                        bullets.remove(bullet)  # Rimuove il proiettile
                    if duello_indiano1["life"] <= 0:  # Se la vita scende a 0 o meno
                        duello_indiano1["alive"] = False

        # Il dialogo con Amico_indiano parte solo dopo che duello_indiano1 è stato sconfitto
        if not duello_indiano1["alive"]:
            if abs(jonny_x - amico_indiano_data["x"]) < 100 and abs(jonny_y - amico_indiano_data["y"]) < 100:
                font = pygame.font.Font(None, 28)  # Font per il messaggio
                current_message = amico_indiano_data["messages"][amico_indiano_data["current_message_index"]]
                draw_speech_bubble(current_message, amico_indiano_data["x"], amico_indiano_data["y"], font, bubble_width=400)
                for event in pygame.event.get():  # Assicurati che questo sia all'interno del ciclo principale
                    if event.type == pygame.KEYDOWN and event.key == pygame.K_RETURN:
                        if amico_indiano_data["current_message_index"] < len(amico_indiano_data["messages"]) - 1:
                            amico_indiano_data["current_message_index"] += 1
                        else:
                            amico_indiano_data["interacted"] = True  # Fine del dialogo
    if not is_jumping:
        if keys[pygame.K_SPACE] and not is_on_canoa and current_background not in [18, 19, 20, 21, 22]:
            is_jumping = True
            jump_sound.stop()   # Ferma il suono se già in riproduzione
            jump_sound.play()
    else:
        if jump_count >= -15:
            neg = 1 if jump_count > 0 else -1
            jonny_y -= (jump_count ** 2) * 0.2 * neg
            jump_count -= 1
        else:
            is_jumping = False
            jump_count = 15
    for bullet in bullets[:]:
        bullet["x"] += bullet_velocity
        if bullet["x"] > WINDOW_WIDTH:
            bullets.remove(bullet)
        if snake_alive and abs(bullet["x"] - snake["x"]) < 50 and abs(bullet["y"] - snake["y"]) < 50:
            snake_alive = False
            bullets.remove(bullet)
    for bullet in bullets:
        screen.blit(bullet_image, (bullet["x"], bullet["y"]))
    if keys[pygame.K_a] and len(bullets) < 5 and not is_on_canoa:
        bullets.append({"x": jonny_x + 80, "y": jonny_y + 30})
        jonny_shoot_sound.stop()  # Stop the sound before replaying to avoid overlap
        jonny_shoot_sound.play()
    
    if current_background == 17 and jonny_y > 330:
        jonny_y = 330
    
    if current_background == 2 and jonny_y + 100 > 480:
        jonny_y = 480 - 100
    
    if current_background == 0 and snake_alive:
        snake["x"] += snake["direction"] * 2
        if snake["x"] < 400 or snake["x"] > 700:
            snake["direction"] *= -1
        screen.blit(monster_snake, (snake["x"], snake["y"]))

        if abs(jonny_x - snake["x"]) < 50 and abs(jonny_y - snake["y"]) < 50:
            life -= 5
            if life <= 0:
                game_over()
                pygame.display.update()  # Ensure the screen updates after game over

    if current_background == 0:
        # Mostra la legenda in alto a destra
        legenda_width, legenda_height = 180, 120  # Modifica se vuoi una dimensione diversa
        legenda_x = WINDOW_WIDTH - legenda_width - 20
        legenda_y = 20
        screen.blit(legenda_image, (legenda_x, legenda_y))      

        # Disegna il testo scorrevole dei credits
        draw_scrolling_text()

    for bullet in bullets[:]:
        bullet["x"] += bullet_velocity  # Sposta il proiettile verso destra
        if bullet["x"] > WINDOW_WIDTH:  # Rimuovi il proiettile se esce dallo schermo
            bullets.remove(bullet)
    for rock in rocks[:]:
        rock["x"] += rock["dx"]
        rock["y"] += rock["dy"]
        screen.blit(rock_image, (rock["x"], rock["y"]))
        if rock["y"] > WINDOW_HEIGHT:
            rocks.remove(rock)
    jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)
    for rock in rocks[:]:
        rock_rect = pygame.Rect(rock["x"], rock["y"], 40, 40)
        if jonny_rect.colliderect(rock_rect):
            life -= 10
            rocks.remove(rock)
            if life <= 0:
                game_over()

    for bullet in bullets[:]:
        if current_background == 3 and nemico["alive"]:  # Controlla solo nel background "Casa"
            nemico_rect = pygame.Rect(nemico["x"], nemico["y"], 80, 100)  # Rettangolo del nemico
            bullet_rect = pygame.Rect(bullet["x"], bullet["y"], 5, 5)
            if nemico_rect.colliderect(bullet_rect):  # Verifica la collisione
                nemico["alive"] = False  # Uccidi il nemic
                bullets.remove(bullet)  # Rimuovi il proiettile

    for bullet in bullets[:]:
        if snake_alive and abs(bullet["x"] - snake["x"]) < 60 and abs(bullet["y"] - snake["y"]) < 60:
            snake_alive = False
            bullets.remove(bullet)  # Rimuovi il proiettile che ha colpito il serpente
        if nemico["alive"]:  # Controlla solo se il nemico è vivo
            for bullet_enemy in nemico["bullets"]:
                screen.blit(enemy_bullet_image, (bullet_enemy["x"], bullet_enemy["y"]))
            nemico_rect = pygame.Rect(nemico["x"], nemico["y"], 80, 100)  # Rettangolo del nemico
            bullet_rect = pygame.Rect(bullet["x"], bullet["y"], 5, 5)  # Rettangolo del proiettile
    screen.blit(current_image, (jonny_x, jonny_y))

    if current_background == 1:
        # Mostra la legenda1 in alto a destra
        legenda1_width, legenda1_height = 180, 120
        legenda1_x = WINDOW_WIDTH - legenda1_width - 20
        legenda1_y = 20
        screen.blit(legenda1_image, (legenda1_x, legenda1_y))

        for i, bush in enumerate(bushes):
            if not bush["cut"]:
                erbusto_img = erbusto1 if i % 2 == 0 else erbusto2
                screen.blit(erbusto_img, (bush["x"], bush["y"]))
                # Blocca il passaggio di Jonny se l'erbusto non è tagliato
                jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)
                bush_rect = pygame.Rect(bush["x"], bush["y"], 100, 100)
                if jonny_rect.colliderect(bush_rect):
                    if jonny_x < bush["x"]:
                        jonny_x = bush["x"] - 80  # Blocca Jonny a sinistra
                    elif jonny_x > bush["x"]:
                        jonny_x = bush["x"] + 100  # Blocca Jonny a destra
        # Solo la frustata può tagliare l'erbusto
        if keys[pygame.K_s]:
            for bush in bushes:
                if not bush["cut"] and abs(jonny_x - bush["x"]) < 120 and abs(jonny_y - bush["y"]) < 120:
                    jonny_whip_sound.stop()
                    jonny_whip_sound.play()

        for wood in woods:
            screen.blit(wood_image, (wood["x"], wood["y"]))  # Disegna il legno

        if mostro_scimmia_data["alive"]:
            if not mostro_scimmia_data["is_jumping"]:
                mostro_scimmia_data["is_jumping"] = True
            else:
                if mostro_scimmia_data["jump_count"] >= -10:
                    neg = 1 if mostro_scimmia_data["jump_count"] > 0 else -1
                    mostro_scimmia_data["y"] -= (mostro_scimmia_data["jump_count"] ** 2) * 0.3 * neg
                    mostro_scimmia_data["jump_count"] -= 1
                else:
                    mostro_scimmia_data["is_jumping"] = False
                    mostro_scimmia_data["jump_count"] = 10
            screen.blit(mostro_scimmia, (mostro_scimmia_data["x"], mostro_scimmia_data["y"]))  # Disegna il nemico

            if mostro_scimmia_data["alive"] and pygame.time.get_ticks() % 2000 < 50:
                angle = random.uniform(-0.7, 0.3)
                speed = random.randint(3, 7)  # Velocità casuale tra 3 e 7
                rocks.append({"x": mostro_scimmia_data["x"], "y": mostro_scimmia_data["y"], "dx": speed * angle, "dy": speed})

            on_platform = False
            for wood in woods:
                if (
                    mostro_scimmia_data["y"] + 120 >= wood["y"]  # La scimmia tocca il legno
                    and mostro_scimmia_data["y"] + 120 <= wood["y"] + 20  # Leggero margine
                    and mostro_scimmia_data["x"] + 50 >= wood["x"]  # Controllo lato sinistro
                    and mostro_scimmia_data["x"] <= wood["x"] + 100  # Controllo lato destro
                ):
                    mostro_scimmia_data["y"] = wood["y"] - 115  # Posiziona la scimmia sopra la piattaforma
                    on_platform = True
                    break

        for bullet in bullets[:]:
            if mostro_scimmia_data["alive"]:
                bullet_rect = pygame.Rect(bullet["x"], bullet["y"], 5, 5)
                scimmia_rect = pygame.Rect(
                    mostro_scimmia_data["x"], mostro_scimmia_data["y"], 100, 120
                )
                if scimmia_rect.colliderect(bullet_rect):
                    mostro_scimmia_data["alive"] = False
                    bullets.remove(bullet)
                    score += 400  # Incrementa il punteggio di 400

    if current_background == 1:
        on_wood = False  # Indica se Jonny è su un pezzo di legno
        for idx, wood in enumerate(woods):
            # Per la seconda piattaforma, riduci la larghezza effettiva (termina prima)
            if idx == 1:
                wood_width = 60  # Termina prima (piattaforma più corta)
            else:
                wood_width = 100

            # Controlla se Jonny è sopra il legno (collisione piattaforma)
            if (
                jonny_y + 100 >= wood["y"]  # Parte inferiore di Jonny tocca il legno
                and jonny_y + 100 <= wood["y"] + 20  # Tolleranza verticale
                and jonny_x + 40 >= wood["x"]  # Controllo lato sinistro
                and jonny_x <= wood["x"] + wood_width  # Controllo lato destro (piattaforma larga wood_width)
            ):
                # Se Jonny sta cadendo (cioè jump_count < 0), allora interrompi il salto
                if is_jumping and jump_count < 0:
                    is_jumping = False
                    jump_count = 15
                jonny_y = wood["y"] - 90  # Posiziona Jonny sopra il legno (più basso rispetto a prima)
                on_wood = True
                break
        if not on_wood:
            # Se Jonny non è su nessun legno e non sta saltando, cade velocemente (senza planare)
            if not is_jumping and jonny_y + 100 < 500:
                jonny_y += 18  # Velocità di caduta più rapida
            if jonny_y + 100 > 500:
                jonny_y = 500 - 100  # Posiziona Jonny sopra il terreno

        # Gestione raccolta tesori sulle piattaforme di legno
        for treasure in treasures:
            if treasure.get("background", current_background) == current_background and not treasure["collected"]:
                if abs(jonny_x - treasure["x"]) < 50 and abs(jonny_y - treasure["y"]) < 50:
                    treasure["collected"] = True
                    score += 50
                    jonny_treasure_sound.stop()
                    jonny_treasure_sound.play()
                else:
                    screen.blit(treasure_image, (treasure["x"], treasure["y"]))

    if keys[pygame.K_s]:
        for bush in bushes:
            if bush.get("background", 1) == current_background: 
                if abs(jonny_x - bush["x"]) < 120 and abs(jonny_y - bush["y"]) < 120:
                    bush["cut"] = True

    current_time = pygame.time.get_ticks()
    if keys[pygame.K_s] and current_time - last_whip_time > whip_cooldown and not is_on_canoa and current_background not in [18, 19, 20, 21, 22]:
        last_whip_time = current_time
        jonny_whip_sound.stop()   # Ferma il suono se già in riproduzione
        jonny_whip_sound.play()
        if snake_alive and abs(jonny_x - snake["x"]) < 120 and abs(jonny_y - snake["y"]) < 120:
            snake_alive = False
            
    if current_background == 3:
        for treasure1 in treasures1:
            if not treasure1["collected"] and abs(jonny_x - treasure1["x"]) < 50 and abs(jonny_y - treasure1["y"]) < 50:
                treasure1["collected"] = True
                score += 50
                jonny_treasure_sound.stop()
                jonny_treasure_sound.play()
            elif not treasure1["collected"]:
                screen.blit(tesoro1_image, (treasure1["x"], treasure1["y"]))

    # Draw life bar and score
    pygame.draw.rect(screen, (255, 0, 0), (10, 10, 200, 20))  # Red background for life bar
    pygame.draw.rect(screen, (0, 255, 0), (10, 10, max(0, life * 2), 20))  # Green life bar
    font = pygame.font.Font(None, 36)
    # Draw "Jonny" inside the life bar (centered, white)
    jonny_text = font.render("Jonny", True, (255, 255, 255))
    jonny_text_rect = jonny_text.get_rect(center=(10 + 100, 10 + 10))
    screen.blit(jonny_text, jonny_text_rect)
    # Draw "Score" with light green and black border for better visibility
    score_text = f"Score: {score}"
    text_color = (0, 255, 0)  # Light green
    border_color = (0, 0, 0)  # Black
    text_surface = font.render(score_text, True, text_color)
    text_rect = text_surface.get_rect(topleft=(10, 40))
    # Draw border
    for dx, dy in [(-2, 0), (2, 0), (0, -2), (0, 2)]:
        border_surface = font.render(score_text, True, border_color)
        screen.blit(border_surface, (text_rect.x + dx, text_rect.y + dy))
    # Draw main text
    screen.blit(text_surface, text_rect.topleft)

    # Handle events
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            quit_game()
        elif event.type == pygame.KEYDOWN and event.key == pygame.K_p:
            pause_game()

    # Adjust Jonny's height based on the current background
    ground_height = 480 if current_background == 2 else 500
    if jonny_y + 100 > ground_height:
        jonny_y = ground_height - 100

    # Handle treasures
    for treasure in treasures:
        if treasure.get("background", current_background) == current_background and not treasure["collected"]:
            if abs(jonny_x - treasure["x"]) < 50 and abs(jonny_y - treasure["y"]) < 50:
                treasure["collected"] = True
                score += 50
                jonny_treasure_sound.stop()
                jonny_treasure_sound.play()
            else:
                screen.blit(treasure_image if current_background != 3 else tesoro1_image, (treasure["x"], treasure["y"]))

    if current_background == 9:
        screen.blit(indiano_legato_image, (400, 350))

        jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)
        indiano_proximity = pygame.Rect(300, 300, 200, 200)

        # Variabili locali per la gestione della smaterializzazione e materializzazione
        if 'materializing_phase' not in locals():
            materializing_phase = 0
            materialization_start_time = 0
            speech_start_time = 0

        # Mostra la scritta SOLO se l'indiano legato è visibile (alpha=255)
        if materializing_phase == 0 and (not hasattr(indiano_legato_image, 'get_alpha') or indiano_legato_image.get_alpha() in (None, 255)):
            font = pygame.font.Font(None, 28)
            draw_speech_bubble("Do not free me… It’s a trap. He wants this to happen", 350, 300, font, bubble_width=520)

            if speech_start_time == 0:  # Imposta il tempo solo la prima volta
                speech_start_time = pygame.time.get_ticks()

            if pygame.time.get_ticks() - speech_start_time > 5000:
                materializing_phase = 1  # Avvia la fase successiva

        # Gestione della smaterializzazione e materializzazione
        if materializing_phase == 1:
            elapsed_speech_time = pygame.time.get_ticks() - speech_start_time

            if elapsed_speech_time > 5000:  # Mostra la nuvoletta per 2 secondi prima di smaterializzare
                if materialization_start_time == 0:
                    materialization_start_time = pygame.time.get_ticks()
                elapsed_time = pygame.time.get_ticks() - materialization_start_time

                # Fase 1: Smaterializzazione dell'indiano
                if elapsed_time < 2000:  # Durata smaterializzazione (2 secondi)
                    alpha = max(0, 255 - int(255 * (elapsed_time / 2000)))  # Riduce l'opacità gradualmente
                    indiano_legato_image.set_alpha(alpha)
                    screen.blit(indiano_legato_image, (400, 350))
                # Fase 2: Materializzazione del boss
                elif elapsed_time < 8000:  # Durata materializzazione del boss (2 secondi dopo la smaterializzazione)
                    alpha = min(255, int(255 * ((elapsed_time - 2000) / 2000)))
                    boss_posa_image.set_alpha(alpha)
                    screen.blit(boss_posa_image, (330, 170))
                    # La vignetta appare dopo 4 secondi dalla comparsa del boss
                    if elapsed_time > 6000:
                        font = pygame.font.Font(None, 28)
                        draw_speech_bubble(
                            "I am Duskar. The sun dies behind me", 
                            450, 200,  # Più bassa e spostata a destra
                            font, 
                            bubble_width=450  # Più larga
                        )
                else:
                    materializing_phase = 2  # Passa alla fase finale della transizione
                    materialization_start_time = pygame.time.get_ticks()

        # Fase 2: Transizione al background10 con flash e Scena6
        if materializing_phase == 2:
            elapsed_time = pygame.time.get_ticks() - materialization_start_time

            # Caricamento di Scena6 prima della transizione
            if 'scene6_image' not in locals():
                scena6_path = os.path.join(BACKGROUND_PATH, "Scena6.png")
                if os.path.exists(scena6_path):  
                    scene6_image = load_image(scena6_path, (WINDOW_WIDTH, WINDOW_HEIGHT))
            else:
                scena6_image = None

            if elapsed_time < 6000:  # Gestisci la transizione per 10 secondi
                cycle_time = elapsed_time % 1000  # Ciclo di 1 secondo

                if cycle_time < 150:  # Flash rosso veloce
                   screen.fill((255, 0, 0))
                elif cycle_time < 300:  # Flash nero veloce
                    screen.fill((0, 0, 0))
                elif cycle_time < 700:  # Mostra Scena6 più lenta + testo subliminale
                    if scene6_image:
                        screen.blit(scene6_image, (0, 0))

                    font = pygame.font.Font(None, 36)
                    text_color = (255, 0, 0)
                    border_color = (0, 0, 0)

                    narration_lines = [
                        "Duskar stands tall, where sunlight dies,",
                        "The fading glow drowns in crimson skies,",
                        "Yet Jonny walks, defying fate's cries..."
                    ]

                    y_position = WINDOW_HEIGHT // 3 + 150  # Posizione verticale del testo
                    for line in narration_lines:
                        text_surface = font.render(line, True, (255, 223, 0))
                        x_position = WINDOW_WIDTH // 2 - text_surface.get_width() // 2 - 30
                        border_color = (0, 0, 0)
                        for offset_x, offset_y in [(-2, 0), (2, 0), (0, -2), (0, 2)]:
                            text_border = font.render(line, True, border_color)
                            screen.blit(text_border, (x_position + offset_x, y_position + offset_y))

                        screen.blit(text_surface, (x_position, y_position))
                        y_position += 40  # Spazio tra le righe

                else:  # Pausa nera prima del ciclo successivo
                    screen.fill((0, 0, 0))
            else:

                pygame.display.update()
                pygame.time.delay(50)

                current_background = 10
                screen.blit(background_images[10], (0, 0))
                screen.blit(current_image, (jonny_x, jonny_y))

    if current_background == 10:
        jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)

        # Inizializza le variabili del boss solo al primo ingresso o dopo un cambio di background
        if 'boss_fermo_x' not in globals() or previous_background != 10:
            boss_fermo_x, boss_fermo_y = 400, 150  # Posizione iniziale del boss
            boss_timer = pygame.time.get_ticks()
            boss_direction = 1  # 1 = avanti, -1 = indietro
            boss_walk_index = 0
            boss_walk_frames = [boss_cammina1, boss_cammina2]
            boss_state = "idle"  # Stato iniziale del boss
            attack_target_x, attack_target_y = 0, 0
            boss_life = 100  # Vita massima del boss
            punch_timer = 0  # Timer per la durata del pugno
            boss_image = boss_fermo

            # Differenzia il tempo di attacco tra primo avvio e restart
            if hasattr(restart_game, "_has_reset"):
                # Dopo restart: attacca dopo 2 secondi (dà tempo a Jonny di schivare)
                attack_timer = pygame.time.get_ticks() + 2000
            else:
                # Primo avvio: attacca quasi subito (dopo 0.5 secondi)
                attack_timer = pygame.time.get_ticks() + 500
                restart_game._has_reset = True

        boss_rect = pygame.Rect(boss_fermo_x, boss_fermo_y, 300, 350)

        # Logica per attacco del boss
        if boss_state == "punching":
            duskar_attack_sound.stop()
            duskar_attack_sound.play()
            boss_image = boss_pugno
            adjusted_y = boss_fermo_y - 120 
            if boss_rect.colliderect(jonny_rect):
                life -= 10  
            if pygame.time.get_ticks() - punch_timer > 500:  
                boss_state = "idle"  
                boss_image = boss_fermo 

        elif jonny_rect.colliderect(boss_rect) and pygame.time.get_ticks() - attack_timer > 2000:
            boss_state = "punching"
            boss_image = boss_pugno  
            attack_timer = pygame.time.get_ticks()
            punch_timer = pygame.time.get_ticks()  

        elif boss_state == "idle" and pygame.time.get_ticks() - attack_timer > 5000:
            boss_state = "attack"
            attack_target_x = jonny_x
            attack_timer = pygame.time.get_ticks()
            duskar_attack_sound.stop()
            duskar_attack_sound.play()

        if boss_state == "idle":
            if pygame.time.get_ticks() - boss_timer > 200:
                boss_walk_index = (boss_walk_index + 1) % 2
                boss_timer = pygame.time.get_ticks()
            boss_fermo_x += boss_direction * 2

            if boss_fermo_x > 600:
                boss_direction = -1
            elif boss_fermo_x < 200:
                boss_direction = 1

            boss_image = boss_walk_frames[boss_walk_index]

        elif boss_state == "attack":
            boss_fermo_x -= 10
            boss_image = boss_scatto

            boss_rect = pygame.Rect(boss_fermo_x, boss_fermo_y + 200, 80, 70)
            if boss_rect.colliderect(jonny_rect):
                if not is_jumping:
                    life -= 7
                elif jonny_y > 300:
                    life -= 4
            
            # Disegna il boss in modalità attacco
            screen.blit(boss_scatto, (boss_fermo_x, boss_fermo_y))

            # Collisione con Jonny
            boss_rect = pygame.Rect(boss_fermo_x, boss_fermo_y + 200, 80, 70)
            if boss_rect.colliderect(jonny_rect):
                if not is_jumping:
                    life -= 7
                elif jonny_y > 300:
                    life -= 4

            # Controlla se il boss ha raggiunto Jonny
            if boss_fermo_x < -100:
                boss_fermo_x = 700
                boss_state = "idle"
                attack_timer = pygame.time.get_ticks()

        for bullet in bullets[:]:  # bullets è la lista dei proiettili di Jonny
            bullet_rect = pygame.Rect(bullet["x"], bullet["y"], 5, 5)  # Rettangolo del proiettile
            if bullet_rect.colliderect(boss_rect):  # Verifica la collisione con il boss
                boss_life -= 1  # Il boss perde 5 punti vita per ogni colpo
                bullets.remove(bullet)  # Rimuovi il proiettile che ha colpito

        screen.blit(boss_image, (boss_fermo_x, boss_fermo_y))

        # Disegna la barra della vita sopra il boss
        if boss_state != "defeated":
            health_bar_width = 300
            health_bar_height = 20
            health_percentage = boss_life / 100  # Calcolo percentuale della vita
            pygame.draw.rect(screen, (255, 0, 0), (WINDOW_WIDTH - health_bar_width - 10, 10, health_bar_width, health_bar_height))
            pygame.draw.rect(screen, (0, 255, 0), (WINDOW_WIDTH - health_bar_width - 10, 10, health_bar_width * health_percentage, health_bar_height))

            font = pygame.font.Font(None, 36)  # Se vuoi un font più grande, cambia il valore
            draw_text("Duskar", font, (255, 255, 255), WINDOW_WIDTH - health_bar_width - 10 + health_bar_width // 2 - 40, 5)

            screen.blit(boss_image, (boss_fermo_x, boss_fermo_y))

        # Game over se Jonny ha perso tutta la vita
        if life <= 0:
            game_over()

        if boss_life <= 0 and boss_state != "completed":
            boss_state = "completed"
            boss_fermo_x = -500  # Sposta il boss fuori dallo schermo
            boss_fermo_y = -500
            life = 100

            pygame.time.wait(1000)

            # --- MOSTRA "MISSION COMPLETED" ---
            font = pygame.font.Font(None, 100)  # Definisci un font grande per il messaggio

            draw_text("MISSION COMPLETED", font, (0, 0, 0), WINDOW_WIDTH // 2 - 375, WINDOW_HEIGHT // 2 - 100)  # Bordo sinistro
            draw_text("MISSION COMPLETED", font, (0, 0, 0), WINDOW_WIDTH // 2 - 375 + 4, WINDOW_HEIGHT // 2 - 100)  # Bordo destro
            draw_text("MISSION COMPLETED", font, (0, 0, 0), WINDOW_WIDTH // 2 - 375 + 2, WINDOW_HEIGHT // 2 - 102)  # Bordo superiore
            draw_text("MISSION COMPLETED", font, (0, 0, 0), WINDOW_WIDTH // 2 - 375 + 2, WINDOW_HEIGHT // 2 - 98)  # Bordo inferiore
            draw_text("MISSION COMPLETED", font, (255, 255, 0), WINDOW_WIDTH // 2 - 375 + 2, WINDOW_HEIGHT // 2 - 100)  # Testo principale giallo forte

            pygame.display.update()  # Aggiorna lo schermo
            pygame.time.wait(2000)  # Pausa di 2 secondi per mostrare il messaggio

            scena7_image = load_image(os.path.join(BACKGROUND_PATH, "Scena7.png"), (WINDOW_WIDTH, WINDOW_HEIGHT))  # Carica l'immagine di Scena7
            screen.blit(scena7_image, (0, 0))  # Disegna l'immagine sullo schermo
            pygame.display.update()  # Aggiorna lo schermo per mostrare Scena7
            pygame.time.wait(1000)  # Mantieni Scena7 visibile per 3 secondi

            # Definisci il testo e il font
            narrative_text = [
                "Duskar falls, his shadow fades,",
                "The sun returns, breaking the shades,",
                "Yet light still whispers, in hidden glades."
            ]

            font = pygame.font.Font(None, 36)  # Font per il testo
            text_color = (255, 255, 102)  # Colore del testo
            border_color = (0, 0, 0) 
            start_x, start_y = 50, WINDOW_HEIGHT // 2 - 100  # Posizione iniziale del testo
            line_spacing = 50  # Spaziatura tra le righe

            # Mostra il testo lettera per lettera con possibilità di skippare
            pygame.time.wait(200)
            skip = False  # Flag per sapere se l'utente vuole skippare
            for line_index, line in enumerate(narrative_text):
                y = start_y + line_index * line_spacing
                for i in range(1, len(line) + 1):
                    for event in pygame.event.get():
                        if event.type == pygame.QUIT:
                            quit_game()
                        if event.type == pygame.KEYDOWN and event.key == pygame.K_RETURN:
                            skip = True
                            break
                    if skip:
                        break

                    screen.blit(scena7_image, (0, 0))  # Ridisegna lo sfondo
                    for prev_line_index in range(line_index):  # Disegna le righe precedenti
                        prev_line = narrative_text[prev_line_index]
                        text_surface = font.render(prev_line, True, text_color)
                        text_rect = text_surface.get_rect(topleft=(start_x, start_y + prev_line_index * line_spacing))
                        for offset_x, offset_y in [(-2, -2), (2, -2), (-2, 2), (2, 2)]:
                            border_surface = font.render(prev_line, True, border_color)
                            screen.blit(border_surface, (text_rect.x + offset_x, text_rect.y + offset_y))
                        screen.blit(text_surface, text_rect.topleft)

                    # Disegna la riga corrente progressivamente
                    current_text = line[:i]
                    text_surface = font.render(current_text, True, text_color)
                    text_rect = text_surface.get_rect(topleft=(start_x, y))
                    for offset_x, offset_y in [(-2, -2), (2, -2), (-2, 2), (2, 2)]:
                        border_surface = font.render(current_text, True, border_color)
                        screen.blit(border_surface, (text_rect.x + offset_x, text_rect.y + offset_y))
                    screen.blit(text_surface, text_rect.topleft)

                    pygame.display.update()
                    pygame.time.wait(50)

                if skip:
                    break

            if not skip:
                pygame.time.wait(3000)  # Mantieni la scena visibile per altri 3 secondi

            jonny_x, jonny_y = 100, 400  # Riposiziona Jonny
            current_background = 10 

    if current_background == 11:
        indiano_x, indiano_y = 600, 350  # Posizione dell'indiano
        screen.blit(indiano1_legato_image, (indiano_x, indiano_y))

        # Lista delle frasi dell'indiano legato
        indiano_messages = [
            "My child... you saved me!",
            "I am Akamu, father of Jana. Duskar trapped me in darkness...",
            "You have freed me, and now the light shall guide our way.",
            "The Sun Relic will open the path... let us return to my daughter."
        ]

        # Variabili per il dialogo (inizializzazione)
        if "indiano_message_index" not in globals():
            indiano_message_index, waiting_for_input = 0, False
            indiano_interacted, show_dialog, tesoro5_visible = False, False, False
            teletrasporto_attivo, teletrasporto_timer = False, 0

        if abs(jonny_x - indiano_x) < 100 and abs(jonny_y - indiano_y) < 100 and not indiano_interacted:
            show_dialog = True

        if show_dialog:
            draw_speech_bubble(indiano_messages[indiano_message_index], indiano_x - 150, indiano_y - 50, pygame.font.Font(None, 28), bubble_width=600)

        keys = pygame.key.get_pressed()
        if keys[pygame.K_RETURN] and not waiting_for_input:
            if indiano_message_index < len(indiano_messages) - 1:
                indiano_message_index += 1
            else:
                indiano_interacted, show_dialog, tesoro5_visible = True, False, True
            waiting_for_input = True
        elif not keys[pygame.K_RETURN]:
            waiting_for_input = False

        if tesoro5_visible:
            tesoro5_x, tesoro5_y = WINDOW_WIDTH // 2 - 25, WINDOW_HEIGHT // 2 - 150
            screen.blit(tesoro5_image, (tesoro5_x, tesoro5_y))
            if abs(jonny_x - tesoro5_x) < 50 and abs(jonny_y - tesoro5_y) < 50:
                tesoro5_visible, teletrasporto_attivo = False, True
                teletrasporto_timer = pygame.time.get_ticks()

        if teletrasporto_attivo:
            elapsed_time = pygame.time.get_ticks() - teletrasporto_timer
            light_surface = pygame.Surface((WINDOW_WIDTH, WINDOW_HEIGHT), pygame.SRCALPHA)
            alpha_value = min(255, int(elapsed_time / 5))
            light_surface.fill((255, 255, 150, alpha_value))
            screen.blit(light_surface, (0, 0))

            if elapsed_time > 2000:
                current_background, teletrasporto_attivo = 12, False
                jonny_y -= 55

    if current_background == 12:
        jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)
        
        jana_x = WINDOW_WIDTH // 2 + 50
        jana_y = WINDOW_HEIGHT // 2 + 50
        screen.blit(jana_profilo2_image, (jana_x, jana_y))

        amico_indiano2_x = WINDOW_WIDTH // 2 - 150
        amico_indiano2_y = WINDOW_HEIGHT // 2
        screen.blit(amico_indiano2_image, (amico_indiano2_x, amico_indiano2_y))

        amako_padre_x = WINDOW_WIDTH // 2 + 110
        amako_padre_y = WINDOW_HEIGHT // 2 + 20
        screen.blit(amako_padre_image, (amako_padre_x, amako_padre_y))

        # Messaggi di Jana
        Jana_messages = [
            "Jonny, you saved my father!",
            "Our people will never forget your bravery",
            "To help you on your journey",
            "We will grant you safe passage across the river"
        ]

        # Variabili per il dialogo di Jana (se non già definite)
        if "jana_message_index" not in globals():
            jana_message_index = 0
            jana_interacted = False
            jana_show_dialog = False
            jana_waiting_for_input = False

        # Controlla se Jonny è vicino a Jana per attivare il dialogo
        if abs(jonny_x - jana_x) < 100 and abs(jonny_y - jana_y) < 100:
            if not jana_interacted:
                jana_show_dialog = True

        # Mostra la nuvoletta sopra Jana
        if jana_show_dialog and not jana_interacted:
            font = pygame.font.Font(None, 28)
            draw_speech_bubble(Jana_messages[jana_message_index], jana_x - 100, jana_y - 70, font, bubble_width=500)

        # Controlla l'input dell'utente per cambiare frase
        keys = pygame.key.get_pressed()
        if keys[pygame.K_RETURN]:
            if not jana_waiting_for_input:
                if jana_message_index < len(Jana_messages) - 1:
                    jana_message_index += 1
                else:
                    jana_interacted = True
                    jana_show_dialog = False

                    # Mostra Scena8 subito dopo l'ultimo messaggio
                    scena8_image = load_image(os.path.join(BACKGROUND_PATH, "Scena8.png"), (WINDOW_WIDTH, WINDOW_HEIGHT))
                    screen.blit(scena8_image, (0, 0))
                    pygame.display.update()
                    pygame.time.wait(1000)

                    # Testo narrativo per Scena8
                    narrative_text = [
                        "With courage bright, Jonny stood tall,",
                        "Saving Amako from fate’s cruel call.",
                        "Now the path of light shines ever true,",
                        "A journey awaits in golden hue."
                    ]

                    font = pygame.font.Font(None, 36)
                    text_color = (255, 255, 102)
                    border_color = (0, 0, 0)
                    start_x, start_y = 50, WINDOW_HEIGHT // 2 - 100
                    line_spacing = 50

                    # Mostra il testo lettera per lettera con possibilità di skippare
                    skip = False
                    for line_index, line in enumerate(narrative_text):
                        y = start_y + line_index * line_spacing
                        displayed_text = ""
                        for char in line:
                            for event in pygame.event.get():
                                if event.type == pygame.QUIT:
                                    quit_game()
                                if event.type == pygame.KEYDOWN and event.key == pygame.K_RETURN:
                                    skip = True
                                    break
                            if skip:
                                break
                            displayed_text += char
                            screen.blit(scena8_image, (0, 0))
                            for prev_line_index in range(line_index):
                                prev_line = narrative_text[prev_line_index]
                                text_surface = font.render(prev_line, True, border_color)
                                screen.blit(text_surface, (start_x - 2, start_y + prev_line_index * line_spacing - 2))
                                screen.blit(text_surface, (start_x + 2, start_y + prev_line_index * line_spacing + 2))
                                text_surface = font.render(prev_line, True, text_color)
                                screen.blit(text_surface, (start_x, start_y + prev_line_index * line_spacing))
                            text_surface = font.render(displayed_text, True, border_color)
                            screen.blit(text_surface, (start_x - 2, y - 2))
                            screen.blit(text_surface, (start_x + 2, y + 2))
                            text_surface = font.render(displayed_text, True, text_color)
                            screen.blit(text_surface, (start_x, y))
                            pygame.display.update()
                            pygame.time.wait(50)
                        if skip:
                            break

                    if skip:
                        # Mostra immediatamente tutto il testo se SPACE è premuto
                        screen.blit(scena8_image, (0, 0))
                        for line_index, line in enumerate(narrative_text):
                            y = start_y + line_index * line_spacing
                            text_surface = font.render(line, True, border_color)
                            screen.blit(text_surface, (start_x - 2, y - 2))
                            screen.blit(text_surface, (start_x + 2, y + 2))
                            text_surface = font.render(line, True, text_color)
                            screen.blit(text_surface, (start_x, y))
                        pygame.display.update()

                    pygame.time.wait(3000)

                    # Mostra la vignetta per qualche secondo
                    vignetta_fuoco = load_image(os.path.join(BACKGROUND_PATH, "Vignetta_Jonny_Fuoco.png"), (WINDOW_WIDTH, WINDOW_HEIGHT))
                    screen.blit(vignetta_fuoco, (0, 0))
                    pygame.display.update()
                    pygame.time.wait(3000)

                    # Dopo l'effetto rosso, ripristina Jonny normale e aggiorna la scena
                    screen.blit(background_images[12], (0, 0))
                    screen.blit(jana_profilo2_image, (jana_x, jana_y))
                    screen.blit(amico_indiano2_image, (amico_indiano2_x, amico_indiano2_y))
                    screen.blit(amako_padre_image, (amako_padre_x, amako_padre_y))
                    screen.blit(jonny_fermo, (jonny_x, jonny_y))
                    pygame.display.update()

                jana_waiting_for_input = True
        else:
            jana_waiting_for_input = False


    if current_background == 13:
        jonny_y = min(jonny_y, 290)  # Limita l'altezza di Jonny
        jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)

        current_time = pygame.time.get_ticks()

        for pirana in pirana_list:
            if not pirana["jumping"] and current_time >= pirana["jump_timer"]:
                pirana["jumping"] = True
                pirana["jump_timer"] = current_time + random.randint(2000, 4000)

            pirana["y"] += -10 if pirana["jumping"] else 10
            if pirana["jumping"] and pirana["y"] <= 650 - pirana["jump_height"]:
                pirana["jumping"] = False
            elif not pirana["jumping"] and pirana["y"] >= 650:
                pirana["y"] = 650

            screen.blit(mostro_pirana_image, (pirana["x"], pirana["y"]))

            pirana_rect = pygame.Rect(pirana["x"], pirana["y"], 60, 60)
            if jonny_rect.colliderect(pirana_rect):
                life -= 20
                if life <= 0:
                    game_over()

    if current_background == 14 and previous_background == 13:
        jonny_x, jonny_y = 100, 350  # Posizione iniziale nel background 14
        is_on_canoa = False  # Jonny inizia fuori dalla canoa

    previous_background = current_background

    if current_background == 14:
        jonny_y = min(jonny_y, 350)  # Limita l'altezza di Jonny

        canoa_rect = pygame.Rect(canoa_x, canoa_y, 200, 110)
        jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100) if not is_on_canoa else pygame.Rect(-100, -100, 0, 0)

        if not is_on_canoa and jonny_rect.colliderect(canoa_rect) and jonny_y >= canoa_y - 90:
            is_on_canoa = True

        if is_on_canoa:
            keys = pygame.key.get_pressed()
            canoa_x = max(0, min(900, canoa_x + (4 if keys[pygame.K_RIGHT] else -4 if keys[pygame.K_LEFT] else 0)))
            jonny_x, jonny_y = canoa_x + 65, canoa_y - 20

        screen.blit(canoa_image, (canoa_x, canoa_y))
        if is_on_canoa:
            screen.blit(jonny_rema, (jonny_x, jonny_y))  # Disegna Jonny che rema

    if current_background == 15:
        screen.blit(background_images[15], (0, 0))
        current_time = pygame.time.get_ticks()

        # Gestione rami in caduta
        if current_time - last_branch_spawn_time > branch_spawn_interval:
            last_branch_spawn_time = current_time
            branch_x = WINDOW_WIDTH // 2 + random.randint(-50, 50)
            falling_branches.append({"x": branch_x, "y": -50, "dy": 4})

        for branch in falling_branches[:]:
            branch["y"] += branch["dy"]
            screen.blit(rami_image, (branch["x"], branch["y"]))
            branch_rect = pygame.Rect(branch["x"], branch["y"], 100, 100)

            if jonny_rect.colliderect(branch_rect):
                life -= 15
                falling_branches.remove(branch)
            elif branch["y"] > WINDOW_HEIGHT:
                falling_branches.remove(branch)

        # Gestione canoa
        canoa_rect = pygame.Rect(canoa_x, canoa_y, 200, 110)
        is_on_canoa = True
        keys = pygame.key.get_pressed()

        canoa_x = max(0, min(900, canoa_x + (4 if keys[pygame.K_RIGHT] else -4 if keys[pygame.K_LEFT] else 0)))
        jonny_x, jonny_y = canoa_x + 65, canoa_y - 20

        screen.blit(canoa_image, (canoa_x, canoa_y))
        screen.blit(jonny_rema, (jonny_x, jonny_y))

        # Barra della vita
        life_bar_width = (life / 100) * 200
        pygame.draw.rect(screen, (255, 0, 0), (10, 10, 200, 20))
        pygame.draw.rect(screen, (0, 255, 0), (10, 10, life_bar_width, 20))

        # Scritta "Jonny" centrata sulla barra della vita
        jonny_text = font.render("Jonny", True, (255, 255, 255))
        jonny_text_rect = jonny_text.get_rect(center=(10 + 100, 10 + 10))
        screen.blit(jonny_text, jonny_text_rect)

        # Scritta "Score" in verde con bordo nero
        score_text = f"Score: {score}"
        text_color = (0, 255, 0)  # Verde chiaro
        border_color = (0, 0, 0)  # Nero
        text_surface = font.render(score_text, True, text_color)
        text_rect = text_surface.get_rect(topleft=(10, 40))
        for dx, dy in [(-2, 0), (2, 0), (0, -2), (0, 2)]:
            border_surface = font.render(score_text, True, border_color)
            screen.blit(border_surface, (text_rect.x + dx, text_rect.y + dy))
        screen.blit(text_surface, text_rect.topleft)

        # Gestione pirana
        if "pirana" not in globals():
            pirana = {"x": random.randint(850, 950), "y": 50, "jumping": False, "jump_timer": current_time + random.randint(1000, 3000), "t": 0}

        if not pirana["jumping"] and current_time > pirana["jump_timer"]:
            pirana.update({"jumping": True, "jump_timer": current_time + random.randint(1000, 2000), "t": 0})

        if pirana["jumping"]:
            if "t" not in pirana:
                pirana["t"] = 0
            pirana["t"] += 0.1
            pirana["x"] -= 5
            pirana["y"] = 50 + (2 * (pirana["t"] ** 2))

            if pirana["y"] >= 650 or pirana["x"] <= -50:
                pirana.update({"x": random.randint(850, 950), "y": 50, "jumping": False, "jump_timer": current_time + random.randint(1000, 2000), "t": 0})

        screen.blit(mostro_pirana2_image, (pirana["x"], pirana["y"]))

        pirana_rect = pygame.Rect(pirana["x"], pirana["y"], 80, 80)
        if jonny_rect.colliderect(pirana_rect):
            life -= 10
            if life <= 0:
                game_over()

        pygame.display.update()

    if current_background == 16:

        screen.blit(background_images[16], (0, 0))

        canoa_rect = pygame.Rect(canoa_x, canoa_y, 200, 110)

        is_on_canoa = True
        keys = pygame.key.get_pressed()

        if keys[pygame.K_LEFT] and canoa_x > 0:
            canoa_x -= 4  

        if keys[pygame.K_RIGHT] and canoa_x < 900:
            canoa_x += 4

        jonny_x = canoa_x + 65
        jonny_y = canoa_y - 20

        life_width = 200  # Larghezza della barra della vita
        life_height = 20  # Altezza della barra della vita
        life_bar_x = 10  # Posizione X della barra della vita
        life_bar_y = 10  # Posizione Y della barra della vita
        life_bar_width = (life / 100) * life_width

        pygame.draw.rect(screen, (255, 0, 0), (life_bar_x, life_bar_y, life_width, life_height))
        pygame.draw.rect(screen, (0, 255, 0), (life_bar_x, life_bar_y, life_bar_width, life_height))

        # Disegna la scritta "Jonny" centrata sulla barra della vita
        jonny_text = font.render("Jonny", True, (255, 255, 255))
        jonny_text_rect = jonny_text.get_rect(center=(10 + 100, 10 + 10))
        screen.blit(jonny_text, jonny_text_rect)

        # Disegna la scritta "Score" in verde con bordo nero
        score_text = f"Score: {score}"
        text_color = (0, 255, 0)  # Verde chiaro
        border_color = (0, 0, 0)  # Nero
        text_surface = font.render(score_text, True, text_color)
        text_rect = text_surface.get_rect(topleft=(10, 40))
        # Bordo nero
        for dx, dy in [(-2, 0), (2, 0), (0, -2), (0, 2)]:
            border_surface = font.render(score_text, True, border_color)
            screen.blit(border_surface, (text_rect.x + dx, text_rect.y + dy))
        # Testo principale
        screen.blit(text_surface, text_rect.topleft)

        screen.blit(canoa_image, (canoa_x, canoa_y))
        screen.blit(jonny_rema, (jonny_x, jonny_y))

        current_time = pygame.time.get_ticks()
        if crocodile_data["is_moving"]:
            crocodile_data["x"] += crocodile_data["direction"] * crocodile_data["speed"]

            if crocodile_data["x"] < 100 or crocodile_data["x"] > 600:
                crocodile_data["direction"] *= -1  

            if current_time >= crocodile_data["pause_timer"]:
                crocodile_data["is_moving"] = False
                crocodile_data["pause_timer"] = current_time + crocodile_data["pause_duration"]

        else:
            if current_time >= crocodile_data["pause_timer"]:
                crocodile_data["is_moving"] = True
                crocodile_data["pause_timer"] = current_time + random.randint(2000, 5000)
                crocodile_data["pause_duration"] = random.randint(1000, 3000)

        crocodile_data["frame_counter"] += 1
        if crocodile_data["frame_counter"] >= crocodile_data["frame_delay"]:
            crocodile_data["frame_counter"] = 0
            crocodile_data["frame"] = 1 if crocodile_data["frame"] == 0 else 0  

        if crocodile_data["is_moving"]:
            screen.blit(crocodile2_image, (crocodile_data["x"], crocodile_data["y"] - 60))

        else:
            screen.blit(crocodile_image, (crocodile_data["x"], crocodile_data["y"]))

        jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)
        crocodile_rect = pygame.Rect(crocodile_data["x"], crocodile_data["y"], crocodile_data["width"], crocodile_data["height"])

        if crocodile_data["is_moving"] and jonny_rect.colliderect(crocodile_rect):
            life -= 10  # Jonny subisce danni solo se il coccodrillo si muove
            if life <= 0:
                    game_over()

        if current_background == 16 and jonny_x > WINDOW_WIDTH - 80:
            current_background = 17  # Aggiorna il background
            jonny_x = 50  # Reset posizione Jonny all'inizio del nuovo background
            jonny_y = 330

            is_on_canoa = False  # Disattiva lo stato della canoa
            jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)

            scena9_image = load_image(os.path.join(BACKGROUND_PATH, "Scena9.png"), (WINDOW_WIDTH, WINDOW_HEIGHT))

            font = pygame.font.Font(None, 36)  # Font per la narrazione
            text_color = (255, 223, 0)  # Giallo
            border_color = (0, 0, 0)  # Bordo nero
            story = [
                "Jonny steps off, the boat now still,",
                "The path ahead climbs up the hill.",
                "Through wooden steps and vines so tight,",
                "He reaches higher, toward the light."
            ]

            y_position = WINDOW_HEIGHT  # Il testo inizia fuori dallo schermo
            speed = 1  # Velocità dello scrolling
            skip = False  # Flag per sapere se l'utente vuole skippare

            text_start_time = pygame.time.get_ticks()  # Timer per la durata della scena
            scene_duration = 8000  # La scena dura 8 secondi

            while pygame.time.get_ticks() - text_start_time < scene_duration:
                for event in pygame.event.get():
                    if event.type == pygame.QUIT:
                        quit_game()
                    if event.type == pygame.KEYDOWN and event.key == pygame.K_RETURN:
                        skip = True
                        break
                if skip:
                    break

                screen.blit(scena9_image, (0, 0))  # Disegna lo sfondo della scena

                for idx, line in enumerate(story):
                    text_surface = font.render(line, True, border_color)
                    screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 - 2, y_position + idx * 40 - 2))
                    screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 + 2, y_position + idx * 40 - 2))
                    screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 - 2, y_position + idx * 40 + 2))
                    screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 + 2, y_position + idx * 40 + 2))
                    text_surface = font.render(line, True, text_color)
                    screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2, y_position + idx * 40))

                y_position -= speed

                pygame.display.update()
                clock.tick(60)  # Mantiene il framerate

            # Se l'utente ha skippato, mostra immediatamente il background successivo
            screen.blit(background_images[current_background], (0, 0))
            pygame.display.update()

    if current_background == 17:
        # Inizializza variabili solo una volta
        if "mostro_dialogo_finito" not in globals():
            mostro_dialogo_finito = False
            scena_mostrata = False
            dialogo_start_time = None
            mostro_volante_attivo = False
            mostro_volante_vita = 100
            mostro_volante_x = WINDOW_WIDTH + 100
            mostro_volante_y = 230
            mostro_volante_velocita = -5
            life = 100

        # Posizione iniziale del mostro volante
        if not mostro_dialogo_finito:
            mostro_volante_x = 400
            mostro_volante_y = 230
            screen.blit(mostro_volante_fermo_image, (mostro_volante_x, mostro_volante_y))

        # Mostra la finestra di dialogo solo quando Jonny si avvicina
        if not mostro_dialogo_finito and abs(jonny_x - mostro_volante_x) < 100:
            font = pygame.font.Font(None, 32)
            draw_speech_bubble("You dare challenge me in my domain?", mostro_volante_x, mostro_volante_y - 25, font, 450, 45)
            # Avvia il timer solo quando la finestra di dialogo appare
            if dialogo_start_time is None:
                dialogo_start_time = pygame.time.get_ticks()
            # Dopo 2 secondi dalla comparsa della finestra, termina il dialogo
            if pygame.time.get_ticks() - dialogo_start_time > 2000:
                mostro_dialogo_finito = True
        else:
            # Se Jonny si allontana prima che scadano i 2 secondi, resetta il timer
            if not mostro_dialogo_finito:
                dialogo_start_time = None

        if mostro_dialogo_finito and not scena_mostrata:
            scena10_image = load_image(os.path.join(BACKGROUND_PATH, "Scena10.png"), (WINDOW_WIDTH, WINDOW_HEIGHT))

            font = pygame.font.Font(None, 36)  # Font per la narrazione
            text_color = (255, 223, 0)  # Giallo
            border_color = (0, 0, 0)  # Bordo nero

            story = [
                "Jonny stands firm, his fate is bright,",
                "A warrior waits, bathed in light.",
                "No turning back, the path is set,",
                "With fearless heart, he fears no threat."
            ]

            y_position = WINDOW_HEIGHT  # Il testo inizia fuori dallo schermo
            speed = 1  # Velocità dello scrolling
            skip = False  # Flag per sapere se l'utente vuole skippare
            text_start_time = pygame.time.get_ticks()  # Timer per la durata della scena
            scene_duration = 8000  # La scena dura 8 secondi

            while pygame.time.get_ticks() - text_start_time < scene_duration:
                for event in pygame.event.get():
                    if event.type == pygame.QUIT:
                        quit_game()
                    if event.type == pygame.KEYDOWN and event.key == pygame.K_RETURN:
                        skip = True
                        break
                if skip:
                    break

                screen.blit(scena10_image, (0, 0))  # Disegna lo sfondo della scena

                for idx, line in enumerate(story):
                    text_surface = font.render(line, True, border_color)
                    screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 - 2, y_position + idx * 40 - 2))
                    screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 + 2, y_position + idx * 40 - 2))
                    screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 - 2, y_position + idx * 40 + 2))
                    screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 + 2, y_position + idx * 40 + 2))
                    text_surface = font.render(line, True, text_color)
                    screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2, y_position + idx * 40))

                y_position -= speed

                pygame.display.update()
                clock.tick(60)  # Mantiene il framerate

            scena_mostrata = True

            current_background = 17
            jonny_x = 400
            jonny_y = 330  # Reset Jonny's y-position so he doesn't land lower after the scene
            is_jumping = False  # Reset jumping state so Jonny doesn't fall
            jump_count = 15     # Reset jump count
            mostro_attacco_start_time = pygame.time.get_ticks()
            mostro_volante_attivo = True  # Attiva l'attacco del mostro  

        if not mostro_volante_attivo and scena_mostrata:
            mostro_volante_x = WINDOW_WIDTH + 100  # Riposiziona il mostro per l'attacco
            mostro_volante_vita = 100  # Reset vita mostro

        if mostro_volante_attivo:
            if pygame.time.get_ticks() - mostro_attacco_start_time > 1500:
                # Suona il suono di attacco SOLO quando il mostro parte da destra
                if mostro_volante_x == WINDOW_WIDTH + 100:
                    mostro_volante_attack_sound.stop()
                    mostro_volante_attack_sound.play()
                mostro_volante_x += mostro_volante_velocita 

                screen.blit(mostro_volante_attacca_image, (mostro_volante_x, mostro_volante_y + 40)) 

                bar_width = 100  # Larghezza fissa
                bar_height = 10   # Altezza fissa
                health_percentage = mostro_volante_vita / 100  # Percentuale di vita rimanente

                # Calcolo della lunghezza della barra in base alla vita rimanente
                current_bar_width = int(bar_width * health_percentage)

                # Posizione della barra sopra il mostro
                bar_x = mostro_volante_x + 50  # Centrare sopra il mostro
                bar_y = mostro_volante_y - 20  # Un po' sopra il mostro

                # Disegna la barra della vita (sfondo rosso, parte rimanente verde)
                pygame.draw.rect(screen, (255, 0, 0), (bar_x, bar_y, bar_width, bar_height))  # Sfondo rosso
                pygame.draw.rect(screen, (0, 255, 0), (bar_x, bar_y, current_bar_width, bar_height))  # Parte verde rimanente

                if mostro_volante_x < -205: 
                    mostro_volante_x = WINDOW_WIDTH + 100 

            mostro_rect = pygame.Rect(mostro_volante_x, mostro_volante_y, 205, 200)
            jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)

            if mostro_rect.colliderect(jonny_rect):
                if jonny_y >= 330: 
                    life -= 15
                    mostro_attacco_start_time = pygame.time.get_ticks()
                    mostro_volante_x = WINDOW_WIDTH + 100
                    mostro_volante_velocita = -10
                    if life <= 0:
                        game_over()

            for bullet in bullets[:]:
                bullet_rect = pygame.Rect(bullet["x"], bullet["y"], 5, 5)
                if mostro_rect.colliderect(bullet_rect):
                    mostro_volante_vita -= 2
                    bullets.remove(bullet)
    
        if mostro_volante_vita <= 0:
            mostro_volante_alive = False  # Segna il mostro come sconfitto

            text_color = (0, 255, 0)
            border_color = (0, 0, 0)
            font = pygame.font.Font(None, 80)

            text_surface_border = font.render("MISSION COMPLETED", True, border_color)
            text_rect = text_surface_border.get_rect(center=(WINDOW_WIDTH // 2, WINDOW_HEIGHT // 2))

            for offset_x in [-3, 3]:
                for offset_y in [-3, 3]:
                    screen.blit(text_surface_border, (text_rect.x + offset_x, text_rect.y + offset_y))
            
            text_surface = font.render("MISSION COMPLETED", True, text_color)
            screen.blit(text_surface, text_rect)

            pygame.display.update()
            pygame.time.delay(3000)

            scena11_image = pygame.image.load(os.path.join(BACKGROUND_PATH, "Scena11.png"))
            scena11_image = pygame.transform.scale(scena11_image, (WINDOW_WIDTH, WINDOW_HEIGHT))

            screen.blit(scena11_image, (0, 0))
            pygame.display.update()

            font = pygame.font.Font(None, 50)
            text_color = (0, 255, 0)  # Bianco
            border_color = (0, 0, 0)  # Nero

            story_lines = [
                "The winged warrior is finally slain,",
                "Jonny stands, his strength remains.",
                "The jungle whispers, calm once more,",
                "Yet danger lurks beyond the shore."
            ]

            y_position = WINDOW_HEIGHT  # Il testo inizia fuori dallo schermo (in basso)
            speed = 2  # Velocità di scorrimento
            scroll_duration = 8000  # Durata dello scrolling in millisecondi
            start_time = pygame.time.get_ticks()
            skip = False  # Flag per sapere se l'utente vuole skippare

            while pygame.time.get_ticks() - start_time < scroll_duration:
                for event in pygame.event.get():
                    if event.type == pygame.QUIT:
                        quit_game()
                    if event.type == pygame.KEYDOWN and event.key == pygame.K_RETURN:
                        skip = True
                        break

                if skip:
                    break

                screen.blit(scena11_image, (0, 0))

                for i, line in enumerate(story_lines):
                    text_surface_border = font.render(line, True, border_color)
                    text_rect = text_surface_border.get_rect(center=(WINDOW_WIDTH // 2, y_position + i * 50))

                    screen.blit(text_surface_border, (text_rect.x - 2, text_rect.y - 2))
                    screen.blit(text_surface_border, (text_rect.x + 2, text_rect.y - 2))
                    screen.blit(text_surface_border, (text_rect.x - 2, text_rect.y + 2))
                    screen.blit(text_surface_border, (text_rect.x + 2, text_rect.y + 2))

                    text_surface = font.render(line, True, text_color)
                    screen.blit(text_surface, text_rect)

                pygame.display.update()
                y_position -= speed
                pygame.time.delay(15)

            if skip:
                # Mostra immediatamente tutto il testo se SPACE è premuto
                screen.blit(scena11_image, (0, 0))
                for i, line in enumerate(story_lines):
                    text_surface_border = font.render(line, True, border_color)
                    text_rect = text_surface_border.get_rect(center=(WINDOW_WIDTH // 2, y_position + i * 50))
                    screen.blit(text_surface_border, (text_rect.x - 2, text_rect.y - 2))
                    screen.blit(text_surface_border, (text_rect.x + 2, text_rect.y - 2))
                    screen.blit(text_surface_border, (text_rect.x - 2, text_rect.y + 2))
                    screen.blit(text_surface_border, (text_rect.x + 2, text_rect.y + 2))
                    text_surface = font.render(line, True, text_color)
                    screen.blit(text_surface, text_rect)
                pygame.display.update()

            scena12_image = load_image(os.path.join(BACKGROUND_PATH, "Scena12.png"), (WINDOW_WIDTH, WINDOW_HEIGHT))
            screen.blit(scena12_image, (0, 0))
            pygame.display.update()
            pygame.time.delay(5000)  # Pausa di 2 secondi per mostrare la Scena12
               
            # Trasferimento Jonny al background18
            current_background = 18
            jonny_x, jonny_y = 100, 400  # Posizione iniziale di Jonny nel nuovo background
            life = 100  # Ripristina la vita di Jonny

            # Mostra il nuovo background e Jonny con il deltaplano
            screen.blit(background_images[current_background], (0, 0))
            screen.blit(jonny_deltaplano_image, (jonny_x, jonny_y))
            

    # Movimento e disegno del falco nel background18
    if current_background == 18 and falco_data["alive"]:
        # Aggiorna la posizione del falco
        if not falco_data.get("attacking", False):
            falco_data["x"] += falco_data["direction"] * falco_data["speed"]

            # Loop infinito per il falco
            if falco_data["x"] < -200:
                falco_data["x"] = WINDOW_WIDTH
                falco_data["y"] = random.randint(50, 150)

            # Quando il falco si avvicina a Jonny, inizia l'attacco
            if falco_data["x"] <= WINDOW_WIDTH - 200:
                falco_data["attacking"] = True

        if falco_data.get("attacking", False):
            # Calcola la direzione del falco verso Jonny
            falco_x, falco_y = falco_data["x"], falco_data["y"]
            distanza_x = jonny_x - falco_x
            distanza_y = jonny_y - falco_y
            distanza_totale = max(1, math.sqrt(distanza_x ** 2 + distanza_y ** 2))  # Evita divisioni per zero

            # Movimento fluido verso Jonny
            velocita_x = (distanza_x / distanza_totale) * falco_data["speed"]
            velocita_y = (distanza_y / distanza_totale) * falco_data["speed"]

            falco_data["x"] += velocita_x
            falco_data["y"] += velocita_y

            # Controlla collisione con Jonny
            jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)
            falco_rect = pygame.Rect(falco_data["x"], falco_data["y"], 140, 142)

            if jonny_rect.colliderect(falco_rect):
                life -= 0.2  # Jonny perde vita quando il falco lo tocca
                if life <= 0:
                    game_over()

            # Se il falco esce dallo schermo, si resetta
            if falco_data["x"] < -200 or falco_data["y"] < -100 or falco_data["y"] > WINDOW_HEIGHT + 100:
                falco_data["x"] = WINDOW_WIDTH
                falco_data["y"] = random.randint(50, 150)
                falco_data["attacking"] = False

        # Gestione animazione fluida del falco
        falco_data["frame_counter"] += 1
        if falco_data["frame_counter"] >= falco_data["frame_delay"]:
            falco_data["frame_counter"] = 0
            falco_data["frame_index"] = 1 - falco_data["frame_index"]

        current_falco_image = falco1_image if falco_data["frame_index"] == 0 else falco2_image
        screen.blit(current_falco_image, (falco_data["x"], falco_data["y"]))

        # Controlla collisione con i proiettili SOLO per eliminare il falco (non il tesoro)
        falco_rect = pygame.Rect(falco_data["x"], falco_data["y"], 140, 142)
        for bullet in bullets[:]:
            bullet_rect = pygame.Rect(bullet["x"], bullet["y"], 5, 5)
            if bullet_rect.colliderect(falco_rect):
                falco_data["alive"] = False
                treasure6_falling = True
                treasure6_x = falco_data["x"] + 40  # Fai scendere il tesoro dalla posizione del falco
                treasure6_y = -100
                treasure6_direction = 1 if random.random() < 0.5 else -1
                bullets.remove(bullet)
                break

    # Fai scendere il tesoro solo dopo la morte del falco
    if current_background == 18:
        legenda4_width, legenda4_height = 180, 120
        legenda4_x = WINDOW_WIDTH - legenda4_width - 20
        legenda4_y = 20
        screen.blit(legenda4_image, (legenda4_x, legenda4_y))
        # Disegna il tesoro solo se il falco è stato eliminato
        if not falco_data["alive"]:
            if treasure6_falling and not treasures6[0]["collected"]:
                # Movimento piuma: scende e oscilla orizzontalmente
                treasure6_y += 3
                treasure6_x += treasure6_dx * treasure6_direction
                # Cambia direzione ogni tot pixel per effetto piuma
                if treasure6_x < 300 or treasure6_x > 500:
                    treasure6_direction *= -1
                screen.blit(tesoro6_image, (treasure6_x, treasure6_y))
                # Jonny può raccogliere il tesoro anche mentre cade
                if abs(jonny_x - treasure6_x) < 50 and abs(jonny_y - treasure6_y) < 50:
                    treasures6[0]["collected"] = True
                    score += 150
                    treasure6_falling = False
                    jonny_treasure_sound.stop()
                    jonny_treasure_sound.play()
                # Quando arriva a terra, si ferma
                elif treasure6_y >= 400:
                    treasure6_y = 400
                    treasure6_falling = False
                    treasures6[0]["x"] = treasure6_x
                    treasures6[0]["y"] = treasure6_y
            # Disegna e gestisci la raccolta solo se il tesoro è fermo a terra
            if not treasure6_falling and not treasures6[0]["collected"]:
                screen.blit(tesoro6_image, (treasures6[0]["x"], treasures6[0]["y"]))
                if abs(jonny_x - treasures6[0]["x"]) < 50 and abs(jonny_y - treasures6[0]["y"]) < 50:
                    treasures6[0]["collected"] = True
                    score += 150
                    jonny_treasure_sound.stop()
                    jonny_treasure_sound.play()

    # --- CONDOR FIGHT (background 19) ---
    if current_background == 19:
        all_condors_defeated = all(not condor["alive"] for condor in condor_list)

        for condor in condor_list:
            if not condor["alive"]:
                continue

            # Animazione del condor
            condor["frame_counter"] += 1
            if condor["frame_counter"] >= condor["frame_delay"]:
                condor["frame_counter"] = 0
                condor["frame_index"] = 1 - condor["frame_index"]

            condor_image = condor1_image if condor["frame_index"] == 0 else condor2_image

            # Movimento e attacco
            if condor["attacking"]:
                condor["x"] += condor["direction"] * condor["speed"]
                condor["y"] += condor["dy"]
                if not (50 <= condor["y"] <= WINDOW_HEIGHT - 142 - 50):
                    condor["dy"] *= -1
                if condor["x"] < -150:
                    condor.update({
                        "x": random.randint(WINDOW_WIDTH + 50, WINDOW_WIDTH + 150),
                        "y": random.randint(80, WINDOW_HEIGHT - 142 - 20),
                        "attacking": False,
                        "attack_timer": pygame.time.get_ticks() + random.randint(1000, 3000),
                        "alive": True
                    })
            else:
                condor["y"] += condor["dy"]
                if pygame.time.get_ticks() >= condor["attack_timer"]:
                    condor["attacking"] = True
                    condor["direction"] = -1

            # Disegna il condor
            screen.blit(condor_image, (condor["x"], condor["y"]))

            # Collisione con Jonny
            condor_rect = pygame.Rect(condor["x"], condor["y"], 140, 142)
            jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)
            if condor_rect.colliderect(jonny_rect):
                life -= 1.5
                if life <= 0:
                    game_over()

            # Collisione con i proiettili
            for bullet in bullets[:]:
                bullet_rect = pygame.Rect(bullet["x"], bullet["y"], 5, 5)
                if bullet_rect.colliderect(condor_rect):
                    condor["alive"] = False
                    bullets.remove(bullet)

        # Mostra il tesoro solo dopo che tutti i condor sono sconfitti
        if all(not condor["alive"] for condor in condor_list):
            # Attiva la caduta solo la prima volta
            if not treasure7_falling and not treasures7[0]["collected"] and treasure7_y == -100:
                treasure7_falling = True
                treasure7_x = random.randint(300, 500)
                treasure7_y = -100
                treasure7_direction = 1 if random.random() < 0.5 else -1

        # Gestione caduta tesoro7 (come piuma)
        if treasure7_falling and not treasures7[0]["collected"]:
            treasure7_y += 3
            treasure7_x += treasure7_dx * treasure7_direction
            if treasure7_x < 300 or treasure7_x > 500:
                treasure7_direction *= -1
            screen.blit(tesoro7_image, (treasure7_x, treasure7_y))
            # Jonny può raccogliere il tesoro anche mentre cade
            if abs(jonny_x - treasure7_x) < 50 and abs(jonny_y - treasure7_y) < 50:
                treasures7[0]["collected"] = True
                score += 150
                treasure7_falling = False
                jonny_treasure_sound.stop()
                jonny_treasure_sound.play()
            elif treasure7_y >= 400:
                treasure7_y = 400
                treasure7_falling = False
                treasures7[0]["x"] = treasure7_x
                treasures7[0]["y"] = treasure7_y

        # Disegna e gestisci la raccolta solo se il tesoro è fermo a terra e non è stato raccolto
        if not treasure7_falling and not treasures7[0]["collected"] and all(not condor["alive"] for condor in condor_list):
            screen.blit(tesoro7_image, (treasures7[0]["x"], treasures7[0]["y"]))
            if abs(jonny_x - treasures7[0]["x"]) < 50 and abs(jonny_y - treasures7[0]["y"]) < 50:
                treasures7[0]["collected"] = True
                score += 150
                jonny_treasure_sound.stop()
                jonny_treasure_sound.play()

    if current_background == 20:
        NUVOLA_WIDTH, NUVOLA_HEIGHT = 180, 140
        DANNO_COOLDOWN = 1000
        jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)

        # Gestione collisione e animazione nuvole
        for nuvola in nuvola_list:
            nuvola_rect = pygame.Rect(nuvola["x"], nuvola["y"], NUVOLA_WIDTH, NUVOLA_HEIGHT)
            nuvola.setdefault("last_hit", 0)
            if nuvola_rect.colliderect(jonny_rect):
                now = pygame.time.get_ticks()
                if not nuvola.get("collided", False) or now - nuvola["last_hit"] >= DANNO_COOLDOWN:
                    nuvola["collided"] = True
                    nuvola["last_hit"] = now
                    life -= 3
                    if life <= 0:
                        game_over()
            screen.blit(nuvola_tuono_image if nuvola.get("collided", False) else nuvola_image, (nuvola["x"], nuvola["y"]))

        # Se tutte le nuvole sono diventate tuono, attiva la caduta della piuma
        if all(nuvola.get("collided", False) for nuvola in nuvola_list):
            if not treasure8_falling and not getattr(treasures8[0], "collected", False):
                treasure8_falling = True
                treasure8_x = random.randint(300, 500)
                treasure8_y = -100
                treasure8_direction = 1 if random.random() < 0.5 else -1

        # Gestione caduta piuma (tesoro8)
        if treasure8_falling and not treasures8[0]["collected"]:
            treasure8_y += 3
            treasure8_x += treasure8_dx * treasure8_direction
            if treasure8_x < 300 or treasure8_x > 500:
                treasure8_direction *= -1
            screen.blit(tesoro8_image, (treasure8_x, treasure8_y))
            # Jonny può raccogliere la piuma anche mentre cade
            if abs(jonny_x - treasure8_x) < 50 and abs(jonny_y - treasure8_y) < 50:
                treasures8[0]["collected"] = True
                score += 150
                treasure8_falling = False
                jonny_treasure_sound.stop()
                jonny_treasure_sound.play()
            elif treasure8_y >= 400:
                treasure8_y = 400
                treasure8_falling = False
                treasures8[0]["x"] = treasure8_x
                treasures8[0]["y"] = treasure8_y

        # Disegna e gestisci la raccolta solo se la piuma è ferma a terra e non è stata raccolta
        if not treasure8_falling and not treasures8[0]["collected"] and all(nuvola.get("collided", False) for nuvola in nuvola_list):
            screen.blit(tesoro8_image, (treasures8[0]["x"], treasures8[0]["y"]))
            if abs(jonny_x - treasures8[0]["x"]) < 50 and abs(jonny_y - treasures8[0]["y"]) < 50:
                treasures8[0]["collected"] = True
                score += 150
                jonny_treasure_sound.stop()
                jonny_treasure_sound.play()
        
    if current_background == 21:
        NUVOLA_WIDTH, NUVOLA_HEIGHT = 180, 140
        DANNO_COOLDOWN = 1000
        jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)

        # Handle clouds
        for nuvola in nuvola_list:
            nuvola_rect = pygame.Rect(nuvola["x"], nuvola["y"], NUVOLA_WIDTH, NUVOLA_HEIGHT)
            nuvola.setdefault("last_hit", 0)
            if nuvola_rect.colliderect(jonny_rect):
                now = pygame.time.get_ticks()
                if not nuvola.get("collided", False) or now - nuvola["last_hit"] >= DANNO_COOLDOWN:
                    nuvola["collided"] = True
                    nuvola["last_hit"] = now
                    life -= 3
                    if life <= 0:
                        game_over()
            screen.blit(nuvola_tuono_image if nuvola.get("collided", False) else nuvola_image, (nuvola["x"], nuvola["y"]))

        # Initialize monster condor attributes if not already set
        mostro_condor_data.setdefault("speed", 3)
        mostro_condor_data.setdefault("attack_cooldown", 1000)
        mostro_condor_data.setdefault("health", 100)

        if mostro_condor_data["alive"]:
            dx = jonny_x - mostro_condor_data["x"]
            dy = jonny_y - mostro_condor_data["y"]
            distance = math.sqrt(dx**2 + dy**2)
            attack_range = 100

            if distance > attack_range:
                # Chase mode
                direction_x = dx / distance
                direction_y = dy / distance
                mostro_condor_data["x"] += direction_x * mostro_condor_data["speed"]
                mostro_condor_data["y"] += direction_y * mostro_condor_data["speed"]
                mostro_condor_data["attacking"] = False

                # Update normal animation
                mostro_condor_data["frame_counter"] += 1
                if mostro_condor_data["frame_counter"] >= mostro_condor_data["frame_delay"]:
                    mostro_condor_data["frame_counter"] = 0
                    mostro_condor_data["frame_index"] = (mostro_condor_data["frame_index"] + 1) % len(mostro_condor_frames)
                current_mostro_condor = mostro_condor_frames[mostro_condor_data["frame_index"]]
            else:
                # Attack mode
                mostro_condor_data["attacking"] = True
                current_mostro_condor = mostro_condor_attack_image
                current_time = pygame.time.get_ticks()
                if current_time - mostro_condor_data.get("last_attack", 0) > mostro_condor_data["attack_cooldown"]:
                    life -= 10
                    mostro_condor_data["last_attack"] = current_time
                    if life <= 0:
                        game_over()

            # Handle collision with Jonny's bullets
            mostro_condor_rect = pygame.Rect(
                mostro_condor_data["x"], mostro_condor_data["y"], 180, 182
            )
            for bullet in bullets[:]:
                bullet_rect = pygame.Rect(bullet["x"], bullet["y"], 5, 5)
                if bullet_rect.colliderect(mostro_condor_rect):
                    mostro_condor_data["health"] -= 2  # Reduced damage to 2
                    bullets.remove(bullet)

            # Check if the monster is defeated
            if mostro_condor_data["health"] <= 0:
                mostro_condor_data["alive"] = False

            # Draw the monster
            screen.blit(current_mostro_condor, (mostro_condor_data["x"], mostro_condor_data["y"]))

            # Draw the health bar above the monster
            health_bar_width = 100
            health_bar_height = 10
            health_percentage = mostro_condor_data["health"] / 100
            current_health_width = int(health_bar_width * health_percentage)
            health_bar_x = mostro_condor_data["x"] + 40
            health_bar_y = mostro_condor_data["y"] - 20

            pygame.draw.rect(screen, (255, 0, 0), (health_bar_x, health_bar_y, health_bar_width, health_bar_height))  # Red background
            pygame.draw.rect(screen, (0, 255, 0), (health_bar_x, health_bar_y, current_health_width, health_bar_height))  # Green health

        # --- TESORO 9: Caduta solo dopo la sconfitta del mostro condor ---
        # Attiva la caduta solo la prima volta dopo la sconfitta
        if not mostro_condor_data["alive"]:
            if not treasure9_falling and not treasures9[0]["collected"] and treasure9_y == -100:
                treasure9_falling = True
                treasure9_x = random.randint(300, 500)
                treasure9_y = -100
                treasure9_direction = 1 if random.random() < 0.5 else -1

        # Gestione caduta tesoro9 (come piuma)
        if treasure9_falling and not treasures9[0]["collected"]:
            treasure9_y += 3
            treasure9_x += treasure9_dx * treasure9_direction
            if treasure9_x < 300 or treasure9_x > 500:
                treasure9_direction *= -1
            screen.blit(tesoro9_image, (treasure9_x, treasure9_y))
            # Jonny può raccogliere il tesoro anche mentre cade
            if abs(jonny_x - treasure9_x) < 50 and abs(jonny_y - treasure9_y) < 50:
                treasures9[0]["collected"] = True
                score += 150
                jonny_treasure_sound.stop()
                jonny_treasure_sound.play()
                treasure9_falling = False
            elif treasure9_y >= 400:
                treasure9_y = 400
                treasure9_falling = False
                treasures9[0]["x"] = treasure9_x
                treasures9[0]["y"] = treasure9_y

        # Disegna e gestisci la raccolta solo se il tesoro è fermo a terra e non è stato raccolto
        if not treasure9_falling and not treasures9[0]["collected"] and not mostro_condor_data["alive"]:
            screen.blit(tesoro9_image, (treasures9[0]["x"], treasures9[0]["y"]))
            if abs(jonny_x - treasures9[0]["x"]) < 50 and abs(jonny_y - treasures9[0]["y"]) < 50:
                treasures9[0]["collected"] = True
                score += 150
                jonny_treasure_sound.stop()
                jonny_treasure_sound.play()

    if current_background == 21 and jonny_x > WINDOW_WIDTH - 100:
        scena13_image = load_image(os.path.join(BACKGROUND_PATH, "Scena13.png"), (WINDOW_WIDTH, WINDOW_HEIGHT))
        screen.blit(scena13_image, (0, 0))
        pygame.display.update()

        # Testo narrativo a scorrimento verticale
        narrative_text = [
            "In jungle deep where silence grew,",
            "Jonny meets Karu, fierce and true.",
            "He speaks of feathers lost in flight,",
            "And arrows drawn by sacred light."
        ]
        font = pygame.font.Font(None, 50)  # Font per il testo
        text_color = (255, 223, 0)  # Colore del testo giallo
        border_color = (0, 0, 0)  # Colore del bordo (nero)
        text_y = WINDOW_HEIGHT  # Il testo inizia fuori dallo schermo (in basso)
        scroll_speed = 1  # Velocità di scorrimento più lenta
        skip = False  # Flag per sapere se l'utente vuole skippare

        # Loop per il testo a scorrimento
        while text_y > -len(narrative_text) * 50:
            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    quit_game()
                if event.type == pygame.KEYDOWN and event.key == pygame.K_RETURN:
                    skip = True
                    break
            if skip:
                break

            screen.blit(scena13_image, (0, 0))  # Disegna lo sfondo della scena

            for i, line in enumerate(narrative_text):
                text_surface = font.render(line, True, border_color)
                screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 - 2, text_y + i * 50 - 2))
                screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 + 2, text_y + i * 50 - 2))
                screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 - 2, text_y + i * 50 + 2))
                screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 + 2, text_y + i * 50 + 2))
                text_surface = font.render(line, True, text_color)
                screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2, text_y + i * 50))

            pygame.display.update()
            text_y -= scroll_speed  # Scorri il testo verso l'alto
            clock.tick(FPS)

        # Trasferimento Jonny al background22
        current_background = 22
        jonny_x, jonny_y = 100, 400  # Posizione iniziale di Jonny nel nuovo background

        # Mostra il nuovo background e Jonny con il deltaplano
        screen.blit(background_images[current_background], (0, 0))
        screen.blit(jonny_deltaplano_image, (jonny_x, jonny_y))

    if current_background == 22:
        # Gestione stato finale del boss Karu
        if not hasattr(boss_karu, "defeated"):
            boss_karu.defeated = False
            boss_karu.defeat_time = 0
            boss_karu.fade_alpha = 255
            boss_karu.fading = False
            boss_karu.treasure_spawned = False

        if boss_karu.life <= 0 and not boss_karu.defeated:
            boss_karu.defeated = True
            boss_karu.defeat_time = pygame.time.get_ticks()
            boss_karu.fading = False
            boss_karu.fade_alpha = 255

        if boss_karu.defeated:
            # Blocca lo stato su idle, nessun attacco
            boss_karu.state = "idle"
            boss_karu.can_be_hit = False
            # Dopo 2 secondi inizia il fade out
            elapsed = pygame.time.get_ticks() - boss_karu.defeat_time
            if elapsed < 2000:
                # Mostra solo animazione idle
                boss_karu.draw(screen)
            elif not boss_karu.fading:
                boss_karu.fading = True
                boss_karu.fade_alpha = 255
                boss_karu.fade_start = pygame.time.get_ticks()
            elif boss_karu.fading and boss_karu.fade_alpha > 0:
                # Effetto fade out
                fade_elapsed = pygame.time.get_ticks() - boss_karu.fade_start
                boss_karu.fade_alpha = max(0, 255 - int((fade_elapsed / 1000) * 255))
                img = boss_karu.idle_images[boss_karu.current_frame].copy()
                img.set_alpha(boss_karu.fade_alpha)
                screen.blit(img, (boss_karu.x, boss_karu.y))
                # Non disegnare frecce
            else:
                # Dopo il fade, mostra il tesoro finale
                if not boss_karu.treasure_spawned:
                    boss_karu.treasure_spawned = True
                    boss_karu.treasure_x = boss_karu.x + 10
                    boss_karu.treasure_y = boss_karu.y + 40
                    treasures10[0]["x"] = boss_karu.treasure_x
                    treasures10[0]["y"] = boss_karu.treasure_y
                    treasures10[0]["collected"] = False
        else:
            boss_karu.update()
            boss_karu.draw(screen)

        # Disegna il tesoro finale se spawnato e non raccolto
        if getattr(boss_karu, "treasure_spawned", False) and not treasures10[0]["collected"]:
            screen.blit(tesoro10_image, (treasures10[0]["x"], treasures10[0]["y"]))
            jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)
            treasure_rect = pygame.Rect(treasures10[0]["x"], treasures10[0]["y"], 120, 120)
            if jonny_rect.colliderect(treasure_rect):
                treasures10[0]["collected"] = True
                score += 100
                jonny_treasure_sound.stop()
                jonny_treasure_sound.play()

                # Mostra la scena 14 con scritta a scorrimento dopo aver raccolto la piuma sacra
                scena14_image = load_image(os.path.join(BACKGROUND_PATH, "Scena14.png"), (WINDOW_WIDTH, WINDOW_HEIGHT))
                screen.blit(scena14_image, (0, 0))
                pygame.display.update()

                # Testo a scorrimento (puoi cambiarlo)
                font = pygame.font.Font(None, 50)
                text_color = (255, 223, 0)  # Giallo
                border_color = (0, 0, 0)
                final_credits_lines = [
                    "With Karu fallen, silence grows,",
                    "The jungle breathes as sunlight glows.",
                    "If all the feathers Jonny claimed,",
                    "A gift awaits in lands unnamed..."
                ]
                text_y = WINDOW_HEIGHT
                scroll_speed = 1
                skip = False

                while text_y > -len(scroll_text) * 60:
                    for event in pygame.event.get():
                        if event.type == pygame.QUIT:
                            quit_game()
                        if event.type == pygame.KEYDOWN and event.key == pygame.K_RETURN:
                            skip = True
                            break
                    if skip:
                        break

                    screen.blit(scena14_image, (0, 0))
                    for i, line in enumerate(final_credits_lines):
                        text_surface = font.render(line, True, border_color)
                        screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 - 2, text_y + i * 60 - 2))
                        screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2 + 2, text_y + i * 60 + 2))
                        text_surface = font.render(line, True, text_color)
                        screen.blit(text_surface, (WINDOW_WIDTH // 2 - text_surface.get_width() // 2, text_y + i * 60))
                    pygame.display.update()
                    text_y -= scroll_speed
                    clock.tick(60)

                # Attiva il portale di luce DOPO il testo a scorrimento
                showing_light_portal = True
                portal_radius = 0
                jonny_portal_x = jonny_x
                jonny_portal_y = jonny_y
                jonny_portal_scale = 1.0
                jonny_being_teleported = True
                portal_start_time = pygame.time.get_ticks()

        # --- GESTIONE PORTALE DI LUCE (fuori dal ciclo del testo) ---
        if showing_light_portal:
            # Espandi il portale
            portal_radius += 4
            if portal_radius > portal_max_radius:
                portal_radius = portal_max_radius

            # Effetto risucchio: Jonny si muove verso il centro e si rimpicciolisce
            dx = portal_center[0] - jonny_portal_x
            dy = portal_center[1] - jonny_portal_y
            dist = max(1, (dx**2 + dy**2) ** 0.5)
            if dist > 5:
                jonny_portal_x += dx / dist * 4  # Riduci la velocità di risucchio
                jonny_portal_y += dy / dist * 4
                jonny_portal_scale = max(0.2, jonny_portal_scale - 0.008)  # Riduci la velocità di rimpicciolimento
            else:
                jonny_portal_scale = max(0.1, jonny_portal_scale - 0.02)

            # Disegna il background e il portale
            screen.blit(background_images[22], (0, 0))
            # Cerchio di luce (bianco/giallo)
            portal_surface = pygame.Surface((WINDOW_WIDTH, WINDOW_HEIGHT), pygame.SRCALPHA)
            pygame.draw.circle(portal_surface, (255, 255, 180, 180), portal_center, portal_radius)
            screen.blit(portal_surface, (0, 0))

            # Disegna Jonny rimpicciolito che viene risucchiato
            jonny_img_scaled = pygame.transform.scale(
                jonny_fermo,
                (int(80 * jonny_portal_scale), int(100 * jonny_portal_scale))
            )
            screen.blit(jonny_img_scaled, (int(jonny_portal_x), int(jonny_portal_y)))

            pygame.display.update()
            clock.tick(60)

            # Quando Jonny è "sparito", cambia background
            if jonny_portal_scale <= 0.12:
                # pygame.time.delay(800)
                wait_time = 800
                start_time = pygame.time.get_ticks()
                while pygame.time.get_ticks() - start_time < wait_time:
                    for event in pygame.event.get():
                        if event.type == pygame.QUIT:
                            quit_game()
                    pygame.time.delay(20)
                current_background = 23
                jonny_x, jonny_y = 100, 320
                showing_light_portal = False
                jonny_being_teleported = False

    # --- GESTIONE TESORO 11 NEL BACKGROUND 23 (SEMPRE NEL CICLO PRINCIPALE) ---
    if current_background == 23:

        if "life_regenerated_in_23" not in globals():
            life_regenerated_in_23 = False
        if not life_regenerated_in_23:
            life = 100
            life_regenerated_in_23 = True

        # Gestione uscita immediata premendo la X anche in questo background
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                quit_game()

        # Jonny atterra più in basso rispetto a prima (effetto atterraggio)
        if jonny_y > 310:
            jonny_y -= 10
            if jonny_y < 310:
                jonny_y = 310

        for treasure11 in treasures11:
            if not treasure11["collected"]:
                screen.blit(tesoro11_image, (treasure11["x"], treasure11["y"]))
                jonny_rect = pygame.Rect(jonny_x, jonny_y, 80, 100)
                treasure11_rect = pygame.Rect(treasure11["x"], treasure11["y"], 120, 120)
                if jonny_rect.colliderect(treasure11_rect):
                    treasure11["collected"] = True

                    jonny_treasure_sound.stop()
                    jonny_treasure_sound.play()

                    # --- FLASH DI LUCE ---
                    for _ in range(6):
                        flash_surface = pygame.Surface((WINDOW_WIDTH, WINDOW_HEIGHT))
                        flash_surface.fill((255, 255, 255))
                        flash_surface.set_alpha(180)
                        screen.blit(flash_surface, (0, 0))
                        pygame.display.update()
                        pygame.time.delay(80)
                        screen.blit(background_images[23], (0, 0))
                        pygame.display.update()
                        pygame.time.delay(80)

                    # --- AUMENTO PROGRESSIVO DELLA VITA (allunga la barra rispetto a quella attuale) ---
                    if score >= 2000:
                        life_bar_max_width = 300
                    else:
                        life_bar_max_width = 200

                    target_life = min(100, life + 50)
                    while life < target_life:
                        life += 2
                        life_bar_width = int((life / 100) * life_bar_max_width)
                        pygame.draw.rect(screen, (255, 0, 0), (10, 10, life_bar_max_width, 20))
                        pygame.draw.rect(screen, (0, 255, 0), (10, 10, life_bar_width, 20))
                        font = pygame.font.Font(None, 36)
                        jonny_text = font.render("Jonny", True, (255, 255, 255))
                        jonny_text_rect = jonny_text.get_rect(center=(10 + life_bar_max_width // 2, 10 + 10))
                        screen.blit(jonny_text, jonny_text_rect)
                        pygame.display.update()
                        pygame.time.delay(15)
                    life = target_life

        # Disegna la barra della vita con larghezza aumentata SOLO dopo aver raccolto il tesoro11 e se il punteggio è almeno 2000
        if current_background == 23 and score >= 2000 and treasures11[0]["collected"]:
            life_bar_max_width = 300
        else:
            life_bar_max_width = 200

        pygame.draw.rect(screen, (255, 0, 0), (10, 10, life_bar_max_width, 20))
        pygame.draw.rect(screen, (0, 255, 0), (10, 10, int(life / 100 * life_bar_max_width), 20))
        font = pygame.font.Font(None, 36)
        jonny_text = font.render("Jonny", True, (255, 255, 255))
        jonny_text_rect = jonny_text.get_rect(center=(10 + life_bar_max_width // 2, 10 + 10))
        screen.blit(jonny_text, jonny_text_rect)
            
    pygame.display.update()
    clock.tick(FPS)
pygame.quit()
sys.exit()