# Arma tests/sim.js: el motor del juego sin navegador, IA contra IA.
# Prueba de piezas e idiomas: TDN_SIM=/tmp/t.js python3 tests/mksim.py --test && node /tmp/t.js
# Uso: python3 tests/mksim.py && node /tmp/sim.js 200
import re,sys,os
REPO=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.environ.get('TDN_SIM','/tmp/sim.js')
js='\n'.join(open(os.path.join(REPO,'js',n+'.js')).read() for n in ['cartas','idiomas','arte','audio','reglas','particulas','animaciones','ia','interfaz','arrastrar','main'])
js=js.replace("const sleep=ms=>new Promise(r=>setTimeout(r,ms));","const sleep=()=>Promise.resolve();")
import re as _r
js=_r.sub(r"fetch\('data/juego\.json'.*?\}\)\);\n?","__SIM__",js,flags=_r.S)
js=_r.sub(r"cargarJuegoPublicado\(\)\.then[^\n]*\n","__SIM__\n",js)
js=js.replace("iniciarCuenta();","")
js=js.replace("__SIM__","""applyData(JSON.parse(require('fs').readFileSync('__JUEGO__','utf8')));
function flip(){G.p.reverse();if(G.front.o!==null)G.front.o=1-G.front.o;if(G.over)G.over=G.over==='win'?'lose':'win'}
async function mirror(){flip();G.turn=1;G.busy=true;
  for(let g=0;g<12&&!G.over;g++){const c=aiPickCard();if(!c)break;play(1,c.i,c.t,aiPos(G.p[1].hand[c.i]));cleanup()}
  for(let g=0;g<16&&!G.over;g++){const a=aiBestAttack();if(!a)break;doAttack(a.uid,a.t);cleanup()}
  for(let g=0;g<5&&!G.over;g++){const m=aiPickMove();if(m==null)break;doMove(m)}
  flip();G.turn=0;G.busy=false}
const OV=(()=>{try{return JSON.parse(require('fs').readFileSync('/tmp/ov.json','utf8'))}catch(e){return{DEF:{}}}})();for(const k in OV.DEF)Object.assign(DEF[k],OV.DEF[k]);for(const f in OV.DECK||{})Object.assign(DECK[f],OV.DECK[f]);
(async()=>{const FS='AHSGP',N=+process.argv[2]||60,W={},T={};let rounds=0,games=0,cap=0;
for(const a of FS)for(const b of FS){if(a===b)continue;let w=0;
 for(let i=0;i<N;i++){MN={f:a,e:b,d:1};newGame();confirmMull_sync();
  let guard=0;while(!G.over&&guard++<300){ if(G.turn===0){await mirror();if(!G.over){tStart(1)}} else {await aiSync();if(!G.over)tStart(0)} }
  if(!G.over)cap++;if(G.over==='win')w++;rounds+=G.round;games++}
 W[a]=(W[a]||0)+w;T[a]=(T[a]||0)+N;W[b]=(W[b]||0)+(N-w);T[b]=(T[b]||0)+N;process.stdout.write(a+'>'+b+' '+(w/N*100|0)+'%  ')}
console.log();for(const f of FS)console.log(f,(W[f]/T[f]*100).toFixed(1)+'%');console.log('avg rounds',(rounds/games).toFixed(1),'unfinished',cap);process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
function tStart(pl){G.turn=pl;if(pl===0)G.round++;upkeep(pl);cleanup();G.fx=[]}
function confirmMull_sync(){G.phase='play';tStart(0)}
async function aiSync(){G.busy=true;
  for(let g=0;g<12&&!G.over;g++){const c=aiPickCard();if(!c)break;play(1,c.i,c.t,aiPos(G.p[1].hand[c.i]));cleanup()}
  for(let g=0;g<16&&!G.over;g++){const a=aiBestAttack();if(!a)break;doAttack(a.uid,a.t);cleanup()}
  for(let g=0;g<5&&!G.over;g++){const m=aiPickMove();if(m==null)break;doMove(m)}
  G.busy=false;G.fx=[];G.fresh=[]}
""")
stub="""
const mk=()=>({innerHTML:'',classList:{add(){},remove(){},contains(){return false}},style:{setProperty(){}},firstChild:{},children:[],querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},appendChild(){},remove(){},offsetWidth:0,getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})}),width:0,height:0});
const _els={};const document={getElementById:k=>_els[k]||(_els[k]=mk()),createElement:mk,addEventListener(){},body:mk(),documentElement:mk(),elementFromPoint:()=>null};
const window={};const localStorage={getItem:()=>null,setItem(){}};const matchMedia=()=>({matches:true});const innerWidth=1600,innerHeight=900;
const addEventListener=()=>{};const requestAnimationFrame=()=>{};class Image{set src(v){}};
"""
js=js.replace('__JUEGO__',os.path.join(REPO,'data','juego.json').replace(chr(92),'/'))
if '--test' in sys.argv:
  a=js.index('(async()=>{const FS=');b=js.index('process.exit(1)});',a)+len('process.exit(1)});')
  js=js[:a]+open(os.path.join(REPO,'tests','piezas.part.js')).read()+js[b:]
open(OUT,'w').write(stub+js)
