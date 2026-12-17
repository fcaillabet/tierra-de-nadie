/* ================= RENDER ================= */
let lastHand=0;
const icons=u=>u.kw.map(k=>`<i title="${KW[k][0]}"><svg viewBox="0 0 12 12">${ICO[k]}</svg></i>`).join('');
function cardText(d){
  const p=[];(d.kw||[]).forEach(k=>p.push('<b>'+KW[k][0]+'</b>'));
  if(d.arm)p.push('<b>Blindaje '+d.arm+'</b>');
  if(d.t==='art')p.push('<b>Distancia</b>');
  let s=p.join(' · ');
  if(d.on)s+=(s?'<br>':'')+'<b>Al llegar:</b> '+EF[d.on]+'.';
  if(d.die)s+=(s?'<br>':'')+'<b>'+(d.f==='P'?'Mártir':'Al morir')+':</b> '+EF[d.die]+'.';
  if(d.turn)s+=(s?'<br>':'')+'<b>Cada turno:</b> cura 2 a las de al lado.';
  if(d.txt)s+=(s?'<br>':'')+d.txt;
  return s;
}
function hlSet(){
  const s=new Set();let mv=false;
  if(G.pend!=null)orderTargets(0,G.p[0].hand[G.pend]).forEach(u=>s.add('u'+u.uid));
  else if(G.sel!=null){const w=where(G.sel);if(w){targets(w.u).forEach(t=>s.add(t.k==='hq'?'hq'+t.pl:'u'+t.uid));mv=canMove(w.u)}}
  return{s,mv};
}
const myTurn=()=>G.turn===0&&!G.busy&&!G.anim&&G.phase==='play'&&!G.over;
function unitHTML(u,pl,hl){
  const d=DEF[u.id],c=['cd','u','ring','f'+d.f];
  if(pl===0&&myTurn()&&ready(u)&&(targets(u).length||canMove(u)))c.push('rdy');
  if(G.sel===u.uid)c.push('sel');if(hl.s.has('u'+u.uid))c.push('tgt');
  if(u.used>=maxAtk(u)&&pl===G.turn)c.push('dn');if(u.sick&&!kw(u,'asalto'))c.push('sk');
  if(u.inf)c.push('inf');if(u.h<=0)c.push('dy');if(G.fresh.includes(u.uid))c.push('spn');
  if(G.fx.some(f=>f.key==='u'+u.uid&&typeof f.v==='number'&&f.v<0))c.push('shk');
  return`<div class="${c.join(' ')}" data-uid="${u.uid}" data-id="${u.id}" data-key="u${u.uid}" tabindex="0" aria-label="${d.n}, ${u.a} de ataque, ${u.h} de vida">
${art(u.id)}<div class="kws">${icons(u)}</div><div class="nb">${d.n}</div>
<span class="opb" title="Operación">${d.op}</span>${u.ar?`<span class="arb" title="Blindaje">${u.ar}</span>`:''}
<b class="st at${u.a>d.a?' up':''}">${u.a}</b><b class="st hp${u.h<u.mh?' hurt':''}${u.mh>d.h?' up':''}">${Math.max(0,u.h)}</b></div>`;
}
function hqCard(pl,hl){
  const P=G.p[pl],pc=Math.min(1,Math.max(0,P.hq)/P.mhq);
  const c=['cd','hqc','ring','f'+P.f];if(hl.s.has('hq'+pl))c.push('tgt');if(P.hq<=6)c.push('low');if(P.hq>P.mhq)c.push('over');if(pc<.5)c.push('burn');
  if(G.fx.some(f=>f.key==='hq'+pl&&typeof f.v==='number'&&f.v<0))c.push('shk');
  return`<div class="${c.join(' ')}" data-hq="${pl}" data-key="hq${pl}" data-id="hq${P.f}" style="--rw:4px">${art('hq'+P.f)}
<div class="hqn">${HQN[P.f]}</div><div class="bar2"><i style="width:${pc*100}%"></i></div><div class="hqhp">${Math.max(0,P.hq)}</div></div>`;
}
function handCard(id,i,ok,sel,extra=''){
  const d=DEF[id],n=G?G.p[0].hand.length:1,mid=(n-1)/2,rot=(i-mid)*3.4,y=Math.abs(i-mid)*7,ov=n<=5?.05:.05+(n-5)*.075;
  return`<div class="cd hc ring f${d.f}${ok?' ok':''}${sel?' sel':''}${extra}" data-hand="${i}" data-id="${id}" tabindex="0" style="transform:translateY(${y}px) rotate(${rot}deg);margin-inline:calc(var(--hw)*-${ov})">
${ok?'<span class="glw"></span>':''}<span class="cost">${d.c}</span>${art(id)}<div class="nb">${d.n}</div>
<div class="tb"><div class="tl">${TY[d.t]}</div><div class="tx">${cardText(d)}</div></div>
${d.t!=='ord'?`<span class="opb">${d.op}</span><b class="st at">${d.a}</b><b class="st hp">${d.h}</b>`:''}</div>`;
}
const pips=P=>`<div class="pips">${Array.from({length:Math.min(14,Math.max(10,P.mk,P.k))},(_,i)=>`<i class="${i<P.k?(i>=P.mk?'on ex':'on'):i<P.mk?'av':''}"></i>`).join('')}</div>`;
const IC={
set:'<path d="M8.6 1h2.8l.5 2.4 1.6.9 2.3-.9 1.4 2.4-1.8 1.6v1.8l1.8 1.6-1.4 2.4-2.3-.9-1.6.9-.5 2.4H8.6l-.5-2.4-1.6-.9-2.3.9-1.4-2.4 1.8-1.6V7.6L2.8 6l1.4-2.4 2.3.9 1.6-.9zM10 7a3 3 0 1 0 0 6a3 3 0 0 0 0-6z"/>',
mus:'<path d="M8 3v10.5A3 3 0 1 0 10 16V7h6V3z"/>',
sfx:'<path d="M3 8h4l5-4v12l-5-4H3z"/><path d="M14 6q3 4 0 8M16 4q5 6 0 12" stroke="currentColor" stroke-width="1.5" fill="none"/>',
fs:'<path d="M2 2h6v2H4v4H2zM12 2h6v6h-2V4h-4zM2 12h2v4h4v2H2zM16 12h2v6h-6v-2h4z"/>',
menu:'<path d="M3 5h14v2H3zM3 9h14v2H3zM3 13h14v2H3z"/>'};
const ib=(a,ic,t,off)=>`<button class="ib${off?' off':''}" data-a="${a}" title="${t}" aria-label="${t}"><svg viewBox="0 0 20 20">${IC[ic]}</svg></button>`;
const ctrls=()=>ib('mus','mus','Música',!SET.music)+ib('sfx','sfx','Efectos',!SET.sfx)+ib('set','set','Ajustes')+ib('fs','fs','Pantalla completa')+ib('menu','menu','Menú');
const crest=(pl)=>{const P=G.p[pl];return`<div class="crest" style="--fc:${F[P.f].c}"><div class="emb">${sig(P.f)}</div><div><b>${F[P.f].n}</b><small>${pl===0?'Vos':'Enemigo'}</small></div></div>`};
function nothingLeft(){
  if(!myTurn())return false;
  if(G.p[0].hand.some((_,i)=>canPlay(0,i)))return false;
  return!unitsOf(0).some(u=>ready(u)&&(targets(u).length||canMove(u)));
}
function render(){
  if(!G){renderMenu();return}
  const hl=hlSet(),me=G.p[0],en=G.p[1],fo=G.front.o;
  const old={};if(!RM)root.querySelectorAll('#board [data-key]').forEach(e=>{const r=e.getBoundingClientRect();old[e.dataset.key]=[r.left,r.top]});
  if(G.sel==null&&!(typeof DR!=='undefined'&&DR.c&&DR.c.g)){FX.arrow=null;document.getElementById('prev')?.remove()}
  const foN=fo===null?'Nadie':F[G.p[fo].f].n;
  const drawFrom=G.phase==='play'?lastHand:99;lastHand=me.hand.length;
  root.innerHTML=`${railHTML()}<main id="board" style="--mc:${F[me.f].c};--ec:${F[en.f].c}">
<div class="bar e">${crest(1)}<div class="backs">${en.hand.map(()=>'<i></i>').join('')}</div><div class="deck" title="Mazo enemigo"><b>${en.deck.length}</b></div>
<span class="sp"></span><div class="res"><span class="l">Suministros</span><span class="v">${en.k}<small>/${en.mk}</small></span>${pips(en)}</div>
<span class="sp"></span><div style="display:flex;gap:6px">${ctrls()}</div></div>
<div class="lane" id="esup">${en.sup.slice(0,en.hqi).map(u=>unitHTML(u,1,hl)).join('')}${hqCard(1,hl)}${en.sup.slice(en.hqi).map(u=>unitHTML(u,1,hl)).join('')}</div>
<div class="front${fo!==null?' o'+G.p[fo].f:''}${hl.mv?' mv':''}" data-zone="front" style="--fc:${fo!==null?F[G.p[fo].f].c:'#a99878'}"><span class="ftag">Primera línea · <b>${foN}</b></span>
${G.front.u.map(u=>unitHTML(u,fo,hl)).join('')||'<span class="em">Tierra de nadie</span>'}</div>
<div class="lane" id="msup">${me.sup.slice(0,me.hqi).map(u=>unitHTML(u,0,hl)).join('')}${hqCard(0,hl)}${me.sup.slice(me.hqi).map(u=>unitHTML(u,0,hl)).join('')}</div>
<div class="bar m">${crest(0)}<div class="deck" title="Tu mazo"><b>${me.deck.length}</b></div><span class="sp"></span>
<div class="res"><span class="l">Suministros</span><span class="v">${me.k}<small>/${me.mk}</small></span>${pips(me)}</div><span class="sp"></span>
<button class="endb${nothingLeft()?' go':''}" data-a="end" ${myTurn()?'':'disabled'}>${G.turn===0?(G.pend!=null||G.sel!=null?'Cancelar':'Fin de turno'):'Turno enemigo'}</button></div>
<div class="hand">${me.hand.map((id,i)=>handCard(id,i,myTurn()&&canPlay(0,i),G.pend===i,i>=drawFrom?' drw':'')).join('')}</div>
</main>
<aside id="side" style="--mc:${F[me.f].c};--ec:${F[en.f].c}"><div class="pv" id="pv"></div><div class="lg"><p class="ph" style="border:0;padding:0">Parte de guerra · Turno ${G.round}</p>${G.log.slice(0,30).map(l=>`<p class="l${l.pl??''}">${l.s}</p>`).join('')}</div></aside>
${G.phase==='mull'?mullHTML():''}${MN.set?setHTML():''}${G.over&&G.ended?overHTML():''}`;
  G.fx.forEach(f=>{const e=el(f.key);if(!e||f.v===0||f.v==='')return;const s=document.createElement('span');s.className='fxn'+(f.c?' '+f.c:'');s.textContent=typeof f.v==='number'?String(f.v):f.v;e.appendChild(s)});
  G.fx=[];
  if(!RM)root.querySelectorAll('#board [data-key]').forEach(e=>{const o=old[e.dataset.key];if(!o||e.classList.contains('spn')||e.classList.contains('dy'))return;const r=e.getBoundingClientRect(),dx=o[0]-r.left,dy=o[1]-r.top,m=Math.abs(dx)+Math.abs(dy);if(m>3&&m<900)e.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'})});
  drawPV();
}
function railHTML(){
  const fo=G.front.o,pw=pl=>unitsOf(pl).reduce((a,u)=>a+Math.max(0,u.a)+Math.max(0,u.h),0),a=pw(0),b=pw(1),t=a+b||1;
  const blk=pl=>{const P=G.p[pl],us=unitsOf(pl);return`<div class="box vsb" style="--fc:${F[P.f].c}"><div class="t">${sig(P.f)}${pl===0?'Vos':'Enemigo'}</div>
<dl><dt>Bastión</dt><dd>${Math.max(0,P.hq)}</dd><dt>Unidades</dt><dd>${us.length}</dd><dt>Ataque total</dt><dd>${us.reduce((s,u)=>s+u.a,0)}</dd>
<dt>Mano · Mazo</dt><dd>${P.hand.length} · ${P.deck.length}</dd><dt>Abatidas</dt><dd>${P.st.kill}</dd></dl></div>`};
  const tc=G.turn===0?F[G.p[0].f].c:F[G.p[1].f].c;
  return`<aside id="rail"><div class="tcount" style="--tc:${tc}"><span class="ph">Turno</span><b>${G.round}</b><small>${G.over?'Fin de la batalla':G.turn===0?'Te toca':'Mueve el enemigo'}</small></div>
<div><p class="ph">Primera línea</p><div class="box fl1" style="--fc:${fo===null?'#7a6a52':F[G.p[fo].f].c}"><div class="emb">${fo===null?'<svg viewBox="0 0 40 40"><path d="M4 20h32M10 14l20 12M10 26l20-12" stroke="#7a6a52" stroke-width="3"/></svg>':sig(G.p[fo].f)}</div>
<div><b>${fo===null?'Nadie la controla':fo===0?'La controlás vos':'La tiene el enemigo'}</b><span>${G.front.u.length} de 5 unidades</span></div></div></div>
<div><p class="ph">Fuerza en el campo</p><div class="pw"><i style="width:${a/t*100}%;background:${F[G.p[0].f].c}"></i><i style="width:${b/t*100}%;background:${F[G.p[1].f].c}"></i></div><div class="pwl"><span>Vos ${a}</span><span>${b} Enemigo</span></div></div>
${blk(1)}${blk(0)}
${SET.tips?'':'<!--'}<div class="tipw"><p class="ph">Consejo</p><div class="tip">${tipTxt()}</div></div>${SET.tips?'':'-->'}</aside>`;
}
function tipTxt(){
  const fo=G.front.o,me=G.p[0];
  if(G.pend!=null)return'Elegí una unidad resaltada para la orden. <b>Esc</b> cancela.';
  if(G.sel!=null){const w=where(G.sel);if(w&&canMove(w.u))return'Tocá la <b>primera línea</b> para avanzar, o atacá un objetivo en rojo.';return'Atacá un objetivo marcado en rojo.'}
  if(G.p[1].hq<=unitsOf(0).filter(u=>ready(u)&&targets(u).some(t=>t.k==='hq')).reduce((s,u)=>s+u.a,0))return'<b>¡Tenés daño letal!</b> Mandá todo contra el bastión.';
  if(fo===1)return'El enemigo tiene la primera línea. Limpiala desde tu retaguardia o con <b>artillería</b> antes de avanzar.';
  if(fo===null&&unitsOf(0).length)return'La primera línea está libre: <b>avanzá</b> para amenazar el bastión enemigo.';
  if(fo===0)return'Controlás la primera línea: tus unidades ahí pueden pegarle a la <b>retaguardia y al bastión</b>.';
  if(me.hq<=8)return'Tu bastión está en peligro. Poné unidades con <b>Guardia</b> en tu retaguardia.';
  return'Gastá todos tus suministros cada turno: lo que no usás, se pierde.';
}
function mullHTML(){
  return`<div class="ov"><div class="pan ring mull"><h2>Mano inicial</h2><p>Tocá las cartas que querés devolver al mazo. Después robás reemplazos.</p>
<div class="cards">${G.p[0].hand.map((id,i)=>handCard(id,i,true,false,G.mull[i]?' x':'').replace(/style="[^"]*"/,'')).join('')}</div>
<div class="ctr"><button class="btn" data-a="mull">A la trinchera</button></div></div></div>`;
}
function overHTML(){
  const w=G.over==='win',a=G.p[0].st,b=G.p[1].st,wf=G.p[w?0:1].f;
  return`<div class="ov"><div class="pan ring" style="text-align:center"><div class="win" style="background-image:url(${IMG['hero'+wf]})"></div><h2 style="color:${w?'#ffd76a':'#ff5a4a'}">${w?'Victoria':'Derrota'}</h2>
<p style="color:#e8dcc0;font-size:19px;margin:8px 0 0;text-shadow:0 2px 4px #000">${w?'El bastión enemigo arde. La trinchera es tuya.':'Tu bastión cayó. El barro se queda con todo.'}</p>
<div class="stats"><span></span><span class="hd">Vos</span><span class="hd">Enemigo</span>
<span>Daño al bastión</span><b>${a.dmg}</b><b>${b.dmg}</b><span>Unidades abatidas</span><b>${a.kill}</b><b>${b.kill}</b><span>Cartas jugadas</span><b>${a.play}</b><b>${b.play}</b><span>Turnos</span><b>${G.round}</b><b></b></div>
<div class="ctr"><button class="btn" data-a="again">Revancha</button><button class="btn alt" data-a="menu2">Menú</button></div></div></div>`;
}
function drawPV(){
  const pv=document.getElementById('pv');if(!pv)return;
  if(!PV){pv.innerHTML='<p class="hint0">Pasá el mouse por una carta para verla en grande.</p>';return}
  if(PV.id.startsWith('hq')){const f=PV.id[2];pv.innerHTML=`<div class="cd hc ring f${f}">${art(PV.id)}<div class="nb">${HQN[f]}</div><div class="tb"><div class="tl">Bastión · ${F[f].n}</div><div class="tx">Si llega a 0, perdés. Solo lo protegen las <b>Guardias</b> que tiene pegadas al lado.</div></div></div>`;return}
  const d=DEF[PV.id],u=PV.uid!=null?where(PV.uid)?.u:null;if(!d){pv.innerHTML='';return}
  const ks=[...new Set([...(d.kw||[]),...(u?u.kw:[])])];
  const gl=ks.map(k=>`<p class="gl"><b>${KW[k][0]}:</b> ${KW[k][1]}</p>`).join('')+(d.t==='art'?'<p class="gl"><b>Distancia:</b> ataca cualquier línea y no recibe daño de vuelta.</p>':'')+(u&&u.inf?'<p class="gl"><b>Infectada:</b> pierde 1 de vida al inicio de cada turno de su dueño.</p>':'');
  pv.innerHTML=cardFace(PV.id).replace(/<b class="st at">\d+<\/b><b class="st hp">\d+<\/b>/,u?`<b class="st at">${u.a}</b><b class="st hp">${Math.max(0,u.h)}</b>`:'$&')+`<p class="fl">«${d.fl||''}»</p>${gl}${d.t!=='ord'?'<p class="gl"><b>Operación '+d.op+':</b> lo que cuesta mover o atacar con ella.</p>':''}`;
}
function rec(){try{return JSON.parse(localStorage.getItem('tdn-rec')||'{}')}catch(e){return{}}}
function renderMenu(){
  const scr=MN.scr||'home',r=rec(),w=r.w||0,l=r.l||0;
  const back=`<button class="mback" data-go="${scr==='ia'?'modo':'home'}"><svg viewBox="0 0 20 20"><path d="M12 3l-7 7 7 7 1.5-1.5L8 10l5.5-5.5z"/></svg>Volver</button>`;
  let body='';
  if(scr==='home'){
    const it=(go,t,d,dis)=>`<button class="mi${dis?' dis':''}" ${dis?'data-soon="1"':`data-go="${go}"`}><b>${t}</b><small>${d}</small>${dis?'<em>Próximamente</em>':''}</button>`;
    body=`<div class="home"><div class="hl">
<h1>Tierra de Nadie</h1><p class="tag">Ocho siglos de cruzada, atascados en el barro.</p>
<nav class="mnav"><button class="mplay" data-go="modo">Jugar</button>
${it('','Mazos','Armá tu propio mazo',1)}${esEditor()?it('taller','Taller','Diseño del juego'):''}
${it('how','Cómo se juega','Reglas en un minuto')}${it('set','Ajustes','Sonido, velocidad y efectos')}</nav></div>
<aside class="hr"><div class="prof"><div class="pav">${sig(MN.f)}</div><div class="pinfo">${ACC.user?`<b>${escH(ACC.perfil?.nombre||nombreDe(ACC.user))}</b><small>${esEditor()?'Editor del juego · ':''}<button class="lnk" data-a="salir">Cerrar sesión</button></small>`:`<b>Invitado</b><small>Jugás contra la IA sin cuenta</small>`}</div>${ACC.user?'':`<button class="gbtn" data-a="entrar"><svg viewBox="0 0 24 24"><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2-1.9 3.2-4.7 3.2-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7H2.1a11 11 0 0 0 0 9.9z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.2 1.6l3.1-3.1A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4z"/></svg>Entrar con Google</button>`}</div>
<div class="rcd"><p class="ph">Tu campaña</p><div class="rgrid"><span><b>${w}</b>Victorias</span><span><b>${l}</b>Derrotas</span><span><b>${w+l?Math.round(w/(w+l)*100):0}%</b>Efectividad</span></div></div>
<div class="news"><p class="ph">Novedades del frente</p><ul><li><b>Peregrinos de la Trinchera:</b> la quinta facción. Sus mártires fortalecen a los de al lado.</li><li><b>Arrastrá y soltá</b> las cartas donde quieras, con vista previa.</li><li><b>Guardia</b> ahora protege solo lo que tiene al lado.</li><li>Cartas de <b>economía</b> en todas las facciones.</li></ul></div></aside></div>`;
  }else if(scr==='taller'&&esEditor()){
    body=renderTaller();
  }else if(scr==='modo'){
    const md=(go,img,t,d,dis)=>`<button class="mode ring${dis?' dis':''}" ${dis?'data-soon="1"':`data-go="${go}"`}>${art(img)}<div class="mb"><h3>${t}</h3><p>${d}</p>${dis?'<em>Próximamente</em>':''}</div></button>`;
    body=`<div class="mpage">${back}<h2 class="mt">Elegí cómo jugar</h2><div class="modes">
${md('ia','heroA','Contra la IA','Elegí facción, rival y dificultad. Ideal para aprender y probar estrategias.')}
${md('','heroH','Online','Enfrentate a otros jugadores y subí en el ranking semanal e histórico.',1)}
${md('','heroP','Desafío diario','Una batalla con reglas especiales, distinta cada día.',1)}</div></div>`;
  }else{
    body=`<div class="mpage">${back}<h2 class="mt">Contra la IA</h2>${MN.draft?'<p class="tdraft">Estás probando el <b>borrador</b> del Taller. Lo que ves todavía no lo tiene nadie más.</p>':''}<div class="mw2"><div class="mh">Tu facción</div>
<div class="facs">${Object.keys(F).map(f=>`<button class="fac ring f${f}${MN.f===f?' on':''}" data-f="${f}" style="--fc:${F[f].c}">${art('hero'+f)}<div class="emb">${sig(f)}</div><span class="chk">Elegida</span><div class="fb"><h3>${F[f].n}</h3><p>${F[f].d}</p></div></button>`).join('')}</div>
<div class="orow"><div><div class="mh">Rival</div><div class="opts"><button class="opt${MN.e==='R'?' on':''}" data-e="R">Al azar</button>${Object.keys(F).filter(f=>f!==MN.f).map(f=>`<button class="opt${MN.e===f?' on':''}" data-e="${f}">${F[f].n}</button>`).join('')}</div>
</div><div><div class="mh">Dificultad · ${DIFF[MN.d][1]}</div><div class="opts">${DIFF.map((d,i)=>`<button class="opt${MN.d===i?' on':''}" data-d="${i}" title="${d[1]}">${d[0]}</button>`).join('')}</div></div></div>
<div class="ctr"><button class="btn" data-a="start">A la guerra</button></div></div></div>`;
  }
  root.innerHTML=`<div class="menu s-${scr}"><div class="mtop">${ib('mus','mus','Música',!SET.music)}${ib('set','set','Ajustes')}${ib('fs','fs','Pantalla completa')}</div>
${body}
${MN.how?`<div class="ov" data-a="howx"><div class="how"><h2>Cómo se juega</h2><ul>
<li>Tu <b>bastión</b> es la carta grande de tu retaguardia. Si llega a 0, perdés. Las curas pueden subirlo por encima de 20.</li>
<li>Cada turno ganás 1 de <b>suministro</b> máximo, hasta 10. Las cartas cuestan suministros, y mover o atacar con una unidad cuesta su <b>operación</b> (el círculo dorado).</li>
<li><b>Arrastrá</b> las cartas al lugar exacto donde las querés (o hacé clic). Las unidades llegan a tu retaguardia (máximo 4) y no actúan ese turno, salvo las de <b>Asalto</b>.</li>
<li>Desde la retaguardia, infantería y pesadas solo alcanzan la primera línea. Para atacar la retaguardia o el bastión enemigo, primero tenés que <b>avanzar</b>: seleccioná la unidad y tocá la primera línea.</li>
<li>La primera línea la controla un solo bando. Si la tiene el enemigo, tenés que vaciarla antes de entrar.</li>
<li>La <b>artillería</b> ataca cualquier línea y no recibe daño de vuelta. <b>Guardia</b> protege solo a lo que tiene <b>al lado</b>, incluido el bastión: la posición importa. <b>Sigilo</b> la ignora.</li>
<li><b>Plaga:</b> la unidad dañada queda infectada y pierde 1 de vida al empezar cada turno de su dueño.</li>
<li>Atajos: <b>Espacio</b> termina el turno, <b>Esc</b> cancela.</li></ul><div class="ctr"><button class="btn" data-a="howx">Entendido</button></div></div></div>`:''}
${MN.set?setHTML():''}<p class="fan">Juego fan sin fines comerciales, inspirado en el universo de Trench Crusade. Arte generado con Gemini. Música y sonido generados en vivo.</p></div>`;
}
function setHTML(){
  const sl=(k,l,min,max,st,fmt)=>`<label class="srow"><span>${l}</span><input type="range" id="s_${k}" data-set="${k}" min="${min}" max="${max}" step="${st}" value="${SET[k]}"><b id="v_${k}">${fmt(SET[k])}</b></label>`;
  const tg=(k,l,d)=>`<label class="srow tg"><span>${l}<small>${d}</small></span><input type="checkbox" id="s_${k}" data-set="${k}" ${SET[k]?'checked':''}><i></i></label>`;
  const pc=v=>Math.round(v*100)+'%';
  return`<div class="ov" data-a="setx"><div class="pan ring setp" data-stop="1"><h2>Ajustes</h2>
<div class="sgrid"><div><p class="ph">Sonido</p>${tg('music','Música','Canto llano y tambores')}${sl('mv','Volumen de música',0,1,.05,pc)}${tg('sfx','Efectos de sonido','Disparos, explosiones, cartas')}${sl('sv','Volumen de efectos',0,1,.05,pc)}</div>
<div><p class="ph">Juego</p>${sl('vel','Velocidad de animaciones',.5,2.5,.25,v=>'x'+v)}${tg('fx','Partículas','Chispas, humo y explosiones')}${tg('shake','Temblor de pantalla','Cuando cae un golpe fuerte')}${tg('conf','Confirmar fin de turno','Si todavía podés jugar algo')}${tg('tips','Consejos','El panel de consejos de la izquierda')}</div></div>
<div class="ctr"><button class="btn alt" data-a="setreset">Restablecer</button><button class="btn" data-a="setx">Listo</button></div></div></div>`;
}
function toast(s){const t=document.getElementById('toast');t.textContent=s;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2600)}
async function fullscreen(){
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch(e){toast('Acá no se puede: abrí el juego en su propia pestaña y apretá F11.')}
}
