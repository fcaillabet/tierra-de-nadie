/* ================= SECUENCIAS ANIMADAS ================= */
const el=k=>root.querySelector(`[data-key="${k}"]`);
const ctr=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
function shake(){if(!SET.shake)return;const b=document.getElementById('board');if(!b)return;b.classList.remove('qk');void b.offsetWidth;b.classList.add('qk')}
function fxBursts(list,mode){
  list.forEach(f=>{const e=el(f.key);if(!e)return;const[x,y]=ctr(e);
    if(f.c==='p')burst(x,y,'plague');else if(f.c==='g')burst(x,y,'holy');
    else if(typeof f.v==='number'&&f.v<0){burst(x,y,mode==='boom'||f.key.startsWith('hq')?'boom':'spark',f.key.startsWith('hq')?1.4:1)}});
}
function renderFx(mode){const l=[...G.fx];render();fxBursts(l,mode);return l}
async function settle(){
  renderFx();
  const dying=allUnits().filter(x=>x.h<=0);
  if(dying.length){sfx('die');dying.forEach(u=>{const e=el('u'+u.uid);if(e){const[x,y]=ctr(e);burst(x,y,'shards')}});await sleep(620)}
  cleanup();renderFx();
  if(G.over)await endGame();
}
function cardFace(id,extra=''){
  const d=DEF[id];
  return`<div class="cd hc ring f${d.f} ${extra}" data-id="${id}"><span class="cost">${d.c}</span>${art(id)}<div class="nb">${d.n}</div>
<div class="tb"><div class="tl">${TY[d.t]}</div><div class="tx">${cardText(d)}</div></div>
${d.t!=='ord'?`<span class="opb">${d.op}</span><b class="st at">${d.a}</b><b class="st hp">${d.h}</b>`:''}</div>`;
}
function makeFly(id,r){
  const w=document.createElement('div');w.innerHTML=cardFace(id,'fly');const f=w.firstChild;
  Object.assign(f.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  document.body.appendChild(f);return f;
}
async function anim(e,kf,o){try{await e.animate(kf,Object.assign({fill:'forwards'},o)).finished}catch(x){}}
async function attackSeq(uid,t){
  G.anim=true;G.sel=null;render();
  const w=where(uid),d=DEF[w.u.id],aE=el('u'+uid),tk=t.k==='hq'?'hq'+t.pl:'u'+t.uid,tE=el(tk);
  const raf=kw(w.u,'rafaga');
  if(aE&&tE&&!RM){
    const[ax,ay]=ctr(aE),[tx,ty]=ctr(tE);
    if(d.t==='art'){
      burst(ax,ay,'muzzle');sfx(raf?'mg':'whistle');
      if(raf){for(let i=0;i<5;i++){bolt(ax,ay,tx+R(-15,15),ty+R(-15,15),'#ffd070');await sleep(70)}}
      else{
        const s=document.createElement('div');s.className='shell';Object.assign(s.style,{position:'fixed',width:'16px',height:'16px',borderRadius:'50%',background:'radial-gradient(#fff6c8,#ffb020 50%,#ff400000 70%)',boxShadow:'0 0 22px #ffb020',zIndex:46,pointerEvents:'none'});document.body.appendChild(s);
        const peak=Math.min(ay,ty)-120;
        await anim(s,[{left:ax+'px',top:ay+'px'},{left:(ax+tx)/2+'px',top:peak+'px',offset:.5},{left:tx+'px',top:ty+'px'}],{duration:480,easing:'ease-in'});s.remove();
        sfx('cannon');
      }
    }else{
      sfx(d.t==='pes'?'heavy':'rifle');burst(ax,ay-20,'muzzle');
      aE.style.zIndex=10;
      aE.animate([{transform:'none'},{transform:`translate(${(tx-ax)*.15}px,${(ty-ay)*.15}px) scale(1.05)`,offset:.2},{transform:`translate(${(tx-ax)*.8}px,${(ty-ay)*.8}px) scale(1.14)`,offset:.5},{transform:'none'}],{duration:460,easing:'cubic-bezier(.5,0,.4,1)'});
      await sleep(230);sfx('hit');
    }
  }else sfx('hit');
  const r=doAttack(uid,t);
  if(r.hq){sfx('hq');shake()}
  renderFx(d.t==='art'&&!raf?'boom':'spark');
  await sleep(380);
  await settle();await sleep(100);G.anim=false;render();
}
async function playSeq(pl,i,t,pos){
  G.anim=true;G.pend=null;G.sel=null;
  const id=G.p[pl].hand[i],d=DEF[id];
  let from;
  if(pl===0){const e=root.querySelector(`[data-hand="${i}"]`);from=e?e.getBoundingClientRect():null}
  else{const e=root.querySelector('.backs')||root.querySelector('.bar.e');if(e){const r=e.getBoundingClientRect();from={left:r.left+r.width/2-40,top:r.top,width:80,height:111}}}
  if(pl===0){G.p[0].hand.splice(i,1);render();G.p[0].hand.splice(i,0,id)}
  if(from&&!RM){
    const f=makeFly(id,from),W=Math.min(innerHeight*.42,330)*.72,H=W/.72,cx=innerWidth/2-W/2,cy=innerHeight/2-H/2;
    sfx('draw');
    await anim(f,[{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px',transform:'rotate(0)'},{left:cx+'px',top:cy+'px',width:W+'px',height:H+'px',transform:'rotate(0)'}],{duration:320,easing:'cubic-bezier(.2,.8,.3,1)'});
    f.classList.add('cast');
    await sleep(pl===1?750:(d.t==='ord'?300:120));
    if(d.t!=='ord'){
      const lane=document.getElementById(pl===0?'msup':'esup'),lr=lane?lane.getBoundingClientRect():{left:innerWidth/2,width:0,top:innerHeight/2,height:0};
      await anim(f,[{transform:'scale(1)',opacity:1},{left:(lr.left+lr.width*.6)+'px',top:(lr.top+lr.height/2-H*.35)+'px',transform:'scale(.55)',opacity:.9}],{duration:260,easing:'ease-in'});
    }else{
      await anim(f,[{transform:'scale(1)',opacity:1,filter:'brightness(1)'},{transform:'scale(1.15)',opacity:0,filter:'brightness(2.5)'}],{duration:300});
    }
    f.remove();
  }
  sfx(d.t==='ord'?'ord'+d.f:d.t);
  const hp0=[G.p[0].hq,G.p[1].hq];
  const nu=play(pl,i,t,pos);
  const list=[...G.fx];render();G.fresh=[];
  if(nu!=null){const e=el('u'+nu);if(e){const[x,y]=ctr(e);burst(x,y+e.offsetHeight*.4,'dust');if(d.t==='pes'){shake();burst(x,y+e.offsetHeight*.4,'dust')}}}
  if(d.t==='ord'&&d.tg){const tE=t!=null&&el('u'+t);if(tE){const[x,y]=ctr(tE);bolt(innerWidth/2,innerHeight/2,x,y,d.tg==='enemy'?(d.f==='G'?'#9cd03a':'#ffb040'):'#ffe8a0')}}
  fxBursts(list,d.t==='ord'?'boom':'spark');
  if(d.e==='buff22'||d.e==='buff31'||d.e==='shield'||d.e==='grail'||d.on==='buff'||d.on==='armAlly')setTimeout(()=>sfx('buff'),150);
  if(d.e==='infAll'||d.on==='infRnd')setTimeout(()=>sfx('plague'),150);
  if(G.p[1-pl].hq<hp0[1-pl]){setTimeout(()=>{sfx('hq');shake()},200)}
  await sleep(d.t==='ord'?560:420);
  await settle();G.anim=false;render();
}
async function moveSeq(uid,pos){
  G.anim=true;G.sel=null;sfx('march');
  const e=el('u'+uid),fr=root.querySelector('.front');
  if(e&&fr&&!RM){const[ax,ay]=ctr(e),[fx,fy]=ctr(fr);e.style.zIndex=10;await anim(e,[{transform:'none'},{transform:`translate(${(fx-ax)*.5}px,${fy-ay}px) scale(1.05)`}],{duration:340,easing:'ease-in-out'})}
  doMove(uid,pos);G.fresh.push(uid);render();G.fresh=[];
  const n=el('u'+uid);if(n){const[x,y]=ctr(n);burst(x,y+n.offsetHeight*.4,'dust')}
  await sleep(300);G.anim=false;render();
}
function banner(txt,c){const b=document.getElementById('banner');b.firstChild.textContent=txt;b.style.setProperty('--bc',c);b.classList.remove('on');void b.offsetWidth;b.classList.add('on')}
async function startTurn(pl){
  G.turn=pl;if(pl===0)G.round++;
  const P=G.p[pl];if(P.mk<10)P.mk++;P.k=P.mk;draw(pl,true);
  unitsOf(pl).forEach(u=>{u.used=0;u.sick=false});
  unitsOf(pl).forEach(u=>{if(DEF[u.id].turn==='healAdj')neighbors(u).forEach(v=>{if(v.h<v.mh){v.h=Math.min(v.mh,v.h+2);fx('u'+v.uid,'+2','g')}})});
  let pla=false;unitsOf(pl).forEach(u=>{if(u.inf){u.h-=1;fx('u'+u.uid,-1);fx('u'+u.uid,'','p');pla=true}});
  G.busy=pl===1;render();
  banner(pl===0?'Tu turno':'Turno enemigo',pl===0?F[G.p[0].f].c:F[G.p[1].f].c);
  sfx(pl===0?'bell':'horn');if(pl===0)setTimeout(()=>sfx('draw'),450);
  if(pla){await sleep(550);sfx('plague');await settle()}
  else check();
  if(G.over){await endGame();return}
  if(pl===1){await sleep(1100);await aiTurn()}
}
async function endTurn(){
  if(G.over||G.anim)return;G.sel=null;G.pend=null;sfx('click');
  await startTurn(1-G.turn);
}
async function endGame(){
  if(G.ended)return;G.ended=true;G.busy=true;
  try{const r=JSON.parse(localStorage.getItem('tdn-rec')||'{}');r[G.over==='win'?'w':'l']=(r[G.over==='win'?'w':'l']||0)+1;localStorage.setItem('tdn-rec',JSON.stringify(r))}catch(e){}
  const e=el('hq'+(G.over==='win'?1:0));if(e){const[x,y]=ctr(e);for(let i=0;i<4;i++){burst(x+R(-40,40),y+R(-40,40),'boom',1.3);sfx('hq');shake();await sleep(260)}}
  await sleep(500);sfx(G.over==='win'?'win':'lose');render();
}
