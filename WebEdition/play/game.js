// Generated from Jonny_In_the_Jungle_Optimized.py. Comments reference Python line numbers.
function* adventure(g,skipIntro){
  g.quit_game=function(){
    pygame.quit(); // 8
    sys.exit(); // 9
  }; // 7
  g.show_final_credits_on_image=function*($screen,$credits_image){
    let $alpha,$border,$border_color,$border_rect,$char,$credits_lines,$displayed,$dx,$dy,$fade_surface,$font,$line,$line_height,$prev_line,$temp_y,$text_color,$text_rect,$text_surface,$total_height,$x_center,$y,$y_start;
    $credits_lines = ["","Game, Code & Art:","Echo_Maik Games & Generative Design",""]; // 12
    $font = pygame.font.Font(null,54); // 18
    $text_color = [255,140,0]; // 19
    $border_color = [0,0,0]; // 20
    $line_height = 70; // 21
    $total_height = (len($credits_lines)*$line_height); // 22
    $y_start = ((Math.floor($screen.get_height()/2)-Math.floor($total_height/2))+80); // 23
    $x_center = Math.floor($screen.get_width()/2); // 24
    $fade_surface = pygame.Surface([$screen.get_width(),$screen.get_height()]); // 25
    $fade_surface.fill([0,0,0]); // 26
    for ($alpha of range(255,(-1),(-10))) {
      $screen.blit($credits_image,[0,0]); // 29
      $fade_surface.set_alpha($alpha); // 30
      $screen.blit($fade_surface,[0,0]); // 31
      pygame.display.update(); // 32
      (yield 20); // 33
    } // 28
    $y = $y_start; // 34
    for ($line of $credits_lines) {
      $displayed = ""; // 36
      for ($char of $line) {
        $displayed += $char; // 38
        $screen.blit($credits_image,[0,0]); // 39
        $temp_y = $y_start; // 40
        for ($prev_line of $credits_lines.slice(0,py_index($credits_lines,$line))) {
          $text_surface = $font.render($prev_line,true,$text_color); // 43
          $text_rect = $text_surface.get_rect("center",[$x_center,$temp_y]); // 44
          $screen.blit($text_surface,$text_rect); // 45
          $temp_y += $line_height; // 46
        } // 42
        $text_surface = $font.render($displayed,true,$text_color); // 48
        $text_rect = $text_surface.get_rect("center",[$x_center,$y]); // 49
        for ([$dx,$dy] of [[(-2),0],[2,0],[0,(-2)],[0,2]]) {
          $border = $font.render($displayed,true,$border_color); // 51
          $border_rect = $border.get_rect("center",[($x_center+$dx),($y+$dy)]); // 52
          $screen.blit($border,$border_rect); // 53
        } // 50
        $screen.blit($text_surface,$text_rect); // 54
        pygame.display.update(); // 55
        (yield 80); // 56
      } // 37
      $y += $line_height; // 57
      (yield 500); // 58
    } // 35
    (yield 4000); // 59
  }; // 11
  pygame.init(); // 62
  pygame.mixer.init(); // 63
  g.BASE_PATH = getattr(sys,"_MEIPASS",os.path.dirname(__file__)); // 66
  g.BACKGROUND_PATH = os.path.join(g.BASE_PATH,"Background"); // 69
  g.CHARACTER_PATH = os.path.join(g.BASE_PATH,"Personaggi"); // 70
  g.SOUND_PATH = os.path.join(g.BASE_PATH,"Testing_Sounds"); // 71
  g.music_tracks = ["Indie_1.mp3"].map(($track)=>(os.path.join(g.SOUND_PATH,$track))); // 74
  g.jonny_shoot_sound = pygame.mixer.Sound(os.path.join(g.SOUND_PATH,"Jonny_Shoot.mp3")); // 80
  g.jonny_shoot_sound.set_volume(0.1); // 81
  g.jonny_treasure_sound = pygame.mixer.Sound(os.path.join(g.SOUND_PATH,"Jonny_Treasure.mp3")); // 83
  g.jonny_treasure_sound.set_volume(0.2); // 84
  g.jump_sound = pygame.mixer.Sound(os.path.join(g.SOUND_PATH,"Jump_Sound.mp3")); // 86
  g.jump_sound.set_volume(0.2); // 87
  g.golem_attack_sound = pygame.mixer.Sound(os.path.join(g.SOUND_PATH,"Golem_Attack_Sound.mp3")); // 89
  g.golem_attack_sound.set_volume(0.2); // 90
  g.jonny_whip_sound = pygame.mixer.Sound(os.path.join(g.SOUND_PATH,"Jonny_Whip.mp3")); // 92
  g.jonny_whip_sound.set_volume(0.2); // 93
  g.duskar_attack_sound = pygame.mixer.Sound(os.path.join(g.SOUND_PATH,"Duskar_Attack_Sound.mp3")); // 95
  g.duskar_attack_sound.set_volume(1.0); // 96
  g.mostro_volante_attack_sound = pygame.mixer.Sound(os.path.join(g.SOUND_PATH,"MostroVoltante_Attack_Sound.mp3")); // 98
  g.mostro_volante_attack_sound.set_volume(1.0); // 99
  g.karu_attack_sound = pygame.mixer.Sound(os.path.join(g.SOUND_PATH,"Karu_Attack_Sound.mp3")); // 101
  g.karu_attack_sound.set_volume(1.0); // 102
  if (((!os.path.exists(g.SOUND_PATH)) || (!all(g.music_tracks.map(($track)=>(os.path.exists($track))))))) {
    sys.exit("Errore: File audio mancanti."); // 106
  } // 105
  pygame.mixer.music.load(g.music_tracks[0]); // 109
  pygame.mixer.music.play((-1)); // 110
  pygame.mixer.music.set_volume(0.5); // 111
  pygame.mixer.music.set_endevent(pygame.USEREVENT); // 112
  [g.WINDOW_WIDTH,g.WINDOW_HEIGHT,g.FPS] = [800,600,60]; // 115
  g.screen = pygame.display.set_mode([g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 116
  pygame.display.set_caption("Jonny in the Jungle"); // 117
  g.clock = pygame.time.Clock(); // 118
  g.draw_speech_bubble=speech;
  g.draw_text=function($text,$font,$color,$x,$y){
    let $text_obj;
    $text_obj = $font.render($text,true,$color); // 133
    g.screen.blit($text_obj,[$x,$y]); // 134
  }; // 131
  g.fade_in_image=function*($image,$screen,$clock,$duration=3){
    let $alpha,$alpha_step,$fade_surface;
    $fade_surface = pygame.Surface([g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 138
    $fade_surface.fill([0,0,0]); // 139
    $alpha_step = Math.floor(255/($duration*30)); // 140
    for ($alpha of range(0,256,$alpha_step)) {
      if (g.phase==="intro" && g.skipIntro) return;
      $fade_surface.set_alpha((255-$alpha)); // 142
      $screen.blit($image,[0,0]); // 143
      $screen.blit($fade_surface,[0,0]); // 144
      pygame.display.update(); // 145
      (yield 1000/30); // 146
    } // 141
  }; // 136
  g.type_text=function*($screen,$text,$font,$color,$x,$y,$speed=50){
    let $i;
    for ($i of range(len($text))) {
      g.draw_text($text.slice(0,($i+1)),$font,$color,$x,$y); // 151
      pygame.display.update(); // 152
      (yield $speed); // 153
    } // 150
  }; // 148
  g.game_over=function*(){
    let $alpha,$event,$fade_surface,$scaled_game_over,$start_time,$wait_time;
    $fade_surface = pygame.Surface([g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 179
    $fade_surface.fill([0,0,0]); // 180
    for ($alpha of range(0,180,10)) {
      $fade_surface.set_alpha($alpha); // 182
      g.screen.blit(g.screen.copy(),[0,0]); // 183
      g.screen.blit($fade_surface,[0,0]); // 184
      pygame.display.update(); // 185
      (yield 30); // 186
    } // 181
    $scaled_game_over = pygame.transform.scale(g.game_over_image,[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 187
    g.screen.blit($scaled_game_over,[0,0]); // 188
    pygame.display.update(); // 189
    $wait_time = 3000; // 190
    $start_time = pygame.time.get_ticks(); // 191
    while (((pygame.time.get_ticks()-$start_time)<$wait_time)) {
      for ($event of pygame.event.get()) {
        if (($event.type===pygame.QUIT)) {
          g.quit_game(); // 195
        } // 194
      } // 193
      (yield 50); // 196
    } // 192
    throw restart;
  }; // 177
  g.background_images = [load_image(os.path.join(g.BACKGROUND_PATH,"Giungla.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Giungla1.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Sentiero.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Casa.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Casa1.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Test5.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Rifugio.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Tempio.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Tempio1.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Tempio2.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Regno_Fuoco.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Tempio3.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Jana_City.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Villaggio_Fiume.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Fiume.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Fiume2.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Fiume3.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Fiume4.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Cielo.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Cielo1.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Cielo2.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Cielo3.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Cielo4.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]),load_image(os.path.join(g.BACKGROUND_PATH,"Ponte.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT])]; // 421
  g.cover_image = load_image(os.path.join(g.BACKGROUND_PATH,"Copertina.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 448
  g.scena1_image = load_image(os.path.join(g.BACKGROUND_PATH,"Scena1.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 449
  g.scena2_image = load_image(os.path.join(g.BACKGROUND_PATH,"Scena2.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 450
  g.jonny_fermo = load_image(os.path.join(g.CHARACTER_PATH,"Jonny_Fermo.png"),[80,100]); // 451
  g.jonny_salta = load_image(os.path.join(g.CHARACTER_PATH,"Jonny_Salta.png"),[80,100]); // 452
  g.jonny_salta_spara = load_image(os.path.join(g.CHARACTER_PATH,"Jonny_Salta_Spara.png"),[80,100]); // 453
  g.jonny_spara = load_image(os.path.join(g.CHARACTER_PATH,"Jonny_Spara.png"),[80,100]); // 454
  g.jonny_rema = load_image(os.path.join(g.CHARACTER_PATH,"Jonny_Rema.png"),[60,80]); // 455
  g.jonny_frusta = load_image(os.path.join(g.CHARACTER_PATH,"Jonny_Frusta.png"),[80,100]); // 456
  g.monster_snake = load_image(os.path.join(g.CHARACTER_PATH,"Mostro_Serpente.png"),[100,100]); // 457
  g.erbusto1 = load_image(os.path.join(g.BACKGROUND_PATH,"Erbusto1.png"),[100,100]); // 458
  g.erbusto2 = load_image(os.path.join(g.BACKGROUND_PATH,"Erbusto2.png"),[100,100]); // 459
  g.treasure_image = load_image(os.path.join(g.BACKGROUND_PATH,"Tesoro.png"),[50,50]); // 460
  g.rock_image = load_image(os.path.join(g.BACKGROUND_PATH,"Roccia.png"),[40,40]); // 461
  g.bullet_image = load_image(os.path.join(g.BACKGROUND_PATH,"Proiettile.png"),[5,5]); // 462
  g.enemy_bullet_image = load_image(os.path.join(g.BACKGROUND_PATH,"Proiettile.png"),[5,5]); // 463
  g.tesoro1_image = load_image(os.path.join(g.BACKGROUND_PATH,"Tesoro1.png"),[50,50]); // 464
  g.nemico_spara = load_image(os.path.join(g.CHARACTER_PATH,"Nemico_Spara.png"),[80,100]); // 465
  g.mostro_scimmia = load_image(os.path.join(g.CHARACTER_PATH,"Mostro_Scimmia.png"),[100,120]); // 466
  g.mostro_pipistrello_destra = load_image(os.path.join(g.CHARACTER_PATH,"Mostro_Pipistrello_Destra.png"),[60,60]); // 467
  g.mostro_pipistrello_sinistra = load_image(os.path.join(g.CHARACTER_PATH,"Mostro_Pipistrello_Sinistra.png"),[60,60]); // 468
  g.amico_indiano_image = load_image(os.path.join(g.CHARACTER_PATH,"Amico_Indiano.png"),[80,100]); // 469
  g.duello_indiano1_image = load_image(os.path.join(g.CHARACTER_PATH,"Duello_Indiano1.png"),[80,100]); // 470
  g.duello_indiano2_image = load_image(os.path.join(g.CHARACTER_PATH,"Duello_Indiano2.png"),[80,100]); // 471
  g.golem_image = load_image(os.path.join(g.CHARACTER_PATH,"Golem.png"),[200,300]); // 472
  g.golem_cammina = load_image(os.path.join(g.CHARACTER_PATH,"Golem_Cammina.png"),[200,300]); // 473
  g.golem_cammina1 = load_image(os.path.join(g.CHARACTER_PATH,"Golem_Cammina1.png"),[200,300]); // 474
  g.golem_attacca = load_image(os.path.join(g.CHARACTER_PATH,"Golem_Attacca.png"),[200,300]); // 475
  g.tesoro2_image = load_image(os.path.join(g.BACKGROUND_PATH,"Tesoro2.png"),[100,100]); // 476
  g.jana_image = load_image(os.path.join(g.CHARACTER_PATH,"Jana.png"),[65,95]); // 477
  g.jana_profilo_image = load_image(os.path.join(g.CHARACTER_PATH,"Jana_Profilo.png"),[55,90]); // 478
  g.tesoro3_image = load_image(os.path.join(g.BACKGROUND_PATH,"Tesoro3.png"),[100,100]); // 479
  g.tesoro4_image = load_image(os.path.join(g.BACKGROUND_PATH,"Tesoro4.png"),[80,80]); // 480
  g.rocks_image = load_image(os.path.join(g.BACKGROUND_PATH,"Rocce_Caduta.png"),[100,100]); // 481
  g.freccia_destra = load_image(os.path.join(g.BACKGROUND_PATH,"Freccia_Destra.png"),[50,50]); // 482
  g.freccia_sinistra = load_image(os.path.join(g.BACKGROUND_PATH,"Freccia_Sinistra.png"),[50,50]); // 483
  g.indiano_legato_image = load_image(os.path.join(g.CHARACTER_PATH,"indiano_legato.png"),[120,150]); // 484
  g.boss_posa_image = load_image(os.path.join(g.CHARACTER_PATH,"Boss_Posa.png"),[300,350]); // 485
  g.boss_fermo = load_image(os.path.join(g.CHARACTER_PATH,"Boss_Fermo.png"),[300,350]); // 486
  g.boss_cammina1 = load_image(os.path.join(g.CHARACTER_PATH,"Boss_Cammina1.png"),[300,350]); // 487
  g.boss_cammina2 = load_image(os.path.join(g.CHARACTER_PATH,"Boss_Cammina2.png"),[300,350]); // 488
  g.boss_scatto = load_image(os.path.join(g.CHARACTER_PATH,"Boss_Scatto.png"),[300,350]); // 489
  g.boss_pugno = load_image(os.path.join(g.CHARACTER_PATH,"Boss_Pugno.png"),[320,370]); // 490
  g.indiano1_legato_image = load_image(os.path.join(g.CHARACTER_PATH,"Indiano_Legato1.png"),[110,140]); // 491
  g.tesoro5_image = load_image(os.path.join(g.BACKGROUND_PATH,"Tesoro5.png"),[80,80]); // 492
  g.jana_profilo2_image = load_image(os.path.join(g.CHARACTER_PATH,"Jana_Profilo2.png"),[55,90]); // 493
  g.amico_indiano2_image = load_image(os.path.join(g.CHARACTER_PATH,"Amico_Indiano2.png"),[110,140]); // 494
  g.amako_padre_image = load_image(os.path.join(g.CHARACTER_PATH,"Amako_Padre.png"),[70,120]); // 495
  g.mostro_pirana_image = load_image(os.path.join(g.CHARACTER_PATH,"Mostro_Pirana.png"),[80,110]); // 496
  g.mostro_pirana2_image = load_image(os.path.join(g.CHARACTER_PATH,"Mostro_Pirana2.png"),[80,110]); // 497
  g.canoa_image = load_image(os.path.join(g.BACKGROUND_PATH,"Canoa.png"),[210,100]); // 498
  g.rami_image = load_image(os.path.join(g.BACKGROUND_PATH,"Rami.png"),[200,200]); // 499
  g.crocodile_image = load_image(os.path.join(g.CHARACTER_PATH,"Crocodile_1.png"),[170,71]); // 500
  g.crocodile2_image = load_image(os.path.join(g.CHARACTER_PATH,"Crocodile_2.png"),[270,115]); // 501
  g.mostro_volante_fermo_image = load_image(os.path.join(g.CHARACTER_PATH,"Mostro_Volante_Fermo.png"),[205,200]); // 502
  g.mostro_volante_attacca_image = load_image(os.path.join(g.CHARACTER_PATH,"Mostro_Volante_Attacca.png"),[216,167]); // 503
  g.jonny_deltaplano_image = load_image(os.path.join(g.CHARACTER_PATH,"Jonny_Deltaplano.png"),[160,120]); // 504
  g.falco1_image = load_image(os.path.join(g.CHARACTER_PATH,"Falco1.png"),[140,142]); // 505
  g.falco2_image = load_image(os.path.join(g.CHARACTER_PATH,"Falco2.png"),[140,142]); // 506
  g.condor1_image = load_image(os.path.join(g.CHARACTER_PATH,"Condor1.png"),[140,142]); // 507
  g.condor2_image = load_image(os.path.join(g.CHARACTER_PATH,"Condor2.png"),[140,142]); // 508
  g.nuvola_image = load_image(os.path.join(g.BACKGROUND_PATH,"Nuvola.png"),[200,150]); // 509
  g.nuvola_tuono_image = load_image(os.path.join(g.BACKGROUND_PATH,"Nuvola_Tuono.png"),[160,160]); // 510
  g.mostro_condor1_image = load_image(os.path.join(g.CHARACTER_PATH,"mostro_condor1.png"),[180,182]); // 511
  g.mostro_condor2_image = load_image(os.path.join(g.CHARACTER_PATH,"mostro_condor2.png"),[180,182]); // 512
  g.mostro_condor3_image = load_image(os.path.join(g.CHARACTER_PATH,"mostro_condor3.png"),[180,182]); // 513
  g.mostro_condor4_image = load_image(os.path.join(g.CHARACTER_PATH,"mostro_condor4.png"),[180,182]); // 514
  g.mostro_condor_attack_image = load_image(os.path.join(g.CHARACTER_PATH,"mostro_condor5.png"),[180,182]); // 515
  g.karu_idle1_image = load_image(os.path.join(g.CHARACTER_PATH,"Karu_idle1.png"),[104,153]); // 516
  g.karu_idle2_image = load_image(os.path.join(g.CHARACTER_PATH,"Karu_idle2.png"),[110,153]); // 517
  g.karu_shoot_image = load_image(os.path.join(g.CHARACTER_PATH,"Karu_shoot.png"),[114,153]); // 518
  g.karu_shoot_release_image = load_image(os.path.join(g.CHARACTER_PATH,"Karu_shoot_release.png"),[114,153]); // 519
  g.karu_aimup_image = load_image(os.path.join(g.CHARACTER_PATH,"Karu_aim_up.png"),[110,153]); // 520
  g.karu_aimup_release_image = load_image(os.path.join(g.CHARACTER_PATH,"Karu_aim_up_release.png"),[107,153]); // 521
  g.freccia_karu_image = load_image(os.path.join(g.CHARACTER_PATH,"Freccia_Karu.png"),[90,22]); // 522
  g.freccia_karu_diagonale_image = load_image(os.path.join(g.CHARACTER_PATH,"Freccia_diagonale_Karu.png"),[70,40]); // 523
  g.freccia_karu_verticale_image = load_image(os.path.join(g.CHARACTER_PATH,"Freccia_verticale_Karu.png"),[28,135]); // 524
  g.tesoro6_image = load_image(os.path.join(g.BACKGROUND_PATH,"Tesoro6.png"),[80,80]); // 525
  g.tesoro7_image = load_image(os.path.join(g.BACKGROUND_PATH,"Tesoro7.png"),[80,80]); // 526
  g.tesoro8_image = load_image(os.path.join(g.BACKGROUND_PATH,"Tesoro8.png"),[100,100]); // 527
  g.tesoro9_image = load_image(os.path.join(g.BACKGROUND_PATH,"Tesoro9.png"),[100,100]); // 528
  g.tesoro10_image = load_image(os.path.join(g.BACKGROUND_PATH,"Tesoro10.png"),[120,120]); // 529
  g.legenda_image = load_image(os.path.join(g.BACKGROUND_PATH,"legenda.png"),[180,120]); // 530
  g.legenda1_image = load_image(os.path.join(g.BACKGROUND_PATH,"legenda1.png"),[180,120]); // 531
  g.game_over_image = load_image(os.path.join(g.BACKGROUND_PATH,"game_over.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 532
  g.legenda2_image = load_image(os.path.join(g.BACKGROUND_PATH,"legenda2.png"),[180,120]); // 533
  g.legenda3_image = load_image(os.path.join(g.BACKGROUND_PATH,"legenda3.png"),[180,120]); // 534
  g.jonny_deltaplano_move_image = load_image(os.path.join(g.CHARACTER_PATH,"Jonny_Deltaplano_Move.png"),[160,120]); // 535
  g.pause_image = load_image(os.path.join(g.BACKGROUND_PATH,"pause.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 536
  g.legenda4_image = load_image(os.path.join(g.BACKGROUND_PATH,"legenda4.png"),[180,120]); // 537
  g.tesoro11_image = load_image(os.path.join(g.BACKGROUND_PATH,"Tesoro11.png"),[80,120]); // 538
  g.load_images_with_size=function($base_path,$filenames,$size){
    let $filename;
    return $filenames.map(($filename)=>(load_image(os.path.join($base_path,$filename),$size))); // 543
  }; // 542
  g.letter_images = Object.fromEntries(["C","D","N","S","U"].map(($letter)=>[$letter,load_image(os.path.join(g.BACKGROUND_PATH,("Lettera_"+$letter+".png")),[50,50])])); // 546
  g.jonny_sentiero_frames = g.load_images_with_size(g.CHARACTER_PATH,["Jonny_Sentiero.png","Jonny_Sentiero1.png"],[80,100]); // 550
  g.jonny_cammina_frames = g.load_images_with_size(g.CHARACTER_PATH,["Jonny_Cammina.png","Jonny_Cammina1.png"],[80,100]); // 555
  g.duello_cammina_frames = g.load_images_with_size(g.CHARACTER_PATH,["Duello_Cammina1.png","Duello_Cammina2.png","Duello_Cammina3.png"],[80,100]); // 560
  g.wood_image = load_image(os.path.join(g.BACKGROUND_PATH,"Legno.png"),[100,20]); // 563
  g.current_background = 0; // 566
  [g.jonny_x,g.jonny_y] = [100,400]; // 567
  [g.velocity,g.jump_count,g.score,g.life] = [3,15,0,100]; // 568
  [g.is_jumping,g.snake_alive,g.running] = [false,true,true]; // 569
  g.showing_light_portal = false; // 570
  g.portal_radius = 0; // 571
  g.portal_max_radius = 400; // 572
  g.portal_center = [Math.floor(g.WINDOW_WIDTH/2),(Math.floor(g.WINDOW_HEIGHT/2)+50)]; // 573
  g.jonny_portal_x = 0; // 574
  g.jonny_portal_y = 0; // 575
  g.jonny_portal_scale = 1.0; // 576
  g.jonny_being_teleported = false; // 577
  g.portal_start_time = 0; // 578
  [g.frame_index,g.frame_delay,g.frame_counter]=[0,8,0];
  [g.bullets,g.rocks] = [[],[]]; // 584
  g.bullet_velocity=14;
  g.scroll_text = "echo_maik games presents: Jonny in the Jungle"; // 588
  g.scroll_font = pygame.font.Font(null,32); // 589
  g.scroll_color = [255,255,0]; // 590
  g.scroll_border_color = [0,0,0]; // 591
  g.scroll_speed = 2; // 592
  g.scroll_x = g.WINDOW_WIDTH; // 593
  g.draw_scrolling_text=function(){
    let $border_surface,$dx,$dy,$text_surface,$y;
    if (((!contains(g,"scroll_x")) || (g.current_background!==0))) {
      g.scroll_x = g.WINDOW_WIDTH; // 598
    } // 597
    if ((g.current_background===0)) {
      $text_surface = g.scroll_font.render(g.scroll_text,true,g.scroll_color); // 600
      $border_surface = g.scroll_font.render(g.scroll_text,true,g.scroll_border_color); // 601
      $y = (g.WINDOW_HEIGHT-40); // 602
      for ([$dx,$dy] of [[(-2),0],[2,0],[0,(-2)],[0,2]]) {
        g.screen.blit($border_surface,[(g.scroll_x+$dx),($y+$dy)]); // 605
      } // 604
      g.screen.blit($text_surface,[g.scroll_x,$y]); // 606
      g.scroll_x -= g.scroll_speed; // 607
      if ((g.scroll_x<(-$text_surface.get_width()))) {
        g.scroll_x = g.WINDOW_WIDTH; // 609
      } // 608
    } // 599
  }; // 595
  g.bushes = [250,400].map(($x)=>({["x"]:$x,["y"]:400,["cut"]:false})); // 612
  g.treasures = [[300,150],[500,200],[700,250]].map(([$x,$y])=>({["x"]:$x,["y"]:$y,["collected"]:false,["background"]:0})); // 613
  g.treasures.push(...[{["x"]:420,["y"]:250,["collected"]:false,["background"]:1}]); // 614
  g.treasures1 = [100,300,500].map(($x)=>({["x"]:$x,["y"]:150,["collected"]:false,["background"]:3})); // 615
  g.treasures2 = [{["x"]:200,["y"]:400,["collected"]:false,["background"]:5}]; // 616
  g.treasures3 = [150,550].map(($x)=>({["x"]:$x,["y"]:200,["collected"]:false,["background"]:6})); // 617
  g.treasures4 = [{["x"]:400,["y"]:300,["collected"]:false,["background"]:7}]; // 618
  g.treasures6 = [{["x"]:random.randint(300,500),["y"]:250,["collected"]:false,["background"]:18}]; // 619
  g.treasure6_falling = false; // 620
  g.treasure6_x = random.randint(300,500); // 621
  g.treasure6_y = (-100); // 622
  g.treasure6_dx = 2; // 623
  g.treasure6_direction = 1; // 624
  g.treasures7 = [{["x"]:random.randint(300,500),["y"]:250,["collected"]:false,["background"]:19}]; // 625
  g.treasure7_falling = false; // 626
  g.treasure7_x = random.randint(300,500); // 627
  g.treasure7_y = (-100); // 628
  g.treasure7_dx = 2; // 629
  g.treasure7_direction = 1; // 630
  g.treasures8 = [{["x"]:random.randint(300,500),["y"]:250,["collected"]:false,["background"]:20}]; // 631
  g.treasure8_falling = false; // 632
  g.treasure8_x = random.randint(300,500); // 633
  g.treasure8_y = (-100); // 634
  g.treasure8_dx = 2; // 635
  g.treasure8_direction = 1; // 636
  g.treasures9 = [{["x"]:random.randint(300,500),["y"]:250,["collected"]:false,["background"]:20}]; // 637
  g.treasure9_falling = false; // 638
  g.treasure9_x = random.randint(300,500); // 639
  g.treasure9_y = (-100); // 640
  g.treasure9_dx = 2; // 641
  g.treasure9_direction = 1; // 642
  g.treasures10 = [{["x"]:400,["y"]:300,["collected"]:false,["background"]:22}]; // 643
  g.treasures11 = [{["x"]:400,["y"]:305,["collected"]:false,["background"]:23}]; // 644
  g.snake = {["x"]:600,["y"]:400,["direction"]:(-1)}; // 647
  g.nemico = {["x"]:600,["y"]:400,["alive"]:true,["bullets"]:[]}; // 648
  g.nemico_bullet_velocity = (-5); // 649
  g.mostro_scimmia_data = {["x"]:600,["y"]:150,["alive"]:true,["is_jumping"]:false,["jump_count"]:10}; // 650
  g.amico_indiano_data = {["x"]:600,["y"]:400,["messages"]:["Impressive, you\u2019ve proven your strength","but beware, the treasure guards its light.","Take it, and something ancient will stir,","a force as old as the sun itself"],["current_message_index"]:0,["interacted"]:false}; // 651
  g.woods = [{["x"]:400,["y"]:300},{["x"]:600,["y"]:250}]; // 660
  g.duello_indiano1 = {["x"]:500,["y"]:400,["life"]:100,["alive"]:true,["width"]:80,["height"]:100,["attacking"]:false,["direction"]:1,["speed"]:2,["frame_index"]:0,["frame_delay"]:10,["frame_counter"]:0}; // 664
  g.golem_data = {["x"]:600,["y"]:200,["alive"]:false,["speed"]:2,["direction"]:(-1),["life"]:100,["current_frame"]:0,["frame_delay"]:15,["frame_counter"]:0,["attacking"]:false,["attack_timer"]:0}; // 669
  g.pipistrelli = [[650,80,0],[800,100,2500]].map(([$x,$y,$t])=>({["x"]:$x,["y"]:$y,["direction"]:(-1),["attacking"]:false,["attack_timer"]:$t,["alive"]:true,["speed"]:2})); // 674
  g.BossKaru=class {constructor(){this.__init__()}
    __init__(){
      const $self=this;
      $self.x = (g.WINDOW_WIDTH-220); // 679
      $self.y = 200; // 680
      $self.state = "idle"; // 681
      $self.idle_images = [g.karu_idle1_image,g.karu_idle2_image]; // 682
      $self.shoot_images = [g.karu_shoot_image,g.karu_shoot_release_image]; // 683
      $self.aimup_images = [g.karu_aimup_image,g.karu_aimup_release_image]; // 684
      $self.current_frame = 0; // 685
      $self.frame_counter = 0; // 686
      $self.frame_delay = 20; // 687
      $self.attack_timer = (pygame.time.get_ticks()+random.randint(3000,5000)); // 688
      $self.attack_phase = 0; // 689
      $self.attack_start_time = 0; // 690
      $self.life = 100; // 691
      $self.can_be_hit = true; // 692
      $self.arrows = []; // 693
    }; // 678
    *update(){
      const $self=this;
      let $arrow,$arrow_rect,$bullet,$bullet_rect,$jonny_rect,$karu_rect,$now,$x_vert;
      $now = pygame.time.get_ticks(); // 696
      if (($self.state==="idle")) {
        $self.can_be_hit = true; // 698
        $self.frame_counter = mod(($self.frame_counter+1),$self.frame_delay); // 699
        if (($self.frame_counter===0)) {
          $self.current_frame = (1-$self.current_frame); // 701
        } // 700
        if (($now>=$self.attack_timer)) {
          $self.state = random.choice(["attack_horizontal","attack_vertical"]); // 703
          $self.attack_phase = 0; // 704
          $self.attack_start_time = $now; // 705
          $self.can_be_hit = false; // 706
        } // 702
      } else {
        $self.can_be_hit = false; // 708
        if (($self.state==="attack_horizontal")) {
          if ((($self.attack_phase===0) && (($now-$self.attack_start_time)>500))) {
            $self.attack_phase = 1; // 711
            $self.attack_start_time = $now; // 712
          } else {
            if (($self.attack_phase===1)) {
              g.karu_attack_sound.stop(); // 714
              g.karu_attack_sound.play(); // 715
              py_append($self.arrows,{["x"]:$self.x,["y"]:($self.y+60),["dx"]:(-12),["dy"]:0,["image"]:g.freccia_karu_image}); // 716
              $self.attack_phase = 2; // 717
              $self.attack_start_time = $now; // 718
            } else {
              if ((($self.attack_phase===2) && (($now-$self.attack_start_time)>400))) {
                $self.state = "idle"; // 720
                $self.attack_timer = ($now+random.randint(1200,2000)); // 721
              } // 719
            } // 713
          } // 710
        } else {
          if (($self.state==="attack_vertical")) {
            if ((($self.attack_phase===0) && (($now-$self.attack_start_time)>500))) {
              $self.attack_phase = 1; // 724
              $self.attack_start_time = $now; // 725
            } else {
              if (($self.attack_phase===1)) {
                g.karu_attack_sound.stop(); // 727
                g.karu_attack_sound.play(); // 728
                py_append($self.arrows,{["x"]:($self.x+40),["y"]:($self.y+30),["dx"]:(-12),["dy"]:(-6),["image"]:g.freccia_karu_diagonale_image}); // 729
                $self.attack_phase = 2; // 736
                $self.attack_start_time = $now; // 737
              } else {
                if ((($self.attack_phase===2) && (($now-$self.attack_start_time)>400))) {
                  $self.state = "idle"; // 739
                  $self.attack_timer = ($now+random.randint(1200,2000)); // 740
                } // 738
              } // 726
            } // 723
          } // 722
        } // 709
      } // 697
      for ($arrow of $self.arrows.slice(0)) {
        $arrow["x"] += py_get($arrow,"dx",0); // 743
        $arrow["y"] += py_get($arrow,"dy",0); // 744
        if (((py_get($arrow,"image")===g.freccia_karu_diagonale_image) && (($arrow["x"]<0) || ($arrow["y"]<0) || ($arrow["x"]>g.WINDOW_WIDTH) || ($arrow["y"]>g.WINDOW_HEIGHT)))) {
          $x_vert = random.randint(0,(g.WINDOW_WIDTH-260)); // 749
          py_append($self.arrows,{["x"]:$x_vert,["y"]:0,["dx"]:0,["dy"]:12,["image"]:g.freccia_karu_verticale_image}); // 750
          py_remove($self.arrows,$arrow); // 757
          continue; // 758
        } // 746
        if ((($arrow["x"]<(-50)) || ($arrow["y"]<(-50)) || ($arrow["x"]>(g.WINDOW_WIDTH+50)) || ($arrow["y"]>(g.WINDOW_HEIGHT+50)))) {
          py_remove($self.arrows,$arrow); // 761
        } // 760
      } // 742
      $jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 762
      for ($arrow of $self.arrows.slice(0)) {
        $arrow_rect = pygame.Rect($arrow["x"],$arrow["y"],40,20); // 764
        if ($jonny_rect.colliderect($arrow_rect)) {
          g.life -= ((py_get($arrow,"image")===g.freccia_karu_verticale_image)?20:10); // 767
          py_remove($self.arrows,$arrow); // 768
          if ((g.life<=0)) {
            (yield* g.game_over()); // 770
          } // 769
        } // 765
      } // 763
      $karu_rect = pygame.Rect($self.x,($self.y+20),114,133); // 772
      for ($bullet of g.bullets.slice(0)) {
        $bullet_rect = pygame.Rect($bullet["x"],$bullet["y"],5,5); // 774
        if (($karu_rect.colliderect($bullet_rect) && $self.can_be_hit)) {
          $self.life -= 2; // 776
          py_remove(g.bullets,$bullet); // 777
          if (($self.life<=0)) {
            $self.life = 0; // 779
          } // 778
        } // 775
      } // 773
    }; // 695
    draw($screen){
      const $self=this;
      let $arrow,$bar_height,$bar_width,$bar_x,$bar_y,$current_health_width,$font,$img,$text_surface,$text_x,$text_y;
      if (($self.state==="idle")) {
        $img = $self.idle_images[$self.current_frame]; // 783
      } else {
        if (($self.state==="attack_horizontal")) {
          $img = $self.shoot_images[(($self.attack_phase>=1)?1:0)]; // 785
        } else {
          if (($self.state==="attack_vertical")) {
            $img = $self.aimup_images[(($self.attack_phase>=1)?1:0)]; // 787
          } else {
            $img = $self.idle_images[0]; // 789
          } // 786
        } // 784
      } // 782
      $screen.blit($img,[$self.x,$self.y]); // 790
      for ($arrow of $self.arrows) {
        $screen.blit($arrow["image"],[$arrow["x"],$arrow["y"]]); // 792
      } // 791
      $bar_width = 250; // 793
      $bar_height = 20; // 794
      $bar_x = ((g.WINDOW_WIDTH-$bar_width)-20); // 795
      $bar_y = 10; // 796
      pygame.draw.rect($screen,[255,0,0],[$bar_x,$bar_y,$bar_width,$bar_height],0); // 797
      $current_health_width = int((($bar_width*$self.life)/100)); // 798
      pygame.draw.rect($screen,[0,255,0],[$bar_x,$bar_y,$current_health_width,$bar_height],0); // 799
      $font = pygame.font.Font(null,36); // 800
      $text_surface = $font.render("Karu",true,[255,255,255]); // 801
      $text_x = ($bar_x+Math.floor(($bar_width-$text_surface.get_width())/2)); // 802
      $text_y = ($bar_y+Math.floor(($bar_height-$text_surface.get_height())/2)); // 803
      $screen.blit($text_surface,[$text_x,$text_y]); // 804
    }; // 781
  }; // 677
  g.boss_karu = new g.BossKaru(); // 806
  g.pirana_list = [[200,350],[400,380],[600,400]].map(([$x,$h])=>({["x"]:$x,["y"]:650,["jumping"]:false,["jump_timer"]:0,["jump_height"]:$h})); // 809
  g.crocodile_data = {["x"]:400,["y"]:400,["width"]:80,["height"]:110,["direction"]:1,["speed"]:2,["frame"]:0,["frame_delay"]:20,["frame_counter"]:0,["is_moving"]:true,["pause_timer"]:(pygame.time.get_ticks()+random.randint(2000,5000)),["pause_duration"]:random.randint(1000,3000)}; // 811
  g.falco_data = {["x"]:700,["y"]:100,["direction"]:(-1),["speed"]:3,["frame_index"]:0,["frame_delay"]:10,["frame_counter"]:0,["alive"]:true}; // 819
  g.condor_list = [[650,100],[850,180],[1050,140]].map(([$x,$y])=>({["x"]:$x,["y"]:$y,["direction"]:(-1),["dy"]:random.uniform(0.5,2.0),["speed"]:random.randint(6,10),["frame_index"]:0,["frame_counter"]:0,["frame_delay"]:8,["attacking"]:false,["attack_timer"]:(pygame.time.get_ticks()+random.randint(2500,5000)),["alive"]:true,["visible"]:true,["visibility_timer"]:pygame.time.get_ticks()})); // 820
  g.nuvola_list = [[380,100],[100,150],[550,260]].map(([$x,$y])=>({["x"]:$x,["y"]:$y,["collided"]:false})); // 828
  g.mostro_condor_frames = [g.mostro_condor1_image,g.mostro_condor2_image,g.mostro_condor3_image,g.mostro_condor4_image]; // 830
  g.mostro_condor_data = {["x"]:600,["y"]:200,["alive"]:true,["attacking"]:false,["frame_index"]:0,["frame_counter"]:0,["frame_delay"]:10,["frames"]:g.mostro_condor_frames}; // 837
  [g.last_whip_time,g.whip_cooldown] = [0,500]; // 849
  g.falling_rocks = []; // 853
  g.shake_screen = false; // 854
  g.shake_intensity = 5; // 855
  g.shake_duration = 2000; // 856
  g.shake_start_time = 0; // 857
  g.rocks_falling = false; // 858
  g.rock_fall_start_time = 0; // 859
  g.rock_spawn_interval = 700; // 860
  g.last_rock_spawn_time = 0; // 861
  g.transition_delay = 3000; // 864
  g.transition_start_time = 0; // 865
  g.allow_transition = false; // 866
  g.attack_delay = 5000; // 869
  g.last_attack_time = 0; // 870
  g.falling_branches = []; // 873
  g.branch_spawn_interval = 2000; // 874
  g.last_branch_spawn_time = 0; // 875
  g.jana_data = {["x"]:400,["y"]:410,["message"]:"HELP!",["interacted"]:false,["image"]:"normal",["profilo_offset"]:20}; // 878
  g.show_intro_scene=function*(){
    let $border_color,$event,$idx,$jungle_font,$line,$line_y,$offset_x,$offset_y,$running,$scroll_speed,$story,$text_color,$text_surface,$text_x,$text_y;
    $jungle_font = pygame.font.Font(null,36); // 913
    $text_color = [34,139,34]; // 914
    $border_color = [0,0,0]; // 915
    $story = ["Jonny, once again, follows the glowing sun,","chasing adventure, toward a treasure that can't be outrun.","A true explorer at heart, his journey has only just begun!"]; // 916
    (yield* g.fade_in_image(g.scena1_image,g.screen,g.clock,3)); // 921
    $text_y = g.WINDOW_HEIGHT; // 922
    $scroll_speed = 1; // 923
    $running = true; // 924
    if (g.skipIntro) return;
    while ($running) {
      for ($event of pygame.event.get()) {
        if (($event.type===pygame.QUIT)) {
          g.quit_game(); // 929
        } else {
          if ((($event.type===pygame.KEYDOWN) && ($event.key===pygame.K_RETURN))) {
            return null; // 931
          } // 930
        } // 928
      } // 927
      g.screen.blit(g.scena1_image,[0,0]); // 933
      for ([$idx,$line] of enumerate($story)) {
        $line_y = ($text_y+($idx*40)); // 937
        $text_x = Math.floor(g.WINDOW_WIDTH/2); // 938
        $text_surface = $jungle_font.render($line,true,$border_color); // 941
        for ([$offset_x,$offset_y] of [[(-2),(-2)],[2,(-2)],[(-2),2],[2,2]]) {
          g.screen.blit($text_surface,[(($text_x-Math.floor($text_surface.get_width()/2))+$offset_x),($line_y+$offset_y)]); // 943
        } // 942
        $text_surface = $jungle_font.render($line,true,$text_color); // 946
        g.screen.blit($text_surface,[($text_x-Math.floor($text_surface.get_width()/2)),$line_y]); // 947
      } // 936
      $text_y -= $scroll_speed; // 949
      if ((($text_y+(len($story)*40))<0)) {
        $running = false; // 953
      } // 952
      pygame.display.update(); // 955
      (yield 1000/60); // 956
    } // 926
    (yield 1000); // 958
  }; // 912
  g.phase="intro";
  if (!skipIntro) (yield* g.show_intro_scene()); // 961
  g.smooth_transition_to_background=function*($image,$screen,$clock,$duration=2){
    let $alpha,$alpha_step,$event,$fade_surface;
    $fade_surface = pygame.Surface([$screen.get_width(),$screen.get_height()]); // 965
    $fade_surface.fill([0,0,0]); // 966
    $alpha_step = Math.floor(255/($duration*60)); // 967
    for ($alpha of range(0,256,$alpha_step)) {
      for ($event of pygame.event.get()) {
        if (($event.type===pygame.QUIT)) {
          g.quit_game(); // 971
        } // 970
      } // 969
      $screen.blit($image,[0,0]); // 972
      $fade_surface.set_alpha((255-$alpha)); // 973
      $screen.blit($fade_surface,[0,0]); // 974
      pygame.display.update(); // 975
      (yield 1000/60); // 976
    } // 968
  }; // 963
  [g.canoa_x,g.canoa_y] = [500,380]; // 978
  g.is_on_canoa = false; // 979
  g.mostro_volante_alive = true; // 980
  g.phase="play";
  while (g.running) {
    g.keys = pygame.key.get_pressed(); // 987
    advanceBullets(g);
    g.screen.blit(g.background_images[g.current_background],[0,0]); // 1022
    if (((g.current_background===3) && g.nemico["alive"])) {
      g.screen.blit(g.nemico_spara,[g.nemico["x"],g.nemico["y"]]); // 1025
      g.draw_speech_bubble("These diamonds are mine!",g.nemico["x"],g.nemico["y"],pygame.font.Font(null,27)); // 1026
      if (((!contains(g.nemico,"nemico_last_shot")) || ((pygame.time.get_ticks()-py_get(g.nemico,"nemico_last_shot",0))>2000))) {
        py_append(g.nemico["bullets"],{["x"]:g.nemico["x"],["y"]:(g.nemico["y"]+30)}); // 1031
        g.nemico["nemico_last_shot"] = pygame.time.get_ticks(); // 1032
      } // 1029
      g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 1034
      for (g.bullet of g.nemico["bullets"].slice(0)) {
        g.bullet["x"] += g.nemico_bullet_velocity; // 1036
        g.screen.blit(g.enemy_bullet_image,[g.bullet["x"],g.bullet["y"]]); // 1038
        g.bullet_rect = pygame.Rect(g.bullet["x"],g.bullet["y"],5,5); // 1040
        if (g.jonny_rect.colliderect(g.bullet_rect)) {
          g.life -= 10; // 1042
          py_remove(g.nemico["bullets"],g.bullet); // 1043
          if ((g.life<=0)) {
            (yield* g.game_over()); // 1045
          } // 1044
        } else {
          if ((g.bullet["x"]<0)) {
            py_remove(g.nemico["bullets"],g.bullet); // 1047
          } // 1046
        } // 1041
      } // 1035
      for (g.bullet of g.bullets.slice(0)) {
        g.bullet_rect = pygame.Rect(g.bullet["x"],g.bullet["y"],5,5); // 1051
        g.nemico_rect = pygame.Rect(g.nemico["x"],g.nemico["y"],80,100); // 1052
        if (g.nemico_rect.colliderect(g.bullet_rect)) {
          py_remove(g.bullets,g.bullet); // 1054
          g.nemico["alive"] = false; // 1055
        } // 1053
      } // 1050
    } // 1024
    g.showing_scene5 = false; // 1057
    if (g.current_background===7) drawTemple(g);
    if ((g.current_background===7)) {
      if ((!contains(g,"entry_time"))) {
        g.entry_time = pygame.time.get_ticks(); // 1061
      } // 1060
      g.attack_delay_time = 3000; // 1063
      for (g.pipistrello of g.pipistrelli) {
        if ((!g.pipistrello["alive"])) {
          continue; // 1067
        } // 1066
        g.pipistrello_image = ((mod(pygame.time.get_ticks(),400)<200)?g.mostro_pipistrello_destra:g.mostro_pipistrello_sinistra); // 1070
        g.pipistrello_image = pygame.transform.scale(g.pipistrello_image,[80,80]); // 1071
        if (((!g.pipistrello["attacking"]) && (pygame.time.get_ticks()>=g.pipistrello["attack_timer"]))) {
          g.pipistrello["attacking"] = true; // 1075
          g.pipistrello["speed"] = 2; // 1076
        } // 1074
        if (g.pipistrello["attacking"]) {
          g.pipistrello["x"] -= g.pipistrello["speed"]; // 1079
          g.pipistrello["y"] += g.pipistrello["speed"]; // 1080
          g.pipistrello["speed"] += 0.5; // 1081
          g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 1083
          g.pipistrello_rect = pygame.Rect(g.pipistrello["x"],g.pipistrello["y"],60,60); // 1084
          if (g.jonny_rect.colliderect(g.pipistrello_rect)) {
            g.life -= 10; // 1088
            py_update(g.pipistrello,{["x"]:random.randint(Math.floor(g.WINDOW_WIDTH/2),(g.WINDOW_WIDTH-60)),["y"]:random.randint(50,150),["attacking"]:false,["attack_timer"]:(pygame.time.get_ticks()+2000)}); // 1089
            if ((g.life<=0)) {
              (yield* g.game_over()); // 1096
            } // 1095
          } // 1087
          if ((g.pipistrello["y"]>g.WINDOW_HEIGHT)) {
            py_update(g.pipistrello,{["x"]:random.randint(Math.floor(g.WINDOW_WIDTH/2),(g.WINDOW_WIDTH-60)),["y"]:random.randint(50,150),["attacking"]:false,["attack_timer"]:(pygame.time.get_ticks()+2000)}); // 1100
          } // 1099
        } // 1078
        if (((g.keys[pygame.K_s] || g.keys[pygame.K_k]) && g.jonny_rect.colliderect(g.pipistrello_rect))) {
          g.pipistrello["alive"] = false; // 1109
        } // 1108
        g.screen.blit(g.pipistrello_image,[g.pipistrello["x"],g.pipistrello["y"]]); // 1112
      } // 1065
      for (g.bullet of g.nemico["bullets"]) {
        g.screen.blit(g.enemy_bullet_image,[g.bullet["x"],g.bullet["y"]]); // 1151
        g.bullet_rect = pygame.Rect(g.bullet["x"],g.bullet["y"],5,5); // 1152
        if (g.jonny_rect.colliderect(g.bullet_rect)) {
          g.life -= 10; // 1154
          py_remove(g.nemico["bullets"],g.bullet); // 1155
          if ((g.life<=0)) {
            (yield* g.game_over()); // 1157
          } // 1156
        } // 1153
      } // 1150
      if (g.jonny_x>g.WINDOW_WIDTH-120 && !g.showing_scene5) endQuake(g);
      if (((g.jonny_x>(g.WINDOW_WIDTH-120)) && (!g.showing_scene5))) {
        g.showing_scene5 = true; // 1160
        g.scena5_path = os.path.join(g.BACKGROUND_PATH,"Scena5.png"); // 1162
        if (os.path.exists(g.scena5_path)) {
          g.scena5_image = load_image(g.scena5_path,[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 1164
          (yield* g.smooth_transition_to_background(g.scena5_image,g.screen,g.clock,2)); // 1166
          g.screen.blit(g.scena5_image,[0,0]); // 1168
          pygame.display.update(); // 1169
          g.font = pygame.font.Font(null,36); // 1172
          g.text_color = [255,223,0]; // 1173
          g.border_color = [0,0,0]; // 1174
          g.narration_lines = ["Deep in the jungle, shadows play,","A golden glow guides the way.","Three symbols bright, a hidden key,","Unravel the light, and you shall see."]; // 1176
          g.y_position = 100; // 1183
          g.completed_lines = []; // 1184
          for (g.line of g.narration_lines) {
            g.displayed_text = ""; // 1187
            for (g.i of range(0,len(g.line),2)) {
              g.displayed_text += g.line.slice(g.i,(g.i+2)); // 1190
              g.screen.blit(g.scena5_image,[0,0]); // 1192
              g.temp_y_position = 100; // 1194
              for (g.completed_line of g.completed_lines) {
                g.completed_surface = g.font.render(g.completed_line,true,g.border_color); // 1196
                g.screen.blit(g.completed_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.completed_surface.get_width()/2))-2),(g.temp_y_position-2)]); // 1197
                g.screen.blit(g.completed_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.completed_surface.get_width()/2))+2),(g.temp_y_position-2)]); // 1198
                g.screen.blit(g.completed_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.completed_surface.get_width()/2))-2),(g.temp_y_position+2)]); // 1199
                g.screen.blit(g.completed_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.completed_surface.get_width()/2))+2),(g.temp_y_position+2)]); // 1200
                g.completed_surface = g.font.render(g.completed_line,true,g.text_color); // 1201
                g.screen.blit(g.completed_surface,[(Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.completed_surface.get_width()/2)),g.temp_y_position]); // 1202
                g.temp_y_position += 40; // 1203
              } // 1195
              g.text_surface = g.font.render(g.displayed_text,true,g.border_color); // 1206
              g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))-2),(g.y_position-2)]); // 1207
              g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))+2),(g.y_position-2)]); // 1208
              g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))-2),(g.y_position+2)]); // 1209
              g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))+2),(g.y_position+2)]); // 1210
              g.text_surface = g.font.render(g.displayed_text,true,g.text_color); // 1214
              g.screen.blit(g.text_surface,[(Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2)),g.y_position]); // 1215
              pygame.display.update(); // 1217
              (yield 100); // 1218
            } // 1189
            py_append(g.completed_lines,g.line); // 1220
            g.y_position += 40; // 1221
          } // 1186
          (yield 3000); // 1222
        } // 1163
        g.current_background = 8; // 1224
        g.jonny_x = 50; // 1225
        g.showing_scene5 = false; // 1226
      } // 1159
    } // 1059
    if ((g.current_background===8)) {
      if ((!contains(g,"letters"))) {
        g.letters = random.sample(["S","U","N","C","D"],5); // 1231
        g.letter_positions = range(len(g.letters)).map(($i)=>([((Math.floor(g.WINDOW_WIDTH/2)-250)+($i*120)),Math.floor(g.WINDOW_HEIGHT/2)])); // 1232
        g.collected_letters = []; // 1236
        g.errors = 0; // 1237
        g.arrows = []; // 1238
        g.light_active = false; // 1239
        g.light_alpha = 0; // 1240
        g.light_height = 0; // 1241
        for (g.letter of g.letters) {
          g.letter_images[g.letter] = pygame.transform.scale(g.letter_images[g.letter],[80,80]); // 1245
        } // 1244
        g.arrow_image = pygame.transform.scale(g.freccia_destra,[70,70]); // 1246
      } // 1230
      g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 1249
      for ([g.i,g.letter] of enumerate(g.letters.slice(0))) {
        g.letter_rect = pygame.Rect(g.letter_positions[g.i][0],g.letter_positions[g.i][1],80,80); // 1251
        if (g.jonny_rect.colliderect(g.letter_rect)) {
          py_append(g.collected_letters,g.letter); // 1253
          py_pop(g.letters,g.i); // 1254
          py_pop(g.letter_positions,g.i); // 1255
          break; // 1256
        } else {
          g.screen.blit(g.letter_images[g.letter],g.letter_positions[g.i]); // 1258
        } // 1252
      } // 1250
      g.font = pygame.font.Font(null,74); // 1261
      g.collected_word = g.collected_letters.join(""); // 1262
      if ((g.collected_word==="SUN")) {
        g.draw_text(g.collected_word,g.font,[0,255,0],(Math.floor(g.WINDOW_WIDTH/2)-100),50); // 1265
        if ((!g.light_active)) {
          g.light_active = true; // 1267
          g.light_alpha = 0; // 1268
          g.light_height = 0; // 1269
        } // 1266
      } else {
        if (((len(g.collected_word)>0) && (!py_startswith("SUN",g.collected_word)))) {
          g.errors += 1; // 1271
          if ((g.errors>=3)) {
            g.arrows = range(10).map(($_)=>({["x"]:random.randint(50,(g.WINDOW_WIDTH-50)),["y"]:random.randint((-200),(-50)),["dy"]:8,["image"]:g.arrow_image})); // 1274
            g.errors = 0; // 1278
          } // 1272
          (g.collected_letters.length=0); // 1279
          g.letters = random.sample(["S","U","N","C","D"],5); // 1280
          g.letter_positions = range(len(g.letters)).map(($i)=>([((Math.floor(g.WINDOW_WIDTH/2)-250)+($i*120)),Math.floor(g.WINDOW_HEIGHT/2)])); // 1281
          g.draw_text("RESET",g.font,[255,0,0],(Math.floor(g.WINDOW_WIDTH/2)-100),50); // 1285
        } else {
          g.draw_text(g.collected_word,g.font,[255,255,255],(Math.floor(g.WINDOW_WIDTH/2)-100),50); // 1287
        } // 1270
      } // 1264
      for (g.arrow of g.arrows.slice(0)) {
        g.arrow["y"] += g.arrow["dy"]; // 1291
        g.screen.blit(g.arrow["image"],[g.arrow["x"],g.arrow["y"]]); // 1292
        g.arrow_rect = pygame.Rect(g.arrow["x"],g.arrow["y"],70,70); // 1293
        if (g.jonny_rect.colliderect(g.arrow_rect)) {
          g.life -= 10; // 1295
          py_remove(g.arrows,g.arrow); // 1296
          if ((g.life<=0)) {
            (yield* g.game_over()); // 1298
          } // 1297
        } else {
          if ((g.arrow["y"]>g.WINDOW_HEIGHT)) {
            py_remove(g.arrows,g.arrow); // 1300
          } // 1299
        } // 1294
      } // 1290
      if (g.light_active) {
        g.light_alpha = min((g.light_alpha+5),150); // 1304
        g.light_height = min((g.light_height+10),g.WINDOW_HEIGHT); // 1305
        g.light_surface = pygame.Surface([200,g.light_height],pygame.SRCALPHA); // 1308
        g.light_surface.fill([255,255,0,g.light_alpha]); // 1309
        g.light_x = (Math.floor(g.WINDOW_WIDTH/2)-100); // 1310
        g.light_y = 0; // 1311
        g.screen.blit(g.light_surface,[g.light_x,g.light_y]); // 1312
        g.light_rect = pygame.Rect(g.light_x,g.light_y,200,g.light_height); // 1315
        if (((g.light_height>=g.WINDOW_HEIGHT) && g.jonny_rect.colliderect(g.light_rect))) {
          g.jonny_y = max((g.jonny_y-5),(-100)); // 1317
          if ((g.jonny_y<=(-100))) {
            (yield 500); // 1319
            g.current_background = 9; // 1320
            g.light_active = false; // 1321
            (g.collected_letters.length=0); // 1322
            g.jonny_x = 100; // 1324
            g.jonny_y = 400; // 1325
            g.is_jumping = false; // 1326
            g.jump_count = 15; // 1327
            if ((contains(g,"materializing_phase"))) {
              g.materializing_phase = 0; // 1330
            } // 1329
            if ((contains(g,"materialization_start_time"))) {
              g.materialization_start_time = 0; // 1332
            } // 1331
            if ((contains(g,"speech_start_time"))) {
              g.speech_start_time = 0; // 1334
            } // 1333
          } // 1318
        } // 1316
      } // 1303
    } // 1228
    if ((g.current_background===2)) {
      g.frame_counter += 1; // 1338
      if ((g.frame_counter>=g.frame_delay)) {
        g.frame_counter = 0; // 1340
        g.frame_index = mod((g.frame_index+1),len(g.jonny_sentiero_frames)); // 1341
      } // 1339
      if (g.keys[pygame.K_LEFT]) {
        if ((g.jonny_x>0)) {
          g.jonny_x = max(0,(g.jonny_x-g.velocity)); // 1346
        } // 1345
        g.current_image = g.jonny_cammina_frames[g.frame_index]; // 1347
      } else {
        if (g.keys[pygame.K_RIGHT]) {
          g.jonny_x = min((g.WINDOW_WIDTH-80),(g.jonny_x+g.velocity)); // 1349
          g.current_image = g.jonny_cammina_frames[g.frame_index]; // 1350
        } else {
          g.current_image = g.jonny_fermo; // 1352
        } // 1348
      } // 1344
      g.upper_limit = Math.floor(g.WINDOW_HEIGHT/2); // 1356
      if (g.keys[pygame.K_UP]) {
        if ((g.jonny_y>g.upper_limit)) {
          g.jonny_y = max(g.upper_limit,(g.jonny_y-3)); // 1359
          g.current_image = g.jonny_sentiero_frames[g.frame_index]; // 1360
        } // 1358
      } // 1357
      if (g.keys[pygame.K_DOWN]) {
        g.jonny_y = min((480-100),(g.jonny_y+3)); // 1362
        g.current_image = g.jonny_sentiero_frames[g.frame_index]; // 1363
      } // 1361
      if (g.is_jumping) {
        g.current_image = g.jonny_salta; // 1367
      } // 1366
      if (g.keys[pygame.K_a]) {
        g.current_image = g.jonny_spara; // 1371
      } // 1370
      if (g.keys[pygame.K_s]) {
        g.current_image = g.jonny_frusta; // 1374
      } // 1373
      g.jonny_y = max(g.upper_limit,min((480-100),g.jonny_y)); // 1377
      g.house_center_x = Math.floor(g.WINDOW_WIDTH/2); // 1380
      g.house_width = 150; // 1381
      g.house_top_y = 250; // 1382
      g.house_bottom_y = 450; // 1383
      if ((((g.house_center_x-Math.floor(g.house_width/2))<=g.jonny_x && g.jonny_x<=(g.house_center_x+Math.floor(g.house_width/2))) && (g.house_top_y<=g.jonny_y && g.jonny_y<=g.house_bottom_y))) {
        g.current_background = 3; // 1389
        [g.jonny_x,g.jonny_y] = [100,400]; // 1390
        g.font = pygame.font.Font(null,36); // 1391
        g.story = "Through the jungle, Jonny pressed on,\nuntil a wooden house appeared at dawn.\nIs someone inside, where the sun hasn\u2019t shone?"; // 1392
        (yield* g.fade_in_image(g.scena2_image,g.screen,g.clock,3)); // 1393
        g.y_position = 100; // 1394
        g.x_position = 150; // 1395
        g.draw_text_with_border=function($screen,$text,$font,$text_color,$border_color,$x,$y){
          let $border_surface,$dx,$dy,$offsets,$text_surface;
          $offsets = [[(-2),(-2)],[2,(-2)],[(-2),2],[2,2]]; // 1398
          for ([$dx,$dy] of $offsets) {
            $border_surface = $font.render($text,true,$border_color); // 1400
            $screen.blit($border_surface,[($x+$dx),($y+$dy)]); // 1401
          } // 1399
          $text_surface = $font.render($text,true,$text_color); // 1402
          $screen.blit($text_surface,[$x,$y]); // 1403
        }; // 1397
        g.skip = false; // 1405
        for (g.line of g.story.split("\n")) {
          g.displayed_text = ""; // 1407
          for (g.char of g.line) {
            for (g.event of pygame.event.get()) {
              if (((g.event.type===pygame.KEYDOWN) && (g.event.key===pygame.K_RETURN))) {
                g.skip = true; // 1411
                break; // 1412
              } // 1410
            } // 1409
            if (g.skip) {
              break; // 1414
            } // 1413
            g.displayed_text += g.char; // 1415
            g.draw_text_with_border(g.screen,g.displayed_text,g.font,[144,238,144],[0,0,0],g.x_position,g.y_position); // 1416
            pygame.display.update(); // 1417
            (yield 50); // 1418
          } // 1408
          if (g.skip) {
            break; // 1420
          } // 1419
          g.y_position += 40; // 1421
        } // 1406
        if ((!g.skip)) {
          (yield 1000); // 1424
        } // 1423
      } // 1384
    } // 1336
    if ((g.current_background!==2)) {
      if (g.is_on_canoa) {
        g.current_image = g.jonny_rema; // 1429
        g.is_jumping = false; // 1431
      } else {
        if ((contains([18,19,20,21,22],g.current_background))) {
          g.current_image = g.jonny_deltaplano_image; // 1433
          g.is_jumping = false; // 1436
          g.deltaplano_moving = false; // 1439
          if (g.keys[pygame.K_LEFT]) {
            g.jonny_x = max(0,(g.jonny_x-g.velocity)); // 1441
            g.deltaplano_moving = true; // 1442
          } // 1440
          if (g.keys[pygame.K_RIGHT]) {
            if ((g.current_background===17)) {
              g.max_bridge_x = int((g.WINDOW_WIDTH*0.65)); // 1448
              if ((g.jonny_x<g.max_bridge_x)) {
                g.jonny_x = min(g.max_bridge_x,(g.jonny_x+g.velocity)); // 1450
              } else {
                g.jonny_x = g.max_bridge_x; // 1452
              } // 1449
            } else {
              g.jonny_x = min((g.WINDOW_WIDTH-80),(g.jonny_x+g.velocity)); // 1454
            } // 1446
            g.deltaplano_moving = true; // 1455
          } // 1444
          if (g.keys[pygame.K_UP]) {
            g.jonny_y = max((-100),(g.jonny_y-g.velocity)); // 1457
            g.deltaplano_moving = true; // 1458
          } // 1456
          if (g.keys[pygame.K_DOWN]) {
            g.jonny_y = min(g.WINDOW_HEIGHT,(g.jonny_y+g.velocity)); // 1460
            g.deltaplano_moving = true; // 1461
          } // 1459
          if (g.deltaplano_moving) {
            g.current_image = g.jonny_deltaplano_move_image; // 1465
          } else {
            g.current_image = g.jonny_deltaplano_image; // 1467
          } // 1464
          if (((g.current_background===18) && (g.jonny_y>g.WINDOW_HEIGHT))) {
            g.current_background = 19; // 1471
            g.jonny_y = (-100); // 1472
          } else {
            if (((g.current_background===19) && (g.jonny_y>g.WINDOW_HEIGHT))) {
              g.current_background = 20; // 1474
              g.jonny_y = (-100); // 1475
            } // 1473
          } // 1470
        } else {
          if ((g.is_jumping && g.keys[pygame.K_a])) {
            g.current_image = g.jonny_salta_spara; // 1479
          } else {
            if (g.is_jumping) {
              g.current_image = g.jonny_salta; // 1481
            } else {
              if (g.keys[pygame.K_s]) {
                g.current_image = g.jonny_frusta; // 1483
              } else {
                if (g.keys[pygame.K_a]) {
                  g.current_image = g.jonny_spara; // 1485
                } else {
                  if ((g.keys[pygame.K_LEFT] || g.keys[pygame.K_RIGHT])) {
                    g.frame_counter += 1; // 1487
                    if ((g.frame_counter>=g.frame_delay)) {
                      g.frame_counter = 0; // 1489
                      g.frame_index = mod((g.frame_index+1),len(g.jonny_cammina_frames)); // 1490
                    } // 1488
                    g.current_image = g.jonny_cammina_frames[g.frame_index]; // 1491
                  } else {
                    g.current_image = g.jonny_fermo; // 1493
                  } // 1486
                } // 1484
              } // 1482
            } // 1480
          } // 1478
        } // 1432
      } // 1428
    } // 1427
    if (g.keys[pygame.K_RIGHT]) {
      g.jonny_x += g.velocity; // 1499
      if (((g.current_background===9) && (g.jonny_x>Math.floor(g.WINDOW_WIDTH/2.5)))) {
        g.jonny_x = Math.floor(g.WINDOW_WIDTH/2.5); // 1503
      } else {
        if ((g.current_background===17)) {
          g.max_bridge_x = int((g.WINDOW_WIDTH*0.65)); // 1507
          if ((g.jonny_x>g.max_bridge_x)) {
            g.jonny_x = g.max_bridge_x; // 1509
          } // 1508
        } else {
          if (((g.current_background===6) && (g.jonny_x>(g.WINDOW_WIDTH-80)))) {
            g.jonny_x = (g.WINDOW_WIDTH-80); // 1513
          } else {
            if (((g.current_background===8) && (!g.treasures4[0]["collected"]) && (g.jonny_x>(g.WINDOW_WIDTH-80)))) {
              g.jonny_x = (g.WINDOW_WIDTH-80); // 1517
            } else {
              if (((g.current_background===5) && g.golem_data["alive"] && (g.jonny_x>(g.WINDOW_WIDTH-80)))) {
                g.jonny_x = (g.WINDOW_WIDTH-80); // 1521
              } else {
                if (((g.current_background===8) && (g.jonny_x>(g.WINDOW_WIDTH-80)))) {
                  g.jonny_x = (g.WINDOW_WIDTH-80); // 1525
                } else {
                  if (((g.current_background===4) && g.duello_indiano1["alive"] && (g.jonny_x>(g.WINDOW_WIDTH-80)))) {
                    g.jonny_x = (g.WINDOW_WIDTH-80); // 1529
                  } else {
                    if (((g.current_background===22) && (!g.treasures10[0]["collected"]) && (g.jonny_x>int((g.WINDOW_WIDTH*0.75))))) {
                      g.jonny_x = int((g.WINDOW_WIDTH*0.75)); // 1533
                    } else {
                      if (((g.current_background===11) && (g.jonny_x>(g.WINDOW_WIDTH-80)))) {
                        g.jonny_x = (g.WINDOW_WIDTH-80); // 1537
                      } else {
                        if (((g.current_background===4) && (!g.duello_indiano1["alive"]) && (g.jonny_x>(g.WINDOW_WIDTH-80)))) {
                          g.current_background = 5; // 1541
                          g.jonny_x = 100; // 1542
                          g.jonny_y = 400; // 1543
                        } else {
                          if (((g.current_background===23) && (g.jonny_x>(g.WINDOW_WIDTH-80)))) {
                            g.credits_image_path = os.path.join(g.BACKGROUND_PATH,"Credits.png"); // 1548
                            if (os.path.exists(g.credits_image_path)) {
                              g.credits_image = load_image(g.credits_image_path,[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 1550
                              g.screen.blit(g.credits_image,[0,0]); // 1551
                              (yield* g.show_final_credits_on_image(g.screen,g.credits_image)); // 1552
                            } // 1549
                            throw finished;
                          } else {
                            if ((g.jonny_x>(g.WINDOW_WIDTH-80))) {
                              if (((g.current_background===14) && g.is_on_canoa)) {
                                g.current_background = 15; // 1564
                                g.canoa_x = 100; // 1565
                                g.jonny_x = (g.canoa_x+65); // 1566
                                g.jonny_y = (g.canoa_y-20); // 1567
                              } else {
                                if (((g.current_background===15) && g.is_on_canoa)) {
                                  g.current_background = 16; // 1569
                                  g.canoa_x = 100; // 1570
                                  g.jonny_x = (g.canoa_x+65); // 1571
                                  g.jonny_y = (g.canoa_y-20); // 1572
                                } else {
                                  if ((g.current_background===17)) {
                                    g.jonny_x = (g.WINDOW_WIDTH-80); // 1574
                                  } else {
                                    g.current_background = mod((g.current_background+1),len(g.background_images)); // 1576
                                    g.jonny_x = 100; // 1577
                                  } // 1573
                                } // 1568
                              } // 1563
                            } // 1562
                          } // 1546
                        } // 1540
                      } // 1536
                    } // 1532
                  } // 1528
                } // 1524
              } // 1520
            } // 1516
          } // 1512
        } // 1506
      } // 1502
    } // 1498
    if (g.keys[pygame.K_LEFT]) {
      g.jonny_x -= g.velocity; // 1581
      if ((g.jonny_x<0)) {
        g.jonny_x = 0; // 1583
      } // 1582
    } // 1580
    if ((g.current_background===3)) {
      if ((g.jonny_x>=(g.WINDOW_WIDTH-80))) {
        g.current_background = 4; // 1587
        [g.jonny_x,g.jonny_y] = [100,400]; // 1588
      } // 1586
    } // 1585
    if ((g.current_background===6)) {
      g.jana_image_to_draw = ((g.jana_data["image"]==="profilo")?g.jana_profilo_image:g.jana_image); // 1593
      g.screen.blit(g.jana_image_to_draw,[g.jana_data["x"],(g.jana_data["y"]-((g.jana_data["image"]==="profilo")?4:10))]); // 1594
      if (((!g.jana_data["interacted"]) && (abs((g.jonny_x-g.jana_data["x"]))>=100))) {
        g.font = pygame.font.Font(null,28); // 1598
        g.draw_speech_bubble(g.jana_data["message"],(g.jana_data["x"]+50),g.jana_data["y"],g.font,80,40); // 1599
      } // 1597
      if (((abs((g.jonny_x-g.jana_data["x"]))<100) && (abs((g.jonny_y-g.jana_data["y"]))<100))) {
        g.jana_data["image"] = "profilo"; // 1610
        g.font = pygame.font.Font(null,28); // 1611
        g.draw_speech_bubble("Take the relic, follow the sun, and it\u2019ll guide you there",g.jana_data["x"],(g.jana_data["y"]-20),g.font,510); // 1612
        if ((!g.jana_data["interacted"])) {
          g.scena4_image = load_image(os.path.join(g.BACKGROUND_PATH,"Scena4.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 1620
          g.screen.blit(g.scena4_image,[0,0]); // 1621
          pygame.display.update(); // 1622
          (yield 1000); // 1623
          g.narration_lines = ["Jonny, moving deeper into the jungle,","meets Princess Jana, her plea clear and humble.","Her father, the one who sent his best to fight,","is trapped in the temple, hidden from the light."]; // 1626
          g.font = pygame.font.Font(null,36); // 1632
          g.text_color = [0,255,0]; // 1633
          g.border_color = [0,0,0]; // 1634
          g.y = g.WINDOW_HEIGHT; // 1635
          g.line_spacing = 40; // 1636
          g.speed = 30; // 1637
          while ((g.y>((-len(g.narration_lines))*g.line_spacing))) {
            for (g.event of pygame.event.get()) {
              if ((g.event.type===pygame.QUIT)) {
                g.quit_game(); // 1642
              } // 1641
              if (((g.event.type===pygame.KEYDOWN) && (g.event.key===pygame.K_RETURN))) {
                g.y = ((-len(g.narration_lines))*g.line_spacing); // 1644
              } // 1643
            } // 1640
            g.screen.blit(g.scena4_image,[0,0]); // 1645
            for ([g.i,g.line] of enumerate(g.narration_lines)) {
              g.line_y = (g.y+(g.i*g.line_spacing)); // 1647
              for ([g.dx,g.dy] of [[(-2),(-2)],[2,(-2)],[(-2),2],[2,2]]) {
                g.border_surface = g.font.render(g.line,true,g.border_color); // 1649
                g.screen.blit(g.border_surface,[(100+g.dx),(g.line_y+g.dy)]); // 1650
              } // 1648
              g.text_surface = g.font.render(g.line,true,g.text_color); // 1651
              g.screen.blit(g.text_surface,[100,g.line_y]); // 1652
            } // 1646
            pygame.display.update(); // 1653
            (yield g.speed); // 1654
            g.y -= 2; // 1655
          } // 1639
          g.jana_data["interacted"] = true; // 1657
        } // 1619
      } else {
        g.jana_data["image"] = "normal"; // 1659
      } // 1609
      for (g.treasure3 of g.treasures3) {
        if ((!g.treasure3["collected"])) {
          g.screen.blit(g.tesoro3_image,[g.treasure3["x"],g.treasure3["y"]]); // 1664
          if (((abs((g.jonny_x-g.treasure3["x"]))<50) && (abs((g.jonny_y-g.treasure3["y"]))<50))) {
            g.treasure3["collected"] = true; // 1666
            g.score += 50; // 1667
            if (((g.treasure3["x"]===550) && (g.treasure3["y"]===200))) {
              for (g.angle of range(0,360,10)) {
                g.rotated_jonny = pygame.transform.rotate(g.jonny_fermo,g.angle); // 1672
                g.screen.blit(g.background_images[g.current_background],[0,0]); // 1673
                g.jonny_rect = g.rotated_jonny.get_rect("center",[Math.floor(g.WINDOW_WIDTH/2),Math.floor(g.WINDOW_HEIGHT/2)]); // 1674
                g.screen.blit(g.rotated_jonny,g.jonny_rect.topleft); // 1675
                pygame.display.update(); // 1676
                (yield 1000/30); // 1677
              } // 1671
              g.current_background = 7; // 1679
              [g.jonny_x,g.jonny_y] = [100,500]; // 1680
            } // 1670
          } // 1665
        } // 1663
      } // 1662
    } // 1591
    if ((g.current_background===5)) {
      [g.legenda3_width,g.legenda3_height] = [180,120]; // 1684
      g.legenda3_x = ((g.WINDOW_WIDTH-g.legenda3_width)-20); // 1685
      g.legenda3_y = 20; // 1686
      g.screen.blit(g.legenda3_image,[g.legenda3_x,g.legenda3_y]); // 1687
      for (g.treasure2 of g.treasures2) {
        if ((!g.treasure2["collected"])) {
          g.screen.blit(g.tesoro2_image,[g.treasure2["x"],g.treasure2["y"]]); // 1691
          if (((abs((g.jonny_x-g.treasure2["x"]))<50) && (abs((g.jonny_y-g.treasure2["y"]))<50))) {
            g.treasure2["collected"] = true; // 1693
            g.score += 50; // 1694
            if (all(g.treasures2.map(($t)=>($t["collected"])))) {
              g.golem_data["alive"] = true; // 1696
            } // 1695
          } // 1692
        } // 1690
      } // 1689
    } // 1682
    if (g.golem_data["alive"]) {
      g.distance_to_jonny = abs((g.jonny_x-g.golem_data["x"])); // 1699
      g.golem_rect = pygame.Rect(g.golem_data["x"],g.golem_data["y"],200,300); // 1700
      g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 1701
      if ((g.distance_to_jonny<150)) {
        g.golem_data["attacking"] = true; // 1705
      } else {
        g.golem_data["attacking"] = false; // 1707
      } // 1704
      if (g.golem_data["attacking"]) {
        g.screen.blit(g.golem_attacca,[g.golem_data["x"],g.golem_data["y"]]); // 1710
        g.current_time = pygame.time.get_ticks(); // 1711
        if (((g.current_time-py_get(g.golem_data,"attack_timer",0))>800)) {
          if (g.jonny_rect.colliderect(g.golem_rect)) {
            g.golem_attack_sound.stop(); // 1715
            g.golem_attack_sound.play(); // 1716
            g.golem_mid_y = (g.golem_data["y"]+150); // 1717
            g.jonny_bottom_y = (g.jonny_y+100); // 1718
            if (g.is_jumping) {
              g.golem_data["attack_timer"] = g.current_time; // 1721
            } else {
              g.life -= 20; // 1724
              g.golem_data["attack_timer"] = g.current_time; // 1725
              if ((g.life<=0)) {
                (yield* g.game_over()); // 1727
              } // 1726
              for (g._ of range(10)) {
                g.offset_x = random.randint((-10),10); // 1730
                g.offset_y = random.randint((-10),10); // 1731
                g.screen.blit(g.background_images[g.current_background],[g.offset_x,g.offset_y]); // 1732
                g.screen.blit(g.jonny_fermo,[(g.jonny_x+g.offset_x),(g.jonny_y+g.offset_y)]); // 1733
                g.screen.blit(g.golem_attacca,[(g.golem_data["x"]+g.offset_x),(g.golem_data["y"]+g.offset_y)]); // 1734
                pygame.display.update(); // 1735
                (yield 1000/60); // 1736
              } // 1729
            } // 1720
          } // 1714
        } // 1713
      } else {
        g.golem_data["frame_counter"] += 1; // 1738
        if ((g.golem_data["frame_counter"]>=g.golem_data["frame_delay"])) {
          g.golem_data["frame_counter"] = 0; // 1740
          g.golem_data["current_frame"] = (1-g.golem_data["current_frame"]); // 1741
        } // 1739
        g.current_golem_image = ((g.golem_data["current_frame"]===0)?g.golem_cammina:g.golem_cammina1); // 1742
        g.screen.blit(g.current_golem_image,[g.golem_data["x"],g.golem_data["y"]]); // 1743
      } // 1709
      g.golem_bar_width = 200; // 1746
      g.golem_bar_height = 10; // 1747
      g.golem_bar_x = g.golem_data["x"]; // 1748
      g.golem_bar_y = (g.golem_data["y"]-20); // 1749
      g.current_health_width = max(0,int(((g.golem_bar_width*g.golem_data["life"])/100))); // 1750
      pygame.draw.rect(g.screen,[255,0,0],[g.golem_bar_x,g.golem_bar_y,g.golem_bar_width,g.golem_bar_height],0); // 1751
      pygame.draw.rect(g.screen,[0,255,0],[g.golem_bar_x,g.golem_bar_y,g.current_health_width,g.golem_bar_height],0); // 1752
      g.font = pygame.font.Font(null,28); // 1755
      g.golem_text = g.font.render("GOLEM",true,[128,128,128]); // 1756
      g.golem_text_rect = g.golem_text.get_rect("center",[(g.golem_bar_x+Math.floor(g.golem_bar_width/2)),(g.golem_bar_y-15)]); // 1757
      for ([g.dx,g.dy] of [[(-2),0],[2,0],[0,(-2)],[0,2]]) {
        g.border_text = g.font.render("GOLEM",true,[0,0,0]); // 1759
        g.screen.blit(g.border_text,[(g.golem_text_rect.x+g.dx),(g.golem_text_rect.y+g.dy)]); // 1760
      } // 1758
      g.screen.blit(g.golem_text,g.golem_text_rect); // 1761
      g.golem_data["speed"] = 2; // 1764
      g.golem_data["x"] += (g.golem_data["direction"]*g.golem_data["speed"]); // 1765
      if ((g.golem_data["x"]<=100)) {
        g.golem_data["x"] = 100; // 1767
        g.golem_data["direction"] = 1; // 1768
      } else {
        if ((g.golem_data["x"]>=(g.WINDOW_WIDTH-300))) {
          g.golem_data["x"] = (g.WINDOW_WIDTH-300); // 1770
          g.golem_data["direction"] = (-1); // 1771
        } // 1769
      } // 1766
      for (g.bullet of g.bullets.slice(0)) {
        g.bullet_rect = pygame.Rect(g.bullet["x"],g.bullet["y"],5,5); // 1775
        if (g.bullet_rect.colliderect(g.golem_rect)) {
          g.golem_data["life"] -= 2; // 1777
          py_remove(g.bullets,g.bullet); // 1778
        } // 1776
      } // 1774
      if ((g.golem_data["life"]<=0)) {
        g.golem_data["life"] = 0; // 1781
        g.golem_data["alive"] = false; // 1782
        while ((g.golem_data["x"]>(-200))) {
          g.golem_data["x"] -= 5; // 1784
          g.screen.blit(g.background_images[g.current_background],[0,0]); // 1785
          g.screen.blit(g.jonny_fermo,[g.jonny_x,g.jonny_y]); // 1786
          g.screen.blit(g.golem_cammina,[g.golem_data["x"],g.golem_data["y"]]); // 1787
          pygame.display.update(); // 1788
          (yield 1000/g.FPS); // 1789
        } // 1783
        g.font = pygame.font.Font(null,74); // 1792
        g.draw_text_with_border=function($text,$font,$color,$border_color,$x,$y){
          let $border_surface,$dx,$dy,$offsets,$text_surface;
          $offsets = [[(-2),(-2)],[2,(-2)],[(-2),2],[2,2]]; // 1794
          for ([$dx,$dy] of $offsets) {
            $border_surface = $font.render($text,true,$border_color); // 1796
            g.screen.blit($border_surface,[($x+$dx),($y+$dy)]); // 1797
          } // 1795
          $text_surface = $font.render($text,true,$color); // 1798
          g.screen.blit($text_surface,[$x,$y]); // 1799
        }; // 1793
        g.draw_text_with_border("MISSION COMPLETED",g.font,[0,255,0],[0,0,0],(Math.floor(g.WINDOW_WIDTH/2)-250),(Math.floor(g.WINDOW_HEIGHT/2)-50)); // 1801
        pygame.display.update(); // 1802
        (yield 2000); // 1803
        g.scena3_image = load_image(os.path.join(g.BACKGROUND_PATH,"Scena3.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 1806
        g.screen.blit(g.scena3_image,[0,0]); // 1807
        pygame.display.update(); // 1808
        (yield 500); // 1809
        g.font = pygame.font.Font(null,36); // 1812
        g.narration_lines = ["Jonny moved through the jungle, brave and bold,","defeating the beast, guarding treasures of old.","With the sun as his guide, he pushed on ahead,","toward a village where others needed to be helped."]; // 1813
        g.y = g.WINDOW_HEIGHT; // 1819
        g.skip = false; // 1820
        while ((g.y>((-len(g.narration_lines))*40))) {
          for (g.event of pygame.event.get()) {
            if ((g.event.type===pygame.QUIT)) {
              g.quit_game(); // 1824
            } // 1823
            if (((g.event.type===pygame.KEYDOWN) && (g.event.key===pygame.K_RETURN))) {
              g.skip = true; // 1826
              break; // 1827
            } // 1825
          } // 1822
          if (g.skip) {
            break; // 1829
          } // 1828
          g.screen.blit(g.scena3_image,[0,0]); // 1830
          for ([g.i,g.line] of enumerate(g.narration_lines)) {
            g.draw_text_with_border(g.line,g.font,[0,255,0],[0,0,0],(Math.floor(g.WINDOW_WIDTH/2)-200),(g.y+(g.i*40))); // 1832
          } // 1831
          pygame.display.update(); // 1833
          (yield 30); // 1834
          g.y -= 2; // 1835
        } // 1821
        if (g.skip) {
          g.screen.blit(g.scena3_image,[0,0]); // 1839
          for ([g.i,g.line] of enumerate(g.narration_lines)) {
            g.draw_text_with_border(g.line,g.font,[0,255,0],[0,0,0],(Math.floor(g.WINDOW_WIDTH/2)-200),((g.y+(g.i*40))+(g.i*40))); // 1841
          } // 1840
          pygame.display.update(); // 1842
        } // 1837
        g.life = 100; // 1844
      } // 1780
    } // 1698
    if (((!g.golem_data["alive"]) && (g.jonny_x>(g.WINDOW_WIDTH-80)))) {
      (yield* g.smooth_transition_to_background(g.background_images[6],g.screen,g.clock,2)); // 1847
      g.current_background = 6; // 1848
      [g.jonny_x,g.jonny_y] = [50,400]; // 1849
    } // 1846
    if ((!contains(g,"duello_indiano1_last_bg"))) {
      g.duello_indiano1_last_bg = null; // 1853
    } // 1852
    if (((g.current_background===4) && (g.duello_indiano1_last_bg!==4))) {
      g.duello_indiano1["life"] = 100; // 1855
      g.duello_indiano1["alive"] = true; // 1856
      g.duello_indiano1["attacking"] = false; // 1857
      g.duello_indiano1["frame_index"] = 0; // 1858
      g.duello_indiano1["frame_counter"] = 0; // 1859
      g.duello_indiano1_last_bg = 4; // 1860
    } else {
      if ((g.current_background!==4)) {
        g.duello_indiano1_last_bg = g.current_background; // 1862
      } // 1861
    } // 1854
    if ((g.current_background===4)) {
      [g.legenda2_width,g.legenda2_height] = [180,120]; // 1865
      g.legenda2_x = ((g.WINDOW_WIDTH-g.legenda2_width)-20); // 1866
      g.legenda2_y = 20; // 1867
      g.screen.blit(g.legenda2_image,[g.legenda2_x,g.legenda2_y]); // 1868
      g.screen.blit(g.amico_indiano_image,[g.amico_indiano_data["x"],g.amico_indiano_data["y"]]); // 1869
      g.duello_indiano1["x"] += (g.duello_indiano1["direction"]*(g.duello_indiano1["speed"]*2)); // 1870
      if (((g.duello_indiano1["x"]<0) || (g.duello_indiano1["x"]>(g.WINDOW_WIDTH-g.duello_indiano1["width"])))) {
        g.duello_indiano1["direction"] *= (-1); // 1873
        g.duello_indiano1["x"] = max(0,min((g.WINDOW_WIDTH-g.duello_indiano1["width"]),g.duello_indiano1["x"])); // 1875
      } // 1872
      if (g.duello_indiano1["alive"]) {
        if (g.duello_indiano1["attacking"]) {
          g.screen.blit(g.duello_indiano2_image,[g.duello_indiano1["x"],g.duello_indiano1["y"]]); // 1878
          g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 1879
          g.duello_indiano1_rect = pygame.Rect(g.duello_indiano1["x"],g.duello_indiano1["y"],80,100); // 1880
          if (g.jonny_rect.colliderect(g.duello_indiano1_rect)) {
            g.life -= 5; // 1882
            if ((g.life<=0)) {
              (yield* g.game_over()); // 1884
            } // 1883
          } // 1881
        } else {
          g.duello_indiano1["frame_counter"] += 1; // 1886
          if ((g.duello_indiano1["frame_counter"]>=g.duello_indiano1["frame_delay"])) {
            g.duello_indiano1["frame_counter"] = 0; // 1888
            g.duello_indiano1["frame_index"] = mod((g.duello_indiano1["frame_index"]+1),len(g.duello_cammina_frames)); // 1889
          } // 1887
          g.current_frame = g.duello_cammina_frames[g.duello_indiano1["frame_index"]]; // 1890
          g.screen.blit(g.current_frame,[g.duello_indiano1["x"],g.duello_indiano1["y"]]); // 1891
        } // 1877
        pygame.draw.rect(g.screen,[255,0,0],[g.duello_indiano1["x"],(g.duello_indiano1["y"]-20),100,10],0); // 1892
        pygame.draw.rect(g.screen,[0,255,0],[g.duello_indiano1["x"],(g.duello_indiano1["y"]-20),g.duello_indiano1["life"],10],0); // 1893
        if (((abs((g.jonny_x-g.duello_indiano1["x"]))<100) && (!g.duello_indiano1["attacking"]))) {
          g.duello_indiano1["attacking"] = true; // 1895
          g.attack_timer = pygame.time.get_ticks(); // 1896
        } else {
          if (g.duello_indiano1["attacking"]) {
            if (((pygame.time.get_ticks()-g.attack_timer)>1000)) {
              g.duello_indiano1["attacking"] = false; // 1899
            } // 1898
          } // 1897
        } // 1894
        for (g.bullet of g.bullets.slice(0)) {
          g.bullet_rect = pygame.Rect(g.bullet["x"],g.bullet["y"],5,5); // 1902
          g.duello_indiano1_rect = pygame.Rect(g.duello_indiano1["x"],g.duello_indiano1["y"],g.duello_indiano1["width"],g.duello_indiano1["height"]); // 1903
          if ((g.duello_indiano1["alive"] && g.duello_indiano1_rect.colliderect(g.bullet_rect))) {
            g.duello_indiano1["life"] -= 3; // 1905
            if ((contains(g.bullets,g.bullet))) {
              py_remove(g.bullets,g.bullet); // 1907
            } // 1906
            if ((g.duello_indiano1["life"]<=0)) {
              g.duello_indiano1["alive"] = false; // 1909
            } // 1908
          } // 1904
        } // 1901
      } // 1876
      if ((!g.duello_indiano1["alive"])) {
        if (((abs((g.jonny_x-g.amico_indiano_data["x"]))<100) && (abs((g.jonny_y-g.amico_indiano_data["y"]))<100))) {
          g.font = pygame.font.Font(null,28); // 1914
          g.current_message = g.amico_indiano_data["messages"][g.amico_indiano_data["current_message_index"]]; // 1915
          g.draw_speech_bubble(g.current_message,g.amico_indiano_data["x"],g.amico_indiano_data["y"],g.font,400); // 1916
          for (g.event of pygame.event.get()) {
            if (((g.event.type===pygame.KEYDOWN) && (g.event.key===pygame.K_RETURN))) {
              if ((g.amico_indiano_data["current_message_index"]<(len(g.amico_indiano_data["messages"])-1))) {
                g.amico_indiano_data["current_message_index"] += 1; // 1920
              } else {
                g.amico_indiano_data["interacted"] = true; // 1922
              } // 1919
            } // 1918
          } // 1917
        } // 1913
      } // 1912
    } // 1864
    if ((!g.is_jumping)) {
      if ((g.keys[pygame.K_SPACE] && (!g.is_on_canoa) && (!contains([18,19,20,21,22],g.current_background)))) {
        g.is_jumping = true; // 1925
        g.jump_sound.stop(); // 1926
        g.jump_sound.play(); // 1927
      } // 1924
    } else {
      if ((g.jump_count>=(-15))) {
        g.neg = ((g.jump_count>0)?1:(-1)); // 1930
        g.jonny_y -= (((g.jump_count**2)*0.2)*g.neg); // 1931
        g.jump_count -= 1; // 1932
      } else {
        g.is_jumping = false; // 1934
        g.jump_count = 15; // 1935
      } // 1929
    } // 1923
    if (((g.current_background===17) && (g.jonny_y>330))) {
      g.jonny_y = 330; // 1951
    } // 1950
    if (((g.current_background===2) && ((g.jonny_y+100)>480))) {
      g.jonny_y = (480-100); // 1954
    } // 1953
    if (((g.current_background===0) && g.snake_alive)) {
      g.snake["x"] += (g.snake["direction"]*2); // 1957
      if (((g.snake["x"]<400) || (g.snake["x"]>700))) {
        g.snake["direction"] *= (-1); // 1959
      } // 1958
      g.screen.blit(g.monster_snake,[g.snake["x"],g.snake["y"]]); // 1960
      if (((abs((g.jonny_x-g.snake["x"]))<50) && (abs((g.jonny_y-g.snake["y"]))<50))) {
        g.life -= 5; // 1963
        if ((g.life<=0)) {
          (yield* g.game_over()); // 1965
          pygame.display.update(); // 1966
        } // 1964
      } // 1962
    } // 1956
    if ((g.current_background===0)) {
      [g.legenda_width,g.legenda_height] = [180,120]; // 1970
      g.legenda_x = ((g.WINDOW_WIDTH-g.legenda_width)-20); // 1971
      g.legenda_y = 20; // 1972
      g.screen.blit(g.legenda_image,[g.legenda_x,g.legenda_y]); // 1973
      g.draw_scrolling_text(); // 1976
    } // 1968
    for (g.rock of g.rocks.slice(0)) {
      g.rock["x"] += g.rock["dx"]; // 1983
      g.rock["y"] += g.rock["dy"]; // 1984
      g.screen.blit(g.rock_image,[g.rock["x"],g.rock["y"]]); // 1985
      if ((g.rock["y"]>g.WINDOW_HEIGHT)) {
        py_remove(g.rocks,g.rock); // 1987
      } // 1986
    } // 1982
    g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 1988
    for (g.rock of g.rocks.slice(0)) {
      g.rock_rect = pygame.Rect(g.rock["x"],g.rock["y"],40,40); // 1990
      if (g.jonny_rect.colliderect(g.rock_rect)) {
        g.life -= 10; // 1992
        py_remove(g.rocks,g.rock); // 1993
        if ((g.life<=0)) {
          (yield* g.game_over()); // 1995
        } // 1994
      } // 1991
    } // 1989
    for (g.bullet of g.bullets.slice(0)) {
      if (((g.current_background===3) && g.nemico["alive"])) {
        g.nemico_rect = pygame.Rect(g.nemico["x"],g.nemico["y"],80,100); // 1999
        g.bullet_rect = pygame.Rect(g.bullet["x"],g.bullet["y"],5,5); // 2000
        if (g.nemico_rect.colliderect(g.bullet_rect)) {
          g.nemico["alive"] = false; // 2002
          py_remove(g.bullets,g.bullet); // 2003
        } // 2001
      } // 1998
    } // 1997
    drawPlayerAndFire(g);
    if ((g.current_background===1)) {
      [g.legenda1_width,g.legenda1_height] = [180,120]; // 2018
      g.legenda1_x = ((g.WINDOW_WIDTH-g.legenda1_width)-20); // 2019
      g.legenda1_y = 20; // 2020
      g.screen.blit(g.legenda1_image,[g.legenda1_x,g.legenda1_y]); // 2021
      for ([g.i,g.bush] of enumerate(g.bushes)) {
        if ((!g.bush["cut"])) {
          g.erbusto_img = ((mod(g.i,2)===0)?g.erbusto1:g.erbusto2); // 2025
          g.screen.blit(g.erbusto_img,[g.bush["x"],g.bush["y"]]); // 2026
          g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 2028
          g.bush_rect = pygame.Rect(g.bush["x"],g.bush["y"],100,100); // 2029
          if (g.jonny_rect.colliderect(g.bush_rect)) {
            if ((g.jonny_x<g.bush["x"])) {
              g.jonny_x = (g.bush["x"]-80); // 2032
            } else {
              if ((g.jonny_x>g.bush["x"])) {
                g.jonny_x = (g.bush["x"]+100); // 2034
              } // 2033
            } // 2031
          } // 2030
        } // 2024
      } // 2023
      if (g.keys[pygame.K_s]) {
        for (g.bush of g.bushes) {
          if (((!g.bush["cut"]) && (abs((g.jonny_x-g.bush["x"]))<120) && (abs((g.jonny_y-g.bush["y"]))<120))) {
            g.jonny_whip_sound.stop(); // 2039
            g.jonny_whip_sound.play(); // 2040
          } // 2038
        } // 2037
      } // 2036
      for (g.wood of g.woods) {
        g.screen.blit(g.wood_image,[g.wood["x"],g.wood["y"]]); // 2043
      } // 2042
      if (g.mostro_scimmia_data["alive"]) {
        if ((!g.mostro_scimmia_data["is_jumping"])) {
          g.mostro_scimmia_data["is_jumping"] = true; // 2047
        } else {
          if ((g.mostro_scimmia_data["jump_count"]>=(-10))) {
            g.neg = ((g.mostro_scimmia_data["jump_count"]>0)?1:(-1)); // 2050
            g.mostro_scimmia_data["y"] -= (((g.mostro_scimmia_data["jump_count"]**2)*0.3)*g.neg); // 2051
            g.mostro_scimmia_data["jump_count"] -= 1; // 2052
          } else {
            g.mostro_scimmia_data["is_jumping"] = false; // 2054
            g.mostro_scimmia_data["jump_count"] = 10; // 2055
          } // 2049
        } // 2046
        g.screen.blit(g.mostro_scimmia,[g.mostro_scimmia_data["x"],g.mostro_scimmia_data["y"]]); // 2056
        if ((g.mostro_scimmia_data["alive"] && (mod(pygame.time.get_ticks(),2000)<50))) {
          g.angle = random.uniform((-0.7),0.3); // 2059
          g.speed = random.randint(3,7); // 2060
          py_append(g.rocks,{["x"]:g.mostro_scimmia_data["x"],["y"]:g.mostro_scimmia_data["y"],["dx"]:(g.speed*g.angle),["dy"]:g.speed}); // 2061
        } // 2058
        g.on_platform = false; // 2063
        for (g.wood of g.woods) {
          if ((((g.mostro_scimmia_data["y"]+120)>=g.wood["y"]) && ((g.mostro_scimmia_data["y"]+120)<=(g.wood["y"]+20)) && ((g.mostro_scimmia_data["x"]+50)>=g.wood["x"]) && (g.mostro_scimmia_data["x"]<=(g.wood["x"]+100)))) {
            g.mostro_scimmia_data["y"] = (g.wood["y"]-115); // 2071
            g.on_platform = true; // 2072
            break; // 2073
          } // 2065
        } // 2064
      } // 2045
      for (g.bullet of g.bullets.slice(0)) {
        if (g.mostro_scimmia_data["alive"]) {
          g.bullet_rect = pygame.Rect(g.bullet["x"],g.bullet["y"],5,5); // 2077
          g.scimmia_rect = pygame.Rect(g.mostro_scimmia_data["x"],g.mostro_scimmia_data["y"],100,120); // 2078
          if (g.scimmia_rect.colliderect(g.bullet_rect)) {
            g.mostro_scimmia_data["alive"] = false; // 2082
            py_remove(g.bullets,g.bullet); // 2083
            g.score += 400; // 2084
          } // 2081
        } // 2076
      } // 2075
    } // 2016
    if ((g.current_background===1)) {
      g.on_wood = false; // 2087
      for ([g.idx,g.wood] of enumerate(g.woods)) {
        if ((g.idx===1)) {
          g.wood_width = 60; // 2091
        } else {
          g.wood_width = 100; // 2093
        } // 2090
        if ((((g.jonny_y+100)>=g.wood["y"]) && ((g.jonny_y+100)<=(g.wood["y"]+20)) && ((g.jonny_x+40)>=g.wood["x"]) && (g.jonny_x<=(g.wood["x"]+g.wood_width)))) {
          if ((g.is_jumping && (g.jump_count<0))) {
            g.is_jumping = false; // 2104
            g.jump_count = 15; // 2105
          } // 2103
          g.jonny_y = (g.wood["y"]-90); // 2106
          g.on_wood = true; // 2107
          break; // 2108
        } // 2096
      } // 2088
      if ((!g.on_wood)) {
        if (((!g.is_jumping) && ((g.jonny_y+100)<500))) {
          g.jonny_y += 18; // 2112
        } // 2111
        if (((g.jonny_y+100)>500)) {
          g.jonny_y = (500-100); // 2114
        } // 2113
      } // 2109
      for (g.treasure of g.treasures) {
        if (((py_get(g.treasure,"background",g.current_background)===g.current_background) && (!g.treasure["collected"]))) {
          if (((abs((g.jonny_x-g.treasure["x"]))<50) && (abs((g.jonny_y-g.treasure["y"]))<50))) {
            g.treasure["collected"] = true; // 2120
            g.score += 50; // 2121
            g.jonny_treasure_sound.stop(); // 2122
            g.jonny_treasure_sound.play(); // 2123
          } else {
            g.screen.blit(g.treasure_image,[g.treasure["x"],g.treasure["y"]]); // 2125
          } // 2119
        } // 2118
      } // 2117
    } // 2086
    if (g.keys[pygame.K_s]) {
      for (g.bush of g.bushes) {
        if ((py_get(g.bush,"background",1)===g.current_background)) {
          if (((abs((g.jonny_x-g.bush["x"]))<120) && (abs((g.jonny_y-g.bush["y"]))<120))) {
            g.bush["cut"] = true; // 2131
          } // 2130
        } // 2129
      } // 2128
    } // 2127
    g.current_time = pygame.time.get_ticks(); // 2133
    if ((g.keys[pygame.K_s] && ((g.current_time-g.last_whip_time)>g.whip_cooldown) && (!g.is_on_canoa) && (!contains([18,19,20,21,22],g.current_background)))) {
      g.last_whip_time = g.current_time; // 2135
      g.jonny_whip_sound.stop(); // 2136
      g.jonny_whip_sound.play(); // 2137
      if ((g.snake_alive && (abs((g.jonny_x-g.snake["x"]))<120) && (abs((g.jonny_y-g.snake["y"]))<120))) {
        g.snake_alive = false; // 2139
      } // 2138
    } // 2134
    if ((g.current_background===3)) {
      for (g.treasure1 of g.treasures1) {
        if (((!g.treasure1["collected"]) && (abs((g.jonny_x-g.treasure1["x"]))<50) && (abs((g.jonny_y-g.treasure1["y"]))<50))) {
          g.treasure1["collected"] = true; // 2144
          g.score += 50; // 2145
          g.jonny_treasure_sound.stop(); // 2146
          g.jonny_treasure_sound.play(); // 2147
        } else {
          if ((!g.treasure1["collected"])) {
            g.screen.blit(g.tesoro1_image,[g.treasure1["x"],g.treasure1["y"]]); // 2149
          } // 2148
        } // 2143
      } // 2142
    } // 2141
    pygame.draw.rect(g.screen,[255,0,0],[10,10,200,20],0); // 2152
    pygame.draw.rect(g.screen,[0,255,0],[10,10,max(0,(g.life*2)),20],0); // 2153
    g.font = pygame.font.Font(null,36); // 2154
    g.jonny_text = g.font.render("Jonny",true,[255,255,255]); // 2156
    g.jonny_text_rect = g.jonny_text.get_rect("center",[(10+100),(10+10)]); // 2157
    g.screen.blit(g.jonny_text,g.jonny_text_rect); // 2158
    g.score_text = ("Score: "+g.score); // 2160
    g.text_color = [0,255,0]; // 2161
    g.border_color = [0,0,0]; // 2162
    g.text_surface = g.font.render(g.score_text,true,g.text_color); // 2163
    g.text_rect = g.text_surface.get_rect("topleft",[10,40]); // 2164
    for ([g.dx,g.dy] of [[(-2),0],[2,0],[0,(-2)],[0,2]]) {
      g.border_surface = g.font.render(g.score_text,true,g.border_color); // 2167
      g.screen.blit(g.border_surface,[(g.text_rect.x+g.dx),(g.text_rect.y+g.dy)]); // 2168
    } // 2166
    g.screen.blit(g.text_surface,g.text_rect.topleft); // 2170
    g.ground_height = ((g.current_background===2)?480:500); // 2180
    if (((g.jonny_y+100)>g.ground_height)) {
      g.jonny_y = (g.ground_height-100); // 2182
    } // 2181
    for (g.treasure of g.treasures) {
      if (((py_get(g.treasure,"background",g.current_background)===g.current_background) && (!g.treasure["collected"]))) {
        if (((abs((g.jonny_x-g.treasure["x"]))<50) && (abs((g.jonny_y-g.treasure["y"]))<50))) {
          g.treasure["collected"] = true; // 2188
          g.score += 50; // 2189
          g.jonny_treasure_sound.stop(); // 2190
          g.jonny_treasure_sound.play(); // 2191
        } else {
          g.screen.blit(((g.current_background!==3)?g.treasure_image:g.tesoro1_image),[g.treasure["x"],g.treasure["y"]]); // 2193
        } // 2187
      } // 2186
    } // 2185
    if ((g.current_background===9)) {
      g.screen.blit(g.indiano_legato_image,[400,350]); // 2196
      g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 2198
      g.indiano_proximity = pygame.Rect(300,300,200,200); // 2199
      if ((!contains(g,"materializing_phase"))) {
        g.materializing_phase = 0; // 2203
        g.materialization_start_time = 0; // 2204
        g.speech_start_time = 0; // 2205
      } // 2202
      if (((g.materializing_phase===0) && ((!hasattr(g.indiano_legato_image,"get_alpha")) || (contains([null,255],g.indiano_legato_image.get_alpha()))))) {
        g.font = pygame.font.Font(null,28); // 2209
        g.draw_speech_bubble("Do not free me\u2026 It\u2019s a trap. He wants this to happen",350,300,g.font,520); // 2210
        if ((g.speech_start_time===0)) {
          g.speech_start_time = pygame.time.get_ticks(); // 2213
        } // 2212
        if (((pygame.time.get_ticks()-g.speech_start_time)>5000)) {
          g.materializing_phase = 1; // 2216
        } // 2215
      } // 2208
      if ((g.materializing_phase===1)) {
        g.elapsed_speech_time = (pygame.time.get_ticks()-g.speech_start_time); // 2220
        if ((g.elapsed_speech_time>5000)) {
          if ((g.materialization_start_time===0)) {
            g.materialization_start_time = pygame.time.get_ticks(); // 2224
          } // 2223
          g.elapsed_time = (pygame.time.get_ticks()-g.materialization_start_time); // 2225
          if ((g.elapsed_time<2000)) {
            g.alpha = max(0,(255-int((255*(g.elapsed_time/2000))))); // 2229
            g.indiano_legato_image.set_alpha(g.alpha); // 2230
            g.screen.blit(g.indiano_legato_image,[400,350]); // 2231
          } else {
            if ((g.elapsed_time<8000)) {
              g.alpha = min(255,int((255*((g.elapsed_time-2000)/2000)))); // 2234
              g.boss_posa_image.set_alpha(g.alpha); // 2235
              g.screen.blit(g.boss_posa_image,[330,170]); // 2236
              if ((g.elapsed_time>6000)) {
                g.font = pygame.font.Font(null,28); // 2239
                g.draw_speech_bubble("I am Duskar. The sun dies behind me",450,200,g.font,450); // 2240
              } // 2238
            } else {
              g.materializing_phase = 2; // 2247
              g.materialization_start_time = pygame.time.get_ticks(); // 2248
            } // 2233
          } // 2228
        } // 2222
      } // 2219
      if ((g.materializing_phase===2)) {
        g.elapsed_time = (pygame.time.get_ticks()-g.materialization_start_time); // 2252
        if ((!contains(g,"scene6_image"))) {
          g.scena6_path = os.path.join(g.BACKGROUND_PATH,"Scena6.png"); // 2256
          if (os.path.exists(g.scena6_path)) {
            g.scene6_image = load_image(g.scena6_path,[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 2258
          } // 2257
        } else {
          g.scena6_image = null; // 2260
        } // 2255
        if ((g.elapsed_time<6000)) {
          g.cycle_time = mod(g.elapsed_time,1000); // 2263
          if ((g.cycle_time<150)) {
            g.screen.fill([255,0,0]); // 2266
          } else {
            if ((g.cycle_time<300)) {
              g.screen.fill([0,0,0]); // 2268
            } else {
              if ((g.cycle_time<700)) {
                if (g.scene6_image) {
                  g.screen.blit(g.scene6_image,[0,0]); // 2271
                } // 2270
                g.font = pygame.font.Font(null,36); // 2273
                g.text_color = [255,0,0]; // 2274
                g.border_color = [0,0,0]; // 2275
                g.narration_lines = ["Duskar stands tall, where sunlight dies,","The fading glow drowns in crimson skies,","Yet Jonny walks, defying fate's cries..."]; // 2277
                g.y_position = (Math.floor(g.WINDOW_HEIGHT/3)+150); // 2283
                for (g.line of g.narration_lines) {
                  g.text_surface = g.font.render(g.line,true,[255,223,0]); // 2285
                  g.x_position = ((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))-30); // 2286
                  g.border_color = [0,0,0]; // 2287
                  for ([g.offset_x,g.offset_y] of [[(-2),0],[2,0],[0,(-2)],[0,2]]) {
                    g.text_border = g.font.render(g.line,true,g.border_color); // 2289
                    g.screen.blit(g.text_border,[(g.x_position+g.offset_x),(g.y_position+g.offset_y)]); // 2290
                  } // 2288
                  g.screen.blit(g.text_surface,[g.x_position,g.y_position]); // 2292
                  g.y_position += 40; // 2293
                } // 2284
              } else {
                g.screen.fill([0,0,0]); // 2296
              } // 2269
            } // 2267
          } // 2265
        } else {
          pygame.display.update(); // 2299
          (yield 50); // 2300
          g.current_background = 10; // 2302
          g.screen.blit(g.background_images[10],[0,0]); // 2303
          g.screen.blit(g.current_image,[g.jonny_x,g.jonny_y]); // 2304
        } // 2262
      } // 2251
    } // 2195
    if ((g.current_background===10)) {
      g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 2307
      if (((!contains(g,"boss_fermo_x")) || (g.previous_background!==10))) {
        [g.boss_fermo_x,g.boss_fermo_y] = [400,150]; // 2311
        g.boss_timer = pygame.time.get_ticks(); // 2312
        g.boss_direction = 1; // 2313
        g.boss_walk_index = 0; // 2314
        g.boss_walk_frames = [g.boss_cammina1,g.boss_cammina2]; // 2315
        g.boss_state = "idle"; // 2316
        [g.attack_target_x,g.attack_target_y] = [0,0]; // 2317
        g.boss_life = 100; // 2318
        g.punch_timer = 0; // 2319
        g.boss_image = g.boss_fermo; // 2320
        if (hasattr(g.restart_game,"_has_reset")) {
          g.attack_timer = (pygame.time.get_ticks()+2000); // 2325
        } else {
          g.attack_timer = (pygame.time.get_ticks()+500); // 2328
          g.restart_game._has_reset = true; // 2329
        } // 2323
      } // 2310
      g.boss_rect = pygame.Rect(g.boss_fermo_x,g.boss_fermo_y,300,350); // 2331
      if ((g.boss_state==="punching")) {
        g.duskar_attack_sound.stop(); // 2335
        g.duskar_attack_sound.play(); // 2336
        g.boss_image = g.boss_pugno; // 2337
        g.adjusted_y = (g.boss_fermo_y-120); // 2338
        if (g.boss_rect.colliderect(g.jonny_rect)) {
          g.life -= 10; // 2340
        } // 2339
        if (((pygame.time.get_ticks()-g.punch_timer)>500)) {
          g.boss_state = "idle"; // 2342
          g.boss_image = g.boss_fermo; // 2343
        } // 2341
      } else {
        if ((g.jonny_rect.colliderect(g.boss_rect) && ((pygame.time.get_ticks()-g.attack_timer)>2000))) {
          g.boss_state = "punching"; // 2346
          g.boss_image = g.boss_pugno; // 2347
          g.attack_timer = pygame.time.get_ticks(); // 2348
          g.punch_timer = pygame.time.get_ticks(); // 2349
        } else {
          if (((g.boss_state==="idle") && ((pygame.time.get_ticks()-g.attack_timer)>5000))) {
            g.boss_state = "attack"; // 2352
            g.attack_target_x = g.jonny_x; // 2353
            g.attack_timer = pygame.time.get_ticks(); // 2354
            g.duskar_attack_sound.stop(); // 2355
            g.duskar_attack_sound.play(); // 2356
          } // 2351
        } // 2345
      } // 2334
      if ((g.boss_state==="idle")) {
        if (((pygame.time.get_ticks()-g.boss_timer)>200)) {
          g.boss_walk_index = mod((g.boss_walk_index+1),2); // 2360
          g.boss_timer = pygame.time.get_ticks(); // 2361
        } // 2359
        g.boss_fermo_x += (g.boss_direction*2); // 2362
        if ((g.boss_fermo_x>600)) {
          g.boss_direction = (-1); // 2365
        } else {
          if ((g.boss_fermo_x<200)) {
            g.boss_direction = 1; // 2367
          } // 2366
        } // 2364
        g.boss_image = g.boss_walk_frames[g.boss_walk_index]; // 2369
      } else {
        if ((g.boss_state==="attack")) {
          g.boss_fermo_x -= 10; // 2372
          g.boss_image = g.boss_scatto; // 2373
          g.boss_rect = pygame.Rect(g.boss_fermo_x,(g.boss_fermo_y+200),80,70); // 2375
          if (g.boss_rect.colliderect(g.jonny_rect)) {
            if ((!g.is_jumping)) {
              g.life -= 7; // 2378
            } else {
              if ((g.jonny_y>300)) {
                g.life -= 4; // 2380
              } // 2379
            } // 2377
          } // 2376
          g.screen.blit(g.boss_scatto,[g.boss_fermo_x,g.boss_fermo_y]); // 2383
          g.boss_rect = pygame.Rect(g.boss_fermo_x,(g.boss_fermo_y+200),80,70); // 2386
          if (g.boss_rect.colliderect(g.jonny_rect)) {
            if ((!g.is_jumping)) {
              g.life -= 7; // 2389
            } else {
              if ((g.jonny_y>300)) {
                g.life -= 4; // 2391
              } // 2390
            } // 2388
          } // 2387
          if ((g.boss_fermo_x<(-100))) {
            g.boss_fermo_x = 700; // 2395
            g.boss_state = "idle"; // 2396
            g.attack_timer = pygame.time.get_ticks(); // 2397
          } // 2394
        } // 2371
      } // 2358
      for (g.bullet of g.bullets.slice(0)) {
        g.bullet_rect = pygame.Rect(g.bullet["x"],g.bullet["y"],5,5); // 2400
        if (g.bullet_rect.colliderect(g.boss_rect)) {
          g.boss_life -= 1; // 2402
          py_remove(g.bullets,g.bullet); // 2403
        } // 2401
      } // 2399
      g.screen.blit(g.boss_image,[g.boss_fermo_x,g.boss_fermo_y]); // 2405
      if ((g.boss_state!=="defeated")) {
        g.health_bar_width = 300; // 2409
        g.health_bar_height = 20; // 2410
        g.health_percentage = (g.boss_life/100); // 2411
        pygame.draw.rect(g.screen,[255,0,0],[((g.WINDOW_WIDTH-g.health_bar_width)-10),10,g.health_bar_width,g.health_bar_height],0); // 2412
        pygame.draw.rect(g.screen,[0,255,0],[((g.WINDOW_WIDTH-g.health_bar_width)-10),10,(g.health_bar_width*g.health_percentage),g.health_bar_height],0); // 2413
        g.font = pygame.font.Font(null,36); // 2415
        g.draw_text("Duskar",g.font,[255,255,255],((((g.WINDOW_WIDTH-g.health_bar_width)-10)+Math.floor(g.health_bar_width/2))-40),5); // 2416
        g.screen.blit(g.boss_image,[g.boss_fermo_x,g.boss_fermo_y]); // 2418
      } // 2408
      if ((g.life<=0)) {
        (yield* g.game_over()); // 2422
      } // 2421
      if (((g.boss_life<=0) && (g.boss_state!=="completed"))) {
        g.boss_state = "completed"; // 2425
        g.boss_fermo_x = (-500); // 2426
        g.boss_fermo_y = (-500); // 2427
        g.life = 100; // 2428
        (yield 1000); // 2430
        g.font = pygame.font.Font(null,100); // 2433
        g.draw_text("MISSION COMPLETED",g.font,[0,0,0],(Math.floor(g.WINDOW_WIDTH/2)-375),(Math.floor(g.WINDOW_HEIGHT/2)-100)); // 2435
        g.draw_text("MISSION COMPLETED",g.font,[0,0,0],((Math.floor(g.WINDOW_WIDTH/2)-375)+4),(Math.floor(g.WINDOW_HEIGHT/2)-100)); // 2436
        g.draw_text("MISSION COMPLETED",g.font,[0,0,0],((Math.floor(g.WINDOW_WIDTH/2)-375)+2),(Math.floor(g.WINDOW_HEIGHT/2)-102)); // 2437
        g.draw_text("MISSION COMPLETED",g.font,[0,0,0],((Math.floor(g.WINDOW_WIDTH/2)-375)+2),(Math.floor(g.WINDOW_HEIGHT/2)-98)); // 2438
        g.draw_text("MISSION COMPLETED",g.font,[255,255,0],((Math.floor(g.WINDOW_WIDTH/2)-375)+2),(Math.floor(g.WINDOW_HEIGHT/2)-100)); // 2439
        pygame.display.update(); // 2441
        (yield 2000); // 2442
        g.scena7_image = load_image(os.path.join(g.BACKGROUND_PATH,"Scena7.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 2444
        g.screen.blit(g.scena7_image,[0,0]); // 2445
        pygame.display.update(); // 2446
        (yield 1000); // 2447
        g.narrative_text = ["Duskar falls, his shadow fades,","The sun returns, breaking the shades,","Yet light still whispers, in hidden glades."]; // 2450
        g.font = pygame.font.Font(null,36); // 2456
        g.text_color = [255,255,102]; // 2457
        g.border_color = [0,0,0]; // 2458
        [g.start_x,g.start_y] = [50,(Math.floor(g.WINDOW_HEIGHT/2)-100)]; // 2459
        g.line_spacing = 50; // 2460
        (yield 200); // 2463
        g.skip = false; // 2464
        for ([g.line_index,g.line] of enumerate(g.narrative_text)) {
          g.y = (g.start_y+(g.line_index*g.line_spacing)); // 2466
          for (g.i of range(1,(len(g.line)+1))) {
            for (g.event of pygame.event.get()) {
              if ((g.event.type===pygame.QUIT)) {
                g.quit_game(); // 2470
              } // 2469
              if (((g.event.type===pygame.KEYDOWN) && (g.event.key===pygame.K_RETURN))) {
                g.skip = true; // 2472
                break; // 2473
              } // 2471
            } // 2468
            if (g.skip) {
              break; // 2475
            } // 2474
            g.screen.blit(g.scena7_image,[0,0]); // 2477
            for (g.prev_line_index of range(g.line_index)) {
              g.prev_line = g.narrative_text[g.prev_line_index]; // 2479
              g.text_surface = g.font.render(g.prev_line,true,g.text_color); // 2480
              g.text_rect = g.text_surface.get_rect("topleft",[g.start_x,(g.start_y+(g.prev_line_index*g.line_spacing))]); // 2481
              for ([g.offset_x,g.offset_y] of [[(-2),(-2)],[2,(-2)],[(-2),2],[2,2]]) {
                g.border_surface = g.font.render(g.prev_line,true,g.border_color); // 2483
                g.screen.blit(g.border_surface,[(g.text_rect.x+g.offset_x),(g.text_rect.y+g.offset_y)]); // 2484
              } // 2482
              g.screen.blit(g.text_surface,g.text_rect.topleft); // 2485
            } // 2478
            g.current_text = g.line.slice(0,g.i); // 2488
            g.text_surface = g.font.render(g.current_text,true,g.text_color); // 2489
            g.text_rect = g.text_surface.get_rect("topleft",[g.start_x,g.y]); // 2490
            for ([g.offset_x,g.offset_y] of [[(-2),(-2)],[2,(-2)],[(-2),2],[2,2]]) {
              g.border_surface = g.font.render(g.current_text,true,g.border_color); // 2492
              g.screen.blit(g.border_surface,[(g.text_rect.x+g.offset_x),(g.text_rect.y+g.offset_y)]); // 2493
            } // 2491
            g.screen.blit(g.text_surface,g.text_rect.topleft); // 2494
            pygame.display.update(); // 2496
            (yield 50); // 2497
          } // 2467
          if (g.skip) {
            break; // 2500
          } // 2499
        } // 2465
        if ((!g.skip)) {
          (yield 3000); // 2503
        } // 2502
        [g.jonny_x,g.jonny_y] = [100,400]; // 2505
        g.current_background = 10; // 2506
      } // 2424
    } // 2306
    if ((g.current_background===11)) {
      [g.indiano_x,g.indiano_y] = [600,350]; // 2509
      g.screen.blit(g.indiano1_legato_image,[g.indiano_x,g.indiano_y]); // 2510
      g.indiano_messages = ["My child... you saved me!","I am Akamu, father of Jana. Duskar trapped me in darkness...","You have freed me, and now the light shall guide our way.","The Sun Relic will open the path... let us return to my daughter."]; // 2513
      if ((!contains(g,"indiano_message_index"))) {
        [g.indiano_message_index,g.waiting_for_input] = [0,false]; // 2522
        [g.indiano_interacted,g.show_dialog,g.tesoro5_visible] = [false,false,false]; // 2523
        [g.teletrasporto_attivo,g.teletrasporto_timer] = [false,0]; // 2524
      } // 2521
      if (((abs((g.jonny_x-g.indiano_x))<100) && (abs((g.jonny_y-g.indiano_y))<100) && (!g.indiano_interacted))) {
        g.show_dialog = true; // 2527
      } // 2526
      if (g.show_dialog) {
        g.draw_speech_bubble(g.indiano_messages[g.indiano_message_index],(g.indiano_x-150),(g.indiano_y-50),pygame.font.Font(null,28),600); // 2530
      } // 2529
      g.keys = pygame.key.get_pressed(); // 2532
      if ((g.keys[pygame.K_RETURN] && (!g.waiting_for_input))) {
        if ((g.indiano_message_index<(len(g.indiano_messages)-1))) {
          g.indiano_message_index += 1; // 2535
        } else {
          [g.indiano_interacted,g.show_dialog,g.tesoro5_visible] = [true,false,true]; // 2537
        } // 2534
        g.waiting_for_input = true; // 2538
      } else {
        if ((!g.keys[pygame.K_RETURN])) {
          g.waiting_for_input = false; // 2540
        } // 2539
      } // 2533
      if (g.tesoro5_visible) {
        [g.tesoro5_x,g.tesoro5_y] = [(Math.floor(g.WINDOW_WIDTH/2)-25),(Math.floor(g.WINDOW_HEIGHT/2)-150)]; // 2543
        g.screen.blit(g.tesoro5_image,[g.tesoro5_x,g.tesoro5_y]); // 2544
        if (((abs((g.jonny_x-g.tesoro5_x))<50) && (abs((g.jonny_y-g.tesoro5_y))<50))) {
          [g.tesoro5_visible,g.teletrasporto_attivo] = [false,true]; // 2546
          g.teletrasporto_timer = pygame.time.get_ticks(); // 2547
        } // 2545
      } // 2542
      if (g.teletrasporto_attivo) {
        g.elapsed_time = (pygame.time.get_ticks()-g.teletrasporto_timer); // 2550
        g.light_surface = pygame.Surface([g.WINDOW_WIDTH,g.WINDOW_HEIGHT],pygame.SRCALPHA); // 2551
        g.alpha_value = min(255,int((g.elapsed_time/5))); // 2552
        g.light_surface.fill([255,255,150,g.alpha_value]); // 2553
        g.screen.blit(g.light_surface,[0,0]); // 2554
        if ((g.elapsed_time>2000)) {
          [g.current_background,g.teletrasporto_attivo] = [12,false]; // 2557
          g.jonny_y -= 55; // 2558
        } // 2556
      } // 2549
    } // 2508
    if ((g.current_background===12)) {
      g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 2561
      g.jana_x = (Math.floor(g.WINDOW_WIDTH/2)+50); // 2563
      g.jana_y = (Math.floor(g.WINDOW_HEIGHT/2)+50); // 2564
      g.screen.blit(g.jana_profilo2_image,[g.jana_x,g.jana_y]); // 2565
      g.amico_indiano2_x = (Math.floor(g.WINDOW_WIDTH/2)-150); // 2567
      g.amico_indiano2_y = Math.floor(g.WINDOW_HEIGHT/2); // 2568
      g.screen.blit(g.amico_indiano2_image,[g.amico_indiano2_x,g.amico_indiano2_y]); // 2569
      g.amako_padre_x = (Math.floor(g.WINDOW_WIDTH/2)+110); // 2571
      g.amako_padre_y = (Math.floor(g.WINDOW_HEIGHT/2)+20); // 2572
      g.screen.blit(g.amako_padre_image,[g.amako_padre_x,g.amako_padre_y]); // 2573
      g.Jana_messages = ["Jonny, you saved my father!","Our people will never forget your bravery","To help you on your journey","We will grant you safe passage across the river"]; // 2576
      if ((!contains(g,"jana_message_index"))) {
        g.jana_message_index = 0; // 2585
        g.jana_interacted = false; // 2586
        g.jana_show_dialog = false; // 2587
        g.jana_waiting_for_input = false; // 2588
      } // 2584
      if (((abs((g.jonny_x-g.jana_x))<100) && (abs((g.jonny_y-g.jana_y))<100))) {
        if ((!g.jana_interacted)) {
          g.jana_show_dialog = true; // 2593
        } // 2592
      } // 2591
      if ((g.jana_show_dialog && (!g.jana_interacted))) {
        g.font = pygame.font.Font(null,28); // 2597
        g.draw_speech_bubble(g.Jana_messages[g.jana_message_index],(g.jana_x-100),(g.jana_y-70),g.font,500); // 2598
      } // 2596
      g.keys = pygame.key.get_pressed(); // 2601
      if (g.keys[pygame.K_RETURN]) {
        if ((!g.jana_waiting_for_input)) {
          if ((g.jana_message_index<(len(g.Jana_messages)-1))) {
            g.jana_message_index += 1; // 2605
          } else {
            g.jana_interacted = true; // 2607
            g.jana_show_dialog = false; // 2608
            g.scena8_image = load_image(os.path.join(g.BACKGROUND_PATH,"Scena8.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 2611
            g.screen.blit(g.scena8_image,[0,0]); // 2612
            pygame.display.update(); // 2613
            (yield 1000); // 2614
            g.narrative_text = ["With courage bright, Jonny stood tall,","Saving Amako from fate\u2019s cruel call.","Now the path of light shines ever true,","A journey awaits in golden hue."]; // 2617
            g.font = pygame.font.Font(null,36); // 2624
            g.text_color = [255,255,102]; // 2625
            g.border_color = [0,0,0]; // 2626
            [g.start_x,g.start_y] = [50,(Math.floor(g.WINDOW_HEIGHT/2)-100)]; // 2627
            g.line_spacing = 50; // 2628
            g.skip = false; // 2631
            for ([g.line_index,g.line] of enumerate(g.narrative_text)) {
              g.y = (g.start_y+(g.line_index*g.line_spacing)); // 2633
              g.displayed_text = ""; // 2634
              for (g.char of g.line) {
                for (g.event of pygame.event.get()) {
                  if ((g.event.type===pygame.QUIT)) {
                    g.quit_game(); // 2638
                  } // 2637
                  if (((g.event.type===pygame.KEYDOWN) && (g.event.key===pygame.K_RETURN))) {
                    g.skip = true; // 2640
                    break; // 2641
                  } // 2639
                } // 2636
                if (g.skip) {
                  break; // 2643
                } // 2642
                g.displayed_text += g.char; // 2644
                g.screen.blit(g.scena8_image,[0,0]); // 2645
                for (g.prev_line_index of range(g.line_index)) {
                  g.prev_line = g.narrative_text[g.prev_line_index]; // 2647
                  g.text_surface = g.font.render(g.prev_line,true,g.border_color); // 2648
                  g.screen.blit(g.text_surface,[(g.start_x-2),((g.start_y+(g.prev_line_index*g.line_spacing))-2)]); // 2649
                  g.screen.blit(g.text_surface,[(g.start_x+2),((g.start_y+(g.prev_line_index*g.line_spacing))+2)]); // 2650
                  g.text_surface = g.font.render(g.prev_line,true,g.text_color); // 2651
                  g.screen.blit(g.text_surface,[g.start_x,(g.start_y+(g.prev_line_index*g.line_spacing))]); // 2652
                } // 2646
                g.text_surface = g.font.render(g.displayed_text,true,g.border_color); // 2653
                g.screen.blit(g.text_surface,[(g.start_x-2),(g.y-2)]); // 2654
                g.screen.blit(g.text_surface,[(g.start_x+2),(g.y+2)]); // 2655
                g.text_surface = g.font.render(g.displayed_text,true,g.text_color); // 2656
                g.screen.blit(g.text_surface,[g.start_x,g.y]); // 2657
                pygame.display.update(); // 2658
                (yield 50); // 2659
              } // 2635
              if (g.skip) {
                break; // 2661
              } // 2660
            } // 2632
            if (g.skip) {
              g.screen.blit(g.scena8_image,[0,0]); // 2665
              for ([g.line_index,g.line] of enumerate(g.narrative_text)) {
                g.y = (g.start_y+(g.line_index*g.line_spacing)); // 2667
                g.text_surface = g.font.render(g.line,true,g.border_color); // 2668
                g.screen.blit(g.text_surface,[(g.start_x-2),(g.y-2)]); // 2669
                g.screen.blit(g.text_surface,[(g.start_x+2),(g.y+2)]); // 2670
                g.text_surface = g.font.render(g.line,true,g.text_color); // 2671
                g.screen.blit(g.text_surface,[g.start_x,g.y]); // 2672
              } // 2666
              pygame.display.update(); // 2673
            } // 2663
            (yield 3000); // 2675
            g.vignetta_fuoco = load_image(os.path.join(g.BACKGROUND_PATH,"Vignetta_Jonny_Fuoco.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 2678
            g.screen.blit(g.vignetta_fuoco,[0,0]); // 2679
            pygame.display.update(); // 2680
            (yield 3000); // 2681
            g.screen.blit(g.background_images[12],[0,0]); // 2684
            g.screen.blit(g.jana_profilo2_image,[g.jana_x,g.jana_y]); // 2685
            g.screen.blit(g.amico_indiano2_image,[g.amico_indiano2_x,g.amico_indiano2_y]); // 2686
            g.screen.blit(g.amako_padre_image,[g.amako_padre_x,g.amako_padre_y]); // 2687
            g.screen.blit(g.jonny_fermo,[g.jonny_x,g.jonny_y]); // 2688
            pygame.display.update(); // 2689
          } // 2604
          g.jana_waiting_for_input = true; // 2691
        } // 2603
      } else {
        g.jana_waiting_for_input = false; // 2693
      } // 2602
    } // 2560
    if ((g.current_background===13)) {
      g.jonny_y = min(g.jonny_y,290); // 2697
      g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 2698
      g.current_time = pygame.time.get_ticks(); // 2700
      for (g.pirana of g.pirana_list) {
        if (((!g.pirana["jumping"]) && (g.current_time>=g.pirana["jump_timer"]))) {
          g.pirana["jumping"] = true; // 2704
          g.pirana["jump_timer"] = (g.current_time+random.randint(2000,4000)); // 2705
        } // 2703
        g.pirana["y"] += (g.pirana["jumping"]?(-10):10); // 2707
        if ((g.pirana["jumping"] && (g.pirana["y"]<=(650-g.pirana["jump_height"])))) {
          g.pirana["jumping"] = false; // 2709
        } else {
          if (((!g.pirana["jumping"]) && (g.pirana["y"]>=650))) {
            g.pirana["y"] = 650; // 2711
          } // 2710
        } // 2708
        g.screen.blit(g.mostro_pirana_image,[g.pirana["x"],g.pirana["y"]]); // 2713
        g.pirana_rect = pygame.Rect(g.pirana["x"],g.pirana["y"],60,60); // 2715
        if (g.jonny_rect.colliderect(g.pirana_rect)) {
          g.life -= 20; // 2717
          if ((g.life<=0)) {
            (yield* g.game_over()); // 2719
          } // 2718
        } // 2716
      } // 2702
    } // 2696
    if (((g.current_background===14) && (g.previous_background===13))) {
      [g.jonny_x,g.jonny_y] = [100,350]; // 2722
      g.is_on_canoa = false; // 2723
    } // 2721
    g.previous_background = g.current_background; // 2725
    if ((g.current_background===14)) {
      g.jonny_y = min(g.jonny_y,350); // 2728
      g.canoa_rect = pygame.Rect(g.canoa_x,g.canoa_y,200,110); // 2730
      g.jonny_rect = ((!g.is_on_canoa)?pygame.Rect(g.jonny_x,g.jonny_y,80,100):pygame.Rect((-100),(-100),0,0)); // 2731
      if (((!g.is_on_canoa) && g.jonny_rect.colliderect(g.canoa_rect) && (g.jonny_y>=(g.canoa_y-90)))) {
        g.is_on_canoa = true; // 2734
      } // 2733
      if (g.is_on_canoa) {
        g.keys = pygame.key.get_pressed(); // 2737
        g.canoa_x = max(0,min(900,(g.canoa_x+(g.keys[pygame.K_RIGHT]?4:(g.keys[pygame.K_LEFT]?(-4):0))))); // 2738
        [g.jonny_x,g.jonny_y] = [(g.canoa_x+65),(g.canoa_y-20)]; // 2739
      } // 2736
      g.screen.blit(g.canoa_image,[g.canoa_x,g.canoa_y]); // 2741
      if (g.is_on_canoa) {
        g.screen.blit(g.jonny_rema,[g.jonny_x,g.jonny_y]); // 2743
      } // 2742
    } // 2727
    if ((g.current_background===15)) {
      g.screen.blit(g.background_images[15],[0,0]); // 2746
      g.current_time = pygame.time.get_ticks(); // 2747
      if (((g.current_time-g.last_branch_spawn_time)>g.branch_spawn_interval)) {
        g.last_branch_spawn_time = g.current_time; // 2751
        g.branch_x = (Math.floor(g.WINDOW_WIDTH/2)+random.randint((-50),50)); // 2752
        py_append(g.falling_branches,{["x"]:g.branch_x,["y"]:(-50),["dy"]:4}); // 2753
      } // 2750
      for (g.branch of g.falling_branches.slice(0)) {
        g.branch["y"] += g.branch["dy"]; // 2756
        g.screen.blit(g.rami_image,[g.branch["x"],g.branch["y"]]); // 2757
        g.branch_rect = pygame.Rect(g.branch["x"],g.branch["y"],100,100); // 2758
        if (g.jonny_rect.colliderect(g.branch_rect)) {
          g.life -= 15; // 2761
          py_remove(g.falling_branches,g.branch); // 2762
        } else {
          if ((g.branch["y"]>g.WINDOW_HEIGHT)) {
            py_remove(g.falling_branches,g.branch); // 2764
          } // 2763
        } // 2760
      } // 2755
      g.canoa_rect = pygame.Rect(g.canoa_x,g.canoa_y,200,110); // 2767
      g.is_on_canoa = true; // 2768
      g.keys = pygame.key.get_pressed(); // 2769
      g.canoa_x = max(0,min(900,(g.canoa_x+(g.keys[pygame.K_RIGHT]?4:(g.keys[pygame.K_LEFT]?(-4):0))))); // 2771
      [g.jonny_x,g.jonny_y] = [(g.canoa_x+65),(g.canoa_y-20)]; // 2772
      g.screen.blit(g.canoa_image,[g.canoa_x,g.canoa_y]); // 2774
      g.screen.blit(g.jonny_rema,[g.jonny_x,g.jonny_y]); // 2775
      g.life_bar_width = ((g.life/100)*200); // 2778
      pygame.draw.rect(g.screen,[255,0,0],[10,10,200,20],0); // 2779
      pygame.draw.rect(g.screen,[0,255,0],[10,10,g.life_bar_width,20],0); // 2780
      g.jonny_text = g.font.render("Jonny",true,[255,255,255]); // 2783
      g.jonny_text_rect = g.jonny_text.get_rect("center",[(10+100),(10+10)]); // 2784
      g.screen.blit(g.jonny_text,g.jonny_text_rect); // 2785
      g.score_text = ("Score: "+g.score); // 2788
      g.text_color = [0,255,0]; // 2789
      g.border_color = [0,0,0]; // 2790
      g.text_surface = g.font.render(g.score_text,true,g.text_color); // 2791
      g.text_rect = g.text_surface.get_rect("topleft",[10,40]); // 2792
      for ([g.dx,g.dy] of [[(-2),0],[2,0],[0,(-2)],[0,2]]) {
        g.border_surface = g.font.render(g.score_text,true,g.border_color); // 2794
        g.screen.blit(g.border_surface,[(g.text_rect.x+g.dx),(g.text_rect.y+g.dy)]); // 2795
      } // 2793
      g.screen.blit(g.text_surface,g.text_rect.topleft); // 2796
      if ((!contains(g,"pirana"))) {
        g.pirana = {["x"]:random.randint(850,950),["y"]:50,["jumping"]:false,["jump_timer"]:(g.current_time+random.randint(1000,3000)),["t"]:0}; // 2800
      } // 2799
      if (((!g.pirana["jumping"]) && (g.current_time>g.pirana["jump_timer"]))) {
        py_update(g.pirana,{["jumping"]:true,["jump_timer"]:(g.current_time+random.randint(1000,2000)),["t"]:0}); // 2803
      } // 2802
      if (g.pirana["jumping"]) {
        if ((!contains(g.pirana,"t"))) {
          g.pirana["t"] = 0; // 2807
        } // 2806
        g.pirana["t"] += 0.1; // 2808
        g.pirana["x"] -= 5; // 2809
        g.pirana["y"] = (50+(2*(g.pirana["t"]**2))); // 2810
        if (((g.pirana["y"]>=650) || (g.pirana["x"]<=(-50)))) {
          py_update(g.pirana,{["x"]:random.randint(850,950),["y"]:50,["jumping"]:false,["jump_timer"]:(g.current_time+random.randint(1000,2000)),["t"]:0}); // 2813
        } // 2812
      } // 2805
      g.screen.blit(g.mostro_pirana2_image,[g.pirana["x"],g.pirana["y"]]); // 2815
      g.pirana_rect = pygame.Rect(g.pirana["x"],g.pirana["y"],80,80); // 2817
      if (g.jonny_rect.colliderect(g.pirana_rect)) {
        g.life -= 10; // 2819
        if ((g.life<=0)) {
          (yield* g.game_over()); // 2821
        } // 2820
      } // 2818
      pygame.display.update(); // 2823
    } // 2745
    if ((g.current_background===16)) {
      g.screen.blit(g.background_images[16],[0,0]); // 2827
      g.canoa_rect = pygame.Rect(g.canoa_x,g.canoa_y,200,110); // 2829
      g.is_on_canoa = true; // 2831
      g.keys = pygame.key.get_pressed(); // 2832
      if ((g.keys[pygame.K_LEFT] && (g.canoa_x>0))) {
        g.canoa_x -= 4; // 2835
      } // 2834
      if ((g.keys[pygame.K_RIGHT] && (g.canoa_x<900))) {
        g.canoa_x += 4; // 2838
      } // 2837
      g.jonny_x = (g.canoa_x+65); // 2840
      g.jonny_y = (g.canoa_y-20); // 2841
      g.life_width = 200; // 2843
      g.life_height = 20; // 2844
      g.life_bar_x = 10; // 2845
      g.life_bar_y = 10; // 2846
      g.life_bar_width = ((g.life/100)*g.life_width); // 2847
      pygame.draw.rect(g.screen,[255,0,0],[g.life_bar_x,g.life_bar_y,g.life_width,g.life_height],0); // 2849
      pygame.draw.rect(g.screen,[0,255,0],[g.life_bar_x,g.life_bar_y,g.life_bar_width,g.life_height],0); // 2850
      g.jonny_text = g.font.render("Jonny",true,[255,255,255]); // 2853
      g.jonny_text_rect = g.jonny_text.get_rect("center",[(10+100),(10+10)]); // 2854
      g.screen.blit(g.jonny_text,g.jonny_text_rect); // 2855
      g.score_text = ("Score: "+g.score); // 2858
      g.text_color = [0,255,0]; // 2859
      g.border_color = [0,0,0]; // 2860
      g.text_surface = g.font.render(g.score_text,true,g.text_color); // 2861
      g.text_rect = g.text_surface.get_rect("topleft",[10,40]); // 2862
      for ([g.dx,g.dy] of [[(-2),0],[2,0],[0,(-2)],[0,2]]) {
        g.border_surface = g.font.render(g.score_text,true,g.border_color); // 2865
        g.screen.blit(g.border_surface,[(g.text_rect.x+g.dx),(g.text_rect.y+g.dy)]); // 2866
      } // 2864
      g.screen.blit(g.text_surface,g.text_rect.topleft); // 2868
      g.screen.blit(g.canoa_image,[g.canoa_x,g.canoa_y]); // 2870
      g.screen.blit(g.jonny_rema,[g.jonny_x,g.jonny_y]); // 2871
      g.current_time = pygame.time.get_ticks(); // 2873
      if (g.crocodile_data["is_moving"]) {
        g.crocodile_data["x"] += (g.crocodile_data["direction"]*g.crocodile_data["speed"]); // 2875
        if (((g.crocodile_data["x"]<100) || (g.crocodile_data["x"]>600))) {
          g.crocodile_data["direction"] *= (-1); // 2878
        } // 2877
        if ((g.current_time>=g.crocodile_data["pause_timer"])) {
          g.crocodile_data["is_moving"] = false; // 2881
          g.crocodile_data["pause_timer"] = (g.current_time+g.crocodile_data["pause_duration"]); // 2882
        } // 2880
      } else {
        if ((g.current_time>=g.crocodile_data["pause_timer"])) {
          g.crocodile_data["is_moving"] = true; // 2886
          g.crocodile_data["pause_timer"] = (g.current_time+random.randint(2000,5000)); // 2887
          g.crocodile_data["pause_duration"] = random.randint(1000,3000); // 2888
        } // 2885
      } // 2874
      g.crocodile_data["frame_counter"] += 1; // 2890
      if ((g.crocodile_data["frame_counter"]>=g.crocodile_data["frame_delay"])) {
        g.crocodile_data["frame_counter"] = 0; // 2892
        g.crocodile_data["frame"] = ((g.crocodile_data["frame"]===0)?1:0); // 2893
      } // 2891
      if (g.crocodile_data["is_moving"]) {
        g.screen.blit(g.crocodile2_image,[g.crocodile_data["x"],(g.crocodile_data["y"]-60)]); // 2896
      } else {
        g.screen.blit(g.crocodile_image,[g.crocodile_data["x"],g.crocodile_data["y"]]); // 2899
      } // 2895
      g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 2901
      g.crocodile_rect = pygame.Rect(g.crocodile_data["x"],g.crocodile_data["y"],g.crocodile_data["width"],g.crocodile_data["height"]); // 2902
      if ((g.crocodile_data["is_moving"] && g.jonny_rect.colliderect(g.crocodile_rect))) {
        g.life -= 10; // 2905
        if ((g.life<=0)) {
          (yield* g.game_over()); // 2907
        } // 2906
      } // 2904
      if (((g.current_background===16) && (g.jonny_x>(g.WINDOW_WIDTH-80)))) {
        g.current_background = 17; // 2910
        g.jonny_x = 50; // 2911
        g.jonny_y = 330; // 2912
        g.is_on_canoa = false; // 2914
        g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 2915
        g.scena9_image = load_image(os.path.join(g.BACKGROUND_PATH,"Scena9.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 2917
        g.font = pygame.font.Font(null,36); // 2919
        g.text_color = [255,223,0]; // 2920
        g.border_color = [0,0,0]; // 2921
        g.story = ["Jonny steps off, the boat now still,","The path ahead climbs up the hill.","Through wooden steps and vines so tight,","He reaches higher, toward the light."]; // 2922
        g.y_position = g.WINDOW_HEIGHT; // 2929
        g.speed = 1; // 2930
        g.skip = false; // 2931
        g.text_start_time = pygame.time.get_ticks(); // 2933
        g.scene_duration = 8000; // 2934
        while (((pygame.time.get_ticks()-g.text_start_time)<g.scene_duration)) {
          for (g.event of pygame.event.get()) {
            if ((g.event.type===pygame.QUIT)) {
              g.quit_game(); // 2939
            } // 2938
            if (((g.event.type===pygame.KEYDOWN) && (g.event.key===pygame.K_RETURN))) {
              g.skip = true; // 2941
              break; // 2942
            } // 2940
          } // 2937
          if (g.skip) {
            break; // 2944
          } // 2943
          g.screen.blit(g.scena9_image,[0,0]); // 2946
          for ([g.idx,g.line] of enumerate(g.story)) {
            g.text_surface = g.font.render(g.line,true,g.border_color); // 2949
            g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))-2),((g.y_position+(g.idx*40))-2)]); // 2950
            g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))+2),((g.y_position+(g.idx*40))-2)]); // 2951
            g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))-2),((g.y_position+(g.idx*40))+2)]); // 2952
            g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))+2),((g.y_position+(g.idx*40))+2)]); // 2953
            g.text_surface = g.font.render(g.line,true,g.text_color); // 2954
            g.screen.blit(g.text_surface,[(Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2)),(g.y_position+(g.idx*40))]); // 2955
          } // 2948
          g.y_position -= g.speed; // 2957
          pygame.display.update(); // 2959
          (yield 1000/60); // 2960
        } // 2936
        g.screen.blit(g.background_images[g.current_background],[0,0]); // 2963
        pygame.display.update(); // 2964
      } // 2909
    } // 2825
    if ((g.current_background===17)) {
      if ((!contains(g,"mostro_dialogo_finito"))) {
        g.mostro_dialogo_finito = false; // 2969
        g.scena_mostrata = false; // 2970
        g.dialogo_start_time = null; // 2971
        g.mostro_volante_attivo = false; // 2972
        g.mostro_volante_vita = 100; // 2973
        g.mostro_volante_x = (g.WINDOW_WIDTH+100); // 2974
        g.mostro_volante_y = 230; // 2975
        g.mostro_volante_velocita = (-5); // 2976
        g.life = 100; // 2977
      } // 2968
      if ((!g.mostro_dialogo_finito)) {
        g.mostro_volante_x = 400; // 2981
        g.mostro_volante_y = 230; // 2982
        g.screen.blit(g.mostro_volante_fermo_image,[g.mostro_volante_x,g.mostro_volante_y]); // 2983
      } // 2980
      if (((!g.mostro_dialogo_finito) && (abs((g.jonny_x-g.mostro_volante_x))<100))) {
        g.font = pygame.font.Font(null,32); // 2987
        g.draw_speech_bubble("You dare challenge me in my domain?",g.mostro_volante_x,(g.mostro_volante_y-25),g.font,450,45); // 2988
        if ((g.dialogo_start_time===null)) {
          g.dialogo_start_time = pygame.time.get_ticks(); // 2991
        } // 2990
        if (((pygame.time.get_ticks()-g.dialogo_start_time)>2000)) {
          g.mostro_dialogo_finito = true; // 2994
        } // 2993
      } else {
        if ((!g.mostro_dialogo_finito)) {
          g.dialogo_start_time = null; // 2998
        } // 2997
      } // 2986
      if ((g.mostro_dialogo_finito && (!g.scena_mostrata))) {
        g.scena10_image = load_image(os.path.join(g.BACKGROUND_PATH,"Scena10.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 3001
        g.font = pygame.font.Font(null,36); // 3003
        g.text_color = [255,223,0]; // 3004
        g.border_color = [0,0,0]; // 3005
        g.story = ["Jonny stands firm, his fate is bright,","A warrior waits, bathed in light.","No turning back, the path is set,","With fearless heart, he fears no threat."]; // 3007
        g.y_position = g.WINDOW_HEIGHT; // 3014
        g.speed = 1; // 3015
        g.skip = false; // 3016
        g.text_start_time = pygame.time.get_ticks(); // 3017
        g.scene_duration = 8000; // 3018
        while (((pygame.time.get_ticks()-g.text_start_time)<g.scene_duration)) {
          for (g.event of pygame.event.get()) {
            if ((g.event.type===pygame.QUIT)) {
              g.quit_game(); // 3023
            } // 3022
            if (((g.event.type===pygame.KEYDOWN) && (g.event.key===pygame.K_RETURN))) {
              g.skip = true; // 3025
              break; // 3026
            } // 3024
          } // 3021
          if (g.skip) {
            break; // 3028
          } // 3027
          g.screen.blit(g.scena10_image,[0,0]); // 3030
          for ([g.idx,g.line] of enumerate(g.story)) {
            g.text_surface = g.font.render(g.line,true,g.border_color); // 3033
            g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))-2),((g.y_position+(g.idx*40))-2)]); // 3034
            g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))+2),((g.y_position+(g.idx*40))-2)]); // 3035
            g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))-2),((g.y_position+(g.idx*40))+2)]); // 3036
            g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))+2),((g.y_position+(g.idx*40))+2)]); // 3037
            g.text_surface = g.font.render(g.line,true,g.text_color); // 3038
            g.screen.blit(g.text_surface,[(Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2)),(g.y_position+(g.idx*40))]); // 3039
          } // 3032
          g.y_position -= g.speed; // 3041
          pygame.display.update(); // 3043
          (yield 1000/60); // 3044
        } // 3020
        g.scena_mostrata = true; // 3046
        g.current_background = 17; // 3048
        g.jonny_x = 400; // 3049
        g.jonny_y = 330; // 3050
        g.is_jumping = false; // 3051
        g.jump_count = 15; // 3052
        g.mostro_attacco_start_time = pygame.time.get_ticks(); // 3053
        g.mostro_volante_attivo = true; // 3054
      } // 3000
      if (((!g.mostro_volante_attivo) && g.scena_mostrata)) {
        g.mostro_volante_x = (g.WINDOW_WIDTH+100); // 3057
        g.mostro_volante_vita = 100; // 3058
      } // 3056
      if (g.mostro_volante_attivo) {
        if (((pygame.time.get_ticks()-g.mostro_attacco_start_time)>1500)) {
          if ((g.mostro_volante_x===(g.WINDOW_WIDTH+100))) {
            g.mostro_volante_attack_sound.stop(); // 3064
            g.mostro_volante_attack_sound.play(); // 3065
          } // 3063
          g.mostro_volante_x += g.mostro_volante_velocita; // 3066
          g.screen.blit(g.mostro_volante_attacca_image,[g.mostro_volante_x,(g.mostro_volante_y+40)]); // 3068
          g.bar_width = 100; // 3070
          g.bar_height = 10; // 3071
          g.health_percentage = (g.mostro_volante_vita/100); // 3072
          g.current_bar_width = int((g.bar_width*g.health_percentage)); // 3075
          g.bar_x = (g.mostro_volante_x+50); // 3078
          g.bar_y = (g.mostro_volante_y-20); // 3079
          pygame.draw.rect(g.screen,[255,0,0],[g.bar_x,g.bar_y,g.bar_width,g.bar_height],0); // 3082
          pygame.draw.rect(g.screen,[0,255,0],[g.bar_x,g.bar_y,g.current_bar_width,g.bar_height],0); // 3083
          if ((g.mostro_volante_x<(-205))) {
            g.mostro_volante_x = (g.WINDOW_WIDTH+100); // 3086
          } // 3085
        } // 3061
        g.mostro_rect = pygame.Rect(g.mostro_volante_x,g.mostro_volante_y,205,200); // 3088
        g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 3089
        if (g.mostro_rect.colliderect(g.jonny_rect)) {
          if ((g.jonny_y>=330)) {
            g.life -= 15; // 3093
            g.mostro_attacco_start_time = pygame.time.get_ticks(); // 3094
            g.mostro_volante_x = (g.WINDOW_WIDTH+100); // 3095
            g.mostro_volante_velocita = (-10); // 3096
            if ((g.life<=0)) {
              (yield* g.game_over()); // 3098
            } // 3097
          } // 3092
        } // 3091
        for (g.bullet of g.bullets.slice(0)) {
          g.bullet_rect = pygame.Rect(g.bullet["x"],g.bullet["y"],5,5); // 3101
          if (g.mostro_rect.colliderect(g.bullet_rect)) {
            g.mostro_volante_vita -= 2; // 3103
            py_remove(g.bullets,g.bullet); // 3104
          } // 3102
        } // 3100
      } // 3060
      if ((g.mostro_volante_vita<=0)) {
        g.mostro_volante_alive = false; // 3107
        g.text_color = [0,255,0]; // 3109
        g.border_color = [0,0,0]; // 3110
        g.font = pygame.font.Font(null,80); // 3111
        g.text_surface_border = g.font.render("MISSION COMPLETED",true,g.border_color); // 3113
        g.text_rect = g.text_surface_border.get_rect("center",[Math.floor(g.WINDOW_WIDTH/2),Math.floor(g.WINDOW_HEIGHT/2)]); // 3114
        for (g.offset_x of [(-3),3]) {
          for (g.offset_y of [(-3),3]) {
            g.screen.blit(g.text_surface_border,[(g.text_rect.x+g.offset_x),(g.text_rect.y+g.offset_y)]); // 3118
          } // 3117
        } // 3116
        g.text_surface = g.font.render("MISSION COMPLETED",true,g.text_color); // 3120
        g.screen.blit(g.text_surface,g.text_rect); // 3121
        pygame.display.update(); // 3123
        (yield 3000); // 3124
        g.scena11_image = pygame.image.load(os.path.join(g.BACKGROUND_PATH,"Scena11.png")); // 3126
        g.scena11_image = pygame.transform.scale(g.scena11_image,[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 3127
        g.screen.blit(g.scena11_image,[0,0]); // 3129
        pygame.display.update(); // 3130
        g.font = pygame.font.Font(null,50); // 3132
        g.text_color = [0,255,0]; // 3133
        g.border_color = [0,0,0]; // 3134
        g.story_lines = ["The winged warrior is finally slain,","Jonny stands, his strength remains.","The jungle whispers, calm once more,","Yet danger lurks beyond the shore."]; // 3136
        g.y_position = g.WINDOW_HEIGHT; // 3143
        g.speed = 2; // 3144
        g.scroll_duration = 8000; // 3145
        g.start_time = pygame.time.get_ticks(); // 3146
        g.skip = false; // 3147
        while (((pygame.time.get_ticks()-g.start_time)<g.scroll_duration)) {
          for (g.event of pygame.event.get()) {
            if ((g.event.type===pygame.QUIT)) {
              g.quit_game(); // 3152
            } // 3151
            if (((g.event.type===pygame.KEYDOWN) && (g.event.key===pygame.K_RETURN))) {
              g.skip = true; // 3154
              break; // 3155
            } // 3153
          } // 3150
          if (g.skip) {
            break; // 3158
          } // 3157
          g.screen.blit(g.scena11_image,[0,0]); // 3160
          for ([g.i,g.line] of enumerate(g.story_lines)) {
            g.text_surface_border = g.font.render(g.line,true,g.border_color); // 3163
            g.text_rect = g.text_surface_border.get_rect("center",[Math.floor(g.WINDOW_WIDTH/2),(g.y_position+(g.i*50))]); // 3164
            g.screen.blit(g.text_surface_border,[(g.text_rect.x-2),(g.text_rect.y-2)]); // 3166
            g.screen.blit(g.text_surface_border,[(g.text_rect.x+2),(g.text_rect.y-2)]); // 3167
            g.screen.blit(g.text_surface_border,[(g.text_rect.x-2),(g.text_rect.y+2)]); // 3168
            g.screen.blit(g.text_surface_border,[(g.text_rect.x+2),(g.text_rect.y+2)]); // 3169
            g.text_surface = g.font.render(g.line,true,g.text_color); // 3171
            g.screen.blit(g.text_surface,g.text_rect); // 3172
          } // 3162
          pygame.display.update(); // 3174
          g.y_position -= g.speed; // 3175
          (yield 15); // 3176
        } // 3149
        if (g.skip) {
          g.screen.blit(g.scena11_image,[0,0]); // 3180
          for ([g.i,g.line] of enumerate(g.story_lines)) {
            g.text_surface_border = g.font.render(g.line,true,g.border_color); // 3182
            g.text_rect = g.text_surface_border.get_rect("center",[Math.floor(g.WINDOW_WIDTH/2),(g.y_position+(g.i*50))]); // 3183
            g.screen.blit(g.text_surface_border,[(g.text_rect.x-2),(g.text_rect.y-2)]); // 3184
            g.screen.blit(g.text_surface_border,[(g.text_rect.x+2),(g.text_rect.y-2)]); // 3185
            g.screen.blit(g.text_surface_border,[(g.text_rect.x-2),(g.text_rect.y+2)]); // 3186
            g.screen.blit(g.text_surface_border,[(g.text_rect.x+2),(g.text_rect.y+2)]); // 3187
            g.text_surface = g.font.render(g.line,true,g.text_color); // 3188
            g.screen.blit(g.text_surface,g.text_rect); // 3189
          } // 3181
          pygame.display.update(); // 3190
        } // 3178
        g.scena12_image = load_image(os.path.join(g.BACKGROUND_PATH,"Scena12.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 3192
        g.screen.blit(g.scena12_image,[0,0]); // 3193
        pygame.display.update(); // 3194
        (yield 5000); // 3195
        g.current_background = 18; // 3198
        [g.jonny_x,g.jonny_y] = [100,400]; // 3199
        g.life = 100; // 3200
        g.screen.blit(g.background_images[g.current_background],[0,0]); // 3203
        g.screen.blit(g.jonny_deltaplano_image,[g.jonny_x,g.jonny_y]); // 3204
      } // 3106
    } // 2966
    if (((g.current_background===18) && g.falco_data["alive"])) {
      if ((!py_get(g.falco_data,"attacking",false))) {
        g.falco_data["x"] += (g.falco_data["direction"]*g.falco_data["speed"]); // 3211
        if ((g.falco_data["x"]<(-200))) {
          g.falco_data["x"] = g.WINDOW_WIDTH; // 3215
          g.falco_data["y"] = random.randint(50,150); // 3216
        } // 3214
        if ((g.falco_data["x"]<=(g.WINDOW_WIDTH-200))) {
          g.falco_data["attacking"] = true; // 3220
        } // 3219
      } // 3210
      if (py_get(g.falco_data,"attacking",false)) {
        [g.falco_x,g.falco_y] = [g.falco_data["x"],g.falco_data["y"]]; // 3224
        g.distanza_x = (g.jonny_x-g.falco_x); // 3225
        g.distanza_y = (g.jonny_y-g.falco_y); // 3226
        g.distanza_totale = max(1,math.sqrt(((g.distanza_x**2)+(g.distanza_y**2)))); // 3227
        g.velocita_x = ((g.distanza_x/g.distanza_totale)*g.falco_data["speed"]); // 3230
        g.velocita_y = ((g.distanza_y/g.distanza_totale)*g.falco_data["speed"]); // 3231
        g.falco_data["x"] += g.velocita_x; // 3233
        g.falco_data["y"] += g.velocita_y; // 3234
        g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 3237
        g.falco_rect = pygame.Rect(g.falco_data["x"],g.falco_data["y"],140,142); // 3238
        if (g.jonny_rect.colliderect(g.falco_rect)) {
          g.life -= 0.2; // 3241
          if ((g.life<=0)) {
            (yield* g.game_over()); // 3243
          } // 3242
        } // 3240
        if (((g.falco_data["x"]<(-200)) || (g.falco_data["y"]<(-100)) || (g.falco_data["y"]>(g.WINDOW_HEIGHT+100)))) {
          g.falco_data["x"] = g.WINDOW_WIDTH; // 3247
          g.falco_data["y"] = random.randint(50,150); // 3248
          g.falco_data["attacking"] = false; // 3249
        } // 3246
      } // 3222
      g.falco_data["frame_counter"] += 1; // 3252
      if ((g.falco_data["frame_counter"]>=g.falco_data["frame_delay"])) {
        g.falco_data["frame_counter"] = 0; // 3254
        g.falco_data["frame_index"] = (1-g.falco_data["frame_index"]); // 3255
      } // 3253
      g.current_falco_image = ((g.falco_data["frame_index"]===0)?g.falco1_image:g.falco2_image); // 3257
      g.screen.blit(g.current_falco_image,[g.falco_data["x"],g.falco_data["y"]]); // 3258
      g.falco_rect = pygame.Rect(g.falco_data["x"],g.falco_data["y"],140,142); // 3261
      for (g.bullet of g.bullets.slice(0)) {
        g.bullet_rect = pygame.Rect(g.bullet["x"],g.bullet["y"],5,5); // 3263
        if (g.bullet_rect.colliderect(g.falco_rect)) {
          g.falco_data["alive"] = false; // 3265
          g.treasure6_falling = true; // 3266
          g.treasure6_x = (g.falco_data["x"]+40); // 3267
          g.treasure6_y = (-100); // 3268
          g.treasure6_direction = ((random.random()<0.5)?1:(-1)); // 3269
          py_remove(g.bullets,g.bullet); // 3270
          break; // 3271
        } // 3264
      } // 3262
    } // 3208
    if ((g.current_background===18)) {
      [g.legenda4_width,g.legenda4_height] = [180,120]; // 3275
      g.legenda4_x = ((g.WINDOW_WIDTH-g.legenda4_width)-20); // 3276
      g.legenda4_y = 20; // 3277
      g.screen.blit(g.legenda4_image,[g.legenda4_x,g.legenda4_y]); // 3278
      if ((!g.falco_data["alive"])) {
        if ((g.treasure6_falling && (!g.treasures6[0]["collected"]))) {
          g.treasure6_y += 3; // 3283
          g.treasure6_x += (g.treasure6_dx*g.treasure6_direction); // 3284
          if (((g.treasure6_x<300) || (g.treasure6_x>500))) {
            g.treasure6_direction *= (-1); // 3287
          } // 3286
          g.screen.blit(g.tesoro6_image,[g.treasure6_x,g.treasure6_y]); // 3288
          if (((abs((g.jonny_x-g.treasure6_x))<50) && (abs((g.jonny_y-g.treasure6_y))<50))) {
            g.treasures6[0]["collected"] = true; // 3291
            g.score += 150; // 3292
            g.treasure6_falling = false; // 3293
            g.jonny_treasure_sound.stop(); // 3294
            g.jonny_treasure_sound.play(); // 3295
          } else {
            if ((g.treasure6_y>=400)) {
              g.treasure6_y = 400; // 3298
              g.treasure6_falling = false; // 3299
              g.treasures6[0]["x"] = g.treasure6_x; // 3300
              g.treasures6[0]["y"] = g.treasure6_y; // 3301
            } // 3297
          } // 3290
        } // 3281
        if (((!g.treasure6_falling) && (!g.treasures6[0]["collected"]))) {
          g.screen.blit(g.tesoro6_image,[g.treasures6[0]["x"],g.treasures6[0]["y"]]); // 3304
          if (((abs((g.jonny_x-g.treasures6[0]["x"]))<50) && (abs((g.jonny_y-g.treasures6[0]["y"]))<50))) {
            g.treasures6[0]["collected"] = true; // 3306
            g.score += 150; // 3307
            g.jonny_treasure_sound.stop(); // 3308
            g.jonny_treasure_sound.play(); // 3309
          } // 3305
        } // 3303
      } // 3280
    } // 3274
    if ((g.current_background===19)) {
      g.all_condors_defeated = all(g.condor_list.map(($condor)=>((!$condor["alive"])))); // 3313
      for (g.condor of g.condor_list) {
        if ((!g.condor["alive"])) {
          continue; // 3317
        } // 3316
        g.condor["frame_counter"] += 1; // 3320
        if ((g.condor["frame_counter"]>=g.condor["frame_delay"])) {
          g.condor["frame_counter"] = 0; // 3322
          g.condor["frame_index"] = (1-g.condor["frame_index"]); // 3323
        } // 3321
        g.condor_image = ((g.condor["frame_index"]===0)?g.condor1_image:g.condor2_image); // 3325
        if (g.condor["attacking"]) {
          g.condor["x"] += (g.condor["direction"]*g.condor["speed"]); // 3329
          g.condor["y"] += g.condor["dy"]; // 3330
          if ((!(50<=g.condor["y"] && g.condor["y"]<=((g.WINDOW_HEIGHT-142)-50)))) {
            g.condor["dy"] *= (-1); // 3332
          } // 3331
          if ((g.condor["x"]<(-150))) {
            py_update(g.condor,{["x"]:random.randint((g.WINDOW_WIDTH+50),(g.WINDOW_WIDTH+150)),["y"]:random.randint(80,((g.WINDOW_HEIGHT-142)-20)),["attacking"]:false,["attack_timer"]:(pygame.time.get_ticks()+random.randint(1000,3000)),["alive"]:true}); // 3334
          } // 3333
        } else {
          g.condor["y"] += g.condor["dy"]; // 3342
          if ((pygame.time.get_ticks()>=g.condor["attack_timer"])) {
            g.condor["attacking"] = true; // 3344
            g.condor["direction"] = (-1); // 3345
          } // 3343
        } // 3328
        g.screen.blit(g.condor_image,[g.condor["x"],g.condor["y"]]); // 3348
        g.condor_rect = pygame.Rect(g.condor["x"],g.condor["y"],140,142); // 3351
        g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 3352
        if (g.condor_rect.colliderect(g.jonny_rect)) {
          g.life -= 1.5; // 3354
          if ((g.life<=0)) {
            (yield* g.game_over()); // 3356
          } // 3355
        } // 3353
        for (g.bullet of g.bullets.slice(0)) {
          g.bullet_rect = pygame.Rect(g.bullet["x"],g.bullet["y"],5,5); // 3360
          if (g.bullet_rect.colliderect(g.condor_rect)) {
            g.condor["alive"] = false; // 3362
            py_remove(g.bullets,g.bullet); // 3363
          } // 3361
        } // 3359
      } // 3315
      if (all(g.condor_list.map(($condor)=>((!$condor["alive"]))))) {
        if (((!g.treasure7_falling) && (!g.treasures7[0]["collected"]) && (g.treasure7_y===(-100)))) {
          g.treasure7_falling = true; // 3369
          g.treasure7_x = random.randint(300,500); // 3370
          g.treasure7_y = (-100); // 3371
          g.treasure7_direction = ((random.random()<0.5)?1:(-1)); // 3372
        } // 3368
      } // 3366
      if ((g.treasure7_falling && (!g.treasures7[0]["collected"]))) {
        g.treasure7_y += 3; // 3376
        g.treasure7_x += (g.treasure7_dx*g.treasure7_direction); // 3377
        if (((g.treasure7_x<300) || (g.treasure7_x>500))) {
          g.treasure7_direction *= (-1); // 3379
        } // 3378
        g.screen.blit(g.tesoro7_image,[g.treasure7_x,g.treasure7_y]); // 3380
        if (((abs((g.jonny_x-g.treasure7_x))<50) && (abs((g.jonny_y-g.treasure7_y))<50))) {
          g.treasures7[0]["collected"] = true; // 3383
          g.score += 150; // 3384
          g.treasure7_falling = false; // 3385
          g.jonny_treasure_sound.stop(); // 3386
          g.jonny_treasure_sound.play(); // 3387
        } else {
          if ((g.treasure7_y>=400)) {
            g.treasure7_y = 400; // 3389
            g.treasure7_falling = false; // 3390
            g.treasures7[0]["x"] = g.treasure7_x; // 3391
            g.treasures7[0]["y"] = g.treasure7_y; // 3392
          } // 3388
        } // 3382
      } // 3375
      if (((!g.treasure7_falling) && (!g.treasures7[0]["collected"]) && all(g.condor_list.map(($condor)=>((!$condor["alive"])))))) {
        g.screen.blit(g.tesoro7_image,[g.treasures7[0]["x"],g.treasures7[0]["y"]]); // 3396
        if (((abs((g.jonny_x-g.treasures7[0]["x"]))<50) && (abs((g.jonny_y-g.treasures7[0]["y"]))<50))) {
          g.treasures7[0]["collected"] = true; // 3398
          g.score += 150; // 3399
          g.jonny_treasure_sound.stop(); // 3400
          g.jonny_treasure_sound.play(); // 3401
        } // 3397
      } // 3395
    } // 3312
    if ((g.current_background===20)) {
      [g.NUVOLA_WIDTH,g.NUVOLA_HEIGHT] = [180,140]; // 3404
      g.DANNO_COOLDOWN = 1000; // 3405
      g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 3406
      for (g.nuvola of g.nuvola_list) {
        g.nuvola_rect = pygame.Rect(g.nuvola["x"],g.nuvola["y"],g.NUVOLA_WIDTH,g.NUVOLA_HEIGHT); // 3410
        py_setdefault(g.nuvola,"last_hit",0); // 3411
        if (g.nuvola_rect.colliderect(g.jonny_rect)) {
          g.now = pygame.time.get_ticks(); // 3413
          if (((!py_get(g.nuvola,"collided",false)) || ((g.now-g.nuvola["last_hit"])>=g.DANNO_COOLDOWN))) {
            g.nuvola["collided"] = true; // 3415
            g.nuvola["last_hit"] = g.now; // 3416
            g.life -= 3; // 3417
            if ((g.life<=0)) {
              (yield* g.game_over()); // 3419
            } // 3418
          } // 3414
        } // 3412
        g.screen.blit((py_get(g.nuvola,"collided",false)?g.nuvola_tuono_image:g.nuvola_image),[g.nuvola["x"],g.nuvola["y"]]); // 3420
      } // 3409
      if (all(g.nuvola_list.map(($nuvola)=>(py_get($nuvola,"collided",false))))) {
        if (((!g.treasure8_falling) && (!getattr(g.treasures8[0],"collected",false)))) {
          g.treasure8_falling = true; // 3425
          g.treasure8_x = random.randint(300,500); // 3426
          g.treasure8_y = (-100); // 3427
          g.treasure8_direction = ((random.random()<0.5)?1:(-1)); // 3428
        } // 3424
      } // 3423
      if ((g.treasure8_falling && (!g.treasures8[0]["collected"]))) {
        g.treasure8_y += 3; // 3432
        g.treasure8_x += (g.treasure8_dx*g.treasure8_direction); // 3433
        if (((g.treasure8_x<300) || (g.treasure8_x>500))) {
          g.treasure8_direction *= (-1); // 3435
        } // 3434
        g.screen.blit(g.tesoro8_image,[g.treasure8_x,g.treasure8_y]); // 3436
        if (((abs((g.jonny_x-g.treasure8_x))<50) && (abs((g.jonny_y-g.treasure8_y))<50))) {
          g.treasures8[0]["collected"] = true; // 3439
          g.score += 150; // 3440
          g.treasure8_falling = false; // 3441
          g.jonny_treasure_sound.stop(); // 3442
          g.jonny_treasure_sound.play(); // 3443
        } else {
          if ((g.treasure8_y>=400)) {
            g.treasure8_y = 400; // 3445
            g.treasure8_falling = false; // 3446
            g.treasures8[0]["x"] = g.treasure8_x; // 3447
            g.treasures8[0]["y"] = g.treasure8_y; // 3448
          } // 3444
        } // 3438
      } // 3431
      if (((!g.treasure8_falling) && (!g.treasures8[0]["collected"]) && all(g.nuvola_list.map(($nuvola)=>(py_get($nuvola,"collided",false)))))) {
        g.screen.blit(g.tesoro8_image,[g.treasures8[0]["x"],g.treasures8[0]["y"]]); // 3452
        if (((abs((g.jonny_x-g.treasures8[0]["x"]))<50) && (abs((g.jonny_y-g.treasures8[0]["y"]))<50))) {
          g.treasures8[0]["collected"] = true; // 3454
          g.score += 150; // 3455
          g.jonny_treasure_sound.stop(); // 3456
          g.jonny_treasure_sound.play(); // 3457
        } // 3453
      } // 3451
    } // 3403
    if ((g.current_background===21)) {
      [g.NUVOLA_WIDTH,g.NUVOLA_HEIGHT] = [180,140]; // 3460
      g.DANNO_COOLDOWN = 1000; // 3461
      g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 3462
      for (g.nuvola of g.nuvola_list) {
        g.nuvola_rect = pygame.Rect(g.nuvola["x"],g.nuvola["y"],g.NUVOLA_WIDTH,g.NUVOLA_HEIGHT); // 3466
        py_setdefault(g.nuvola,"last_hit",0); // 3467
        if (g.nuvola_rect.colliderect(g.jonny_rect)) {
          g.now = pygame.time.get_ticks(); // 3469
          if (((!py_get(g.nuvola,"collided",false)) || ((g.now-g.nuvola["last_hit"])>=g.DANNO_COOLDOWN))) {
            g.nuvola["collided"] = true; // 3471
            g.nuvola["last_hit"] = g.now; // 3472
            g.life -= 3; // 3473
            if ((g.life<=0)) {
              (yield* g.game_over()); // 3475
            } // 3474
          } // 3470
        } // 3468
        g.screen.blit((py_get(g.nuvola,"collided",false)?g.nuvola_tuono_image:g.nuvola_image),[g.nuvola["x"],g.nuvola["y"]]); // 3476
      } // 3465
      py_setdefault(g.mostro_condor_data,"speed",3); // 3479
      py_setdefault(g.mostro_condor_data,"attack_cooldown",1000); // 3480
      py_setdefault(g.mostro_condor_data,"health",100); // 3481
      if (g.mostro_condor_data["alive"]) {
        g.dx = (g.jonny_x-g.mostro_condor_data["x"]); // 3484
        g.dy = (g.jonny_y-g.mostro_condor_data["y"]); // 3485
        g.distance = math.sqrt(((g.dx**2)+(g.dy**2))); // 3486
        g.attack_range = 100; // 3487
        if ((g.distance>g.attack_range)) {
          g.direction_x = (g.dx/g.distance); // 3491
          g.direction_y = (g.dy/g.distance); // 3492
          g.mostro_condor_data["x"] += (g.direction_x*g.mostro_condor_data["speed"]); // 3493
          g.mostro_condor_data["y"] += (g.direction_y*g.mostro_condor_data["speed"]); // 3494
          g.mostro_condor_data["attacking"] = false; // 3495
          g.mostro_condor_data["frame_counter"] += 1; // 3498
          if ((g.mostro_condor_data["frame_counter"]>=g.mostro_condor_data["frame_delay"])) {
            g.mostro_condor_data["frame_counter"] = 0; // 3500
            g.mostro_condor_data["frame_index"] = mod((g.mostro_condor_data["frame_index"]+1),len(g.mostro_condor_frames)); // 3501
          } // 3499
          g.current_mostro_condor = g.mostro_condor_frames[g.mostro_condor_data["frame_index"]]; // 3502
        } else {
          g.mostro_condor_data["attacking"] = true; // 3505
          g.current_mostro_condor = g.mostro_condor_attack_image; // 3506
          g.current_time = pygame.time.get_ticks(); // 3507
          if (((g.current_time-py_get(g.mostro_condor_data,"last_attack",0))>g.mostro_condor_data["attack_cooldown"])) {
            g.life -= 10; // 3509
            g.mostro_condor_data["last_attack"] = g.current_time; // 3510
            if ((g.life<=0)) {
              (yield* g.game_over()); // 3512
            } // 3511
          } // 3508
        } // 3489
        g.mostro_condor_rect = pygame.Rect(g.mostro_condor_data["x"],g.mostro_condor_data["y"],180,182); // 3515
        for (g.bullet of g.bullets.slice(0)) {
          g.bullet_rect = pygame.Rect(g.bullet["x"],g.bullet["y"],5,5); // 3519
          if (g.bullet_rect.colliderect(g.mostro_condor_rect)) {
            g.mostro_condor_data["health"] -= 2; // 3521
            py_remove(g.bullets,g.bullet); // 3522
          } // 3520
        } // 3518
        if ((g.mostro_condor_data["health"]<=0)) {
          g.mostro_condor_data["alive"] = false; // 3526
        } // 3525
        g.screen.blit(g.current_mostro_condor,[g.mostro_condor_data["x"],g.mostro_condor_data["y"]]); // 3529
        g.health_bar_width = 100; // 3532
        g.health_bar_height = 10; // 3533
        g.health_percentage = (g.mostro_condor_data["health"]/100); // 3534
        g.current_health_width = int((g.health_bar_width*g.health_percentage)); // 3535
        g.health_bar_x = (g.mostro_condor_data["x"]+40); // 3536
        g.health_bar_y = (g.mostro_condor_data["y"]-20); // 3537
        pygame.draw.rect(g.screen,[255,0,0],[g.health_bar_x,g.health_bar_y,g.health_bar_width,g.health_bar_height],0); // 3539
        pygame.draw.rect(g.screen,[0,255,0],[g.health_bar_x,g.health_bar_y,g.current_health_width,g.health_bar_height],0); // 3540
      } // 3483
      if ((!g.mostro_condor_data["alive"])) {
        if (((!g.treasure9_falling) && (!g.treasures9[0]["collected"]) && (g.treasure9_y===(-100)))) {
          g.treasure9_falling = true; // 3546
          g.treasure9_x = random.randint(300,500); // 3547
          g.treasure9_y = (-100); // 3548
          g.treasure9_direction = ((random.random()<0.5)?1:(-1)); // 3549
        } // 3545
      } // 3544
      if ((g.treasure9_falling && (!g.treasures9[0]["collected"]))) {
        g.treasure9_y += 3; // 3553
        g.treasure9_x += (g.treasure9_dx*g.treasure9_direction); // 3554
        if (((g.treasure9_x<300) || (g.treasure9_x>500))) {
          g.treasure9_direction *= (-1); // 3556
        } // 3555
        g.screen.blit(g.tesoro9_image,[g.treasure9_x,g.treasure9_y]); // 3557
        if (((abs((g.jonny_x-g.treasure9_x))<50) && (abs((g.jonny_y-g.treasure9_y))<50))) {
          g.treasures9[0]["collected"] = true; // 3560
          g.score += 150; // 3561
          g.jonny_treasure_sound.stop(); // 3562
          g.jonny_treasure_sound.play(); // 3563
          g.treasure9_falling = false; // 3564
        } else {
          if ((g.treasure9_y>=400)) {
            g.treasure9_y = 400; // 3566
            g.treasure9_falling = false; // 3567
            g.treasures9[0]["x"] = g.treasure9_x; // 3568
            g.treasures9[0]["y"] = g.treasure9_y; // 3569
          } // 3565
        } // 3559
      } // 3552
      if (((!g.treasure9_falling) && (!g.treasures9[0]["collected"]) && (!g.mostro_condor_data["alive"]))) {
        g.screen.blit(g.tesoro9_image,[g.treasures9[0]["x"],g.treasures9[0]["y"]]); // 3573
        if (((abs((g.jonny_x-g.treasures9[0]["x"]))<50) && (abs((g.jonny_y-g.treasures9[0]["y"]))<50))) {
          g.treasures9[0]["collected"] = true; // 3575
          g.score += 150; // 3576
          g.jonny_treasure_sound.stop(); // 3577
          g.jonny_treasure_sound.play(); // 3578
        } // 3574
      } // 3572
    } // 3459
    if (((g.current_background===21) && (g.jonny_x>(g.WINDOW_WIDTH-100)))) {
      g.scena13_image = load_image(os.path.join(g.BACKGROUND_PATH,"Scena13.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 3581
      g.screen.blit(g.scena13_image,[0,0]); // 3582
      pygame.display.update(); // 3583
      g.narrative_text = ["In jungle deep where silence grew,","Jonny meets Karu, fierce and true.","He speaks of feathers lost in flight,","And arrows drawn by sacred light."]; // 3586
      g.font = pygame.font.Font(null,50); // 3592
      g.text_color = [255,223,0]; // 3593
      g.border_color = [0,0,0]; // 3594
      g.text_y = g.WINDOW_HEIGHT; // 3595
      g.scroll_speed = 1; // 3596
      g.skip = false; // 3597
      while ((g.text_y>((-len(g.narrative_text))*50))) {
        for (g.event of pygame.event.get()) {
          if ((g.event.type===pygame.QUIT)) {
            g.quit_game(); // 3603
          } // 3602
          if (((g.event.type===pygame.KEYDOWN) && (g.event.key===pygame.K_RETURN))) {
            g.skip = true; // 3605
            break; // 3606
          } // 3604
        } // 3601
        if (g.skip) {
          break; // 3608
        } // 3607
        g.screen.blit(g.scena13_image,[0,0]); // 3610
        for ([g.i,g.line] of enumerate(g.narrative_text)) {
          g.text_surface = g.font.render(g.line,true,g.border_color); // 3613
          g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))-2),((g.text_y+(g.i*50))-2)]); // 3614
          g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))+2),((g.text_y+(g.i*50))-2)]); // 3615
          g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))-2),((g.text_y+(g.i*50))+2)]); // 3616
          g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))+2),((g.text_y+(g.i*50))+2)]); // 3617
          g.text_surface = g.font.render(g.line,true,g.text_color); // 3618
          g.screen.blit(g.text_surface,[(Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2)),(g.text_y+(g.i*50))]); // 3619
        } // 3612
        pygame.display.update(); // 3621
        g.text_y -= g.scroll_speed; // 3622
        (yield 1000/g.FPS); // 3623
      } // 3600
      g.current_background = 22; // 3626
      [g.jonny_x,g.jonny_y] = [100,400]; // 3627
      g.screen.blit(g.background_images[g.current_background],[0,0]); // 3630
      g.screen.blit(g.jonny_deltaplano_image,[g.jonny_x,g.jonny_y]); // 3631
    } // 3580
    if ((g.current_background===22)) {
      if ((!hasattr(g.boss_karu,"defeated"))) {
        g.boss_karu.defeated = false; // 3636
        g.boss_karu.defeat_time = 0; // 3637
        g.boss_karu.fade_alpha = 255; // 3638
        g.boss_karu.fading = false; // 3639
        g.boss_karu.treasure_spawned = false; // 3640
      } // 3635
      if (((g.boss_karu.life<=0) && (!g.boss_karu.defeated))) {
        g.boss_karu.defeated = true; // 3643
        g.boss_karu.defeat_time = pygame.time.get_ticks(); // 3644
        g.boss_karu.fading = false; // 3645
        g.boss_karu.fade_alpha = 255; // 3646
      } // 3642
      if (g.boss_karu.defeated) {
        g.boss_karu.state = "idle"; // 3650
        g.boss_karu.can_be_hit = false; // 3651
        g.elapsed = (pygame.time.get_ticks()-g.boss_karu.defeat_time); // 3653
        if ((g.elapsed<2000)) {
          g.boss_karu.draw(g.screen); // 3656
        } else {
          if ((!g.boss_karu.fading)) {
            g.boss_karu.fading = true; // 3658
            g.boss_karu.fade_alpha = 255; // 3659
            g.boss_karu.fade_start = pygame.time.get_ticks(); // 3660
          } else {
            if ((g.boss_karu.fading && (g.boss_karu.fade_alpha>0))) {
              g.fade_elapsed = (pygame.time.get_ticks()-g.boss_karu.fade_start); // 3663
              g.boss_karu.fade_alpha = max(0,(255-int(((g.fade_elapsed/1000)*255)))); // 3664
              g.img = g.boss_karu.idle_images[g.boss_karu.current_frame].copy(); // 3665
              g.img.set_alpha(g.boss_karu.fade_alpha); // 3666
              g.screen.blit(g.img,[g.boss_karu.x,g.boss_karu.y]); // 3667
            } else {
              if ((!g.boss_karu.treasure_spawned)) {
                g.boss_karu.treasure_spawned = true; // 3672
                g.boss_karu.treasure_x = (g.boss_karu.x+10); // 3673
                g.boss_karu.treasure_y = (g.boss_karu.y+40); // 3674
                g.treasures10[0]["x"] = g.boss_karu.treasure_x; // 3675
                g.treasures10[0]["y"] = g.boss_karu.treasure_y; // 3676
                g.treasures10[0]["collected"] = false; // 3677
              } // 3671
            } // 3661
          } // 3657
        } // 3654
      } else {
        (yield* g.boss_karu.update()); // 3679
        g.boss_karu.draw(g.screen); // 3680
      } // 3648
      if ((getattr(g.boss_karu,"treasure_spawned",false) && (!g.treasures10[0]["collected"]))) {
        g.screen.blit(g.tesoro10_image,[g.treasures10[0]["x"],g.treasures10[0]["y"]]); // 3684
        g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 3685
        g.treasure_rect = pygame.Rect(g.treasures10[0]["x"],g.treasures10[0]["y"],120,120); // 3686
        if (g.jonny_rect.colliderect(g.treasure_rect)) {
          g.treasures10[0]["collected"] = true; // 3688
          g.score += 100; // 3689
          g.jonny_treasure_sound.stop(); // 3690
          g.jonny_treasure_sound.play(); // 3691
          g.scena14_image = load_image(os.path.join(g.BACKGROUND_PATH,"Scena14.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 3694
          g.screen.blit(g.scena14_image,[0,0]); // 3695
          pygame.display.update(); // 3696
          g.font = pygame.font.Font(null,50); // 3699
          g.text_color = [255,223,0]; // 3700
          g.border_color = [0,0,0]; // 3701
          g.final_credits_lines = ["With Karu fallen, silence grows,","The jungle breathes as sunlight glows.","If all the feathers Jonny claimed,","A gift awaits in lands unnamed..."]; // 3702
          g.text_y = g.WINDOW_HEIGHT; // 3708
          g.scroll_speed = 1; // 3709
          g.skip = false; // 3710
          while ((g.text_y>((-len(g.final_credits_lines))*60))) {
            for (g.event of pygame.event.get()) {
              if ((g.event.type===pygame.QUIT)) {
                g.quit_game(); // 3715
              } // 3714
              if (((g.event.type===pygame.KEYDOWN) && (g.event.key===pygame.K_RETURN))) {
                g.skip = true; // 3717
                break; // 3718
              } // 3716
            } // 3713
            if (g.skip) {
              break; // 3720
            } // 3719
            g.screen.blit(g.scena14_image,[0,0]); // 3722
            for ([g.i,g.line] of enumerate(g.final_credits_lines)) {
              g.text_surface = g.font.render(g.line,true,g.border_color); // 3724
              g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))-2),((g.text_y+(g.i*60))-2)]); // 3725
              g.screen.blit(g.text_surface,[((Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2))+2),((g.text_y+(g.i*60))+2)]); // 3726
              g.text_surface = g.font.render(g.line,true,g.text_color); // 3727
              g.screen.blit(g.text_surface,[(Math.floor(g.WINDOW_WIDTH/2)-Math.floor(g.text_surface.get_width()/2)),(g.text_y+(g.i*60))]); // 3728
            } // 3723
            pygame.display.update(); // 3729
            g.text_y -= g.scroll_speed; // 3730
            (yield 1000/60); // 3731
          } // 3712
          g.showing_light_portal = true; // 3734
          g.portal_radius = 0; // 3735
          g.jonny_portal_x = g.jonny_x; // 3736
          g.jonny_portal_y = g.jonny_y; // 3737
          g.jonny_portal_scale = 1.0; // 3738
          g.jonny_being_teleported = true; // 3739
          g.portal_start_time = pygame.time.get_ticks(); // 3740
        } // 3687
      } // 3683
      if (g.showing_light_portal) {
        g.portal_radius += 4; // 3745
        if ((g.portal_radius>g.portal_max_radius)) {
          g.portal_radius = g.portal_max_radius; // 3747
        } // 3746
        g.dx = (g.portal_center[0]-g.jonny_portal_x); // 3750
        g.dy = (g.portal_center[1]-g.jonny_portal_y); // 3751
        g.dist = max(1,(((g.dx**2)+(g.dy**2))**0.5)); // 3752
        if ((g.dist>5)) {
          g.jonny_portal_x += ((g.dx/g.dist)*4); // 3754
          g.jonny_portal_y += ((g.dy/g.dist)*4); // 3755
          g.jonny_portal_scale = max(0.2,(g.jonny_portal_scale-0.008)); // 3756
        } else {
          g.jonny_portal_scale = max(0.1,(g.jonny_portal_scale-0.02)); // 3758
        } // 3753
        g.screen.blit(g.background_images[22],[0,0]); // 3761
        g.portal_surface = pygame.Surface([g.WINDOW_WIDTH,g.WINDOW_HEIGHT],pygame.SRCALPHA); // 3763
        pygame.draw.circle(g.portal_surface,[255,255,180,180],g.portal_center,g.portal_radius); // 3764
        g.screen.blit(g.portal_surface,[0,0]); // 3765
        g.jonny_img_scaled = pygame.transform.scale(g.jonny_fermo,[int((80*g.jonny_portal_scale)),int((100*g.jonny_portal_scale))]); // 3768
        g.screen.blit(g.jonny_img_scaled,[int(g.jonny_portal_x),int(g.jonny_portal_y)]); // 3772
        pygame.display.update(); // 3774
        (yield 1000/60); // 3775
        if ((g.jonny_portal_scale<=0.12)) {
          g.wait_time = 800; // 3780
          g.start_time = pygame.time.get_ticks(); // 3781
          while (((pygame.time.get_ticks()-g.start_time)<g.wait_time)) {
            for (g.event of pygame.event.get()) {
              if ((g.event.type===pygame.QUIT)) {
                g.quit_game(); // 3785
              } // 3784
            } // 3783
            (yield 20); // 3786
          } // 3782
          g.current_background = 23; // 3787
          [g.jonny_x,g.jonny_y] = [100,320]; // 3788
          g.showing_light_portal = false; // 3789
          g.jonny_being_teleported = false; // 3790
        } // 3778
      } // 3743
    } // 3633
    if ((g.current_background===23)) {
      if ((!contains(g,"life_regenerated_in_23"))) {
        g.life_regenerated_in_23 = false; // 3796
      } // 3795
      if ((!g.life_regenerated_in_23)) {
        g.life = 100; // 3798
        g.life_regenerated_in_23 = true; // 3799
      } // 3797
      for (g.event of pygame.event.get()) {
        if ((g.event.type===pygame.QUIT)) {
          g.quit_game(); // 3804
        } // 3803
      } // 3802
      if ((g.jonny_y>310)) {
        g.jonny_y -= 10; // 3808
        if ((g.jonny_y<310)) {
          g.jonny_y = 310; // 3810
        } // 3809
      } // 3807
      for (g.treasure11 of g.treasures11) {
        if ((!g.treasure11["collected"])) {
          g.screen.blit(g.tesoro11_image,[g.treasure11["x"],g.treasure11["y"]]); // 3814
          g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 3815
          g.treasure11_rect = pygame.Rect(g.treasure11["x"],g.treasure11["y"],120,120); // 3816
          if (g.jonny_rect.colliderect(g.treasure11_rect)) {
            g.treasure11["collected"] = true; // 3818
            g.jonny_treasure_sound.stop(); // 3820
            g.jonny_treasure_sound.play(); // 3821
            for (g._ of range(6)) {
              g.flash_surface = pygame.Surface([g.WINDOW_WIDTH,g.WINDOW_HEIGHT]); // 3825
              g.flash_surface.fill([255,255,255]); // 3826
              g.flash_surface.set_alpha(180); // 3827
              g.screen.blit(g.flash_surface,[0,0]); // 3828
              pygame.display.update(); // 3829
              (yield 80); // 3830
              g.screen.blit(g.background_images[23],[0,0]); // 3831
              pygame.display.update(); // 3832
              (yield 80); // 3833
            } // 3824
            if ((g.score>=2000)) {
              g.life_bar_max_width = 300; // 3837
            } else {
              g.life_bar_max_width = 200; // 3839
            } // 3836
            g.target_life = min(100,(g.life+50)); // 3841
            while ((g.life<g.target_life)) {
              g.life += 2; // 3843
              g.life_bar_width = int(((g.life/100)*g.life_bar_max_width)); // 3844
              pygame.draw.rect(g.screen,[255,0,0],[10,10,g.life_bar_max_width,20],0); // 3845
              pygame.draw.rect(g.screen,[0,255,0],[10,10,g.life_bar_width,20],0); // 3846
              g.font = pygame.font.Font(null,36); // 3847
              g.jonny_text = g.font.render("Jonny",true,[255,255,255]); // 3848
              g.jonny_text_rect = g.jonny_text.get_rect("center",[(10+Math.floor(g.life_bar_max_width/2)),(10+10)]); // 3849
              g.screen.blit(g.jonny_text,g.jonny_text_rect); // 3850
              pygame.display.update(); // 3851
              (yield 15); // 3852
            } // 3842
            g.life = g.target_life; // 3853
          } // 3817
        } // 3813
      } // 3812
      if (((g.current_background===23) && (g.score>=2000) && g.treasures11[0]["collected"])) {
        g.life_bar_max_width = 300; // 3857
      } else {
        g.life_bar_max_width = 200; // 3859
      } // 3856
      pygame.draw.rect(g.screen,[255,0,0],[10,10,g.life_bar_max_width,20],0); // 3861
      pygame.draw.rect(g.screen,[0,255,0],[10,10,int(((g.life/100)*g.life_bar_max_width)),20],0); // 3862
      g.font = pygame.font.Font(null,36); // 3863
      g.jonny_text = g.font.render("Jonny",true,[255,255,255]); // 3864
      g.jonny_text_rect = g.jonny_text.get_rect("center",[(10+Math.floor(g.life_bar_max_width/2)),(10+10)]); // 3865
      g.screen.blit(g.jonny_text,g.jonny_text_rect); // 3866
    } // 3793
    pygame.display.update(); // 3868
    (yield 1000/g.FPS); // 3869
  } // 982
  pygame.quit(); // 3870
  sys.exit(); // 3871
}
