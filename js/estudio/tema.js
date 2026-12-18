/* ================= ESTUDIO: Tema ================= */
const ES_COLORES={oro:'Dorado (acentos)',sangre:'Sangre (alertas)',fondo:'Fondo',texto:'Texto'};
function esTemaPrev(){
  const T=ES.J.tema,fi=f=>`'${f}',serif`;
  return`<div class="es-tprev" style="--t-oro:${esE(T.oro)};--t-sangre:${esE(T.sangre)};--t-fondo:${esE(T.fondo)};--t-texto:${esE(T.texto)};--t-ft:${esE(fi(T.fuente_titulo))};--t-fx:${esE(fi(T.fuente_texto))}">
<div class="es-tmenu" style="background-image:linear-gradient(#0008,#000d),url('${esE(T.fondo_menu||'art/bg.webp')}')"><h1>${esE(esTx('titulo'))}</h1><p>${esE(esTx('lema'))}</p>
<button>${esE(esTx('jugar'))}</button><button class="alt">${esE(esTx('como'))}</button></div>
<div class="es-ttab" style="background-image:linear-gradient(#0006,#000b),url('${esE(T.fondo_tablero||'art/bg.webp')}')"><span>${esE(esTx('primera_linea'))}</span><i></i><b>${esE(esTx('btn_fin'))}</b></div>
<p class="es-ttx">${esT('t.muestra','Texto de ejemplo con la fuente de texto. Los acentos usan el dorado y las alertas el color sangre.')} <em>${esE(esTx('derrota'))}</em></p></div>`;
}
ESTAB.tema={
  nombre:esT('tab.tema','Tema'),
  html(){
    const T=ES.J.tema,extra=Object.keys(T).filter(k=>/^#[0-9a-f]{3,8}$/i.test(T[k])&&!ES_COLORES[k]);
    const col=k=>`<label class="es-lab es-col1"><span>${esE(ES_COLORES[k]||k)}</span><span class="es-row"><input type="color" value="${esE(T[k])}" data-f="tema.${k}"><input class="es-mono" value="${esE(T[k])}" data-es-hex="${k}" maxlength="7" size="8"></span></label>`;
    const fuente=k=>`<label class="es-lab">${k==='fuente_titulo'?esT('t.ftit','Fuente de títulos'):esT('t.ftx','Fuente de texto')}<select data-f="tema.${k}" data-rr>${ES_FUENTES.map(f=>`<option${T[k]===f?' selected':''} style="font-family:'${f}'">${f}</option>`).join('')}</select></label>`;
    const fondo=(k,n)=>`<div class="es-imgmini" data-es-dropimg="tema.${k}"><i style="background-image:url('${esE(T[k]||'art/bg.webp')}')"></i><span>${esE(n)}</span><button class="es-b chico" data-es="galeria" data-path="tema.${k}">${esT('cambiar','Cambiar')}</button></div>`;
    return`<aside class="es-col es-lista"><p class="es-ph">${esT('t.colores','Colores')}</p>${Object.keys(ES_COLORES).map(col).join('')}${extra.map(col).join('')}
<p class="es-ph">${esT('t.fuentes','Fuentes')}</p>${fuente('fuente_titulo')}${fuente('fuente_texto')}
<p class="es-ph">${esT('t.fondos','Fondos')}</p><div class="es-row">${fondo('fondo_menu',esT('t.fmenu','Menú'))}${fondo('fondo_tablero',esT('t.ftab','Tablero'))}</div>
<button class="es-b" data-es="temaReset">${esT('t.reset','Volver al tema original')}</button></aside>
<section class="es-col es-centro" id="es-tprev">${esTemaPrev()}</section>`;
  },
  vivo(el){const p=document.getElementById('es-tprev');if(p)p.innerHTML=esTemaPrev();const m=/^tema\.(\w+)$/.exec(el.dataset.f||'');if(m){const h=document.querySelector(`#estudio [data-es-hex="${m[1]}"]`);if(h&&el.type==='color')h.value=el.value}},
  entrada(el){if(el.dataset.esHex){const v=el.value.trim();if(/^#[0-9a-f]{6}$/i.test(v)){esHacer(J=>{J.tema[el.dataset.esHex]=v.toLowerCase()},'tema.'+el.dataset.esHex);const c=el.parentNode.querySelector('input[type=color]');if(c)c.value=v;const p=document.getElementById('es-tprev');if(p)p.innerHTML=esTemaPrev()}}},
  acc:{temaReset:()=>{esHacer(J=>{J.tema={...ES_TEMA}});esBody()}},
};
