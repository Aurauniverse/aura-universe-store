'use strict';
const el=id=>document.getElementById(id),load=(key,d)=>{try{return JSON.parse(localStorage.getItem('aura.'+key))??d}catch{return d}};
let timer;
function toast(s){el('message').textContent=s;clearTimeout(timer);timer=setTimeout(()=>el('message').textContent='',4200)}
function put(k,v){try{localStorage.setItem('aura.'+k,JSON.stringify(v))}catch{toast('Storage unavailable. Changes only last until you leave.')}}
function add(parent,tag,value){let n=document.createElement(tag);n.textContent=value;parent.append(n);return n}
function option(parent,value,fn){const b=add(parent,'button',value);b.type='button';b.onclick=fn;return b}
const save=load('hope.1',{lights:[],secrets:[]}),owned=load('cards',[]),week=Math.floor(Date.now()/604800000);
const elements=['Wind','Fire','Stone'],friends=['Eira','Aura','Uno'],buff=['Your dash recovers faster.','Your blade deals extra damage.','You take less damage from shadows.'];
let element=elements.indexOf(load('element','')),scores=[0,0,0];
const questions=[
 ['A bell rings beyond the gate. What is your first move?','Scout the path','Draw my blade','Gather everyone'],
 ['Your friend is surrounded. How do you help?','Lead the shadows away','Break their circle','Stand beside my friend'],
 ['What do you keep after the battle?','A map of the pass','The broken blade','A promise to return']
];
function quiz(step){
 const root=el('test');root.replaceChildren();
 if(step===3){
  element=scores.indexOf(Math.max(...scores));if(scores.every(n=>n===1))element=last;
  put('element',elements[element]);card();
 }
 if(step>=3){
  add(root,'h3',elements[element]+'  /  '+friends[element]);
  add(root,'p',['You see the path others miss.','You move first when someone needs help.','You hold the line for the people behind you.'][element]+' '+buff[element]);
  option(root,'Retake quiz',()=>{scores=[0,0,0];quiz(0)});return
 }
 const [q,...answers]=questions[step];add(root,'p',(step+1)+' / 3  ·  '+q);
 answers.forEach((a,i)=>option(root,a,()=>{last=i;scores[i]++;quiz(step+1)}))
}
let last=0;
const nickname=el('nick');nickname.value=load('nickname','');
function card(){
 const g=el('idcard').getContext('2d'),c=['#84edea','#ffb274','#a2e6a8'][element]||'#ffd19b';
 g.fillStyle='#19172a';g.fillRect(0,0,760,380);g.fillStyle=c;
 g.beginPath();g.arc(648,166,168,0,Math.PI*2);g.fill();
 for(let j=0;j<16;j++){g.fillStyle='#19172a';g.beginPath();g.moveTo(412,250+j*9);g.lineTo(770,155+j*15);g.lineTo(770,166+j*15);g.fill()}
 g.fillStyle=c;g.font='bold 23px system-ui';g.fillText('AURA   /   UNIVERSE',42,58);
 g.fillStyle='#fff7eb';g.font='bold 65px Georgia';g.fillText(nickname.value.trim()||'Wanderer',42,160,435);
 g.font='bold 29px system-ui';g.fillText((elements[element]||'Unawakened')+'  ·  '+(save.won?'Gatekeeper':save.lights.length?'Lightbearer':'Traveler'),43,220,440);
 g.font='23px system-ui';g.fillText(owned.length+' cards    /    '+save.lights.length+' lights    /    '+(save.kills||0)+' shadows',43,333)
}
nickname.oninput=()=>{put('nickname',nickname.value);card()};
el('download').onclick=()=>{let a=document.createElement('a');a.download='Aura-ID.png';a.href=el('idcard').toDataURL();a.click()};
card();quiz(element>-1?4:0);
el('trophy').textContent=owned.length+' / 5 collected  ·  '+save.secrets.length+' / 3 lost memories';
for(let n of ['Eira','Shoho','Uno','Aura','Shadow']){
 let fig=add(el('collection'),'figure','');
 if(owned.includes(n)){let img=add(fig,'img','');img.alt=n;img.loading='lazy';img.src=n==='Shadow'?'aura-back.webp':'char-'+n.toLowerCase()+'.jpg';img.onerror=()=>img.remove()}
 add(fig,'figcaption',owned.includes(n)?n:'Locked')
}
let armed=false,go=0,signal,attempt=load('reflex',null),limit=[450,400,350][week%3];
function record(){el('timing').textContent=attempt?'Best time · '+attempt+' ms':'No time recorded yet.';
 el('mission').textContent=load('mission',0)===week?'Completed · Lightning reflexes':'React in '+limit+' ms or less this week.'}
record();el('reflex').onclick=()=>{
 let b=el('reflex');
 if(!armed){armed=true;go=0;b.textContent='Wait…';signal=setTimeout(()=>{go=performance.now();b.className='now';b.textContent='Strike!'},1200+Math.random()*2700);return}
 clearTimeout(signal);armed=false;b.className='';b.textContent='Try again';
 if(!go){el('timing').textContent='Too soon! Wait for Strike.';return}
 let ms=Math.round(performance.now()-go);attempt=Math.min(ms,attempt||Infinity);put('reflex',attempt);if(ms<=limit)put('mission',week);record();el('timing').prepend(ms+' ms  ·  ')
};
function story(i=0){
 const dest=el('choice');dest.replaceChildren();
 const [text,...opts]=[
 ['One bell. Two roads. There’s a child at the bridge and a shadow on the ridge.',['Cross the bridge',1],['Follow the shadow',2]],
 ['The child holds a lantern without a wick. “Will you lend me yours?”',['Give the flame',3],['Offer a hand',4]],
 ['The shadow stands perfectly still. It’s wearing your scarf.',['Call its name',5],['Wait beside it',4]],
 ['By dawn the child has lit the whole bridge. Your lantern is still dark, but you know the way home.'],
 ['You walk without speaking. The bell rings twice. This time, someone answers.'],
 ['“Aura.” The echo comes from your own throat. You wake beside the gate, holding two scarves.']
 ][i];
 add(dest,'p',text);opts.forEach(([l,n])=>option(dest,l,()=>story(n)));
 if(!opts.length){let ends=load('endings',[]);if(!ends.includes(i))ends.push(i);put('endings',ends);add(dest,'small',ends.length+' / 3 endings discovered');option(dest,'Try another path',()=>story())}
}
story();
const api='https://umchemjalhahrmwvtdob.supabase.co/rest/v1/',headers={'apikey':'sb_publishable_8HNB-RMShfh32SQNvTqKGw_sivGNgtx','Content-Type':'application/json'};
async function rpc(name,body){
 const r=await fetch(api+'rpc/'+name,{headers,method:'POST',body:JSON.stringify(body)});
 if(!r.ok)throw Error('Request failed');return r.json()
}
const best=load('record',0);
el('record').textContent=best?'Your best · '+best+'s':'Finish the valley adventure, then play Survival from the title screen.';
let waiting=false;
async function board(kind='read',value){
 if(waiting)return;
 waiting=true;
 try{
  let args={};
  if(kind!=='read'){
   const device=load('player',null)||crypto.randomUUID();put('player',device);
   args={p_device:device,p_kind:kind,p_value:value}
  }
  const data=await rpc('hope_standings',args);
  if(data.mine){put('alias',data.mine);if(kind!=='best')put(kind+data.week,value);toast(kind==='best'?'Time published':'Vote saved')}
  el('identity').textContent=load('alias',0)?'You are Player '+load('alias',0):'';
  el('tally').replaceChildren();el('ballot').replaceChildren();
  if(!data.top.length)add(el('tally'),'li','No times posted yet.');
  for(let [n,v] of data.top)add(el('tally'),'li','Player '+n+' · '+v+'s');
  for(let k of ['duel','merch']){
   const votes=data[k],idx=data.week%3;
   const options=k==='duel'?[['Aura','Shoho'],['Uno','Eira'],['Eira','Aura']][idx]:[['Posters','Art cards'],['Bookmarks','Pins'],['Stickers','Art prints']][idx];
   add(el('ballot'),'h3',k==='duel'?'Who would win?':'What should we print?');
   options.forEach((n,i)=>option(el('ballot'),n+' · '+votes[i],()=>board(k,i+1)).setAttribute('aria-pressed',load(k+data.week,0)===i+1))
  }
  el('shareScore').hidden=!best;el('shareScore').onclick=()=>board('best',best);
 }catch{toast('Could not reach the board. Please retry.');if(!el('ballot').children.length)option(el('ballot'),'Reload polls',()=>{el('ballot').replaceChildren();board()})}
 finally{waiting=false}
}
board();
async function theories(){
 const root=el('posts');
 try{
 const r=await fetch(api+'reviews_and_videos?select=author_name,review_text&review_text=like.%5BTheory%5D*&order=created_at.desc&limit=12',{headers});
 if(!r.ok)throw Error();
 const posts=await r.json();
 if(!posts.length)add(root,'p','No theories published yet.');
 for(let item of posts){
  let d=add(root,'details','');add(d,'summary','Spoilers · '+item.author_name);add(d,'p',item.review_text.slice(8))
 }
 }catch{add(root,'p','Theories are temporarily unavailable.')}
}
theories();
el('theory').onsubmit=async e=>{
 e.preventDefault();const f=e.currentTarget,b=f.querySelector('button'),idea=f.elements.idea.value.trim(),author=f.elements.pen.value.trim();
 if(!author||idea.length<10){toast('Add your pen name and a theory.');return}
 b.disabled=true;try{
  await rpc('store_submit',{p_data:{type:'fan_review',text:'[Theory] '+idea,author,handle:'',url:''}});
  f.reset();toast('Theory sent for moderation.')
 }catch{toast('Could not submit. Try again later.')}finally{b.disabled=false}
};
