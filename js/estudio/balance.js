/* ================= ESTUDIO: Balance ================= */
// La simulación corre en el navegador (IA contra IA, sin costo). Solo "Preguntar al asesor" usa IA en el servidor.
const ES_CAMPOS={c:'Costo',a:'Ataque',h:'Vida',op:'Operación',arm:'Blindaje'};
const ES_RANGOS={c:[0,10],a:[0,12],h:[1,15],op:[1,3],arm:[0,3]};
ES.bal={N:20,res:null,corriendo:false,prog:'',asesor:null,preg:''};

async function esSimular(){
  if(ES.bal.corriendo||typeof simularBalance!=='function')return;
  const J=esClon(ES.J),N=ES.bal.N;ES.bal.corriendo=true;ES.bal.prog=esT('b.prep','Preparando…');esBody();
  const stats={},partida={jug:{},fin(){if(!G)return;const ga=G.over==='win'?G.p[0].f:G.over==='lose'?G.p[1].f:null;
    for(const[f,ids]of Object.entries(this.jug))for(const id of ids){const s=stats[id]=stats[id]||{j:0,g:0};s.j++;if(f===ga)s.g++}this.jug={}}};
  const oPlay=window.play,oNew=window.newGame,vigia=setInterval(()=>{const p=document.getElementById('es-bprog');if(p&&typeof TL!=='undefined'&&TL.simTxt)p.textContent=TL.simTxt},250);
  let res=null;
  try{
    window.newGame=function(){partida.fin();return oNew.apply(this,arguments)};
    window.play=function(pl,i){try{const id=G.p[pl].hand[i],f=G.p[pl].f;(partida.jug[f]=partida.jug[f]||new Set()).add(id)}catch(e){}return oPlay.apply(this,arguments)};
    await new Promise(r=>setTimeout(r,30));
    res=await simularBalance(J,N);partida.fin();
  }catch(e){esAviso(esT('b.err','La simulación falló: ')+e.message,1)}
  finally{window.play=oPlay;window.newGame=oNew;clearInterval(vigia);ES.bal.corriendo=false;ES.bal.prog=''}
  if(res){
    const porNombre=Object.fromEntries(Object.entries(J.facciones).map(([k,f])=>[f.nombre||k,k])),fac={};
    for(const[n,p]of Object.entries(res.porcentaje_victorias))fac[porNombre[n]||n]=p;
    const cartas=Object.entries(stats).filter(([id,s])=>s.j>=Math.max(4,N/4)&&J.cartas[id]).map(([id,s])=>{const f=J.cartas[id].f,wr=s.g/s.j*100;return{id,f,jug:s.j,wr:Math.round(wr*10)/10,imp:Math.round((wr-(fac[f]??50))*10)/10}}).sort((a,b)=>b.imp-a.imp);
    ES.bal.res={partidas:res.partidas,fac,cartas,N,t:Date.now()};
  }
  esBody();
}
function esResumen(){
  const r=ES.bal.res,J=ES.J;if(!r)return null;
  const carta=x=>{const c=J.cartas[x.id];if(!c)return null;const o={id:x.id,n:c.n,f:c.f,t:c.t,c:c.c,impacto:x.imp,jugada:x.jug};if(c.t!=='ord'){o.a=c.a;o.h=c.h;o.op=c.op;if(c.arm)o.arm=c.arm}if(c.kw?.length)o.kw=c.kw;
    const tx=esCardTextAuto(c).replace(/<[^>]+>/g,'');if(tx)o.texto=tx.slice(0,120);return o};
  let k=12,out;
  do{out={partidas:r.partidas,victorias:Object.fromEntries(Object.entries(r.fac).map(([f,p])=>[f,{nombre:J.facciones[f]?.nombre||f,pct:p}])),
    fuertes:r.cartas.slice(0,k).map(carta).filter(Boolean),debiles:r.cartas.slice(-k).reverse().map(carta).filter(Boolean),
    reglas:{vida_bastion:J.reglas.vida_bastion,suministro_max:J.reglas.suministro_max,mano_inicial:J.reglas.mano_inicial}};k--}
  while(JSON.stringify(out).length>6000&&k>2);
  return out;
}
async function esPreguntar(){
  if(ES.bal.asesor?.cargando)return;
  if(!ES.bal.res){await esSimular();if(!ES.bal.res)return}
  const resumen=esResumen();ES.bal.asesor={cargando:true};esBody();
  try{const j=await esApi({accion:'asesor',resumen,pregunta:(ES.bal.preg||'').slice(0,500)});ES.bal.asesor={analisis:j.analisis||'',sug:(j.sugerencias||[]).map(s=>({...s}))}}
  catch(e){ES.bal.asesor={error:e.message}}
  esBody();
}
ESTAB.balance={
  nombre:esT('tab.balance','Balance'),
  html(){
    const b=ES.bal,r=b.res,J=ES.J;
    const barras=r?Object.entries(r.fac).sort((x,y)=>y[1]-x[1]).map(([f,p])=>`<div class="es-bar${p>57||p<43?' mal':p>55||p<45?' ojo':''}"><span>${esE(esNombreFac(f))}</span><div><i style="width:${p}%;background:${esE(J.facciones[f]?.color||'#dcb050')}"></i><em></em></div><b>${p}%</b></div>`).join(''):'';
    const fila=x=>{const c=J.cartas[x.id];return c?`<tr><td><button class="es-lnk" data-es="verCarta" data-k="${esE(x.id)}">${esE(esNombreCarta(c))}</button></td><td class="es-dim">${esE(esNombreFac(c.f))}</td><td>${c.c}</td><td>${c.t==='ord'?'—':c.a+'/'+c.h}</td><td>${x.jug}</td><td>${x.wr}%</td><td class="${x.imp>0?'pos':'neg'}">${x.imp>0?'+':''}${x.imp}</td></tr>`:''};
    const tabla=l=>`<table class="es-tabla"><thead><tr><th>${esT('b.carta','Carta')}</th><th>${esT('b.fac','Facción')}</th><th>${esT('b.costo','Costo')}</th><th>A/V</th><th>${esT('b.jug','Jugada')}</th><th>${esT('b.wr','Victorias')}</th><th>${esT('b.imp','Impacto')}</th></tr></thead><tbody>${l.map(fila).join('')}</tbody></table>`;
    const A=b.asesor;
    const sug=A?.sug?.length?A.sug.map((s,i)=>{const c=J.cartas[s.carta];const ok=c&&ES_CAMPOS[s.campo]&&Number.isFinite(+s.a);return`<div class="es-sug${s.hecha?' hecha':''}"><div><b>${esE(c?esNombreCarta(c):s.carta)}</b> · ${esE(ES_CAMPOS[s.campo]||s.campo)}: ${esE(s.de)} → <b>${esE(s.a)}</b><small>${esE(s.motivo||'')}</small></div>
<button class="es-b chico${s.hecha?'':' oro'}" data-es="aplicar" data-i="${i}"${!ok||s.hecha?' disabled':''}>${s.hecha?esT('b.hecho','Aplicada'):esT('b.aplicar','Aplicar')}</button></div>`}).join(''):'';
    return`<section class="es-col es-centro"><div class="es-row"><h3 class="grow">${esT('b.sim','Simulación IA contra IA')}</h3>
<label class="es-lab">${esT('b.n','Partidas por cruce')}<select id="es-bn">${[10,20,40,80].map(n=>`<option${b.N===n?' selected':''}>${n}</option>`).join('')}</select></label>
<button class="es-b oro" data-es="simular"${b.corriendo?' disabled':''}>${b.corriendo?esT('b.simulando','Simulando…'):esT('b.simular','Simular')}</button></div>
<p class="es-dim">${esT('b.ayuda','Corre en tu navegador con el borrador actual. No gasta IA. Lo sano es que cada facción gane entre 45% y 55%.')}</p>
${b.corriendo?`<div class="es-vacio" id="es-bprog">${esE(b.prog)}</div>`:r?`<div class="es-barras">${barras}</div><p class="es-dim">${r.partidas} ${esT('b.partidas','partidas simuladas.')}</p>
<div class="es-scroll" data-keep-scroll="bal"><p class="es-ph">${esT('b.fuertes','Cartas que más inclinan la partida')}</p>${tabla(r.cartas.slice(0,10))}<p class="es-ph">${esT('b.debiles','Cartas que menos aportan')}</p>${tabla(r.cartas.slice(-10).reverse())}</div>`
:`<div class="es-vacio">${esT('b.vacio','Toca Simular para ver cómo está el balance.')}</div>`}</section>
<aside class="es-col es-prev es-asesor"><p class="es-ph">${esT('b.asesor','Asesor de balance')}</p>
<p class="es-dim">${esT('b.asesorAyuda','Lee el resultado de la simulación y propone cambios concretos. Es lo único del Estudio que usa IA.')}</p>
<textarea id="es-bq" rows="3" maxlength="500" placeholder="${esT('b.preg','Pregunta opcional, por ejemplo: ¿los Peregrinos están muy débiles al principio?')}">${esE(b.preg)}</textarea>
<button class="es-b oro" data-es="preguntar"${A?.cargando||b.corriendo?' disabled':''}>${A?.cargando?esT('b.pensando','Pensando…'):esT('b.preguntar','Preguntar al asesor')}</button>
${ES.uso?`<div class="es-uso" title="${esT('b.cupo','Cupo diario de IA')}">${esT('b.hoy','IA usada hoy')}: ${ES.uso.porcentaje}%<i style="width:${Math.min(100,ES.uso.porcentaje)}%"></i></div>`:''}
<div class="es-scroll" data-keep-scroll="ase">${A?.error?`<p class="es-mal">${esE(A.error)}</p>`:''}${A?.analisis?`<div class="es-anal">${esE(A.analisis).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')}</div>`:''}
${sug?`<p class="es-ph">${esT('b.sug','Sugerencias')}</p>${sug}${A.sug.some(s=>!s.hecha)?`<button class="es-b" data-es="aplicarTodas">${esT('b.todas','Aplicar todas')}</button>`:''}`:''}</div></aside>`;
  },
  entrada(el){if(el.id==='es-bq')ES.bal.preg=el.value},
  cambio(el){if(el.id==='es-bn'){ES.bal.N=+el.value}},
  acc:{
    simular:()=>esSimular(),preguntar:()=>esPreguntar(),
    verCarta:el=>{const c=ES.J.cartas[el.dataset.k];if(!c)return;ES.sel.fac=c.f;ES.sel.carta=el.dataset.k;ES_ACC.tab({dataset:{k:'cartas'}})},
    aplicar:el=>{const s=ES.bal.asesor?.sug?.[+el.dataset.i];if(!s||s.hecha)return;const[mn,mx]=ES_RANGOS[s.campo]||[0,0],v=Math.max(mn,Math.min(mx,Math.round(+s.a)));
      if(!ES.J.cartas[s.carta])return;esHacer(J=>{J.cartas[s.carta][s.campo]=v});s.hecha=true;esAviso(esT('b.aplicada','Cambio aplicado al borrador. Puedes deshacerlo con Ctrl+Z.'));esBody()},
    aplicarTodas:()=>{const L=(ES.bal.asesor?.sug||[]).filter(s=>!s.hecha&&ES.J.cartas[s.carta]&&ES_RANGOS[s.campo]&&Number.isFinite(+s.a));if(!L.length)return;
      esHacer(J=>L.forEach(s=>{const[mn,mx]=ES_RANGOS[s.campo];J.cartas[s.carta][s.campo]=Math.max(mn,Math.min(mx,Math.round(+s.a)))}));L.forEach(s=>s.hecha=true);esBody()},
  },
};
