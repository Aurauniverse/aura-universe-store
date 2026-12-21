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
let promo=false;
async function checkPayment(amount){
 const button=dialog.querySelector('footer button')
 if(!button||temporary||typeof window.fetch!=='function')return
 try{
  const res=await fetch('https://umchemjalhahrmwvtdob.supabase.co/functions/v1/aura-checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"action":"status"}'})
  if(!res.ok||!(await res.json()).enabled||!button.isConnected)return
  button.textContent='Checkout · '+money(amount)
  button.disabled=false
  button.onclick=()=>location.assign('checkout.html'+(promo?'?coupon=AURA50':''))
 }catch{}
}
function render(msg=''){
 const amount=total(a=>a[1]);
 if(amount<1499)promo=false;
 const discount=promo?50:0;
 const promoForm='<form class="coupon"><label>Coupon · ₹50 off ₹1,499+<input maxlength="16" name="promo" placeholder="AURA50" '+(promo?'value="AURA50" readonly':'')+'></label><button>'+(promo?'Remove':'Apply')+'</button><output role="status">'+(promo?'AURA50 applied · You save ₹50':'Preview only while checkout is paused.')+'</output></form>';
 const books=total(a=>a[3]),hoodies=total(a=>a[2]);
 const extra=lines.some(r=>r.id===0)&&lines.some(r=>r.id===1||r.id===3);
 const controls=(i,op,label,content,disabled=false)=>'<button type="button" data-row="'+i+'" data-op="'+op+'" aria-label="'+label+' '+items[lines[i].id][0]+'" '+(disabled?'disabled':'')+'>'+content+'</button>';
 q('#bagList').innerHTML=(msg?'<small role="status">'+msg+'</small>':'')+(lines.length?lines.map(({id,qty,picks},i)=>{
 const [name,price]=items[id];
 const image=id?'look'+photos[picks[0][0]]+'.webp':'jacket-s.webp';
 return '<article><img alt="" src="'+image+'"><div><strong>'+name+'</strong><p>'+(id?picks.map(([a,b])=>designs[a]+' / '+b).join('<br>')+(id===3?'<br>Includes 1 manga':''):'English · 80 pages')+'</p><div class="qty">'+controls(i,'-1','Decrease','−',qty===1)+'<b>'+qty+'</b>'+controls(i,'1','Increase','+',qty===999)+controls(i,'remove','Remove','Remove')+'</div></div><strong>'+money(price*qty)+'</strong></article>'
 }).join(''):'<h3>Your cart is empty</h3><p>Add the print edition or choose a hoodie from the winter collection.</p>')+
 (extra?'<p class="advice">Your bundle includes Chapter 01. The separate manga is an extra paid copy.</p>':'')+
 (lines.length?promoForm:'')+'<div class="shopmore"><a href="catalogue.html#hoodies">Browse hoodies →</a><a href="product.html">View manga →</a></div>';
 const coupon=q('#bagList .coupon');
 if(lines.length&&coupon)coupon.onsubmit=e=>{
  e.preventDefault();
  if(promo){promo=false;render();return}
  const code=coupon.elements.promo.value.trim().toUpperCase();
  if(code!=='AURA50'||amount<1499){coupon.querySelector('output').textContent=code!=='AURA50'?'Unknown coupon. Try AURA50.':'Add '+money(1499-amount)+' more to use AURA50.';return}
  promo=true;render()
 };
 dialog.querySelector('footer').innerHTML=(lines.length?'<div class="subtotal"><b>'+(promo?'After ₹50 off':'Subtotal')+'</b><strong>'+money(amount-discount)+'</strong></div><p>'+books+' manga '+(books===1?'copy':'copies')+' · '+hoodies+' hoodie'+(hoodies===1?'':'s')+'</p><button type="button" disabled>Checkout paused</button>':'')+
 '<p aria-live="polite">'+(temporary?'Browser storage unavailable. Cart lasts on this page only.':'Saved in this browser. No order has been placed.')+'</p>'
 if(lines.length)checkPayment(amount-discount)
}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-bag]')){e.preventDefault();read();open()}
 if(e.target.closest('[data-book]'))add(0)
});
const sync=()=>{read();count();if(dialog?.open)render()};
window.addEventListener('pageshow',sync);window.addEventListener('storage',e=>{if(e.key===key||e.key===null)sync()});sync();
const look=q('#look');
if(!look)return;
const offers=all('.offers button'),looks=all('[data-look]'),form=q('#outfit'),second=q('#second'),bundle=q('#bundle');
const photo=look.querySelector('.product-frame img'),views=all('.views [role=group] button'),filters=all('.filters button');
const desc=['','1 hoodie + free Chapter 01','2 hoodies · No manga','2 hoodies + 1 manga'];
let chosen=1,current=0,filter='All',reviewing=false;
q('#other').innerHTML=designs.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('');
for(const el of form.querySelectorAll('[data-size]'))el.innerHTML='<option value="">Choose size</option>'+sizes.map(s=>'<option>'+s+'</option>').join('');
function pressed(group,index){group.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))}
function update(){
 pressed(offers,chosen-1);bundle.selectedIndex=chosen-1;
 second.disabled=second.hidden=chosen===1;
 q('#deal').textContent=desc[chosen];q('#cost').textContent=money(items[chosen][1]);
 all('[data-price]').forEach(e=>e.textContent=money(items[chosen][1]));
 all('[data-description]').forEach(e=>e.textContent=desc[chosen]);
 const visible=all('.piece:not([hidden])').length;
 q('.drop-note').textContent=visible+' design'+(visible===1?'':'s')+' · '+desc[chosen]+' · Checkout paused'
}
filters.forEach((b,i)=>b.onclick=()=>{
 filter=b.textContent;
 pressed(filters,i);
 all('.piece').forEach(c=>c.hidden=filter!=='All'&&c.dataset.color!==filter);
 update()
});
offers.forEach((b,i)=>b.onclick=()=>{chosen=i+1;update()});
bundle.onchange=()=>{chosen=bundle.selectedIndex+1;update()};
function view(i){
 pressed(views,i);photo.parentElement.dataset.side=['both','front','back'][i]
}
views.forEach((b,i)=>b.onclick=()=>view(i));
function design(i){
 current=i;
 const img=looks[i].querySelector('img');
 photo.src=img.dataset.original;photo.alt=img.alt;
 q('#model').textContent=designs[i].split(' · ')[0];
 q('#edition').textContent=designs[i].split(' · ')[1]+'  /  Print 0'+(i+1)
}
function cycle(dir){
 const available=looks.filter(b=>!b.closest('.piece').hidden);
 const next=available[(available.indexOf(looks[current])+dir+available.length)%available.length];
 design(Number(next.dataset.look))
}
const edit=()=>{
 reviewing=false;form.hidden=false;q('#review').hidden=true;
 q('#reviewActions').hidden=true;q('#selectActions').hidden=false;
 q('#intent').textContent='Selection total';
 q('#prevLook').disabled=q('#nextLook').disabled=all('.piece:not([hidden])').length<2
};
function show(i,action){
 form.reset();design(i);view(0);edit();update();
 q('#other').value=String((i+1)%looks.length);
 look.dataset.action=action;
 q('#intent').textContent=action==='buy'?'Buy Now · Review first':action==='cart'?'Add to Cart':'Selection total';
 look.showModal();q('.look-scroll').scrollTop=0
}
looks.forEach((b,i)=>b.onclick=()=>show(i,'view'));
all('[data-choose]').forEach((b,i)=>b.onclick=()=>show(i,'cart'));
all('[data-instant]').forEach((b,i)=>b.onclick=()=>show(i,'buy'));
q('#prevLook').onclick=()=>cycle(-1);
q('#nextLook').onclick=()=>cycle(1);
q('#closeLook').onclick=()=>look.close();
look.onkeydown=e=>{
 if(reviewing||e.target.tagName==='SELECT')return;
 if(e.key==='ArrowLeft')cycle(-1);
 if(e.key==='ArrowRight')cycle(1)
};
function choices(){
 const picks=[[current,q('#sizeOne').value]];
 if(chosen!==1)picks.push([Number(q('#other').value),q('#sizeTwo').value]);
 return picks
}
function toBag(){
 const picks=choices();look.close();add(chosen,picks)
}
q('#saveLook').onclick=toBag;
q('#editLook').onclick=()=>{edit();bundle.focus()};
form.onsubmit=e=>{
 e.preventDefault();
 if(e.submitter?.value!=='buy'){toBag();return}
 reviewing=true;
 q('#reviewName').textContent=items[chosen][0];
 q('#reviewItems').textContent=choices().map(([i,size])=>designs[i]+' / '+size).join('\n')+(chosen===3?'\nChapter 01 × 1':'');
 q('#prevLook').disabled=q('#nextLook').disabled=true;
 form.hidden=true;q('#review').hidden=false;q('#selectActions').hidden=true;q('#reviewActions').hidden=false;
 q('#intent').textContent='Subtotal';q('#review').focus();q('#review').scrollIntoView({block:'nearest'})
};
update()
})();
