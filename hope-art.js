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
function skyline(){
 const c=surface(2000,500),g=c.getContext('2d'),{box,oval,path,grad,glow}=paint(g),r=random(31);
 box(0,0,2000,500,grad(0,460,'#474680','#91639b','#f8847e','#ffbe79','#fca585'));
 for(let i=0;i<180;i++)oval(r()*2000,r()*210,1,1,'#fff9');
 glow(1210,277,350,'#ffdb84');oval(1210,277,88,88,'#fff5bd');
 for(let i=0;i<42;i++){
  let x=r()*2000,y=92+r()*245,w=45+r()*220;
  path([x-w,y,x-38,y-4,x,y-9,x+88,y-3,x+w,y+1,x+6,y+3],i%3?'#ffd7a652':'#814d8238')
 }
 for(let k=0;k<4;k++){
  let a=[-20,505],tone=['#cb757f','#a65c7d','#704775','#473567'][k];
  for(let i=-20;i<2060;i+=10){
   const y=335+k*39+sin(i*.009+k*2)*45+sin(i*.023+k)*17+r()*11;
   a.push(i,y);if(k>1)path([i-8,y+10,i,y-25*r(),i+7,y+11],tone)
  }
  path(a.concat([2050,505]),tone);
  for(let j=0;j<4;j++){
   let x=130+j*500+k*50,y=330+k*39+sin(x*.009+k*2)*45+sin(x*.023+k)*17;
   box(x-11,y-46,22,65,tone);box(x-1,y-95,2,90,tone);
   for(let h=0;h<4;h++){let b=y-h*17,w=35-h*4;path([x-w,b-7,x-14,b-11,x,b-22,x+15,b-11,x+w,b-7,x+w-4,b-2,x-w+4,b-2],tone)}
  }
 }
 return c;
}
function treeArt(seed,pink){
 const c=surface(450,510),g=c.getContext('2d'),{oval,path}=paint(g),r=random(seed);
 const colors=pink?['#512846','#913052','#bf3e59','#eb5868','#ff8c86','#ffc6a1']:['#161e38','#18334b','#1e5260','#2a7169','#5c946e','#aac078'];
 path([179,507,211,467,213,355,171,282,118,250,163,262,206,292,193,186,210,181,223,280,284,218,320,201,280,250,237,326,228,410,241,485,277,509],'#251935');
 path([228,397,226,317,275,257,237,325,229,425,241,484,261,501,234,492],'#854151');
 for(let j=0;j<17;j++){
  let a=j*2.4,d=j<10?127:61,x=224+cos(a)*d,y=124+sin(a)*d*.58+(j<10?72:0),w=49+r()*34;
  path([222,315,x-9,y,x+2,y,226,299],'#271832');
  for(let i=0;i<95;i++){
   let f=i/95,l=r()*2-1,h=(r()-.5)*.34+(.58-f)*.84+l*l*.26;
   oval(x+w*l,y+w*h,4+r()*w*(.36-f*.28),4+r()*w*(.24-f*.18),colors[Math.floor(f*5.15)]);
  }
 }
 return c;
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
function monster(g,x,y,s,t,boss,flash){
 const {oval,path,glow}=paint(g);g.save();g.translate(x,y);g.scale(s/100,s/100);
 const eye=boss?'#ff553d':'#eb77fc',body=flash?'#ffd9b2':'#1b102b';
 g.translate(0,sin(t*4)*5);
 for(let d of [-1,1]){
  g.save();g.scale(d,1);
  path([0,-17,40,-60,58,-48,72,-7+sin(t*5)*7,51,-28,56,-9,40,-20,37,-36,23,-27],body,'#763456',1.3);
  path([15,-52,44,-70,58,-108,55,-62,39,-44],body,eye,1.5);
  if(boss)path([17,-60,49,-102,75,-114,50,-76,81,-81,53,-45],body,eye,1.2);
  g.restore()
 }
 path([-43,-54,-23,-74,0,-86,24,-74,43,-54,34,-22,10,-15,0,-2,-31,-17],body,'#8c426c',2);
 for(let d of [-1,1]){
  glow(17*d,-49,22,eye+'aa');path([4*d,-45,30*d,-56,21*d,-45,11*d,-42],'#fff7ae',eye,1)
 }
 path([-14,-34,0,-29,13,-36,0,-22],eye);g.restore()
}
function worldView(canvas){
 const g=canvas.getContext('2d',{alpha:false}),{grad,box,oval,path,glow}=paint(g),sky=skyline(),trees=[1,2,3,4].map(i=>treeArt(93*i,i<3)),r=random(43);
 let w,h,F,H,camX,camZ,eye,sc;
 const objects=[],grass=[];
 function put(kind,x,z,size=1,id=0){objects.push({kind,x,z,size,id})}
 for(let i=0;i<430;i++){
  const x=r()*90-45,z=r()*75-51;
  if(Math.abs(x)<6||Math.abs(z+7)<4||Math.abs(z-6)<3||Math.abs(z+31)<3||Math.hypot(x,z+38)<9||Math.abs(x-25)<10&&z>-18&&z<6)continue;
  put('tree',x,z,4+r()*5,x<-10?2+i%2:i%2)
 }
 for(let i=0;i<5900;i++)grass.push([r()*86-43,r()*70-49,r()]);
 for(let i=0;i<7;i++)put('house',13+i*4,-14-r()*1.2,3+r()*3,i);
 for(let i=0;i<4;i++)put('house',12+i*6,2,4+i%2,i);
 for(let i=0;i<8;i++)for(let j of [-1,1])put('lamp',j*(3.7+r()),10-i*6,2);
 for(let i=0;i<9;i++)put('lamp',i*6-24,-10,2);
 put('gate',0,0,6);put('gate',0,-34,8);put('gate',-25,-10,6);put('gate',25,-10,6);
 function plane(x,z,y=0){const s=F/(camZ-z);return [w/2+(x-camX)*s,H+(eye-y)*s]}
 function quad(x,z,a,b,y,col){path([...plane(x,z,y),...plane(x+a,z,y),...plane(x+a,z+b,y),...plane(x,z+b,y)],col)}
 function solid(x,z,y,a,b,c,front,side,top){
  let l=plane(x,z,y),m=plane(x+a,z,y),n=plane(x+a,z,y+c),k=plane(x,z,y+c);
  if(x>camX)path([...l,...plane(x,z-b,y),...plane(x,z-b,y+c),...k],side);
  if(x+a<camX)path([...m,...plane(x+a,z-b,y),...plane(x+a,z-b,y+c),...n],side);
  path([...l,...m,...n,...k],front);
  if(eye>c+y)quad(x,z,a,-b,y+c,top);
 }
 function gate(x,z,a){
  for(let i of [-1,1]){
   solid(x+i*a*.52-.18,z,0,.36,.5,a*.94,'#b53e36','#632038','#ed7542');
   solid(x+i*a*.52-.28,z+.1,0,.56,.72,.92,'#292339','#19192e','#574459');
  }
  solid(x-a*.68,z+.1,a*.69,a*1.36,.54,.24,'#b94031','#a22a32','#ea7747');
  solid(x-a*.78,z+.16,a*.88,a*1.56,.7,.4,'#ab392f','#92212a','#df7346');
  solid(x-a*.82,z+.28,a*.88+.4,a*1.64,.9,.26,'#29192e','#1d182b','#704359');
  solid(x-.32,z+.38,a*.69,.64,.12,a*.25,'#32243b','#1c1626','#dcb770');
  let p=plane(x,z+.42,a*.8),s=F/(camZ-z);oval(...p,.12*s,.21*s,'#ffc266');
  for(let i=-2;i<=2;i++){let p=plane(x+i*.78,z,a*.68);box(p[0],p[1],s*.08,s*(i%2?.55:.33),'#fae2c4')}
 }
 function house(x,z,a,id){
  solid(x-1.8,z,0,3.6,3.5,a,'#5b3346','#332239','#d67758');
  for(let i=-1;i<=1;i++){
   solid(x+i-0.39,z+.05,.7,.78,.1,1.18,'#ffc769','#7f4442','#ff9571');
   solid(x+i-.05,z+.08,.7,.1,.1,1.18,'#7b3b42','#683637','#863d39');
  }
  for(let j=0;j<(id%3===1?3:1);j++){
   let v=a+j*1.54,span=2.4-j*.35;
   if(j)solid(x-span+.5,z-.3,v-1.6,2*span-1,2,1.56,'#73344a','#2d1833','#694152');
   for(let i=0;i<5;i++){
    let q=span-i*.29;solid(x-q,z+.5-i*.22,v+i*.24,q*2,q*1.6,.28,i?'#302337':'#1b182d','#37253d','#895067')
   }
  }
 }
 function resize(){
  const scale=Math.min(devicePixelRatio||1,1.45,Math.sqrt(2400000/(innerWidth*innerHeight)));
  w=canvas.width=Math.round(innerWidth*scale);h=canvas.height=Math.round(innerHeight*scale);sc=scale
 }
 resize();
 function draw(S,t){
  const p=S.p,film=S.film,portrait=h>w;
  F=Math.min(w*1.15,h*1.04);H=h*(portrait?.275:.31);eye=film?4.5:portrait?7.8:5.9;
  camX=p.x+(film&&!portrait?-2.8:0);camZ=p.z+eye*F/(h*(portrait?.41:.42));
  let sh=H+h*.096,sw=Math.max(sh*4,w*1.28);
  let far=camZ-60,near=camZ-2;
  if(!S.dungeon){
  g.drawImage(sky,w*.5-sw*.52-camX*1.3,0,sw,sh);
  box(0,H+F*eye/60,w,h,grad(H,h*.76,'#c9737b','#875875','#372e51','#1b1b37'));
  quad(-3,far,6,58,0,'#ad6b73');
  for(let z of [-31,-7,6])quad(-43,z-2.5,86,5,0,'#ac6974');
  for(let i=Math.floor(far);i<near;i+=1){
   let j=Math.abs(i*7%5);
   quad(-2.9+j*.18,i,3.1,.86,0,i%3?'#cd827a':'#b47578');
   quad(.37,i+.13,2.43,.78,0,i%4?'#bf7572':'#c98476');
  }
  for(const [x,z,f] of grass){
   if(z<far||z>near||Math.abs(x-camX)>w*(camZ-z)/F*.54||Math.abs(x)<2.94||Math.abs(z+7)<2.45||Math.abs(z-6)<2.45||Math.abs(z+31)<2.45)continue;
   let [u,v]=plane(x,z),s=F/(camZ-z);
   if(v>h+s*.7)continue;
   let a=s*(.09+f*.21),q=a*.26*sin(x+t*2);
   path([u-a*.6,v,u-a*.6+q,v-a*.8,u,v-a*.22,u+a*.38+q,v-a*1.3,u+a*.44,v],f>.93?'#ffbb86':f>.68?'#cb586c':f>.42?'#53375f':'#292538')
  }
  }
  if(S.dungeon){
   box(0,0,w,h,grad(0,h,'#080920','#342455','#135774','#141731'));
   glow(w*.5,H,h*.54,'#4ebbc8a3');
   const start=Math.floor(camZ-46);
   for(let z=start;z<camZ-2;z+=3){
    for(let x=-34;x<34;x+=3)quad(x,z,2.96,2.94,0,(x+z)%2?'#182545aa':'#282643cc');
    for(let i of [-1,1]){
     let x=i*12;
     solid(x-1,z,0,2,2,15,'#1f1832','#413065','#937393');
     solid(x-1.3,z+.35,0,2.6,2.6,1.3,'#463578','#2d2141','#5869a4');
     const [u,v]=plane(x,z,2.7),f=F/(camZ-z);
     glow(u,v,f*1.5,'#36edffbd');oval(u,v,f*.09,f*.42,'#c5fcff')
    }
   }
  }
  if(S.storm){
   let {x,z,time}=S.storm, [u,v]=plane(x,z),d=3.6*F/(camZ-z);
   oval(u,v,d,d*.48,'#ff1d3f70');g.strokeStyle='#ffdd91';g.lineWidth=3*sc;g.beginPath();g.ellipse(u,v,d*time,d*time*.48,0,0,TAU);g.stroke()
  }
  const list=(S.dungeon?[]:objects).concat(S.items,S.enemies,[p]).filter(o=>!o.dead&&o.z>far&&o.z<near&&Math.abs(o.x-camX)<(camZ-o.z)*w*.5/F+(o.size||2)).sort((a,b)=>a.z-b.z);
  let haze=false;
  for(const o of list){
   if(!S.dungeon&&!haze&&o.z>p.z-16){box(0,H+h*.07,w,h*.35,grad(H+h*.07,h*.35,'#ff9c9490','#ffa67700'));haze=true}
   let {x,z,kind,size,id}=o,[u,v]=plane(x,z),s=F/(camZ-z),d=size*s;
   if(kind==='tree'&&z>p.z-.65&&Math.abs(x-p.x)<size*.58)continue;
   if(z>p.z+.7&&['gate','house','lamp'].includes(kind)&&Math.abs(x-p.x)<size)g.globalAlpha=.17;
   oval(u,v,s*(kind==='tree'?1.7:kind==='boss'?1.2:.57),s*.18,'#17152d77');
   if(kind==='tree')g.drawImage(trees[id],u-d*.44,v-d,d*.88,d);
   if(kind==='gate')gate(x,z,size);
   if(kind==='house')house(x,z,size,id);
   if(kind==='lamp'){
    box(u-s*.056,v-d,s*.112,d,'#281f34');box(u-s*.32,v-d,s*.64,s*.09,'#27192b');
    glow(u,v-d+s*.36,s*1.15,'#ff8a35ba');oval(u,v-d+s*.36,s*.225,s*.29,'#ffb258');oval(u,v-d+s*.34,s*.12,s*.21,'#ffedb4')
   }
   if(kind==='mentor')person(g,u,v,s*1.92,t,false,1,0,false,'#ffcb6a',true);
   if(kind==='light'||kind==='secret'||kind==='exit'){
    let m=kind==='secret'?'#8dfaff':kind==='exit'?'#ff84ef':'#ffd470',a=v-s*(1.1+sin(t*3+x)*.12);
    glow(u,a,1.55*s,m+'d0');path([u,a-s*.56,u+s*.27,a,u,a+s*.56,u-s*.27,a],'#fffad8',m,s*.06);
    g.strokeStyle=m;g.lineWidth=2;g.beginPath();g.ellipse(u,v,s*.61,s*.18,0,0,TAU);g.stroke()
   }
   if(kind==='beast'||kind==='boss'){
    if(o.wind>0){oval(u,v,s*o.reach,s*o.reach*.42,'#ff373a59');glow(u,v-s,s*2,'#eb413775')}
    monster(g,u,v,s*size,t+o.x*.01,kind==='boss',o.hit>0);
    if(o.hp<o.max||o.wind>0){box(u-s*.65,v-d*1.38,s*1.3,s*.08,'#200f22');box(u-s*.65,v-d*1.38,s*1.3*o.hp/o.max,s*.08,'#ff786d')}
   }
   if(o===p){
    if(p.inv>0)glow(u,v-s,s*1.8,S.color+'99');
    person(g,u,v-p.y*s,1.82*s,t,p.run,p.dir,p.swing*4,p.y>0,S.color);
    if(p.swing>0){
     g.save();g.translate(u,v-s*(.94+p.y));g.scale(p.dir,1);g.rotate(.5-p.swing*4);
     g.strokeStyle=S.color;g.lineWidth=s*.17;g.beginPath();g.ellipse(0,0,s*2.26,s*.81,0,-1.76,1.45);g.stroke();
     g.strokeStyle='#fff';g.lineWidth=s*.056;g.stroke();g.restore()
    }
   }
   g.globalAlpha=1
  }
  for(let b of S.fx){
   let [u,v]=plane(b.x,b.z,b.y);g.globalAlpha=clamp(b.life*3,0,1);oval(u,v,3*sc,1.7*sc,b.c)
  }
  g.globalAlpha=1;
  for(let j=0;j<55;j++){
   let u=(j*563+t*(12+j%23)*sc)%w,v=(j*113+sin(j+t)*6+t*(7+j%11)*sc)%h;
   oval(u,v,sc*(1.3+sin(j+t)),sc*1.4,j%2?'#ffd285':'#ff9d95')
  }
  if(S.pulse>0){let [x,y]=plane(p.x,p.z,.65);g.beginPath();g.ellipse(x,y,(.5-S.pulse)*safescale()*14,(.5-S.pulse)*safescale()*7,0,0,TAU);g.lineWidth=6*sc;g.strokeStyle=S.color;g.globalAlpha=S.pulse*2;g.stroke();g.globalAlpha=1}
  function safescale(){return F/(camZ-p.z)}
  if(S.hurt>0)box(0,0,w,h,'#ff21352b')
 }
 return {draw,resize}
}
