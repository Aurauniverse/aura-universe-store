// The Only Hope | world art. Coordinates are in metres. Screen Y points down.
const TAU=Math.PI*2, sin=Math.sin,cos=Math.cos,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function paint(g){
 const path=(pts,fill,stroke,width=1)=>{
  g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
  if(fill){g.closePath();g.fillStyle=fill;g.fill()}
  if(stroke){g.lineJoin='round';g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
 };
 function oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()}
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function grad(y,h,...colors){const a=g.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a}
 function glow(x,y,r,c){const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,'transparent');box(x-r,y-r,2*r,2*r,a)}
 return {path,oval,box,grad,glow};
}
function person(g,x,y,s,t,run,dir,attack,air,magic,mentor=false){
 g.save();g.translate(x,y);g.scale(dir*s/100,s/100);
 const {path,oval,box,glow}=paint(g),b=run?sin(t*14)*16:0,ink='#100f24',trim='#554770';
 g.translate(0,air?-8:-Math.abs(b)*.26+sin(t*3)*1.5);
 for(let i of [-1,1]){
  let l=i*b+(air?i*15:0),k=air&&i===1?11:0;
  path([i*8-10,-40,i*8+8,-39,l+8,-18-k,l+6,-7-k,l+14,-2-k,l+13,1-k,l-6,1-k,l-9,-17-k],i===1?'#24203b':ink,ink,2);
  path([l-7,-10-k,l+5,-10-k,l+7,-7-k,l-7,-7-k],trim)
 }
 g.rotate(run?.12:0);
 path([-11,-69,-26,-63,-28,-43,-18,-36,-14,-55,-20,-39,-28,-23,-4,-29,8,-32,22,-30,17,-58,10,-67],mentor?'#614653':'#221e38',ink,2.8);
 path([-16,-55,-13,-34,-4,-40,10,-36,-10,-27,-25,-23],ink);
 path([-17,-59,9,-49,-7,-54,-13,-51],trim);
 path([-19,-42,14,-46,16,-42,-21,-38],'#8b5264');
 path([-11,-65,-37,-66+sin(t*7)*4,-57,-61+sin(t*5)*7,-76,-70+sin(t*6)*7,-56,-56+sin(t*5)*7,-31,-57+sin(t*7)*4,-9,-60],'#e83f46',ink,1.3);
 oval(0,-79,19,20,'#ffcaac');path([-17,-81,-21,-70,-15,-65,-5,-62,15,-69,19,-79,16,-91], '#f7ba9d',ink,1.6);
 path([2,-79,13,-81,9,-76,3,-76],'#152348');box(6,-79,4,3,magic);
 path([-20,-69,-28,-82,-20,-80,-29,-95,-16,-91,-19,-105,-7,-97,-2,-111,3,-100,16,-109,14,-99,28,-102,21,-91,28,-90,14,-81,15,-89,1,-77,3,-87,-11,-74,-10,-81,-16,-72],mentor?'#bd9290':'#fff5e7',ink,2);
 path([-24,-93,-12,-87,-15,-98,-7,-89,1,-97,-9,-77,-12,-81,-19,-72,-20,-81],'#aaa4cd');
 path([-24,-71,-10,-64,14,-68,18,-61,4,-55,-19,-60],'#b32945',ink,1.7);
 path([-16,-66,2,-61,16,-66,7,-60],'#ff725c');
 g.save();g.translate(3,-57);g.rotate(attack?-1.1+attack*1.9:run?.5:0);
 path([-4,-4,5,-3,10,10,22,13,19,22,3,19,-6,7],'#36304e',ink,2);
 path([18,13,61,-18,56,-10,21,19],'#e4f8ff',ink,1.3);
 path([22,15,57,-15,61,-18,25,15],magic);
 glow(18,17,17,magic+'88');oval(18,17,4,4,magic);oval(17,16,2,2,'white');
 g.restore();g.restore()
}
const $=id=>document.getElementById(id),canvas=$('road'),g=canvas.getContext('2d',{alpha:false}),{box,oval,path,grad,glow}=paint(g);
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let best=read('void.personal',0),sound=!read('hope.muted',false),ctx,mode='intro',w,h,sky,scale,x0,base,horizon,last=0,t=0,run,rows,fx,gesture,raf=0,showing=false;
const music=$('music'),soundButton=$('audio');
music.volume=.37;
music.onplaying=()=>{if(sound)soundButton.textContent='♫ Sound on'};
function audio(){
 if(!sound)return;
 if(music.paused)music.play().catch(()=>{if(sound)soundButton.textContent='Retry audio'});
 try{ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume()}catch{}
}
function note(f,end,d=.14,shape='triangle'){
 if(!ctx||!sound)return;
 let a=ctx.createOscillator(),v=ctx.createGain(),now=ctx.currentTime;
 a.type=shape;a.frequency.value=f;a.frequency.exponentialRampToValueAtTime(end,now+d);v.gain.value=.085;v.gain.exponentialRampToValueAtTime(.0001,now+d);
 a.connect(v);v.connect(ctx.destination);a.start();a.stop(now+d+.01)
}
if(!sound)soundButton.textContent='Sound off';
soundButton.onclick=()=>{sound=!sound||music.paused;save('hope.muted',!sound);if(sound){audio();note(330,660)}else{music.pause();soundButton.textContent='Sound off'}};
function resize(){
 const d=Math.min(devicePixelRatio||1,1.6,Math.sqrt(1400000/(innerWidth*innerHeight)));
 w=canvas.width=Math.round(innerWidth*d);h=canvas.height=Math.round(innerHeight*d);scale=Math.min(w*.274,h*.235);base=h*.79;horizon=h*.31;
 sky=surface(w,h);let a=sky.getContext('2d'),{box,oval,path,grad,glow}=paint(a),r=random(936);
 box(0,0,w,h,grad(0,h*.46,'#060b27','#183b79','#598dc8','#f29596','#28184b'));
 for(let i=0;i<160;i++)box(r()*w,r()*h*.27,r()*2+1,1.5,'#ccf7ffb0');
 const mx=w*.67,my=h*.193,m=Math.min(w*.145,h*.094);
 glow(mx,my,m*2.9,'#41d8ff');oval(mx,my,m,m,'#acfaff');oval(mx,my,m*.94,m*.94,'#ecffff');
 for(let i=0;i<43;i++){let y=r()*h*.29,x=r()*w;path([x,y,x+h*.2,y-h*.009,x+h*.06,y+h*.005,x-h*.09,y+h*.01],'#a9deff33')}
 for(let l=0;l<3;l++){
  let y0=h*(.35+.061*l),col=['#465697','#252f64','#0e173b'][l];
  for(let x=0;x<w;){
   let bw=h*(.018+r()*.052),y=y0-r()*h*.12;
   box(x,y,bw,h-y,col);box(x,y,bw,2,'#a3ccff');box(x+bw*.28,y-bw*.16,bw*.4,bw*.17,col);
   if(r()>.64){box(x+bw*.6,y-bw*.66,2,bw*.7,col);oval(x+bw*.6,y-bw*.66,2,2,'#ff475d')}
   for(let j=y+6;j<y0+h*.17;j+=9)for(let k=x+4;k<x+bw-3;k+=7)if(r()>.59)box(k,j,3,4,r()>.5?'#ffb77694':'#77ecff88');
   x+=bw+1
  }
 }
 box(0,h*.32,w,h*.68,grad(h*.32,h*.65,'#19173800','#080e24','#02051a'));
 draw()
}
const elements={Wind:'#60f6ff',Fire:'#ff8453',Stone:'#ffe67c',Void:'#deacff'};
function reset(){
 run={lane:0,x:0,y:0,jump:0,slide:0,meters:0,gems:0,point:0,next:23,seq:0,speed:13,buff:'',left:0,shield:false,goal:250,tip:0,chain:0,streak:0};
 rows=[];fx=[];fill()
}
function fill(){
 const q=run;
 while(q.next<q.meters+85){
  const n=q.seq++,lane=n<3?0:Math.floor(Math.random()*3)-1,z=q.next;
  const add=(kind,x,d=z)=>rows.push({kind,x,z:d});
  if(n%5===3)add(['Wind','Stone','Fire','Void'][Math.floor(n/5)%4],lane);
  else{
   let type=n===0?'jump':n===1?'slide':n===2?'wall':['wall','jump','slide'][Math.floor(Math.random()*3)];
   add(type,lane);
   if(n>=5&&n%3!==0)add(type,lane===1?0:lane+1);
  }
  const route=n===2?-1:lane;
  for(let k=1;k<=4;k++)add('gem',route,z-3.45*k);
  q.next+=Math.max(17,q.speed*1.07)
 }
}
function tip(text,d=1.1){$('tips').textContent=text;$('tips').hidden=false;run.tip=d}
function input(dir){
 if(mode!=='play')return;
 if(dir==='left'||dir==='right'){run.lane=clamp(run.lane+(dir==='left'?-1:1),-1,1);note(145,240,.07)}
 if(dir==='up'&&!run.jump){run.slide=0;run.jump=.84;note(245,680,.23)}
 if(dir==='down'){run.slide=.79;run.jump=run.y=0;note(350,70,.17)}
}
function burst(x,c){for(let i=0;i<10;i++)fx.push({x:x0+x*scale,y:base-scale*.45,vx:Math.random()*2-1,vy:-Math.random()*2,c,life:.46})}
function update(dt){
 const q=run;
 q.speed=Math.min(29,13+q.meters*.014);q.meters+=q.speed*dt;
 q.x+=(q.lane-q.x)*(1-Math.exp(-23*dt));q.jump=Math.max(0,q.jump-dt);q.slide=Math.max(0,q.slide-dt);q.y=sin(q.jump/.84*Math.PI)*1.35;
 if((q.left-=dt)<=0)q.buff='';
 if((q.tip-=dt)<=0)$('tips').hidden=true;
 if(q.meters>q.goal){tip('Gate '+q.goal/250+' cleared  ·  +500');q.point+=500;q.goal+=250;note(400,1120,.5)}
 for(let o of rows){
  const d=o.z-q.meters;
  if(o.done)continue;
  if(o.kind!=='gem'&&d<14&&!o.hint&&o.z<62){o.hint=true;tip(({jump:'↑  Jump over the spikes',slide:'↓  Slide under the beam',wall:'←  Switch lanes'})[o.kind]||'Collect the element',.89)}
  if(d>0)continue;
  o.done=true;
  if(Math.abs(o.x-q.x)>.49&&!(q.buff==='Wind'&&o.kind==='gem'))continue;
  if(o.kind==='gem'){
   q.gems++;q.streak++;q.chain=Math.min(5,1+Math.floor(q.streak/10));q.point+=10*q.chain;note(550+q.gems%5*100,1100,.115,'sine');burst(o.x,'#ffe694');continue
  }
  if(elements[o.kind]){
   if(o.kind==='Stone')q.shield=true;else{q.buff=o.kind;q.left=7}
   tip({Stone:'Stone  ·  One-hit shield',Wind:'Wind  ·  Spark magnet',Fire:'Fire  ·  Smash obstacles',Void:'Void  ·  Phase through walls'}[o.kind],1.5);burst(o.x,elements[o.kind]);note(330,1350,.5);continue
  }
  if((o.kind==='jump'&&q.y>.37)||(o.kind==='slide'&&q.slide>0)){q.point+=35;continue}
  if(q.buff==='Fire'||q.buff==='Void'||q.shield){
   if(q.buff==='Fire')q.point+=80;
   else if(q.buff!=='Void'){q.shield=false;q.streak=0;tip('Shield broken')}
   burst(o.x,elements[q.buff]||elements.Stone);note(190,45,.25);continue
  }
  end(o.kind);return
 }
 rows=rows.filter(o=>!o.done);fill();
 for(let a of fx){a.life-=dt;a.x+=a.vx*scale*dt;a.y+=a.vy*scale*dt;a.vy+=5*dt}fx=fx.filter(a=>a.life>0);
 if(!q.ui||t-q.ui>.08){
  q.ui=t;$('distance').textContent=Math.floor(q.meters)+' m　·　'+score()+' pts';
  $('score').textContent='◆ '+q.gems+'　×'+(q.chain||1);
  $('power').textContent=(q.shield?'◈ Shield  ':'')+(q.buff?q.buff+' '+Math.ceil(q.left)+'s':'')
 }
}
function score(){return Math.floor(run.meters)+run.point}
function draw(){
 const q=run,home=mode==='intro',cx=w*(home&&w>h?.68:.5);
 x0=cx;g.drawImage(sky,0,0);
 const y0=home&&h>w?h*.51:base,unit=home&&h>w?scale*.78:scale;
 const proj=d=>9/(9+d),py=k=>horizon+(y0-horizon)*k;
 const road=(x,z)=>[cx+x*unit*z,py(z)];
 function strip(x,a,b,c,wide){path([...road(x-wide,a),...road(x+wide,a),...road(x+wide,b),...road(x-wide,b)],c)}
 let endK=(h-horizon)/(y0-horizon)+.02;
 strip(0,.084,endK,grad(horizon,h-horizon,'#48598b','#1c2547','#10142c'),1.58);
 for(let s of [-1,1]){
  strip(s*.5,.084,endK,'#657b9e',.011);strip(s*1.56,.084,endK,'#64ecff',.025);
  strip(s*1.64,.084,endK,'#232e51',.055)
 }
 for(let j=24;j>=-1;j--){
  const d=j*4-q.meters%4;if(d<=-5)continue;
  let k=proj(d),y=py(k),u=k*unit;
  path([...road(-1.54,k),...road(1.54,k)],null,'#080f2c',Math.max(1,u*.019));
  for(let s of [-1,1]){
   let x=cx+s*1.74*u;
   box(x-u*.055,y-u*.57,u*.11,u*.61,'#0b1027');box(x-u*.04,y-u*.53,u*.08,u*.25,'#fdac70');
   if((j+Math.floor(q.meters/4))%3===0){
    let b=cx+s*2.8*u;
    box(b-u*.79,y-u*1.6,u*1.58,u*3,'#131a3c');box(b-u*.76,y-u*1.6,u*1.5,.04*u,'#6777ae');
    for(let l=-1;l<=1;l++)box(b+l*.38*u,y-u*1.36,u*.18,u*.35,'#ff907c');
    path([b-u*.98,y-u*1.5,b-u*.65,y-u*1.85,b+u*.65,y-u*1.85,b+u*.98,y-u*1.5],'#0b1025','#566790',1);
    box(b,y-u*2.8,.028*u,1*u,'#141730');box(b,y-2.8*u,.34*u,.81*u,'#ac244c');
    oval(b+.17*u,y-2.54*u,.088*u,.088*u,'#ffebce')
   }
  }
 }
 if(!home)for(let o of [...rows].sort((a,b)=>b.z-a.z)){
  let d=o.z-q.meters;if(d>74||d<0)continue;
  let k=proj(d),u=k*unit,x=cx+o.x*u,y=py(k);
  g.save();g.translate(x,y);g.scale(u,u);
  const edge='#111229',red='#ff536e';
  if(o.kind==='gem'||elements[o.kind]){
   const gem=o.kind==='gem',r=gem?.125:.26,c=elements[o.kind]||'#ffd057';
   g.translate(0,-.44+.045*sin(t*6+d));glow(0,0,2.25*r,c+'aa');
   path([-r,0,0,-r*1.34,r,0,0,r*1.34],c,'#fffbd5',.018);
   path([0,-r*1.34,0,r*1.34,r,0],'#62245566');
   if(!gem){g.font='900 .26px sans-serif';g.textAlign='center';g.fillStyle=edge;g.fillText(o.kind[0],0,.085)}
  }else{
   oval(0,0,.47,.07,'#070a22bb');
   if(o.kind==='wall'){
    path([-.43,0,-.46,-1.44,-.29,-1.64,.31,-1.64,.45,-1.44,.43,0],edge,red,.035);
    for(let i=0;i<3;i++)path([-.36,-.05-i*.54,.34,-.51-i*.54,.32,-.36-i*.54,-.35,-.01-i*.54],'#492441');
    path([-.34,-.85,0,-1,.34,-.85,0,-.71],'#f34365');oval(0,-.85,.05,.134,'#fff2c4')
   }else if(o.kind==='jump'){
    for(let i=-1;i<=1;i++){let a=i*.27;path([a-.19,0,a,-.52,a+.18,0],'#5e1f44',red,.03);path([a-.09,-.24,a,-.52,a+.04,-.23],'#fff5bb')}
    path([-.2,-.68,0,-.84,.2,-.68],null,'#fff2c1',.05)
   }else{
    for(let s of [-1,1])box(.44*s-.022,-1.35,.044,1.35,edge);
    box(-.47,-1.45,.94,-.66+1.45,edge);box(-.48,-.71,.96,.08,red);
    path([-.22,-1.18,0,-.96,.22,-1.18],null,'#fff2c1',.06)
   }
  }
  g.restore()
 }
 let x=cx+q.x*unit,y=y0-q.y*unit,c=elements[q.buff]||'#76e8ff';
 oval(x,y0,.32*unit,.07*unit,'#060a2090');
 if(q.shield||q.buff)glow(x,y-unit*.48,unit*.96,c+'aa');
 g.save();g.translate(x,y);g.scale(1,q.slide?.48:1);g.rotate((q.lane-q.x)*.24);
 person(g,0,0,unit*(home?1.24:1),t,!home||w>h,q.lane<0?-1:1,q.slide?.3:0,q.jump>0,c);g.restore();
 if(q.shield){g.strokeStyle='#ffde76';g.lineWidth=3;g.beginPath();g.arc(x,y-unit*.52,unit*.72,0,TAU);g.stroke()}
 for(let p of fx)box(p.x,p.y,p.life*unit*.085,p.life*unit*.085,p.c)
}
function panel(on){
 $('menu').hidden=!on;for(let id of ['pad','hud','pause'])$(id).hidden=on;
 $('tips').hidden=true;gesture=null;showing=false;$('help').textContent='Controls'
}
const description=$('story').textContent;
function begin(){
 if(mode!=='pause')reset();
 mode='play';panel(false);audio();note(260,520);last=performance.now();tip('Swipe ← → to move · ↑ jump · ↓ slide',1.4);cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)
}
function pause(){
 if(mode!=='play')return;mode='pause';music.pause();panel(true);$('title').textContent='Paused';$('story').textContent='Your run is waiting.';$('start').textContent='Resume →';$('stats').textContent=Math.floor(run.meters)+' m  /  '+score()+' pts'
}
function end(obstacle){
 mode='over';panel(true);music.pause();note(196,32,.54,'sawtooth');const fresh=score()>best;best=Math.max(best,score());save('void.personal',best);
 $('tag').textContent=fresh?'NEW PERSONAL BEST':'THE ONLY HOPE　/　VOID RUN';
 $('title').textContent=Math.floor(run.meters)+' m';$('start').textContent='Run again →';
 $('story').textContent={slide:'Swipe down to slide under the red beam.',jump:'Swipe up to clear the spikes.',wall:'Switch lanes before the Void eye reaches you.'}[obstacle];
 $('stats').textContent=score()+' pts · '+run.gems+' sparks · Best '+best
}
function frame(ms){
 if(mode!=='play')return;
 let dt=Math.max(0,Math.min(.08,(ms-last)/1000));last=ms;t+=dt;
 while(dt>0&&mode==='play'){let part=Math.min(dt,.016);update(part);dt-=part}
 draw();if(mode==='play')raf=requestAnimationFrame(frame)
}
let prior;
$('help').onclick=()=>{
 if(!showing)prior=$('story').textContent;
 showing=!showing;$('help').textContent=showing?'Back':'Controls';
 $('story').textContent=showing?'Swipe or use arrow keys. Jump spikes ↑, slide under beams ↓ and dodge eyes ← →. Wind pulls sparks, Stone shields one hit, Fire smashes barriers and Void phases through them.':prior
};
$('start').onclick=begin;$('pause').onclick=pause;
for(let b of document.querySelectorAll('[data-key]'))b.onclick=()=>input(b.dataset.key);
canvas.onpointerdown=e=>{if(mode==='play'){gesture=[e.clientX,e.clientY,e.pointerId];canvas.setPointerCapture(e.pointerId)}};
canvas.onpointermove=e=>{
 if(!gesture||gesture[2]!==e.pointerId)return;
 const dx=e.clientX-gesture[0],dy=e.clientY-gesture[1];
 if(Math.max(Math.abs(dx),Math.abs(dy))<19)return;
 input(Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down');gesture=null
};
canvas.onpointerup=e=>{canvas.onpointermove(e);gesture=null};canvas.onpointercancel=()=>gesture=null;
window.addEventListener('keydown',e=>{
 if(e.repeat)return;
 if(e.key==='Escape'){if(mode==='pause')begin();else pause();return}
 if(mode!=='play')return;
 const dir=({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down',' ':'up'})[e.key];
 if(dir){e.preventDefault();input(dir)}
});
window.addEventListener('resize',resize);window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
reset();resize();if(best)$('stats').textContent='Personal best · '+best+' pts';
