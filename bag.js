(()=>{
'use strict';
const key='aura.cart.v1',q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const items=[
 ['Chapter 01 · Power of Shadow',299,0,1],
 ['Hoodie + free Chapter 01',999,1,1],
 ['Buy 1 get 1 free',1499,2,0],
 ['Chapter combo',1799,2,1]
];
const designs=['Broken Mask · Crimson','Blue Moon · Ivory','Dungeon Gate · Black','Awakening · Ivory','Storm Chaser · Crimson','Second Shadow · Ivory'];
const photos=[7,6,3,5,8,2],sizes=['S','M','L','XL','XXL'];
let temporary=false,lines=[],dialog,opener;
function read(){
 if(temporary)return;
 try{
  const data=JSON.parse(localStorage.getItem(key)||'[]');
  lines=Array.isArray(data)?data.filter(a=>a&&Number.isInteger(a.id)&&items[a.id]&&Number.isInteger(a.qty)&&a.qty>0&&a.qty<=999&&Array.isArray(a.picks)&&a.picks.length===items[a.id][2]&&a.picks.every(v=>Array.isArray(v)&&v.length===2&&Number.isInteger(v[0])&&designs[v[0]]&&sizes.includes(v[1]))):[]
 }catch{temporary=true}
}
const total=fn=>lines.reduce((sum,row)=>sum+row.qty*fn(items[row.id]),0);
const money=n=>'₹'+n.toLocaleString('en-IN');
function count(){const n=total(()=>1);all('[data-bag] span').forEach(el=>el.textContent=n>99?'99+':n)}
function write(){
 try{localStorage.setItem(key,JSON.stringify(lines))}catch{temporary=true}
 count()
}
function add(id,picks=[]){
 read();
 const found=lines.find(l=>l.id===id&&JSON.stringify(l.picks)===JSON.stringify(picks));
 if(found&&found.qty===999){open('Quantity limit reached.');return}
 if(found)found.qty++;else lines.push({id,picks,qty:1});
 write();open('Added to cart')
}
function create(){
 dialog=document.createElement('dialog');dialog.id='bag';dialog.setAttribute('aria-labelledby','bagTitle');
 dialog.innerHTML='<header><h2 id="bagTitle">Your cart</h2><button type="button" aria-label="Close cart" autofocus>×</button></header><div id="bagList"></div><footer></footer>';
 document.body.append(dialog);
 dialog.querySelector('header button').onclick=()=>dialog.close();
 dialog.onclose=()=>{if(opener?.isConnected)opener.focus({preventScroll:true})};
 dialog.addEventListener('click',e=>{
  if(e.target.closest('a'))dialog.close();
  const b=e.target.closest('[data-op]');if(!b)return;
  const i=Number(b.dataset.row),op=b.dataset.op,row=lines[i];if(!row)return;
  if(op==='remove')lines.splice(i,1);else row.qty=Math.min(999,Math.max(1,row.qty+Number(op)));
  write();render();
  (dialog.querySelector('[data-row="'+i+'"][data-op="'+op+'"]:enabled')||dialog.querySelector('header button')).focus({preventScroll:true})
 })
}
function open(msg=''){
 if(!dialog)create();
 if(!dialog.open)opener=document.activeElement;
 render(msg);
 if(!dialog.open)dialog.showModal();
 q('#bagList').scrollTop=0
}
function render(msg=''){
 const books=total(a=>a[3]),hoodies=total(a=>a[2]);
 const extra=lines.some(r=>r.id===0)&&lines.some(r=>r.id===1||r.id===3);
 const controls=(i,op,label,content,disabled=false)=>'<button type="button" data-row="'+i+'" data-op="'+op+'" aria-label="'+label+' '+items[lines[i].id][0]+'" '+(disabled?'disabled':'')+'>'+content+'</button>';
 q('#bagList').innerHTML=(msg?'<small role="status">'+msg+'</small>':'')+(lines.length?lines.map(({id,qty,picks},i)=>{
 const [name,price]=items[id];
 const image=id?'look'+photos[picks[0][0]]+'.webp':'jacket-s.webp';
 return '<article><img alt="" src="'+image+'"><div><strong>'+name+'</strong><p>'+(id?picks.map(([a,b])=>designs[a]+' / '+b).join('<br>')+(id===3?'<br>Includes 1 manga':''):'English · 80 pages')+'</p><div class="qty">'+controls(i,'-1','Decrease','−',qty===1)+'<b>'+qty+'</b>'+controls(i,'1','Increase','+',qty===999)+controls(i,'remove','Remove','Remove')+'</div></div><strong>'+money(price*qty)+'</strong></article>'
 }).join(''):'<h3>Your cart is empty</h3><p>Add the print edition or choose a hoodie from the winter collection.</p>')+
 (extra?'<p class="advice">Your bundle includes Chapter 01. The separate manga is an extra paid copy.</p>':'')+
 '<div class="shopmore"><a href="catalogue.html#hoodies">Browse hoodies →</a><a href="product.html">View manga →</a></div>';
 dialog.querySelector('footer').innerHTML=(lines.length?'<div class="subtotal"><b>Subtotal</b><strong>'+money(total(a=>a[1]))+'</strong></div><p>'+books+' manga '+(books===1?'copy':'copies')+' · '+hoodies+' hoodie'+(hoodies===1?'':'s')+'</p><button type="button" disabled>Checkout paused</button>':'')+
 '<p aria-live="polite">'+(temporary?'Browser storage unavailable. Cart lasts on this page only.':'Saved in this browser. No order has been placed.')+'</p>'
}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-bag]')){e.preventDefault();read();open()}
 if(e.target.closest('[data-book]'))add(0)
});
const sync=()=>{read();count();if(dialog?.open)render()};
window.addEventListener('pageshow',sync);window.addEventListener('storage',e=>{if(e.key===key||e.key===null)sync()});sync();
const look=q('#look');
if(!look)return;
const offers=all('.offers button'),looks=all('[data-look]'),form=q('#outfit'),second=q('#second');
const opts=arr=>arr.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('');
q('#other').innerHTML=opts(designs);
for(const el of form.querySelectorAll('[data-size]'))el.innerHTML='<option value="">Choose size</option>'+sizes.map(s=>'<option>'+s+'</option>').join('');
let chosen=1,current=0;
function show(i){
 current=(i+looks.length)%looks.length;
 const btn=looks[current],img=btn.querySelector('img'),pic=look.querySelector('img');
 pic.src=img.dataset.original;pic.alt=img.alt;q('#model').textContent=designs[current];
 q('#deal').textContent=money(items[chosen][1])+' · '+items[chosen][0];
 second.hidden=second.disabled=chosen===1;
 if(!look.open){form.reset();q('#other').value=String((current+1)%looks.length);look.showModal();look.scrollTop=0}
}
offers.forEach((b,i)=>b.onclick=()=>{chosen=i+1;offers.forEach(a=>a.setAttribute('aria-pressed',a===b));q('.drop-note').textContent=items[chosen][0]+' · Select a design below. Orders paused.'});
looks.forEach((b,i)=>b.onclick=()=>show(i));
q('#prevLook').onclick=()=>show(current-1);
q('#nextLook').onclick=()=>show(current+1);
q('#closeLook').onclick=()=>look.close();
look.onkeydown=e=>{if(e.target.tagName==='SELECT')return;if(e.key==='ArrowLeft')show(current-1);if(e.key==='ArrowRight')show(current+1)};
form.onsubmit=e=>{
 e.preventDefault();
 const picks=[[current,q('#sizeOne').value]];
 if(chosen!==1)picks.push([Number(q('#other').value),q('#sizeTwo').value]);
 look.close();add(chosen,picks)
}
})();
