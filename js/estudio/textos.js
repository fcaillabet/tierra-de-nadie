/* ================= ESTUDIO: Textos ================= */
// Todas las claves de texto del juego, una columna por idioma. Vacío = se usa el texto de fábrica (se ve en gris).
function esClavesTexto(){
  const s=new Set();
  if(typeof I18N!=='undefined')Object.values(I18N).forEach(o=>Object.keys(o||{}).forEach(k=>s.add(k)));
  Object.values(ES.J.textos).forEach(o=>Object.keys(o||{}).forEach(k=>s.add(k)));
  return[...s].filter(k=>!k.startsWith('estudio.')).sort();
}
// Español neutro hereda del rioplatense cuando el texto es igual; los demás idiomas necesitan su propia traducción.
const esFabrica=(k,l)=>{if(typeof I18N==='undefined')return undefined;return l==='es'?(I18N.es?.[k]??ES.J.textos.es_rio?.[k]??I18N.es_rio?.[k]):I18N[l]?.[k]};
const esFalta=(k,l)=>l!=='es_rio'&&!(ES.J.textos[l]?.[k])&&esFabrica(k,l)==null;
ESTAB.textos={
  nombre:esT('tab.textos','Textos'),
  html(){
    const ls=ES.J.idiomas,q=(ES.sel.qt||'').toLowerCase(),solo=!!ES.sel.faltan;
    const claves=esClavesTexto().filter(k=>(!q||k.toLowerCase().includes(q)||ls.some(l=>String(esTx(k,l)).toLowerCase().includes(q)))&&(!solo||esFalta(k,ES.lang)));
    const nf=esClavesTexto().filter(k=>esFalta(k,ES.lang)).length;
    const MAX=250,vis=claves.slice(0,MAX);
    return`<div class="es-textos"><div class="es-row"><input type="search" id="es-qt" class="grow" placeholder="${esT('tx.buscar','Buscar por clave o texto…')}" value="${esE(ES.sel.qt||'')}">
<label class="es-chk"><input type="checkbox" id="es-faltan"${solo?' checked':''}> ${esT('tx.faltan','Solo faltantes en')} ${esE(esIdiomaNombre(ES.lang))} (${nf})</label>
<button class="es-b" data-es="txNueva">+ ${esT('tx.nueva','Nueva clave')}</button></div>
<p class="es-dim">${esT('tx.ayuda','Lo que escribas pisa el texto de fábrica (en gris). Puedes usar <b>negrita</b> con etiquetas b y variables como {n}.')}</p>
<div class="es-scroll" data-keep-scroll="textos"><table class="es-tabla es-ttx"><thead><tr><th>${esT('tx.clave','Clave')}</th>${ls.map(l=>`<th class="${l===ES.lang?'on':''}">${esE(esIdiomaNombre(l))}</th>`).join('')}</tr></thead><tbody>
${vis.map(k=>`<tr><td class="es-mono">${esE(k)}</td>${ls.map(l=>{const v=ES.J.textos[l]?.[k]??'',fab=esFabrica(k,l);
  return`<td class="${esFalta(k,l)?'falta':''}${l===ES.lang?' on':''}"><textarea rows="1" maxlength="300" data-f="textos.${l}.${k}" data-vacio placeholder="${esE(fab??(esFalta(k,l)?esT('tx.sin','Sin traducir'):''))}">${esE(v)}</textarea></td>`}).join('')}</tr>`).join('')}
</tbody></table>${claves.length>MAX?`<p class="es-dim">${esT('tx.mas','Hay más resultados: afina la búsqueda.')} (${claves.length})</p>`:''}</div></div>`;
  },
  entrada(el){if(el.id==='es-qt'){ES.sel.qt=el.value;const p=el.selectionStart;esBody();const q=document.getElementById('es-qt');q.focus();q.setSelectionRange(p,p)}},
  cambio(el){if(el.id==='es-faltan'){ES.sel.faltan=el.checked;esBody()}},
  vivo(el){const td=el.closest('td');if(td){const m=/^textos\.(\w+)\.(.+)$/.exec(el.dataset.f);if(m)td.classList.toggle('falta',esFalta(m[2],m[1]))}},
  acc:{txNueva:()=>{esModal(`<h3>${esT('tx.nueva','Nueva clave')}</h3><label class="es-lab">${esT('tx.clave','Clave')}<input id="es-nk" class="es-mono" maxlength="40" placeholder="ej: mi_texto"></label>
<div class="es-row end"><button class="es-b" data-es="cerrarModal">${esT('cancelar','Cancelar')}</button><button class="es-b oro" data-es="txCrear">${esT('crear','Crear')}</button></div>`)},
    txCrear:()=>{const k=(document.getElementById('es-nk')?.value||'').trim().toLowerCase().replace(/[^a-z0-9_]/g,'_');if(!k)return;esCerrarModal();
      esHacer(J=>{J.textos[ES.lang][k]=J.textos[ES.lang][k]||'…'});ES.sel.qt=k;ES.sel.faltan=false;esBody()}},
};
