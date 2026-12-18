/* ================= IA ================= */
const val=u=>DEF[u.id].c||1;
function aiPickCard(){
  const P=G.p[1];let best=null;const sloppy=G.diff===0&&Math.random()<.2;
  if(sloppy)return null;
  P.hand.forEach((id,i)=>{
    if(!canPlay(1,i))return;const d=DEF[id];let s=-1,t=null;
    if(d.t!=='ord')s=d.c+(d.a+d.h)*.12+(d.on?.5:0)+(Array.isArray(d.fx)&&d.fx.length?Math.min(1.5,fxValor(d,1).s*.25):0);
    else if(Array.isArray(d.fx)&&d.fx.some(p=>p.cuando==='orden')){const v=fxValor(d,1);s=v.s>0?d.c*.5+v.s:-1;t=v.t}
    else if(d.e==='dmg3'||d.e==='dmg5'){const n=d.e==='dmg3'?3:5,o=orderTargets(1,id);const k=o.filter(v=>v.h<=n).sort((a,b)=>val(b)-val(a))[0];if(k){t=k.uid;s=d.c+val(k)*.6}else{const v=[...o].sort((a,b)=>b.a-a.a)[0];t=v.uid;s=v.a>=5?d.c:-1}}
    else if(d.e==='sac'){const v=orderTargets(1,id).filter(x=>DEF[x.id].die&&(x.h<=2||x.inf)&&neighbors(x).length)[0];if(v){t=v.uid;s=2.5}}
    else if(d.e==='fastAll'||d.e==='procAll'){const n=unitsOf(1).length;s=n>=2?d.c+n*.5:-1}
    else if(d.tg==='ally'){const v=[...orderTargets(1,id)].sort((a,b)=>(b.a+b.h)-(a.a+a.h))[0];t=v.uid;s=d.c-.4}
    else if(d.e==='aoe2'){const o=unitsOf(0),n=o.filter(x=>x.h<=2+x.ar*0).length;s=o.length>=3||n>=2?d.c+n:-1}
    else if(d.e==='aoeF2'){const o=G.front.o===0?G.front.u:[],n=o.filter(x=>x.h<=2).length;s=o.length>=2||n>=1?d.c+n:-1}
    else if(d.e==='infAll'){const n=unitsOf(0).filter(x=>!x.inf).length;s=n>=2?d.c+n*.5:-1}
    else if(d.e==='pact')s=P.hand.length<=3&&P.hq>8?1.5:-1;
    else if(d.e==='ramp'||d.e==='rampDraw')s=P.mk<8?3.3:-1;
    else if(d.e&&d.e.startsWith('burst')){const n=d.e==='burst2'?2:3,nk=P.k-d.c+n;s=(d.e!=='burst3h'||P.hq>7)&&P.hand.some((id2,j)=>j!==i&&DEF[id2].c>P.k&&DEF[id2].c<=nk)?6:-1}
    else if(d.e==='draw2')s=P.hand.length<=4?2.5:-1;
    else if(d.e==='pray')s=P.hq<14||P.hand.length<3?2:-1;
    if(s>0&&(!best||s>best.s))best={i,t,s};
  });
  return best;
}
function aiBestAttack(){
  let best=null;const opts=[];
  unitsOf(1).filter(ready).forEach(u=>{
    const art=DEF[u.id].t==='art';
    targets(u).forEach(t=>{
      let s;
      if(t.k==='hq')s=u.a*.9+(G.p[0].hq<=u.a?100:0);
      else{const v=where(t.uid).u,dm=Math.max(0,u.a-v.ar),kill=dm>=v.h,r=art?0:Math.max(0,v.a-u.ar),die=r>=u.h;
        s=(kill?4+val(v):dm*.5)-(die?2+val(u):r*.3)+(kw(u,'plaga')&&!kill&&!v.inf?1:0)}
      const o={uid:u.uid,t,s};opts.push(o);if(!best||s>best.s)best=o;
    });
  });
  if(G.diff===0&&opts.length&&Math.random()<.35)return pick(opts);
  return best&&best.s>.3?best:null;
}
function aiPickMove(){
  if(G.front.o===0||G.front.u.length>=5)return null;
  const c=G.p[1].sup.filter(u=>canMove(u)&&u.h>=2&&!(kw(u,'guardia')&&G.p[1].hq<=14)).sort((a,b)=>b.h-a.h);
  return c[0]?.uid??null;
}
function aiPos(id){const d=DEF[id];if(d.t==='ord')return undefined;const line=supLine(1),h=line.indexOf('HQ');if((d.kw||[]).includes('guardia'))return isG(line[h-1])?h+1:h;if(d.die||d.turn||(d.fx||[]).some(p=>p.objetivo==='adyacentes'||p.cuando==='morir'||p.cuando==='turno'))return h>0?h:h+1;return line.length-1-h<=h?line.length:0}
async function aiTurn(){
  G.busy=true;render();
  for(let g=0;g<12&&!G.over;g++){const c=aiPickCard();if(!c)break;await playSeq(1,c.i,c.t,aiPos(G.p[1].hand[c.i]));await sleep(380)}
  for(let g=0;g<16&&!G.over;g++){const a=aiBestAttack();if(!a)break;await attackSeq(a.uid,a.t);await sleep(300)}
  for(let g=0;g<5&&!G.over;g++){const m=aiPickMove();if(m==null)break;await moveSeq(m);await sleep(220)}
  if(G.over)return;
  await sleep(400);G.busy=false;await startTurn(0);
}

/* Valor estimado de las piezas de efecto de una carta para el jugador pl. Devuelve {s, t} (t: objetivo elegido) */
function fxValor(d,pl){
  let s=0,t=null;const e=1-pl,P=G.p[pl],vivo=x=>x&&x.h>0;
  for(const raw of d.fx||[]){
    const p={cantidad:1,ataque:0,vida:0,...raw},n=+p.cantidad||0,o=p.objetivo||'enemigo_azar';
    const en=unitsOf(e).filter(vivo),al=unitsOf(pl).filter(vivo);
    const cuantos=o==='enemigos_todos'?en.length:o==='enemigos_frente'?(G.front.o===e?G.front.u.filter(vivo).length:0):o==='aliados_todos'?al.length:o==='adyacentes'?Math.min(2,al.length):1;
    let w=0;
    switch(p.accion){
      case'daño':
        if(o==='bastion_enemigo')w=n*.6+(G.p[e].hq<=n?100:0);
        else if(o==='bastion_propio')w=-n*.8;
        else if(o==='elegido_enemigo'){const k=en.filter(v=>v.h<=Math.max(0,n-v.ar)).sort((a,b)=>val(b)-val(a))[0];const v=k||[...en].sort((a,b)=>b.a-a.a)[0];if(v){t=v.uid;w=k?2+val(k)*.6:n*.3}}
        else if(o.startsWith('aliad')||o==='si_mismo')w=-n*.5*cuantos;
        else w=n*.45*cuantos;break;
      case'curar':w=o.startsWith('bastion_propio')?(P.hq<14?n*.4:n*.1):o==='bastion_enemigo'?-n*.4:n*.25*cuantos;break;
      case'buff':{const b=(+p.ataque||0)+(+p.vida||0);if(o==='elegido_aliado'){const v=[...al].sort((a,b)=>(b.a+b.h)-(a.a+a.h))[0];if(v){t=v.uid;w=b*.6}}else w=b*.5*cuantos*(o.startsWith('enem')?-1:1);break}
      case'robar':w=P.hand.length<=5?n*1.1:n*.3;break;
      case'infectar':w=o.startsWith('enem')||o==='elegido_enemigo'?cuantos*.7:-cuantos*.7;if(o==='elegido_enemigo'){const v=en.filter(x=>!x.inf).sort((a,b)=>b.h-a.h)[0];if(v)t=v.uid}break;
      case'suministro':w=P.hand.some(id=>DEF[id].c>P.k&&DEF[id].c<=P.k+n)?n*1.5:-1;break;
      case'suministro_max':w=P.mk<8?n*2.5:-1;break;
      case'blindaje':case'clave':w=(o.startsWith('enem')?-1:1)*cuantos*.8;if(o==='elegido_aliado'){const v=[...al].sort((a,b)=>b.h-a.h)[0];if(v)t=v.uid}break;
      case'invocar':w=DEF[p.carta]&&P.sup.length<R.retaguardia_max?(DEF[p.carta].c||1)*.8:0;break;
      case'sacrificar':w=o.startsWith('enem')?cuantos*3:-cuantos*2;break;
    }
    if((o==='elegido_enemigo'||o==='elegido_aliado')&&t==null&&p.cuando==='orden')return{s:-1,t:null};
    s+=w;
  }
  return{s,t};
}
