/* ================= ARTE ================= */
const SHEETS={
A:[['a1','a2','a3','a4','a5','a6','a7','a8','a9'],['a10','a11','o1','o2','o3','o4','hqA','xA','heroA']],
H:[['h1','h2','h3','h4','h5','h6','h7','h8','h9'],['h10','p1','p2','p3','p4','hqH','xH','yH','heroH']],
S:[['s1','s2','s3','s4','s5','s6','s7','s8','s9'],['s10','q1','q2','q3','q4','hqS','yS','xS','heroS']],
G:[['g1','g2','g3','g4','g5','g6','g7','g8','g9'],['g10','r1','r2','r3','r4','hqG','xG','yG','heroG']]};
const IMG={};
for(const f in SHEETS)SHEETS[f].forEach((row,si)=>row.forEach((id,ci)=>{IMG[id]=`art/${f}${si+1}_${ci+1}.webp`}));
Object.assign(IMG,{e1:'art/X1_2.webp',e2:'art/X1_1.webp',e3:'art/X1_3.webp',e4:'art/X1_4.webp',e5:'art/X1_5.webp',e6:'art/X1_6.webp',e7:'art/X1_7.webp',e8:'art/X1_8.webp'});
Object.assign(IMG,{a12:'art/A2_8.webp',pe2:'art/A1_3.webp',pe1:'art/P1_1.webp',pe3:'art/P1_2.webp',pe4:'art/P1_3.webp',pe5:'art/P1_4.webp',pe6:'art/P1_5.webp',pe7:'art/P1_6.webp',pe8:'art/P1_7.webp',pe9:'art/P1_8.webp',pe10:'art/P1_9.webp',f1:'art/P2_1.webp',f2:'art/P2_2.webp',f3:'art/P2_3.webp',f4:'art/P2_4.webp',f5:'art/P2_5.webp',hqP:'art/P2_6.webp',pe11:'art/P2_7.webp',pe12:'art/P2_8.webp',heroP:'art/P2_9.webp'});delete IMG.a3;
/* Datos editables: data/juego.json (y, más adelante, la versión publicada desde el Taller) */
function applyData(J){
  if(!J)return;
  for(const k of Object.keys(F))delete F[k];for(const k of Object.keys(DEF))delete DEF[k];for(const k of Object.keys(DECK))delete DECK[k];
  for(const[k,f]of Object.entries(J.facciones)){F[k]={n:f.nombre,d:f.descripcion,c:f.color};if(f.i18n)F[k].i18n=f.i18n;HQN[k]=f.bastion;if(f.img_bastion)IMG['hq'+k]=f.img_bastion;if(f.img_portada)IMG['hero'+k]=f.img_portada}
  for(const[id,c]of Object.entries(J.cartas)){const{img,...d}=c;d.id=id;DEF[id]=normCarta(d);if(img)IMG[id]=img}
  Object.assign(DECK,JSON.parse(JSON.stringify(J.mazos)));
  for(const k of Object.keys(R))delete R[k];Object.assign(R,R_DEF,J.reglas||{});
  for(const k of Object.keys(TEXTOS))delete TEXTOS[k];
  for(const[k,v]of Object.entries(J.textos||{})){if(v&&typeof v==='object')TEXTOS[k]={...v};else(TEXTOS.es=TEXTOS.es||{})[k]=v}
  IDIOMAS=Array.isArray(J.idiomas)&&J.idiomas.length?[...J.idiomas]:[...IDIOMAS_DEF];
  for(const k of Object.keys(TEMA))delete TEMA[k];Object.assign(TEMA,TEMA_DEF,J.tema||{});
  LAYOUT=JSON.parse(JSON.stringify({...LAYOUT_DEF,...(J.layout||{})}));
  Object.assign(IMG,J.imagenes||{});
  applyTema();
}
/* Normaliza una carta: si una orden tiene piezas "elegido_*", define su objetivo (tg) */
function normCarta(d){
  if(Array.isArray(d.fx)&&d.fx.length){
    if(d.t==='ord'&&!d.tg){if(d.fx.some(p=>p.objetivo==='elegido_enemigo'))d.tg='enemy';else if(d.fx.some(p=>p.objetivo==='elegido_aliado'))d.tg='ally'}
  }
  return d;
}
const art=id=>`<div class="ci" style="background-image:url(${IMG[id]})"></div>`;
const HQN={A:'Catedral-bastión',H:'Ciudadela de hueso',S:'Fortaleza de bronce',G:'Catedral podrida',P:'Santuario errante'};
const HQN0={...HQN};
function preload(done){
  const list=[...new Set([...Object.values(IMG),'art/bg.webp','art/title.webp',...[1,2,3,4,5,6,7,8,9].map(i=>`art/UI_${i}.webp`)])].filter(Boolean);
  let n=0,fin=false;const ldp=document.getElementById('ldp');
  const tick=()=>{n++;if(ldp)ldp.textContent=TX('cargando')+' '+Math.round(n/list.length*100)+'%';if(n>=list.length&&!fin){fin=true;done()}};
  list.forEach(src=>{const i=new Image();i.onload=i.onerror=tick;i.src=src});
  setTimeout(()=>{if(!fin){n=list.length;tick()}},12000);
}
