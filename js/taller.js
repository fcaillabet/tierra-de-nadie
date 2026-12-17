/* ================= TALLER ================= */
// Pantalla de diseño para editores: chat con el asistente (que corre en el servidor), vista del borrador,
// subida de imágenes y simulación de balance en el navegador.
const TL={msgs:[],ui:[],busy:false,draft:null,pub:null,fac:'A',sel:null,simTxt:'',uso:null};
const escH=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

async function tallerUso(){try{const{data:s}=await ACC.sb.auth.getSession();const r=await fetch(SUPA.url+'/functions/v1/taller',{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPA.key,Authorization:'Bearer '+s.session?.access_token},body:JSON.stringify({solo_uso:true})});const j=await r.json();if(j.uso){TL.uso=j.uso;if(MN.scr==='taller')render()}}catch(e){}}
async function tallerCargar(){tallerUso();
  const{data:b}=await ACC.sb.from('versiones').select('id,datos,estado').in('estado',['borrador','publicada']).order('id',{ascending:false}).limit(10);
  const draft=(b||[]).find(v=>v.estado==='borrador'),pub=(b||[]).find(v=>v.estado==='publicada');
  TL.pub=pub?.datos||null;TL.draft=draft&&(!pub||draft.id>pub.id)?draft.datos:TL.pub;
  if(MN.scr==='taller')render();
}
function tallerCartas(){const J=TL.draft;if(!J)return[];return Object.entries(J.cartas).filter(([,c])=>c.f===TL.fac).sort((a,b)=>a[1].c-b[1].c)}
function tallerCartaHTML(id,c,J){
  const n=(J.mazos[c.f]||{})[id]||0,cam=TL.pub&&JSON.stringify(TL.pub.cartas[id])!==JSON.stringify(c);
  const img=c.img?`<div class="ci" style="background-image:url(${escH(c.img)})"></div>`:'<div class="ci"></div>';
  return`<button class="tcd ring f${escH(c.f)}${cam?' cam':''}" data-tcard="${escH(id)}" title="${escH(c.n)}"><span class="cost">${c.c|0}</span>${img}<div class="nb">${escH(c.n)}</div>
${c.t!=='ord'?`<b class="st at">${c.a|0}</b><b class="st hp">${c.h|0}</b>`:''}<span class="tcn">x${n}</span>${cam?'<span class="tnew">Cambiada</span>':''}</button>`;
}
function tallerDetalle(){
  const J=TL.draft,id=TL.sel,c=J&&J.cartas[id];if(!c)return'<p class="tdim">Tocá una carta para ver todos sus datos, o pedile algo al asistente.</p>';
  const fila=(k,v)=>v===undefined||v===''?'':`<dt>${k}</dt><dd>${escH(Array.isArray(v)?v.join(', '):v)}</dd>`;
  return`<p class="ph">${escH(c.n)} <small>(${escH(id)})</small></p><dl class="tdl">${fila('Tipo',TY[c.t])}${fila('Costo',c.c)}${fila('Ataque',c.a)}${fila('Vida',c.h)}${fila('Operación',c.op)}${fila('Blindaje',c.arm)}${fila('Claves',c.kw)}${fila('Al llegar',c.on&&EF[c.on])}${fila('Al morir',c.die&&EF[c.die])}${fila('Orden',c.txt)}${fila('Frase',c.fl)}${fila('Copias',(J.mazos[c.f]||{})[id]||0)}</dl>
<button class="btn alt tsm" data-tpick="${escH(id)}">Pedir un cambio sobre esta carta</button>`;
}
function renderTaller(){
  const J=TL.draft,mz=J?Object.values(J.mazos[TL.fac]||{}).reduce((a,b)=>a+b,0):0;
  const chat=TL.ui.map(m=>`<div class="tm ${m.r}">${m.r==='yo'?'':'<b>Asistente</b>'}${m.h}</div>`).join('')||`<div class="tm bot"><b>Asistente</b>Hola, Juanjo. Decime qué querés cambiar del juego: stats, efectos, cartas nuevas, mazos, nombres o imágenes. Lo aplico al borrador y, cuando estés conforme, me decís "publicalo".</div>`;
  return`<div class="mpage taller"><div class="tbar"><button class="mback" data-go="home"><svg viewBox="0 0 20 20"><path d="M12 3l-7 7 7 7 1.5-1.5L8 10l5.5-5.5z"/></svg>Volver</button><h2>Taller</h2>
<span class="sp"></span>${TL.uso?`<span class="tuso" title="Cupo diario del asistente">Asistente hoy: ${TL.uso.porcentaje}%<i style="width:${TL.uso.porcentaje}%"></i></span>`:''}<label class="btn alt tsm"><input type="file" id="tup" accept="image/*" hidden>Subir imagen</label><button class="btn alt tsm" data-a="tprobar">Probar borrador</button><button class="btn alt tsm" data-a="tsim">Simular balance</button></div>
<div class="tgrid"><section class="tchat"><div class="tlog" id="tlog">${chat}${TL.busy?`<div class="tm bot wait"><b>Asistente</b>${escH(TL.simTxt||'Pensando…')}</div>`:''}</div>
<form class="tin" id="tform"><textarea id="tq" rows="2" placeholder="Ej: bajale 1 de costo al Flagelante y que el Peregrino descalzo tenga 2 de ataque" ${TL.busy?'disabled':''}></textarea><button class="btn" ${TL.busy?'disabled':''}>Enviar</button></form></section>
<section class="tview"><div class="ttabs">${Object.keys(J?.facciones||F).map(f=>`<button class="opt${TL.fac===f?' on':''}" data-tfac="${f}">${escH((J?.facciones[f]?.nombre)||F[f].n)}</button>`).join('')}</div>
<p class="tdim">Mazo: ${mz} cartas · Las cartas con marca dorada cambiaron respecto de lo publicado.</p>
<div class="tcards">${J?tallerCartas().map(([id,c])=>tallerCartaHTML(id,c,J)).join(''):'<p class="tdim">Cargando…</p>'}</div>
<div class="tdet">${tallerDetalle()}</div></section></div></div>`;
}
function tallerScroll(){const l=document.getElementById('tlog');if(l)l.scrollTop=l.scrollHeight}
function textoDe(content){return(Array.isArray(content)?content:[{type:'text',text:String(content)}]).filter(b=>b.type==='text').map(b=>b.text).join('\n')}
function mdLite(t){return escH(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')}

async function tallerLlamar(){
  TL.busy=true;TL.simTxt='';render();tallerScroll();
  try{
    const{data:s}=await ACC.sb.auth.getSession();const tok=s.session?.access_token;
    const r=await fetch(SUPA.url+'/functions/v1/taller',{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPA.key,Authorization:'Bearer '+tok},body:JSON.stringify({mensajes:TL.msgs})});
    const j=await r.json().catch(()=>({error:'Respuesta inválida del servidor.'}));
    if(j.uso)TL.uso=j.uso;if(!r.ok||j.error){TL.ui.push({r:'bot err',h:escH(j.error||('Error '+r.status))});TL.busy=false;render();tallerScroll();return}
    if(j.uso)TL.uso=j.uso;
    const nuevos=j.mensajes.slice(j.desde??0);TL.msgs=j.mensajes;
    for(const m of nuevos)if(m.role==='assistant'){const t=textoDe(m.content);if(t.trim())TL.ui.push({r:'bot',h:mdLite(t)})}
    if(j.cambios?.length){TL.ui.push({r:'sys',h:'Aplicado: '+j.cambios.map(escH).join(', ')});await tallerCargar()}
    if(j.simular){const res=await simularBalance(TL.draft,j.simular.partidas);TL.msgs.push({role:'user',content:[{type:'tool_result',tool_use_id:j.simular.tool_use_id,content:JSON.stringify(res)}]});TL.ui.push({r:'sys',h:'Simulación: '+Object.entries(res.porcentaje_victorias).map(([f,p])=>escH(f)+' '+p+'%').join(' · ')});return tallerLlamar()}
    if(j.aviso)TL.ui.push({r:'sys',h:escH(j.aviso)});
  }catch(e){TL.ui.push({r:'bot err',h:'No me pude conectar con el servidor. Probá de nuevo.'})}
  TL.busy=false;render();tallerScroll();
}
async function tallerEnviar(txt){
  txt=txt.trim().slice(0,2000);if(!txt||TL.busy)return;
  TL.ui.push({r:'yo',h:mdLite(txt)});TL.msgs.push({role:'user',content:txt});
  if(TL.msgs.length>16){TL.msgs=TL.msgs.slice(-16);while(TL.msgs.length&&!(TL.msgs[0].role==='user'&&typeof TL.msgs[0].content==='string'))TL.msgs.shift()}
  await tallerLlamar();
}

/* ----- Simulación de balance (IA contra IA) en el navegador ----- */
async function simularBalance(J,N=60){
  const prev={G,MN:{...MN},r:render,sfx:SET.sfx,data:{F:{...F},DEF:{...DEF},DECK:JSON.parse(JSON.stringify(DECK)),IMG:{...IMG},HQN:{...HQN}}};
  render=()=>{};SET.sfx=false;applyData(J);
  const FS=Object.keys(F),W={},T={};let jug=0;const tot=FS.length*(FS.length-1)*N;
  const flip=()=>{G.p.reverse();if(G.front.o!==null)G.front.o=1-G.front.o;if(G.over)G.over=G.over==='win'?'lose':'win'};
  const tStart=pl=>{G.turn=pl;if(pl===0)G.round++;const P=G.p[pl];if(P.mk<10)P.mk++;P.k=P.mk;draw(pl,true);unitsOf(pl).forEach(u=>{u.used=0;u.sick=false});
    unitsOf(pl).forEach(u=>{if(DEF[u.id].turn==='healAdj')neighbors(u).forEach(v=>{if(v.h<v.mh)v.h=Math.min(v.mh,v.h+2)})});unitsOf(pl).forEach(u=>{if(u.inf)u.h-=1});cleanup();G.fx=[]};
  const turnoIA=()=>{for(let g=0;g<12&&!G.over;g++){const c=aiPickCard();if(!c)break;play(1,c.i,c.t,aiPos(G.p[1].hand[c.i]));cleanup()}
    for(let g=0;g<16&&!G.over;g++){const a=aiBestAttack();if(!a)break;doAttack(a.uid,a.t);cleanup()}
    for(let g=0;g<5&&!G.over;g++){const m=aiPickMove();if(m==null)break;doMove(m)}G.fx=[];G.fresh=[]};
  try{
    for(const a of FS)for(const b of FS){if(a===b)continue;
      for(let i=0;i<N;i++){MN.f=a;MN.e=b;MN.d=1;newGame();G.phase='play';tStart(0);let k=0;
        while(!G.over&&k++<300){if(G.turn===0){flip();turnoIA();flip();if(!G.over)tStart(1)}else{turnoIA();if(!G.over)tStart(0)}}
        const ga=G.over==='win'?a:G.over==='lose'?b:null;if(ga)W[ga]=(W[ga]||0)+1;T[a]=(T[a]||0)+1;T[b]=(T[b]||0)+1;jug++}
      TL.simTxt=`Simulando partidas… ${Math.round(jug/tot*100)}%`;const w=document.querySelector('.tm.wait');if(w)w.lastChild.textContent=TL.simTxt;
      await new Promise(r=>setTimeout(r,0))}
  }finally{
    G=prev.G;Object.assign(MN,prev.MN);render=prev.r;SET.sfx=prev.sfx;
    for(const k of Object.keys(F))delete F[k];Object.assign(F,prev.data.F);for(const k of Object.keys(DEF))delete DEF[k];Object.assign(DEF,prev.data.DEF);
    for(const k of Object.keys(DECK))delete DECK[k];Object.assign(DECK,prev.data.DECK);Object.assign(IMG,prev.data.IMG);Object.assign(HQN,prev.data.HQN);
  }
  const pc={};for(const f of FS)pc[J.facciones[f]?.nombre||f]=Math.round((W[f]||0)/T[f]*1000)/10;
  return{partidas:jug,porcentaje_victorias:pc,nota:'IA contra IA, dificultad Veterano. Sano: entre 45% y 55%.'};
}

/* ----- Subir imagen: se achica a 400px y se guarda como WebP ----- */
async function tallerSubir(file){
  if(!file||!file.type.startsWith('image/')){toast('Elegí una imagen.');return}
  try{
    const bmp=await createImageBitmap(file),s=Math.min(1,400/Math.max(bmp.width,bmp.height)),cv=document.createElement('canvas');
    cv.width=Math.round(bmp.width*s);cv.height=Math.round(bmp.height*s);cv.getContext('2d').drawImage(bmp,0,0,cv.width,cv.height);
    const blob=await new Promise(r=>cv.toBlob(r,'image/webp',.85));
    const path=`cartas/${Date.now()}_${Math.random().toString(36).slice(2,8)}.webp`;
    const{error}=await ACC.sb.storage.from('arte').upload(path,blob,{contentType:'image/webp'});
    if(error)throw error;
    const url=ACC.sb.storage.from('arte').getPublicUrl(path).data.publicUrl;
    const q=document.getElementById('tq');if(q){q.value=(q.value?q.value+'\n':'')+'Usá esta imagen: '+url+' para la carta ';q.focus()}
    toast('Imagen subida. Decile al asistente a qué carta va.');
  }catch(e){toast('No se pudo subir la imagen.')}
}
