/* ================= ESTUDIO: Cartas ================= */
const ES_CUANDO={llegar:'Al llegar',morir:'Al morir',turno:'Cada turno',orden:'Al jugarla (orden)'};
const ES_ACCION={'daño':'Daño',curar:'Curar',buff:'Mejorar ataque/vida',robar:'Robar cartas',infectar:'Infectar con Plaga',suministro:'Suministro este turno',
  suministro_max:'Subir suministro máximo',blindaje:'Dar blindaje',clave:'Dar palabra clave',invocar:'Invocar una carta',sacrificar:'Sacrificar'};
const ES_OBJ={enemigo_azar:'una enemiga al azar',enemigos_todos:'todas las enemigas',enemigos_frente:'las enemigas en primera línea',aliado_azar:'otra aliada al azar',
  aliados_todos:'todas tus aliadas',adyacentes:'las que tiene al lado',bastion_enemigo:'el bastión enemigo',bastion_propio:'tu bastión',
  elegido_enemigo:'la enemiga que elijas',elegido_aliado:'la aliada que elijas',si_mismo:'sí misma'};
// Qué datos usa cada acción
const ES_USA={'daño':['cantidad','objetivo'],curar:['cantidad','objetivo'],blindaje:['cantidad','objetivo'],buff:['ataque','vida','objetivo'],
  robar:['cantidad'],suministro:['cantidad'],suministro_max:['cantidad'],infectar:['objetivo'],clave:['clave','objetivo'],invocar:['carta','cantidad'],sacrificar:['objetivo']};

function esFxFrase(p){
  const o=ES_OBJ[p.objetivo]||ES_OBJ.enemigo_azar,n=p.cantidad??1,sg=v=>(v>=0?'+':'')+v;
  switch(p.accion){
    case'daño':return`${n} de daño a ${o}`;case'curar':return`cura ${n} a ${o}`;case'blindaje':return`+${n} de blindaje a ${o}`;
    case'buff':return`${sg(p.ataque|0)}/${sg(p.vida|0)} a ${o}`;case'robar':return`robas ${n} carta${n===1?'':'s'}`;
    case'suministro':return`+${n} de suministro este turno`;case'suministro_max':return`+${n} de suministro máximo`;
    case'infectar':return`infecta a ${o}`;case'clave':return`${o} gana ${(typeof KW!=='undefined'&&KW[p.clave]?.[0])||p.clave||'?'}`;
    case'invocar':{const c=ES.J?.cartas[p.carta];return`invoca ${n>1?n+' × ':''}${c?esNombreCarta(c):'?'}`}
    case'sacrificar':return`sacrifica a ${o}`;default:return'?';
  }
}
function esFxTexto(c){
  if(!c.fx?.length)return'';
  try{if(typeof textoFx==='function'){const t=textoFx(c);if(t)return t}}catch(e){}
  const g={};c.fx.forEach(p=>{(g[p.cuando]=g[p.cuando]||[]).push(esFxFrase(p))});
  return Object.entries(g).map(([k,v])=>{const f=v.join(', ');return k==='orden'?f.charAt(0).toUpperCase()+f.slice(1)+'.':`<b>${ES_CUANDO[k]||k}:</b> ${f}.`}).join('<br>');
}
function esPiezaNueva(c){return c.t==='ord'?{cuando:'orden',accion:'daño',cantidad:2,objetivo:'elegido_enemigo'}:{cuando:'llegar',accion:'daño',cantidad:1,objetivo:'enemigo_azar'}}

const esCF=()=>ES.sel.fac||Object.keys(ES.J.facciones)[0];
function esCartasDe(f){
  const q=(ES.sel.q||'').toLowerCase(),tipo=ES.sel.tipo||'';
  return Object.entries(ES.J.cartas).filter(([id,c])=>c.f===f&&(!tipo||c.t===tipo)&&(!q||esNombreCarta(c).toLowerCase().includes(q)||id.includes(q)))
    .sort((a,b)=>(a[1].c-b[1].c)||esNombreCarta(a[1]).localeCompare(esNombreCarta(b[1])));
}
function esIdNuevo(f){let i=1;const b=f.toLowerCase()+'n';while(ES.J.cartas[b+i])i++;return b+i}
const esCopias=(id,c)=>(ES.J.mazos[c.f]||{})[id]||0;

function esPiezasHTML(id,c){
  const objs=k=>Object.entries(ES_OBJ).filter(([o])=>c.t==='ord'?true:!o.startsWith('elegido')).map(([o,n])=>`<option value="${o}"${k===o?' selected':''}>${esE(n)}</option>`).join('');
  const cuandos=c.t==='ord'?['orden']:['llegar','morir','turno'];
  const unid=Object.entries(ES.J.cartas).filter(([,x])=>x.t!=='ord').sort((a,b)=>esNombreCarta(a[1]).localeCompare(esNombreCarta(b[1])));
  const fila=(p,i)=>{
    const pf=`cartas.${id}.fx.${i}`,u=ES_USA[p.accion]||[];
    return`<div class="es-pieza"><span class="es-pn">${i+1}</span>
<select data-f="${pf}.cuando" data-rr>${cuandos.map(k=>`<option value="${k}"${p.cuando===k?' selected':''}>${esE(ES_CUANDO[k])}</option>`).join('')}</select>
<select data-f="${pf}.accion" data-rr>${Object.entries(ES_ACCION).map(([k,n])=>`<option value="${k}"${p.accion===k?' selected':''}>${esE(n)}</option>`).join('')}</select>
${u.includes('cantidad')?`<label>${esT('fx.cant','Cant.')}<input type="number" data-t="n" min="0" max="10" value="${p.cantidad??1}" data-f="${pf}.cantidad"></label>`:''}
${u.includes('ataque')?`<label>${esT('fx.atk','Atq.')}<input type="number" data-t="n" min="-5" max="10" value="${p.ataque|0}" data-f="${pf}.ataque"></label><label>${esT('fx.vida','Vida')}<input type="number" data-t="n" min="-5" max="10" value="${p.vida|0}" data-f="${pf}.vida"></label>`:''}
${u.includes('clave')?`<select data-f="${pf}.clave" data-rr>${ES_CLAVES.map(k=>`<option value="${k}"${p.clave===k?' selected':''}>${esE((typeof KW!=='undefined'&&KW[k]?.[0])||k)}</option>`).join('')}</select>`:''}
${u.includes('carta')?`<select data-f="${pf}.carta" data-rr><option value="">${esT('fx.elige','Elige carta…')}</option>${unid.map(([k,x])=>`<option value="${k}"${p.carta===k?' selected':''}>${esE(esNombreCarta(x))}</option>`).join('')}</select>`:''}
${u.includes('objetivo')?`<select data-f="${pf}.objetivo" data-rr>${objs(p.objetivo)}</select>`:''}
<span class="es-sp"></span><button class="es-b ic chico" data-es="fxMover" data-i="${i}" data-d="-1" title="${esT('subir','Subir')}"${i?'':' disabled'}>▲</button><button class="es-b ic chico" data-es="fxMover" data-i="${i}" data-d="1" title="${esT('bajar','Bajar')}"${i<c.fx.length-1?'':' disabled'}>▼</button><button class="es-b ic chico rojo" data-es="fxQuitar" data-i="${i}" title="${esT('quitar','Quitar')}">✕</button></div>`;
  };
  return`<div class="es-piezas">${(c.fx||[]).map(fila).join('')||`<p class="es-dim">${esT('fx.vacio','Sin efectos por piezas. Agrega uno para armar la habilidad paso a paso.')}</p>`}</div>
<button class="es-b" data-es="fxAgregar">+ ${esT('fx.agregar','Agregar efecto')}</button>`;
}

function esEditorCarta(id){
  const c=ES.J.cartas[id];if(!c)return`<div class="es-vacio">${esT('c.elige','Elige una carta de la lista, o crea una nueva.')}</div>`;
  const P=`cartas.${id}`,ord=c.t==='ord',num=(k,lab,mn,mx)=>`<label class="es-lab">${lab}<input type="number" data-t="n" min="${mn}" max="${mx}" value="${c[k]??0}" data-f="${P}.${k}"></label>`;
  const nomPath=esCampoLang(P,'n'),txPath=esCampoLang(P,'tx');
  const clasico=[c.on&&['on',esT('c.on','Al llegar'),c.on],c.die&&['die',esT('c.die','Al morir'),c.die],c.turn&&['turn',esT('c.turn','Cada turno'),c.turn],c.e&&['e',esT('c.e','Orden'),c.e]].filter(Boolean);
  const efTxt=k=>(typeof EF!=='undefined'&&EF[k])||k;
  return`<div class="es-ed" data-keep-scroll="ed">
<div class="es-row"><label class="es-lab grow">${esT('c.nombre','Nombre')}${esBase()?'':` <small>(${esE(esIdiomaNombre(ES.lang))})</small>`}<input value="${esE(esPath(ES.J,nomPath)||'')}" data-f="${nomPath}" maxlength="40" ${esBase()?'':`placeholder="${esE(c.n)}" data-vacio`}></label>
<label class="es-lab">${esT('c.id','Código')}<input value="${esE(id)}" disabled class="es-mono"></label></div>
<div class="es-row"><label class="es-lab">${esT('c.fac','Facción')}<select data-es-fac="${esE(id)}">${Object.keys(ES.J.facciones).map(f=>`<option value="${f}"${c.f===f?' selected':''}>${esE(esNombreFac(f))}</option>`).join('')}</select></label>
<label class="es-lab">${esT('c.tipo','Tipo')}<select data-f="${P}.t" data-rr>${Object.entries(ES_TIPOS).map(([k,n])=>`<option value="${k}"${c.t===k?' selected':''}>${esE(n)}</option>`).join('')}</select></label>
<label class="es-lab">${esT('c.rar','Rareza')}<select data-f="${P}.rar" data-vacio data-rr>${Object.entries(ES_RAREZAS).map(([k,n])=>`<option value="${k}"${(c.rar||'')===k?' selected':''}>${esE(n)}</option>`).join('')}</select></label></div>
<div class="es-row">${num('c',esT('c.costo','Costo'),0,10)}${ord?'':num('a',esT('c.atk','Ataque'),0,12)+num('h',esT('c.vida','Vida'),1,15)+num('op',esT('c.op','Operación'),1,3)+num('arm',esT('c.arm','Blindaje'),0,3)}</div>
${ord?'':`<div class="es-lab">${esT('c.claves','Palabras clave')}<div class="es-row">${ES_CLAVES.map(k=>`<button class="es-tg${(c.kw||[]).includes(k)?' on':''}" data-es="kw" data-k="${k}" title="${esE((typeof KW!=='undefined'&&KW[k]?.[1])||'')}">${esE((typeof KW!=='undefined'&&KW[k]?.[0])||k)}</button>`).join('')}</div></div>`}
<h4>${esT('c.efectos','Efectos')}</h4>${esPiezasHTML(id,c)}
${clasico.length?`<div class="es-clas">${esT('c.clasicos','Efectos del sistema anterior:')} ${clasico.map(([k,n,v])=>`<span class="es-chip">${esE(n)}: ${esE(efTxt(v))}<button data-es="quitarClasico" data-k="${k}" title="${esT('quitar','Quitar')}">✕</button></span>`).join(' ')}</div>`:''}
<label class="es-lab">${esT('c.texto','Texto de la carta')} <small>${esT('c.textoAyuda','(vacío = se escribe solo a partir de los efectos)')}</small><textarea rows="2" maxlength="200" data-f="${txPath}" data-vacio placeholder="${esE(esCardTextAuto(c).replace(/<[^>]+>/g,''))}">${esE(esPath(ES.J,txPath)||'')}</textarea></label>
${esBase()?`<label class="es-lab">${esT('c.frase','Frase de ambientación')}<input value="${esE(c.fl||'')}" data-f="${P}.fl" data-vacio maxlength="140"></label>`:''}
<div class="es-row"><span class="es-dim">${esT('c.copias','Copias en el mazo:')} <b id="es-copias">${esCopias(id,c)}</b></span><button class="es-b ic chico" data-es="copia" data-d="-1">−</button><button class="es-b ic chico" data-es="copia" data-d="1">+</button>
<span class="es-sp"></span><button class="es-b" data-es="duplicar">${esT('c.duplicar','Duplicar')}</button><button class="es-b rojo" data-es="borrar">${esT('c.borrar','Borrar carta')}</button></div></div>`;
}

ESTAB.cartas={
  nombre:esT('tab.cartas','Cartas'),
  html(){
    const f=esCF(),lista=esCartasDe(f),id=ES.sel.carta&&ES.J.cartas[ES.sel.carta]?ES.sel.carta:null,c=id&&ES.J.cartas[id];
    return`<aside class="es-col es-lista"><div class="es-chips">${Object.keys(ES.J.facciones).map(k=>`<button class="es-tg f${k}${k===f?' on':''}" style="--fc:${esE(ES.J.facciones[k].color)}" data-es="fac" data-k="${k}">${esE(esNombreFac(k))}</button>`).join('')}</div>
<div class="es-row"><input type="search" id="es-q" placeholder="${esT('buscar','Buscar…')}" value="${esE(ES.sel.q||'')}"><select id="es-tipo"><option value="">${esT('todos','Todos')}</option>${Object.entries(ES_TIPOS).map(([k,n])=>`<option value="${k}"${ES.sel.tipo===k?' selected':''}>${esE(n)}</option>`).join('')}</select></div>
<div class="es-scroll" data-keep-scroll="lista">${lista.map(([k,x])=>`<button class="es-it${k===id?' on':''}" data-es="sel" data-k="${k}"><span class="es-cost">${x.c|0}</span><span class="grow">${esE(esNombreCarta(x))}</span><small>${x.t==='ord'?esE(ES_TIPOS.ord):`${x.a|0}/${x.h|0}`}</small><small class="es-dim">×${esCopias(k,x)}</small></button>`).join('')||`<p class="es-dim">${esT('sinRes','Sin resultados.')}</p>`}</div>
<button class="es-b oro" data-es="nueva">+ ${esT('c.nueva','Nueva carta')}</button></aside>
<section class="es-col es-centro">${esEditorCarta(id)}</section>
<aside class="es-col es-prev">${c?`<div class="es-cardbox" id="es-cprev">${esCarta(id,c)}</div>
<div class="es-imgz" data-es-dropimg="cartas.${esE(id)}.img"><span>${esT('c.imgAyuda','Arrastra una imagen aquí')}</span><div class="es-row"><button class="es-b" data-es="galeria" data-path="cartas.${esE(id)}.img">${esT('c.imgElegir','Elegir del arte')}</button>
<label class="es-b"><input type="file" accept="image/*" data-es-subir="cartas.${esE(id)}.img" hidden>${esT('c.imgSubir','Subir')}</label></div></div>
<div class="es-langs">${ES.J.idiomas.filter(l=>l!==ES.lang).map(l=>`<div><small class="es-dim">${esE(esIdiomaNombre(l))}</small><b>${esE(esNombreCarta(c,l))}</b>${!['es','es_rio'].includes(l)&&!c.i18n?.[l]?.n?` <span class="es-falta">${esT('falta','sin traducir')}</span>`:''}</div>`).join('')}</div>`:''}</aside>`;
  },
  vivo(el){
    const id=ES.sel.carta,c=ES.J.cartas[id];if(!c)return;
    const p=document.getElementById('es-cprev');if(p)p.innerHTML=esCarta(id,c);
    const it=document.querySelector(`#estudio .es-it[data-k="${CSS.escape(id)}"] .grow`);if(it)it.textContent=esNombreCarta(c);
  },
  entrada(el){if(el.id==='es-q'){ES.sel.q=el.value;const pos=el.selectionStart;esBody();const q=document.getElementById('es-q');q.focus();q.setSelectionRange(pos,pos)}},
  cambio(el){
    if(el.id==='es-tipo'){ES.sel.tipo=el.value;esBody()}
    if(el.dataset.esFac){const id=el.dataset.esFac,nf=el.value;esHacer(J=>{const c=J.cartas[id],n=(J.mazos[c.f]||{})[id];if(n){delete J.mazos[c.f][id]}c.f=nf;
      (c.fx||[]).forEach(p=>{if(p.accion==='invocar'&&J.cartas[p.carta]?.f!==nf)p.carta=''})});ES.sel.fac=nf;esBody()}
  },
  acc:{
    fac:el=>{ES.sel.fac=el.dataset.k;ES.sel.carta=null;esBody()},
    sel:el=>{ES.sel.carta=el.dataset.k;esBody()},
    nueva:()=>{const f=esCF(),id=esIdNuevo(f);esHacer(J=>{J.cartas[id]={f,n:esT('c.sinNombre','Carta nueva'),t:'inf',c:2,a:2,h:2,op:1,fx:[]}});ES.sel.carta=id;esBody()},
    duplicar:()=>{const id=ES.sel.carta,c=ES.J.cartas[id];if(!c)return;const nid=esIdNuevo(c.f);esHacer(J=>{J.cartas[nid]={...esClon(c),n:(c.n+' '+esT('c.copia','(copia)')).slice(0,40)}});ES.sel.carta=nid;esBody()},
    borrar:()=>{const id=ES.sel.carta,c=ES.J.cartas[id];if(!c)return;
      esConfirmar(esT('c.borrarT','Borrar «')+esNombreCarta(c)+'»',esT('c.borrarX','También se quita de los mazos. Puedes deshacerlo con Ctrl+Z.'),esT('c.borrar','Borrar carta'),()=>{
        esHacer(J=>{delete J.cartas[id];Object.values(J.mazos).forEach(m=>delete m[id]);Object.values(J.cartas).forEach(x=>(x.fx||[]).forEach(p=>{if(p.carta===id)p.carta=''}))});ES.sel.carta=null;esBody()})},
    kw:el=>{const id=ES.sel.carta,k=el.dataset.k;esHacer(J=>{const c=J.cartas[id],s=new Set(c.kw||[]);s.has(k)?s.delete(k):s.add(k);c.kw=[...s];if(!c.kw.length)delete c.kw});esBody()},
    fxAgregar:()=>{const id=ES.sel.carta;esHacer(J=>{const c=J.cartas[id];(c.fx=c.fx||[]).push(esPiezaNueva(c))});esBody()},
    fxQuitar:el=>{const id=ES.sel.carta,i=+el.dataset.i;esHacer(J=>{const c=J.cartas[id];c.fx.splice(i,1);if(!c.fx.length)delete c.fx});esBody()},
    fxMover:el=>{const id=ES.sel.carta,i=+el.dataset.i,j=i+ +el.dataset.d;esHacer(J=>{const a=J.cartas[id].fx;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]]});esBody()},
    quitarClasico:el=>{const id=ES.sel.carta,k=el.dataset.k;esHacer(J=>{delete J.cartas[id][k];if(k==='e'){delete J.cartas[id].tg;delete J.cartas[id].txt}});esBody()},
    copia:el=>{const id=ES.sel.carta,c=ES.J.cartas[id],d=+el.dataset.d,max=ES.J.reglas.copias_max||3;
      esHacer(J=>{const m=J.mazos[c.f]=J.mazos[c.f]||{},n=Math.max(0,Math.min(max,(m[id]||0)+d));if(n)m[id]=n;else delete m[id]});esBody()},
  },
};
