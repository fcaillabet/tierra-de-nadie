/* ================= ESTUDIO: Reglas ================= */
const ES_REGLAS_TX={
  vida_bastion:['Vida del bastión','Con cuánta vida empieza cada bastión.'],vida_bastion_dificil:['Vida del bastión enemigo (difícil)','Vida de la IA en la dificultad más alta.'],
  vida_bastion_max:['Vida máxima del bastión','Hasta dónde pueden subirla las curas.'],suministro_max:['Suministro máximo por turnos','Tope que se alcanza ganando 1 por turno.'],
  suministro_tope:['Suministro máximo con cartas','Tope si además juegas cartas que suben el máximo.'],suministro_techo:['Suministro disponible máximo','Lo máximo que puedes tener en un turno, contando extras.'],
  mano_inicial:['Mano inicial','Cartas con las que empiezas.'],mano_inicial_ia:['Mano inicial de la IA',''],mano_inicial_ia_dificil:['Mano inicial de la IA (difícil)',''],
  mano_max:['Mano máxima','Si robas con la mano llena, la carta se quema.'],retaguardia_max:['Unidades en la retaguardia','Sin contar el bastión.'],
  primera_linea_max:['Unidades en primera línea',''],mazo_min:['Mínimo de cartas por mazo',''],mazo_max:['Máximo de cartas por mazo',''],copias_max:['Copias por carta','Cuántas veces puede repetirse una carta en un mazo.']};
ESTAB.reglas={
  nombre:esT('tab.reglas','Reglas'),
  html(){
    const R2=ES.J.reglas;
    const fila=k=>{const[d,mn,mx]=ES_REGLAS[k],[n,ay]=ES_REGLAS_TX[k]||[k,''];const v=R2[k]??d;
      return`<div class="es-regla${v!==d?' cam':''}"><div><b>${esT('r.'+k,n)}</b><small class="es-dim">${esE(ay)}${v!==d?` · ${esT('r.orig','original')}: ${d}`:''}</small></div>
<input type="range" min="${mn}" max="${mx}" value="${v}" data-t="n" data-f="reglas.${k}" data-rr><output id="es-ro-${k}">${v}</output></div>`};
    const g=(t,ks)=>`<section class="es-rg"><p class="es-ph">${esE(t)}</p>${ks.map(fila).join('')}</section>`;
    return`<div class="es-scroll es-reglas" data-keep-scroll="reglas">
${g(esT('r.g1','Bastión'),['vida_bastion','vida_bastion_dificil','vida_bastion_max'])}
${g(esT('r.g2','Suministros'),['suministro_max','suministro_tope','suministro_techo'])}
${g(esT('r.g3','Cartas en mano'),['mano_inicial','mano_inicial_ia','mano_inicial_ia_dificil','mano_max'])}
${g(esT('r.g4','Tablero'),['retaguardia_max','primera_linea_max'])}
${g(esT('r.g5','Mazos'),['mazo_min','mazo_max','copias_max'])}
<section class="es-rg"><p class="es-ph">${esT('r.g6','Otras')}</p><label class="es-regla"><div><b>${esT('r.fatiga','Fatiga')}</b><small class="es-dim">${esT('r.fatigaD','Sin mazo, cada robo daña a tu propio bastión (1, 2, 3…).')}</small></div><input type="checkbox" data-f="reglas.fatiga"${R2.fatiga!==false?' checked':''}></label>
<button class="es-b" data-es="reglasReset">${esT('r.reset','Volver a las reglas originales')}</button></section></div>`;
  },
  vivo(el){const m=/^reglas\.(\w+)$/.exec(el.dataset.f||'');if(m){const o=document.getElementById('es-ro-'+m[1]);if(o)o.textContent=el.value}},
  acc:{reglasReset:()=>{esHacer(J=>{J.reglas={...Object.fromEntries(Object.entries(ES_REGLAS).map(([k,v])=>[k,v[0]])),fatiga:true}});esBody()}},
};
