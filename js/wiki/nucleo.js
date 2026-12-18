/* ================= WIKI: NÚCLEO ================= */
// Páginas guardadas en Supabase (wiki_paginas) + páginas automáticas que salen del diseño del juego.
// La apariencia vive en una sola fila (wiki_config) y se aplica con variables CSS en #wiki.
const WK={abierto:false,db:{},cargado:false,cargando:null,slug:'portada',hist:[],pos:-1,q:'',abiertas:{},modo:'leer',ed:null,
  estudio:false,cfg:null,cfgPrev:null,err:''};
const WK_CATS=['Lore','Facciones','Cartas','Reglas y mecánicas','Guías','Personajes y lugares','Novedades'];
const wkT=(k,def,v)=>TX('wiki.'+k,def,v);
const esEditorW=()=>typeof esEditor==='function'&&esEditor();

/* ---------- datos ---------- */
async function wkSelect(tabla,q){
  if(typeof ACC!=='undefined'&&ACC.sb){const r=await q(ACC.sb.from(tabla));if(r.error)throw r.error;return r.data}
  const r=await fetch(SUPA.url+'/rest/v1/'+tabla+'?select=*',{headers:{apikey:SUPA.key,Authorization:'Bearer '+SUPA.key}});if(!r.ok)throw new Error(r.status);return r.json();
}
async function wkCargar(forzar){
  if(WK.cargando&&!forzar)return WK.cargando;
  WK.cargando=(async()=>{
    let filas=null,cfg=null;
    try{filas=await wkSelect('wiki_paginas',t=>t.select('*').order('orden'));WK.err=''}
    catch(e){try{filas=(await(await fetch('data/wiki_inicial.json')).json()).paginas}catch(e2){filas=[]}WK.err='local'}
    try{const c=await wkSelect('wiki_config',t=>t.select('datos').eq('id',1));cfg=c&&c[0]?.datos}catch(e){}
    WK.db={};for(const p of filas||[])if(p&&wkSlugOk(p.slug))WK.db[p.slug]=p;
    WK.cfg=wkCfgNormal(cfg);WK.cargado=true;
  })();
  return WK.cargando;
}

/* ---------- páginas automáticas ---------- */
const wkPlanoHTML=h=>String(h||'').replace(/<br>/g,' ').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').trim();
function wkAuto(slug){
  let m;
  if((m=slug.match(/^carta-([a-z0-9]+)$/))&&DEF[m[1]]){
    const id=m[1],d=DEF[id],cop=(DECK[d.f]||{})[id]||0,tx=wkPlanoHTML(cardText(d));
    const filas=[[wkT('tipo','Tipo'),tyN(d.t)],[wkT('faccion','Facción'),`[[faccion-${d.f.toLowerCase()}|${fN(d.f)}]]`],[wkT('costo','Costo'),d.c]];
    if(d.t!=='ord')filas.push([wkT('ataque','Ataque'),d.a],[wkT('vida','Vida'),d.h],[wkT('operacion','Costo de operación'),d.op]);
    if(d.arm)filas.push([wkT('blindaje','Blindaje'),d.arm]);
    filas.push([wkT('copias','Copias en el mazo inicial'),cop]);
    const kws=(d.kw||[]).map(k=>`- **${kwN(k)}**: ${kwD(k)}`).join('\n');
    return{slug,titulo:nC(id),categoria:'Cartas',resumen:tx,auto:1,imagen:'',orden:500,
      contenido:`{{carta:${id}}}\n\n## ${wkT('datos','Datos')}\n| ${wkT('dato','Dato')} | ${wkT('valor','Valor')} |\n|---|---|\n${filas.map(f=>`| ${f[0]} | ${f[1]} |`).join('\n')}\n\n${tx?`## ${wkT('efecto','Efecto')}\n${tx}\n\n`:''}${kws?`## ${wkT('claves','Palabras clave')}\n${kws}\n\n`:''}${wkT('ver_tambien','Ver también')}: [[faccion-${d.f.toLowerCase()}|${fN(d.f)}]] · [[glosario|${wkT('glosario','Glosario')}]]`};
  }
  if((m=slug.match(/^faccion-([a-z])$/))&&F[m[1].toUpperCase()]){
    const k=m[1].toUpperCase(),l=m[1];
    const lore=WK.db['lore-'+l]?`[[lore-${l}|${wkT('historia','Historia')}]] · `:'';
    const est=WK.db['estrategia-'+l]?`[[estrategia-${l}|${wkT('estrategia','Estrategia')}]] · `:'';
    return{slug,titulo:fN(k),categoria:'Facciones',resumen:fD(k),auto:1,imagen:IMG['hero'+k]||'',orden:100,
      contenido:`{{faccion:${k}}}\n\n${lore}${est}[[mazos-iniciales|${wkT('mazos_ini','Mazos iniciales')}]]\n\n## ${wkT('bastion','Bastión')}\n${hqN(k)}\n\n## ${wkT('mazo_ini','Mazo inicial')}\n{{cartas:faccion=${k},mazo=1}}\n\n## ${wkT('todas','Todas las cartas')}\n{{cartas:faccion=${k}}}`};
  }
  if(slug==='glosario'){
    const k=Object.keys(KW).map(x=>`| **${kwN(x)}** | ${kwD(x)} |`).join('\n');
    const t=Object.keys(TY).map(x=>`| **${tyN(x)}** | ${Object.values(DEF).filter(d=>d.t===x).length} |`).join('\n');
    return{slug,titulo:wkT('glosario','Glosario'),categoria:'Reglas y mecánicas',resumen:wkT('glosario_r','Todas las palabras clave y tipos de carta, siempre al día.'),auto:1,orden:200,
      contenido:`## ${wkT('claves','Palabras clave')}\n| ${wkT('clave','Clave')} | ${wkT('que_hace','Qué hace')} |\n|---|---|\n${k}\n\n## ${wkT('tipos','Tipos de carta')}\n| ${wkT('tipo','Tipo')} | ${wkT('cantidad','Cartas')} |\n|---|---|\n${t}\n\n${wkT('mas','Más detalles en')} [[palabras-clave|${wkT('claves','Palabras clave')}]] · [[como-jugar|${wkT('como','Cómo jugar')}]]`};
  }
  return null;
}
function wkSlugsAuto(){return[...Object.keys(F).map(k=>'faccion-'+k.toLowerCase()),'glosario',...Object.keys(DEF).map(id=>'carta-'+id)]}
// Una página guardada pisa a la automática del mismo nombre
function wkPagina(slug){const p=WK.db[slug];if(p&&(!p.oculta||esEditorW()))return p;return wkAuto(slug)}
const wkExiste=s=>!!wkPagina(s);
const wkTitulo=s=>wkPagina(s)?.titulo||s;
function wkTodas(){
  const out={};for(const s of wkSlugsAuto()){const p=wkAuto(s);if(p)out[s]=p}
  for(const[s,p]of Object.entries(WK.db))if(!p.oculta||esEditorW())out[s]=p;
  return Object.values(out);
}
function wkCategorias(){
  const usadas=new Set(wkTodas().map(p=>p.categoria||'Lore'));
  const orden=[...WK.cfg.categorias.map(c=>c.nombre),...WK_CATS].filter((c,i,a)=>c&&a.indexOf(c)===i);
  return[...orden,...[...usadas].filter(c=>!orden.includes(c)).sort()];
}
const wkCatCfg=c=>WK.cfg.categorias.find(x=>x.nombre===c)||{};
const wkCatNombre=c=>wkT('cat.'+wkSlugDe(c),c);

/* ---------- piezas visuales ---------- */
function wkCartaHTML(id){
  const d=DEF[id];
  return`<a class="wk-carta" data-wk="carta-${id}" href="#wiki/carta-${id}" title="${wkE(nC(id))}"><div class="cd hc f${d.f}"><span class="cost">${d.c}</span>${art(id)}<div class="nb">${nC(id)}</div>
<div class="tb"><div class="tl">${tyN(d.t)}</div><div class="tx">${cardText(d)}</div></div>
${d.t!=='ord'?`<span class="opb">${d.op}</span><b class="st at">${d.a}</b><b class="st hp">${d.h}</b>`:''}</div></a>`;
}
function wkFaccionHTML(k){
  const n=Object.values(DEF).filter(d=>d.f===k).length,img=IMG['hero'+k];
  return`<a class="wk-fac" data-wk="faccion-${k.toLowerCase()}" href="#wiki/faccion-${k.toLowerCase()}" style="--fc:${F[k].c}">${img?`<span class="wk-fac-img" style="background-image:url(${wkE(img)})"></span>`:''}<span><b>${wkE(fN(k))}</b><small>${wkE(fD(k))}</small><em>${wkE(hqN(k))} · ${n} ${wkT('cartas_n','cartas')}</em></span></a>`;
}
function wkTablaCartas(o){
  let ids=Object.keys(DEF);
  if(o.faccion)ids=ids.filter(id=>DEF[id].f===o.faccion);
  if(o.tipo)ids=ids.filter(id=>DEF[id].t===o.tipo);
  const mazo=o.mazo&&o.faccion?DECK[o.faccion]||{}:null;
  if(mazo)ids=ids.filter(id=>mazo[id]);
  ids.sort((a,b)=>DEF[a].c-DEF[b].c||nC(a).localeCompare(nC(b)));
  if(!ids.length)return`<p class="wk-dim">${wkT('sin_cartas','No hay cartas que coincidan.')}</p>`;
  const tot=mazo?ids.reduce((s,id)=>s+mazo[id],0):0;
  return`<div class="wk-tw"><table class="wk-tc"><thead><tr>${mazo?`<th>×</th>`:''}<th>${wkT('carta','Carta')}</th>${o.faccion?'':`<th>${wkT('faccion','Facción')}</th>`}<th>${wkT('tipo','Tipo')}</th><th>${wkT('costo','Costo')}</th><th>${wkT('at_vi','Atq / Vida')}</th><th>${wkT('efecto','Efecto')}</th></tr></thead><tbody>${ids.map(id=>{const d=DEF[id];
    return`<tr>${mazo?`<td>${mazo[id]}</td>`:''}<td><a class="wk-ln" data-wk="carta-${id}" href="#wiki/carta-${id}">${wkE(nC(id))}</a></td>${o.faccion?'':`<td>${wkE(fN(d.f))}</td>`}<td>${wkE(tyN(d.t))}</td><td>${d.c}</td><td>${d.t==='ord'?'—':d.a+' / '+d.h}</td><td class="wk-tx">${wkE(wkPlanoHTML(cardText(d)))}</td></tr>`}).join('')}</tbody>${mazo?`<tfoot><tr><td>${tot}</td><td colspan="5">${wkT('total','cartas en total')}</td></tr></tfoot>`:''}</table></div>`;
}

/* ---------- búsqueda ---------- */
const wkNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function wkBuscar(q){
  q=wkNorm(q).trim();if(!q)return[];
  const pal=q.split(' ');
  return wkTodas().map(p=>{
    const t=wkNorm(p.titulo),c=wkNorm(wkPlano(p.contenido)+' '+(p.resumen||''));
    let s=0;for(const w of pal){if(t.includes(w))s+=10;else if(c.includes(w))s+=2;else return null}
    if(t.startsWith(q))s+=20;return{p,s,frag:wkFragmento(p,pal[0])};
  }).filter(Boolean).sort((a,b)=>b.s-a.s).slice(0,60);
}
function wkFragmento(p,w){
  const txt=wkPlano(p.contenido)||p.resumen||'',n=wkNorm(txt);
  const i=n.indexOf(w);if(i<0)return(p.resumen||txt).slice(0,90);
  return(i>30?'…':'')+txt.slice(Math.max(0,i-30),i+70)+'…';
}

/* ---------- navegación ---------- */
function wkIr(slug,{push=true}={}){
  slug=wkSlugDe(slug)||'portada';
  if(WK.modo!=='leer'&&!wkDescartarCambios())return;
  WK.modo='leer';WK.slug=slug;
  if(push){WK.hist=WK.hist.slice(0,WK.pos+1);if(WK.hist[WK.pos]!==slug)WK.hist.push(slug);WK.pos=WK.hist.length-1}
  wkHash();wkRender();
  document.querySelector('#wiki .wk-art')?.scrollTo(0,0);
}
function wkHash(){try{const h=WK.abierto?'#wiki/'+WK.slug:'';if(location.hash!==h)history.replaceState(null,'',h||location.pathname+location.search)}catch(e){}}
function wkAtras(){if(WK.pos>0){WK.pos--;wkIr(WK.hist[WK.pos],{push:false})}}
function wkAdelante(){if(WK.pos<WK.hist.length-1){WK.pos++;wkIr(WK.hist[WK.pos],{push:false})}}

async function abrirWiki(slug){
  let r=document.getElementById('wiki');
  if(!r){r=document.createElement('div');r.id='wiki';r.className='wk';r.tabIndex=-1;document.body.appendChild(r);wkEventos(r)}
  r.hidden=false;WK.abierto=true;
  if(!WK.cargado){wkAplicarTema(wkCfgNormal());r.innerHTML=`<div class="wk-cargando">${wkT('cargando','Abriendo los archivos…')}</div>`;await wkCargar()}
  wkAplicarTema();wkIr(slug||WK.slug||'portada');r.focus();
}
function cerrarWiki(){
  if(WK.modo!=='leer'&&!wkDescartarCambios())return;
  WK.modo='leer';const r=document.getElementById('wiki');if(r)r.hidden=true;WK.abierto=false;wkHash();
}
const WK_HASH=/^#wiki(?:\/([a-z0-9-]{1,60}))?$/;
function wkDesdeHash(){const m=location.hash.match(WK_HASH);if(m){abrirWiki(m[1]||'portada');return true}return false}
window.addEventListener('hashchange',()=>{const m=location.hash.match(WK_HASH);if(m){if(!WK.abierto)abrirWiki(m[1]);else if((m[1]||'portada')!==WK.slug)wkIr(m[1]||'portada')}});

/* ---------- dibujo ---------- */
function wkRender(){
  const r=document.getElementById('wiki');if(!r||r.hidden)return;
  const ed=esEditorW(),C=WK.cfg,est=ed&&WK.estudio;
  r.classList.toggle('lat-der',C.lateral.lado==='derecha');
  r.innerHTML=`${ed?`<div class="wk-est${est?' on':''}">
<button class="wk-est-tg" data-wa="estudio" aria-pressed="${est}"><i></i>${wkT('modo_estudio','Modo estudio')}</button>
${est?`<button class="wk-b chico" data-wa="nueva">＋ ${wkT('nueva','Nueva página')}</button>
<button class="wk-b chico" data-wa="editar" ${WK.modo==='leer'?'':'disabled'}>✎ ${wkT('editar_esta','Editar esta página')}</button>
<button class="wk-b chico" data-wa="historial" ${WK.db[WK.slug]&&WK.modo==='leer'?'':'disabled'}>${wkT('historial','Historial')}</button>
<button class="wk-b chico" data-wa="categorias">${wkT('categorias','Categorías')}</button>
<button class="wk-b chico${WK.modo==='apariencia'?' oro':''}" data-wa="apariencia">${wkT('apariencia','Apariencia')}</button>`:`<small>${wkT('estudio_off','Activa el modo estudio para editar la wiki.')}</small>`}
<span class="wk-sp"></span>${WK.err==='local'?`<small class="wk-off">${wkT('sin_tabla','Sin conexión con la base: copia local')}</small>`:''}</div>`:''}
<header class="wk-top">
<button class="wk-b" data-wa="cerrar">◂ ${wkT('salir','Volver al juego')}</button>
<a class="wk-logo" data-wk="portada" href="#wiki/portada">${wkImgOk(C.logo)?`<img src="${wkE(wkImgOk(C.logo))}" alt="">`:''}<span><b>${wkE(C.nombre)}</b>${C.lema?`<small>${wkE(C.lema)}</small>`:''}</span></a>
<span class="wk-sp"></span>
<button class="wk-b ic" data-wa="atras" ${WK.pos>0?'':'disabled'} title="${wkT('atras','Atrás')}">◂</button>
<button class="wk-b ic" data-wa="adelante" ${WK.pos<WK.hist.length-1?'':'disabled'} title="${wkT('adelante','Adelante')}">▸</button>
</header>
<div class="wk-cuerpo"><aside class="wk-lat">${wkLateral()}</aside><main class="wk-art">${WK.modo==='editar'?wkEditorHTML():WK.modo==='apariencia'?wkAparienciaHTML():wkArticulo()}</main></div>
<div class="wk-modal" hidden></div>`;
  if(WK.modo==='editar')wkEditorMontar();
  r.querySelector('.wk-lat a.on')?.scrollIntoView({block:'nearest'});
}
function wkLateral(){
  const q=WK.q;
  const busq=`<div class="wk-buscar"><input type="search" data-wq placeholder="${wkE(wkT('buscar','Buscar en la wiki…'))}" value="${wkE(q)}"></div>`;
  if(q.trim()){
    const res=wkBuscar(q);
    return busq+`<div class="wk-res"><small class="wk-dim">${wkT('resultados','{n} resultados',{n:res.length})}</small>${res.map(({p,frag})=>`<a class="wk-ri${p.slug===WK.slug?' on':''}" data-wk="${p.slug}" href="#wiki/${p.slug}"><b>${wkE(p.titulo)}</b><small>${wkE(frag)}</small></a>`).join('')||`<p class="wk-dim">${wkT('nada','No hay resultados.')}</p>`}</div>`;
  }
  const todas=wkTodas(),act=wkPagina(WK.slug)?.categoria;
  return busq+`<nav class="wk-cats">${wkCategorias().map(c=>{
    const ps=todas.filter(p=>(p.categoria||'Lore')===c).sort((a,b)=>(a.orden||0)-(b.orden||0)||a.titulo.localeCompare(b.titulo));
    if(!ps.length&&!(esEditorW()&&WK.estudio))return'';
    const ab=WK.abiertas[c]??(c===act||(c!=='Cartas'&&ps.length<=12)),cc=wkCatCfg(c),ico=wkImgOk(cc.icono);
    return`<div class="wk-cat${ab?' ab':''}"${/^#[0-9a-f]{6}$/i.test(cc.color||'')?` style="--cc:${cc.color}"`:''}><button class="wk-cath" data-wcat="${wkE(c)}">${ico?`<img src="${wkE(ico)}" alt="">`:'<i></i>'}<span>${wkE(wkCatNombre(c))}</span><small>${ps.length}</small></button>${ab?`<div class="wk-catl">${ps.map(p=>`<a class="${p.slug===WK.slug?'on':''}${p.oculta?' oc':''}" data-wk="${p.slug}" href="#wiki/${p.slug}">${wkE(p.titulo)}${p.oculta?' <em>'+wkT('oculta','oculta')+'</em>':''}</a>`).join('')||`<small class="wk-dim">${wkT('vacia','Vacía')}</small>`}</div>`:''}</div>`}).join('')}</nav>`;
}
function wkArticulo(){
  const p=wkPagina(WK.slug),ed=esEditorW()&&WK.estudio,C=WK.cfg;
  const pie=C.pie?`<footer class="wk-pie">${wkInline(C.pie)}</footer>`:'';
  if(!p)return`<article class="wk-pag"><div class="wk-miga"><a data-wk="portada" href="#wiki/portada">${wkE(C.nombre)}</a></div><h1>${wkE(WK.slug)}</h1><p>${wkT('no_existe','Esta página todavía no existe.')}</p>${ed?`<button class="wk-b oro" data-wa="crear-esta">${wkT('crear_esta','Crear esta página')}</button>`:''}<p><a class="wk-ln" data-wk="portada" href="#wiki/portada">${wkT('volver_portada','Volver a la portada')}</a></p></article>${pie}`;
  const tieneH1=/^\s*#\s/.test(p.contenido||''),img=wkImgOk(p.imagen);
  const info=(img||p.resumen)&&!/^carta-/.test(p.slug)&&p.slug!=='portada'?`<aside class="wk-info">${img?`<img src="${wkE(img)}" alt="">`:''}<b>${wkE(p.titulo)}</b>${p.resumen?`<p>${wkInline(p.resumen)}</p>`:''}<small>${wkE(wkCatNombre(p.categoria||''))}</small></aside>`:'';
  const rel=wkRelacionadas(p),fecha=p.actualizado?new Date(p.actualizado).toLocaleDateString():'';
  const cuerpo=`<div class="wk-md">${wkMarkdown(p.contenido)}</div>`;
  const bloques=p.slug==='portada'?C.portada.bloques.map(b=>b==='contenido'?cuerpo:wkBloquePortada(b)).join(''):cuerpo;
  return`<article class="wk-pag${C.capitular?' cap':''}">
<div class="wk-miga"><a data-wk="portada" href="#wiki/portada">${wkE(C.nombre)}</a> › <span>${wkE(wkCatNombre(p.categoria||''))}</span> › <b>${wkE(p.titulo)}</b>
<span class="wk-sp"></span>${p.auto&&!WK.db[p.slug]?`<em>${wkT('auto','Página automática: siempre al día con el juego')}</em>`:fecha?`<em>${wkT('editada','Editada el {f}',{f:fecha})}</em>`:''}</div>
${p.oculta?`<div class="wk-aviso">${wkT('es_oculta','Página oculta: solo la ven los editores.')}</div>`:''}
${info}${tieneH1?'':`<h1>${wkE(p.titulo)}</h1>`}
${bloques}
${rel.length?`<section class="wk-rel"><h3>${wkT('relacionadas','Páginas relacionadas')}</h3><div>${rel.map(s=>`<a class="wk-ln" data-wk="${s}" href="#wiki/${s}">${wkE(wkTitulo(s))}</a>`).join('')}</div></section>`:''}
</article>${pie}`;
}
function wkBloquePortada(b){
  const C=WK.cfg.portada;
  if(b==='destacada'){const p=C.destacada&&wkPagina(C.destacada);if(!p)return'';const img=wkImgOk(p.imagen);
    return`<section class="wk-dest"><h3>${wkT('destacada','Página destacada')}</h3><a data-wk="${p.slug}" href="#wiki/${p.slug}">${img?`<span style="background-image:url(${wkE(img)})"></span>`:''}<div><b>${wkE(p.titulo)}</b><p>${wkE(p.resumen||wkPlano(p.contenido).slice(0,220))}</p></div></a></section>`}
  if(b==='destacadas'){const ps=C.destacadas.map(wkPagina).filter(Boolean);if(!ps.length)return'';
    return`<section class="wk-dests"><h3>${wkT('destacadas','Páginas destacadas')}</h3><div>${ps.map(p=>`<a data-wk="${p.slug}" href="#wiki/${p.slug}"><b>${wkE(p.titulo)}</b><small>${wkE((p.resumen||'').slice(0,90))}</small></a>`).join('')}</div></section>`}
  if(b==='recientes'){if(!C.recientes)return'';const ps=Object.values(WK.db).filter(p=>p.actualizado&&(!p.oculta||esEditorW())).sort((a,b)=>String(b.actualizado).localeCompare(String(a.actualizado))).slice(0,8);if(!ps.length)return'';
    return`<section class="wk-recs"><h3>${wkT('recientes','Cambios recientes')}</h3><ul>${ps.map(p=>`<li><a class="wk-ln" data-wk="${p.slug}" href="#wiki/${p.slug}">${wkE(p.titulo)}</a> <small>${new Date(p.actualizado).toLocaleDateString()}</small></li>`).join('')}</ul></section>`}
  return'';
}
function wkRelacionadas(p){
  const sal=new Set([...String(p.contenido||'').matchAll(/\[\[([^\]|]+)/g)].map(m=>wkSlugDe(m[1])));
  const todas=wkTodas().filter(o=>o.slug!==p.slug&&!o.auto);
  const ent=todas.filter(o=>String(o.contenido||'').includes('[['+p.slug)).map(o=>o.slug);
  const misma=p.auto?[]:todas.filter(o=>o.categoria===p.categoria).map(o=>o.slug);
  return[...new Set([...ent,...misma])].filter(s=>!sal.has(s)&&wkExiste(s)).slice(0,8);
}

/* ---------- eventos ---------- */
function wkEventos(r){
  r.addEventListener('click',e=>{
    const a=e.target.closest('[data-wk]');
    if(a&&!e.target.closest('.wk-ed-prev,.wk-ap-prev')){e.preventDefault();if(e.target.closest('.wk-modal'))wkModal();wkIr(a.dataset.wk);return}
    if(a){e.preventDefault();return}
    const c=e.target.closest('[data-wcat]');if(c){const k=c.dataset.wcat,act=wkPagina(WK.slug)?.categoria,n=wkTodas().filter(p=>(p.categoria||'Lore')===k).length,cur=WK.abiertas[k]??(k===act||(k!=='Cartas'&&n<=12));WK.abiertas[k]=!cur;r.querySelector('.wk-lat').innerHTML=wkLateral();return}
    const b=e.target.closest('[data-wa]');if(!b)return;
    const ac=b.dataset.wa;
    if(ac==='cerrar')return cerrarWiki();
    if(ac==='atras')return wkAtras();
    if(ac==='adelante')return wkAdelante();
    if(!esEditorW())return;
    if(ac==='estudio'){if(WK.estudio&&WK.modo!=='leer'&&!wkDescartarCambios())return;WK.estudio=!WK.estudio;if(!WK.estudio)WK.modo='leer';wkRender();return}
    if(!WK.estudio)return;
    if(ac.startsWith('ap-')||ac==='apariencia')return wkAccionApariencia(ac,b,e);
    wkAccionEditor(ac,b,e);
  });
  r.addEventListener('input',e=>{
    if(e.target.matches('[data-wq]')){WK.q=e.target.value;const lat=r.querySelector('.wk-lat'),pos=e.target.selectionStart;lat.innerHTML=wkLateral();const i=lat.querySelector('[data-wq]');i.focus();i.setSelectionRange(pos,pos);return}
    if(!esEditorW()||!WK.estudio)return;
    if(e.target.closest('[data-ap]'))return wkInputApariencia(e);
    wkInputEditor(e);
  });
  r.addEventListener('change',e=>{if(!esEditorW()||!WK.estudio)return;if(e.target.closest('[data-ap]'))return wkChangeApariencia(e);wkChangeEditor(e)});
  r.addEventListener('keydown',e=>{
    e.stopPropagation();
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&WK.modo!=='leer'){e.preventDefault();WK.modo==='editar'?wkGuardar():wkGuardarApariencia();return}
    if(e.key==='Escape'){if(!r.querySelector('.wk-modal')?.hidden){wkModal();return}if(WK.modo!=='leer'){WK.modo==='editar'?wkCancelar():wkCancelarApariencia();return}if(!e.target.matches('input,textarea'))cerrarWiki();return}
    if(e.key==='Enter'&&e.target.matches('[data-wq]')){const f=r.querySelector('.wk-res [data-wk]');if(f)wkIr(f.dataset.wk)}
    if(e.altKey&&e.key==='ArrowLeft')wkAtras();if(e.altKey&&e.key==='ArrowRight')wkAdelante();
  });
}
function wkModal(html){const m=document.querySelector('#wiki .wk-modal');if(!m)return null;if(!html){m.hidden=true;m.innerHTML='';return null}m.innerHTML=`<div class="wk-mc">${html}</div>`;m.hidden=false;return m}
function wkAviso(s,err){const r=document.getElementById('wiki');if(!r)return;let t=r.querySelector('.wk-toast');if(!t){t=document.createElement('div');t.className='wk-toast';r.appendChild(t)}t.textContent=s;t.classList.toggle('err',!!err);t.classList.add('on');clearTimeout(wkAviso.t);wkAviso.t=setTimeout(()=>t.classList.remove('on'),2800)}
// Diálogo propio (sin confirm del navegador)
function wkConfirmar(txt,si,cb,peligro){
  wkModal(`<p>${txt}</p><div class="wk-row end"><button class="wk-b" data-wm="no">${wkT('cancelar','Cancelar')}</button><button class="wk-b ${peligro?'rojo':'oro'}" data-wm="si">${si}</button></div>`);
  const m=document.querySelector('#wiki .wk-modal');
  m.onclick=e=>{const b=e.target.closest('[data-wm]');if(!b)return;m.onclick=null;wkModal();if(b.dataset.wm==='si')cb()};
}
