"""Translate the Python constructs used by Jonny. Unsupported syntax fails the build."""
import ast as a
import json
from assets import src,out
tree=a.parse(src.read_text(encoding="utf-8"))
ops={a.Add:"+",a.Sub:"-",a.Mult:"*",a.Div:"/",a.Pow:"**",a.Mod:"%",a.Eq:"===",a.NotEq:"!==",a.Lt:"<",a.Gt:">",a.GtE:">=",a.LtE:"<=",a.Is:"===",a.IsNot:"!=="}
co={'show_start_screen','show_intro_scene','smooth_transition_to_background','fade_in_image','game_over','pause_game','type_text','show_final_credits_on_image','boss_karu.update','update'}
native=set('pygame random math os sys __file__ getattr hasattr abs min max len all enumerate range int load_image'.split())
scope=set()
def jsname(k):
    if k in scope:return '$'+k
    if k in native:return k
    return 'g.'+k
def expr(n):
    if n is None:return 'null'
    if isinstance(n,a.Constant):return json.dumps(n.value)
    if isinstance(n,a.Name):return jsname(n.id)
    if isinstance(n,a.Attribute):return expr(n.value)+'.'+n.attr
    if isinstance(n,(a.Tuple,a.List)):return '['+','.join(map(expr,n.elts))+']'
    if isinstance(n,a.Dict):return '{'+','.join('['+expr(k)+']:'+expr(v) for k,v in zip(n.keys,n.values))+'}'
    if isinstance(n,a.JoinedStr):return '('+'+'.join(expr(i.value if isinstance(i,a.FormattedValue) else i) for i in n.values)+')'
    if isinstance(n,a.Subscript):
        s=n.slice
        if isinstance(s,a.Slice):return expr(n.value)+'.slice('+(expr(s.lower) if s.lower else '0')+(','+expr(s.upper) if s.upper else '')+')'
        return expr(n.value)+'['+expr(s)+']'
    if isinstance(n,a.UnaryOp):return '('+('!' if isinstance(n.op,a.Not) else '-')+expr(n.operand)+')'
    if isinstance(n,a.BoolOp):return '('+(' && ' if isinstance(n.op,a.And) else ' || ').join(map(expr,n.values))+')'
    if isinstance(n,a.BinOp):
        l,r=expr(n.left),expr(n.right)
        if isinstance(n.op,a.FloorDiv):return f'Math.floor({l}/{r})'
        if isinstance(n.op,a.Mod):return f'mod({l},{r})'
        return '('+l+ops[type(n.op)]+r+')'
    if isinstance(n,a.Compare):
        left=expr(n.left)
        parts=[]
        for op,other in zip(n.ops,n.comparators):
            right=expr(other)
            if isinstance(op,(a.In,a.NotIn)):
                parts.append(('!' if isinstance(op,a.NotIn) else '')+f'contains({right},{left})')
            else:parts.append(left+ops[type(op)]+right)
            left=right
        return '('+' && '.join(parts)+')'
    if isinstance(n,a.IfExp):return '('+expr(n.test)+'?'+expr(n.body)+':'+expr(n.orelse)+')'
    if isinstance(n,(a.ListComp,a.GeneratorExp,a.DictComp)):
        c,=n.generators
        seq=expr(c.iter)
        old=scope.copy()
        scope.update(k.id for k in a.walk(c.target) if isinstance(k,a.Name))
        body=expr(c.target)+')=>'+('['+expr(n.key)+','+expr(n.value)+']' if isinstance(n,a.DictComp) else '('+expr(n.elt)+')')
        scope.clear();scope.update(old)
        value=seq+'.map(('+body+')'
        return 'Object.fromEntries('+value+')' if isinstance(n,a.DictComp) else value
    if isinstance(n,a.Call):
        f=a.unparse(n.func)
        if n.lineno==3712 and f=='len':return 'len(g.final_credits_lines)'
        args=[expr(i) for i in n.args]
        if f in ('globals','locals'):return 'g'
        if f=='clock.tick':return '(yield 1000/'+args[0]+')'
        if f in ('pygame.time.wait','pygame.time.delay'):return '(yield '+args[0]+')'
        if f=='BossKaru':return 'new g.BossKaru()'
        if f=='pygame.draw.rect' and len(args)==3:args.append('0')
        if f.endswith('.get_rect'):args.append(json.dumps(n.keywords[0].arg))
        args.extend(expr(i.value) for i in n.keywords)
        if isinstance(n.func,a.Attribute):
            attr=n.func.attr
            obj=expr(n.func.value)
            if attr=='join' and f!='os.path.join':return args[0]+'.join('+obj+')'
            if attr=='clear':return '('+obj+'.length=0)'
            if attr in ['get','setdefault','remove','pop','append','index','startswith','update'] and f not in ('pygame.display.update','boss_karu.update','pygame.event.get'):
                return 'py_'+attr+'('+','.join([obj]+args)+')'
        value=expr(n.func)+'('+','.join(args)+')'
        return '(yield* '+value+')' if f in co else value
    raise ValueError(a.dump(n))
def block(seq,d=1,method=False):
    lines=[]
    pad='  '*d
    for n in seq:
        # Web player owns audio unlock, pause, initial cover and the keyboard.
        if 989<=n.lineno<=1019 or n.lineno in [960,983,2173,120,155,165,199,886,1556,1557,1558,1559]:continue
        # Draw once at the updated position. Move live rounds one full step before
        # collision checks, then spawn new ones at the muzzle without advancing them.
        if n.lineno in [1425,1495,1936,1943,1945,1978,2005]:continue
        if n.lineno==581:lines.append(pad+'[g.frame_index,g.frame_delay,g.frame_counter]=[0,8,0];');continue
        if n.lineno==585:lines.append(pad+'g.bullet_velocity=14;');continue
        if n.lineno==1022:lines.append(pad+'advanceBullets(g);')
        # Draw the shaking backdrop before the bats. The Python loop references
        # the previous jungle treasure instead of the temple idol.
        if n.lineno==1059:lines.append(pad+'if (g.current_background===7) drawTemple(g);')
        if 1114<=n.lineno<=1148:continue
        if n.lineno==1159:lines.append(pad+'if (g.jonny_x>g.WINDOW_WIDTH-120 && !g.showing_scene5) endQuake(g);')
        if n.lineno==2014:lines.append(pad+'drawPlayerAndFire(g);');continue
        if n.lineno==131:lines.append(pad+'g.draw_speech_bubble=speech;')
        if isinstance(n,(a.Import,a.Pass,a.Global)):continue
        if isinstance(n,a.Expr) and isinstance(n.value,a.Constant):continue
        if n.lineno==982:
            lines.append(pad+'g.phase="play";')
        if n.lineno==961:lines.append(pad+'g.phase="intro";')
        if n.lineno==142:lines.append(pad+'if (g.phase==="intro" && g.skipIntro) return;')
        if n.lineno==926:lines.append(pad+'if (g.skipIntro) return;')
        if n.lineno==197:lines.append(pad+'throw restart;');continue
        if n.lineno==1555:lines.append(pad+'throw finished;');continue
        if isinstance(n,a.FunctionDef):
            old=scope.copy()
            params=[v.arg for v in n.args.args]
            loc={k.id for k in a.walk(n) if isinstance(k,a.Name) and isinstance(k.ctx,a.Store)}
            loc-={key for k in a.walk(n) if isinstance(k,a.Global) for key in k.names}
            loc-=set(params)
            scope.update(loc|set(params))
            if method:params=params[1:]
            args=list(map(jsname,params))
            for i,default in enumerate(n.args.defaults,-len(n.args.defaults)):args[i]+='='+expr(default)
            label=('*' if n.name in co else '')
            label=label+n.name if method else 'g.'+n.name+'=function'+label
            code=label+'('+','.join(args)+'){\n'
            if method:code+=pad+'  const $self=this;\n'
            if loc:code+=pad+'  let '+','.join(map(jsname,sorted(loc)))+';\n'
            code+=block(n.body,d+1)+pad+'};'
            scope.clear();scope.update(old)
        elif isinstance(n,a.ClassDef):
            code='g.'+n.name+'=class {constructor(){this.__init__()}\n'+block(n.body,d+1,True)+pad+'};'
        elif isinstance(n,a.Assign):
            code=expr(n.targets[0])+' = '+expr(n.value)+';'
        elif isinstance(n,a.AugAssign) and isinstance(n.op,a.Add) and isinstance(n.value,(a.List,a.ListComp)):
            code=expr(n.target)+'.push(...'+expr(n.value)+');'
        elif isinstance(n,a.AugAssign):code=expr(n.target)+' '+ops[type(n.op)]+'= '+expr(n.value)+';'
        elif isinstance(n,a.Expr):code=expr(n.value)+';'
        elif isinstance(n,(a.While,a.If,a.For)):
            if isinstance(n,a.For):code='for ('+expr(n.target)+' of '+expr(n.iter)+')'
            else:code=('if' if isinstance(n,a.If) else 'while')+' ('+expr(n.test)+')'
            code+=' {\n'+block(n.body,d+1)+pad+'}'
            if n.orelse:code+=' else {\n'+block(n.orelse,d+1)+pad+'}'
        elif isinstance(n,a.Break):code='break;'
        elif isinstance(n,a.Continue):code='continue;'
        elif isinstance(n,a.Return):code='return '+expr(n.value)+';'
        else:raise ValueError(a.dump(n))
        lines.append(pad+code+' // '+str(n.lineno))
    return '\n'.join(lines)+'\n'
source='// Generated from '+src.name+'. Comments reference Python line numbers.\nfunction* adventure(g,skipIntro){\n'+block(tree.body)+'}\n'
source=source.replace('  (yield* g.show_intro_scene()); // 961','  if (!skipIntro) (yield* g.show_intro_scene()); // 961')
def cambia(vecchio,nuovo):
    global source
    if source.count(vecchio)!=1:raise ValueError(vecchio)
    source=source.replace(vecchio,nuovo)
# Scena 2: camminata in prospettiva (personaggi.js) al posto dei due fotogrammi di spalle.
i=source.index('      g.frame_counter += 1; // 1338')
j=source.index('\n',source.index('// 1377',i))+1
source=source[:i]+'      g.sentiero_arrivo = camminaSentiero(g);\n'+source[j:]
i=source.index('      if ((((g.house_center_x')
source=source[:i]+'      if (g.sentiero_arrivo) {'+source[source.index('\n',i):]
# Soldato (scena 3) e guerriero (scena 4) animati.
cambia('g.screen.blit(g.duello_indiano2_image,[g.duello_indiano1["x"],g.duello_indiano1["y"]]); // 1878','disegnaGuerriero(g,true);')
cambia('g.screen.blit(g.current_frame,[g.duello_indiano1["x"],g.duello_indiano1["y"]]); // 1891','disegnaGuerriero(g,false);')
i=source.index('\n',source.index('// 1022'))+1
source=source[:i]+'    disegnaNemici(g);\n'+source[i:]
# Serpente, scimmia, rocce e tesori animati (paesaggi.js).
cambia('g.screen.blit(g.monster_snake,[g.snake["x"],g.snake["y"]]); // 1960','disegnaSerpente(g);')
i=source.index('        if ((!g.mostro_scimmia_data["is_jumping"])) {')
j=source.index('\n',source.index('// 2056',i))+1
source=source[:i]+'        muoviScimmia(g);\n'+source[j:]
cambia('g.screen.blit(g.rock_image,[g.rock["x"],g.rock["y"]]); // 1985','disegnaRoccia(g,g.rock);')
cambia('g.screen.blit(g.treasure_image,[g.treasure["x"],g.treasure["y"]]); // 2125','// disegnato una volta sola, piu\' avanti')
cambia('g.screen.blit(g.tesoro1_image,[g.treasure1["x"],g.treasure1["y"]]); // 2149','disegnaTesoro(g,g.treasure1,g.tesoro1_image);')
cambia('g.screen.blit(((g.current_background!==3)?g.treasure_image:g.tesoro1_image),[g.treasure["x"],g.treasure["y"]]); // 2193','disegnaTesoro(g,g.treasure,g.treasure_image);')
cambia('g.screen.blit(g.tesoro2_image,[g.treasure2["x"],g.treasure2["y"]]); // 1691','disegnaTesoro(g,g.treasure2,g.tesoro2_image);')
# Indiano saggio (scena 4) e Golem (scena 5) animati.
cambia('g.screen.blit(g.amico_indiano_image,[g.amico_indiano_data["x"],g.amico_indiano_data["y"]]); // 1869','disegnaAmico(g);')
# Il duello (duello.js): prima il soldato con la mappa e il guerriero che sbarra la strada; chi e' battuto resta ferito.
cambia('      g.duello_indiano1["x"] += (','      if (!presentazione(g)) g.duello_indiano1["x"] += (')
cambia('        if (g.duello_indiano1["attacking"]) {\n          disegnaGuerriero(g,true);','        if (presentazione(g)) {} else if (g.duello_indiano1["attacking"]) {\n          disegnaGuerriero(g,true);')
cambia('g.duello_indiano1["alive"] = true; // 1856','g.duello_indiano1["alive"] = !g.duello?.battuto;')
cambia('["messages"]:["Impressive','["messages"]:["You are not with the red coats.","Impressive')
i=source.index('\n',source.index('    if (g.golem_data["alive"]) {'))+1
j=source.index('      g.golem_bar_width = 200;',i)
source=source[:i]+'      if (aggiornaGolem(g)) (yield* g.game_over());\n'+source[j:]
i=source.index('      g.golem_data["speed"] = 2; // 1764')
j=source.index('\n',source.index('// 1766',i))+1
source=source[:i]+source[j:]
cambia('        if (g.bullet_rect.colliderect(g.golem_rect)) {\n          g.golem_data["life"] -= 2; // 1777\n','        if (golemSparato(g,g.bullet_rect)) {\n')
cambia('      if ((g.golem_data["life"]<=0)) {\n        g.golem_data["life"] = 0; // 1781','      if (golemCrollato(g)) {\n        g.golem_data["life"] = 0; // 1781')
i=source.index('        while ((g.golem_data["x"]>(-200))) {')
j=source.index('\n',source.index('// 1783',i))+1
source=source[:i]+source[j:]
# Danni per colpo e frusta che ferisce i nemici (combattimento.js).
for vecchio,chi in [('g.duello_indiano1["life"] -= 3; // 1905','guerriero'),('$self.life -= 2; // 776','karu'),('g.boss_life -= 1; // 2402','duskar'),('g.mostro_volante_vita -= 2; // 3103','volante'),('g.mostro_condor_data["health"] -= 2; // 3521','condor')]:
    cambia(vecchio,vecchio.split('-=')[0]+'-= DANNI.colpo.'+chi+';')
i=source.index('      if ((g.snake_alive && (abs((g.jonny_x-g.snake["x"]))<120)')
source=source[:i]+source[source.index('\n',source.index('// 2138',i))+1:]
# Se la scena cambia a meta' fotogramma, gli oggetti nuovi non vanno mostrati sul vecchio sfondo.
cambia('    pygame.display.update(); // 3868','    if (fineFotogramma(g)) continue;\n    pygame.display.update(); // 3868')
# Sfondo gia' composto, scenette animate, barra della vita e punteggio nuovi.
def rimpiazza(inizio,fine,nuovo): # dall'inizio della riga "inizio" fino a "fine" escluso
    global source
    i=source.index(inizio);j=source.index(fine,i)
    source=source[:i]+nuovo+source[j:]
cambia('g.screen.blit(g.background_images[g.current_background],[0,0]); // 1022','disegnaSfondo(g);')
rimpiazza('    (yield* g.fade_in_image(g.scena1_image,g.screen,g.clock,3)); // 921','  }; // 912','    yield* scenetta(g,1,VERSI_LEGGENDA);\n')
cambia('if (!skipIntro) (yield* g.show_intro_scene()); // 961','if (!skipIntro) { (yield* g.show_intro_scene()); iniziaArrivo(g); } // 961')
cambia('(yield* g.fade_in_image(g.scena2_image,g.screen,g.clock,3)); // 1393','yield* scenetta(g,2,g.story.split("\\n"));')
rimpiazza('        g.skip = false; // 1405','      } // 1384','')
cambia('g.draw_text_with_border("MISSION COMPLETED",g.font,[0,255,0],[0,0,0],(Math.floor(g.WINDOW_WIDTH/2)-250),(Math.floor(g.WINDOW_HEIGHT/2)-50)); // 1801','titolone(g,"MISSION COMPLETED");')
rimpiazza('        g.scena3_image = load_image(','        g.narration_lines = ["Jonny moved','')
rimpiazza('        g.y = g.WINDOW_HEIGHT; // 1819','        g.life = 100; // 1844','        yield* scenetta(g,3,g.narration_lines);\n')
# Scena 6: Jana, reliquie, scenetta e passaggio alla grotta. Scena 7: pipistrelli, trappola e fuga (grotta.js).
rimpiazza('      g.jana_image_to_draw = ','      if (((!g.jana_data["interacted"])','      disegnaJana(g);\n')
rimpiazza('          g.scena4_image = load_image(','          g.narration_lines = ["Jonny, moving','')
rimpiazza('          g.font = pygame.font.Font(null,36); // 1632','          g.jana_data["interacted"] = true;','          yield* scenetta(g,4,g.narration_lines);\n')
cambia('g.screen.blit(g.tesoro3_image,[g.treasure3["x"],g.treasure3["y"]]); // 1664','disegnaTesoro(g,g.treasure3,(g.treasure3["x"]===550)?g.tesoro3_image:g.tesoro2_image);') # una sola e' il pezzo del disco
rimpiazza('              for (g.angle of range(0,360,10)) {\n                g.rotated_jonny','              g.current_background = 7; // 1679','              yield* risucchio(g);\n')
cambia('[g.jonny_x,g.jonny_y] = [100,500]; // 1680','[g.jonny_x,g.jonny_y] = [100,400]; // 1680')
rimpiazza('      if ((!contains(g,"entry_time"))) {','      for (g.bullet of g.nemico["bullets"]) {\n        g.screen.blit(g.enemy_bullet_image,[g.bullet["x"],g.bullet["y"]]); // 1151','      if (aggiornaGrotta(g)) (yield* g.game_over());\n')
rimpiazza('        g.scena5_path = os','        g.current_background = 8; // 1224','        yield* scenetta(g,5,["Deep in the jungle, shadows play,","Two golden pieces light the way.","Three letters bright, a hidden key,","Name the light, and you shall see."]);\n')
# Scena 8: l'enigma SUN e il raggio stanno in enigma.js.
rimpiazza('      if ((!contains(g,"letters"))) {','    if ((g.current_background===2)) {','''      if (aggiornaEnigma(g)) (yield* g.game_over());
      if (g.enigma.finito && due-g.enigma.finito>520) {
        g.current_background = 9; // 1320
        g.jonny_x = 100; // 1324
        g.jonny_y = 400; // 1325
        g.is_jumping = false; // 1326
        g.jump_count = 15; // 1327
      }
    } // 1228
''')
# Scena 3: si entra accanto al tavolo e le gemme si prendono dal soppalco (capanna.js). Musica nuova (musica.py).
cambia('[g.jonny_x,g.jonny_y] = [100,400]; // 1390','[g.jonny_x,g.jonny_y] = [165,400]; // 1390')
cambia('if (((!g.treasure1["collected"]) && (abs((g.jonny_x','if (((!g.treasure1["collected"]) && sulSoppalco(g) && (abs((g.jonny_x')
cambia('["Indie_1.mp3"]','["Tema_Giungla.mp3"]')
i=source.index('      g.golem_bar_width = 200;');j=source.index('\n',source.index('// 1761',i))+1
source=source[:i]+('      if (g.golem_data.life>0) barraGolem(g);\n')+source[j:]
i=source.index('        pygame.draw.rect(g.screen,[255,0,0],[g.duello_indiano1["x"]');j=source.index('\n',source.index('// 1893',i))+1
source=source[:i]+'        if (!presentazione(g)) barraNemico(g,g.duello_indiano1,g.duello_indiano1.x,g.duello_indiano1.y-20,100);\n'+source[j:]
i=source.index('    pygame.draw.rect(g.screen,[255,0,0],[10,10,200,20],0); // 2152');j=source.index('\n',source.index('// 2170',i))+1
source=source[:i]+'    disegnaHud(g);\n    g.font = pygame.font.Font(null,36);\n    g.text_color = [0,255,0];\n    g.border_color = [0,0,0];\n'+source[j:]
# Scena 9: il padre legato e l'arrivo di Duskar (trappola.js). Scena 10: il combattimento (duskar.js).
cambia('(g.jonny_x>Math.floor(g.WINDOW_WIDTH/2.5))','(g.jonny_x>370)')
cambia('g.jonny_x = Math.floor(g.WINDOW_WIDTH/2.5); // 1503','g.jonny_x = 370; // 1503')
rimpiazza('      g.screen.blit(g.indiano_legato_image,[400,350]); // 2196','    if ((g.current_background===10)) {','''      if (aggiornaTrappola(g)) {
        yield* cadutaInferi(g);
        yield* scenetta(g,6,["Duskar stands tall, where sunlight dies,","The fading glow drowns in crimson skies,","Yet Jonny walks, defying fate's cries..."]);
        g.current_background = 10; // 2302
        [g.jonny_x,g.jonny_y] = [100,400];
        [g.is_jumping,g.jump_count] = [false,15];
      }
    } // 2195
''')
rimpiazza('      if (((!contains(g,"boss_fermo_x")) ||','      if ((g.life<=0)) {\n        (yield* g.game_over()); // 2422','      aggiornaDuskar(g);\n')
cambia('if (((g.boss_life<=0) && (g.boss_state!=="completed"))) {','if ((duskarMorto(g) && (g.boss_state!=="completed"))) {')
rimpiazza('        (yield 1000); // 2430','        pygame.display.update(); // 2441','        titolone(g,"MISSION COMPLETED");\n')
# Scena 3: gemme appese al soffitto, il quadro le cala (capanna.js).
cambia('&& sulSoppalco(g) &&','&& sulSoppalco(g) && gemmeGiu(g) &&')
cambia('disegnaTesoro(g,g.treasure1,g.tesoro1_image);','disegnaGemma(g,g.treasure1);')
# Scena 10: vittoria e fuga sul ponte (vulcano.js). Scene 11-13: ritorno al villaggio (ritorno.js).
cambia('      aggiornaDuskar(g);\n','      if (g.ponte) aggiornaPonte(g); else aggiornaDuskar(g);\n')
rimpiazza('        titolone(g,"MISSION COMPLETED");\n        pygame.display.update(); // 2441','      } // 2424','''        yield* vittoriaDuskar(g);
        yield* scenetta(g,7,["Duskar falls, his shadow fades,","The sun returns, breaking the shades,","Yet light still whispers, in hidden glades."]);
        iniziaPonte(g);
''')
rimpiazza('      [g.indiano_x,g.indiano_y] = [600,350]; // 2509','    } // 2508','      if (aggiornaTempio(g)) (yield* ascesaLuce(g));\n')
rimpiazza('      g.jonny_rect = pygame.Rect(g.jonny_x,g.jonny_y,80,100); // 2561','    } // 2560','      if (aggiornaCitta(g)) (yield* scenetta(g,8,VERSI_JANA));\n')
cambia('    if (((!g.golem_data["alive"]) && (g.jonny_x','    if (((g.current_background===5) && (!g.golem_data["alive"]) && (g.jonny_x') # l'uscita del Golem vale solo nella sua scena
cambia('                                    g.current_background = mod((g.current_background+1)','                                    if ((g.current_background===12)) (yield* scenetta(g,9,VERSI_CANOA));\n                                    g.current_background = mod((g.current_background+1)')
# La frusta cresce (frusta.js): cuore di pietra dopo il Golem, brace dopo Duskar; S tenuto carica lo schianto.
cambia('        titolone(g,"MISSION COMPLETED");\n        pygame.display.update(); // 1802','        yield* cuorePietra(g);\n        titolone(g,"MISSION COMPLETED");\n        pygame.display.update(); // 1802')
cambia('        yield* vittoriaDuskar(g);\n','        yield* cuoreDuskar(g);\n        yield* vittoriaDuskar(g);\n')
cambia('g.whip_cooldown) && (!g.is_on_canoa) && (!contains([18,19,20,21,22],g.current_background))','g.whip_cooldown) && (!g.is_on_canoa) && (!contains([18,19,20,21,22],g.current_background)) && puoFrustare(g)')
# Scena 1: cespugli nuovi, tagliati col machete da vicino (machete.js); la frusta non li tocca piu'.
cambia('g.current_background)) && puoFrustare(g))','g.current_background)) && !machete(g) && puoFrustare(g))')
cambia('          g.screen.blit(g.erbusto_img,[g.bush["x"],g.bush["y"]]); // 2026\n','')
cambia('    if (g.keys[pygame.K_RIGHT]) {\n      g.jonny_x += g.velocity; // 1499','    if (prontoPassaggio(g)) (yield* passaggio(g,g.current_background)); // passaggi.js\n    if (g.keys[pygame.K_RIGHT]) {\n      g.jonny_x += g.velocity; // 1499')
rimpiazza('    if (((g.current_background===5) && (!g.golem_data["alive"]) && (g.jonny_x>(g.WINDOW_WIDTH-80)))) {\n','    if ((!contains(g,"duello_indiano1_last_bg"))) {','')
cambia('if (((g.current_background===5) && g.golem_data["alive"] && (g.jonny_x>(g.WINDOW_WIDTH-80)))) {','if (((g.current_background===5) && (g.jonny_x>(g.WINDOW_WIDTH-80)))) { // si esce solo dopo il Golem (passaggi.js)')
cambia('g.bushes = [250,400]','g.bushes = [205,325]') # tutti e due sul terreno, prima del pontile
rimpiazza('      if (g.keys[pygame.K_s]) {\n        for (g.bush of g.bushes) {\n          if (((!g.bush["cut"])','      for (g.wood of g.woods) {','      disegnaCespugli(g);\n')
rimpiazza('    if (g.keys[pygame.K_s]) {\n      for (g.bush of g.bushes) {\n        if ((py_get(g.bush,"background",1)','    g.current_time = pygame.time.get_ticks(); // 2133','')
# Dalla scena 0 alla 1 e dalla capanna al ponte senza cambiare schermata (passaggi.js)
cambia('                                    if ((g.current_background===12)) (yield* scenetta(g,9,VERSI_CANOA));\n','                                    if ((g.current_background===12)) (yield* scenetta(g,9,VERSI_CANOA));\n')
# Fine del fiume: decide il blocco della scena 16 (vignetta della scalata, torre), non il passaggio generico alla scena dopo
cambia('                                  if ((g.current_background===17)) {\n                                    g.jonny_x = (g.WINDOW_WIDTH-80);','                                  if ((g.current_background===16)) {} else if ((g.current_background===17)) {\n                                    g.jonny_x = (g.WINDOW_WIDTH-80);')
rimpiazza('      for (g.pirana of g.pirana_list) {','    } // 2696','      if ((g.life<=0)) (yield* g.game_over()); // 2719\n')
# Scene 14-16: canoa da riparare e discesa del fiume (fiume.js, cantiere.js).
rimpiazza('      g.jonny_y = min(g.jonny_y,350); // 2728','    } // 2727','      if (g.fiume?.pronta && due-g.fiume.pronta>260) (yield* cantiere(g));\n      if ((g.life<=0)) (yield* g.game_over());\n')
rimpiazza('      g.screen.blit(g.background_images[15],[0,0]); // 2746','    } // 2745','      if ((g.life<=0)) (yield* g.game_over());\n')
rimpiazza('      g.screen.blit(g.background_images[16],[0,0]); // 2827','      if (((g.current_background===16) &&','      if ((g.life<=0)) (yield* g.game_over());\n')
# Dopo le parole del guerriero alato: la scenetta sul ponte (scenette_finali.js).
rimpiazza('        g.scena10_image = load_image(','        g.story = ["Jonny stands firm','')
rimpiazza('        g.y_position = g.WINDOW_HEIGHT; // 3014','        g.scena_mostrata = true; // 3046','        yield* scenetta(g,10,g.story);\n')
# Dopo il fiume: la scenetta della scalata al posto dell'immagine ferma.
rimpiazza('        g.scena9_image = load_image(','        g.screen.blit(g.background_images[g.current_background],[0,0]); // 2963','        yield* scenetta(g,11,["Jonny steps off, the boat now still,","The sun disc points above the hill.","Through wooden steps and vines so tight,","He climbs to Karu, toward the light."]);\n        yield* torre(g); // la torre da scalare con la frusta (torre.js)\n')
# Scena 17: il guerriero alato (guerriero.js). Sconfitto, lascia il deltaplano sul ponte.
rimpiazza('        g.screen.blit(g.mostro_volante_fermo_image','      } // 2980','')
cambia('      if ((!g.mostro_dialogo_finito)) {\n        g.mostro_volante_x = 400; // 2981','      if (g.current_background===17) aggiornaAlato(g);\n      if ((!g.mostro_dialogo_finito)) {\n        g.mostro_volante_x = 400; // 2981')
cambia('g.draw_speech_bubble("You dare challenge me in my domain?",g.mostro_volante_x,(g.mostro_volante_y-25),g.font,450,45); // 2988','g.draw_speech_bubble("No one reaches Karu. Not past me!",330,168,g.font,400,45); // 2988')
cambia('g.jonny_x = 400; // 3049','g.jonny_x = 300; // 3049')
rimpiazza('      if (((!g.mostro_volante_attivo) && g.scena_mostrata)) {','      if ((g.mostro_volante_vita<=0)) {\n        g.mostro_volante_alive','      if ((g.life<=0)) (yield* g.game_over()); // 3098\n')
cambia('      if ((g.mostro_volante_vita<=0)) {\n        g.mostro_volante_alive','      if (g.guerriero.vittoria && !g.guerriero.vinto) {\n        g.mostro_volante_attivo = false;\n        g.mostro_volante_alive')
rimpiazza('        g.text_color = [0,255,0]; // 3109','        (yield 3000); // 3124','        titolone(g,"MISSION COMPLETED");\n')
# Le ultime quattro vignette: ponte dopo la vittoria, deltaplano, Karu e le piume, portale (scenette_cielo.js).
rimpiazza('        g.scena11_image = pygame.image.load(','        g.scena12_image = load_image(','        yield* scenetta(g,12,["The winged warrior fought in vain,","Jonny stands, his strength remains.","The jungle whispers, calm once more,","But Karu waits, where eagles soar."]);\n        g.guerriero.vinto = true;\n        [g.jonny_x,g.jonny_y,g.is_jumping,g.jump_count] = [200,330,false,15];\n      }\n      if (g.guerriero.preso) {\n')
rimpiazza('        g.scena12_image = load_image(','        g.current_background = 18; // 3198','        yield* dopoIlPonte(g);\n')
rimpiazza('      g.scena13_image = load_image(','      g.current_background = 22; // 3626','      yield* scenetta(g,14,["Above the clouds, where silence grew,","Jonny meets Karu, fierce and true.","Many came for the golden feather.","None deserved it. No one, ever."]);\n')
rimpiazza('          g.scena14_image = load_image(','          g.showing_light_portal = true; // 3734','          yield* scenetta(g,15,["Karu bows, the storm is gone,","The golden feather shines like dawn.","A keeper\u2019s trust, a bond unnamed,","A gate awaits, by sunlight framed."]);\n')
source=source.replace('int((g.WINDOW_WIDTH*0.65))','int((g.WINDOW_WIDTH*limitePonte(g)))') # nella lotta si puo' cadere oltre l'orlo (guerriero.js)
source=source.replace('((g.current_background===17) && (g.jonny_y>330))','((g.current_background===17) && (g.jonny_y>330) && !g.guerriero?.caduta)')
# Il volo che scorre (volo.js, volo_tratti.js) al posto delle schermate ferme 18-21; poi la vignetta e Karu
rimpiazza('    if (((g.current_background===18) && g.falco_data["alive"])) {','    if (((g.current_background===21) && (g.jonny_x>(g.WINDOW_WIDTH-100)))) {','')
cambia('    if (((g.current_background===21) && (g.jonny_x>(g.WINDOW_WIDTH-100)))) {','    if (((g.current_background>=18) && (g.current_background<=21))) {\n      yield* volo(g);\n      g.life = g.vita = 100;')
# Karu: la battaglia in volo (karu.js, karu_finale.js) al posto del duello fermo della scena 22; vignetta e portale restano
rimpiazza('      if ((!hasattr(g.boss_karu,"defeated"))) {','          yield* scenetta(g,15,','      if ((!g.treasures10[0]["collected"])) {\n        {\n          yield* karuVolo(g,g.karuFase);\n          g.karuFase = null;\n          g.life = g.vita = 100;\n          g.screen.blit(g.background_images[22],[0,0]);\n')
# Il portale di luce (portale.js) e la scena 23 con isole vive e balestra (alba.js); via la vecchia barra verde
rimpiazza('          g.showing_light_portal = true; // 3734','        } // 3687','          yield* portaleKaru(g);\n')
rimpiazza('      if (g.showing_light_portal) {\n        g.portal_radius','    } // 3633','')
rimpiazza('      for (g.treasure11 of g.treasures11) {','    } // 3793','      if (yield* aggiornaAlba(g)) {\n        g.credits_image = load_image(os.path.join(g.BACKGROUND_PATH,"Credits.png"),[g.WINDOW_WIDTH,g.WINDOW_HEIGHT]);\n        yield* g.show_final_credits_on_image(g.screen,g.credits_image);\n        throw finished;\n      }\n')
cambia('if (((g.current_background===23) && (g.jonny_x>(g.WINDOW_WIDTH-80)))) {','if ((g.current_background===23) && (g.jonny_x>(g.WINDOW_WIDTH-80)) && !esceAlba(g)) {} else if (((g.current_background===23) && (g.jonny_x>(g.WINDOW_WIDTH-80)))) {')
# Con Duskar ancora in piedi il bordo destro della scena 10 e' chiuso: si esce solo dal ponte, dopo averlo battuto
cambia('if (((g.current_background===6) && (g.jonny_x>(g.WINDOW_WIDTH-80)))) {\n            g.jonny_x = ','if ((((g.current_background===6) || ((g.current_background===10) && !g.ponte)) && (g.jonny_x>(g.WINDOW_WIDTH-80)))) {\n            g.jonny_x = ')
# Dopo la scena 23, prima dei titoli: la seconda parte (parte2.js), spenta con PARTE2=false
cambia('g.show_final_credits_on_image=function*($screen,$credits_image){\n','g.show_final_credits_on_image=function*($screen,$credits_image){\n    if (PARTE2 && !g.parte2?.finita) yield* parte2(g);\n')
# Game Over con la scelta, e si riparte dall'ultimo checkpoint (ripresa.js)
rimpiazza('  g.game_over=function*(){','  g.background_images = ','  g.game_over=()=>schermataGameOver(g);\n')
# I soldati (soldati.js): agguato sul sentiero, uno di fronte e due sul soppalco nella capanna
rimpiazza('    if (((g.current_background===3) && g.nemico["alive"])) {\n','    g.showing_scene5 = false; // 1057','    if ((g.current_background===3) && aggiornaCovo(g)) (yield* g.game_over());\n')
rimpiazza('    for (g.bullet of g.bullets.slice(0)) {\n      if (((g.current_background===3) && g.nemico["alive"])) {','    drawPlayerAndFire(g);','')
cambia('      g.sentiero_arrivo = camminaSentiero(g);\n','      if (aggiornaAgguato(g)) (yield* g.game_over());\n      g.sentiero_arrivo = camminaSentiero(g);\n')
cambia('"Jonny, moving deeper into the jungle,"','"Jonny, with no map, lost in the jungle,"') # gliel'hanno rubata nella capanna
# Il nome giusto dello studio, all'inizio e nei titoli di coda
cambia('"echo_maik games presents: Jonny in the Jungle"','"Echo Maik Studio presents: Jonny in the Jungle"')
cambia('"Echo_Maik Games & Generative Design"','"Echo Maik Studio"')
# La sfida del guerriero alato dura quanto la voce; Invio la salta (voci.js)
cambia('(pygame.time.get_ticks()-g.dialogo_start_time)>2000)','(pygame.time.get_ticks()-g.dialogo_start_time)>max(2000,durataVoce("No one reaches Karu. Not past me!")) || (tap.Enter && (pygame.time.get_ticks()-g.dialogo_start_time)>300))')
# Il villaggio Maya (baratti.js): dopo il Golem la vita la ridanno il pane e chi baratta; la polvere di sole alza il massimo
cambia('        yield* scenetta(g,3,g.narration_lines);\n        g.life = 100; // 1844\n','        yield* scenetta(g,3,g.narration_lines);\n')
for riga in ('2428','2977','3200','3798'): cambia(f'g.life = 100; // {riga}',f'g.life = vitaPiena(g); // {riga}')
source=source.replace('g.life = g.vita = 100;','g.life = g.vita = vitaPiena(g);')
(out/'game.js').write_text(source,encoding='utf8')
