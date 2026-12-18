/* ================= PARTÍCULAS ================= */
const FX={cv:document.getElementById('fx'),p:[],amb:[],last:0,nextB:3,spr:{}};
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
function spr(col){
  if(FX.spr[col])return FX.spr[col];
  const s=document.createElement('canvas');s.width=s.height=64;const x=s.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,col);g.addColorStop(.35,col+'aa');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(0,0,64,64);return FX.spr[col]=s;
}
const rnd=(a,b)=>a+Math.random()*(b-a);
function P(o){FX.p.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,dr:1,l:1,m:1,s:4,c:'#ffb040',k:'glow',add:true},o))}
function burst(x,y,kind,n=1){
  if(!SET.fx)return;
  if(RM)return;
  const ang=()=>rnd(0,Math.PI*2);
  if(kind==='spark')for(let i=0;i<20*n;i++){const a=ang(),v=rnd(150,460);P({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:300,dr:.9,l:rnd(.2,.45),s:rnd(1.5,3),c:pick(['#fff4c0','#ffc040','#ff8a20']),k:'line'})}
  if(kind==='boom'){
    for(let i=0;i<26*n;i++){const a=ang(),v=rnd(40,240);P({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,dr:.9,l:rnd(.4,.85),s:rnd(8,22),c:pick(['#ffd070','#ff8a20','#ff4a10'])})}
    for(let i=0;i<14*n;i++){const a=ang(),v=rnd(120,380);P({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-160,g:700,l:rnd(.6,1.1),s:rnd(2,5),c:'#2a1c10',k:'sq',add:false})}
    for(let i=0;i<8*n;i++){const a=ang(),v=rnd(10,60);P({x,y,vx:Math.cos(a)*v,vy:-rnd(20,60),dr:.98,l:rnd(1.2,2),s:rnd(20,40),c:'#3a3430',add:false})}
  }
  if(kind==='dust')for(let i=0;i<16;i++){const a=rnd(Math.PI,Math.PI*2),v=rnd(30,140);P({x:x+rnd(-30,30),y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.3,dr:.95,l:rnd(.6,1.1),s:rnd(12,26),c:'#6b5236',add:false})}
  if(kind==='shards'){for(let i=0;i<22;i++){const a=ang(),v=rnd(60,260);P({x:x+rnd(-20,20),y:y+rnd(-30,30),vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,g:600,l:rnd(.7,1.2),s:rnd(3,7),c:pick(['#1a120c','#3a2a1a','#6a5236']),k:'sq',add:false})}burst(x,y,'dust')}
  if(kind==='holy')for(let i=0;i<26;i++)P({x:x+rnd(-40,40),y:y+rnd(-30,40),vx:rnd(-15,15),vy:-rnd(40,120),dr:.99,l:rnd(.8,1.5),s:rnd(4,9),c:pick(['#ffe8a0','#ffd060','#ffffff'])});
  if(kind==='plague'){for(let i=0;i<20;i++)P({x:x+rnd(-35,35),y:y+rnd(-20,40),vx:rnd(-20,20),vy:-rnd(20,70),dr:.99,l:rnd(.8,1.5),s:rnd(6,14),c:pick(['#9cd03a','#6a9a1a','#c6ff4a'])});for(let i=0;i<10;i++)P({x:x+rnd(-40,40),y:y+rnd(-40,40),vx:rnd(-80,80),vy:rnd(-80,80),l:rnd(.8,1.4),s:2.5,c:'#000',k:'fly',add:false})}
  if(kind==='fire')for(let i=0;i<14;i++)P({x:x+rnd(-40,40),y:y+rnd(0,30),vx:rnd(-10,10),vy:-rnd(60,160),dr:.97,l:rnd(.4,.9),s:rnd(8,16),c:pick(['#ffb040','#ff6a10'])});
  if(kind==='muzzle')for(let i=0;i<8;i++){const a=ang(),v=rnd(40,140);P({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,dr:.85,l:rnd(.1,.25),s:rnd(10,18),c:'#fff0b0'})}
}
function bolt(x1,y1,x2,y2,col){if(RM)return;FX.p.push({k:'bolt',x:x1,y:y1,x2,y2,c:col,l:.45,m:.45,seed:Math.random()*99,vx:0,vy:0,g:0,dr:1,add:true})}
function fxSize(){FX.cv.width=innerWidth;FX.cv.height=innerHeight}
function fxFrame(t){
  requestAnimationFrame(fxFrame);
  const dt=Math.min(.05,(t-FX.last)/1000||.016);FX.last=t;
  const x=FX.cv.getContext('2d'),w=FX.cv.width,h=FX.cv.height;x.clearRect(0,0,w,h);
  if(RM)return;
  const inGame=G&&G.phase==='play',te=tension();
  const want=inGame?(te===2?90:55):70;
  while(FX.amb.length<want){const em=Math.random()<.6;FX.amb.push({em,x:Math.random()*w,y:em?h+10:-10,vx:rnd(-12,12),vy:em?-rnd(25,70):rnd(12,30),s:rnd(1,2.6),ph:Math.random()*6})}
  const ts=t/1000;
  FX.amb=FX.amb.filter(p=>{p.x+=(p.vx+Math.sin(ts+p.ph)*14)*dt;p.y+=p.vy*dt;if(p.y<-20||p.y>h+20)return false;
    const a=.5+.5*Math.sin(ts*6+p.ph);x.fillStyle=p.em?`rgba(255,${150+a*80|0},60,${.25+a*.45})`:'rgba(190,180,170,.28)';x.fillRect(p.x,p.y,p.s,p.s);return true});
  if(inGame){FX.nextB-=dt;if(FX.nextB<=0){FX.nextB=(te?2:4)+Math.random()*5;const ex=Math.random()<.5?rnd(0,w*.12):rnd(w*.88,w),ey=rnd(h*.1,h*.9);burst(ex,ey,'fire');burst(ex,ey,'dust');if(A.ac&&SET.music)nz(1.4,.12,{f:150,f2:50,dest:A.mus,rv:.6})}}
  FX.p=FX.p.filter(p=>{
    p.l-=dt;if(p.l<=0)return false;const k=p.l/p.m;
    if(p.k==='bolt'){x.globalCompositeOperation='lighter';x.strokeStyle=p.c;x.lineWidth=3+6*k;x.globalAlpha=k;x.shadowColor=p.c;x.shadowBlur=20;x.beginPath();x.moveTo(p.x,p.y);
      for(let i=1;i<=10;i++){const f=i/10;x.lineTo(p.x+(p.x2-p.x)*f+(i<10?Math.sin(p.seed+i*3+t/30)*14:0),p.y+(p.y2-p.y)*f+(i<10?Math.cos(p.seed+i*2)*10:0))}x.stroke();x.shadowBlur=0;x.globalAlpha=1;x.globalCompositeOperation='source-over';return true}
    if(p.k==='fly'){p.vx+=rnd(-400,400)*dt;p.vy+=rnd(-400,400)*dt}
    p.vy+=p.g*dt;p.vx*=Math.pow(p.dr,dt*60);p.vy*=Math.pow(p.dr,dt*60);p.x+=p.vx*dt;p.y+=p.vy*dt;
    x.globalAlpha=Math.min(1,k*1.5);x.globalCompositeOperation=p.add?'lighter':'source-over';
    if(p.k==='glow'){const s=p.s*(p.add?1+(1-k):1+(1-k)*1.5);x.drawImage(spr(p.c),p.x-s,p.y-s,s*2,s*2)}
    else if(p.k==='line'){x.strokeStyle=p.c;x.lineWidth=p.s;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*.03,p.y-p.vy*.03);x.stroke()}
    else{x.fillStyle=p.c;x.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}
    return true});
  x.globalAlpha=1;x.globalCompositeOperation='source-over';
  const ar=FX.arrow;
  if(ar){const{x1,y1,x2,y2,hot}=ar,d=Math.hypot(x2-x1,y2-y1);if(d>30){
    const cx=(x1+x2)/2,cy=(y1+y2)/2-Math.min(140,d*.35),col=hot?'#ff3a2a':'#ffe08a',ang=Math.atan2(y2-cy,x2-cx);
    x.save();x.lineCap='round';x.shadowColor=col;x.shadowBlur=hot?22:12;x.strokeStyle=col;x.lineWidth=hot?9:6;x.setLineDash([18,12]);x.lineDashOffset=-t/18;
    x.beginPath();x.moveTo(x1,y1);x.quadraticCurveTo(cx,cy,x2-Math.cos(ang)*18,y2-Math.sin(ang)*18);x.stroke();x.setLineDash([]);
    x.fillStyle=col;x.translate(x2,y2);x.rotate(ang);x.beginPath();x.moveTo(4,0);x.lineTo(-26,-15);x.lineTo(-18,0);x.lineTo(-26,15);x.closePath();x.fill();x.restore()}}
}
addEventListener('resize',fxSize);fxSize();requestAnimationFrame(fxFrame);
