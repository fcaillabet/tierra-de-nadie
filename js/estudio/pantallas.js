/* ================= ESTUDIO: Pantallas ================= */
// Cada pantalla tiene zonas (izquierda, derecha, ocultos). Los bloques se arrastran entre zonas y se reordenan.
// Los textos de cada bloque se editan haciendo clic sobre ellos (se guardan en textos[idioma]).
const ES_BLOQ_TX={inicio:{titulo:['titulo','lema'],menu:['jugar','mazos','como'],perfil:['invitado','entrar_google'],campana:['campana','victorias','derrotas'],novedades:['novedades_t','novedades']},
  juego:{turno:['turno','btn_fin'],frente:['primera_linea','fl_nadie'],fuerza:['fuerza','r_unidades','r_ataque'],vista:['pv_hint'],consejo:['consejo','tip_gasta'],parte:['parte']}};
const ES_ZONAS={izquierda:'Izquierda',derecha:'Derecha',ocultos:'Ocultos'};

function esBloque(p,id,z){
  const keys=ES_BLOQ_TX[p]?.[id]||[];
  const txt=keys.map((k,i)=>{const v=esTx(k);const html=/<[a-z]/i.test(v);
    return html?`<div class="es-btx es-html" title="${esT('p.enTextos','Este texto tiene formato: edítalo en la pestaña Textos')}">${v.replace(/<(?!\/?(b|i|li|br)\b)[^>]*>/gi,'')}</div>`
      :`<div class="es-btx${i?'':' t1'}" contenteditable="plaintext-only" spellcheck="false" data-txt="${esE(k)}" title="${esT('p.clic','Haz clic para editar')}">${esE(v||k)}</div>`}).join('');
  const zs=Object.keys(ES_ZONAS).filter(x=>x!==z);
  return`<div class="es-bloque" draggable="true" data-drag="bloque" data-v="${esE(id)}" data-de="${z}"><div class="es-bh"><span class="es-asa" title="${esT('p.arrastra','Arrastra para mover')}">⠿</span><b>${esE(ES_BLOQUES[p][id])}</b><span class="es-sp"></span>
${zs.map(x=>`<button class="es-b ic chico" data-es="mover" data-id="${esE(id)}" data-z="${x}" title="${esT('p.mover','Mover a')} ${esE(ES_ZONAS[x])}">${x==='izquierda'?'◂':x==='derecha'?'▸':'✕'}</button>`).join('')}</div>${txt}</div>`;
}
ESTAB.pantallas={
  nombre:esT('tab.pantallas','Pantallas'),
  html(){
    const p=ES.sel.pant||'inicio',L=ES.J.layout[p],T=ES.J.tema;
    const zona=z=>`<div class="es-zona es-z-${z}" data-drop="zona" data-z="${z}"><p class="es-zt">${esE(ES_ZONAS[z])}</p>${L[z].map(id=>esBloque(p,id,z)).join('')}${L[z].length?'':`<div class="es-zvac">${esT('p.suelta','Suelta bloques aquí')}</div>`}</div>`;
    const centro=p==='inicio'?`<div class="es-mcen" style="background-image:linear-gradient(#0007,#000c),url('${esE(T.fondo_menu||'art/bg.webp')}')"><span>${esT('p.cenInicio','Fondo del menú')}</span></div>`
      :`<div class="es-mcen tablero" style="background-image:linear-gradient(#0005,#0009),url('${esE(T.fondo_tablero||'art/bg.webp')}')"><i></i><i class="fl"></i><i></i><span>${esT('p.cenJuego','Tablero')}</span></div>`;
    return`<div class="es-pant"><div class="es-row"><div class="es-chips">${['inicio','juego'].map(x=>`<button class="es-tg${x===p?' on':''}" data-es="pant" data-k="${x}">${x==='inicio'?esT('p.inicio','Pantalla de inicio'):esT('p.juego','Partida')}</button>`).join('')}</div>
<span class="es-dim grow">${esT('p.ayuda','Arrastra los bloques entre zonas para ubicarlos. Haz clic en un texto para cambiarlo (idioma:')} ${esE(esIdiomaNombre(ES.lang))}).</span>
<button class="es-b" data-es="pantReset">${esT('p.reset','Ubicación original')}</button></div>
<div class="es-mock">${zona('izquierda')}${centro}${zona('derecha')}</div>${zona('ocultos')}</div>`;
  },
  sobre(z,ev){// marca dónde va a caer el bloque
    if(ES.drag?.tipo!=='bloque')return;
    z.querySelectorAll('.es-hueco').forEach(x=>x.remove());
    const h=document.createElement('div');h.className='es-hueco';
    const sig=[...z.querySelectorAll('.es-bloque:not(.es-arr)')].find(b=>{const r=b.getBoundingClientRect();return ev.clientY<r.top+r.height/2});
    sig?z.insertBefore(h,sig):z.appendChild(h);
  },
  soltar(d,z,ev){
    if(d.tipo!=='bloque')return;const p=ES.sel.pant||'inicio',dest=z.dataset.z;
    const ids=[...z.querySelectorAll('.es-bloque:not(.es-arr),.es-hueco')].map(b=>b.classList.contains('es-hueco')?'#':b.dataset.v);
    let pos=ids.indexOf('#');if(pos<0)pos=ids.length;
    esHacer(J=>{const L=J.layout[p];for(const k of Object.keys(L))L[k]=L[k].filter(x=>x!==d.v);
      const ant=ids.slice(0,pos).filter(x=>x!==d.v&&x!=='#');L[dest].splice(ant.length,0,d.v)});
    esBody();
  },
  textoEditado(el){
    const k=el.dataset.txt,v=el.textContent.replace(/\s+/g,' ').trim().slice(0,300);
    if(v===esTx(k))return;
    esHacer(J=>{if(v)J.textos[ES.lang][k]=v;else delete J.textos[ES.lang][k]});esBody();
  },
  acc:{
    pant:el=>{ES.sel.pant=el.dataset.k;esBody()},
    mover:el=>{const p=ES.sel.pant||'inicio',id=el.dataset.id,z=el.dataset.z;esHacer(J=>{const L=J.layout[p];for(const k of Object.keys(L))L[k]=L[k].filter(x=>x!==id);L[z].push(id)});esBody()},
    pantReset:()=>{const p=ES.sel.pant||'inicio';esHacer(J=>{J.layout[p]=esClon(ES_LAYOUT[p])});esBody()},
  },
};
