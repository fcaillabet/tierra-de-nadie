/* ================= ESTADO ================= */
const root=document.getElementById('root');
const hot=window.claude?.hot;
let G=null,MN={f:'A',e:'R',d:1},PV=null;
hot?.snapshot(()=>({G,MN}));
const sleep=ms=>new Promise(r=>setTimeout(r,ms/(SET.vel||1)));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const kw=(u,k)=>u.kw.includes(k);
const pick=a=>a[Math.random()*a.length|0];
const who=pl=>pl===0?TX('vos'):TX('enemigo');
function log(s,pl){G.log.unshift({s,pl});if(G.log.length>60)G.log.length=60}
function fx(key,v,c){G.fx.push({key,v,c})}

function newGame(){
  const f=MN.f,e=MN.e==='R'?pick(Object.keys(F).filter(x=>x!==f)):MN.e;
  const mk=(fc,hq)=>({f:fc,hq,mhq:hq,deck:shuffle(Object.entries(DECK[fc]).flatMap(([id,n])=>Array(n).fill(id))),hand:[],sup:[],hqi:0,k:0,mk:0,st:{dmg:0,kill:0,play:0}});
  const big=MN.d===2;
  G={p:[mk(f,R.vida_bastion),mk(e,big?R.vida_bastion_dificil:R.vida_bastion)],front:{o:null,u:[]},turn:0,round:0,n:0,log:[],fx:[],sel:null,pend:null,busy:false,over:null,phase:'mull',mull:[],diff:MN.d,fresh:[]};
  for(let i=0;i<R.mano_inicial;i++)draw(0,true);
  for(let i=0;i<(big?R.mano_inicial_ia_dificil:R.mano_inicial_ia);i++)draw(1,true);
  G.mull=G.p[0].hand.map(()=>false);
  log(TX('log_enfrentan',{a:fN(f),b:fN(e)}));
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
  if(!p.deck.length){if(!R.fatiga)return;p.fat=(p.fat||0)+1;p.hq-=p.fat;fx('hq'+pl,-p.fat);log(TX('log_sinmazo_'+pl,{n:p.fat}),pl);return}
  const id=p.deck.pop();
  if(p.hand.length>=R.mano_max){log(TX('log_quema',{c:nC(id)}),pl);return}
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
function canMove(u){const w=where(u.uid);return!!w&&w.z==='sup'&&u.used===0&&ready(u)&&DEF[u.id].t!=='art'&&(G.front.o===null||G.front.o===w.pl)&&G.front.u.length<R.primera_linea_max}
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
function hurt(v,n,src){if(n<=0)return;v.h-=n;fx('u'+v.uid,-n);if(src&&kw(src,'plaga')&&v.h>0&&!v.inf){v.inf=true;fx('u'+v.uid,TX('fx_plaga'),'p')}}
function doAttack(uid,t){
  const w=where(uid),u=w.u,d=DEF[u.id],P=G.p[w.pl];
  P.k-=d.op;u.used++;
  if(t.k==='hq'){G.p[t.pl].hq-=u.a;P.st.dmg+=u.a;fx('hq'+t.pl,-u.a);log(TX('log_golpea',{c:nC(u.id),n:u.a}),w.pl);return{hq:u.a}}
  const v=where(t.uid).u,dm=Math.max(0,u.a-v.ar);hurt(v,dm,u);
  let s=TX('log_ataca',{c:nC(u.id),v:nC(v.id),n:dm});
  if(d.t!=='art'){const r=Math.max(0,v.a-u.ar);hurt(u,r,v);s+=TX('log_recibe',{n:r})}
  log(s+'.',w.pl);return{};
}
function doMove(uid,pos){
  const w=where(uid),u=w.u,p=G.p[w.pl];
  p.k-=DEF[u.id].op;supRemove(p,u);G.front.u.splice(pos??G.front.u.length,0,u);G.front.o=w.pl;u.used=maxAtk(u);
  log(TX('log_avanza',{c:nC(u.id)}),w.pl);
}
const mkU=id=>{const d=DEF[id];return{uid:++G.n,id,a:d.a,h:d.h,mh:d.h,ar:d.arm||0,kw:[...(d.kw||[])],sick:true,used:0,inf:false}};
function neighbors(u){const w=where(u.uid);if(!w)return[];const P=G.p[w.pl],line=(w.z==='sup'?[...P.sup.slice(0,P.hqi),'HQ',...P.sup.slice(P.hqi)]:G.front.u).filter(x=>x==='HQ'||x.h>0||x===u),i=line.indexOf(u);return[line[i-1],line[i+1]].filter(x=>x&&x!=='HQ'&&x.h>0)}
function runFx(code,pl,self,adj=[]){
  const e=1-pl,P=G.p[pl];
  if(code==='mAtk')adj.forEach(v=>{v.a++;fx('u'+v.uid,'+1','g')});
  if(code==='m11')adj.forEach(v=>{v.a++;v.h++;v.mh++;fx('u'+v.uid,'+1/+1','g')});
  if(code==='mGuard')adj.forEach(v=>{if(!kw(v,'guardia')){v.kw.push('guardia');fx('u'+v.uid,kwN('guardia'),'g')}});
  if(code==='mFront2'&&G.front.o===e)G.front.u.forEach(x=>{if(x.h>0)hurt(x,Math.max(0,2-x.ar))});
  if(code==='mHq3'){G.p[e].hq-=3;P.st.dmg+=3;fx('hq'+e,-3)}
  if(code==='mHeal3'){P.hq=Math.min(R.vida_bastion_max,P.hq+3);fx('hq'+pl,'+3','g')}
  if(code==='atkAll')unitsOf(pl).forEach(v=>{if(v!==self&&v.h>0){v.a++;fx('u'+v.uid,'+1','g')}});
  if(code==='spawnPil'&&P.sup.length<R.retaguardia_max){const j=P.sup.indexOf(self);if(j>=0){const n=mkU('pe1');P.sup.splice(j+1,0,n);if(j<P.hqi)P.hqi++;G.fresh.push(n.uid)}}
  if(code==='buff'){const o=unitsOf(pl).filter(x=>x!==self&&x.h>0);if(o.length){const v=pick(o);v.a++;v.h++;v.mh++;fx('u'+v.uid,'+1/+1','g')}}
  if(code==='hq2'){G.p[e].hq-=2;P.st.dmg+=2;fx('hq'+e,-2)}
  if(code==='rnd2'){const o=unitsOf(e).filter(x=>x.h>0);if(o.length)hurt(pick(o),2)}
  if(code==='heal3'){P.hq=Math.min(R.vida_bastion_max,P.hq+3);fx('hq'+pl,'+3','g')}
  if(code==='armAlly'){const o=unitsOf(pl).filter(x=>x!==self&&x.h>0);if(o.length){const v=pick(o);v.ar++;fx('u'+v.uid,TX('fx_blindaje'),'g')}}
  if(code==='infRnd'){const o=unitsOf(e).filter(x=>x.h>0&&!x.inf);if(o.length){const v=pick(o);v.inf=true;fx('u'+v.uid,TX('fx_plaga'),'p')}}
  if(code==='draw1')draw(pl);
  if(code==='infF'){if(G.front.o===e)G.front.u.forEach(v=>{if(v.h>0&&!v.inf){v.inf=true;fx('u'+v.uid,TX('fx_plaga'),'p')}})}
}
function orderTargets(pl,id){const t=DEF[id].tg;return(t==='enemy'?unitsOf(1-pl):t==='ally'?unitsOf(pl):[]).filter(x=>x.h>0)}
function canPlay(pl,i){
  const id=G.p[pl].hand[i],d=DEF[id];if(!d||G.p[pl].k<d.c)return false;
  if(d.t==='ord')return!d.tg||orderTargets(pl,id).length>0;
  return G.p[pl].sup.length<R.retaguardia_max;
}
function play(pl,i,tuid,pos){
  const P=G.p[pl],id=P.hand[i],d=DEF[id],e=1-pl;
  P.k-=d.c;P.hand.splice(i,1);P.st.play++;
  if(d.t!=='ord'){
    const u=mkU(id);const k=pos??P.sup.length+1;if(k<=P.hqi){P.sup.splice(k,0,u);P.hqi++}else P.sup.splice(Math.min(k-1,P.sup.length),0,u);G.fresh.push(u.uid);
    log(TX('log_despliega_'+pl,{c:nC(id)}),pl);
    if(d.on)runFx(d.on,pl,u);
    runPieces(d,'llegar',pl,u,null,null);
    return u.uid;
  }
  log(TX('log_juega_'+pl,{c:nC(id)}),pl);
  const v=tuid!=null?where(tuid)?.u:null;
  if(d.e==='dmg3'&&v)hurt(v,3);
  if(d.e==='dmg5'&&v)hurt(v,5);
  if(d.e==='buff22'&&v){v.a+=2;v.h+=2;v.mh+=2;fx('u'+v.uid,'+2/+2','g')}
  if(d.e==='buff31'&&v){v.a+=3;v.h+=1;v.mh+=1;fx('u'+v.uid,'+3/+1','g')}
  if(d.e==='shield'&&v){v.h+=2;v.mh+=2;v.ar++;fx('u'+v.uid,'+2 +Blindaje','g')}
  if(d.e==='grail'&&v){v.a+=2;v.h+=2;v.mh+=2;if(!kw(v,'plaga'))v.kw.push('plaga');fx('u'+v.uid,'+2/+2','g')}
  if(d.e==='pray'){P.hq=Math.min(R.vida_bastion_max,P.hq+3);fx('hq'+pl,'+3','g');draw(pl)}
  if(d.e==='pact'){P.hq-=2;fx('hq'+pl,-2);draw(pl);draw(pl)}
  if(d.e==='draw2'){draw(pl);draw(pl)}
  if(d.e==='ramp'||d.e==='rampDraw'){P.mk=Math.min(R.suministro_tope,P.mk+1);fx('hq'+pl,'+1 '+TX('fx_max'),'g');if(d.e==='rampDraw')draw(pl)}
  if(d.e==='burst2'){P.k+=2;fx('hq'+pl,'+2','g')}
  if(d.e==='burst3'){P.k+=3;fx('hq'+pl,'+3','g')}
  if(d.e==='burst3h'){P.k+=3;P.hq-=2;fx('hq'+pl,-2)}
  P.k=Math.min(R.suministro_techo,P.k);
  runPieces(d,'orden',pl,null,[],v);
  if(d.e==='sac'&&v){v.h=0;v.sac=true;draw(pl)}
  if(d.e==='fastAll')unitsOf(pl).forEach(x=>{x.h+=2;x.mh+=2;fx('u'+x.uid,'+2','g')});
  if(d.e==='procAll')unitsOf(pl).forEach(x=>{x.a++;fx('u'+x.uid,'+1','g')});
  if(d.e==='aoe2')unitsOf(e).forEach(x=>hurt(x,Math.max(0,2-x.ar)));
  if(d.e==='aoeF2'&&G.front.o===e)G.front.u.forEach(x=>hurt(x,Math.max(0,2-x.ar)));
  if(d.e==='infAll')unitsOf(e).forEach(x=>{if(!x.inf){x.inf=true;fx('u'+x.uid,TX('fx_plaga'),'p')}});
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
    now.forEach(([x,pl,adj])=>{if(!x.sac)G.p[1-pl].st.kill++;log(TX(x.sac?'log_sacrifica':'log_cae',{c:nC(x.id)}),x.sac?pl:1-pl);dead.push(x);if(DEF[x.id].die)runFx(DEF[x.id].die,pl,x,adj.filter(v=>v.h>0));runPieces(DEF[x.id],'morir',pl,x,adj.filter(v=>v.h>0),null)});
  }
  check();return dead;
}
function check(){if(G.over)return;if(G.p[1].hq<=0)G.over='win';else if(G.p[0].hq<=0)G.over='lose'}
const anyDying=()=>allUnits().some(x=>x.h<=0);

/* ================= EFECTOS POR PIEZAS ================= */
// Pieza: {cuando, accion, cantidad, ataque, vida, clave, carta, objetivo}. Ver docs/diseno.md
const PZ_DEF={cantidad:1,ataque:0,vida:0};
function pzObjetivos(p,pl,self,adj,target){
  const e=1-pl,vivo=x=>x&&x.h>0,o=p.objetivo||'enemigo_azar';
  const otros=unitsOf(pl).filter(x=>vivo(x)&&x!==self);
  switch(o){
    case'enemigo_azar':{const l=unitsOf(e).filter(vivo);return l.length?[pick(l)]:[]}
    case'enemigos_todos':return unitsOf(e).filter(vivo);
    case'enemigos_frente':return G.front.o===e?G.front.u.filter(vivo):[];
    case'aliado_azar':return otros.length?[pick(otros)]:[];
    case'aliados_todos':return otros;
    case'adyacentes':return(adj||(self?neighbors(self):[])).filter(vivo);
    case'bastion_enemigo':return[{hq:e}];
    case'bastion_propio':return[{hq:pl}];
    case'elegido_enemigo':case'elegido_aliado':return vivo(target)?[target]:[];
    case'si_mismo':return vivo(self)?[self]:[];
  }
  return[];
}
function runPieces(d,cuando,pl,self,adj,target){
  if(!d||!Array.isArray(d.fx))return;
  for(const raw of d.fx){
    if(!raw||raw.cuando!==cuando)continue;
    const p={...PZ_DEF,...raw},n=Math.max(0,+p.cantidad||0),P=G.p[pl];
    if(p.accion==='robar'){for(let i=0;i<n;i++)draw(pl);continue}
    if(p.accion==='suministro'){P.k=Math.min(R.suministro_techo,P.k+n);fx('hq'+pl,'+'+n,'g');continue}
    if(p.accion==='suministro_max'){P.mk=Math.min(R.suministro_tope,P.mk+n);fx('hq'+pl,'+'+n+' '+TX('fx_max'),'g');continue}
    if(p.accion==='invocar'){
      if(!DEF[p.carta]||DEF[p.carta].t==='ord')continue;
      for(let i=0;i<(n||1)&&P.sup.length<R.retaguardia_max;i++){
        const nu=mkU(p.carta),j=self?P.sup.indexOf(self):-1;
        if(j>=0){P.sup.splice(j+1,0,nu);if(j<P.hqi)P.hqi++}else P.sup.push(nu);
        G.fresh.push(nu.uid);
      }
      continue;
    }
    for(const v of pzObjetivos(p,pl,self,adj,target)){
      if(v.hq!=null){
        const B=G.p[v.hq];
        if(p.accion==='daño'){B.hq-=n;if(v.hq!==pl)P.st.dmg+=n;fx('hq'+v.hq,-n)}
        if(p.accion==='curar'){B.hq=Math.min(R.vida_bastion_max,B.hq+n);fx('hq'+v.hq,'+'+n,'g')}
        continue;
      }
      switch(p.accion){
        case'daño':hurt(v,Math.max(0,n-(v.ar||0)));break;
        case'curar':if(v.h<v.mh){v.h=Math.min(v.mh,v.h+n);fx('u'+v.uid,'+'+n,'g')}break;
        case'buff':{const a=+p.ataque||0,h=+p.vida||0;v.a+=a;v.h+=h;v.mh+=h;fx('u'+v.uid,(a>=0?'+':'')+a+'/'+(h>=0?'+':'')+h,'g');break}
        case'infectar':if(!v.inf){v.inf=true;fx('u'+v.uid,TX('fx_plaga'),'p')}break;
        case'blindaje':v.ar+=n||1;fx('u'+v.uid,TX('fx_blindaje'),'g');break;
        case'clave':if(p.clave&&KW[p.clave]&&!kw(v,p.clave)){v.kw.push(p.clave);fx('u'+v.uid,kwN(p.clave),'g')}break;
        case'sacrificar':v.h=0;v.sac=true;break;
      }
    }
  }
  check();
}
/* Texto de la carta generado desde sus piezas (en el idioma elegido) */
function textoPieza(raw){
  const p={...PZ_DEF,...raw},n=+p.cantidad||0,o=TX('pz_'+(p.objetivo||'enemigo_azar'),'');
  switch(p.accion){
    case'daño':return TX('pza_danio',{n,o});
    case'curar':return TX('pza_curar',{n,o});
    case'buff':{const a=+p.ataque||0,h=+p.vida||0;return TX('pza_buff',{a:(a>=0?'+':'')+a,h:(h>=0?'+':'')+h,o})}
    case'robar':return n===1?TX('pza_robar1'):TX('pza_robar',{n});
    case'infectar':return TX('pza_infectar',{o});
    case'suministro':return TX('pza_suministro',{n});
    case'suministro_max':return TX('pza_suministro_max',{n});
    case'blindaje':return TX('pza_blindaje',{n:n||1,o});
    case'clave':return TX('pza_clave',{k:KW[p.clave]?kwN(p.clave):p.clave,o});
    case'invocar':return TX('pza_invocar',{c:(n>1?n+' × ':'')+(DEF[p.carta]?nC(p.carta):TX('pza_unidad'))});
    case'sacrificar':return TX('pza_sacrificar',{o});
  }
  return'';
}
function textoFx(d){
  if(!d||!Array.isArray(d.fx)||!d.fx.length)return'';
  const g={},lab={llegar:'ct_llegar',morir:'ct_morir',turno:'ct_turno',orden:''};
  d.fx.forEach(p=>{const t=textoPieza(p);if(t)(g[p.cuando]=g[p.cuando]||[]).push(t)});
  return Object.entries(g).map(([c,l])=>{const k=c==='morir'&&d.f==='P'?'ct_martir':lab[c];const s=l.join(', ');return(k?'<b>'+TX(k)+':</b> ':'')+s.charAt(0).toUpperCase()+s.slice(1)+'.'}).join('<br>');
}
/* Mantenimiento al empezar un turno. Devuelve true si la plaga hizo daño */
function upkeep(pl){
  const P=G.p[pl];if(P.mk<R.suministro_max)P.mk++;P.k=P.mk;draw(pl,true);
  unitsOf(pl).forEach(u=>{u.used=0;u.sick=false});
  unitsOf(pl).forEach(u=>{if(DEF[u.id].turn==='healAdj')neighbors(u).forEach(v=>{if(v.h<v.mh){v.h=Math.min(v.mh,v.h+2);fx('u'+v.uid,'+2','g')}})});
  unitsOf(pl).forEach(u=>{if(u.h>0)runPieces(DEF[u.id],'turno',pl,u,null,null)});
  let pla=false;unitsOf(pl).forEach(u=>{if(u.inf){u.h-=1;fx('u'+u.uid,-1);fx('u'+u.uid,'','p');pla=true}});
  return pla;
}
