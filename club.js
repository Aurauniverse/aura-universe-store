(()=>{
'use strict'
const {get,put,products,saved,path,valid,release,toggle}=window.auraClub
const el=id=>document.getElementById(id)
function add(parent,tag,title,href){
 const n=document.createElement(tag);n.textContent=title;if(href)n.href=href;parent.append(n);return n
}
const pages=[
 ['Hoodies','catalogue.html#hoodies','merch hoodie हुडी'],
 ['Characters • Aura, Uno, Eira, Shoho','characters.html#compare','heroes powers parents पिता माँ पात्र'],
 ['Order tracking','track.html','shipping delivery ऑर्डर'],
 ['Manga preview','index.html#preview','read comic chapter किताब'],
 ['Creator videos','index.html#creators','reviews youtube influencer instagram'],
 ['Find your element','explore.html#awakening','quiz test'],
 ['Aura ID','explore.html#identity','membership nickname'],
 ['Fan art & photo reviews','#gallery','community'],
 ['Contact the studio','contact.html','help refund support'],
 ['Shipping & refunds','policies.html#shipping','delivery'],
 ['First 100','immortals.html','badge'],
 ['Chapter 02','#updates','release date'],
 ['Wallpapers','#walls','downloads bonus'],
 ['Weekly poll','explore.html#votes','voting']
]
products.forEach((p,i)=>pages.push([p,path(i),i?'hoodie हुडी':'manga किताब']))
el('finder').oninput=()=>{
 const query=el('finder').value.trim().toLowerCase(),box=el('found')
 box.replaceChildren()
 if(!query)return
 const hits=pages.filter(([title,,keys])=>query.split(/\s+/).every(term=>(title+' '+keys).toLowerCase().includes(term)))
 hits.forEach(([title,href])=>add(box,'a',title+' →',href))
 if(!hits.length)add(box,'p','No match. Try a character or a hoodie colour.')
}
function render(){
 const box=el('saved'),ids=saved()
 box.replaceChildren()
 if(!ids.length)add(box,'p','Tap ♡ on a book or hoodie to keep it here.')
 for(const i of ids){
  const row=add(box,'div','');row.className='pick'
  const img=add(row,'img','');img.alt='';img.loading='lazy';img.src=i?'look'+[7,6,3,5,8,2,21,22,23,24,25][i-1]+'.webp':'jacket-s.webp'
  add(row,'a',products[i],path(i))
  const b=add(row,'button','×');b.setAttribute('aria-label','Remove '+products[i]);b.onclick=()=>toggle(i)
 }
 const nick=get('nickname'),page=get('page')
 el('welcome').textContent=typeof nick==='string'&&nick?'Welcome back, '+nick.slice(0,20)+'.':'Your corner of the Aura Universe.'
 el('resume').textContent=Number.isInteger(page)&&page>=0&&page<4?'Continue • Page '+(page+1)+' of 4 →':'Read the first four pages →'
 el('resume').href=Number.isInteger(page)&&page>=0&&page<4?'index.html?read='+(page+1)+'#preview':'index.html#preview'
}
render();window.addEventListener('wishes',render);window.addEventListener('pageshow',render)
const watch=()=>{el('watch').textContent=get('follow')?'Following • Unfollow':'Follow Chapter 02';el('watch').setAttribute('aria-pressed',!!get('follow'))}
watch();el('watch').onclick=()=>{if(!put('follow',!get('follow')))el('release').textContent='Allow browser storage to follow.';watch()}
if(release){
 const date=new Date(release)
 const countdown=()=>{const hours=Math.ceil((date-Date.now())/3600000);el('release').textContent=hours>0?date.toLocaleDateString('en-IN')+' · '+Math.floor(hours/24)+' days '+hours%24+' hours remaining':'Release day has arrived.'}
 countdown();setInterval(countdown,60000);put('seenRelease',release)
}
el('install').onclick=async()=>{
 const prompt=window.auraClub.install
 if(prompt){await prompt.prompt();window.auraClub.install=null}
 else el('installNote').textContent=matchMedia('(display-mode: standalone)').matches?'Already installed.':'Open the browser menu and choose Install app or Add to Home Screen. On iPhone, use Share.'
}
const invite=new URL('club.html?gift=rooftops#walls',location.href).href
if(location.href===invite||new URLSearchParams(location.search).get('gift')==='rooftops')put('rooftops',true)
el('gift').hidden=!get('rooftops')
el('share').onclick=async()=>{
 try{
  if(navigator.share)await navigator.share({title:'Aura Universe',text:'A wallpaper from the world of Aura',url:invite})
  else {await navigator.clipboard.writeText(invite);el('shareNote').textContent='Invite link copied.'}
 }catch(e){if(e.name!=='AbortError')el('shareNote').textContent=invite}
}
const approved=[] // Studio-approved [image file, credit, caption] only.
if(!approved.length)add(el('galleryItems'),'p','The first gallery spot is open.')
for(const [src,credit,caption] of approved){
 const image=add(el('galleryItems'),'img','');image.src=src;image.alt=caption;image.loading='lazy'
 add(el('galleryItems'),'p',credit+' · '+caption)
}
// Keep the session in memory. Only an explicit user action syncs profile data.
const form=el('member'),note=t=>el('authNote').textContent=t
let client
async function account(){
 if(!client){
  await new Promise((resolve,reject)=>{
   const s=document.createElement('script')
   s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';s.onload=resolve;s.onerror=reject;document.head.append(s)
  })
  client=window.supabase.createClient('https://umchemjalhahrmwvtdob.supabase.co','sb_publishable_8HNB-RMShfh32SQNvTqKGw_sivGNgtx',{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'aura.member'}})
 }
 return client.auth
}
function profile(data){
 const x=data||{}
 return {wishlist:valid(x.wishlist),nickname:typeof x.nickname==='string'?x.nickname.slice(0,20):'',element:['Wind','Fire','Stone'].includes(x.element)?x.element:'',page:Number.isInteger(x.page)&&x.page>=0&&x.page<4?x.page:0}
}
function task(fn){
 return async e=>{
  e.preventDefault()
  const buttons=el('account').querySelectorAll('button')
  buttons.forEach(b=>b.disabled=true);note('Connecting…')
  try{await fn(e)}catch(err){note(err?.message||'Connection unavailable. Please retry.')}
  finally{buttons.forEach(b=>b.disabled=false)}
 }
}
form.onsubmit=task(async e=>{
 const create=e.submitter?.value==='signup',auth=await account()
 const credentials={email:el('memberEmail').value.trim(),password:el('memberPassword').value}
 const {data,error}=create?await auth.signUp(credentials):await auth.signInWithPassword(credentials)
 el('memberPassword').value=''
 if(error)throw error
 if(!data.session){note('Check your email for confirmation, then sign in here.');return}
 form.hidden=true;el('cloud').hidden=false;note('Signed in. Save replaces the account copy. Restore merges your wishlist and loads your reader profile.')
})
el('friendLink').onclick=task(async()=>{
 const {data,error}=await client.rpc('aura_rewards')
 if(error||!/^AU[A-F0-9]{32}$/.test(data?.code)){note('Confirm your account email, then try again.');return}
 const url=new URL('/?friend='+data.code,location.href).href
 el('friendOutput').value=url
 el('friendPanel').hidden=false
 el('friendBalance').textContent=data.balance+' available × ₹200 off'
 note('Referral details updated.')
})
el('friendCopy').onclick=async()=>{
 const input=el('friendOutput')
 try{await navigator.clipboard.writeText(input.value);note('Your referral link was copied.')}
 catch{input.focus();input.select();note('Select Copy to share your link.')}
}
el('backup').onclick=task(async()=>{
 const auth=await account()
 const state=profile({wishlist:saved(),nickname:get('nickname'),element:get('element'),page:get('page')})
 const {error}=await auth.updateUser({data:{aura_reader:state}})
 if(error)throw error
 note('Reader profile saved to your account.')
})
el('restore').onclick=task(async()=>{
 const {data,error}=await (await account()).getUser()
 if(error)throw error
 const state=data.user.user_metadata?.aura_reader
 if(!state){note('No account save yet.');return}
 const restored=profile(state);restored.wishlist=valid(saved().concat(restored.wishlist))
 for(const [k,v] of Object.entries(restored))if(!put(k,v))throw Error('Storage unavailable.')
 render();window.dispatchEvent(new Event('storage'));note('Profile restored. Wishlist merged.')
})
const historyBox=el('orderHistory'),ordersButton=el('myOrders')
let revision=0
function clearOrders(){
 revision++
 historyBox.replaceChildren()
 historyBox.hidden=true
 ordersButton.textContent='My orders'
 ordersButton.setAttribute('aria-expanded','false')
}
window.addEventListener('pagehide',clearOrders)
ordersButton.onclick=task(async()=>{
 if(!historyBox.hidden){clearOrders();note('Order history hidden.');return}
 const version=++revision
 const {data,error}=await client.rpc('aura_reader_orders')
 if(version!==revision)return
 if(error||!Array.isArray(data)){note('Could not load orders. Please sign in again or use order tracking.');return}
 historyBox.replaceChildren()
 historyBox.hidden=false
 ordersButton.textContent='Hide orders'
 ordersButton.setAttribute('aria-expanded','true')
 if(!data.length)add(historyBox,'p','No orders found for this verified email. You can still track an order with its ID and mobile number.')
 for(const row of data){
  const block=add(historyBox,'article','')
  const date=new Date(row.placed_at)
  const amount=String(row.amount??'').replaceAll(',','').trim()
  add(block,'strong','Order '+row.receipt)
  const summary=[]
  if(row.placed_at&&Number.isFinite(date.getTime()))summary.push(date.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'}))
  if(/^\d+(?:\.\d{1,2})?$/.test(amount))summary.push('₹'+Number(amount).toLocaleString('en-IN'))
  if(summary.length)add(block,'p',summary.join(' · '))
  add(block,'p','Payment · '+(row.payment||'Awaiting update')+' / Order · '+(row.fulfilment||'Awaiting update'))
 }
 add(historyBox,'a','Track an order →','track.html')
 note(data.length?'Showing up to 50 recent orders.':'Signed in.')
})
el('logout').onclick=task(async()=>{
 clearOrders()
 const {error}=await (await account()).signOut({scope:'local'})
 el('friendPanel').hidden=true;el('friendOutput').value='';el('friendBalance').textContent='';client=null;form.reset();form.hidden=false;el('cloud').hidden=true
 note(error?'Page session cleared. Server sign-out could not be verified.':'Signed out. Local saves remain on this device.')
})
})()
