/* ================= ESTUDIO: Mazos ================= */
function esMazoTotal(f){return Object.values(ES.J.mazos[f]||{}).reduce((a,b)=>a+b,0)}
function esMazoCambiar(f,id,d){
  const max=ES.J.reglas.copias_max||3;
  esHacer(J=>{const m=J.mazos[f]=J.mazos[f]||{},n=Math.max(0,Math.min(max,(m[id]||0)+d));if(n)m[id]=n;else delete m[id]});
}
ESTAB.mazos={
  nombre:esT('tab.mazos','Mazos'),
  html(){
    const f=esCF(),R2=ES.J.reglas,m=ES.J.mazos[f]||{},tot=esMazoTotal(f),ok=tot>=R2.mazo_min&&tot<=R2.mazo_max;
    const cartas=Object.entries(ES.J.cartas).filter(([,c])=>c.f===f).sort((a,b)=>(a[1].c-b[1].c)||esNombreCarta(a[1]).localeCompare(esNombreCarta(b[1])));
    const q=(ES.sel.qm||'').toLowerCase(),pool=cartas.filter(([id,c])=>!q||esNombreCarta(c).toLowerCase().includes(q));
    const curva=Array(11).fill(0);let uni=0,ord=0;for(const[id,n]of Object.entries(m)){const c=ES.J.cartas[id];if(!c)continue;curva[Math.min(10,c.c|0)]+=n;c.t==='ord'?ord+=n:uni+=n}
    const mx=Math.max(1,...curva);
    const enMazo=cartas.filter(([id])=>m[id]);
    return`<aside class="es-col es-lista"><div class="es-chips">${Object.keys(ES.J.facciones).map(k=>`<button class="es-tg${k===f?' on':''}" style="--fc:${esE(ES.J.facciones[k].color)}" data-es="fac" data-k="${k}">${esE(esNombreFac(k))}</button>`).join('')}</div>
<p class="es-ph">${esT('m.pool','Cartas disponibles')}</p><input type="search" id="es-qm" placeholder="${esT('buscar','Buscar…')}" value="${esE(ES.sel.qm||'')}">
<div class="es-scroll es-pool" data-drop="pool" data-keep-scroll="pool">${pool.map(([id,c])=>`<div class="es-it" draggable="true" data-drag="carta" data-v="${esE(id)}" data-de="pool" data-es-dbl="sumar" data-k="${esE(id)}" title="${esT('m.ayudaPool','Arrastra al mazo o haz doble clic')}"><span class="es-cost">${c.c|0}</span><span class="grow">${esE(esNombreCarta(c))}</span><small>${c.t==='ord'?esE(ES_TIPOS.ord):`${c.a|0}/${c.h|0}`}</small><small class="es-dim">×${m[id]||0}</small></div>`).join('')}</div></aside>
<section class="es-col es-centro"><div class="es-row"><h3 class="grow">${esT('m.mazo','Mazo de')} ${esE(esNombreFac(f))}</h3>
<span class="es-cont ${ok?'ok':'mal'}">${tot} <small>/ ${R2.mazo_min}–${R2.mazo_max}</small></span></div>
<p class="es-dim">${esT('m.ayuda','Arrastra cartas desde la izquierda para sumarlas. Arrastra una carta del mazo afuera para quitar una copia. Máximo')} ${R2.copias_max} ${esT('m.copias','copias por carta.')}</p>
<div class="es-scroll es-mazo" data-drop="mazo" data-keep-scroll="mazo">${enMazo.map(([id,c])=>`<div class="es-mc" draggable="true" data-drag="carta" data-v="${esE(id)}" data-de="mazo">${esCarta(id,c,{clase:'mini'})}
<div class="es-mcb"><button class="es-b ic chico" data-es="menos" data-k="${esE(id)}">−</button><b>×${m[id]}</b><button class="es-b ic chico" data-es="mas" data-k="${esE(id)}"${m[id]>=R2.copias_max?' disabled':''}>+</button></div></div>`).join('')||`<div class="es-vacio">${esT('m.vacio','El mazo está vacío. Arrastra cartas aquí.')}</div>`}</div></section>
<aside class="es-col es-prev"><p class="es-ph">${esT('m.curva','Curva de costo')}</p><div class="es-curva">${curva.map((n,i)=>`<div><i style="height:${n/mx*100}%"></i><b>${n||''}</b><small>${i===10?'10+':i}</small></div>`).join('')}</div>
<dl class="es-dl"><dt>${esT('m.unidades','Unidades')}</dt><dd>${uni}</dd><dt>${esT('m.ordenes','Órdenes')}</dt><dd>${ord}</dd><dt>${esT('m.distintas','Cartas distintas')}</dt><dd>${enMazo.length}</dd>
<dt>${esT('m.medio','Costo medio')}</dt><dd>${tot?(curva.reduce((a,n,i)=>a+n*i,0)/tot).toFixed(1):'—'}</dd></dl>
${ok?'':`<p class="es-mal">${tot<R2.mazo_min?esT('m.faltan','Faltan')+' '+(R2.mazo_min-tot):esT('m.sobran','Sobran')+' '+(tot-R2.mazo_max)} ${esT('m.cartas','cartas para que el mazo sea válido.')}</p>`}</aside>`;
  },
  entrada(el){if(el.id==='es-qm'){ES.sel.qm=el.value;const p=el.selectionStart;esBody();const q=document.getElementById('es-qm');q.focus();q.setSelectionRange(p,p)}},
  soltar(d,z){
    if(d.tipo!=='carta')return;const f=esCF();
    if(z.dataset.drop==='mazo'&&d.de==='pool')esMazoCambiar(f,d.v,1);
    else if(z.dataset.drop==='pool'&&d.de==='mazo')esMazoCambiar(f,d.v,-1);
    else return;esBody();
  },
  acc:{
    fac:el=>{ES.sel.fac=el.dataset.k;esBody()},
    mas:el=>{esMazoCambiar(esCF(),el.dataset.k,1);esBody()},
    menos:el=>{esMazoCambiar(esCF(),el.dataset.k,-1);esBody()},
    sumar:el=>{esMazoCambiar(esCF(),el.dataset.k,1);esBody()},
  },
};
