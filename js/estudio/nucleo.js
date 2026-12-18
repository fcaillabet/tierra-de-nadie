/* ================= ESTUDIO: núcleo ================= */
// Editor visual del diseño del juego (solo editores). Trabaja sobre un documento v2 (docs/diseno.md):
// historial para deshacer, guardado automático en el navegador, borrador/publicación en el servidor.
// La IA se usa solo en la pestaña Balance (asesor).

// Textos de la interfaz del Estudio, en español neutro (se pueden traducir con claves "estudio.*").
const esT=(k,d)=>{try{if(typeof TX==='function'){const v=TX('estudio.'+k,'\u0000');if(v&&v!=='\u0000'&&v!=='estudio.'+k)return v}}catch(e){}return d};
const esE=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const esClon=o=>JSON.parse(JSON.stringify(o));

const ES={J:null,baseId:null,versiones:[],tab:'cartas',lang:'es',hist:[],fut:[],coal:null,dirty:false,busy:'',uso:null,abierto:false,sel:{},tAuto:0};
const ESTAB={};// cada pestaña: {nombre, html(), acc:{accion(el,ev)}, vivo(el), drop(...)}
const ES_ORDEN=['cartas','mazos','facciones','pantallas','tema','reglas','textos','imagenes','balance'];

/* ----- Valores por defecto y catálogos ----- */
const ES_IDIOMAS={es:'Español',es_rio:'Español rioplatense',en:'English'};
const ES_REGLAS={vida_bastion:[20,10,40],vida_bastion_dificil:[25,10,50],vida_bastion_max:[99,20,99],suministro_max:[10,5,15],suministro_tope:[12,5,20],suministro_techo:[15,5,25],
  mano_inicial:[4,2,7],mano_inicial_ia:[5,2,8],mano_inicial_ia_dificil:[6,2,9],mano_max:[9,5,12],retaguardia_max:[4,2,6],primera_linea_max:[5,3,7],mazo_min:[30,20,40],mazo_max:[40,30,60],copias_max:[3,1,4]};
const ES_TEMA={oro:'#c9a227',sangre:'#8b1a1a',fondo:'#0d0b09',texto:'#e8dcc0',fuente_titulo:'Cinzel',fuente_texto:'EB Garamond',fondo_tablero:'',fondo_menu:''};
const ES_FUENTES=['Cinzel','EB Garamond','IM Fell English','UnifrakturCook','Pirata One'];
const ES_LAYOUT={inicio:{izquierda:['titulo','menu'],derecha:['perfil','campana','novedades'],ocultos:[]},juego:{izquierda:['turno','frente','fuerza'],derecha:['vista','consejo','parte'],ocultos:[]}};
const ES_BLOQUES={inicio:{titulo:'Título',menu:'Menú',perfil:'Perfil',campana:'Campaña',novedades:'Novedades'},
  juego:{turno:'Turno',frente:'Primera línea',fuerza:'Fuerza',vista:'Vista de carta',consejo:'Consejo',parte:'Parte de guerra'}};
const ES_TIPOS={inf:'Infantería',pes:'Pesada',art:'Artillería',ord:'Orden'};
const ES_RAREZAS={'':'Sin rareza',comun:'Común',rara:'Rara',epica:'Épica',legendaria:'Legendaria'};
const ES_CLAVES=['guardia','asalto','sigilo','rafaga','plaga'];

/* ----- Documento ----- */
function esNorm(J0){
  const J=esClon(J0||{});J.version=2;J.facciones=J.facciones||{};J.cartas=J.cartas||{};J.mazos=J.mazos||{};
  J.reglas={...Object.fromEntries(Object.entries(ES_REGLAS).map(([k,v])=>[k,v[0]])),fatiga:true,...(J.reglas||{})};
  const il=Array.isArray(J.idiomas)?J.idiomas:J.idiomas&&typeof J.idiomas==='object'?Object.keys(J.idiomas):[];
  J.idiomas=[...new Set([...Object.keys(ES_IDIOMAS),...il])];// lista de códigos
  const t=J.textos||{};J.textos=Object.values(t).some(v=>typeof v==='string')?{es:{...t}}:t;// formato viejo plano → español
  for(const l of J.idiomas)J.textos[l]=J.textos[l]||{};
  J.tema={...ES_TEMA,...(J.tema||{})};J.imagenes=J.imagenes||{};J.layout=J.layout||{};
  for(const p of Object.keys(ES_LAYOUT)){
    const d=ES_LAYOUT[p],x=J.layout[p]||d,all=Object.keys(ES_BLOQUES[p]),vis=new Set(),out={};
    for(const z of['izquierda','derecha','ocultos'])out[z]=(x[z]||[]).filter(i=>all.includes(i)&&!vis.has(i)&&vis.add(i));
    for(const z of['izquierda','derecha'])d[z].forEach(i=>{if(!vis.has(i)){out[z].push(i);vis.add(i)}});
    all.forEach(i=>{if(!vis.has(i))out.ocultos.push(i)});J.layout[p]=out;
  }
  for(const f of Object.keys(J.facciones))J.mazos[f]=J.mazos[f]||{};
  return J;
}
function esDesdeJuego(){// documento armado con lo que el juego tiene cargado ahora
  const J={version:2,facciones:{},cartas:{},mazos:esClon(DECK)};
  for(const[k,f]of Object.entries(F))J.facciones[k]={nombre:f.n,descripcion:f.d||'',color:f.c||'#dcb050',bastion:HQN[k]||'',img_bastion:IMG['hq'+k]||'',img_portada:IMG['hero'+k]||''};
  for(const[id,d]of Object.entries(DEF)){const c=esClon(d);if(IMG[id])c.img=IMG[id];J.cartas[id]=c}
  return esNorm(J);
}
const esPath=(o,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],o);
function esSet(o,p,v,borrarVacio){
  const ks=p.split('.');let a=o;
  for(const k of ks.slice(0,-1)){if(a[k]==null||typeof a[k]!=='object')a[k]={};a=a[k]}
  const k=ks[ks.length-1];
  if(borrarVacio&&(v===''||v==null||(Array.isArray(v)&&!v.length)))delete a[k];else a[k]=v;
}

/* ----- Idioma que se está editando ----- */
// En el juego, los campos base de cartas y facciones son el texto en español; i18n[idioma] los pisa en otros idiomas.
const esBase=()=>ES.lang==='es'||ES.lang==='es_rio';
const esIdiomaNombre=l=>{try{if(typeof I18N!=='undefined'){const v=I18N.es?.['lang_'+l]??I18N.es_rio?.['lang_'+l];if(v)return v}}catch(e){}return ES_IDIOMAS[l]||l};
const esCadena=l=>l==='es_rio'?['es_rio']:l==='es'?['es','es_rio']:[l,'es','es_rio'];
// Texto que vería el juego para la clave k en el idioma l (diseño primero, después los textos de fábrica).
function esTx(k,l=ES.lang){for(const L of esCadena(l)){const o=ES.J?.textos?.[L];if(o&&o[k]!=null&&o[k]!=='')return o[k];const b=typeof I18N!=='undefined'?I18N[L]:null;if(b&&b[k]!=null)return b[k]}return''}
function esNombreCarta(c,l=ES.lang){return(l!=='es_rio'&&c.i18n?.[l]?.n)||c.n||''}
function esNombreFac(f,l=ES.lang){const x=ES.J.facciones[f]||{};return(l!=='es_rio'&&x.i18n?.[l]?.nombre)||x.nombre||f}
function esCampoLang(raiz,campo,campoI){return esBase()?`${raiz}.${campo}`:`${raiz}.i18n.${ES.lang}.${campoI||campo}`}

/* ----- Historial (deshacer / rehacer) ----- */
function esAntes(key){
  const now=Date.now();
  if(key&&ES.coal&&ES.coal.k===key&&now-ES.coal.t<1500){ES.coal.t=now;return}
  ES.hist.push(JSON.stringify(ES.J));if(ES.hist.length>120)ES.hist.shift();ES.fut=[];ES.coal=key?{k:key,t:now}:null;
}
function esCambio(){ES.dirty=true;esAuto();esBarra()}
function esHacer(fn,key){esAntes(key);fn(ES.J);esCambio()}
function esDeshacer(){if(!ES.hist.length)return;ES.fut.push(JSON.stringify(ES.J));ES.J=JSON.parse(ES.hist.pop());ES.coal=null;esCambio();esRender()}
function esRehacer(){if(!ES.fut.length)return;ES.hist.push(JSON.stringify(ES.J));ES.J=JSON.parse(ES.fut.pop());ES.coal=null;esCambio();esRender()}
function esAuto(){clearTimeout(ES.tAuto);ES.tAuto=setTimeout(()=>{try{localStorage.setItem('tdn-estudio',JSON.stringify({base:ES.baseId,J:ES.J,dirty:ES.dirty,t:Date.now()}))}catch(e){}},600)}

/* ----- Servidor ----- */
async function esApi(body){
  const{data:s}=await ACC.sb.auth.getSession();
  const r=await fetch(SUPA.url+'/functions/v1/taller',{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPA.key,Authorization:'Bearer '+(s?.session?.access_token||'')},body:JSON.stringify(body)});
  const j=await r.json().catch(()=>({error:esT('err.resp','Respuesta inválida del servidor.')}));
  if(j.uso)ES.uso=j.uso;
  if(!r.ok||j.error)throw new Error(j.error||('Error '+r.status));
  return j;
}
async function esCargar(forzarServidor){
  ES.busy=esT('cargando','Cargando el diseño…');esRender();
  let srv=null;
  try{const j=await esApi({accion:'cargar'});srv=j.datos;ES.versiones=j.versiones||[];ES.baseId=ES.versiones[0]?.id??null}
  catch(e){esAviso(esT('err.cargar','No se pudo cargar del servidor: ')+e.message)}
  let loc=null;try{loc=JSON.parse(localStorage.getItem('tdn-estudio')||'null')}catch(e){}
  if(!forzarServidor&&loc?.J&&loc.dirty&&loc.base===ES.baseId){ES.J=esNorm(loc.J);ES.dirty=true;esAviso(esT('recuperado','Se recuperaron tus cambios sin guardar.'))}
  else{ES.J=srv?esNorm(srv):esDesdeJuego();ES.dirty=false}
  ES.hist=[];ES.fut=[];ES.busy='';esRender();
}
async function esGuardar(nota=''){
  if(ES.busy)return false;ES.busy=esT('guardando','Guardando borrador…');esBarra();
  try{await esApi({accion:'guardar',datos:ES.J,nota:nota||esT('nota.def','Cambios desde el Estudio')});
    ES.dirty=false;try{const j=await esApi({accion:'cargar'});ES.versiones=j.versiones||ES.versiones;ES.baseId=ES.versiones[0]?.id??ES.baseId}catch(e){}
    esAuto();esAviso(esT('guardado','Borrador guardado.'));return true}
  catch(e){esAviso(esT('err.guardar','No se pudo guardar: ')+e.message,1);return false}
  finally{ES.busy='';esBarra()}
}
async function esPublicar(nota){
  if(ES.dirty&&!(await esGuardar(nota)))return;
  ES.busy=esT('publicando','Publicando…');esBarra();
  try{await esApi({accion:'publicar',nota:nota||''});esAviso(esT('publicado','¡Publicado! Todos los jugadores ven la nueva versión.'));
    const j=await esApi({accion:'cargar'});ES.versiones=j.versiones||ES.versiones;ES.baseId=ES.versiones[0]?.id??ES.baseId;
    if(typeof applyData==='function')applyData(esClon(ES.J));}
  catch(e){esAviso(esT('err.publicar','No se pudo publicar: ')+e.message,1)}
  finally{ES.busy='';esBarra()}
}
async function esVolver(id){
  ES.busy=esT('restaurando','Restaurando versión…');esBarra();
  try{await esApi({accion:'volver',id});try{localStorage.removeItem('tdn-estudio')}catch(e){}await esCargar(true);esAviso(esT('restaurado','Versión restaurada como borrador.'))}
  catch(e){esAviso(esT('err.volver','No se pudo restaurar: ')+e.message,1);ES.busy='';esBarra()}
}
function esProbar(){
  if(typeof applyData!=='function')return;
  applyData(esClon(ES.J));if(typeof MN!=='undefined'){MN.draft=1;MN.scr='ia'}
  cerrarEstudio();if(typeof sfx==='function')sfx('bell');if(typeof render==='function')render();
}

/* ----- Imágenes: galería y subida ----- */
function esArteLista(){
  const s=new Set();
  for(const h of['A1','A2','H1','H2','S1','S2','G1','G2','P1','P2','X1'])for(let i=1;i<=9;i++)s.add(`art/${h}_${i}.webp`);
  for(let i=1;i<=9;i++)s.add(`art/UI_${i}.webp`);s.add('art/bg.webp');s.add('art/title.webp');
  const J=ES.J;if(J){Object.values(J.cartas).forEach(c=>c.img&&s.add(c.img));Object.values(J.facciones).forEach(f=>{f.img_bastion&&s.add(f.img_bastion);f.img_portada&&s.add(f.img_portada)});
    Object.values(J.imagenes).forEach(v=>v&&s.add(v));['fondo_tablero','fondo_menu'].forEach(k=>J.tema[k]&&s.add(J.tema[k]))}
  return[...s];
}
async function esSubir(file){
  if(!file||!file.type.startsWith('image/')){esAviso(esT('err.img','Elige un archivo de imagen.'),1);return null}
  if(file.size>15e6){esAviso(esT('err.imgGrande','La imagen es demasiado grande.'),1);return null}
  try{
    const bmp=await createImageBitmap(file),s=Math.min(1,400/Math.max(bmp.width,bmp.height)),cv=document.createElement('canvas');
    cv.width=Math.round(bmp.width*s);cv.height=Math.round(bmp.height*s);cv.getContext('2d').drawImage(bmp,0,0,cv.width,cv.height);
    const blob=await new Promise(r=>cv.toBlob(r,'image/webp',.85));
    const path=`cartas/${Date.now()}_${Math.random().toString(36).slice(2,8)}.webp`;
    const{error}=await ACC.sb.storage.from('arte').upload(path,blob,{contentType:'image/webp'});if(error)throw error;
    esAviso(esT('imgSubida','Imagen subida.'));return ACC.sb.storage.from('arte').getPublicUrl(path).data.publicUrl;
  }catch(e){esAviso(esT('err.subir','No se pudo subir la imagen.'),1);return null}
}
// Abre la galería; al elegir, guarda la ruta en "path" del documento.
function esGaleria(path,titulo){
  ES.galeria={path};
  esModal(`<h3>${esE(titulo||esT('gal.titulo','Elegir imagen'))}</h3>
<div class="es-galbar"><label class="es-b"><input type="file" accept="image/*" data-es-subir="${esE(path)}" hidden>${esT('gal.subir','Subir imagen nueva')}</label>
<button class="es-b" data-es="galQuitar">${esT('gal.quitar','Sin imagen')}</button><span class="es-dim">${esT('gal.ayuda','O arrastra una imagen a esta ventana.')}</span></div>
<div class="es-gal" data-es-dropimg="${esE(path)}">${esArteLista().map(u=>`<button class="es-gi${esPath(ES.J,path)===u?' on':''}" data-es="galPick" data-u="${esE(u)}" title="${esE(u)}" style="background-image:url('${esE(u)}')"></button>`).join('')}</div>`,'ancho');
}
async function esPonerImagen(path,file){const u=await esSubir(file);if(u){esHacer(J=>esSet(J,path,u));esCerrarModal();esBody()}}

/* ----- Vista previa de carta (mismo aspecto que en el juego) ----- */
function esCardTextAuto(c){
  const sinFx={...c};delete sinFx.fx;delete sinFx.tx;delete sinFx.i18n;
  let base='';try{base=typeof cardText==='function'?cardText(sinFx):''}catch(e){}
  if(!c.fx?.length)return base;
  let con='';try{con=typeof cardText==='function'?cardText({...sinFx,fx:c.fx}):''}catch(e){}
  if(con&&con!==base)return con;// el motor ya entiende las piezas
  const t=esFxTexto(c);return base+(base&&t?'<br>':'')+t;
}
function esTextoCarta(c,l=ES.lang){
  const man=(l!=='es_rio'&&c.i18n?.[l]?.tx)||c.tx;
  if(man)return esE(man).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
  return esCardTextAuto(c);
}
function esCarta(id,c,{l=ES.lang,clase=''}={}){
  const f=c.f||'A',col=ES.J?.facciones[f]?.color;
  return`<div class="cd hc ring f${esE(f)} es-cd ${clase}" style="${col?`--fc:${esE(col)};`:''}" data-id="${esE(id)}"><span class="cost">${c.c|0}</span>
<div class="ci" style="background-image:url('${esE(c.img||'')}')"></div><div class="nb">${esE(esNombreCarta(c,l))}</div>
<div class="tb"><div class="tl">${esE(ES_TIPOS[c.t]||'')}${c.rar?' · '+esE(ES_RAREZAS[c.rar]||c.rar):''}</div><div class="tx">${esTextoCarta(c,l)}</div></div>
${c.t!=='ord'?`<span class="opb">${c.op|0}</span><b class="st at">${c.a|0}</b><b class="st hp">${c.h|0}</b>`:''}</div>`;
}

/* ----- Aviso y ventanas ----- */
function esAviso(s,err){const t=document.getElementById('es-toast');if(!t){if(typeof toast==='function')toast(s);return}t.textContent=s;t.className='on'+(err?' err':'');clearTimeout(esAviso.h);esAviso.h=setTimeout(()=>t.className='',3200)}
function esModal(html,clase=''){const m=document.getElementById('es-modal');if(!m)return;m.innerHTML=`<div class="es-mw ${clase}" role="dialog" aria-modal="true"><button class="es-x" data-es="cerrarModal" aria-label="${esT('cerrar','Cerrar')}">✕</button>${html}</div>`;m.classList.add('on')}
function esCerrarModal(){const m=document.getElementById('es-modal');if(m){m.classList.remove('on');m.innerHTML=''}ES.galeria=null;ES.confirmar=null}
function esConfirmar(titulo,texto,boton,fn,conNota){
  ES.confirmar=fn;
  esModal(`<h3>${esE(titulo)}</h3><p>${esE(texto)}</p>${conNota?`<label class="es-lab">${esT('nota','Nota (opcional)')}<textarea id="es-nota" rows="2" maxlength="200"></textarea></label>`:''}
<div class="es-row end"><button class="es-b" data-es="cerrarModal">${esT('cancelar','Cancelar')}</button><button class="es-b oro" data-es="confirmar">${esE(boton)}</button></div>`);
}

/* ----- Estructura ----- */
function esBarraHTML(){
  const tabs=ES_ORDEN.map(k=>`<button class="es-tab${ES.tab===k?' on':''}" data-es="tab" data-k="${k}">${esE(ESTAB[k]?.nombre||k)}</button>`).join('');
  const langs=(ES.J?.idiomas||Object.keys(ES_IDIOMAS)).map(c=>`<option value="${esE(c)}"${ES.lang===c?' selected':''}>${esE(esIdiomaNombre(c))}</option>`).join('');
  return`<header class="es-top"><button class="es-b" data-es="salir">◂ ${esT('salir','Salir')}</button><h2>${esT('titulo','Estudio')}</h2>
<nav class="es-tabs">${tabs}</nav><span class="es-sp"></span>
<label class="es-lang" title="${esT('idioma.ayuda','Idioma que estás editando')}">${esT('idioma','Idioma')} <select id="es-lang">${langs}</select></label>
<button class="es-b ic" data-es="deshacer" id="es-undo" title="${esT('deshacer','Deshacer')} (Ctrl+Z)">↶</button><button class="es-b ic" data-es="rehacer" id="es-redo" title="${esT('rehacer','Rehacer')} (Ctrl+Y)">↷</button>
<span class="es-estado" id="es-estado"></span>
<button class="es-b" data-es="historial">${esT('historial','Historial')}</button><button class="es-b" data-es="probar">${esT('probar','Probar')}</button>
<button class="es-b" data-es="guardar">${esT('guardar','Guardar borrador')}</button><button class="es-b oro" data-es="publicar">${esT('publicar','Publicar')}</button></header>`;
}
function esBarra(){
  const u=document.getElementById('es-undo'),r=document.getElementById('es-redo'),e=document.getElementById('es-estado');
  if(u)u.disabled=!ES.hist.length;if(r)r.disabled=!ES.fut.length;
  if(e){e.textContent=ES.busy||(ES.dirty?esT('sinGuardar','● Cambios sin guardar'):esT('alDia','Guardado'));e.className='es-estado'+(ES.dirty?' sucio':'')+(ES.busy?' ocupado':'')}
  document.querySelectorAll('#estudio [data-es="guardar"],#estudio [data-es="publicar"]').forEach(b=>b.disabled=!!ES.busy);
}
function esBody(){
  const b=document.getElementById('es-body');if(!b)return;
  if(!ES.J){b.innerHTML=`<div class="es-vacio">${esE(ES.busy||esT('cargando','Cargando el diseño…'))}</div>`;return}
  const t=ESTAB[ES.tab];
  const pos=[...b.querySelectorAll('[data-keep-scroll]')].map(x=>[x.dataset.keepScroll,x.scrollTop]);
  b.innerHTML=`<div class="es-pane es-${ES.tab}">${t?t.html():''}</div>`;
  pos.forEach(([k,s])=>{const x=b.querySelector(`[data-keep-scroll="${k}"]`);if(x)x.scrollTop=s});
  t?.montado?.();
}
function esRender(){
  const r=document.getElementById('estudio');if(!r)return;
  r.innerHTML=`${ES.J?esBarraHTML():`<header class="es-top"><button class="es-b" data-es="salir">◂ ${esT('salir','Salir')}</button><h2>${esT('titulo','Estudio')}</h2></header>`}
<main id="es-body" class="es-body"></main><div id="es-modal" class="es-modal"></div><div id="es-toast"></div>`;
  esBody();esBarra();
}

/* ----- Eventos ----- */
const ES_ACC={
  tab:el=>{ES.tab=el.dataset.k;document.querySelectorAll('#estudio .es-tab').forEach(b=>b.classList.toggle('on',b.dataset.k===ES.tab));esBody()},
  salir:()=>cerrarEstudio(),
  deshacer:()=>esDeshacer(),rehacer:()=>esRehacer(),
  guardar:()=>esGuardar(),
  probar:()=>esProbar(),
  publicar:()=>esConfirmar(esT('pub.titulo','Publicar esta versión'),esT('pub.texto','Todos los jugadores van a jugar con este diseño desde ahora. Siempre puedes volver a una versión anterior desde el Historial.'),esT('publicar','Publicar'),n=>esPublicar(n),1),
  historial:()=>{
    const fila=v=>`<tr><td>#${v.id}</td><td><span class="es-chip ${esE(v.estado)}">${esE({publicada:esT('v.pub','Publicada'),borrador:esT('v.bor','Borrador'),archivada:esT('v.arc','Archivada')}[v.estado]||v.estado)}</span></td><td>${esE(v.nota||'')}</td><td class="es-dim">${esE(v.creado?new Date(v.creado).toLocaleString():'')}</td><td><button class="es-b chico" data-es="volverA" data-id="${v.id}">${esT('volverA','Volver a esta')}</button></td></tr>`;
    esModal(`<h3>${esT('historial','Historial')}</h3><div class="es-scroll"><table class="es-tabla">${ES.versiones.map(fila).join('')||`<tr><td>${esT('sinVersiones','Todavía no hay versiones.')}</td></tr>`}</table></div>`,'ancho');
  },
  volverA:el=>{const id=+el.dataset.id;esConfirmar(esT('volver.titulo','Volver a la versión #')+id,esT('volver.texto','Se crea un borrador nuevo con esa versión. Tus cambios sin guardar se pierden.'),esT('volverA','Volver a esta'),()=>esVolver(id))},
  cerrarModal:()=>esCerrarModal(),
  confirmar:()=>{const fn=ES.confirmar,n=document.getElementById('es-nota')?.value||'';esCerrarModal();fn&&fn(n.trim())},
  galPick:el=>{const p=ES.galeria?.path;if(p){esHacer(J=>esSet(J,p,el.dataset.u));esCerrarModal();esBody()}},
  galQuitar:()=>{const p=ES.galeria?.path;if(p){esHacer(J=>esSet(J,p,'',true));esCerrarModal();esBody()}},
  galeria:el=>esGaleria(el.dataset.path,el.dataset.titulo),
};
function esValor(el){
  if(el.type==='checkbox')return el.checked;
  if(el.dataset.t==='n'){let v=parseFloat(el.value);if(isNaN(v))return null;const mn=el.min!==''?+el.min:-Infinity,mx=el.max!==''?+el.max:Infinity;return Math.max(mn,Math.min(mx,Math.round(v)))}
  return el.value;
}
function esVincular(el,ev){
  const p=el.dataset.f;if(!p||!ES.J)return;
  const discreto=el.type==='checkbox'||el.tagName==='SELECT';// cambian de una vez
  if(discreto?ev.type!=='change':ev.type!=='input'){if(ev.type==='change'&&el.dataset.rr!=null)esBody();return}
  const v=esValor(el);if(v===null)return;
  esHacer(J=>esSet(J,p,v,el.dataset.vacio!=null),discreto?null:p);
  ESTAB[ES.tab]?.vivo?.(el);
  if(discreto&&el.dataset.rr!=null)esBody();
}
function esEventos(r){
  r.addEventListener('click',ev=>{
    const el=ev.target.closest('[data-es]');if(!el||el.disabled)return;
    const a=el.dataset.es,t=ESTAB[ES.tab];
    if(ES_ACC[a])ES_ACC[a](el,ev);else if(t?.acc?.[a])t.acc[a](el,ev);
  });
  r.addEventListener('dblclick',ev=>{const el=ev.target.closest('[data-es-dbl]');if(el)ESTAB[ES.tab]?.acc?.[el.dataset.esDbl]?.(el,ev)});
  const inp=ev=>{
    const el=ev.target;
    if(el.id==='es-lang'){if(ev.type==='change'){ES.lang=el.value;esBody()}return}
    if(el.dataset.esSubir!=null&&ev.type==='change'){const f=el.files?.[0];if(f)esPonerImagen(el.dataset.esSubir,f);return}
    if(el.dataset.f!=null)esVincular(el,ev);
    else if(ev.type==='input')ESTAB[ES.tab]?.entrada?.(el,ev);else ESTAB[ES.tab]?.cambio?.(el,ev);
  };
  r.addEventListener('input',inp);r.addEventListener('change',inp);
  // Arrastrar: cada pestaña decide qué hacer con lo que se suelta.
  r.addEventListener('dragstart',ev=>{const el=ev.target.closest?.('[data-drag]');if(!el)return;ES.drag={tipo:el.dataset.drag,v:el.dataset.v,de:el.dataset.de};ev.dataTransfer.effectAllowed='move';try{ev.dataTransfer.setData('text/plain',el.dataset.v||'')}catch(e){}el.classList.add('es-arr')});
  r.addEventListener('dragend',ev=>{ev.target.classList?.remove('es-arr');ES.drag=null;r.querySelectorAll('.es-sobre').forEach(x=>x.classList.remove('es-sobre'));r.querySelectorAll('.es-hueco').forEach(x=>x.remove())});
  r.addEventListener('dragover',ev=>{
    const files=[...(ev.dataTransfer?.types||[])].includes('Files');
    const z=ev.target.closest?.(files?'[data-es-dropimg]':'[data-drop]');if(!z)return;
    if(!files&&!ES.drag)return;ev.preventDefault();z.classList.add('es-sobre');
    if(!files)ESTAB[ES.tab]?.sobre?.(z,ev);
  });
  r.addEventListener('dragleave',ev=>{const z=ev.target.closest?.('[data-drop],[data-es-dropimg]');if(z&&!z.contains(ev.relatedTarget))z.classList.remove('es-sobre')});
  r.addEventListener('drop',ev=>{
    const fz=ev.target.closest?.('[data-es-dropimg]');const f=ev.dataTransfer?.files?.[0];
    if(fz&&f){ev.preventDefault();esPonerImagen(fz.dataset.esDropimg,f);return}
    const z=ev.target.closest?.('[data-drop]');if(!z||!ES.drag)return;ev.preventDefault();
    const d=ES.drag;ES.drag=null;ESTAB[ES.tab]?.soltar?.(d,z,ev);
  });
  r.addEventListener('keydown',ev=>{
    const enCampo=/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)||ev.target.isContentEditable;
    if(ev.key==='Escape'&&document.getElementById('es-modal')?.classList.contains('on')){esCerrarModal();return}
    if(ev.key==='Enter'&&ev.target.isContentEditable){ev.preventDefault();ev.target.blur();return}
    if(enCampo)return;
    if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='z'){ev.preventDefault();ev.shiftKey?esRehacer():esDeshacer()}
    else if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='y'){ev.preventDefault();esRehacer()}
    else if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='s'){ev.preventDefault();esGuardar()}
  });
  r.addEventListener('focusout',ev=>{const el=ev.target;if(el.isContentEditable&&el.dataset.txt!=null)ESTAB[ES.tab]?.textoEditado?.(el)});
}

/* ----- Abrir / cerrar ----- */
function abrirEstudio(){
  if(typeof esEditor==='function'&&!esEditor())return;
  if(!document.getElementById('es-fuentes')){const l=document.createElement('link');l.id='es-fuentes';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=EB+Garamond:wght@400;700&family=IM+Fell+English&family=Pirata+One&display=swap';document.head.appendChild(l)}
  let r=document.getElementById('estudio');
  if(!r){r=document.createElement('div');r.id='estudio';r.className='es';r.tabIndex=-1;document.body.appendChild(r);esEventos(r)}
  r.hidden=false;ES.abierto=true;esRender();r.focus();
  if(!ES.J)esCargar();
}
function cerrarEstudio(){const r=document.getElementById('estudio');if(r)r.hidden=true;ES.abierto=false}
