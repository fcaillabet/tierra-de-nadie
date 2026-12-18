/* ================= INPUT ================= */
root.addEventListener('pointerover',e=>{
  const c=e.target.closest('[data-id]');if(!c)return;
  const nv={id:c.dataset.id,uid:c.dataset.uid?+c.dataset.uid:null};
  if(PV&&PV.id===nv.id&&PV.uid===nv.uid)return;PV=nv;drawPV();if(c.matches('.hc.ok'))sfx('hover');
});
root.addEventListener('click',async e=>{
  ainit();if(DR.swallow)return;
  const a=e.target.closest('[data-a]')?.dataset.a;
  if(a==='set'){MN.set=1;sfx('click');render();return}
  if(a==='setx'){if(e.target.closest('[data-stop]')&&!e.target.closest('.btn'))return;MN.set=0;sfx('click');render();return}
  if(a==='setreset'){Object.assign(SET,{music:true,sfx:true,mv:.7,sv:1,vel:1,fx:true,shake:true,conf:false,tips:true});saveSet();applyVol();sfx('click');render();return}
  if(e.target.closest('[data-stop]'))return;
  if(a==='mus'){setMusic(!SET.music);render();return}
  if(a==='sfx'){setSfx(!SET.sfx);render();return}
  if(a==='fs'){fullscreen();return}
  if(a==='menu'||a==='menu2'){sfx('click');if(a==='menu'&&G&&!G.over&&G.phase==='play'){if(!G.qm){G.qm=1;toast(TX('t_menu_otra'));setTimeout(()=>{if(G)G.qm=0},2500);return}}G=null;PV=null;MN.scr=MN.scr==='ia'?'ia':'home';render();return}
  if(!G){
    const f=e.target.closest('[data-f]'),en=e.target.closest('[data-e]'),df=e.target.closest('[data-d]');
    if(f){MN.f=f.dataset.f;if(MN.e===MN.f)MN.e='R';sfx('click');render();return}
    if(en){MN.e=en.dataset.e;sfx('click');render();return}
    if(df){MN.d=+df.dataset.d;sfx('click');render();return}
    const go=e.target.closest('[data-go]')?.dataset.go;
    if(e.target.closest('[data-soon]')){sfx('click');toast(TX('t_pronto'));return}
    if(go==='how'){MN.how=1;sfx('click');render();return}
    if(go==='set'){MN.set=1;sfx('click');render();return}
    if(go==='taller'){if(!esEditor())return;abrirEstudio();return}
    if(go==='wiki'){sfx('draw');abrirWiki();return}
    if(go==='home'&&MN.draft){MN.draft=0;if(TL.pub)applyData(TL.pub)}
    if(go){MN.scr=go;sfx(go==='home'?'click':'draw');render();if(go==='taller')tallerScroll();return}
    if(a==='entrar'){sfx('click');entrar();return}
    if(a==='salir'){sfx('click');salir();return}
    const tf=e.target.closest('[data-tfac]');if(tf){TL.fac=tf.dataset.tfac;TL.sel=null;render();return}
    const tc=e.target.closest('[data-tcard]');if(tc){TL.sel=tc.dataset.tcard;render();return}
    const tp=e.target.closest('[data-tpick]');if(tp){const q=document.getElementById('tq');const c=TL.draft?.cartas[tp.dataset.tpick];if(q&&c){q.value='Sobre "'+c.n+'" ('+tp.dataset.tpick+'): ';q.focus()}return}
    if(a==='tprobar'){if(TL.draft){applyData(TL.draft);MN.draft=1;MN.scr='ia';sfx('bell');render()}return}
    if(a==='tsim'){if(!TL.busy&&TL.draft){tallerEnviar('Simulá el balance del borrador actual y decime qué facción está rota, si hay alguna.')}return}
    if(a==='how'){MN.how=1;sfx('click');render();return}
    if(a==='howx'){MN.how=0;sfx('click');render();return}
    if(a==='start'){sfx('bell');newGame()}
    return;
  }
  if(a==='again'){sfx('bell');newGame();return}
  if(G.phase==='mull'){
    const h=e.target.closest('[data-hand]');if(h){const i=+h.dataset.hand;G.mull[i]=!G.mull[i];sfx('draw');render();return}
    if(a==='mull')confirmMull();return;
  }
  if(G.over)return;
  if(a==='end'){if(G.pend!=null||G.sel!=null){G.pend=null;G.sel=null;sfx('click');render()}else if(myTurn()){if(SET.conf&&!nothingLeft()&&!G.ce){G.ce=1;toast(TX('t_conf'));setTimeout(()=>{if(G)G.ce=0},2500);return}endTurn()}return}
  if(!myTurn())return;
  const hEl=e.target.closest('[data-hand]');
  if(hEl){const i=+hEl.dataset.hand;G.sel=null;
    if(G.pend===i){G.pend=null;render();return}
    if(!canPlay(0,i)){const d=DEF[G.p[0].hand[i]];toast(G.p[0].k<d.c?TX('t_sinsum'):d.t==='ord'?TX('t_sinobj'):TX('t_retllena',{n:R.retaguardia_max}));return}
    if(DEF[G.p[0].hand[i]].tg){G.pend=i;sfx('click');render()}else await playSeq(0,i);
    return}
  const uEl=e.target.closest('[data-uid]');
  if(uEl){const uid=+uEl.dataset.uid,w=where(uid);if(!w)return;
    if(G.pend!=null){if(orderTargets(0,G.p[0].hand[G.pend]).some(x=>x.uid===uid)){await playSeq(0,G.pend,uid)}else{G.pend=null;render()}return}
    if(G.sel!=null&&w.pl===1){const s=where(G.sel);if(s&&targets(s.u).some(t=>t.k==='u'&&t.uid===uid))await attackSeq(G.sel,{k:'u',uid});else toast(TX('t_nollega'));return}
    if(w.pl===0){
      if(G.sel===uid){G.sel=null;render();return}
      if(!ready(w.u)){toast(w.u.sick&&!kw(w.u,'asalto')?TX('t_recien'):w.u.used>=maxAtk(w.u)?TX('t_yaactuo'):TX('t_sinsum'));return}
      G.sel=uid;sfx('click');render();return}
  }
  const hq=e.target.closest('[data-hq]');
  if(hq&&G.sel!=null){const pl=+hq.dataset.hq,s=where(G.sel);if(s&&targets(s.u).some(t=>t.k==='hq'&&t.pl===pl)){await attackSeq(G.sel,{k:'hq',pl});return}}
  const fr=e.target.closest('[data-zone="front"]');
  if(fr&&G.sel!=null){const s=where(G.sel);if(s&&canMove(s.u)){await moveSeq(G.sel);return}}
  if(G.sel!=null||G.pend!=null){G.sel=null;G.pend=null;render()}
});
document.addEventListener('keydown',e=>{
  if(typeof ES!=='undefined'&&ES.abierto)return;
  if(typeof WK!=='undefined'&&WK.abierto)return;
  if(!G)return;
  if(e.key==='Escape'&&(G.sel!=null||G.pend!=null)){G.sel=null;G.pend=null;render()}
  if(e.key===' '&&!e.target.matches('[data-uid],[data-hand],button')){e.preventDefault();if(myTurn())endTurn()}
  if(e.key==='Enter'&&e.target.matches('[data-uid],[data-hand]')){e.preventDefault();e.target.click()}
});
document.addEventListener('fullscreenchange',()=>render());

function boot(d){
  if(d&&d.MN)MN=d.MN;
  if(d&&d.G&&d.G.p){G=d.G;G.anim=false;G.fx=[];G.fresh=[];
    if(G.over){G.ended=true;G.busy=true;render()}
    else if(G.turn===1&&G.phase==='play'){render();aiTurn()}
    else{G.busy=false;render()}}
  else render();
}
cargarJuegoPublicado().then(J=>{if(J)applyData(J)}).catch(()=>{}).finally(()=>preload(()=>{document.getElementById('loading').remove();hot?.ready?hot.ready(boot):boot(hot?.data??{});if(typeof wkDesdeHash==='function')wkDesdeHash()}));

root.addEventListener('input',e=>{const k=e.target.dataset?.set;if(!k)return;
  SET[k]=e.target.type==='checkbox'?e.target.checked:e.target.tagName==='SELECT'?e.target.value:+e.target.value;saveSet();applyVol();
  const v=document.getElementById('v_'+k);if(v)v.textContent=k==='vel'?'x'+SET[k]:Math.round(SET[k]*100)+'%';
  if(k==='lang'){if(typeof document!=='undefined')document.documentElement.lang=SET.lang==='en'?'en':'es';render();setTimeout(()=>document.getElementById('s_lang')?.focus(),0);return}
  if(['tips'].includes(k))render();});

root.addEventListener('submit',e=>{if(e.target.id==='tform'){e.preventDefault();const q=document.getElementById('tq');const v=q.value;q.value='';tallerEnviar(v)}});
root.addEventListener('keydown',e=>{if(e.target.id==='tq'&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();document.getElementById('tform').requestSubmit()}});
root.addEventListener('change',e=>{if(e.target.id==='tup'){tallerSubir(e.target.files[0]);e.target.value=''}});
iniciarCuenta();
