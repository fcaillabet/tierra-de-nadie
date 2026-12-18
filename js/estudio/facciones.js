/* ================= ESTUDIO: Facciones ================= */
ESTAB.facciones={
  nombre:esT('tab.facciones','Facciones'),
  html(){
    return`<div class="es-scroll es-facs" data-keep-scroll="facs">${Object.entries(ES.J.facciones).map(([k,x])=>{
      const P=`facciones.${k}`,nom=esCampoLang(P,'nombre'),des=esCampoLang(P,'descripcion');
      const ph=(p,b)=>esBase()?'':`placeholder="${esE(b||'')}" data-vacio`;
      return`<article class="es-fac" style="--fc:${esE(x.color||'#dcb050')}">
<div class="es-facp" style="background-image:linear-gradient(#0000 30%,#000e),url('${esE(x.img_portada||'')}')"><b id="es-fn-${k}">${esE(esNombreFac(k))}</b><small>${esE(x.bastion||'')}</small></div>
<div class="es-facf"><div class="es-row"><label class="es-lab grow">${esT('f.nombre','Nombre')}<input value="${esE(esPath(ES.J,nom)||'')}" data-f="${nom}" maxlength="40" ${ph(nom,x.nombre)}></label>
<label class="es-lab">${esT('f.color','Color')}<input type="color" value="${esE(x.color||'#dcb050')}" data-f="${P}.color" data-rr></label><span class="es-mono es-dim">${esE(k)}</span></div>
<label class="es-lab">${esT('f.desc','Descripción')}<textarea rows="2" maxlength="200" data-f="${des}" ${ph(des,x.descripcion)}>${esE(esPath(ES.J,des)||'')}</textarea></label>
${esBase()?`<label class="es-lab">${esT('f.bastion','Nombre del bastión')}<input value="${esE(x.bastion||'')}" data-f="${P}.bastion" maxlength="40"></label>`:''}
<div class="es-row"><div class="es-imgmini" data-es-dropimg="${P}.img_portada"><i style="background-image:url('${esE(x.img_portada||'')}')"></i><button class="es-b chico" data-es="galeria" data-path="${P}.img_portada">${esT('f.portada','Portada')}</button></div>
<div class="es-imgmini" data-es-dropimg="${P}.img_bastion"><i style="background-image:url('${esE(x.img_bastion||'')}')"></i><button class="es-b chico" data-es="galeria" data-path="${P}.img_bastion">${esT('f.imgBastion','Imagen del bastión')}</button></div>
<span class="es-dim">${Object.values(ES.J.cartas).filter(c=>c.f===k).length} ${esT('f.cartas','cartas')} · ${esMazoTotal(k)} ${esT('f.enMazo','en el mazo')}</span></div></div></article>`}).join('')}</div>`;
  },
  vivo(el){const m=/^facciones\.(\w+)\./.exec(el.dataset.f||'');if(m){const b=document.getElementById('es-fn-'+m[1]);if(b)b.textContent=esNombreFac(m[1])}},
};
