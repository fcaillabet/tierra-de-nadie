/* ================= DATOS ================= */
const SIG={
A:'<path d="M17 2h6v11h11v6H23v19h-6V19H6v-6h11z"/>',
H:'<path d="M3 4c4 9 9 12 17 12S33 13 37 4l-4 13-13 21L7 17z"/>',
S:'<path d="M17 5a15 15 0 1 0 0 30a17 17 0 0 1 0-30z"/><path d="M29 13l1.8 4.6 4.9.3-3.8 3.1 1.3 4.8-4.2-2.7-4.2 2.7 1.3-4.8-3.8-3.1 4.9-.3z"/>',
G:'<path d="M9 5h22l-3.5 12a7.5 7.5 0 0 1-15 0z"/><path d="M18 25h4v7h6v3H12v-3h6z"/><circle cx="25" cy="21" r="1.6"/>'};
SIG.P='<path d="M17 2h6v8h8v6h-8v6c5 2 8 6 8 10a11 6 0 0 1-22 0c0-4 3-8 8-10v-6H9v-6h8z"/>';
const sig=f=>`<svg viewBox="0 0 40 40" aria-hidden="true">${SIG[f]}</svg>`;
const F={
A:{n:'Nueva Antioquía',d:'Fe, acero y artillería. Blindaje, curas y una línea que no se rompe.',c:'#dcb050'},
H:{n:'Legión Herética',d:'Asaltos brutales, daño directo al bastión y pactos de sangre.',c:'#e0262b'},
S:{n:'Sultanato de Hierro',d:'Asesinos que ignoran la Guardia, alquimia y bronce impenetrable.',c:'#4a9ac0'},
G:{n:'Culto del Grial Negro',d:'Plaga y moscas. Infectá al enemigo y dejá que se pudra solo.',c:'#a6c23a'},
P:{n:'Peregrinos de la Trinchera',d:'Fanáticos descalzos. Mueren fácil, y cada mártir vuelve más fuertes a los de al lado.',c:'#e6dcc2'}};
const TY={inf:'Infantería',pes:'Pesada',art:'Artillería',ord:'Orden'};
const KW={guardia:['Guardia','Protege a lo que tiene al lado (unidades o bastión): hay que eliminarla antes de atacarlos.'],
asalto:['Asalto','Puede atacar o avanzar el mismo turno en que llega.'],
sigilo:['Sigilo','Ignora la Guardia enemiga al atacar.'],
rafaga:['Ráfaga','Puede atacar dos veces por turno.'],
plaga:['Plaga','La unidad que daña queda infectada: pierde 1 de vida al inicio de cada turno de su dueño.']};
const EF={buff:'+1/+1 a otro aliado al azar',hq2:'2 de daño al bastión enemigo',rnd2:'2 de daño a una unidad enemiga al azar',heal3:'tu bastión recupera 3',
armAlly:'otro aliado al azar gana Blindaje 1',mAtk:'+1 de ataque a las unidades de al lado',m11:'+1/+1 a las de al lado',mGuard:'las de al lado ganan Guardia',mFront2:'2 de daño a las enemigas en primera línea',mHq3:'3 de daño al bastión enemigo',mHeal3:'tu bastión recupera 3',spawnPil:'pone un Peregrino descalzo a su lado',atkAll:'+1 de ataque a tus otras unidades',infRnd:'infecta a una unidad enemiga al azar',draw1:'robás una carta',infF:'infecta a las enemigas en primera línea'};
const DEF={
a1:{f:'A',n:'Recluta de trinchera',t:'inf',c:1,a:1,h:2,op:1,fl:'Ayer cosechaba trigo. Hoy cava su propia tumba, por si acaso.'},
a2:{f:'A',n:'Fusilero de Antioquía',t:'inf',c:2,a:2,h:3,op:1,fl:'Cada bala lleva un versículo grabado.'},
a4:{f:'A',n:'Portaestandarte',t:'inf',c:3,a:1,h:5,op:1,kw:['guardia'],fl:'Mientras la bandera siga en pie, nadie retrocede.'},
a5:{f:'A',n:'Clérigo de trinchera',t:'inf',c:3,a:2,h:3,op:1,on:'buff',fl:'Bendice rifles con la misma voz con que da la extremaunción.'},
a6:{f:'A',n:'Tropa de choque',t:'pes',c:4,a:3,h:5,op:2,arm:1,fl:'Placas de acero, máscara de gas y ni una duda.'},
a7:{f:'A',n:'Sacerdote francotirador',t:'art',c:3,a:2,h:2,op:1,fl:'Reza una vez por cada disparo. Nunca reza dos.'},
a8:{f:'A',n:'Mortero de campaña',t:'art',c:5,a:3,h:3,op:2,fl:'La artillería es la oración que siempre recibe respuesta.'},
a9:{f:'A',n:'Armadura de asedio',t:'pes',c:7,a:5,h:7,op:2,arm:2,fl:'Una catedral que camina.'},
a10:{f:'A',n:'Hermana de misericordia',t:'inf',c:2,a:1,h:3,op:1,on:'heal3',fl:'Venda heridas que no tienen arreglo, y sonríe igual.'},
a11:{f:'A',n:'Caballero estigio',t:'pes',c:6,a:4,h:5,op:2,arm:1,kw:['asalto'],fl:'Juró no volver hasta ver las puertas del infierno cerradas.'},
a12:{f:'A',n:'Cañón bendito',t:'art',c:4,a:3,h:3,op:2,fl:'Tres capellanes lo bendicen antes de cada disparo. El cuarto tapa los oídos.'},
pe1:{f:'P',n:'Peregrino descalzo',t:'inf',c:1,a:1,h:3,op:1,die:'mAtk',fl:'Dejó las botas en casa. No piensa volver a buscarlas.'},
pe2:{f:'P',n:'Flagelante',t:'inf',c:2,a:3,h:1,op:1,kw:['asalto'],die:'m11',fl:'El dolor es su armadura. No alcanza.'},
pe3:{f:'P',n:'Anacoreta',t:'inf',c:2,a:3,h:3,op:1,kw:['sigilo'],fl:'Veinte años en un agujero. Salió con hambre.'},
pe4:{f:'P',n:'Turba de fanáticos',t:'inf',c:3,a:3,h:2,op:1,kw:['asalto'],on:'spawnPil',fl:'Nadie los llamó. Vinieron igual, y trajeron amigos.'},
pe5:{f:'P',n:'Portador de reliquia',t:'inf',c:3,a:2,h:5,op:1,kw:['guardia'],die:'mGuard',fl:'Carga los huesos de un santo. Pronto cargarán los suyos.'},
pe6:{f:'P',n:'Predicador fanático',t:'inf',c:3,a:2,h:4,op:1,on:'atkAll',fl:'Grita tan fuerte que las balas dudan.'},
pe7:{f:'P',n:'Hondas de la fe',t:'art',c:2,a:2,h:2,op:1,fl:'David tenía una. Ellos tienen cuarenta.'},
pe8:{f:'P',n:'Santa en llamas',t:'inf',c:4,a:4,h:4,op:1,die:'mFront2',fl:'Arde desde hace días. Dice que no le duele.'},
pe9:{f:'P',n:'Penitente encadenado',t:'pes',c:5,a:6,h:6,op:2,die:'mHq3',fl:'Cada eslabón es un pecado. Arrastra una tonelada.'},
pe10:{f:'P',n:'Altar de guerra procesional',t:'pes',c:5,a:4,h:8,op:2,kw:['guardia'],turn:'healAdj',fl:'Cuarenta hombros lo cargan. Ninguno se queja.'},
pe11:{f:'P',n:'Hermana del mayal',t:'inf',c:3,a:3,h:4,op:1,die:'mHeal3',fl:'Reza con las manos. Las manos tienen un mayal.'},
pe12:{f:'P',n:'Campanero',t:'inf',c:2,a:2,h:3,op:1,on:'draw1',fl:'Donde suena su campana, llegan más.'},
f1:{f:'P',n:'Martirio voluntario',t:'ord',c:0,e:'sac',tg:'ally',txt:'Sacrificá una unidad aliada. Robás una carta.',fl:'Nadie se lo pidió. Por eso cuenta.'},
f2:{f:'P',n:'Ayuno',t:'ord',c:1,e:'fastAll',txt:'+0/+2 a todas tus unidades.',fl:'El hambre afila el alma.'},
f3:{f:'P',n:'Procesión',t:'ord',c:2,e:'procAll',txt:'+1 de ataque a todas tus unidades.',fl:'Caminan cantando hacia las ametralladoras.'},
f4:{f:'P',n:'Limosna',t:'ord',c:2,e:'ramp',txt:'+1 suministro máximo, para siempre.',fl:'Una moneda por alma. Sobran almas.'},
f5:{f:'P',n:'Ofrenda de los fieles',t:'ord',c:0,e:'burst2',txt:'+2 suministros este turno.',fl:'Dieron lo poco que tenían. Era bastante.'},
o1:{f:'A',n:'Bombardeo santo',t:'ord',c:2,e:'dmg3',tg:'enemy',txt:'3 de daño a una unidad enemiga.',fl:'Agua bendita en el obús.'},
o2:{f:'A',n:'Oración de campo',t:'ord',c:2,e:'pray',txt:'Tu bastión recupera 3. Robás una carta.',fl:'Entre bombardeo y bombardeo, un padrenuestro.'},
o3:{f:'A',n:'Reliquia bendita',t:'ord',c:2,e:'buff22',tg:'ally',txt:'+2/+2 a una unidad aliada.',fl:'El dedo de un santo, en un relicario de latón.'},
o4:{f:'A',n:'Andanada de gas',t:'ord',c:5,e:'aoe2',txt:'2 de daño a todas las unidades enemigas.',fl:'Hasta el demonio necesita respirar.'},
h1:{f:'H',n:'Soldado hereje',t:'inf',c:1,a:2,h:1,op:1,fl:'Vendió su alma barata. Pelea como si le debieran el vuelto.'},
h2:{f:'H',n:'Tropa herética',t:'inf',c:2,a:2,h:3,op:1,fl:'Rezan al revés y disparan derecho.'},
h3:{f:'H',n:'Comando de la muerte',t:'inf',c:3,a:3,h:2,op:1,kw:['asalto','sigilo'],fl:'Sale del humo con la cara pintada de calavera.'},
h4:{f:'H',n:'Sacerdote hereje',t:'inf',c:3,a:2,h:3,op:1,on:'hq2',fl:'Su sermón quema las piedras de los muros.'},
h5:{f:'H',n:'Infantería ungida',t:'pes',c:5,a:3,h:6,op:2,arm:1,kw:['guardia'],fl:'Untada en sebo infernal. Las balas resbalan.'},
h6:{f:'H',n:'Lobo de guerra',t:'pes',c:5,a:5,h:4,op:2,kw:['asalto'],fl:'Le cosieron un hombre adentro. Ninguno de los dos está contento.'},
h7:{f:'H',n:'Ametralladora herética',t:'art',c:3,a:1,h:3,op:1,kw:['rafaga'],fl:'Cinta de balas trenzada con pelo humano.'},
h8:{f:'H',n:'Bruja de artillería',t:'art',c:5,a:3,h:3,op:2,on:'rnd2',fl:'Canta las coordenadas y el cielo obedece.'},
h9:{f:'H',n:'Demonio encadenado',t:'pes',c:7,a:7,h:6,op:2,arm:1,fl:'Las cadenas no son para retenerlo. Son para apuntarlo.'},
h10:{f:'H',n:'Condenado',t:'inf',c:2,a:2,h:2,op:1,die:'hq2',fl:'Su último aliento es una maldición con dirección.'},
p1:{f:'H',n:'Pacto de sangre',t:'ord',c:1,e:'pact',txt:'Tu bastión pierde 2. Robás dos cartas.',fl:'Firmá acá. Y acá. Y acá también.'},
p2:{f:'H',n:'Fuego infernal',t:'ord',c:2,e:'dmg3',tg:'enemy',txt:'3 de daño a una unidad enemiga.',fl:'No se apaga con agua. Ni bendita.'},
p3:{f:'H',n:'Unción profana',t:'ord',c:2,e:'buff31',tg:'ally',txt:'+3/+1 a una unidad aliada.',fl:'Un aceite que no unge: despierta.'},
p4:{f:'H',n:'Nube de azufre',t:'ord',c:5,e:'aoe2',txt:'2 de daño a todas las unidades enemigas.',fl:'Huele a huevo podrido y a final.'},
s1:{f:'S',n:'Azab de leva',t:'inf',c:1,a:1,h:3,op:1,fl:'Paga mínima, muerte segura, paraíso garantizado.'},
s2:{f:'S',n:'Jenízaro',t:'inf',c:2,a:2,h:3,op:1,fl:'Disciplina de hierro, mosquete de bronce.'},
s3:{f:'S',n:'Asesino del Sultán',t:'inf',c:3,a:3,h:2,op:1,kw:['asalto','sigilo'],fl:'Nadie lo vio entrar. Todos lo vieron salir.'},
s4:{f:'S',n:'Alquimista jabireano',t:'inf',c:3,a:1,h:3,op:1,on:'armAlly',fl:'Transmuta el miedo en latón.'},
s5:{f:'S',n:'Mameluco acorazado',t:'pes',c:4,a:4,h:4,op:2,kw:['asalto'],fl:'Carga como si los caballos todavía existieran.'},
s6:{f:'S',n:'Toro de bronce',t:'pes',c:6,a:4,h:7,op:2,arm:1,kw:['guardia'],fl:'Adentro arde un fuego que nunca se apaga.'},
s7:{f:'S',n:'Gran bombarda',t:'art',c:6,a:5,h:4,op:2,fl:'Fundida para tumbar las murallas de una ciudad. Hoy, de un hombre.'},
s8:{f:'S',n:'Arcabucero de élite',t:'art',c:4,a:2,h:3,op:1,kw:['rafaga'],fl:'Carga, dispara, carga, dispara. Sin rezar en el medio.'},
s9:{f:'S',n:'Homúnculo de latón',t:'inf',c:2,a:2,h:2,op:1,die:'draw1',fl:'Cuando se rompe, deja un mensaje adentro.'},
s10:{f:'S',n:'Derviche guerrero',t:'inf',c:2,a:3,h:2,op:1,kw:['asalto'],fl:'Gira y gira hasta que el mundo también lo hace.'},
q1:{f:'S',n:'Elixir de bronce',t:'ord',c:2,e:'shield',tg:'ally',txt:'+0/+2 y Blindaje 1 a una unidad aliada.',fl:'Amargo, metálico, irrompible.'},
q2:{f:'S',n:'Fuego griego',t:'ord',c:3,e:'aoeF2',txt:'2 de daño a todas las enemigas en primera línea.',fl:'Una receta que mil sultanes juraron olvidar.'},
q3:{f:'S',n:'Juramento del Sultán',t:'ord',c:3,e:'draw2',txt:'Robás dos cartas.',fl:'Un juramento roto se paga con la cabeza.'},
q4:{f:'S',n:'Ejecución',t:'ord',c:4,e:'dmg5',tg:'enemy',txt:'5 de daño a una unidad enemiga.',fl:'Rápida. Limpia. Pública.'},
g1:{f:'G',n:'Siervo del grial',t:'inf',c:1,a:1,h:3,op:1,kw:['plaga'],fl:'Bebió del cáliz. Ahora es el cáliz.'},
g2:{f:'G',n:'Peregrino infecto',t:'inf',c:2,a:2,h:2,op:1,die:'infF',fl:'Revienta como fruta madura. Huele peor.'},
g3:{f:'G',n:'Enjambre de moscas',t:'inf',c:2,a:2,h:1,op:1,kw:['asalto','plaga'],fl:'Un zumbido que se te mete en los dientes.'},
g4:{f:'G',n:'Caballero de la peste',t:'pes',c:5,a:4,h:6,op:2,arm:1,kw:['plaga'],fl:'Su armadura está oxidada por dentro.'},
g5:{f:'G',n:'Bestia hinchada',t:'pes',c:6,a:5,h:7,op:2,kw:['guardia'],fl:'Nadie sabe qué tiene adentro. Nadie quiere saberlo.'},
g6:{f:'G',n:'Mortero de bilis',t:'art',c:4,a:2,h:3,op:1,kw:['plaga'],fl:'Dispara lo que nadie se anima a nombrar.'},
g7:{f:'G',n:'Heraldo del Señor de las Moscas',t:'pes',c:7,a:6,h:6,op:2,kw:['asalto','plaga'],fl:'Cuando llega, el cielo se oscurece de alas.'},
g8:{f:'G',n:'Portador del cáliz',t:'inf',c:3,a:2,h:4,op:1,kw:['guardia'],fl:'Protege el grial con el cuerpo, o lo que queda de él.'},
g9:{f:'G',n:'Predicador del grial',t:'inf',c:3,a:2,h:2,op:1,on:'infRnd',fl:'Su sermón se contagia.'},
g10:{f:'G',n:'Clérigo de la podredumbre',t:'inf',c:4,a:3,h:4,op:1,on:'heal3',fl:'Cura las heridas tapándolas con algo peor.'},
r1:{f:'G',n:'Miasma',t:'ord',c:3,e:'infAll',txt:'Infecta a todas las unidades enemigas.',fl:'Respirá hondo.'},
r2:{f:'G',n:'Festín de moscas',t:'ord',c:2,e:'dmg3',tg:'enemy',txt:'3 de daño a una unidad enemiga.',fl:'Primero comen los ojos.'},
r3:{f:'G',n:'Bendición del grial',t:'ord',c:2,e:'grail',tg:'ally',txt:'+2/+2 y Plaga a una unidad aliada.',fl:'Un sorbo y nunca más tenés sed.'},
e1:{f:'A',n:'Diezmo de guerra',t:'ord',c:2,e:'ramp',txt:'+1 suministro máximo, para siempre.',fl:'Dios provee. La parroquia, también.'},
e2:{f:'A',n:'Convoy de suministros',t:'ord',c:0,e:'burst2',txt:'+2 suministros este turno.',fl:'Munición, pan y vendas. En ese orden.'},
e3:{f:'H',n:'Tributo de almas',t:'ord',c:2,e:'ramp',txt:'+1 suministro máximo, para siempre.',fl:'El horno no distingue entre acero y alma.'},
e4:{f:'H',n:'Sacrificio de sangre',t:'ord',c:0,e:'burst3h',txt:'+3 suministros este turno. Tu bastión pierde 2.',fl:'Todo tiene precio. Abajo, más.'},
e5:{f:'S',n:'Tesoro del Sultán',t:'ord',c:3,e:'rampDraw',txt:'+1 suministro máximo, para siempre. Robás una carta.',fl:'El oro compra cañones. Los cañones, más oro.'},
e6:{f:'S',n:'Contrabando',t:'ord',c:0,e:'burst2',txt:'+2 suministros este turno.',fl:'Lo que no figura en los libros, sí figura en el frente.'},
e7:{f:'G',n:'Ofrenda al cáliz',t:'ord',c:2,e:'ramp',txt:'+1 suministro máximo, para siempre.',fl:'El cáliz nunca se llena. Por eso siempre da.'},
e8:{f:'G',n:'Fermento',t:'ord',c:1,e:'burst3',txt:'+3 suministros este turno.',fl:'Huele a muerte. Sabe a victoria.'},
r4:{f:'G',n:'Pestilencia',t:'ord',c:5,e:'aoe2',txt:'2 de daño a todas las unidades enemigas.',fl:'No discrimina. Es lo único justo del Grial.'}};
const DECK={
A:{a1:3,a2:3,a12:2,a4:2,a5:2,a6:2,a7:2,a8:2,a9:1,a10:2,a11:1,o1:3,o2:2,o3:2,o4:1,e1:2,e2:2},
H:{h1:3,h2:2,h3:2,h4:2,h5:2,h6:2,h7:2,h8:2,h9:1,h10:3,p1:2,p2:3,p3:2,p4:2,e3:2,e4:2},
S:{s1:3,s2:3,s3:2,s4:2,s5:2,s6:2,s7:1,s8:2,s9:2,s10:3,q1:2,q2:2,q3:2,q4:2,e5:2,e6:2},
G:{g1:3,g2:3,g3:3,g4:2,g5:1,g6:2,g7:1,g8:2,g9:2,g10:2,r1:2,r2:3,r3:2,r4:2,e7:2,e8:2},
P:{pe1:3,pe2:3,pe3:2,pe4:2,pe5:2,pe6:2,pe7:2,pe8:2,pe9:1,pe10:1,pe11:2,pe12:2,f1:2,f2:2,f3:2,f4:2,f5:2}};
const DIFF=[['Recluta','La IA se equivoca seguido.'],['Veterano','Una IA que sabe lo que hace.'],['Santo de hierro','La IA arranca con bastión 25 y una carta más.']];
const ICO={guardia:'<path d="M6 1l5 2v4c0 3-2 4-5 5-3-1-5-2-5-5V3z"/>',asalto:'<path d="M7 0L2 7h3l-1 5 5-7H6z"/>',sigilo:'<path d="M0 6q6-6 12 0q-6 6-12 0zm6-2a2 2 0 1 0 0 4a2 2 0 1 0 0-4z"/>',rafaga:'<path d="M1 2l4 4-4 4zm5 0l4 4-4 4z"/>',plaga:'<path d="M6 0q5 6 5 8a5 4 0 0 1-10 0q0-2 5-8z"/>'};

for(const k in DEF)DEF[k].id=k;
/* ================= DISEÑO (lo que edita el Estudio) ================= */
const R_DEF={vida_bastion:20,vida_bastion_dificil:25,vida_bastion_max:99,suministro_max:10,suministro_tope:12,suministro_techo:15,
  mano_inicial:4,mano_inicial_ia:5,mano_inicial_ia_dificil:6,mano_max:9,retaguardia_max:4,primera_linea_max:5,fatiga:true,
  mazo_min:30,mazo_max:40,copias_max:3};
const R={...R_DEF};
const TEXTOS={}; // {idioma:{clave:texto}} — ver js/idiomas.js
const TEMA_DEF={oro:'#dcb050',sangre:'#c01a1f',fondo:'#0b0907',texto:'#ecdfc3',fuente_titulo:'UnifrakturCook',fuente_texto:'Alegreya Sans',fondo_tablero:'art/bg.webp',fondo_menu:'art/title.webp'};
const TEMA={...TEMA_DEF};
const LAYOUT_DEF={inicio:{izquierda:['titulo','menu'],derecha:['perfil','campana','novedades'],ocultos:[]},
  juego:{izquierda:['turno','frente','fuerza','resumenes','consejo'],derecha:['vista','parte'],ocultos:[]}};
let LAYOUT=JSON.parse(JSON.stringify(LAYOUT_DEF));
function applyTema(){
  if(typeof document==='undefined'||!document.documentElement||!document.documentElement.style)return;
  const s=document.documentElement.style,set=(k,v)=>{if(v)s.setProperty(k,v)};
  set('--t-oro',TEMA.oro);set('--t-sangre',TEMA.sangre);set('--t-fondo',TEMA.fondo);set('--t-texto',TEMA.texto);
  if(TEMA.fuente_titulo)set('--t-fuente-titulo',`'${TEMA.fuente_titulo}', serif`);
  if(TEMA.fuente_texto)set('--t-fuente-texto',`'${TEMA.fuente_texto}', serif`);
  const u=x=>{if(!x)return'';let h=x;try{if(!/^(https?:|\/|data:)/.test(x))h=new URL(x,document.baseURI).href}catch(e){}return`url(${h})`};
  set('--t-fondo-tablero',u(TEMA.fondo_tablero));set('--t-fondo-menu',u(TEMA.fondo_menu));
}
/* Ordena bloques según una zona del layout: devuelve [izq, der] con el HTML de cada bloque, sin los ocultos */
function zonas(pantalla,bloques){
  const L=LAYOUT[pantalla]||LAYOUT_DEF[pantalla],D=LAYOUT_DEF[pantalla],oc=new Set(L.ocultos||[]);
  const izq=(L.izquierda||[]).filter(b=>bloques[b]!=null&&!oc.has(b)),der=(L.derecha||[]).filter(b=>bloques[b]!=null&&!oc.has(b)&&!izq.includes(b));
  // bloques que no figuran en ninguna zona (p. ej. nuevos) vuelven a su zona por defecto
  for(const b of Object.keys(bloques))if(!oc.has(b)&&!izq.includes(b)&&!der.includes(b))(D.derecha.includes(b)?der:izq).push(b);
  return[izq.map(b=>bloques[b]).join(''),der.map(b=>bloques[b]).join('')];
}
