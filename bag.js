(()=>{
'use strict';
const key='aura.cart.v1',q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const items=[
 ['Chapter 01 · Power of Shadow',299,0,1],
 ['Hoodie + free Chapter 01',999,1,1],
 ['Buy 1 get 1 free',1499,2,0],
 ['Chapter combo',1799,2,1]
];
const designs=['Broken Mask · Crimson','Blue Moon · Ivory','Dungeon Gate · Black','Awakening · Ivory','Storm Chaser · Crimson','Second Shadow · Ivory','Eclipse · Black','Frost Fang · Navy','Night Flight · Olive','Ash Dragon · Grey','Scarlet Bloom · Ivory'];
const printImage=i=>i===10?'look25.webp':'aura-print-'+(i+1)+'.webp'
const sizes=['S','M','L','XL','XXL'];
let inventory=null,updateStockView=()=>{}
function blocked(sku){const a=inventory?.[sku];return !!inventory&&(!a||!a.active||a.available===0)}
function checkLines(cart,strict=false){
 if(!inventory)return strict?'Stock could not be verified. Reload and try again.':''
 const need={}
 const plus=(k,n)=>need[k]=(need[k]||0)+n
 for(const {id,qty,picks} of cart){
  if(id&&picks.some(([i,s])=>!inventory['h'+i+'-'+s]?.active))return 'A hoodie in your cart is paused. Remove it to continue.'
  if(blocked('p'+id))return 'This offer or book is unavailable. Change your cart.'
  plus('p'+id,qty)
  if(id===1||id===3)plus('p0',qty)
  for(const [i,size] of picks)plus('h'+i+'-'+size,qty)
 }
 for(const [k,n] of Object.entries(need)){
  const a=inventory[k]
  if(!a||k!=='p0'&&!a.active||a.available!=null&&a.available<n||strict&&a.available==null)return 'Not enough stock for this selection. Check the size and quantity.'
 }
 return ''
}
function priceText(i){const a=inventory['p'+i];return money(items[i][1])+(a.discount?' · '+a.discount+'% off':'')}
async function loadStock(){
 const res=await fetch('https://umchemjalhahrmwvtdob.supabase.co/rest/v1/rpc/aura_availability',{method:'POST',headers:{apikey:'sb_publishable_8HNB-RMShfh32SQNvTqKGw_sivGNgtx','Content-Type':'application/json'},body:'{}',cache:'no-store'})
 if(!res.ok)throw Error()
 const data=await res.json()
 if(!Array.isArray(data)||!items.every((_,i)=>data.some(r=>r.sku==='p'+i)))throw Error()
 inventory=Object.fromEntries(data.map(row=>[row.sku,row]))
 items.forEach((v,i)=>{const a=inventory['p'+i];v[1]=Math.round(a.price*(100-a.discount)/100)})
 all('[data-book]').forEach(b=>{b.disabled=!!blocked('p0');b.textContent=b.disabled?'Unavailable':'Add to cart · '+priceText(0)})
 all('.au-price,.edition-note strong').forEach(b=>{if(b.firstChild)b.firstChild.textContent=priceText(0)+' '})
 for(const e of all('.drop-alert,.drop-link b,.jump-drop,main header div')){
  for(const n of e.childNodes)if(n.nodeType===3)n.textContent=n.textContent.replace(/₹999/g,money(items[1][1])).replace(/₹299/g,money(items[0][1]))
 }
 updateStockView()
 if(dialog?.open)render()
 return items.map(v=>v[1])
}
if(typeof window.fetch==='function'){
 window.auraPrices=loadStock().catch(()=>{if(dialog?.open)render();return null})
 try{
  const code=new URLSearchParams(location.search).get('friend')?.toUpperCase()
  if(/^AU[A-F0-9]{32}$/.test(code))localStorage.setItem('aura.friend.v1',JSON.stringify({code,until:Date.now()+2592000000}))
 }catch{}
}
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
 const issue=checkLines([...lines,{id,picks,qty:1}])
 if(issue){open(issue);return}
 const found=lines.find(l=>l.id===id&&JSON.stringify(l.picks)===JSON.stringify(picks));
 if(found&&found.qty===999){open('Quantity limit reached.');return}
 if(found)found.qty++;else lines.push({id,picks,qty:1});
 write();open('Added to cart')
}
function create(){
 dialog=document.createElement('dialog');dialog.id='bag';dialog.setAttribute('aria-labelledby','bagTitle');
 dialog.innerHTML='<header><h2 id="bagTitle">Your cart <span id="bagCount"></span></h2><button type="button" aria-label="Close cart" autofocus>×</button></header><div id="bagList"></div><footer></footer>';
 document.body.append(dialog);
 dialog.querySelector('header button').onclick=()=>dialog.close();
 dialog.onclose=()=>{if(window.auraRefreshReview)window.auraRefreshReview();if(opener?.isConnected)opener.focus({preventScroll:true})};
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
const checkoutPage=/\/checkout(?:\.html)?$/.test(location.pathname)
let promo=checkoutPage&&new URLSearchParams(location.search).get('coupon')==='AURA50'
function setPromo(enabled){
 promo=enabled
 if(checkoutPage){
  const url=new URL(location.href)
  if(enabled)url.searchParams.set('coupon','AURA50')
  else url.searchParams.delete('coupon')
  history.replaceState(history.state,'',url)
 }
 render()
}
function checkPayment(amount){
 const button=dialog.querySelector('footer button')
 if(!button||temporary)return
 button.disabled=false
 button.textContent='Checkout  ·  '+money(amount)+'   →'
 button.onclick=()=>location.assign('checkout.html'+(promo?'?coupon=AURA50':''))
}
// Both views use the same validated cart lines and catalogue prices.
function cartLine({id,qty,picks}){
 const [name,price]=items[id]
 const styles=picks.map(([i,size])=>designs[i]+' / '+size)
 if(id===3)styles.push('Includes Chapter 01')
 if(!id)styles.push('English · 80 pages')
 const image=id?printImage(picks[0][0]):'jacket-s.webp'
 const original=inventory?.['p'+id].price??price
 return {name,price,original,qty,styles,image}
}
function productRow(line,actions){
 const {name,price,original,qty,styles,image}=line
 const before=original>price?'<del>'+money(original*qty)+'</del>':''
 return `<article class="cartItem">
  <img alt="" src="${image}">
  <div><strong>${name}</strong><p>${styles.join('<br>')}</p></div>
  <div class="itemPrice"><strong>${inventory?money(price*qty):'…'}</strong>${before}</div>
  ${actions||'<span class="itemQty">Qty '+qty+'</span>'}
 </article>`
}
function bill(rows,code){
 const mrp=rows.reduce((n,l)=>n+l.original*l.qty,0)
 const amount=rows.reduce((n,l)=>n+l.price*l.qty,0)
 const off=code==='FRIEND200'?200:code==='AURA50'&&amount>=1499?50:0
 const row=(label,value,cls='')=>'<div class="'+cls+'"><span>'+label+'</span><b>'+value+'</b></div>'
 return '<div class="bill">'+row('Items total',money(mrp))+
  (mrp>amount?row('Product discount','−'+money(mrp-amount),'saving'):'')+
  (off?row(off===200?'Referral reward':'AURA50','−'+money(off),'saving'):'')+
  row('Delivery','Included','included')+row('Total',money(amount-off),'grand')+'</div>'
}
window.auraSummary=()=>{
 read()
 const rows=lines.map(cartLine)
 return {issue:checkLines(lines,true),lines:rows,render:(list,code)=>{
  list.innerHTML=rows.map(line=>productRow(line)).join('')+bill(rows,code)
 }}
}
function render(msg=''){
 const amount=total(a=>a[1]);
 if(inventory&&amount<1499&&promo){setPromo(false);return}
 const discount=promo?50:0;
 const promoForm='<form class="coupon"><label>Coupon code<input maxlength="16" name="promo" placeholder="Enter code" value="AURA50" '+(promo?'readonly':'')+'></label><button>'+(promo?'Remove':'Apply')+'</button><output role="status">'+(promo?'AURA50 applied · You save ₹50':'Save ₹50 on orders of ₹1,499 or more.')+'</output></form>';
 q('#bagCount').textContent=total(()=>1)
 const extra=lines.some(r=>r.id===0)&&lines.some(r=>r.id===1||r.id===3);
 const controls=(i,op,label,content,disabled=false)=>'<button type="button" data-row="'+i+'" data-op="'+op+'" aria-label="'+label+' '+items[lines[i].id][0]+'" '+(disabled?'disabled':'')+'>'+content+'</button>';
 q('#bagList').innerHTML=(msg?'<small role="status">'+msg+'</small>':'')+(lines.length?lines.map((line,i)=>{
 const {qty}=line
 const actions='<div class="qty">'+controls(i,'-1','Decrease','−',qty===1)+'<b>'+qty+'</b>'+controls(i,'1','Increase','+',qty===999)+controls(i,'remove','Remove','Remove')+'</div>'
 return productRow(cartLine(line),actions)
 }).join(''):'<div class="emptyCart"><svg viewBox="0 0 64 64" width="68" height="68" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 19h40l4 38H8z"/><path d="M23 25V15a9 9 0 0 1 18 0v10M25 37l7 10 7-10"/></svg><h3>Your cart is empty</h3><p>Explore the hoodies or start with Chapter 01.</p></div>')+
 (extra?'<p class="advice">Your bundle includes Chapter 01. The separate manga is an extra paid copy.</p>':'')+
 (lines.length?promoForm+(inventory?bill(lines.map(cartLine),promo?'AURA50':''):''):'')+'<div class="shopmore"><a href="catalogue.html#hoodies">Browse hoodies →</a><a href="product.html">View manga →</a></div>';
 const coupon=q('#bagList .coupon');
 if(lines.length&&coupon)coupon.onsubmit=e=>{
  e.preventDefault();
  if(promo){setPromo(false);return}
  const code=coupon.elements.promo.value.trim().toUpperCase();
  if(code!=='AURA50'||amount<1499){coupon.querySelector('output').textContent=code!=='AURA50'?'Unknown coupon. Try AURA50.':'Add '+money(1499-amount)+' more to use AURA50.';return}
  setPromo(true)
 };
 const foot=dialog.querySelector('footer')
 foot.hidden=!lines.length&&!temporary
 foot.innerHTML=(lines.length?'<button type="button" disabled>Checking prices…</button>':'')+
 '<p aria-live="polite">'+(temporary?'Browser storage unavailable. Cart lasts on this page only.':'Delivery included · No account needed')+'</p>'
 if(lines.length){
  const issue=checkLines(lines,true)
  if(issue)dialog.querySelector('footer button').textContent=issue
  else checkPayment(amount-discount)
 }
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
function showPrice(node,id,off=false){
 node.replaceChildren()
 if(off||!inventory){
  node.textContent=off?'Unavailable':'…'
  return
 }
 const {price,discount}=inventory['p'+id]
 const current=document.createElement('b')
 current.textContent=money(items[id][1])
 node.append(current)
 if(discount>0){
  const old=document.createElement('del'),saving=document.createElement('em')
  old.textContent=money(price)
  old.setAttribute('aria-label','Original price '+money(price))
  saving.textContent=discount+'% OFF'
  node.append(old,saving)
 }
}
const sides=all('.print-toggle button')
let gridView=2,photoIndex=2
const modelImage=i=>i===10?'aura-fit-11.webp':'aura-street-'+(i+1)+'.webp'
const coming=i=>sizes.every(s=>!inventory?.['h'+i+'-'+s]?.active)
const sold=i=>sizes.every(s=>blocked('h'+i+'-'+s))
const preview=i=>sold(i)||coming(i)
const status=i=>coming(i)?'Coming soon':'Sold out'
sides.forEach((button,index)=>button.onclick=()=>{
 gridView=[2,3,0,1][index]
 looks.forEach((button,i)=>{
  const img=button.querySelector('img')
  img.src=gridView>=2?modelImage(i):img.dataset.flat
  img.alt=designs[i]+' · '+(gridView>=2?'AI model preview · ':'')+(gridView%2?'back':'front')
 })
 pressed(sides,index)
 q('.looks').classList.toggle('front',gridView%2===0)
 q('.looks').classList.toggle('onModel',gridView>=2)
})
function update(){
 pressed(offers,chosen-1);bundle.selectedIndex=chosen-1;
 second.disabled=second.hidden=chosen===1;
 q('#deal').textContent=desc[chosen];showPrice(q('#cost'),chosen);

 all('[data-description]').forEach((e,i)=>e.textContent=coming(i)?'Coming soon · Tap image to preview':desc[chosen]);
 const visible=all('.piece:not([hidden])').length;
 if(inventory){
  const out=blocked('p'+chosen)||chosen!==2&&inventory.p0.available===0
  all('.piece').forEach((node,i)=>{
    const unavailable=out||preview(i)
    node.querySelector('.purchase').hidden=preview(i)
    node.querySelector('[data-description]').textContent=preview(i)?status(i)+' · Tap image to preview':desc[chosen]
    node.querySelectorAll('[data-choose],[data-instant]').forEach(b=>b.disabled=!!unavailable)
    showPrice(node.querySelector('[data-price]'),chosen,out)
  })
  for(const b of all('#selectActions button'))b.disabled=!!out
  Array.from(q('#other').options).forEach((option,i)=>option.disabled=preview(i))
  if(q('#other').selectedOptions[0]?.disabled)q('#other').selectedIndex=looks.findIndex((_,n)=>!preview(n))
  sizeOptions()
  syncPreview()
 }
 const upcoming=looks.every((_,i)=>coming(i))
 q('.offers').hidden=upcoming
 q('.drop-note').textContent=visible+' design'+(visible===1?'':'s')+(upcoming?' · Coming soon · Tap a photo to explore': ' · '+desc[chosen])
}
filters.forEach((b,i)=>b.onclick=()=>{
 filter=i===0?'All':b.textContent;
 pressed(filters,i);
 all('.piece').forEach(c=>c.hidden=filter!=='All'&&c.dataset.color!==filter);
 update()
});
offers.forEach((b,i)=>b.onclick=()=>{chosen=i+1;update()});
bundle.onchange=()=>{chosen=bundle.selectedIndex+1;update()};
function view(i){
 photoIndex=i
 photo.parentElement.classList.toggle('square',current===10&&i<2)
 pressed(views,i)
 const img=looks[current].querySelector('img')
 photo.parentElement.dataset.side=i%2?'back':'front'
 photo.src=i>=2?modelImage(current):img.dataset.original
 const label=views[i].getAttribute('aria-label')
 photo.alt=designs[current]+' · '+label
 q('#photoCaption').textContent=label+' · AI preview. Print and fit may vary.'
}
views.forEach((b,i)=>b.onclick=()=>view(i))
let swipeX,swipeY
photo.ontouchstart=e=>{swipeX=e.touches[0].clientX;swipeY=e.touches[0].clientY}
photo.ontouchend=e=>{
 const dx=e.changedTouches[0].clientX-swipeX
 if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-swipeY))view((photoIndex+(dx<0?1:3))%4)
}
function syncPreview(){
 if(reviewing)return
 const only=preview(current)
 form.hidden=only
 q('#selectActions').hidden=only
 q('#intent').textContent=only?status(current):look.dataset.action==='cart'?'Add to Cart':look.dataset.action==='buy'?'Buy Now · Review first':'Selection total'
}
function sizeOptions(){
 if(!inventory)return
 for(const [id,i] of [['sizeOne',current],['sizeTwo',Number(q('#other').value)]]){
  const el=q('#'+id)
  sizes.forEach((size,n)=>{
   const option=el.options[n+1]
   option.disabled=!!blocked('h'+i+'-'+size)
   option.textContent=size+(option.disabled?' · unavailable':'')
   if(option.disabled&&option.selected)el.selectedIndex=0
  })
 }
}
q('#other').onchange=sizeOptions
updateStockView=()=>{
 offers.forEach((button,i)=>{
  const off=blocked('p'+(i+1))||i!==1&&inventory.p0.available===0
  showPrice(button.querySelector('strong'),i+1,off)
  button.disabled=!!off
  bundle.options[i].disabled=!!off
  bundle.options[i].textContent=items[i+1][0]+' · '+priceText(i+1)
 })
 if(offers[chosen-1].disabled)chosen=Math.max(1,offers.findIndex(b=>!b.disabled)+1)
 update()
}
function design(i){
 current=i;sizeOptions();
 const img=looks[i].querySelector('img');
 views.forEach((button,n)=>{
  button.classList.toggle('flatThumb',n<2&&i===10)
  button.querySelector('img').src=n>=2?modelImage(i):img.dataset.flat
 })
 view(photoIndex)
 syncPreview()
 q('#model').textContent=designs[i].split(' · ')[0];
 q('#edition').textContent=designs[i].split(' · ')[1]+'  /  Print '+String(i+1).padStart(2,'0')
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
 form.reset();edit();photoIndex=gridView;design(i);update();
 const alternate=looks.findIndex((_,n)=>n!==i&&!preview(n))
 q('#other').value=String(alternate<0?i:alternate);sizeOptions();
 look.dataset.action=action;
 syncPreview()
 look.showModal();q('.look-scroll').scrollTop=0
}
looks.forEach((b,i)=>b.onclick=()=>show(i,'view'));
all('[data-choose]').forEach(b=>b.onclick=()=>show(Number(b.dataset.choose),'cart'));
all('[data-instant]').forEach(b=>b.onclick=()=>show(Number(b.dataset.instant),'buy'));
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
 if(preview(current))return
 const picks=choices();look.close();add(chosen,picks)
}
q('#saveLook').onclick=toBag;
q('#editLook').onclick=()=>{edit();bundle.focus()};
form.onsubmit=e=>{
 e.preventDefault();
 if(preview(current))return
 if(e.submitter?.value!=='buy'){toBag();return}
 reviewing=true;
 q('#reviewName').textContent=items[chosen][0];
 q('#reviewItems').textContent=choices().map(([i,size])=>designs[i]+' / '+size).join('\n')+(chosen===3?'\nChapter 01 × 1':'');
 q('#prevLook').disabled=q('#nextLook').disabled=true;
 form.hidden=true;q('#review').hidden=false;q('#selectActions').hidden=true;q('#reviewActions').hidden=false;
 q('#intent').textContent='Subtotal';q('#review').focus();q('#review').scrollIntoView({block:'nearest'})
};
update()
window.auraPrices?.then(prices=>{
 if(prices)return
 q('.drop-note').textContent='Prices unavailable. Reload to try again.'
 all('#hoodies [data-price],.offers strong,#cost').forEach(node=>node.textContent='Unavailable')
 all('#hoodies .purchase button,.offers button').forEach(button=>button.disabled=true)
})
})();