/* ================= ESTADO ================= */
const root=document.getElementById('root');
const hot=window.claude?.hot;
let G=null,MN={f:'A',e:'R',d:1},PV=null;
hot?.snapshot(()=>({G,MN}));
const sleep=ms=>new Promise(r=>setTimeout(r,ms/(SET.vel||1)));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const kw=(u,k)=>u.kw.includes(k);
const pick=a=>a[Math.random()*a.length|0];
const who=pl=>pl===0?'Vos':'El enemigo';
function log(s,pl){G.log.unshift({s,pl});if(G.log.length>60)G.log.length=60}
function fx(key,v,c){G.fx.push({key,v,c})}

function newGame(){
  const f=MN.f,e=MN.e==='R'?pick(Object.keys(F).filter(x=>x!==f)):MN.e;
  const mk=(fc,hq)=>({f:fc,hq,mhq:hq,deck:shuffle(Object.entries(DECK[fc]).flatMap(([id,n])=>Array(n).fill(id))),hand:[],sup:[],hqi:0,k:0,mk:0,st:{dmg:0,kill:0,play:0}});
  const big=MN.d===2;
  G={p:[mk(f,20),mk(e,big?25:20)],front:{o:null,u:[]},turn:0,round:0,n:0,log:[],fx:[],sel:null,pend:null,busy:false,over:null,phase:'mull',mull:[],diff:MN.d,fresh:[]};
  for(let i=0;i<4;i++)draw(0,true);
  for(let i=0;i<(big?6:5);i++)draw(1,true);
  G.mull=G.p[0].hand.map(()=>false);
  log('Se enfrentan '+F[f].n+' y '+F[e].n+'.');
  render();
}
function confirmMull(){
  const p=G.p[0],back=[];
  p.hand=p.hand.filter((id,i)=>{if(G.mull[i]){back.push(id);return false}return true});
  p.deck.push(...back);shuffle(p.deck);back.forEach(()=>draw(0,true));
  G.phase='play';sfx('draw');startTurn(0);
}
function draw(pl,quiet){
  const p=G.p[pl];
  if(!p.deck.length){p.fat=(p.fat||0)+1;p.hq-=p.fat;fx('hq'+pl,-p.fat);log(who(pl)+' se quedó sin mazo: el bastión sufre '+p.fat+'.',pl);return}
  const id=p.deck.pop();
  if(p.hand.length>=9){log('Mano llena: se quema '+DEF[id].n+'.',pl);return}
  p.hand.push(id);if(!quiet&&pl===0)sfx('draw');
}
const unitsOf=pl=>[...G.p[pl].sup,...(G.front.o===pl?G.front.u:[])];
const allUnits=()=>[...G.p[0].sup,...G.p[1].sup,...G.front.u];
function where(uid){
  for(const pl of[0,1]){const u=G.p[pl].sup.find(x=>x.uid===uid);if(u)return{u,pl,z:'sup'}}
  const u=G.front.u.find(x=>x.uid===uid);return u?{u,pl:G.front.o,z:'front'}:null;
}
const maxAtk=u=>kw(u,'rafaga')?2:1;
function ready(u){const w=where(u.uid);return!!w&&u.h>0&&u.used<maxAtk(u)&&(!u.sick||kw(u,'asalto'))&&G.p[w.pl].k>=DEF[u.id].op}
function canMove(u){const w=where(u.uid);return!!w&&w.z==='sup'&&u.used===0&&ready(u)&&DEF[u.id].t!=='art'&&(G.front.o===null||G.front.o===w.pl)&&G.front.u.length<5}
const isG=x=>x&&x!=='HQ'&&x.h>0&&kw(x,'guardia');
function supLine(pl){const P=G.p[pl];return[...P.sup.slice(0,P.hqi),'HQ',...P.sup.slice(P.hqi)].filter(x=>x==='HQ'||x.h>0)}
function openOf(arr,sg){return arr.filter((x,j)=>sg||isG(x)||!(isG(arr[j-1])||isG(arr[j+1])))}
function supRemove(P,u){const j=P.sup.indexOf(u);if(j<0)return;P.sup.splice(j,1);if(j<P.hqi)P.hqi--}
function targets(u){
  const w=where(u.uid);if(!w)return[];const e=1-w.pl,out=[],sg=kw(u,'sigilo');
  const fT=(G.front.o===e?G.front.u:[]).filter(x=>x.h>0);
  const addF=()=>openOf(fT,sg).forEach(x=>out.push({k:'u',uid:x.uid}));
  const addB=()=>openOf(supLine(e),sg).forEach(x=>out.push(x==='HQ'?{k:'hq',pl:e}:{k:'u',uid:x.uid}));
  if(DEF[u.id].t==='art'){addF();addB()}else if(w.z==='sup')addF();else addB();
  return out;
}
function hurt(v,n,src){if(n<=0)return;v.h-=n;fx('u'+v.uid,-n);if(src&&kw(src,'plaga')&&v.h>0&&!v.inf){v.inf=true;fx('u'+v.uid,'Plaga','p')}}
function doAttack(uid,t){
  const w=where(uid),u=w.u,d=DEF[u.id],P=G.p[w.pl];
  P.k-=d.op;u.used++;
  if(t.k==='hq'){G.p[t.pl].hq-=u.a;P.st.dmg+=u.a;fx('hq'+t.pl,-u.a);log(d.n+' golpea el bastión: '+u.a+'.',w.pl);return{hq:u.a}}
  const v=where(t.uid).u,dm=Math.max(0,u.a-v.ar);hurt(v,dm,u);
  let s=d.n+' ataca a '+DEF[v.id].n+' ('+dm+')';
  if(d.t!=='art'){const r=Math.max(0,v.a-u.ar);hurt(u,r,v);s+=' y recibe '+r}
  log(s+'.',w.pl);return{};
}
function doMove(uid,pos){
  const w=where(uid),u=w.u,p=G.p[w.pl];
  p.k-=DEF[u.id].op;supRemove(p,u);G.front.u.splice(pos??G.front.u.length,0,u);G.front.o=w.pl;u.used=maxAtk(u);
  log(DEF[u.id].n+' avanza a primera línea.',w.pl);
}
const mkU=id=>{const d=DEF[id];return{uid:++G.n,id,a:d.a,h:d.h,mh:d.h,ar:d.arm||0,kw:[...(d.kw||[])],sick:true,used:0,inf:false}};
function neighbors(u){const w=where(u.uid);if(!w)return[];const P=G.p[w.pl],line=(w.z==='sup'?[...P.sup.slice(0,P.hqi),'HQ',...P.sup.slice(P.hqi)]:G.front.u).filter(x=>x==='HQ'||x.h>0||x===u),i=line.indexOf(u);return[line[i-1],line[i+1]].filter(x=>x&&x!=='HQ'&&x.h>0)}
function runFx(code,pl,self,adj=[]){
  const e=1-pl,P=G.p[pl];
  if(code==='mAtk')adj.forEach(v=>{v.a++;fx('u'+v.uid,'+1','g')});
  if(code==='m11')adj.forEach(v=>{v.a++;v.h++;v.mh++;fx('u'+v.uid,'+1/+1','g')});
  if(code==='mGuard')adj.forEach(v=>{if(!kw(v,'guardia')){v.kw.push('guardia');fx('u'+v.uid,'Guardia','g')}});
  if(code==='mFront2'&&G.front.o===e)G.front.u.forEach(x=>{if(x.h>0)hurt(x,Math.max(0,2-x.ar))});
  if(code==='mHq3'){G.p[e].hq-=3;P.st.dmg+=3;fx('hq'+e,-3)}
  if(code==='mHeal3'){P.hq=Math.min(99,P.hq+3);fx('hq'+pl,'+3','g')}
  if(code==='atkAll')unitsOf(pl).forEach(v=>{if(v!==self&&v.h>0){v.a++;fx('u'+v.uid,'+1','g')}});
  if(code==='spawnPil'&&P.sup.length<4){const j=P.sup.indexOf(self);if(j>=0){const n=mkU('pe1');P.sup.splice(j+1,0,n);if(j<P.hqi)P.hqi++;G.fresh.push(n.uid)}}
  if(code==='buff'){const o=unitsOf(pl).filter(x=>x!==self&&x.h>0);if(o.length){const v=pick(o);v.a++;v.h++;v.mh++;fx('u'+v.uid,'+1/+1','g')}}
  if(code==='hq2'){G.p[e].hq-=2;P.st.dmg+=2;fx('hq'+e,-2)}
  if(code==='rnd2'){const o=unitsOf(e).filter(x=>x.h>0);if(o.length)hurt(pick(o),2)}
  if(code==='heal3'){P.hq=Math.min(99,P.hq+3);fx('hq'+pl,'+3','g')}
  if(code==='armAlly'){const o=unitsOf(pl).filter(x=>x!==self&&x.h>0);if(o.length){const v=pick(o);v.ar++;fx('u'+v.uid,'+Blindaje','g')}}
  if(code==='infRnd'){const o=unitsOf(e).filter(x=>x.h>0&&!x.inf);if(o.length){const v=pick(o);v.inf=true;fx('u'+v.uid,'Plaga','p')}}
  if(code==='draw1')draw(pl);
  if(code==='infF'){if(G.front.o===e)G.front.u.forEach(v=>{if(v.h>0&&!v.inf){v.inf=true;fx('u'+v.uid,'Plaga','p')}})}
}
function orderTargets(pl,id){const t=DEF[id].tg;return(t==='enemy'?unitsOf(1-pl):t==='ally'?unitsOf(pl):[]).filter(x=>x.h>0)}
function canPlay(pl,i){
  const id=G.p[pl].hand[i],d=DEF[id];if(!d||G.p[pl].k<d.c)return false;
  if(d.t==='ord')return!d.tg||orderTargets(pl,id).length>0;
  return G.p[pl].sup.length<4;
}
function play(pl,i,tuid,pos){
  const P=G.p[pl],id=P.hand[i],d=DEF[id],e=1-pl;
  P.k-=d.c;P.hand.splice(i,1);P.st.play++;
  if(d.t!=='ord'){
    const u=mkU(id);const k=pos??P.sup.length+1;if(k<=P.hqi){P.sup.splice(k,0,u);P.hqi++}else P.sup.splice(Math.min(k-1,P.sup.length),0,u);G.fresh.push(u.uid);
    log(who(pl)+' despliega '+d.n+'.',pl);
    if(d.on)runFx(d.on,pl,u);
    return u.uid;
  }
  log(who(pl)+' juega '+d.n+'.',pl);
  const v=tuid!=null?where(tuid)?.u:null;
  if(d.e==='dmg3'&&v)hurt(v,3);
  if(d.e==='dmg5'&&v)hurt(v,5);
  if(d.e==='buff22'&&v){v.a+=2;v.h+=2;v.mh+=2;fx('u'+v.uid,'+2/+2','g')}
  if(d.e==='buff31'&&v){v.a+=3;v.h+=1;v.mh+=1;fx('u'+v.uid,'+3/+1','g')}
  if(d.e==='shield'&&v){v.h+=2;v.mh+=2;v.ar++;fx('u'+v.uid,'+2 +Blindaje','g')}
  if(d.e==='grail'&&v){v.a+=2;v.h+=2;v.mh+=2;if(!kw(v,'plaga'))v.kw.push('plaga');fx('u'+v.uid,'+2/+2','g')}
  if(d.e==='pray'){P.hq=Math.min(99,P.hq+3);fx('hq'+pl,'+3','g');draw(pl)}
  if(d.e==='pact'){P.hq-=2;fx('hq'+pl,-2);draw(pl);draw(pl)}
  if(d.e==='draw2'){draw(pl);draw(pl)}
  if(d.e==='ramp'||d.e==='rampDraw'){P.mk=Math.min(12,P.mk+1);fx('hq'+pl,'+1 máx','g');if(d.e==='rampDraw')draw(pl)}
  if(d.e==='burst2'){P.k+=2;fx('hq'+pl,'+2','g')}
  if(d.e==='burst3'){P.k+=3;fx('hq'+pl,'+3','g')}
  if(d.e==='burst3h'){P.k+=3;P.hq-=2;fx('hq'+pl,-2)}
  P.k=Math.min(15,P.k);
  if(d.e==='sac'&&v){v.h=0;v.sac=true;draw(pl)}
  if(d.e==='fastAll')unitsOf(pl).forEach(x=>{x.h+=2;x.mh+=2;fx('u'+x.uid,'+2','g')});
  if(d.e==='procAll')unitsOf(pl).forEach(x=>{x.a++;fx('u'+x.uid,'+1','g')});
  if(d.e==='aoe2')unitsOf(e).forEach(x=>hurt(x,Math.max(0,2-x.ar)));
  if(d.e==='aoeF2'&&G.front.o===e)G.front.u.forEach(x=>hurt(x,Math.max(0,2-x.ar)));
  if(d.e==='infAll')unitsOf(e).forEach(x=>{if(!x.inf){x.inf=true;fx('u'+x.uid,'Plaga','p')}});
  return null;
}
function cleanup(){
  let dead=[],guard=0;
  while(guard++<6){
    const now=[];
    for(const pl of[0,1])G.p[pl].sup.forEach(x=>{if(x.h<=0)now.push([x,pl])});
    G.front.u.forEach(x=>{if(x.h<=0)now.push([x,G.front.o])});
    if(!now.length)break;
    now.forEach(n=>{n[2]=neighbors(n[0])});
    for(const pl of[0,1])G.p[pl].sup.filter(x=>x.h<=0).forEach(x=>supRemove(G.p[pl],x));
    G.front.u=G.front.u.filter(x=>x.h>0);if(!G.front.u.length)G.front.o=null;
    now.forEach(([x,pl,adj])=>{if(!x.sac)G.p[1-pl].st.kill++;log(DEF[x.id].n+(x.sac?' se sacrifica.':' cae.'),x.sac?pl:1-pl);dead.push(x);if(DEF[x.id].die)runFx(DEF[x.id].die,pl,x,adj.filter(v=>v.h>0))});
  }
  check();return dead;
}
function check(){if(G.over)return;if(G.p[1].hq<=0)G.over='win';else if(G.p[0].hq<=0)G.over='lose'}
const anyDying=()=>allUnits().some(x=>x.h<=0);
