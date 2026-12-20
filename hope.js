'use strict';
const $=id=>document.getElementById(id),V=worldView($('world')),saveKey='aura.hope.1';
function read(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}}
function store(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{say('Storage unavailable. Keep this tab open.')}}
const attune=read('aura.element','Wind'),element=['Wind','Fire','Stone'].includes(attune)?attune:'Wind';
const colors={Wind:'#69eeff',Fire:'#ffb449',Stone:'#88f5ac'},places=['Lantern village','Cedar grove','Moon steps'];
const pt=(x,z,kind,id=0)=>({x,z,kind,id}),nodes=[pt(25,-7,'light',0),pt(-25,-7,'light',1),pt(0,-24,'light',2)],secrets=[pt(-13,6,'secret',0),pt(25,-31,'secret',1),pt(-26,-31,'secret',2)],gate=pt(0,-38,'exit'),uno=pt(-2,4,'mentor');
let save=read(saveKey,{lights:[],secrets:[],kills:0}),S,p,mode='title',keys=new Set(),stickX=0,stickZ=0,stamp=0,t=0,lastHUD='',msgTime=0,ctx,sound=false,nextNote=0,hold=false,activeTime=0,lastSave=0,survival=false,round=0;
function mob(x,z,boss=false){let max=boss?360:56;return {...pt(x,z,boss?'boss':'beast'),max,hp:max,home:{x,z},size:boss?3.15:1.24,reach:boss?3.5:1.95,cd:.9,wind:0,hit:0}}
function setup(title=false){
 save.skills??=[];
 p={...pt(title?0:save.x??0,title?9:save.z??9,'hero'),hp:100,y:0,vy:0,dir:1,inv:0,swing:0,cd:0,dash:0,charge:30,chain:0};
 S={p,film:title,color:colors[element],items:[uno],fx:[],pulse:0,hurt:0,enemies:[]};
 for(const n of nodes)if(!save.lights.includes(n.id)){
  S.items.push(n);
  for(let i=0;i<=n.id;i++)S.enemies.push({...mob(n.x+(i-1)*2,n.z+1),group:n.id})
 }
 S.items.push(...secrets.filter(s=>!save.secrets.includes(s.id)));
 if(save.lights.length===3)unlock();
}
function unlock(){S.items.push(gate);if(!save.won&&!save.defeated)S.enemies.push(mob(0,-37,true))}
function persist(){
 if(survival||S.film)return;
 if(p.hp>0){save.x=p.x;save.z=p.z}store(saveKey,save)
}
function sign(name){const cards=read('aura.cards',[]);if(!cards.includes(name)){cards.push(name);store('aura.cards',cards)}}
function say(msg){$('notice').textContent=msg;msgTime=2.7}
function tone(freq,d=.2,vol=.05,type='sine',end=freq){
 if(!sound||!ctx)return;
 let a=ctx.createOscillator(),v=ctx.createGain(),now=ctx.currentTime;
 a.type=type;a.frequency.value=freq;a.frequency.exponentialRampToValueAtTime(end,now+d);
 v.gain.setValueAtTime(.001,now);v.gain.linearRampToValueAtTime(vol,now+.012);v.gain.exponentialRampToValueAtTime(.0001,now+d);
 a.connect(v);v.connect(ctx.destination);a.start();a.stop(now+d+.02)
}
$('audio').onclick=()=>{
 try{ctx??=new AudioContext();ctx.resume();sound=!sound;$('audio').textContent=sound?'Sound on':'Sound off';$('audio').setAttribute('aria-pressed',sound);tone(660)}catch{$('audio').textContent='No audio'}
};
function clearInput(){keys.clear();hold=false;stickX=stickZ=0;$('stick').firstElementChild.style.transform=''}
function panel(label,title,body,actions,start=false){
 clearInput();mode=start?'title':'dialog';$('screen').hidden=false;$('screen').className=start?'start':'';$('hud').hidden=true;$('pause').hidden=true;
 $('panel').innerHTML='<small>'+label+'</small>'+(start?'<h1><span>The Only</span>Hope</h1>':'<h2>'+title+'</h2>')+'<div class="actions"><p>'+body+'</p></div>';
 const dest=$('panel').lastElementChild;
 for(let [name,fn] of actions){
  let b=document.createElement(typeof fn==='string'?'a':'button');b.textContent=name;
  if(typeof fn==='string')b.href=fn;else b.onclick=fn;
  dest.append(b)
 }
 $('screen').scrollTop=0;
}
function play(){mode='play';S.film=false;stamp=performance.now();clearInput();$('screen').hidden=true;$('hud').hidden=false;$('pause').hidden=false;hud()}
function title(){
 survival=false;setup(true);
 panel('Aura Universe   /   Side story 01','','Three lights have gone out. Bring them back before the valley forgets the sun.',[[save.won?'Free roam':save.started?'Continue':'Begin journey',start],['How to play',()=>help(title)],...(save.won?[['Survival',arena]]:[])],true)
}
function help(back){
 panel('Field guide','The valley','Move with WASD, arrow keys or the left stick. Hold J or Slash to strike nearby shadows. Dash (K) or jump (Space) when the ground turns red. At full energy, use Aura (L).<br><br>Gold diamonds are lights. Clear their guards and walk through them. Cyan marks hide lost memories. Open the map with M or tap it. Progress saves on this browser.',[['Back',back]])
}
function start(){
 setup();survival=false;
 if(save.started){play();return}
 panel('Uno  /  at the pass','“Can you hear it?”','“When I was little, my mother would hang a light outside our door. Even on the nights she thought I wasn’t coming home.”',[['Listen',()=>{
  panel('Aura  /  dusk','“I’ll bring them home.”','One light fell in the village to the east, one in the grove to the west and one on the northern steps. Protect the people waiting behind those doors.',[['Enter the valley',()=>{save.started=true;persist();play();say('Follow the gold diamonds. Hold Slash near shadows.')} ]])
 }]])
}
function inventory(){
 const available=save.lights.length-save.skills.length;
 const lists=[['Blade','Sword strikes +4'],['Focus','Faster energy gain'],['Flare','Stronger Aura burst'],['Guard','Less damage taken']];
 const options=lists.filter(([name])=>available>0&&!save.skills.includes(name)).map(([name,help])=>[name+' · '+help,()=>{save.skills.push(name);persist();inventory()}]);
 panel('Skill points · '+available,'Satchel',save.lights.length+'/3 lights · '+save.secrets.length+'/3 memories<br>'+element+' affinity<br>Skills: '+(save.skills.join(' · ')||'None yet')+'<br>Each restored light earns one upgrade.',[...options,['Resume',play]])
}
function pause(){if(mode!=='play')return;persist();panel('The Only Hope','Paused',survival?'Survival ends if you leave.':'Your journey saves on this device.',[['Resume',play],...(!survival?[['Skills & items',inventory]]:[]),['Guide',()=>help(play)],['Valley map',map],['Title',title],['Explore','explore.html']])}
function map(){
 const where=o=>Math.abs(o.x-p.x)<2&&Math.abs(o.z-p.z)<2?'Here':[[o.x-p.x,'E','W'],[p.z-o.z,'N','S']].filter(([d])=>Math.abs(d)>=1).map(([d,a,b])=>Math.round(Math.abs(d))+' m '+(d>0?a:b)).join(' · ');
 panel('North is up','Valley map',nodes.map(n=>places[n.id]+' — '+(save.lights.includes(n.id)?'Restored':where(n))).concat(['North gate — '+where(gate),'Uno · heal — '+where(uno),'Lost memories · '+save.secrets.length+' / 3']).join('<br>'),[['Return',play]])
}
function arena(){setup();survival=true;S.dungeon=true;activeTime=0;round=0;S.enemies=[];S.items=[];p.x=0;p.z=-7;play();wave()}
function wave(){round++;for(let i=0;i<Math.min(round+1,9);i++){
 let a=i*2.4;S.enemies.push(mob(clamp(p.x+sin(a)*5,-29,29),clamp(p.z+cos(a)*5,-40,11),round%4===0&&i===0))
}p.hp=Math.min(100,p.hp+16);say('Wave '+round)}
function end(){
 const choose=(key)=>{save.won=true;S.leftGate=true;save.ending=key;sign('Aura');persist();
 panel('The Only Hope  /  ending',key==='village'?'A hundred doorways':'The last lantern',key==='village'?'Aura splits the light. One by one, a hundred windows glow. In the last window, Uno waits for him.':'Aura leaves the lantern by the gate. Long after midnight, a lost child follows it home. At dawn, a second set of footprints crosses the pass.',[['Free roam',play],['Survival',arena],['My cards','explore.html#cards']])};
 panel('The Keeper  /  a choice','One last flame','“You can light every window in the village. Or leave the flame here for whoever is still walking in the dark.”',[['Light the valley',()=>choose('village')],['Stay at the gate',()=>choose('gate')]])
}
function dist(o){return Math.hypot(p.x-o.x,p.z-o.z)}
function spark(x,z,c,n=14){for(let i=0;i<n;i++){let a=i*2.4;S.fx.push({x,z,y:.8,vx:cos(a)*4,vz:sin(a)*4,vy:Math.random()*4,life:.45,c})}}
function strike(ult=false){
 if(!ult&&p.cd>0)return;
 p.swing=.24;p.cd=.37;p.chain=(p.chain+1)%3;tone(ult?520:240,ult?.8:.13,.07,'triangle',55);
 if(ult){p.charge=0;S.pulse=.5;spark(p.x,p.z,S.color,36)}
 let got=false;
 for(const m of S.enemies)if(!m.dead&&dist(m)<(ult?7:m.kind==='boss'?3.3:2.65)){
  got=true;p.dir=m.x>p.x?1:-1;
  m.hp-=ult?(save.skills.includes('Flare')?108:65):(p.chain===0?20:12)+(element==='Fire'?4:0)+(save.skills.includes('Blade')?4:0);m.hit=.12;
  spark(m.x,m.z,S.color);if(!ult)p.charge=Math.min(100,p.charge+(save.skills.includes('Focus')?24:14));
  if(m.hp<=0){m.dead=true;tone(440,.35,.045,'sine',880);
   if(!survival){save.kills++;if(m.kind==='boss'){S.storm=null;save.defeated=true;say('Step into the light at the gate')}persist()}
  }
 }
 if(got)tone(95,.19,.08,'triangle',39);
 S.enemies=S.enemies.filter(m=>!m.dead)
}
function action(key){
 if(mode!=='play')return;
 if(key==='j')strike();
 if(key===' '&&p.y===0){p.vy=7;tone(245,.21,.03,'sine',580)}
 if(key==='k'&&p.dash<=0){p.inv=.39;p.dash=element==='Wind'?.9:1.3;p.boost=.17;tone(440,.22,.04,'triangle',62)}
 if(key==='l'){if(p.charge===100)strike(true);else say('Land more hits to charge Aura')}
 if(key==='m')map();
 if(key==='escape'||key==='p')pause()
}
function hurt(amount){
 if(p.inv>0||p.y>=.55)return;
 p.hp=Math.max(0,p.hp-amount+(element==='Stone'?4:0)+(save.skills.includes('Guard')?3:0));
 p.inv=.7;S.hurt=.17;tone(130,.33,.1,'sawtooth',33)
}
function move(dt){
 if(msgTime>0&&(msgTime-=dt)<=0)$('notice').textContent='';
 for(let field of ['cd','swing','inv','dash','boost'])p[field]=Math.max(0,(p[field]||0)-dt);
 S.hurt=Math.max(0,S.hurt-dt);S.pulse=Math.max(0,S.pulse-dt);
 let dx=stickX+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
 let dz=stickZ+Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
 if(p.boost>0&&!dx&&!dz)dx=p.dir;
 const speed=(p.boost>0?20:5.6)*dt/Math.max(1,Math.hypot(dx,dz));
 p.run=!!(dx||dz);
 if(dx)p.dir=dx>0?1:-1;
 p.x=clamp(p.x+dx*speed,survival?-10:-31,survival?10:31);p.z=clamp(p.z+dz*speed,survival?-18:-42,survival?4:12);
 p.vy-=18*dt;p.y=Math.max(0,p.y+p.vy*dt);
 if(hold||keys.has('j'))strike();
 if(dist(gate)>3)S.leftGate=false;
 if(survival){activeTime+=dt;if(!S.enemies.length)wave()}
 if(!survival&&t-lastSave>3){persist();lastSave=t}
 if(S.storm&&(S.storm.time-=dt)<=0){
  if(dist(S.storm)<3.6)hurt(34);
  spark(S.storm.x,S.storm.z,'#ff4539',36);S.storm=null;
  if(p.hp<=0){lose();return}
 }
 for(const m of S.enemies){
  const d=dist(m),boss=m.kind==='boss';
  if(boss&&d<10){
   if(!survival&&!save.met){
    save.met=true;persist();panel('North gate  /  The Keeper','“You can’t save them all.”','The light behind the gate flickers. Uno’s voice cuts through the dark. “Don’t watch the blade. Watch the ground.”<br><br>Leave the red circle or jump before impact. Use your charged Aura to break through.',[['Face the Keeper',play],['Skills & items',inventory]]);return
   }
   m.storm=(m.storm??1.8)-dt;
   if(m.storm<=0){m.storm=2.85;S.storm={x:p.x,z:p.z,time:1.05};tone(170,.8,.06,'triangle',490);say('Move out of the red circle!')}
  }
  m.hit=Math.max(0,m.hit-dt);m.cd-=dt;
  if(!survival&&d>(boss?10:8)&&m.wind<=0){
   m.x+=(m.home.x-m.x)*dt;m.z+=(m.home.z-m.z)*dt;continue
  }
  if(m.wind>0){
   m.wind-=dt;
   if(m.wind<=0){
    spark(m.x,m.z,'#ff615c');
    if(d<m.reach&&p.inv<=0&&p.y<.55){
     hurt(boss?28:14);
     if(p.hp<=0){lose();return}
    }
    m.cd=boss?.88:1.06
   }
  }else if(d<m.reach*.88&&m.cd<=0)m.wind=boss?.72:.56;
  else if(d>m.reach*.62){
   let k=dt*(boss?3.25:2.35)/d;m.x+=(p.x-m.x)*k;m.z+=(p.z-m.z)*k
  }
 }
 for(const o of S.items)if(!o.dead&&dist(o)<1.7){
  if(o.kind==='mentor'){if(p.hp<100){p.hp=100;say('Uno restored your health')}continue}
  if(o.kind==='exit'){
   if(!save.won&&save.defeated){end();return}
   if(save.won&&!S.leftGate){
    S.leftGate=true;panel('Beyond the gate','The hollow vault','Survive endless waves in the flooded hall. After every third wave, watch for the Keeper.',[['Enter Survival',arena],['Stay in the valley',play]]);return
   }
   continue
  }
  if(o.kind==='light'){
   if(S.enemies.some(e=>e.group===o.id)){if(!msgTime)say('Clear the shadows guarding this light');continue}
   save.lights.push(o.id);p.hp=100;sign(['Eira','Shoho','Uno'][o.id]);say(places[o.id]+' restored · card earned');
   if(save.lights.length===3){unlock();say('The Keeper waits at the north gate')}
  }else{
   save.secrets.push(o.id);say(['A red thread. Uno kept the other half.','The bell still rings when nobody pulls it.','Two footprints. One pair of shoes.'][o.id]);if(save.secrets.length===3)sign('Shadow')
  }
  o.dead=true;spark(o.x,o.z,'#ffd792',32);tone(523,.62,.08,'sine',1046);persist();
  if(o.kind==='light'){
   panel('Light '+save.lights.length+' / 3 · '+['Eira','Shoho','Uno'][o.id]+' card earned',places[o.id],['A door opens. A little girl points up. “Look! Our window came back.”','On the oldest tree, someone carved a promise. “If you get lost, wait here. I will find you.”','Uno tied a red thread around the last lantern. “For the days you forget that you’re somebody’s hope, too.”'][o.id]+(save.lights.length===3?'<br><br>The northern gate is open.':''),[['Choose a skill',inventory],['Continue',play]]);return
  }
 }
 for(const f of S.fx){f.x+=f.vx*dt;f.z+=f.vz*dt;f.y+=f.vy*dt;f.life-=dt}
 S.fx=S.fx.filter(f=>f.life>0)
}
function lose(){
 S.storm=null;
 if(survival){
  const best=Math.max(read('aura.record',0),Math.floor(activeTime));store('aura.record',best);
  panel('Survival · Wave '+round,'Hold the line',Math.floor(activeTime)+' seconds · Personal best '+best+'s',[['Retry',arena],['Valley',start],['Leaderboard','explore.html#league']])
 }else{
  save.x=0;save.z=9;store(saveKey,save);panel('Uno','“Get up, kid.”','The lights you restored are still burning. Return to Uno to heal between fights. When the ground turns red, dash or jump.',[['Return to the pass',start],['Guide',()=>help(start)]])
 }
}
function hud(){
 $('hp').value=p.hp;$('charge').value=p.charge;
 const targets=S.items.filter(o=>o.kind==='light'&&!o.dead).sort((a,b)=>dist(a)-dist(b)),next=targets[0]||gate;
 let mission=survival?'Wave '+round+'  ·  '+Math.floor(activeTime)+'s':save.won?'Free roam · '+save.secrets.length+'/3 memories':save.lights.length+'/3  ·  '+(next===gate?'North gate':places[next.id])+' · '+Math.round(dist(next))+' m';
 if(lastHUD!==mission){$('goal').textContent=mission;lastHUD=mission}
 $('name').textContent='Aura  ·  '+element+'  /  '+p.hp+' HP';
 document.querySelector('[data-action="l"]').classList.toggle('ready',p.charge===100);
 const g=$('mini').getContext('2d'),{box,oval,path}=paint(g);
 g.clearRect(0,0,204,178);box(98,11,8,153,'#ffffff38');
 for(let z of [-7,-31,6])box(7,128+z*2.8,190,5,'#ffffff38');
 for(let o of S.items.concat(S.enemies,p))if(!o.dead){
  const a=o.x*2.88+102,b=130+o.z*2.8;
  if(o.kind==='light')path([a,b-9,a+7,b,a,b+9,a-7,b],'#ffd463');
  else oval(a,b,o===p?7:4,o===p?7:4,o===p?'white':o===uno?'#72ff95':o.kind==='secret'?'#84efff':'#ff5f70')
 }
}
$('mapbtn').onclick=map;$('pause').onclick=pause;
window.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase();
 if(mode!=='play'){if(k==='escape'&&!$('screen').classList.contains('start')&&$('panel').textContent.includes('Resume'))play();return}
 if(!['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','j','k','l',' ','m','escape','p'].includes(k))return;
 e.preventDefault();keys.add(k);if(!e.repeat)action(k)
});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
const pad=$('stick');
function aim(e){let b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2,r=Math.max(38,Math.hypot(x,z));stickX=x/r;stickZ=z/r;pad.firstElementChild.style.transform='translate('+stickX*36+'px,'+stickZ*36+'px)'}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);aim(e)};
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))aim(e)};
pad.onlostpointercapture=()=>{stickX=stickZ=0;pad.firstElementChild.style.transform=''};
document.querySelectorAll('[data-action]').forEach(b=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(b.dataset.action==='j')hold=true;action(b.dataset.action)};
 b.onlostpointercapture=()=>{if(b.dataset.action==='j')hold=false};
 b.onclick=e=>{if(e.detail===0)action(b.dataset.action)}
});
window.addEventListener('resize',()=>{V.resize();V.draw(S,t)});
window.addEventListener('pagehide',persist);
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function frame(now){
 if(now-stamp<15 || (mode==='title'&&now-stamp<32)){requestAnimationFrame(frame);return}
 const dt=clamp((now-stamp)/1000,0,.055);stamp=now;
 if(mode!=='dialog'){
  t+=dt;if(mode==='play'){move(dt);if(mode==='play'&&t-(S.ui||-1)>.08){hud();S.ui=t}}
  if(sound&&t>=nextNote){tone([220,330,392,494,440,330,294,247][Math.floor(t/.72)%8],1.3,.033);nextNote=t+.72}
  V.draw(S,t)
 }
 requestAnimationFrame(frame)
}
title();V.draw(S,0);requestAnimationFrame(frame);
