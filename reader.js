(()=>{
'use strict'
const get=(k,d=null)=>{try{return JSON.parse(localStorage.getItem('aura.'+k))??d}catch{return d}}
function put(k,v){try{localStorage.setItem('aura.'+k,JSON.stringify(v));return true}catch{return false}}
const products=['Chapter 01 · Power of Shadow','Broken Mask · Crimson','Blue Moon · Ivory','Dungeon Gate · Black','Awakening · Ivory','Storm Chaser · Crimson','Second Shadow · Ivory','Eclipse · Black','Frost Fang · Navy','Night Flight · Olive','Ash Dragon · Grey','Scarlet Bloom · Ivory']
const valid=v=>Array.isArray(v)?[...new Set(v.filter(i=>Number.isInteger(i)&&products[i]))]:[]
const saved=()=>valid(get('wishlist',[]))
const path=i=>i?'catalogue.html#design-'+i:'product.html'
const release=null // Set a confirmed ISO date with offset before announcing.
window.auraClub={get,put,products,saved,path,valid,release}
const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const hi=get('lang')==='hi'
function paint(){
 const ids=saved()
 all('[data-save]').forEach(b=>{
  const i=+b.dataset.save,yes=ids.includes(i)
  b.setAttribute('aria-pressed',yes)
  b.textContent=yes?(hi?'♥ सेव किया':'♥ Saved'):(hi?'♡ पसंद में जोड़ें':'♡ Save to wishlist')
  b.setAttribute('aria-label',b.textContent+' · '+products[i])
 })
 all('a[href="club.html#wishlist"]').forEach(a=>a.textContent=(hi?'पसंद':'Wishlist')+' ♡ '+ids.length)
}
function toggle(i){
 const ids=saved()
 if(!put('wishlist',ids.includes(i)?ids.filter(n=>n!==i):ids.concat(i))){alert('Allow browser storage to save your wishlist.');return}
 paint();window.dispatchEvent(new Event('wishes'))
}
window.auraClub.toggle=toggle
all('[data-save]').forEach(b=>b.onclick=()=>toggle(+b.dataset.save))
window.addEventListener('pageshow',paint)
window.addEventListener('storage',()=>{paint();window.dispatchEvent(new Event('wishes'))})
paint()
const dark=one('[data-theme-toggle]'),lang=one('[data-lang]')
function theme(value){
 document.documentElement.classList.toggle('midnight',value)
 if(dark)dark.textContent=value?(hi?'लाइट मोड':'Light mode'):(hi?'डार्क मोड':'Dark mode')
}
theme(get('night')===true)
if(dark)dark.onclick=()=>{const v=!document.documentElement.classList.contains('midnight');theme(v);put('night',v)}
if(lang){
 lang.textContent=hi?'English':'हिन्दी'
 lang.onclick=()=>{if(put('lang',hi?'en':'hi'))location.reload()}
}
if(hi){
 const dict={'Home':'होम','Cart':'कार्ट','Shop':'दुकान','Read':'पढ़ें','Read preview':'झलक पढ़ें','Shop the book':'किताब देखें','Explore':'खोजें','Explore Universe':'दुनिया देखें','Community':'समुदाय','Characters':'पात्र','Official merchandise':'मर्चेंडाइज़','Track order':'ऑर्डर ट्रैक करें','Fan Club & account':'फैन क्लब और खाता','Fan Club':'फैन क्लब','Add to Cart':'कार्ट में डालें','Buy Now':'अभी खरीदें','Add to cart · ₹299':'कार्ट में डालें · ₹299','Contact':'संपर्क','Fan reviews':'पाठकों की राय','Pre-orders paused':'प्री-ऑर्डर बंद हैं','All':'सभी','Front':'सामने','Back':'पीछे','Both':'दोनों','Your cart':'आपका कार्ट','Remove':'हटाएँ','Subtotal':'कुल राशि','Checkout paused':'भुगतान बंद है','Wishlist':'पसंद','Account':'खाता','Sign in':'लॉग इन','Create account':'खाता बनाएँ','Search Aura':'ऑरा खोजें','Reading room':'पठन कक्ष','Check delivery':'डिलीवरी देखें','Hoodie size guide':'साइज़ गाइड','Delivery in India':'भारत में डिलीवरी','Order summary':'ऑर्डर सारांश','Choose size':'साइज़ चुनें','Compare powers':'शक्तियों की तुलना','Read from page 1':'पहले पेज से पढ़ें','Read the first four pages':'पहले चार पेज पढ़ें','Wallpapers':'वॉलपेपर','Weekly character vote':'साप्ताहिक मतदान','Find your element':'अपना तत्व जानें','Install Aura':'ऑरा इंस्टॉल करें','The First 100':'पहले 100 पाठक','Shipping & policies':'डिलीवरी और नीतियाँ'}
 function translate(root){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  while(walker.nextNode()){
   const t=walker.currentNode,k=t.data.trim()
   if(Object.hasOwn(dict,k)&&!t.parentElement.closest('script,style,textarea,.creator-quote,.fan-quote,.comment-item')){t.data=t.data.replace(k,dict[k]);t.parentElement.lang='hi'}
  }
 }
 translate(document.body)
 new MutationObserver(rs=>rs.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType===1)translate(n)}))).observe(document.body,{childList:true,subtree:true})
}
const pin=one('#pinForm')
if(pin)pin.onsubmit=e=>{
 e.preventDefault()
 const code=pin.querySelector('input').value
 const out=one('#pinResult')
 out.textContent='Chapter 01 includes delivery within India. Dispatch is paused. Confirm service and timing for '+code+' with the studio. '
 const a=document.createElement('a');a.href='mailto:aurapowerofshadow@gmail.com?subject=Delivery%20enquiry%20'+code;a.textContent='Ask about this PIN →';out.append(a)
}
const vs=one('.versus')
if(vs){
 const cards=all('.card-scene'),text=(c,s)=>c.querySelector(s).textContent
 for(const i of [5,0]){
  const box=document.createElement('div'),select=document.createElement('select'),desc=document.createElement('p'),title=document.createElement('strong')
  select.setAttribute('aria-label',i?'First character':'Second character')
  cards.forEach(c=>select.add(new Option(text(c,'.char-name'))))
  select.selectedIndex=i
  select.onchange=()=>{const c=cards[select.selectedIndex];title.textContent=text(c,'.char-tag');desc.textContent=text(c,'.lore-text')}
  select.onchange();box.append(select,title,desc);vs.append(box)
 }
}
if(release&&get('follow')&&get('seenRelease')!==release){
 const notice=document.createElement('a');notice.className='fan-call';notice.href='club.html#updates';notice.textContent='Chapter 02 • Release date announced →';notice.onclick=()=>put('seenRelease',release);one('.au-bar').after(notice)
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('/aura-worker.js').catch(()=>{})
window.addEventListener('beforeinstallprompt',e=>{if(one('#install')){e.preventDefault();window.auraClub.install=e}})
})()
