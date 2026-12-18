/* ================= ARRASTRAR ================= */
const DR={c:null,swallow:false};
const inside=(e,x,y)=>{if(!e)return false;const r=e.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom};
const lineKids=box=>[...box.children].filter(k=>k.classList.contains('cd')&&k.id!=='gapm'&&!k.classList.contains('dy'));
function linePos(box,x){const pos=lineKids(box).filter(k=>{const r=k.getBoundingClientRect();return r.left+r.width/2<x}).length;return{pos}}
function makePh(c){
  let g;
  if(c.k==='hand'){const id=G.p[0].hand[c.i],d=DEF[id];const w=document.createElement('div');
    w.innerHTML=`<div class="cd u ring f${d.f}">${art(id)}<div class="nb">${d.n}</div><span class="opb">${d.op}</span>${d.arm?`<span class="arb">${d.arm}</span>`:''}<b class="st at">${d.a}</b><b class="st hp">${d.h}</b></div>`;g=w.firstChild}
  else{g=c.g.cloneNode(true);g.classList.remove('fly','drag');g.removeAttribute('style');g.removeAttribute('data-uid');g.removeAttribute('data-key')}
  g.id='gapm';g.classList.add('phc');return g}
function gapAt(box,x,c){let g=document.getElementById('gapm');if(!box){if(g)g.remove();return null}
  const pos=linePos(box,x).pos,ref=lineKids(box)[pos]||null;if(!g)g=makePh(c);
  let nx=g.nextElementSibling;while(nx&&!nx.classList.contains('cd'))nx=nx.nextElementSibling;
  if(g.parentNode!==box||nx!==ref)box.insertBefore(g,ref);return pos}
function dropZone(c,x,y){
  if(c.k==='hand'){const d=DEF[G.p[0].hand[c.i]];if(d.t!=='ord'&&inside(document.getElementById('msup'),x,y))return document.getElementById('msup')}
  else{const w=where(c.uid),fr=root.querySelector('.front');if(w&&canMove(w.u)&&inside(fr,x,y))return fr}
  return null}
function startDrag(c){
  const r=c.el.getBoundingClientRect();c.w=r.width;c.h=r.height;
  if(c.k==='hand'){const d=DEF[G.p[0].hand[c.i]];G.sel=null;G.pend=d.t==='ord'&&d.tg?c.i:null;render();const o=root.querySelector(`[data-hand="${c.i}"]`);if(o)o.style.opacity=.15;if(d.t!=='ord')document.getElementById('msup')?.classList.add('drop')}
  else{G.pend=null;G.sel=c.uid;render()}
  const g=c.el.cloneNode(true);g.classList.remove('rdy','sel','drw','spn');g.classList.add('fly','drag');g.style.cssText=`width:${r.width}px;height:${r.height}px;left:${r.left}px;top:${r.top}px;transform:rotate(-3deg) scale(1.05)`;if(c.k==='unit'){g.style.opacity=0;c.ox=r.left+r.width/2;c.oy=r.top+r.height/2}document.body.appendChild(g);c.g=g;sfx('click');
}
root.addEventListener('pointerdown',e=>{
  if(!G||!myTurn()||e.button)return;
  const h=e.target.closest('.hand [data-hand]'),u=e.target.closest('#msup [data-uid],.front [data-uid]');
  if(h){const i=+h.dataset.hand;if(canPlay(0,i))DR.c={k:'hand',i,x:e.clientX,y:e.clientY,el:h}}
  else if(u){const uid=+u.dataset.uid,w=where(uid);if(w&&w.pl===0&&ready(w.u))DR.c={k:'unit',uid,x:e.clientX,y:e.clientY,el:u}}
});
function showPrev(uid,t,x,y){let p=document.getElementById('prev');const w=where(uid);if(!t||!w){if(p)p.remove();return}
  const s=w.u,art=DEF[s.id].t==='art';let h;
  if(t.dataset.hq!=null)h=`<b>${TX('prev_bastion',{n:s.a})}</b>`;
  else{const tv=where(+t.dataset.uid);if(!tv)return;const v=tv.u,dm=Math.max(0,s.a-v.ar),r=art?0:Math.max(0,v.a-s.ar);
    h=`<b>${TX('prev_haces',{n:dm})}</b>${dm>=v.h?' · '+TX('prev_cae'):''}<br>${art?TX('prev_sinresp'):TX('prev_recibis',{n:r})+(r>=s.h?' · '+TX('prev_caes'):'')}`}
  if(!p){p=document.createElement('div');p.id='prev';document.body.appendChild(p)}
  p.innerHTML=h;p.style.left=Math.min(innerWidth-190,x+20)+'px';p.style.top=y+20+'px'}
function aim(uid,x,y){const e=el('u'+uid);if(!e){FX.arrow=null;return}const[ox,oy]=ctr(e),hit=document.elementFromPoint(x,y),t=hit&&hit.closest?hit.closest('.tgt'):null;
  FX.arrow={x1:ox,y1:oy,x2:x,y2:y,hot:!!t};showPrev(uid,t,x,y)}
addEventListener('pointermove',e=>{
  const c=DR.c;
  if(!c||!c.g){if(G&&G.sel!=null&&myTurn())aim(G.sel,e.clientX,e.clientY);else if(FX.arrow){FX.arrow=null;document.getElementById('prev')?.remove()}}
  if(!c)return;
  if(!c.g){if(Math.hypot(e.clientX-c.x,e.clientY-c.y)<10)return;if(!myTurn()){DR.c=null;return}startDrag(c)}
  c.g.style.left=e.clientX-c.w/2+'px';c.g.style.top=e.clientY-c.h/2+'px';
  const z=dropZone(c,e.clientX,e.clientY);gapAt(z,e.clientX,c);
  if(c.k==='hand'){c.g.style.transform=z?'translateY(-55%) scale(.42)':'rotate(-3deg) scale(1.05)';c.g.style.opacity=z?.75:.95}
  if(c.k==='unit'){if(z){FX.arrow=null;document.getElementById('prev')?.remove()}else aim(c.uid,e.clientX,e.clientY)}
});
async function endDrag(e,cancel){
  const c=DR.c;DR.c=null;if(!c||!c.g)return;DR.swallow=true;setTimeout(()=>DR.swallow=false,80);
  const x=e.clientX,y=e.clientY,z=cancel?null:dropZone(c,x,y),pos=z?linePos(z,x).pos:null;c.g.remove();gapAt(null);FX.arrow=null;document.getElementById('prev')?.remove();
  const hit=cancel?null:document.elementFromPoint(x,y),tu=hit?.closest?.('[data-uid]'),th=hit?.closest?.('[data-hq]');
  if(c.k==='hand'){const id=G.p[0].hand[c.i],d=DEF[id];
    if(d.t!=='ord'){if(z)return playSeq(0,c.i,undefined,pos)}
    else if(d.tg){if(tu&&orderTargets(0,id).some(v=>v.uid===+tu.dataset.uid))return playSeq(0,c.i,+tu.dataset.uid)}
    else if(!cancel&&y<(root.querySelector('.bar.m')?.getBoundingClientRect().top??0))return playSeq(0,c.i)}
  else{const s=where(c.uid);if(s){const ts=targets(s.u);
    if(tu&&ts.some(t=>t.k==='u'&&t.uid===+tu.dataset.uid))return attackSeq(c.uid,{k:'u',uid:+tu.dataset.uid});
    if(th&&ts.some(t=>t.k==='hq'&&t.pl===+th.dataset.hq))return attackSeq(c.uid,{k:'hq',pl:+th.dataset.hq});
    if(z)return moveSeq(c.uid,pos)}}
  G.sel=null;G.pend=null;render();
}
addEventListener('pointerup',e=>endDrag(e));addEventListener('pointercancel',e=>endDrag(e,true));
