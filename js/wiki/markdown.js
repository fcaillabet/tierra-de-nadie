/* ================= WIKI: MARKDOWN SEGURO ================= */
// Todo el texto se escapa primero; después solo se agregan etiquetas que generamos nosotros.
const wkE=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wkSlugOk=s=>/^[a-z0-9-]{1,60}$/.test(s);
function wkImgOk(u){
  u=String(u||'').trim();
  if(/^art\/[A-Za-z0-9_\-]+\.(webp|png|jpe?g)$/.test(u))return u;
  const base=(typeof SUPA!=='undefined'?SUPA.url:'')+'/storage/v1/object/public/arte/';
  if(base.length>30&&u.startsWith(base)&&/^[A-Za-z0-9_\-./:]+$/.test(u)&&!u.includes('..'))return u;
  return '';
}
const wkSlugDe=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60);

// Texto en línea (ya escapado)
function wkInline(s){
  s=wkE(s);
  s=s.replace(/`([^`]+)`/g,'<code>$1</code>');
  s=s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g,(m,alt,u)=>{const ok=wkImgOk(u.replace(/&amp;/g,'&'));return ok?`<img class="wk-img-in" src="${wkE(ok)}" alt="${alt}">`:''});
  s=s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,(m,slug,txt)=>{
    const sl=wkSlugDe(slug.replace(/&#39;|&quot;|&amp;|&lt;|&gt;/g,''))||'x';
    const t=txt||(wkExiste(sl)?wkE(wkTitulo(sl)):slug);
    return `<a class="wk-ln${wkExiste(sl)?'':' rojo'}" data-wk="${sl}" href="#wiki/${sl}">${t}</a>`});
  s=s.replace(/\[([^\]]+)\]\((https:\/\/[A-Za-z0-9._~:/?#@!$&;=%+\-]+)\)/g,(m,t,u)=>`<a class="wk-ext" href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`);
  s=s.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g,'$1<i>$2</i>').replace(/__([^_]+)__/g,'<b>$1</b>');
  return s;
}

// Plantillas {{...}}
function wkPlantilla(t){
  const m=t.match(/^\{\{\s*([a-z]+)\s*:\s*([^}]*)\}\}$/);if(!m)return null;
  const tipo=m[1],arg=m[2].trim();
  if(tipo==='carta')return DEF[arg]?wkCartaHTML(arg):`<div class="wk-aviso">${wkE(wkT('falta_carta','No existe la carta'))} «${wkE(arg)}»</div>`;
  if(tipo==='faccion')return F[arg]?wkFaccionHTML(arg):`<div class="wk-aviso">${wkE(wkT('falta_fac','No existe la facción'))} «${wkE(arg)}»</div>`;
  if(tipo==='cartas'){const o={};arg.split(',').forEach(p=>{const[k,v]=p.split('=').map(x=>(x||'').trim());if(k)o[k]=v||'1'});return wkTablaCartas(o)}
  return null;
}

// Separa celdas sin cortar los enlaces [[pagina|texto]]
function wkCeldas(l){const t=l.trim().replace(/^\|/,'').replace(/\|$/,''),out=[];let c='',d=0;for(let i=0;i<t.length;i++){const x=t[i];if(x==='['&&t[i+1]==='['){d++;c+='[[';i++;continue}if(x===']'&&t[i+1]===']'&&d){d--;c+=']]';i++;continue}if(x==='|'&&!d){out.push(c.trim());c='';continue}c+=x}out.push(c.trim());return out}
function wkMarkdown(src){
  const L=String(src||'').replace(/\r/g,'').split('\n'),out=[];let i=0;
  const esTabla=l=>/^\s*\|.*\|\s*$/.test(l);
  while(i<L.length){
    let l=L[i];
    if(!l.trim()){i++;continue}
    // plantillas: varias cartas seguidas van en fila
    if(/^\s*\{\{.*\}\}\s*$/.test(l)){
      const grupo=[];
      while(i<L.length&&/^\s*\{\{\s*carta\s*:.*\}\}\s*$/.test(L[i])){grupo.push(wkPlantilla(L[i].trim()));i++}
      if(grupo.length){out.push(`<div class="wk-fila">${grupo.join('')}</div>`);continue}
      const h=wkPlantilla(l.trim());if(h!=null){out.push(h);i++;continue}
    }
    let m;
    if((m=l.match(/^(#{1,4})\s+(.*)$/))){const n=m[1].length;out.push(`<h${n}>${wkInline(m[2])}</h${n}>`);i++;continue}
    if(/^\s*(-{3,}|\*{3,})\s*$/.test(l)){out.push('<hr>');i++;continue}
    if(/^\s*>/.test(l)){const b=[];while(i<L.length&&/^\s*>/.test(L[i])){b.push(L[i].replace(/^\s*>\s?/,''));i++}out.push(`<blockquote>${wkMarkdown(b.join('\n'))}</blockquote>`);continue}
    if(/^\s*([-*])\s+/.test(l)){const b=[];while(i<L.length&&/^\s*([-*])\s+/.test(L[i])){b.push(`<li>${wkInline(L[i].replace(/^\s*[-*]\s+/,''))}</li>`);i++}out.push(`<ul>${b.join('')}</ul>`);continue}
    if(/^\s*\d+[.)]\s+/.test(l)){const b=[];while(i<L.length&&/^\s*\d+[.)]\s+/.test(L[i])){b.push(`<li>${wkInline(L[i].replace(/^\s*\d+[.)]\s+/,''))}</li>`);i++}out.push(`<ol>${b.join('')}</ol>`);continue}
    if(esTabla(l)){
      const filas=[];while(i<L.length&&esTabla(L[i])){filas.push(wkCeldas(L[i]));i++}
      const sep=filas.length>1&&filas[1].every(c=>/^:?-{2,}:?$/.test(c));
      const cab=sep?filas[0]:null,cuerpo=sep?filas.slice(2):filas;
      out.push(`<div class="wk-tw"><table>${cab?`<thead><tr>${cab.map(c=>`<th>${wkInline(c)}</th>`).join('')}</tr></thead>`:''}<tbody>${cuerpo.map(f=>`<tr>${f.map(c=>`<td>${wkInline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);continue}
    if((m=l.match(/^\s*!\[([^\]]*)\]\(([^)\s]+)\)\s*$/))){const ok=wkImgOk(m[2]);out.push(ok?`<figure class="wk-fig"><img src="${wkE(ok)}" alt="${wkE(m[1])}">${m[1]?`<figcaption>${wkE(m[1])}</figcaption>`:''}</figure>`:'');i++;continue}
    const p=[];
    while(i<L.length&&L[i].trim()&&!/^(#{1,4}\s|\s*>|\s*[-*]\s+|\s*\d+[.)]\s+|\s*\|)/.test(L[i])&&!/^\s*\{\{.*\}\}\s*$/.test(L[i])&&!/^\s*(-{3,}|\*{3,})\s*$/.test(L[i])){p.push(wkInline(L[i]));i++}
    if(p.length)out.push(`<p>${p.join('<br>')}</p>`);else i++;
  }
  return out.join('\n');
}
// Texto plano para búsqueda y resúmenes
const wkPlano=s=>String(s||'').replace(/\{\{[^}]*\}\}/g,' ').replace(/\[\[([^\]|]+)\|?([^\]]*)\]\]/g,(m,a,b)=>b||a).replace(/[#*>|`_\-]+/g,' ').replace(/\s+/g,' ').trim();
