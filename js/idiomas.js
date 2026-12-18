/* ================= IDIOMAS =================
   Textos del juego por idioma. "es" es español neutro (por defecto), "es_rio" el rioplatense original, "en" inglés.
   Si falta una clave: idioma elegido → es → es_rio. El diseño publicado (Estudio) puede pisar cualquier clave
   con textos[idioma][clave], y cada carta o facción puede traer su propia traducción en i18n[idioma]. */
const IDIOMAS_DEF=['es','es_rio','en'];
let IDIOMAS=[...IDIOMAS_DEF];
const I18N={es_rio:{
// generales
lang_es:'Español',lang_es_rio:'Español rioplatense',lang_en:'English',
vos:'Vos',enemigo:'Enemigo',nadie:'Nadie',musica:'Música',efectos:'Efectos',ajustes:'Ajustes',pantalla:'Pantalla completa',menu:'Menú',volver:'Volver',
cargando:'Cargando el frente…',
// registro de batalla
log_enfrentan:'Se enfrentan {a} y {b}.',log_sinmazo_0:'Te quedaste sin mazo: tu bastión sufre {n}.',log_sinmazo_1:'El enemigo se quedó sin mazo: su bastión sufre {n}.',
log_quema:'Mano llena: se quema {c}.',log_golpea:'{c} golpea el bastión: {n}.',log_ataca:'{c} ataca a {v} ({n})',log_recibe:' y recibe {n}',
log_avanza:'{c} avanza a primera línea.',log_despliega_0:'Desplegás {c}.',log_despliega_1:'El enemigo despliega {c}.',log_juega_0:'Jugás {c}.',log_juega_1:'El enemigo juega {c}.',
log_sacrifica:'{c} se sacrifica.',log_cae:'{c} cae.',
fx_plaga:'Plaga',fx_blindaje:'+Blindaje',fx_max:'máx',
turno_propio:'Tu turno',turno_enemigo:'Turno enemigo',
// vista previa de combate
prev_bastion:'{n} de daño al bastión',prev_haces:'Hacés {n}',prev_cae:'cae',prev_sinresp:'Sin respuesta',prev_recibis:'Recibís {n}',prev_caes:'caés',
// avisos
t_menu_otra:'Tocá Menú otra vez para abandonar la partida.',t_pronto:'Estamos trabajando en eso. Llega con el juego online.',
t_conf:'Todavía podés jugar algo. Tocá de nuevo para terminar el turno.',t_sinsum:'No te alcanzan los suministros.',t_sinobj:'No hay objetivos válidos.',
t_retllena:'Tu retaguardia está llena ({n} unidades).',t_nollega:'No llega a esa unidad.',t_recien:'Recién llegó: actúa el próximo turno.',t_yaactuo:'Ya actuó este turno.',
t_fs:'Acá no se puede: abrí el juego en su propia pestaña y apretá F11.',t_noserv:'No se pudo conectar con el servidor. Probá recargar.',
// tablero
aria_unidad:'{c}, {a} de ataque, {h} de vida',tt_operacion:'Operación',tt_blindaje:'Blindaje',tt_mazo_enemigo:'Mazo enemigo',tt_tu_mazo:'Tu mazo',
suministros:'Suministros',primera_linea:'Primera línea',tierra_nadie:'Tierra de nadie',btn_cancelar:'Cancelar',btn_fin:'Fin de turno',
parte:'Parte de guerra · Turno {n}',turno:'Turno',fin_batalla:'Fin de la batalla',te_toca:'Te toca',mueve_enemigo:'Mueve el enemigo',
fl_nadie:'Nadie la controla',fl_vos:'La controlás vos',fl_enemigo:'La tiene el enemigo',fl_unidades:'{n} de {m} unidades',fuerza:'Fuerza en el campo',
r_bastion:'Bastión',r_unidades:'Unidades',r_ataque:'Ataque total',r_manomazo:'Mano · Mazo',r_abatidas:'Abatidas',consejo:'Consejo',
tip_orden:'Elegí una unidad resaltada para la orden. <b>Esc</b> cancela.',tip_mover:'Tocá la <b>primera línea</b> para avanzar, o atacá un objetivo en rojo.',
tip_atacar:'Atacá un objetivo marcado en rojo.',tip_letal:'<b>¡Tenés daño letal!</b> Mandá todo contra el bastión.',
tip_fl_enemigo:'El enemigo tiene la primera línea. Limpiala desde tu retaguardia o con <b>artillería</b> antes de avanzar.',
tip_fl_libre:'La primera línea está libre: <b>avanzá</b> para amenazar el bastión enemigo.',
tip_fl_tuya:'Controlás la primera línea: tus unidades ahí pueden pegarle a la <b>retaguardia y al bastión</b>.',
tip_peligro:'Tu bastión está en peligro. Poné unidades con <b>Guardia</b> en tu retaguardia.',tip_gasta:'Gastá todos tus suministros cada turno: lo que no usás, se pierde.',
mull_t:'Mano inicial',mull_d:'Tocá las cartas que querés devolver al mazo. Después robás reemplazos.',mull_b:'A la trinchera',
victoria:'Victoria',derrota:'Derrota',victoria_d:'El bastión enemigo arde. La trinchera es tuya.',derrota_d:'Tu bastión cayó. El barro se queda con todo.',
st_danio:'Daño al bastión',st_abatidas:'Unidades abatidas',st_jugadas:'Cartas jugadas',st_turnos:'Turnos',revancha:'Revancha',
pv_hint:'Pasá el mouse por una carta para verla en grande.',pv_bastion:'Bastión · {f}',pv_bastion_d:'Si llega a 0, perdés. Solo lo protegen las <b>Guardias</b> que tiene pegadas al lado.',
gl_distancia:'<b>Distancia:</b> ataca cualquier línea y no recibe daño de vuelta.',gl_infectada:'<b>Infectada:</b> pierde 1 de vida al inicio de cada turno de su dueño.',
gl_op:'<b>Operación {n}:</b> lo que cuesta mover o atacar con ella.',
// texto de cartas
ct_blindaje:'Blindaje {n}',ct_distancia:'Distancia',ct_llegar:'Al llegar',ct_morir:'Al morir',ct_martir:'Mártir',ct_turno:'Cada turno',ct_healadj:'cura 2 a las de al lado.',
ty_inf:'Infantería',ty_pes:'Pesada',ty_art:'Artillería',ty_ord:'Orden',
kw_guardia_n:'Guardia',kw_guardia_d:'Protege a lo que tiene al lado (unidades o bastión): hay que eliminarla antes de atacarlos.',
kw_asalto_n:'Asalto',kw_asalto_d:'Puede atacar o avanzar el mismo turno en que llega.',kw_sigilo_n:'Sigilo',kw_sigilo_d:'Ignora la Guardia enemiga al atacar.',
kw_rafaga_n:'Ráfaga',kw_rafaga_d:'Puede atacar dos veces por turno.',kw_plaga_n:'Plaga',kw_plaga_d:'La unidad que daña queda infectada: pierde 1 de vida al inicio de cada turno de su dueño.',
ef_buff:'+1/+1 a otro aliado al azar',ef_hq2:'2 de daño al bastión enemigo',ef_rnd2:'2 de daño a una unidad enemiga al azar',ef_heal3:'tu bastión recupera 3',
ef_armAlly:'otro aliado al azar gana Blindaje 1',ef_mAtk:'+1 de ataque a las unidades de al lado',ef_m11:'+1/+1 a las de al lado',ef_mGuard:'las de al lado ganan Guardia',
ef_mFront2:'2 de daño a las enemigas en primera línea',ef_mHq3:'3 de daño al bastión enemigo',ef_mHeal3:'tu bastión recupera 3',ef_spawnPil:'pone un Peregrino descalzo a su lado',
ef_atkAll:'+1 de ataque a tus otras unidades',ef_infRnd:'infecta a una unidad enemiga al azar',ef_draw1:'robás una carta',ef_infF:'infecta a las enemigas en primera línea',
// piezas de efecto (texto generado)
pz_enemigo_azar:'a una unidad enemiga al azar',pz_enemigos_todos:'a todas las unidades enemigas',pz_enemigos_frente:'a las enemigas en primera línea',
pz_aliado_azar:'a otro aliado al azar',pz_aliados_todos:'a tus otras unidades',pz_adyacentes:'a las de al lado',pz_bastion_enemigo:'al bastión enemigo',
pz_bastion_propio:'a tu bastión',pz_elegido_enemigo:'a una unidad enemiga',pz_elegido_aliado:'a una unidad aliada',pz_si_mismo:'a sí misma',
pza_danio:'{n} de daño {o}',pza_curar:'cura {n} {o}',pza_buff:'{a}/{h} {o}',pza_robar1:'robás una carta',pza_robar:'robás {n} cartas',pza_infectar:'infecta {o}',
pza_suministro:'+{n} de suministro este turno',pza_suministro_max:'+{n} de suministro máximo',pza_blindaje:'Blindaje {n} {o}',pza_clave:'{k} {o}',
pza_invocar:'pone {c} a su lado',pza_unidad:'una unidad',pza_sacrificar:'sacrifica {o}',
// dificultad
dif0_n:'Recluta',dif0_d:'La IA se equivoca seguido.',dif1_n:'Veterano',dif1_d:'Una IA que sabe lo que hace.',dif2_n:'Santo de hierro',dif2_d:'La IA arranca con bastión {n} y una carta más.',
// menú
titulo:'Tierra de Nadie',lema:'Ocho siglos de cruzada, atascados en el barro.',jugar:'Jugar',mazos:'Mazos',mazos_d:'Armá tu propio mazo',taller:'Taller',taller_d:'Diseño del juego',
como:'Cómo se juega',como_d:'Reglas en un minuto',ajustes_d:'Sonido, velocidad y efectos',pronto:'Próximamente',editor:'Editor del juego',cerrar:'Cerrar sesión',
invitado:'Invitado',invitado_d:'Jugás contra la IA sin cuenta',entrar_google:'Entrar con Google',campana:'Tu campaña',victorias:'Victorias',derrotas:'Derrotas',efectividad:'Efectividad',
novedades_t:'Novedades del frente',
novedades:'<li><b>Peregrinos de la Trinchera:</b> la quinta facción. Sus mártires fortalecen a los de al lado.</li><li><b>Arrastrá y soltá</b> las cartas donde quieras, con vista previa.</li><li><b>Guardia</b> ahora protege solo lo que tiene al lado.</li><li>Cartas de <b>economía</b> en todas las facciones.</li>',
modo_t:'Elegí cómo jugar',ia_t:'Contra la IA',ia_d:'Elegí facción, rival y dificultad. Ideal para aprender y probar estrategias.',
online:'Online',online_d:'Enfrentate a otros jugadores y subí en el ranking semanal e histórico.',diario:'Desafío diario',diario_d:'Una batalla con reglas especiales, distinta cada día.',
borrador_aviso:'Estás probando el <b>borrador</b> del Taller. Lo que ves todavía no lo tiene nadie más.',tu_faccion:'Tu facción',elegida:'Elegida',rival:'Rival',azar:'Al azar',
dificultad:'Dificultad',a_la_guerra:'A la guerra',
how_1:'Tu <b>bastión</b> es la carta grande de tu retaguardia. Si llega a 0, perdés. Las curas pueden subirlo por encima de {vida}.',
how_2:'Cada turno ganás 1 de <b>suministro</b> máximo, hasta {max}. Las cartas cuestan suministros, y mover o atacar con una unidad cuesta su <b>operación</b> (el círculo dorado).',
how_3:'<b>Arrastrá</b> las cartas al lugar exacto donde las querés (o hacé clic). Las unidades llegan a tu retaguardia (máximo {ret}) y no actúan ese turno, salvo las de <b>Asalto</b>.',
how_4:'Desde la retaguardia, infantería y pesadas solo alcanzan la primera línea. Para atacar la retaguardia o el bastión enemigo, primero tenés que <b>avanzar</b>: seleccioná la unidad y tocá la primera línea.',
how_5:'La primera línea la controla un solo bando. Si la tiene el enemigo, tenés que vaciarla antes de entrar.',
how_6:'La <b>artillería</b> ataca cualquier línea y no recibe daño de vuelta. <b>Guardia</b> protege solo a lo que tiene <b>al lado</b>, incluido el bastión: la posición importa. <b>Sigilo</b> la ignora.',
how_7:'<b>Plaga:</b> la unidad dañada queda infectada y pierde 1 de vida al empezar cada turno de su dueño.',
how_8:'Atajos: <b>Espacio</b> termina el turno, <b>Esc</b> cancela.',entendido:'Entendido',
fan:'Juego fan sin fines comerciales, inspirado en el universo de Trench Crusade. Arte generado con Gemini. Música y sonido generados en vivo.',
// ajustes
set_sonido:'Sonido',set_musica_d:'Canto llano y tambores',set_mv:'Volumen de música',set_sfx:'Efectos de sonido',set_sfx_d:'Disparos, explosiones, cartas',set_sv:'Volumen de efectos',
set_juego:'Juego',set_vel:'Velocidad de animaciones',set_fx:'Partículas',set_fx_d:'Chispas, humo y explosiones',set_shake:'Temblor de pantalla',set_shake_d:'Cuando cae un golpe fuerte',
set_conf:'Confirmar fin de turno',set_conf_d:'Si todavía podés jugar algo',set_tips:'Consejos',set_tips_d:'El panel de consejos de la izquierda',
set_idioma:'Idioma',set_idioma_d:'Textos del juego',restablecer:'Restablecer',listo:'Listo'
},
es:{
vos:'Tú',
log_despliega_0:'Despliegas {c}.',log_juega_0:'Juegas {c}.',
prev_haces:'Haces {n}',prev_recibis:'Recibes {n}',prev_caes:'caes',
t_menu_otra:'Toca Menú otra vez para abandonar la partida.',t_conf:'Todavía puedes jugar algo. Toca de nuevo para terminar el turno.',
t_recien:'Acaba de llegar: actúa el próximo turno.',t_fs:'Aquí no se puede: abre el juego en su propia pestaña y presiona F11.',t_noserv:'No se pudo conectar con el servidor. Intenta recargar.',
fl_vos:'La controlas tú',
tip_orden:'Elige una unidad resaltada para la orden. <b>Esc</b> cancela.',tip_mover:'Toca la <b>primera línea</b> para avanzar, o ataca un objetivo en rojo.',
tip_atacar:'Ataca un objetivo marcado en rojo.',tip_letal:'<b>¡Tienes daño letal!</b> Manda todo contra el bastión.',
tip_fl_enemigo:'El enemigo tiene la primera línea. Límpiala desde tu retaguardia o con <b>artillería</b> antes de avanzar.',
tip_fl_libre:'La primera línea está libre: <b>avanza</b> para amenazar el bastión enemigo.',
tip_fl_tuya:'Controlas la primera línea: tus unidades ahí pueden golpear la <b>retaguardia y el bastión</b>.',
tip_peligro:'Tu bastión está en peligro. Pon unidades con <b>Guardia</b> en tu retaguardia.',tip_gasta:'Gasta todos tus suministros cada turno: lo que no usas, se pierde.',
mull_d:'Toca las cartas que quieres devolver al mazo. Después robas reemplazos.',
pv_hint:'Pasa el ratón por una carta para verla en grande.',pv_bastion_d:'Si llega a 0, pierdes. Solo lo protegen las <b>Guardias</b> que tiene justo al lado.',
ef_draw1:'robas una carta',pza_robar1:'robas una carta',pza_robar:'robas {n} cartas',
mazos_d:'Arma tu propio mazo',invitado_d:'Juegas contra la IA sin cuenta',
novedades:'<li><b>Peregrinos de la Trinchera:</b> la quinta facción. Sus mártires fortalecen a los de al lado.</li><li><b>Arrastra y suelta</b> las cartas donde quieras, con vista previa.</li><li><b>Guardia</b> ahora protege solo lo que tiene al lado.</li><li>Cartas de <b>economía</b> en todas las facciones.</li><li>El juego ahora está en <b>varios idiomas</b>.</li>',
modo_t:'Elige cómo jugar',ia_d:'Elige facción, rival y dificultad. Ideal para aprender y probar estrategias.',
online_d:'Enfréntate a otros jugadores y sube en el ranking semanal e histórico.',
how_1:'Tu <b>bastión</b> es la carta grande de tu retaguardia. Si llega a 0, pierdes. Las curas pueden subirlo por encima de {vida}.',
how_2:'Cada turno ganas 1 de <b>suministro</b> máximo, hasta {max}. Las cartas cuestan suministros, y mover o atacar con una unidad cuesta su <b>operación</b> (el círculo dorado).',
how_3:'<b>Arrastra</b> las cartas al lugar exacto donde las quieres (o haz clic). Las unidades llegan a tu retaguardia (máximo {ret}) y no actúan ese turno, salvo las de <b>Asalto</b>.',
how_4:'Desde la retaguardia, infantería y pesadas solo alcanzan la primera línea. Para atacar la retaguardia o el bastión enemigo, primero tienes que <b>avanzar</b>: selecciona la unidad y toca la primera línea.',
how_5:'La primera línea la controla un solo bando. Si la tiene el enemigo, tienes que vaciarla antes de entrar.',
set_conf_d:'Si todavía puedes jugar algo'
},
en:{
lang_es:'Español',lang_es_rio:'Español rioplatense',lang_en:'English',
vos:'You',enemigo:'Enemy',nadie:'No one',musica:'Music',efectos:'Effects',ajustes:'Settings',pantalla:'Fullscreen',menu:'Menu',volver:'Back',
cargando:'Loading the front…',
log_enfrentan:'{a} faces {b}.',log_sinmazo_0:'Your deck is empty: your bastion takes {n}.',log_sinmazo_1:'The enemy deck is empty: their bastion takes {n}.',
log_quema:'Hand full: {c} is burned.',log_golpea:'{c} hits the bastion: {n}.',log_ataca:'{c} attacks {v} ({n})',log_recibe:' and takes {n}',
log_avanza:'{c} advances to the front line.',log_despliega_0:'You deploy {c}.',log_despliega_1:'The enemy deploys {c}.',log_juega_0:'You play {c}.',log_juega_1:'The enemy plays {c}.',
log_sacrifica:'{c} is sacrificed.',log_cae:'{c} falls.',
fx_plaga:'Plague',fx_blindaje:'+Armor',fx_max:'max',
turno_propio:'Your turn',turno_enemigo:'Enemy turn',
prev_bastion:'{n} damage to the bastion',prev_haces:'You deal {n}',prev_cae:'it dies',prev_sinresp:'No return fire',prev_recibis:'You take {n}',prev_caes:'yours dies',
t_menu_otra:'Press Menu again to leave the match.',t_pronto:"We're working on it. It arrives with online play.",
t_conf:'You can still play something. Press again to end your turn.',t_sinsum:'Not enough supplies.',t_sinobj:'No valid targets.',
t_retllena:'Your rear line is full ({n} units).',t_nollega:"It can't reach that unit.",t_recien:'Just arrived: it acts next turn.',t_yaactuo:'Already acted this turn.',
t_fs:'Not possible here: open the game in its own tab and press F11.',t_noserv:"Couldn't reach the server. Try reloading.",
aria_unidad:'{c}, {a} attack, {h} health',tt_operacion:'Operation',tt_blindaje:'Armor',tt_mazo_enemigo:'Enemy deck',tt_tu_mazo:'Your deck',
suministros:'Supplies',primera_linea:'Front line',tierra_nadie:"No man's land",btn_cancelar:'Cancel',btn_fin:'End turn',
parte:'War report · Turn {n}',turno:'Turn',fin_batalla:'Battle over',te_toca:'Your move',mueve_enemigo:'Enemy moving',
fl_nadie:'No one holds it',fl_vos:'You hold it',fl_enemigo:'The enemy holds it',fl_unidades:'{n} of {m} units',fuerza:'Field strength',
r_bastion:'Bastion',r_unidades:'Units',r_ataque:'Total attack',r_manomazo:'Hand · Deck',r_abatidas:'Kills',consejo:'Tip',
tip_orden:'Choose a highlighted unit for the order. <b>Esc</b> cancels.',tip_mover:'Click the <b>front line</b> to advance, or attack a target in red.',
tip_atacar:'Attack a target marked in red.',tip_letal:'<b>You have lethal!</b> Send everything at the bastion.',
tip_fl_enemigo:'The enemy holds the front line. Clear it from your rear line or with <b>artillery</b> before advancing.',
tip_fl_libre:'The front line is open: <b>advance</b> to threaten the enemy bastion.',
tip_fl_tuya:'You hold the front line: your units there can hit the <b>rear line and the bastion</b>.',
tip_peligro:'Your bastion is in danger. Put units with <b>Guard</b> in your rear line.',tip_gasta:'Spend all your supplies every turn: whatever you leave unused is lost.',
mull_t:'Opening hand',mull_d:'Click the cards you want to send back to the deck. Then you draw replacements.',mull_b:'To the trench',
victoria:'Victory',derrota:'Defeat',victoria_d:'The enemy bastion burns. The trench is yours.',derrota_d:'Your bastion fell. The mud takes everything.',
st_danio:'Bastion damage',st_abatidas:'Units killed',st_jugadas:'Cards played',st_turnos:'Turns',revancha:'Rematch',
pv_hint:'Hover over a card to see it up close.',pv_bastion:'Bastion · {f}',pv_bastion_d:'If it reaches 0, you lose. Only <b>Guards</b> right next to it protect it.',
gl_distancia:'<b>Ranged:</b> attacks any line and takes no return damage.',gl_infectada:"<b>Infected:</b> loses 1 health at the start of each of its owner's turns.",
gl_op:'<b>Operation {n}:</b> what it costs to move or attack with it.',
ct_blindaje:'Armor {n}',ct_distancia:'Ranged',ct_llegar:'On arrival',ct_morir:'On death',ct_martir:'Martyr',ct_turno:'Each turn',ct_healadj:'heals 2 to adjacent units.',
ty_inf:'Infantry',ty_pes:'Heavy',ty_art:'Artillery',ty_ord:'Order',
kw_guardia_n:'Guard',kw_guardia_d:'Protects whatever is right next to it (units or bastion): it must be destroyed before they can be attacked.',
kw_asalto_n:'Assault',kw_asalto_d:'Can attack or advance the same turn it arrives.',kw_sigilo_n:'Stealth',kw_sigilo_d:'Ignores enemy Guard when attacking.',
kw_rafaga_n:'Volley',kw_rafaga_d:'Can attack twice per turn.',kw_plaga_n:'Plague',kw_plaga_d:"The unit it damages becomes infected: it loses 1 health at the start of each of its owner's turns.",
ef_buff:'+1/+1 to another random ally',ef_hq2:'2 damage to the enemy bastion',ef_rnd2:'2 damage to a random enemy unit',ef_heal3:'your bastion recovers 3',
ef_armAlly:'another random ally gains Armor 1',ef_mAtk:'+1 attack to adjacent units',ef_m11:'+1/+1 to adjacent units',ef_mGuard:'adjacent units gain Guard',
ef_mFront2:'2 damage to enemies on the front line',ef_mHq3:'3 damage to the enemy bastion',ef_mHeal3:'your bastion recovers 3',ef_spawnPil:'puts a Barefoot Pilgrim next to it',
ef_atkAll:'+1 attack to your other units',ef_infRnd:'infects a random enemy unit',ef_draw1:'draw a card',ef_infF:'infects enemies on the front line',
pz_enemigo_azar:'to a random enemy unit',pz_enemigos_todos:'to all enemy units',pz_enemigos_frente:'to enemies on the front line',
pz_aliado_azar:'to another random ally',pz_aliados_todos:'to your other units',pz_adyacentes:'to adjacent units',pz_bastion_enemigo:'to the enemy bastion',
pz_bastion_propio:'to your bastion',pz_elegido_enemigo:'to an enemy unit',pz_elegido_aliado:'to an allied unit',pz_si_mismo:'to itself',
pza_danio:'{n} damage {o}',pza_curar:'heals {n} {o}',pza_buff:'{a}/{h} {o}',pza_robar1:'draw a card',pza_robar:'draw {n} cards',pza_infectar:'infects {o}',
pza_suministro:'+{n} supply this turn',pza_suministro_max:'+{n} max supply',pza_blindaje:'Armor {n} {o}',pza_clave:'{k} {o}',
pza_invocar:'puts {c} next to it',pza_unidad:'a unit',pza_sacrificar:'sacrifices {o}',
dif0_n:'Recruit',dif0_d:'The AI makes frequent mistakes.',dif1_n:'Veteran',dif1_d:'An AI that knows what it is doing.',dif2_n:'Iron Saint',dif2_d:'The AI starts with a {n} bastion and one extra card.',
titulo:'Tierra de Nadie',lema:'Eight centuries of crusade, stuck in the mud.',jugar:'Play',mazos:'Decks',mazos_d:'Build your own deck',taller:'Workshop',taller_d:'Game design',wiki:'Wiki',wiki_d:'Lore, rules and every card',
como:'How to play',como_d:'Rules in a minute',ajustes_d:'Sound, speed and effects',pronto:'Coming soon',editor:'Game editor',cerrar:'Sign out',
invitado:'Guest',invitado_d:'You play against the AI without an account',entrar_google:'Sign in with Google',campana:'Your campaign',victorias:'Wins',derrotas:'Losses',efectividad:'Win rate',
novedades_t:'News from the front',
novedades:'<li><b>Pilgrims of the Trench:</b> the fifth faction. Their martyrs empower the units beside them.</li><li><b>Drag and drop</b> cards wherever you want, with a preview.</li><li><b>Guard</b> now only protects what is right next to it.</li><li><b>Economy</b> cards in every faction.</li><li>The game now comes in <b>several languages</b>.</li>',
modo_t:'Choose how to play',ia_t:'Against the AI',ia_d:'Choose faction, opponent and difficulty. Great for learning and testing strategies.',
online:'Online',online_d:'Face other players and climb the weekly and all-time rankings.',diario:'Daily challenge',diario_d:'A battle with special rules, different every day.',
borrador_aviso:"You're testing the Workshop <b>draft</b>. Nobody else has what you see yet.",tu_faccion:'Your faction',elegida:'Selected',rival:'Opponent',azar:'Random',
dificultad:'Difficulty',a_la_guerra:'To war',
how_1:'Your <b>bastion</b> is the big card in your rear line. If it reaches 0, you lose. Healing can raise it above {vida}.',
how_2:'Each turn you gain 1 max <b>supply</b>, up to {max}. Cards cost supplies, and moving or attacking with a unit costs its <b>operation</b> (the gold circle).',
how_3:'<b>Drag</b> cards to the exact spot you want them (or click). Units arrive in your rear line (max {ret}) and cannot act that turn, except those with <b>Assault</b>.',
how_4:'From the rear line, infantry and heavies can only reach the front line. To attack the enemy rear line or bastion, you first have to <b>advance</b>: select the unit and click the front line.',
how_5:'Only one side controls the front line. If the enemy holds it, you have to clear it before moving in.',
how_6:'<b>Artillery</b> attacks any line and takes no return damage. <b>Guard</b> only protects what is <b>right next to it</b>, the bastion included: position matters. <b>Stealth</b> ignores it.',
how_7:"<b>Plague:</b> a damaged unit becomes infected and loses 1 health at the start of each of its owner's turns.",
how_8:'Shortcuts: <b>Space</b> ends the turn, <b>Esc</b> cancels.',entendido:'Got it',
fan:'Non-commercial fan game, inspired by the Trench Crusade universe. Art generated with Gemini. Music and sound generated live.',
set_sonido:'Sound',set_musica_d:'Plainchant and drums',set_mv:'Music volume',set_sfx:'Sound effects',set_sfx_d:'Gunfire, explosions, cards',set_sv:'Effects volume',
set_juego:'Game',set_vel:'Animation speed',set_fx:'Particles',set_fx_d:'Sparks, smoke and explosions',set_shake:'Screen shake',set_shake_d:'When a heavy hit lands',
set_conf:'Confirm end of turn',set_conf_d:'If you can still play something',set_tips:'Tips',set_tips_d:'The tips panel on the left',
set_idioma:'Language',set_idioma_d:'Game text',restablecer:'Reset',listo:'Done'
}};

/* Cartas y facciones: traducciones de fábrica. Las del diseño (i18n en cada carta/facción) tienen prioridad. */
const CARTAS_I18N={
es:{
f1:{tx:'Sacrifica una unidad aliada. Robas una carta.'},o2:{tx:'Tu bastión recupera 3. Robas una carta.'},
p1:{fl:'Firma aquí. Y aquí. Y aquí también.',tx:'Tu bastión pierde 2. Robas dos cartas.'},q3:{tx:'Robas dos cartas.'},
r1:{fl:'Respira hondo.'},r3:{fl:'Un sorbo y nunca más tienes sed.'},e5:{tx:'+1 suministro máximo, para siempre. Robas una carta.'},
g3:{fl:'Un zumbido que se te mete entre los dientes.'}
},
en:{
a1:{n:'Trench Recruit',fl:'Yesterday he harvested wheat. Today he digs his own grave, just in case.'},
a2:{n:'Antioch Rifleman',fl:'Every bullet bears an engraved verse.'},
a4:{n:'Standard Bearer',fl:'While the banner stands, no one falls back.'},
a5:{n:'Trench Cleric',fl:'He blesses rifles with the same voice he uses for last rites.'},
a6:{n:'Shock Trooper',fl:'Steel plates, a gas mask and not a single doubt.'},
a7:{n:'Sniper Priest',fl:'He prays once for every shot. He never prays twice.'},
a8:{n:'Field Mortar',fl:'Artillery is the prayer that always gets an answer.'},
a9:{n:'Siege Armour',fl:'A cathedral that walks.'},
a10:{n:'Sister of Mercy',fl:'She bandages wounds that cannot be mended, and smiles anyway.'},
a11:{n:'Stygian Knight',fl:'He swore not to return until he saw the gates of hell shut.'},
a12:{n:'Blessed Cannon',fl:'Three chaplains bless it before every shot. The fourth covers his ears.'},
pe1:{n:'Barefoot Pilgrim',fl:'He left his boots at home. He has no plans to go back for them.'},
pe2:{n:'Flagellant',fl:'Pain is his armour. It is not enough.'},
pe3:{n:'Anchorite',fl:'Twenty years in a hole. He came out hungry.'},
pe4:{n:'Fanatic Mob',fl:'Nobody called them. They came anyway, and brought friends.'},
pe5:{n:'Relic Bearer',fl:"He carries a saint's bones. Soon they will carry his."},
pe6:{n:'Fanatic Preacher',fl:'He shouts so loud the bullets hesitate.'},
pe7:{n:'Slings of Faith',fl:'David had one. They have forty.'},
pe8:{n:'Burning Saint',fl:'She has been burning for days. She says it does not hurt.'},
pe9:{n:'Chained Penitent',fl:'Each link is a sin. He drags a ton of them.'},
pe10:{n:'Processional War Altar',fl:'Forty shoulders carry it. None of them complain.'},
pe11:{n:'Sister of the Flail',fl:'She prays with her hands. Her hands hold a flail.'},
pe12:{n:'Bell Ringer',fl:'Wherever his bell rings, more arrive.'},
f1:{n:'Willing Martyrdom',fl:'No one asked. That is why it counts.',tx:'Sacrifice an allied unit. Draw a card.'},
f2:{n:'Fasting',fl:'Hunger sharpens the soul.',tx:'+0/+2 to all your units.'},
f3:{n:'Procession',fl:'They walk toward the machine guns, singing.',tx:'+1 attack to all your units.'},
f4:{n:'Alms',fl:'One coin per soul. There are souls to spare.',tx:'+1 max supply, permanently.'},
f5:{n:'Offering of the Faithful',fl:'They gave the little they had. It was plenty.',tx:'+2 supplies this turn.'},
o1:{n:'Holy Bombardment',fl:'Holy water in the howitzer.',tx:'3 damage to an enemy unit.'},
o2:{n:'Field Prayer',fl:'Between one barrage and the next, an Our Father.',tx:'Your bastion recovers 3. Draw a card.'},
o3:{n:'Blessed Relic',fl:"A saint's finger, in a brass reliquary.",tx:'+2/+2 to an allied unit.'},
o4:{n:'Gas Barrage',fl:'Even the devil needs to breathe.',tx:'2 damage to all enemy units.'},
h1:{n:'Heretic Soldier',fl:'He sold his soul cheap. He fights like he is still owed change.'},
h2:{n:'Heretic Troop',fl:'They pray backwards and shoot straight.'},
h3:{n:'Death Commando',fl:'He steps out of the smoke with his face painted like a skull.'},
h4:{n:'Heretic Priest',fl:'His sermon scorches the stones of the walls.'},
h5:{n:'Anointed Infantry',fl:'Smeared in infernal tallow. Bullets slide off.'},
h6:{n:'War Wolf',fl:'They sewed a man inside it. Neither of them is happy.'},
h7:{n:'Heretic Machine Gun',fl:'An ammo belt braided with human hair.'},
h8:{n:'Artillery Witch',fl:'She sings the coordinates and the sky obeys.'},
h9:{n:'Chained Demon',fl:'The chains are not there to hold it back. They are there to aim it.'},
h10:{n:'Condemned',fl:'His last breath is a curse with an address.'},
p1:{n:'Blood Pact',fl:'Sign here. And here. And here too.',tx:'Your bastion loses 2. Draw two cards.'},
p2:{n:'Hellfire',fl:'Water will not put it out. Not even holy water.',tx:'3 damage to an enemy unit.'},
p3:{n:'Profane Unction',fl:'An oil that does not anoint: it awakens.',tx:'+3/+1 to an allied unit.'},
p4:{n:'Sulphur Cloud',fl:'It smells of rotten eggs and endings.',tx:'2 damage to all enemy units.'},
s1:{n:'Levy Azab',fl:'Minimal pay, certain death, paradise guaranteed.'},
s2:{n:'Janissary',fl:'Iron discipline, bronze musket.'},
s3:{n:"Sultan's Assassin",fl:'No one saw him come in. Everyone saw him leave.'},
s4:{n:'Jabirean Alchemist',fl:'He transmutes fear into brass.'},
s5:{n:'Armoured Mamluk',fl:'He charges as if horses still existed.'},
s6:{n:'Brazen Bull',fl:'Inside burns a fire that never goes out.'},
s7:{n:'Great Bombard',fl:"Cast to bring down a city's walls. Today, a man's."},
s8:{n:'Elite Arquebusier',fl:'Load, fire, load, fire. No praying in between.'},
s9:{n:'Brass Homunculus',fl:'When it breaks, it leaves a message inside.'},
s10:{n:'Warrior Dervish',fl:'He spins and spins until the world spins too.'},
q1:{n:'Bronze Elixir',fl:'Bitter, metallic, unbreakable.',tx:'+0/+2 and Armor 1 to an allied unit.'},
q2:{n:'Greek Fire',fl:'A recipe a thousand sultans swore to forget.',tx:'2 damage to all enemies on the front line.'},
q3:{n:"Sultan's Oath",fl:'A broken oath is paid with a head.',tx:'Draw two cards.'},
q4:{n:'Execution',fl:'Quick. Clean. Public.',tx:'5 damage to an enemy unit.'},
g1:{n:'Grail Thrall',fl:'He drank from the chalice. Now he is the chalice.'},
g2:{n:'Infected Pilgrim',fl:'He bursts like ripe fruit. He smells worse.'},
g3:{n:'Fly Swarm',fl:'A buzzing that gets between your teeth.'},
g4:{n:'Plague Knight',fl:'His armour is rusted from the inside.'},
g5:{n:'Bloated Beast',fl:'No one knows what is inside it. No one wants to know.'},
g6:{n:'Bile Mortar',fl:'It fires what no one dares to name.'},
g7:{n:'Herald of the Lord of Flies',fl:'When it arrives, the sky darkens with wings.'},
g8:{n:'Chalice Bearer',fl:'He shields the grail with his body, or what is left of it.'},
g9:{n:'Grail Preacher',fl:'His sermon is contagious.'},
g10:{n:'Cleric of Rot',fl:'He heals wounds by covering them with something worse.'},
r1:{n:'Miasma',fl:'Take a deep breath.',tx:'Infects all enemy units.'},
r2:{n:'Feast of Flies',fl:'They eat the eyes first.',tx:'3 damage to an enemy unit.'},
r3:{n:'Blessing of the Grail',fl:'One sip and you will never thirst again.',tx:'+2/+2 and Plague to an allied unit.'},
r4:{n:'Pestilence',fl:"It does not discriminate. The only fair thing about the Grail.",tx:'2 damage to all enemy units.'},
e1:{n:'War Tithe',fl:'God provides. So does the parish.',tx:'+1 max supply, permanently.'},
e2:{n:'Supply Convoy',fl:'Ammunition, bread and bandages. In that order.',tx:'+2 supplies this turn.'},
e3:{n:'Tribute of Souls',fl:'The furnace cannot tell steel from soul.',tx:'+1 max supply, permanently.'},
e4:{n:'Blood Sacrifice',fl:'Everything has a price. Down below, more so.',tx:'+3 supplies this turn. Your bastion loses 2.'},
e5:{n:"Sultan's Treasure",fl:'Gold buys cannons. Cannons buy more gold.',tx:'+1 max supply, permanently. Draw a card.'},
e6:{n:'Contraband',fl:'What is missing from the ledgers shows up at the front.',tx:'+2 supplies this turn.'},
e7:{n:'Offering to the Chalice',fl:'The chalice is never full. That is why it always gives.',tx:'+1 max supply, permanently.'},
e8:{n:'Ferment',fl:'It smells of death. It tastes of victory.',tx:'+3 supplies this turn.'}
}};
const FACC_I18N={
es:{G:{descripcion:'Plaga y moscas. Infecta al enemigo y deja que se pudra solo.'}},
en:{
A:{nombre:'New Antioch',descripcion:'Faith, steel and artillery. Armour, healing and a line that never breaks.',bastion:'Bastion Cathedral'},
H:{nombre:'Heretic Legion',descripcion:'Brutal assaults, direct damage to the bastion and blood pacts.',bastion:'Bone Citadel'},
S:{nombre:'Iron Sultanate',descripcion:'Assassins who ignore Guard, alchemy and impenetrable bronze.',bastion:'Bronze Fortress'},
G:{nombre:'Cult of the Black Grail',descripcion:'Plague and flies. Infect the enemy and let them rot on their own.',bastion:'Rotten Cathedral'},
P:{nombre:'Pilgrims of the Trench',descripcion:'Barefoot fanatics. They die easily, and every martyr makes the ones beside it stronger.',bastion:'Wandering Sanctuary'}
}};

/* ---------- búsqueda ---------- */
const lang=()=>{const L=(typeof SET!=='undefined'&&SET.lang)||'es';return IDIOMAS.includes(L)||I18N[L]?L:'es'};
const cadena=L=>L==='es_rio'?['es_rio']:L==='es'?['es','es_rio']:[L,'es','es_rio'];
const fmtTx=(s,v)=>v?String(s).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):s;
/* TX(clave, [texto por defecto], [variables]) — también acepta TX(clave, variables) */
function TX(k,def,vars){
  if(def&&typeof def==='object'){vars=def;def=undefined}
  for(const L of cadena(lang())){
    const o=TEXTOS[L];if(o&&o[k]!=null&&o[k]!=='')return fmtTx(o[k],vars);
    const b=I18N[L];if(b&&b[k]!=null)return fmtTx(b[k],vars);
  }
  return fmtTx(def!=null?def:k,vars);
}
// Copia de los textos de fábrica: si el diseñador cambió el campo base, su texto gana en español.
const DEF0=JSON.parse(JSON.stringify(DEF)),F0=JSON.parse(JSON.stringify(F));
const baseCarta=(d,campo)=>campo==='tx'?(d.tx||d.txt||''):(d[campo]||'');
const baseFac=(x,f,campo,hq=HQN)=>campo==='nombre'?x.n:campo==='descripcion'?x.d:(hq[f]||'');
function trCarta(id,campo){
  const d=DEF[id];if(!d)return'';
  for(const L of cadena(lang())){
    if(L==='es_rio')break;
    const fab=L!=='es'||!DEF0[id]||baseCarta(d,campo)===baseCarta(DEF0[id],campo);
    const v=d.i18n?.[L]?.[campo]??(fab?CARTAS_I18N[L]?.[id]?.[campo]:undefined);if(v)return v;
  }
  return campo==='tx'?(d.tx||d.txt||''):(d[campo]||'');
}
const nC=id=>trCarta(id,'n'),flC=id=>trCarta(id,'fl'),txC=id=>trCarta(id,'tx');
function trFac(f,campo){
  const x=F[f];if(!x)return'';
  for(const L of cadena(lang())){
    if(L==='es_rio')break;
    const fab=L!=='es'||!F0[f]||baseFac(x,f,campo)===baseFac(F0[f],f,campo,HQN0);
    const v=x.i18n?.[L]?.[campo]??(fab?FACC_I18N[L]?.[f]?.[campo]:undefined);if(v)return v;
  }
  return campo==='nombre'?x.n:campo==='descripcion'?x.d:(HQN[f]||'');
}
const fN=f=>trFac(f,'nombre'),fD=f=>trFac(f,'descripcion'),hqN=f=>trFac(f,'bastion');
const kwN=k=>TX('kw_'+k+'_n',KW[k]?KW[k][0]:k),kwD=k=>TX('kw_'+k+'_d',KW[k]?KW[k][1]:'');
const tyN=t=>TX('ty_'+t,TY[t]);
