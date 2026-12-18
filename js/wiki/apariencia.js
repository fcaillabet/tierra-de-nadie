/* ================= WIKI: APARIENCIA ================= */
// Toda la apariencia de la wiki en un objeto. Se valida acá antes de usarse o guardarse.
const WK_FUENTES=['UnifrakturCook','Cinzel','EB Garamond','IM Fell English','Pirata One','Alegreya Sans','Alegreya SC'];
const WK_BLOQUES=['contenido','destacada','destacadas','recientes'];
const WK_TEMA_BASE={
  nombre:'Archivo de la Trinchera',lema:'La enciclopedia de Tierra de Nadie',logo:'',pie:'Fan game sin fines de lucro. Los textos de esta wiki pertenecen a sus autores.',
  colores:{fondo:'#0d0a07',pergamino:'#e9dcbc',texto:'#2a1d12',titulos:'#6e1414',enlaces:'#7a2a10',rotos:'#c01a1f',acento:'#b8862e',borde:'#5a4630',lateral:'#ecdfc3',lateral_fondo:'#16110c'},
  fuentes:{titulos:'UnifrakturCook',cuerpo:'EB Garamond',lateral:'Alegreya Sans'},
  tam:{cuerpo:17,titulo:40,lateral:14},
  ancho:900,lateral:{lado:'izquierda',ancho:280},
  texturas:{pagina:'art/UI_5.webp',lateral:'art/UI_3.webp',articulo:'art/UI_1.webp'},
  opacidad:{articulo:85},
  capitular:true,divisor:'ornado',borde:{estilo:'hierro',grosor:3},infobox:'pergamino',
  portada:{destacada:'el-mundo',destacadas:['como-jugar','el-tablero','lore-p','preguntas-frecuentes'],recientes:true,bloques:['contenido','destacada','destacadas','recientes']},
  categorias:[]
};
const wkCopia=o=>JSON.parse(JSON.stringify(o));
const wkHex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v||'')?v.toLowerCase():d;
const wkNum=(v,a,b,d)=>{v=Number(v);return Number.isFinite(v)?Math.min(b,Math.max(a,Math.round(v))):d};
const wkTxt=(v,n,d='')=>typeof v==='string'?v.slice(0,n):d;
const wkImgCfg=v=>v===''?'':(wkImgOk(v)||'');
function wkCfgNormal(c){
  const B=WK_TEMA_BASE,o=c&&typeof c==='object'?c:{},R={};
  R.nombre=wkTxt(o.nombre,60,B.nombre)||B.nombre;R.lema=wkTxt(o.lema,120,B.lema);R.logo=wkImgCfg(o.logo??B.logo);R.pie=wkTxt(o.pie,300,B.pie);
  R.colores={};for(const k in B.colores)R.colores[k]=wkHex(o.colores?.[k],B.colores[k]);
  R.fuentes={};for(const k in B.fuentes)R.fuentes[k]=WK_FUENTES.includes(o.fuentes?.[k])?o.fuentes[k]:B.fuentes[k];
  R.tam={cuerpo:wkNum(o.tam?.cuerpo,13,24,B.tam.cuerpo),titulo:wkNum(o.tam?.titulo,24,72,B.tam.titulo),lateral:wkNum(o.tam?.lateral,11,20,B.tam.lateral)};
  R.ancho=wkNum(o.ancho,600,1500,B.ancho);
  R.lateral={lado:o.lateral?.lado==='derecha'?'derecha':'izquierda',ancho:wkNum(o.lateral?.ancho,200,440,B.lateral.ancho)};
  R.texturas={};for(const k in B.texturas)R.texturas[k]=o.texturas&&k in o.texturas?wkImgCfg(o.texturas[k]):B.texturas[k];
  R.opacidad={articulo:wkNum(o.opacidad?.articulo,0,100,B.opacidad.articulo)};
  R.capitular=typeof o.capitular==='boolean'?o.capitular:B.capitular;
  R.divisor=['ornado','linea','doble','ninguno'].includes(o.divisor)?o.divisor:B.divisor;
  R.borde={estilo:['hierro','simple','doble','ninguno'].includes(o.borde?.estilo)?o.borde.estilo:B.borde.estilo,grosor:wkNum(o.borde?.grosor,0,10,B.borde.grosor)};
  R.infobox=['pergamino','oscuro','sello'].includes(o.infobox)?o.infobox:B.infobox;
  const P=o.portada||{};
  R.portada={destacada:wkSlugOk(P.destacada||'')?P.destacada:(P.destacada===''?'':B.portada.destacada),
    destacadas:Array.isArray(P.destacadas)?P.destacadas.filter(wkSlugOk).slice(0,12):[...B.portada.destacadas],
    recientes:typeof P.recientes==='boolean'?P.recientes:true,
    bloques:Array.isArray(P.bloques)?P.bloques.filter((b,i,a)=>WK_BLOQUES.includes(b)&&a.indexOf(b)===i):[...B.portada.bloques]};
  if(!R.portada.bloques.includes('contenido'))R.portada.bloques.unshift('contenido');
  R.categorias=(Array.isArray(o.categorias)?o.categorias:[]).filter(x=>x&&typeof x.nombre==='string'&&x.nombre.trim()).slice(0,40)
    .map(x=>({nombre:x.nombre.trim().slice(0,60),color:wkHex(x.color,''),icono:wkImgCfg(x.icono||'')}));
  return R;
}
function wkAplicarTema(c){
  c=c||WK.cfg;const r=document.getElementById('wiki');if(!r||!c)return;
  const C=c.colores,u=v=>v?`url("${new URL(v,location.href).href}")`:'none',s=r.style;
  for(const k in C)s.setProperty('--w-'+k.replace('_','-'),C[k]);
  s.setProperty('--w-f-tit',`"${c.fuentes.titulos}",serif`);s.setProperty('--w-f-cue',`"${c.fuentes.cuerpo}",serif`);s.setProperty('--w-f-lat',`"${c.fuentes.lateral}",sans-serif`);
  s.setProperty('--w-t-cue',c.tam.cuerpo+'px');s.setProperty('--w-t-tit',c.tam.titulo+'px');s.setProperty('--w-t-lat',c.tam.lateral+'px');
  s.setProperty('--w-ancho',c.ancho+'px');s.setProperty('--w-lat-ancho',c.lateral.ancho+'px');
  s.setProperty('--w-tx-pagina',u(c.texturas.pagina));s.setProperty('--w-tx-lateral',u(c.texturas.lateral));s.setProperty('--w-tx-articulo',u(c.texturas.articulo));
  s.setProperty('--w-op-art',(c.opacidad.articulo/100).toFixed(2));s.setProperty('--w-borde-g',c.borde.grosor+'px');
  r.dataset.divisor=c.divisor;r.dataset.borde=c.borde.estilo;r.dataset.infobox=c.infobox;
  r.classList.toggle('lat-der',c.lateral.lado==='derecha');
  wkFuentes(c);
}
function wkFuentes(c){
  const fam=[...new Set(Object.values(c.fuentes))].filter(f=>!['Alegreya Sans','Alegreya SC','UnifrakturCook'].includes(f));
  if(!fam.length)return;const id='wk-f-'+fam.join('-').replace(/\W/g,'');if(document.getElementById(id))return;
  const l=document.createElement('link');l.id=id;l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?'+fam.map(f=>'family='+f.replace(/ /g,'+')).join('&')+'&display=swap';document.head.appendChild(l);
}

/* ---------- panel ---------- */
const WK_AP={borrador:null,sucio:false,tab:'general'};
function wkAparienciaHTML(){
  const A=WK_AP.borrador,T=WK_AP.tab,tabs=[['general','General'],['colores','Colores'],['letras','Letras'],['texturas','Texturas'],['disposicion','Disposición'],['portada','Portada'],['categorias','Categorías']];
  const col=(k,n)=>`<label class="wk-f"><span>${n}</span><span class="wk-row"><input type="color" data-ap="colores.${k}" value="${A.colores[k]}"><input class="hex" data-ap="colores.${k}" value="${A.colores[k]}" maxlength="7"></span></label>`;
  const img=(k,n,v)=>`<label class="wk-f"><span>${n}</span><span class="wk-row"><span class="wk-mini" style="background-image:${v?`url(${wkE(v)})`:'none'}"></span><input data-ap="${k}" value="${wkE(v)}" placeholder="art/UI_1.webp"><button class="wk-b chico" data-wa="ap-galeria" data-k="${k}">${wkT('elegir','Elegir')}</button><label class="wk-b chico">${wkT('subir','Subir')}<input type="file" accept="image/*" data-ap-subir="${k}" hidden></label><button class="wk-b chico" data-wa="ap-quitar" data-k="${k}">✕</button></span></label>`;
  const rango=(k,n,a,b,v,u='px')=>`<label class="wk-f"><span>${n} <b>${v}${u}</b></span><input type="range" min="${a}" max="${b}" data-ap="${k}" value="${v}"></label>`;
  const sel=(k,n,ops,v)=>`<label class="wk-f"><span>${n}</span><select data-ap="${k}">${ops.map(([x,t])=>`<option value="${x}"${x===v?' selected':''}>${t}</option>`).join('')}</select></label>`;
  const fuente=(k,n)=>sel('fuentes.'+k,n,WK_FUENTES.map(f=>[f,f]),A.fuentes[k]);
  const chk=(k,n,v)=>`<label class="wk-f chk"><input type="checkbox" data-ap="${k}"${v?' checked':''}><span>${n}</span></label>`;
  let c='';
  if(T==='general')c=`<label class="wk-f"><span>${wkT('ap.nombre','Nombre de la wiki')}</span><input data-ap="nombre" value="${wkE(A.nombre)}" maxlength="60"></label>
<label class="wk-f"><span>${wkT('ap.lema','Lema')}</span><input data-ap="lema" value="${wkE(A.lema)}" maxlength="120"></label>
${img('logo',wkT('ap.logo','Logo o imagen del título'),A.logo)}
<label class="wk-f"><span>${wkT('ap.pie','Texto del pie de página')}</span><textarea data-ap="pie" rows="2" maxlength="300">${wkE(A.pie)}</textarea></label>`;
  if(T==='colores')c=`<div class="wk-g2">${col('fondo',wkT('ap.c.fondo','Fondo general'))}${col('pergamino',wkT('ap.c.perg','Pergamino del artículo'))}${col('texto',wkT('ap.c.texto','Texto'))}${col('titulos',wkT('ap.c.tit','Títulos'))}${col('enlaces',wkT('ap.c.enl','Enlaces'))}${col('rotos',wkT('ap.c.rotos','Enlaces a páginas que no existen'))}${col('acento',wkT('ap.c.acento','Acentos y adornos'))}${col('borde',wkT('ap.c.borde','Bordes'))}${col('lateral',wkT('ap.c.lat','Texto del menú lateral'))}${col('lateral_fondo',wkT('ap.c.latf','Fondo del menú lateral'))}</div>`;
  if(T==='letras')c=`${fuente('titulos',wkT('ap.f.tit','Letra de los títulos'))}${fuente('cuerpo',wkT('ap.f.cue','Letra del texto'))}${fuente('lateral',wkT('ap.f.lat','Letra del menú lateral'))}
${rango('tam.titulo',wkT('ap.t.tit','Tamaño del título'),24,72,A.tam.titulo)}${rango('tam.cuerpo',wkT('ap.t.cue','Tamaño del texto'),13,24,A.tam.cuerpo)}${rango('tam.lateral',wkT('ap.t.lat','Tamaño del menú lateral'),11,20,A.tam.lateral)}
${chk('capitular',wkT('ap.cap','Letra capital decorada en el primer párrafo'),A.capitular)}`;
  if(T==='texturas')c=`${img('texturas.pagina',wkT('ap.x.pag','Textura del fondo'),A.texturas.pagina)}${img('texturas.lateral',wkT('ap.x.lat','Textura del menú lateral'),A.texturas.lateral)}${img('texturas.articulo',wkT('ap.x.art','Textura del artículo'),A.texturas.articulo)}
${rango('opacidad.articulo',wkT('ap.op','Intensidad del color pergamino sobre la textura'),0,100,A.opacidad.articulo,'%')}`;
  if(T==='disposicion')c=`${sel('lateral.lado',wkT('ap.lado','Menú lateral'),[['izquierda',wkT('izq','A la izquierda')],['derecha',wkT('der','A la derecha')]],A.lateral.lado)}
${rango('lateral.ancho',wkT('ap.latw','Ancho del menú lateral'),200,440,A.lateral.ancho)}${rango('ancho',wkT('ap.ancho','Ancho máximo del artículo'),600,1500,A.ancho)}
${sel('divisor',wkT('ap.div','Separador de secciones'),[['ornado',wkT('div.orn','Ornado')],['linea',wkT('div.lin','Línea')],['doble',wkT('div.dob','Línea doble')],['ninguno',wkT('ninguno','Ninguno')]],A.divisor)}
${sel('borde.estilo',wkT('ap.borde','Marco del artículo'),[['hierro',wkT('b.hie','Hierro')],['simple',wkT('b.sim','Simple')],['doble',wkT('b.dob','Doble')],['ninguno',wkT('ninguno','Ninguno')]],A.borde.estilo)}
${rango('borde.grosor',wkT('ap.grosor','Grosor del marco'),0,10,A.borde.grosor)}
${sel('infobox',wkT('ap.info','Estilo del recuadro de resumen'),[['pergamino',wkT('i.per','Pergamino')],['oscuro',wkT('i.osc','Oscuro')],['sello',wkT('i.sel','Sello de lacre')]],A.infobox)}`;
  if(T==='portada'){
    const P=A.portada,ops=wkTodas().sort((a,b)=>a.titulo.localeCompare(b.titulo));
    c=`<label class="wk-f"><span>${wkT('ap.dest','Página destacada')}</span><select data-ap="portada.destacada"><option value="">${wkT('ninguna','Ninguna')}</option>${ops.map(p=>`<option value="${p.slug}"${p.slug===P.destacada?' selected':''}>${wkE(p.titulo)}</option>`).join('')}</select></label>
<div class="wk-f"><span>${wkT('ap.dests','Páginas destacadas')}</span><div class="wk-chips">${P.destacadas.map((s,i)=>`<span class="wk-chip">${wkE(wkTitulo(s))}<button data-wa="ap-dest-q" data-i="${i}">✕</button></span>`).join('')}<button class="wk-b chico" data-wa="ap-dest-a">＋ ${wkT('agregar','Agregar')}</button></div></div>
${chk('portada.recientes',wkT('ap.rec','Mostrar cambios recientes'),P.recientes)}
<div class="wk-f"><span>${wkT('ap.orden','Orden de los bloques de la portada')}</span><ol class="wk-orden">${P.bloques.map((b,i)=>`<li><span>${wkT('bloque.'+b,{contenido:'Texto de la portada',destacada:'Página destacada',destacadas:'Páginas destacadas',recientes:'Cambios recientes'}[b])}</span><button class="wk-b ic chico" data-wa="ap-bloque" data-i="${i}" data-d="-1" ${i?'':'disabled'}>▲</button><button class="wk-b ic chico" data-wa="ap-bloque" data-i="${i}" data-d="1" ${i<P.bloques.length-1?'':'disabled'}>▼</button>${b!=='contenido'?`<button class="wk-b ic chico" data-wa="ap-bloque-q" data-i="${i}">✕</button>`:''}</li>`).join('')}</ol>
${WK_BLOQUES.filter(b=>!P.bloques.includes(b)).map(b=>`<button class="wk-b chico" data-wa="ap-bloque-a" data-b="${b}">＋ ${wkT('bloque.'+b,{destacada:'Página destacada',destacadas:'Páginas destacadas',recientes:'Cambios recientes'}[b])}</button>`).join(' ')}</div>`;
  }
  if(T==='categorias')c=`<p class="wk-dim">${wkT('ap.cats','Color e ícono de cada categoría en el menú lateral. Para renombrar o reordenar categorías usa el botón Categorías.')}</p>${wkCategorias().map(n=>{const x=A.categorias.find(y=>y.nombre===n)||{},i=A.categorias.indexOf(x);
    return`<div class="wk-catcfg"><b>${wkE(n)}</b><input type="color" data-ap-cat="${wkE(n)}" data-c="color" value="${x.color||A.colores.acento}"><button class="wk-b chico" data-wa="ap-galeria" data-k="cat:${wkE(n)}">${x.icono?`<span class="wk-mini" style="background-image:url(${wkE(x.icono)})"></span>`:''}${wkT('icono','Ícono')}</button>${i>=0?`<button class="wk-b chico" data-wa="ap-cat-q" data-n="${wkE(n)}">${wkT('quitar_estilo','Quitar estilo')}</button>`:''}</div>`}).join('')}`;
  return`<div class="wk-ap">
<div class="wk-ap-panel"><div class="wk-ap-top"><h3>${wkT('apariencia','Apariencia')}</h3><span class="wk-sp"></span><span class="wk-estado${WK_AP.sucio?' sucio':''}">${WK_AP.sucio?wkT('sin_guardar','Sin guardar'):wkT('guardado','Guardado')}</span></div>
<div class="wk-tabs">${tabs.map(([k,n])=>`<button class="wk-tab${k===T?' on':''}" data-wa="ap-tab" data-t="${k}">${wkT('ap.tab.'+k,n)}</button>`).join('')}</div>
<div class="wk-ap-campos" data-ap-root>${c}</div>
<div class="wk-row end"><button class="wk-b" data-wa="ap-historial">${wkT('historial','Historial')}</button><button class="wk-b rojo" data-wa="ap-base">${wkT('ap.base','Restablecer tema base')}</button><span class="wk-sp"></span><button class="wk-b" data-wa="ap-cancelar">${wkT('cancelar','Cancelar')}</button><button class="wk-b oro" data-wa="ap-guardar">${wkT('guardar_todos','Guardar para todos')}</button></div></div>
<div class="wk-ap-prev"><small class="wk-dim">${wkT('vista_previa','Vista previa en vivo: así se ve la wiki con estos cambios.')}</small>${wkArticuloPrevia()}</div></div>`;
}
function wkArticuloPrevia(){const m=WK.modo;WK.modo='leer';const h=wkArticulo();WK.modo=m;return h}
function wkSet(o,ruta,v){const k=ruta.split('.');let x=o;for(let i=0;i<k.length-1;i++)x=x[k[i]];x[k[k.length-1]]=v}
function wkApVista(){WK_AP.borrador=wkCfgNormal(WK_AP.borrador);WK.cfg=WK_AP.borrador;wkAplicarTema();const r=document.getElementById('wiki');
  const st=r.querySelector('.wk-ap-top .wk-estado');if(st){st.textContent=wkT('sin_guardar','Sin guardar');st.classList.add('sucio')}
  const pv=r.querySelector('.wk-ap-prev');if(pv)pv.innerHTML=`<small class="wk-dim">${wkT('vista_previa','Vista previa en vivo: así se ve la wiki con estos cambios.')}</small>${wkArticuloPrevia()}`;
  const lat=r.querySelector('.wk-lat');if(lat)lat.innerHTML=wkLateral();
  const lg=r.querySelector('.wk-logo');if(lg){const C=WK.cfg;lg.innerHTML=`${wkImgOk(C.logo)?`<img src="${wkE(wkImgOk(C.logo))}" alt="">`:''}<span><b>${wkE(C.nombre)}</b>${C.lema?`<small>${wkE(C.lema)}</small>`:''}</span>`}}
function wkApRedibujar(){WK_AP.borrador=wkCfgNormal(WK_AP.borrador);WK.cfg=WK_AP.borrador;wkAplicarTema();wkRender()}
function wkInputApariencia(e){
  const t=e.target,k=t.dataset.ap;if(!k)return;WK_AP.sucio=true;
  let v=t.type==='checkbox'?t.checked:t.type==='range'?Number(t.value):t.value;
  if(t.type==='range'){const b=t.closest('label')?.querySelector('b');if(b)b.textContent=v+(k.startsWith('opacidad')?'%':'px')}
  if(k.startsWith('colores.')){if(!/^#[0-9a-f]{6}$/i.test(v))return;t.closest('.wk-row')?.querySelectorAll('input').forEach(i=>{if(i!==t)i.value=v})}
  wkSet(WK_AP.borrador,k,v);wkApVista();
}
function wkChangeApariencia(e){
  const t=e.target;
  if(t.dataset.apSubir){const k=t.dataset.apSubir;wkSubirImagen(t.files[0]).then(u=>{if(u){wkApImg(k,u)}});t.value='';return}
  if(t.dataset.apCat){wkApCat(t.dataset.apCat,{color:t.value});return}
  if(t.dataset.ap&&(t.tagName==='SELECT'||t.type==='checkbox')){wkInputApariencia(e);if(t.dataset.ap==='lateral.lado')wkApRedibujar()}
}
function wkApCat(n,cambio){const A=WK_AP.borrador;let x=A.categorias.find(y=>y.nombre===n);if(!x){x={nombre:n,color:'',icono:''};A.categorias.push(x)}Object.assign(x,cambio);WK_AP.sucio=true;wkApVista()}
function wkApImg(k,u){WK_AP.sucio=true;if(k.startsWith('cat:')){wkApCat(k.slice(4),{icono:u});wkApRedibujar();return}wkSet(WK_AP.borrador,k,u);wkApRedibujar()}
async function wkSubirImagen(file){
  if(typeof esSubir==='function'&&typeof ES!=='undefined'){
    const orig=window.esAviso;window.esAviso=(s,err)=>wkAviso(s,err);try{return await esSubir(file)}finally{window.esAviso=orig}}
  wkAviso(wkT('no_subir','No se puede subir imágenes ahora.'),1);return null;
}
function wkAccionApariencia(ac,b){
  const A=WK_AP.borrador;
  if(ac==='apariencia'){if(WK.modo==='apariencia')return;if(WK.modo==='editar'&&!wkDescartarCambios())return;WK.cfgPrev=wkCopia(WK.cfg);WK_AP.borrador=wkCopia(WK.cfg);WK_AP.sucio=false;WK.modo='apariencia';wkRender();return}
  if(ac==='ap-tab'){WK_AP.tab=b.dataset.t;wkRender();return}
  if(ac==='ap-cancelar')return wkCancelarApariencia();
  if(ac==='ap-guardar')return wkGuardarApariencia();
  if(ac==='ap-quitar'){wkApImg(b.dataset.k,'');return}
  if(ac==='ap-base')return wkConfirmar(wkT('ap.base_q','¿Volver al tema base? Los cambios se aplican al guardar.'),wkT('restablecer','Restablecer'),()=>{WK_AP.borrador=wkCopia(WK_TEMA_BASE);WK_AP.borrador.categorias=wkCopia(A.categorias);WK_AP.sucio=true;wkApRedibujar()},1);
  if(ac==='ap-galeria')return wkGaleria(u=>wkApImg(b.dataset.k,u));
  if(ac==='ap-dest-q'){A.portada.destacadas.splice(+b.dataset.i,1);WK_AP.sucio=true;wkApRedibujar();return}
  if(ac==='ap-dest-a')return wkElegirPagina(s=>{if(!A.portada.destacadas.includes(s))A.portada.destacadas.push(s);WK_AP.sucio=true;wkApRedibujar()});
  if(ac==='ap-bloque'){const i=+b.dataset.i,j=i+ +b.dataset.d,L=A.portada.bloques;[L[i],L[j]]=[L[j],L[i]];WK_AP.sucio=true;wkApRedibujar();return}
  if(ac==='ap-bloque-q'){A.portada.bloques.splice(+b.dataset.i,1);WK_AP.sucio=true;wkApRedibujar();return}
  if(ac==='ap-bloque-a'){A.portada.bloques.push(b.dataset.b);WK_AP.sucio=true;wkApRedibujar();return}
  if(ac==='ap-cat-q'){A.categorias=A.categorias.filter(x=>x.nombre!==b.dataset.n);WK_AP.sucio=true;wkApRedibujar();return}
  if(ac==='ap-historial')return wkHistorialConfig();
}
function wkCancelarApariencia(){if(WK.cfgPrev)WK.cfg=WK.cfgPrev;WK.cfgPrev=null;WK_AP.sucio=false;WK.modo='leer';wkAplicarTema();wkRender()}
async function wkGuardarConfig(datos){
  datos=wkCfgNormal(datos);
  const{error}=await ACC.sb.from('wiki_config').upsert({id:1,datos});
  if(error){wkAviso(wkT('err_guardar','No se pudo guardar: ')+(error.message||''),1);return false}
  WK.cfg=datos;return true;
}
async function wkGuardarApariencia(){
  if(!await wkGuardarConfig(WK_AP.borrador))return;
  WK.cfgPrev=null;WK_AP.sucio=false;WK.modo='leer';wkAplicarTema();wkRender();wkAviso(wkT('ap.ok','Apariencia guardada para todos.'));
}
async function wkHistorialConfig(){
  const{data,error}=await ACC.sb.from('wiki_config_historial').select('id,datos,creado').order('id',{ascending:false}).limit(30);
  if(error)return wkAviso(wkT('err_hist','No se pudo leer el historial.'),1);
  const m=wkModal(`<h3>${wkT('hist_ap','Historial de la apariencia')}</h3><div class="wk-hl">${(data||[]).map(h=>`<div class="wk-hi"><span>${new Date(h.creado).toLocaleString()}</span><b>${wkE(h.datos?.nombre||'')}</b><button class="wk-b chico" data-wh="${h.id}">${wkT('restaurar','Restaurar')}</button></div>`).join('')||`<p class="wk-dim">${wkT('sin_hist','Todavía no hay versiones.')}</p>`}</div><div class="wk-row end"><button class="wk-b" data-wm="no">${wkT('cerrar','Cerrar')}</button></div>`);
  m.onclick=e=>{const b=e.target.closest('[data-wh],[data-wm]');if(!b)return;m.onclick=null;wkModal();if(b.dataset.wh){const h=data.find(x=>String(x.id)===b.dataset.wh);WK_AP.borrador=wkCfgNormal(h.datos);WK_AP.sucio=true;wkApRedibujar();wkAviso(wkT('restaurada_ap','Versión cargada. Guarda para aplicarla a todos.'))}};
}
// Galería: imágenes del juego + las subidas al almacenamiento
async function wkGaleria(cb){
  const set=new Set(Object.values(IMG).filter(u=>wkImgOk(u)));
  for(let i=1;i<=9;i++)set.add(`art/UI_${i}.webp`);
  for(const k of Object.keys(F))for(let i=1;i<=9;i++){set.add(`art/${k}1_${i}.webp`);set.add(`art/${k}2_${i}.webp`)}
  try{const{data}=await ACC.sb.storage.from('arte').list('cartas',{limit:200,sortBy:{column:'created_at',order:'desc'}});(data||[]).forEach(f=>{const u=ACC.sb.storage.from('arte').getPublicUrl('cartas/'+f.name).data.publicUrl;if(wkImgOk(u))set.add(u)})}catch(e){}
  const L=[...set].filter(u=>wkImgOk(u));
  const m=wkModal(`<h3>${wkT('galeria','Elegir imagen')}</h3><div class="wk-gal">${L.map(u=>`<button data-wg="${wkE(u)}" style="background-image:url(${wkE(u)})" title="${wkE(u.split('/').pop())}"></button>`).join('')}</div><div class="wk-row end"><label class="wk-b">${wkT('subir','Subir')}<input type="file" accept="image/*" data-wg-subir hidden></label><button class="wk-b" data-wm="no">${wkT('cancelar','Cancelar')}</button></div>`);
  m.querySelectorAll('.wk-gal button').forEach(b=>{const i=new Image();i.onerror=()=>b.remove();i.src=b.dataset.wg});
  m.onclick=e=>{const b=e.target.closest('[data-wg],[data-wm]');if(!b)return;m.onclick=null;wkModal();if(b.dataset.wg)cb(b.dataset.wg)};
  m.querySelector('[data-wg-subir]').onchange=async e=>{const u=await wkSubirImagen(e.target.files[0]);if(u){m.onclick=null;wkModal();cb(u)}};
}
