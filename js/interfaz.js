/* ================= RENDER ================= */
let lastHand=0;
const icons=u=>u.kw.map(k=>`<i title="${kwN(k)}"><svg viewBox="0 0 12 12">${ICO[k]}</svg></i>`).join('');
function cardText(d){
  const p=[];(d.kw||[]).forEach(k=>p.push('<b>'+kwN(k)+'</b>'));
  if(d.arm)p.push('<b>'+TX('ct_blindaje',{n:d.arm})+'</b>');
  if(d.t==='art')p.push('<b>'+TX('ct_distancia')+'</b>');
  let s=p.join(' · ');
  const ef=c=>TX('ef_'+c,EF[c]||c);
  if(d.on)s+=(s?'<br>':'')+'<b>'+TX('ct_llegar')+':</b> '+ef(d.on)+'.';
  if(d.die)s+=(s?'<br>':'')+'<b>'+TX(d.f==='P'?'ct_martir':'ct_morir')+':</b> '+ef(d.die)+'.';
  if(d.turn)s+=(s?'<br>':'')+'<b>'+TX('ct_turno')+':</b> '+TX('ct_healadj');
  const fxT=textoFx(d);if(fxT)s+=(s?'<br>':'')+fxT;
  const t=d.id?txC(d.id):(d.tx||d.txt);if(t)s+=(s?'<br>':'')+t;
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
  return`<div class="${c.join(' ')}" data-uid="${u.uid}" data-id="${u.id}" data-key="u${u.uid}" tabindex="0" aria-label="${TX('aria_unidad',{c:nC(u.id),a:u.a,h:u.h})}">
${art(u.id)}<div class="kws">${icons(u)}</div><div class="nb">${nC(u.id)}</div>
<span class="opb" title="${TX('tt_operacion')}">${d.op}</span>${u.ar?`<span class="arb" title="${TX('tt_blindaje')}">${u.ar}</span>`:''}
<b class="st at${u.a>d.a?' up':''}">${u.a}</b><b class="st hp${u.h<u.mh?' hurt':''}${u.mh>d.h?' up':''}">${Math.max(0,u.h)}</b></div>`;
}
function hqCard(pl,hl){
  const P=G.p[pl],pc=Math.min(1,Math.max(0,P.hq)/P.mhq);
  const c=['cd','hqc','ring','f'+P.f];if(hl.s.has('hq'+pl))c.push('tgt');if(P.hq<=6)c.push('low');if(P.hq>P.mhq)c.push('over');if(pc<.5)c.push('burn');
  if(G.fx.some(f=>f.key==='hq'+pl&&typeof f.v==='number'&&f.v<0))c.push('shk');
  return`<div class="${c.join(' ')}" data-hq="${pl}" data-key="hq${pl}" data-id="hq${P.f}" style="--rw:4px">${art('hq'+P.f)}
<div class="hqn">${hqN(P.f)}</div><div class="bar2"><i style="width:${pc*100}%"></i></div><div class="hqhp">${Math.max(0,P.hq)}</div></div>`;
}
function handCard(id,i,ok,sel,extra=''){
  const d=DEF[id],n=G?G.p[0].hand.length:1,mid=(n-1)/2,rot=(i-mid)*3.4,y=Math.abs(i-mid)*7,ov=n<=5?.05:.05+(n-5)*.075;
  return`<div class="cd hc ring f${d.f}${ok?' ok':''}${sel?' sel':''}${extra}" data-hand="${i}" data-id="${id}" tabindex="0" style="transform:translateY(${y}px) rotate(${rot}deg);margin-inline:calc(var(--hw)*-${ov})">
${ok?'<span class="glw"></span>':''}<span class="cost">${d.c}</span>${art(id)}<div class="nb">${nC(id)}</div>
<div class="tb"><div class="tl">${tyN(d.t)}</div><div class="tx">${cardText(d)}</div></div>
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
const ctrls=()=>ib('mus','mus',TX('musica'),!SET.music)+ib('sfx','sfx',TX('efectos'),!SET.sfx)+ib('set','set',TX('ajustes'))+ib('fs','fs',TX('pantalla'))+ib('menu','menu',TX('menu'));
const crest=(pl)=>{const P=G.p[pl];return`<div class="crest" style="--fc:${F[P.f].c}"><div class="emb">${sig(P.f)}</div><div><b>${fN(P.f)}</b><small>${pl===0?TX('vos'):TX('enemigo')}</small></div></div>`};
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
  const foN=fo===null?TX('nadie'):fN(G.p[fo].f);
  const drawFrom=G.phase==='play'?lastHand:99;lastHand=me.hand.length;
  const[zI,zD]=railHTML();
  root.innerHTML=`<aside id="rail">${zI}</aside><main id="board" style="--mc:${F[me.f].c};--ec:${F[en.f].c}">
<div class="bar e">${crest(1)}<div class="backs">${en.hand.map(()=>'<i></i>').join('')}</div><div class="deck" title="${TX('tt_mazo_enemigo')}"><b>${en.deck.length}</b></div>
<span class="sp"></span><div class="res"><span class="l">${TX('suministros')}</span><span class="v">${en.k}<small>/${en.mk}</small></span>${pips(en)}</div>
<span class="sp"></span><div style="display:flex;gap:6px">${ctrls()}</div></div>
<div class="lane" id="esup">${en.sup.slice(0,en.hqi).map(u=>unitHTML(u,1,hl)).join('')}${hqCard(1,hl)}${en.sup.slice(en.hqi).map(u=>unitHTML(u,1,hl)).join('')}</div>
<div class="front${fo!==null?' o'+G.p[fo].f:''}${hl.mv?' mv':''}" data-zone="front" style="--fc:${fo!==null?F[G.p[fo].f].c:'#a99878'}"><span class="ftag">${TX('primera_linea')} · <b>${foN}</b></span>
${G.front.u.map(u=>unitHTML(u,fo,hl)).join('')||'<span class="em">'+TX('tierra_nadie')+'</span>'}</div>
<div class="lane" id="msup">${me.sup.slice(0,me.hqi).map(u=>unitHTML(u,0,hl)).join('')}${hqCard(0,hl)}${me.sup.slice(me.hqi).map(u=>unitHTML(u,0,hl)).join('')}</div>
<div class="bar m">${crest(0)}<div class="deck" title="${TX('tt_tu_mazo')}"><b>${me.deck.length}</b></div><span class="sp"></span>
<div class="res"><span class="l">${TX('suministros')}</span><span class="v">${me.k}<small>/${me.mk}</small></span>${pips(me)}</div><span class="sp"></span>
<button class="endb${nothingLeft()?' go':''}" data-a="end" ${myTurn()?'':'disabled'}>${G.turn===0?(G.pend!=null||G.sel!=null?TX('btn_cancelar'):TX('btn_fin')):TX('turno_enemigo')}</button></div>
<div class="hand">${me.hand.map((id,i)=>handCard(id,i,myTurn()&&canPlay(0,i),G.pend===i,i>=drawFrom?' drw':'')).join('')}</div>
</main>
<aside id="side" style="--mc:${F[me.f].c};--ec:${F[en.f].c}">${zD}</aside>
${G.phase==='mull'?mullHTML():''}${MN.set?setHTML():''}${G.over&&G.ended?overHTML():''}`;
  G.fx.forEach(f=>{const e=el(f.key);if(!e||f.v===0||f.v==='')return;const s=document.createElement('span');s.className='fxn'+(f.c?' '+f.c:'');s.textContent=typeof f.v==='number'?String(f.v):f.v;e.appendChild(s)});
  G.fx=[];
  if(!RM)root.querySelectorAll('#board [data-key]').forEach(e=>{const o=old[e.dataset.key];if(!o||e.classList.contains('spn')||e.classList.contains('dy'))return;const r=e.getBoundingClientRect(),dx=o[0]-r.left,dy=o[1]-r.top,m=Math.abs(dx)+Math.abs(dy);if(m>3&&m<900)e.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'})});
  drawPV();
}
function railHTML(){
  const fo=G.front.o,pw=pl=>unitsOf(pl).reduce((a,u)=>a+Math.max(0,u.a)+Math.max(0,u.h),0),a=pw(0),b=pw(1),t=a+b||1;
  const blk=pl=>{const P=G.p[pl],us=unitsOf(pl);return`<div class="box vsb" style="--fc:${F[P.f].c}"><div class="t">${sig(P.f)}${pl===0?TX('vos'):TX('enemigo')}</div>
<dl><dt>${TX('r_bastion')}</dt><dd>${Math.max(0,P.hq)}</dd><dt>${TX('r_unidades')}</dt><dd>${us.length}</dd><dt>${TX('r_ataque')}</dt><dd>${us.reduce((s,u)=>s+u.a,0)}</dd>
<dt>${TX('r_manomazo')}</dt><dd>${P.hand.length} · ${P.deck.length}</dd><dt>${TX('r_abatidas')}</dt><dd>${P.st.kill}</dd></dl></div>`};
  const tc=G.turn===0?F[G.p[0].f].c:F[G.p[1].f].c;
  const B={
    turno:`<div class="blq b-turno tcount" style="--tc:${tc}"><span class="ph">${TX('turno')}</span><b>${G.round}</b><small>${G.over?TX('fin_batalla'):G.turn===0?TX('te_toca'):TX('mueve_enemigo')}</small></div>`,
    frente:`<div class="blq b-frente"><p class="ph">${TX('primera_linea')}</p><div class="box fl1" style="--fc:${fo===null?'#7a6a52':F[G.p[fo].f].c}"><div class="emb">${fo===null?'<svg viewBox="0 0 40 40"><path d="M4 20h32M10 14l20 12M10 26l20-12" stroke="#7a6a52" stroke-width="3"/></svg>':sig(G.p[fo].f)}</div>
<div><b>${fo===null?TX('fl_nadie'):fo===0?TX('fl_vos'):TX('fl_enemigo')}</b><span>${TX('fl_unidades',{n:G.front.u.length,m:R.primera_linea_max})}</span></div></div></div>`,
    fuerza:`<div class="blq b-fuerza"><p class="ph">${TX('fuerza')}</p><div class="pw"><i style="width:${a/t*100}%;background:${F[G.p[0].f].c}"></i><i style="width:${b/t*100}%;background:${F[G.p[1].f].c}"></i></div><div class="pwl"><span>${TX('vos')} ${a}</span><span>${b} ${TX('enemigo')}</span></div></div>`,
    resumenes:`<div class="blq b-resumenes">${blk(1)}${blk(0)}</div>`,
    vista:`<div class="blq b-vista pv" id="pv"></div>`,
    parte:`<div class="blq b-parte lg"><p class="ph" style="border:0;padding:0">${TX('parte',{n:G.round})}</p>${G.log.slice(0,30).map(l=>`<p class="l${l.pl??''}">${l.s}</p>`).join('')}</div>`
  };
  if(SET.tips)B.consejo=`<div class="blq b-consejo tipw"><p class="ph">${TX('consejo')}</p><div class="tip">${tipTxt()}</div></div>`;
  return zonas('juego',B);
}
function tipTxt(){
  const fo=G.front.o,me=G.p[0];
  if(G.pend!=null)return TX('tip_orden');
  if(G.sel!=null){const w=where(G.sel);if(w&&canMove(w.u))return TX('tip_mover');return TX('tip_atacar')}
  if(G.p[1].hq<=unitsOf(0).filter(u=>ready(u)&&targets(u).some(t=>t.k==='hq')).reduce((s,u)=>s+u.a,0))return TX('tip_letal');
  if(fo===1)return TX('tip_fl_enemigo');
  if(fo===null&&unitsOf(0).length)return TX('tip_fl_libre');
  if(fo===0)return TX('tip_fl_tuya');
  if(me.hq<=8)return TX('tip_peligro');
  return TX('tip_gasta');
}
function mullHTML(){
  return`<div class="ov"><div class="pan ring mull"><h2>${TX('mull_t')}</h2><p>${TX('mull_d')}</p>
<div class="cards">${G.p[0].hand.map((id,i)=>handCard(id,i,true,false,G.mull[i]?' x':'').replace(/style="[^"]*"/,'')).join('')}</div>
<div class="ctr"><button class="btn" data-a="mull">${TX('mull_b')}</button></div></div></div>`;
}
function overHTML(){
  const w=G.over==='win',a=G.p[0].st,b=G.p[1].st,wf=G.p[w?0:1].f;
  return`<div class="ov"><div class="pan ring" style="text-align:center"><div class="win" style="background-image:url(${IMG['hero'+wf]})"></div><h2 style="color:${w?'#ffd76a':'#ff5a4a'}">${w?TX('victoria'):TX('derrota')}</h2>
<p style="color:#e8dcc0;font-size:19px;margin:8px 0 0;text-shadow:0 2px 4px #000">${w?TX('victoria_d'):TX('derrota_d')}</p>
<div class="stats"><span></span><span class="hd">${TX('vos')}</span><span class="hd">${TX('enemigo')}</span>
<span>${TX('st_danio')}</span><b>${a.dmg}</b><b>${b.dmg}</b><span>${TX('st_abatidas')}</span><b>${a.kill}</b><b>${b.kill}</b><span>${TX('st_jugadas')}</span><b>${a.play}</b><b>${b.play}</b><span>${TX('st_turnos')}</span><b>${G.round}</b><b></b></div>
<div class="ctr"><button class="btn" data-a="again">${TX('revancha')}</button><button class="btn alt" data-a="menu2">${TX('menu')}</button></div></div></div>`;
}
function drawPV(){
  const pv=document.getElementById('pv');if(!pv)return;
  if(!PV){pv.innerHTML='<p class="hint0">'+TX('pv_hint')+'</p>';return}
  if(PV.id.startsWith('hq')){const f=PV.id[2];pv.innerHTML=`<div class="cd hc ring f${f}">${art(PV.id)}<div class="nb">${hqN(f)}</div><div class="tb"><div class="tl">${TX('pv_bastion',{f:fN(f)})}</div><div class="tx">${TX('pv_bastion_d')}</div></div></div>`;return}
  const d=DEF[PV.id],u=PV.uid!=null?where(PV.uid)?.u:null;if(!d){pv.innerHTML='';return}
  const ks=[...new Set([...(d.kw||[]),...(u?u.kw:[])])];
  const gl=ks.map(k=>`<p class="gl"><b>${kwN(k)}:</b> ${kwD(k)}</p>`).join('')+(d.t==='art'?'<p class="gl">'+TX('gl_distancia')+'</p>':'')+(u&&u.inf?'<p class="gl">'+TX('gl_infectada')+'</p>':'');
  pv.innerHTML=cardFace(PV.id).replace(/<b class="st at">\d+<\/b><b class="st hp">\d+<\/b>/,u?`<b class="st at">${u.a}</b><b class="st hp">${Math.max(0,u.h)}</b>`:'$&')+`<p class="fl">«${flC(PV.id)}»</p>${gl}${d.t!=='ord'?'<p class="gl">'+TX('gl_op',{n:d.op})+'</p>':''}`;
}
function rec(){try{return JSON.parse(localStorage.getItem('tdn-rec')||'{}')}catch(e){return{}}}
function renderMenu(){
  const scr=MN.scr||'home',r=rec(),w=r.w||0,l=r.l||0;
  const back=`<button class="mback" data-go="${scr==='ia'?'modo':'home'}"><svg viewBox="0 0 20 20"><path d="M12 3l-7 7 7 7 1.5-1.5L8 10l5.5-5.5z"/></svg>${TX('volver')}</button>`;
  let body='';
  if(scr==='home'){
    const it=(go,t,d,dis)=>`<button class="mi${dis?' dis':''}" ${dis?'data-soon="1"':`data-go="${go}"`}><b>${t}</b><small>${d}</small>${dis?`<em>${TX('pronto')}</em>`:''}</button>`;
    const B={
      titulo:`<div class="blq b-titulo"><h1>${TX('titulo')}</h1><p class="tag">${TX('lema')}</p></div>`,
      menu:`<nav class="blq b-menu mnav"><button class="mplay" data-go="modo">${TX('jugar')}</button>
${it('',TX('mazos'),TX('mazos_d'),1)}${it('wiki',TX('wiki','Wiki'),TX('wiki_d','Lore, reglas y todas las cartas'))}${esEditor()?it('taller',TX('taller'),TX('taller_d')):''}
${it('how',TX('como'),TX('como_d'))}${it('set',TX('ajustes'),TX('ajustes_d'))}</nav>`,
      perfil:`<div class="blq b-perfil prof"><div class="pav">${sig(MN.f)}</div><div class="pinfo">${ACC.user?`<b>${escH(ACC.perfil?.nombre||nombreDe(ACC.user))}</b><small>${esEditor()?TX('editor')+' · ':''}<button class="lnk" data-a="salir">${TX('cerrar')}</button></small>`:`<b>${TX('invitado')}</b><small>${TX('invitado_d')}</small>`}</div>${ACC.user?'':`<button class="gbtn" data-a="entrar"><svg viewBox="0 0 24 24"><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2-1.9 3.2-4.7 3.2-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7H2.1a11 11 0 0 0 0 9.9z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.2 1.6l3.1-3.1A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4z"/></svg>${TX('entrar_google')}</button>`}</div>`,
      campana:`<div class="blq b-campana rcd"><p class="ph">${TX('campana')}</p><div class="rgrid"><span><b>${w}</b>${TX('victorias')}</span><span><b>${l}</b>${TX('derrotas')}</span><span><b>${w+l?Math.round(w/(w+l)*100):0}%</b>${TX('efectividad')}</span></div></div>`,
      novedades:`<div class="blq b-novedades news"><p class="ph">${TX('novedades_t')}</p><ul>${TX('novedades')}</ul></div>`
    };
    const[zI,zD]=zonas('inicio',B);
    body=`<div class="home"><div class="hl">${zI}</div><aside class="hr">${zD}</aside></div>`;
  }else if(scr==='taller'&&esEditor()){
    body=renderTaller();
  }else if(scr==='modo'){
    const md=(go,img,t,d,dis)=>`<button class="mode ring${dis?' dis':''}" ${dis?'data-soon="1"':`data-go="${go}"`}>${art(img)}<div class="mb"><h3>${t}</h3><p>${d}</p>${dis?`<em>${TX('pronto')}</em>`:''}</div></button>`;
    body=`<div class="mpage">${back}<h2 class="mt">${TX('modo_t')}</h2><div class="modes">
${md('ia','heroA',TX('ia_t'),TX('ia_d'))}
${md('','heroH',TX('online'),TX('online_d'),1)}
${md('','heroP',TX('diario'),TX('diario_d'),1)}</div></div>`;
  }else{
    const dif=i=>[TX('dif'+i+'_n',DIFF[i][0]),TX('dif'+i+'_d',DIFF[i][1],{n:R.vida_bastion_dificil})];
    body=`<div class="mpage">${back}<h2 class="mt">${TX('ia_t')}</h2>${MN.draft?`<p class="tdraft">${TX('borrador_aviso')}</p>`:''}<div class="mw2"><div class="mh">${TX('tu_faccion')}</div>
<div class="facs">${Object.keys(F).map(f=>`<button class="fac ring f${f}${MN.f===f?' on':''}" data-f="${f}" style="--fc:${F[f].c}">${art('hero'+f)}<div class="emb">${sig(f)}</div><span class="chk">${TX('elegida')}</span><div class="fb"><h3>${fN(f)}</h3><p>${fD(f)}</p></div></button>`).join('')}</div>
<div class="orow"><div><div class="mh">${TX('rival')}</div><div class="opts"><button class="opt${MN.e==='R'?' on':''}" data-e="R">${TX('azar')}</button>${Object.keys(F).filter(f=>f!==MN.f).map(f=>`<button class="opt${MN.e===f?' on':''}" data-e="${f}">${fN(f)}</button>`).join('')}</div>
</div><div><div class="mh">${TX('dificultad')} · ${dif(MN.d)[1]}</div><div class="opts">${DIFF.map((d,i)=>`<button class="opt${MN.d===i?' on':''}" data-d="${i}" title="${dif(i)[1]}">${dif(i)[0]}</button>`).join('')}</div></div></div>
<div class="ctr"><button class="btn" data-a="start">${TX('a_la_guerra')}</button></div></div></div>`;
  }
  root.innerHTML=`<div class="menu s-${scr}"><div class="mtop">${ib('mus','mus',TX('musica'),!SET.music)}${ib('set','set',TX('ajustes'))}${ib('fs','fs',TX('pantalla'))}</div>
${body}
${MN.how?`<div class="ov" data-a="howx"><div class="how"><h2>${TX('como')}</h2><ul>
${[1,2,3,4,5,6,7,8].map(i=>`<li>${TX('how_'+i,{vida:R.vida_bastion,max:R.suministro_max,ret:R.retaguardia_max})}</li>`).join('')}</ul><div class="ctr"><button class="btn" data-a="howx">${TX('entendido')}</button></div></div></div>`:''}
${MN.set?setHTML():''}<p class="fan">${TX('fan')}</p></div>`;
}
function setHTML(){
  const sl=(k,l,min,max,st,fmt)=>`<label class="srow"><span>${l}</span><input type="range" id="s_${k}" data-set="${k}" min="${min}" max="${max}" step="${st}" value="${SET[k]}"><b id="v_${k}">${fmt(SET[k])}</b></label>`;
  const tg=(k,l,d)=>`<label class="srow tg"><span>${l}<small>${d}</small></span><input type="checkbox" id="s_${k}" data-set="${k}" ${SET[k]?'checked':''}><i></i></label>`;
  const pc=v=>Math.round(v*100)+'%';
  const idi=`<label class="srow sel"><span>${TX('set_idioma')}<small>${TX('set_idioma_d')}</small></span><select id="s_lang" data-set="lang">${IDIOMAS.map(L=>`<option value="${L}"${lang()===L?' selected':''}>${TX('lang_'+L,L)}</option>`).join('')}</select></label>`;
  return`<div class="ov" data-a="setx"><div class="pan ring setp" data-stop="1"><h2>${TX('ajustes')}</h2>
<div class="sgrid"><div><p class="ph">${TX('set_sonido')}</p>${tg('music',TX('musica'),TX('set_musica_d'))}${sl('mv',TX('set_mv'),0,1,.05,pc)}${tg('sfx',TX('set_sfx'),TX('set_sfx_d'))}${sl('sv',TX('set_sv'),0,1,.05,pc)}</div>
<div><p class="ph">${TX('set_juego')}</p>${idi}${sl('vel',TX('set_vel'),.5,2.5,.25,v=>'x'+v)}${tg('fx',TX('set_fx'),TX('set_fx_d'))}${tg('shake',TX('set_shake'),TX('set_shake_d'))}${tg('conf',TX('set_conf'),TX('set_conf_d'))}${tg('tips',TX('set_tips'),TX('set_tips_d'))}</div></div>
<div class="ctr"><button class="btn alt" data-a="setreset">${TX('restablecer')}</button><button class="btn" data-a="setx">${TX('listo')}</button></div></div></div>`;
}
function toast(s){const t=document.getElementById('toast');t.textContent=s;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2600)}
async function fullscreen(){
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch(e){toast(TX('t_fs'))}
}
