/* ================= WIKI: MODO ESTUDIO (páginas) ================= */
// Escribe directo en Supabase con la sesión del editor. Sin IA.
const WK_BORR='tdn-wiki-borrador:';
function wkNuevaEd(p,nueva){
  return{nueva:!!nueva,orig:nueva?null:p.slug,sucio:false,
    f:{slug:p.slug||'',titulo:p.titulo||'',categoria:p.categoria||'Lore',resumen:p.resumen||'',imagen:p.imagen||'',orden:p.orden||0,oculta:!!p.oculta,contenido:p.contenido||''}};
}
function wkAccionEditor(ac,b){
  if(ac==='nueva'||ac==='crear-esta'){
    if(WK.modo!=='leer'&&!wkDescartarCambios())return;
    const s=ac==='crear-esta'?WK.slug:'';
    WK.ed=wkNuevaEd({slug:s,titulo:s?s.replace(/-/g,' ').replace(/^./,c=>c.toUpperCase()):'',categoria:wkPagina(WK.slug)?.categoria||'Lore',contenido:''},true);
    WK.modo='editar';wkRender();return;
  }
  if(ac==='editar'){
    const p=wkPagina(WK.slug);if(!p){wkAccionEditor('crear-esta');return}
    WK.ed=wkNuevaEd(p,!WK.db[p.slug]);WK.ed.auto=!!p.auto&&!WK.db[p.slug];
    const bd=wkBorradorLeer(p.slug);
    WK.modo='editar';wkRender();
    if(bd&&bd.contenido!==p.contenido)wkConfirmar(wkT('borrador_q','Hay un borrador sin guardar de esta página. ¿Quieres recuperarlo?'),wkT('recuperar','Recuperar'),()=>{Object.assign(WK.ed.f,bd);WK.ed.sucio=true;wkRender()});
    return;
  }
  if(ac==='historial')return wkHistorial(WK.slug);
  if(ac==='categorias')return wkGestionCategorias();
  if(!WK.ed)return;
  if(ac==='ed-guardar')return wkGuardar();
  if(ac==='ed-cancelar')return wkCancelar();
  if(ac==='ed-borrar')return wkBorrar();
  if(ac==='ed-img')return wkGaleria(u=>{WK.ed.f.imagen=u;WK.ed.sucio=true;wkRender()});
  if(ac==='ed-img-q'){WK.ed.f.imagen='';WK.ed.sucio=true;wkRender();return}
  if(ac==='ed-auto'){WK.ed.f.contenido=wkAuto(WK.ed.orig||WK.slug)?.contenido||'';WK.ed.sucio=true;wkRender();return}
  if(ac.startsWith('md-'))return wkHerramienta(ac.slice(3));
}
function wkEditorHTML(){
  const E=WK.ed,f=E.f,cats=wkCategorias();
  const hb=(k,t,tt)=>`<button class="wk-b chico" data-wa="md-${k}" title="${tt||t}">${t}</button>`;
  return`<div class="wk-ed">
<div class="wk-ed-top"><h3>${E.nueva?wkT('nueva','Nueva página'):wkT('editando','Editando')}: ${wkE(f.titulo||'…')}</h3>${E.auto?`<small class="wk-dim">${wkT('auto_ed','Esta página es automática. Al guardar, tu versión la reemplaza. Si la borras, vuelve la automática.')}</small>`:''}<span class="wk-sp"></span>
<span class="wk-estado${E.sucio?' sucio':''}">${E.sucio?wkT('sin_guardar','Sin guardar'):wkT('sin_cambios','Sin cambios')}</span>
${!E.nueva||E.auto?'':''}${(!E.nueva&&WK.db[E.orig])?`<button class="wk-b rojo" data-wa="ed-borrar">${wkT('borrar','Borrar')}</button>`:''}
<button class="wk-b" data-wa="ed-cancelar">${wkT('cancelar','Cancelar')}</button><button class="wk-b oro" data-wa="ed-guardar">${wkT('guardar','Guardar')} <small>Ctrl+S</small></button></div>
<div class="wk-ed-meta">
<label class="wk-f"><span>${wkT('f.titulo','Título')}</span><input data-wf="titulo" value="${wkE(f.titulo)}" maxlength="120"></label>
<label class="wk-f"><span>${wkT('f.slug','Dirección (#wiki/…)')}</span><input data-wf="slug" value="${wkE(f.slug)}" maxlength="60" placeholder="${wkE(wkSlugDe(f.titulo)||'mi-pagina')}"></label>
<label class="wk-f"><span>${wkT('f.cat','Categoría')}</span><input data-wf="categoria" list="wk-cats" value="${wkE(f.categoria)}" maxlength="60"><datalist id="wk-cats">${cats.map(c=>`<option value="${wkE(c)}">`).join('')}</datalist></label>
<label class="wk-f n"><span>${wkT('f.orden','Orden')}</span><input type="number" data-wf="orden" value="${f.orden}" min="-999" max="9999"></label>
<label class="wk-f chk"><input type="checkbox" data-wf="oculta"${f.oculta?' checked':''}><span>${wkT('f.oculta','Oculta (solo editores)')}</span></label>
<label class="wk-f ancho"><span>${wkT('f.resumen','Resumen (aparece en el recuadro y en la búsqueda)')}</span><input data-wf="resumen" value="${wkE(f.resumen)}" maxlength="400"></label>
<div class="wk-f"><span>${wkT('f.imagen','Imagen principal')}</span><span class="wk-row"><span class="wk-mini" style="background-image:${wkImgOk(f.imagen)?`url(${wkE(f.imagen)})`:'none'}"></span><button class="wk-b chico" data-wa="ed-img">${wkT('elegir','Elegir')}</button>${f.imagen?`<button class="wk-b chico" data-wa="ed-img-q">✕</button>`:''}</span></div>
</div>
<div class="wk-herr">${hb('h2','T₂',wkT('h.titulo','Título de sección'))}${hb('h3','T₃',wkT('h.sub','Subtítulo'))}${hb('b','<b>N</b>',wkT('h.neg','Negrita'))}${hb('i','<i>C</i>',wkT('h.cur','Cursiva'))}${hb('ul','• ',wkT('h.lista','Lista'))}${hb('ol','1.',wkT('h.num','Lista numerada'))}${hb('quote','❝',wkT('h.cita','Cita'))}${hb('table','▦',wkT('h.tabla','Tabla'))}${hb('hr','―',wkT('h.sep','Separador'))}
${hb('link','🔗 '+wkT('h.enlace','Enlace'))}${hb('carta','🂠 '+wkT('h.carta','Carta'))}${hb('faccion','⚑ '+wkT('h.faccion','Facción'))}${hb('cartas','☰ '+wkT('h.tcartas','Tabla de cartas'))}${hb('img','🖼 '+wkT('h.img','Imagen'))}
${E.auto||wkAuto(E.orig||'')?hb('auto','↺ '+wkT('h.auto','Texto automático')):''}<span class="wk-sp"></span><small class="wk-dim">${wkT('ayuda_md','**negrita**, *cursiva*, [[pagina|texto]], {{carta:id}}')}</small></div>
<div class="wk-ed-cuerpo"><textarea class="wk-ed-tx" data-wf="contenido" spellcheck="true">${wkE(f.contenido)}</textarea><div class="wk-ed-prev wk-pag${WK.cfg.capitular?' cap':''}"></div></div>
</div>`;
}
function wkEditorMontar(){wkPrevia()}
function wkPrevia(){const pv=document.querySelector('#wiki .wk-ed-prev');if(!pv)return;const f=WK.ed.f;pv.innerHTML=`${/^\s*#\s/.test(f.contenido)?'':`<h1>${wkE(f.titulo)}</h1>`}<div class="wk-md">${wkMarkdown(f.contenido)}</div>`}
function wkInputEditor(e){
  const t=e.target,k=t.dataset.wf;if(!k||!WK.ed)return;
  WK.ed.f[k]=t.type==='checkbox'?t.checked:t.type==='number'?Number(t.value)||0:t.value;
  WK.ed.sucio=true;const st=document.querySelector('#wiki .wk-ed-top .wk-estado');if(st){st.textContent=wkT('sin_guardar','Sin guardar');st.classList.add('sucio')}
  if(k==='contenido'||k==='titulo'){clearTimeout(wkInputEditor.t);wkInputEditor.t=setTimeout(wkPrevia,120)}
  clearTimeout(wkInputEditor.b);wkInputEditor.b=setTimeout(()=>wkBorradorGuardar(),600);
}
function wkChangeEditor(e){if(e.target.dataset.wf==='oculta')wkInputEditor(e)}
const wkBorrKey=()=>WK_BORR+(WK.ed.orig||'nueva');
function wkBorradorGuardar(){try{localStorage.setItem(wkBorrKey(),JSON.stringify(WK.ed.f))}catch(e){}}
function wkBorradorLeer(s){try{return JSON.parse(localStorage.getItem(WK_BORR+s)||'null')}catch(e){return null}}
function wkBorradorBorrar(){try{localStorage.removeItem(wkBorrKey())}catch(e){}}
function wkDescartarCambios(){
  if(WK.modo==='apariencia'&&WK_AP.sucio){wkAviso(wkT('guarda_ap','Guarda o cancela los cambios de apariencia primero.'),1);return false}
  if(WK.modo==='editar'&&WK.ed?.sucio){wkAviso(wkT('guarda_ed','Guarda o cancela los cambios de la página primero.'),1);return false}
  if(WK.modo==='apariencia'){WK.cfg=WK.cfgPrev||WK.cfg;WK.cfgPrev=null;wkAplicarTema()}
  return true;
}
function wkCancelar(){
  if(WK.ed?.sucio)return wkConfirmar(wkT('descartar_q','¿Descartar los cambios sin guardar?'),wkT('descartar','Descartar'),()=>{wkBorradorBorrar();WK.ed=null;WK.modo='leer';wkRender()},1);
  WK.ed=null;WK.modo='leer';wkRender();
}
async function wkGuardar(){
  const E=WK.ed,f=E.f;if(!E)return;
  const slug=wkSlugDe(f.slug||f.titulo);
  if(!f.titulo.trim())return wkAviso(wkT('e.titulo','La página necesita un título.'),1);
  if(!wkSlugOk(slug))return wkAviso(wkT('e.slug','La dirección solo puede tener letras, números y guiones.'),1);
  if(f.contenido.length>60000)return wkAviso(wkT('e.largo','El texto es demasiado largo (máximo 60.000 caracteres).'),1);
  const renombre=E.orig&&WK.db[E.orig]&&slug!==E.orig;
  if((E.nueva||renombre)&&WK.db[slug])return wkAviso(wkT('e.existe','Ya existe una página con esa dirección.'),1);
  const fila={slug,titulo:f.titulo.trim().slice(0,120),categoria:(f.categoria||'Lore').trim().slice(0,60)||'Lore',resumen:f.resumen.slice(0,400),imagen:wkImgOk(f.imagen)||'',orden:Math.max(-999,Math.min(9999,Math.round(f.orden||0))),oculta:!!f.oculta,contenido:f.contenido};
  const{data,error}=await ACC.sb.from('wiki_paginas').upsert(fila).select().single();
  if(error)return wkAviso(wkT('err_guardar','No se pudo guardar: ')+(error.message||''),1);
  if(renombre){
    const r2=await ACC.sb.from('wiki_paginas').delete().eq('slug',E.orig);
    if(!r2.error){delete WK.db[E.orig];wkAviso(wkT('renombrada','Página renombrada. Revisa los enlaces que apuntaban a la dirección anterior.'))}
  }
  wkBorradorBorrar();WK.db[slug]=data||fila;WK.ed=null;WK.modo='leer';
  wkAviso(wkT('guardada','Página guardada.'));wkIr(slug);
}
function wkBorrar(){
  const s=WK.ed.orig,auto=!!wkAuto(s);
  wkConfirmar(auto?wkT('borrar_auto','¿Borrar tu versión? Volverá a verse la página automática.'):wkT('borrar_q','¿Borrar «{t}»? Queda guardada en el historial y se puede restaurar.',{t:wkE(WK.db[s]?.titulo||s)}),wkT('borrar','Borrar'),async()=>{
    const{error}=await ACC.sb.from('wiki_paginas').delete().eq('slug',s);
    if(error)return wkAviso(wkT('err_borrar','No se pudo borrar: ')+(error.message||''),1);
    delete WK.db[s];wkBorradorBorrar();WK.ed=null;WK.modo='leer';wkAviso(wkT('borrada','Página borrada.'));wkIr(auto?s:'portada');
  },1);
}

/* ---------- herramientas del texto ---------- */
function wkInsertar(antes,despues='',linea){
  const t=document.querySelector('#wiki .wk-ed-tx');if(!t)return;
  let a=t.selectionStart,b=t.selectionEnd,v=t.value,sel=v.slice(a,b);
  if(linea){const ini=v.lastIndexOf('\n',a-1)+1;a=ini;sel=v.slice(a,b)}
  const nuevo=linea?sel.split('\n').map((l,i)=>antes.replace('#',String(i+1))+l).join('\n')||antes.replace('#','1'):antes+sel+despues;
  t.value=v.slice(0,a)+nuevo+v.slice(b);t.focus();
  const p=a+(sel||linea?nuevo.length:antes.length);t.setSelectionRange(p,p);
  t.dispatchEvent(new Event('input',{bubbles:true}));
}
function wkBloque(txt){wkInsertar('\n'+txt+'\n')}
function wkHerramienta(k){
  if(k==='h2')return wkInsertar('## ','',1);
  if(k==='h3')return wkInsertar('### ','',1);
  if(k==='b')return wkInsertar('**','**');
  if(k==='i')return wkInsertar('*','*');
  if(k==='ul')return wkInsertar('- ','',1);
  if(k==='ol')return wkInsertar('#. ','',1);
  if(k==='quote')return wkInsertar('> ','',1);
  if(k==='hr')return wkBloque('---');
  if(k==='table')return wkBloque(`| ${wkT('col','Columna')} 1 | ${wkT('col','Columna')} 2 |\n|---|---|\n| … | … |`);
  if(k==='link')return wkElegirPagina(s=>{const t=document.querySelector('#wiki .wk-ed-tx'),sel=t.value.slice(t.selectionStart,t.selectionEnd);wkInsertar(`[[${s}|${sel||wkTitulo(s)}]]`)},1);
  if(k==='carta')return wkElegirCarta(id=>wkBloque(`{{carta:${id}}}`));
  if(k==='faccion')return wkElegirFaccion(f=>wkBloque(`{{faccion:${f}}}`));
  if(k==='cartas')return wkElegirTabla();
  if(k==='img')return wkGaleria(u=>wkBloque(`![${wkT('pie_img','Descripción de la imagen')}](${u})`));
  if(k==='auto')return wkAccionEditor('ed-auto');
}
function wkElegirPagina(cb,permitirNueva){
  const todas=wkTodas().sort((a,b)=>a.titulo.localeCompare(b.titulo));
  const lista=q=>{const n=wkNorm(q);return todas.filter(p=>!n||wkNorm(p.titulo).includes(n)||p.slug.includes(n)).slice(0,80).map(p=>`<button class="wk-pi" data-wpick="${p.slug}"><b>${wkE(p.titulo)}</b><small>${p.slug}</small></button>`).join('')};
  const m=wkModal(`<h3>${wkT('elegir_pag','Elegir página')}</h3><input class="wk-pq" placeholder="${wkE(wkT('buscar','Buscar…'))}"><div class="wk-pl">${lista('')}</div>${permitirNueva?`<p class="wk-dim">${wkT('enlace_nuevo','Si escribes una dirección nueva, el enlace quedará en rojo hasta que crees esa página.')}</p><div class="wk-row"><button class="wk-b chico" data-wpnueva>${wkT('usar_texto','Enlazar a lo escrito')}</button></div>`:''}<div class="wk-row end"><button class="wk-b" data-wm="no">${wkT('cancelar','Cancelar')}</button></div>`);
  const q=m.querySelector('.wk-pq');q.focus();q.oninput=()=>{m.querySelector('.wk-pl').innerHTML=lista(q.value)};
  m.onclick=e=>{const b=e.target.closest('[data-wpick],[data-wm],[data-wpnueva]');if(!b)return;const v=b.dataset.wpick||(b.hasAttribute('data-wpnueva')?wkSlugDe(q.value):'');if(b.hasAttribute('data-wpnueva')&&!v)return;m.onclick=null;wkModal();if(v)cb(v)};
}
function wkElegirCarta(cb){
  const lista=(q,f)=>Object.keys(DEF).filter(id=>(!f||DEF[id].f===f)&&(!q||wkNorm(nC(id)).includes(wkNorm(q)))).map(id=>`<button class="wk-pi" data-wpick="${id}"><b>${wkE(nC(id))}</b><small>${wkE(fN(DEF[id].f))} · ${wkE(tyN(DEF[id].t))} · ${DEF[id].c}</small></button>`).join('');
  const m=wkModal(`<h3>${wkT('elegir_carta','Insertar carta')}</h3><div class="wk-row"><input class="wk-pq" placeholder="${wkE(wkT('buscar','Buscar…'))}"><select class="wk-pf"><option value="">${wkT('todas_fac','Todas las facciones')}</option>${Object.keys(F).map(k=>`<option value="${k}">${wkE(fN(k))}</option>`).join('')}</select></div><div class="wk-pl">${lista('','')}</div><div class="wk-row end"><button class="wk-b" data-wm="no">${wkT('cancelar','Cancelar')}</button></div>`);
  const q=m.querySelector('.wk-pq'),s=m.querySelector('.wk-pf'),up=()=>{m.querySelector('.wk-pl').innerHTML=lista(q.value,s.value)};q.oninput=up;s.onchange=up;q.focus();
  m.onclick=e=>{const b=e.target.closest('[data-wpick],[data-wm]');if(!b)return;m.onclick=null;wkModal();if(b.dataset.wpick)cb(b.dataset.wpick)};
}
function wkElegirFaccion(cb){
  const m=wkModal(`<h3>${wkT('elegir_fac','Insertar facción')}</h3><div class="wk-pl">${Object.keys(F).map(k=>`<button class="wk-pi" data-wpick="${k}" style="border-left:4px solid ${F[k].c}"><b>${wkE(fN(k))}</b><small>${wkE(fD(k))}</small></button>`).join('')}</div><div class="wk-row end"><button class="wk-b" data-wm="no">${wkT('cancelar','Cancelar')}</button></div>`);
  m.onclick=e=>{const b=e.target.closest('[data-wpick],[data-wm]');if(!b)return;m.onclick=null;wkModal();if(b.dataset.wpick)cb(b.dataset.wpick)};
}
function wkElegirTabla(){
  const m=wkModal(`<h3>${wkT('tabla_cartas','Tabla de cartas automática')}</h3>
<label class="wk-f"><span>${wkT('faccion','Facción')}</span><select data-t="faccion"><option value="">${wkT('todas_fac','Todas las facciones')}</option>${Object.keys(F).map(k=>`<option value="${k}">${wkE(fN(k))}</option>`).join('')}</select></label>
<label class="wk-f"><span>${wkT('tipo','Tipo')}</span><select data-t="tipo"><option value="">${wkT('todos','Todos')}</option>${Object.keys(TY).map(k=>`<option value="${k}">${wkE(tyN(k))}</option>`).join('')}</select></label>
<label class="wk-f chk"><input type="checkbox" data-t="mazo"><span>${wkT('solo_mazo','Solo el mazo inicial (con copias)')}</span></label>
<div class="wk-row end"><button class="wk-b" data-wm="no">${wkT('cancelar','Cancelar')}</button><button class="wk-b oro" data-wm="si">${wkT('insertar','Insertar')}</button></div>`);
  m.onclick=e=>{const b=e.target.closest('[data-wm]');if(!b)return;m.onclick=null;
    const f=m.querySelector('[data-t=faccion]').value,t=m.querySelector('[data-t=tipo]').value,mz=m.querySelector('[data-t=mazo]').checked;wkModal();
    if(b.dataset.wm==='si'){const a=[f&&'faccion='+f,t&&'tipo='+t,mz&&f&&'mazo=1'].filter(Boolean);wkBloque(`{{cartas:${a.join(',')}}}`)}};
}

/* ---------- historial ---------- */
async function wkHistorial(slug){
  const{data,error}=await ACC.sb.from('wiki_historial').select('*').eq('slug',slug).order('id',{ascending:false}).limit(50);
  if(error)return wkAviso(wkT('err_hist','No se pudo leer el historial.'),1);
  const act=WK.db[slug]?.contenido||'';
  const op={insert:wkT('op.crear','creada'),update:wkT('op.editar','editada'),borrar:wkT('op.borrar','borrada')};
  const m=wkModal(`<h3>${wkT('historial','Historial')}: ${wkE(wkTitulo(slug))}</h3><div class="wk-hist"><div class="wk-hl">${(data||[]).map((h,i)=>`<button class="wk-hi" data-whv="${i}"><span>${new Date(h.creado).toLocaleString()}</span><b>${op[h.operacion]||h.operacion}</b><small>${wkE(h.titulo||'')}</small></button>`).join('')||`<p class="wk-dim">${wkT('sin_hist','Todavía no hay versiones.')}</p>`}</div><div class="wk-diff"><p class="wk-dim">${wkT('elige_version','Elige una versión para ver qué cambió respecto de la actual.')}</p></div></div><div class="wk-row end"><button class="wk-b" data-wm="no">${wkT('cerrar','Cerrar')}</button><button class="wk-b oro" data-wrest disabled>${wkT('restaurar','Restaurar esta versión')}</button></div>`);
  let sel=null;
  m.onclick=async e=>{
    const v=e.target.closest('[data-whv]');
    if(v){sel=data[+v.dataset.whv];m.querySelectorAll('.wk-hi').forEach(x=>x.classList.toggle('on',x===v));m.querySelector('.wk-diff').innerHTML=wkDiffHTML(sel.contenido||'',act);m.querySelector('[data-wrest]').disabled=false;return}
    if(e.target.closest('[data-wm]')){m.onclick=null;wkModal();return}
    if(e.target.closest('[data-wrest]')&&sel){
      const fila={slug,titulo:sel.titulo||slug,categoria:sel.categoria||'Lore',resumen:sel.resumen||'',imagen:sel.imagen||'',oculta:!!sel.oculta,contenido:sel.contenido||'',orden:WK.db[slug]?.orden||0};
      const{data:d,error:er}=await ACC.sb.from('wiki_paginas').upsert(fila).select().single();
      if(er)return wkAviso(wkT('err_guardar','No se pudo guardar: ')+(er.message||''),1);
      m.onclick=null;wkModal();WK.db[slug]=d||fila;wkAviso(wkT('restaurada','Versión restaurada.'));wkIr(slug);
    }
  };
}
// Diferencias por líneas (LCS)
function wkDiffHTML(a,b){
  const A=a.split('\n').slice(0,1500),B=b.split('\n').slice(0,1500),n=A.length,m=B.length;
  const L=Array.from({length:n+1},()=>new Uint16Array(m+1));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=A[i]===B[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  const out=[];let i=0,j=0;
  while(i<n&&j<m){if(A[i]===B[j]){out.push(['=',A[i]]);i++;j++}else if(L[i+1][j]>=L[i][j+1])out.push(['-',A[i++]]);else out.push(['+',B[j++]])}
  while(i<n)out.push(['-',A[i++]]);while(j<m)out.push(['+',B[j++]]);
  if(!out.some(x=>x[0]!=='='))return`<p class="wk-dim">${wkT('igual','Esta versión es igual a la actual.')}</p>`;
  return`<p class="wk-dim"><span class="wk-dl menos">${wkT('en_version','Solo en esta versión')}</span> <span class="wk-dl mas">${wkT('en_actual','Solo en la actual')}</span></p><pre class="wk-dp">${out.map(([t,l])=>`<span class="wk-dl ${t==='-'?'menos':t==='+'?'mas':''}">${t==='='?' ':t} ${wkE(l)}</span>`).join('\n')}</pre>`;
}

/* ---------- categorías ---------- */
function wkGestionCategorias(){
  const cats=wkCategorias(),cuenta=c=>Object.values(WK.db).filter(p=>p.categoria===c).length;
  const m=wkModal(`<h3>${wkT('categorias','Categorías')}</h3><p class="wk-dim">${wkT('cats_ayuda','Ordena las categorías del menú lateral, cámbiales el nombre o crea nuevas. Renombrar mueve todas sus páginas.')}</p>
<div class="wk-cl">${cats.map((c,i)=>`<div class="wk-ci"><input value="${wkE(c)}" data-cn="${wkE(c)}" maxlength="60"><small>${cuenta(c)} ${wkT('paginas','páginas')}</small><button class="wk-b ic chico" data-cu="${i}" data-d="-1" ${i?'':'disabled'}>▲</button><button class="wk-b ic chico" data-cu="${i}" data-d="1" ${i<cats.length-1?'':'disabled'}>▼</button></div>`).join('')}</div>
<div class="wk-row"><input class="wk-cnueva" placeholder="${wkE(wkT('cat_nueva','Nueva categoría'))}" maxlength="60"><button class="wk-b chico" data-cadd>＋</button></div>
<div class="wk-row end"><button class="wk-b" data-wm="no">${wkT('cancelar','Cancelar')}</button><button class="wk-b oro" data-wm="si">${wkT('guardar','Guardar')}</button></div>`);
  let orden=[...cats];
  const leer=()=>[...m.querySelectorAll('[data-cn]')].map(i=>({de:i.dataset.cn,a:i.value.trim()}));
  const dibujar=()=>{const r=leer();m.querySelector('.wk-cl').innerHTML=orden.map((c,i)=>{const x=r.find(y=>y.de===c);return`<div class="wk-ci"><input value="${wkE(x?x.a:c)}" data-cn="${wkE(c)}" maxlength="60"><small>${cuenta(c)} ${wkT('paginas','páginas')}</small><button class="wk-b ic chico" data-cu="${i}" data-d="-1" ${i?'':'disabled'}>▲</button><button class="wk-b ic chico" data-cu="${i}" data-d="1" ${i<orden.length-1?'':'disabled'}>▼</button></div>`}).join('')};
  m.onclick=async e=>{
    const u=e.target.closest('[data-cu]');if(u){const i=+u.dataset.cu,j=i+ +u.dataset.d;[orden[i],orden[j]]=[orden[j],orden[i]];dibujar();return}
    if(e.target.closest('[data-cadd]')){const v=m.querySelector('.wk-cnueva').value.trim().slice(0,60);if(v&&!orden.includes(v)){orden.push(v);dibujar();m.querySelector('.wk-cnueva').value=''}return}
    const b=e.target.closest('[data-wm]');if(!b)return;
    if(b.dataset.wm==='no'){m.onclick=null;wkModal();return}
    const ren=leer().filter(x=>x.a&&x.a!==x.de);
    for(const x of ren){const{error}=await ACC.sb.from('wiki_paginas').update({categoria:x.a}).eq('categoria',x.de);if(error)return wkAviso(wkT('err_guardar','No se pudo guardar: ')+error.message,1);Object.values(WK.db).forEach(p=>{if(p.categoria===x.de)p.categoria=x.a})}
    const nombres=orden.map(c=>ren.find(x=>x.de===c)?.a||c);
    const cfg=wkCopia(WK.cfg),viejas=cfg.categorias;
    cfg.categorias=nombres.map(n=>{const de=ren.find(x=>x.a===n)?.de||n,v=viejas.find(x=>x.nombre===de)||{};return{nombre:n,color:v.color||'',icono:v.icono||''}});
    if(!await wkGuardarConfig(cfg))return;
    m.onclick=null;wkModal();wkAplicarTema();wkRender();wkAviso(wkT('cats_ok','Categorías guardadas.'));
  };
}
