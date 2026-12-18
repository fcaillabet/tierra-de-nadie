const assert=require('assert');
DEF.zz={id:'zz',f:'A',n:'Prueba',t:'inf',c:2,a:2,h:3,op:1,fx:[
 {cuando:'llegar',accion:'daño',cantidad:2,objetivo:'enemigo_azar'},
 {cuando:'llegar',accion:'curar',cantidad:3,objetivo:'bastion_propio'},
 {cuando:'morir',accion:'buff',ataque:1,vida:1,objetivo:'adyacentes'}]};
DEF.zo={id:'zo',f:'A',n:'Orden prueba',t:'ord',c:1,fx:[{cuando:'orden',accion:'daño',cantidad:4,objetivo:'elegido_enemigo'}]};normCarta(DEF.zo);
MN={f:'A',e:'H',d:1};newGame();G.phase='play';
const PP=G.p[0],E=G.p[1];
const en=mkU('h1');en.h=en.mh=5;E.sup.push(en);
PP.hq=10;PP.k=10;PP.hand=['a1','zz','a1'];
play(0,0,null,0);play(0,0,null,1);play(0,0,null,2);cleanup();
assert.strictEqual(en.h,3,'daño 2 al enemigo');
assert.strictEqual(PP.hq,13,'cura 3 al bastión');
const z=PP.sup.find(u=>u.id==='zz'),vec=neighbors(z);assert.ok(vec.length>=1,'tiene vecinos');
const antes=vec.map(v=>[v.a,v.h]);z.h=0;cleanup();
vec.forEach((v,i)=>{assert.strictEqual(v.a,antes[i][0]+1);assert.strictEqual(v.h,antes[i][1]+1)});
assert.strictEqual(DEF.zo.tg,'enemy','orden con elegido_enemigo tiene objetivo');
PP.hand=['zo'];PP.k=5;play(0,0,en.uid);cleanup();assert.strictEqual(en.h<=0||!E.sup.includes(en),true,'orden 4 de daño mata');
// textos
SET.lang='es';const t1=textoFx(DEF.zz);SET.lang='en';const t2=textoFx(DEF.zz);SET.lang='es_rio';const t3=textoFx(DEF.zo);
console.log(t1);console.log(t2);console.log(t3);
assert.ok(/Al llegar/.test(t1)&&/On arrival/.test(t2));
// i18n
SET.lang='es';assert.strictEqual(TX('tip_letal').includes('Tienes'),true);
SET.lang='es_rio';assert.strictEqual(TX('tip_letal').includes('Tenés'),true);
SET.lang='en';assert.strictEqual(nC('a1'),'Trench Recruit');assert.strictEqual(fN('A'),'New Antioch');
SET.lang='es';assert.strictEqual(txC('f1'),'Sacrifica una unidad aliada. Robas una carta.');
TEXTOS.es={titulo:'Otro título'};assert.strictEqual(TX('titulo'),'Otro título');TEXTOS.es={};
// el AI valora la orden
PP.k=0;E.hand=['zo'];E.k=5;const en2=mkU('a9');PP.sup.push(en2);const c=aiPickCard();assert.ok(c&&c.t===en2.uid||c&&c.t!=null,'IA elige objetivo');
console.log('OK piezas, textos e idiomas');process.exit(0);