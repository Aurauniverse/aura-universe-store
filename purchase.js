;(async()=>{
 const el=id=>document.getElementById(id), base='https://umchemjalhahrmwvtdob.supabase.co'
 const login=el('loginOrder'),delivery=el('delivery'),review=el('reviewOrder'),pay=el('payOrder'),edit=el('editDelivery')
 const note=s=>el('payNote').textContent=s
 const cart=()=>localStorage.getItem('aura.cart.v1')
 const coupon=new URLSearchParams(location.search).get('coupon')||''
 let guest,token,order,snapshot,request,last,started
 async function post(body,path='/functions/v1/aura-checkout'){
  const headers={'Content-Type':'application/json'}
  if(guest&&!token&&path==='/functions/v1/aura-checkout')body={...body,guest}
  if(token)headers.Authorization='Bearer '+token
  if(!path.includes('/functions/'))headers.apikey='sb_publishable_8HNB-RMShfh32SQNvTqKGw_sivGNgtx'
  const r=await fetch(base+path,{method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(18000)})
  if(!r.ok)throw Error(String(r.status))
  return r.json()
 }
 const state=el('availabilityNote')
 const money=v=>'₹'+v.toLocaleString('en-IN')
 let revision=0, original;try{original=cart()}catch{state.textContent='Allow browser storage to use your cart.';return}
 async function availability(){
  const version=++revision
  el('purchase').hidden=true;el('paused').hidden=false
  state.textContent='Checking availability…'
  const [prices,active]=await Promise.all([window.auraPrices,post({action:'status'}).then(r=>r.enabled===true).catch(()=>null)])
  if(version!==revision)return false
  const list=el('cartItems');list.replaceChildren()
  if(!prices||!window.auraSummary){state.textContent='Prices unavailable. Reload to retry. No payment was taken.';return false}
  const summary=window.auraSummary()
  if(!summary.lines.length){state.textContent='Your cart is empty. Choose a book or hoodie to get started.';return false}
  const refreshBill=()=>{
   summary.render(list,el('redeemReward').checked?'FRIEND200':coupon)
   delivery.querySelector('button').textContent='Review order · '+list.querySelector('.grand b').textContent+'  →'
  }
  el('redeemReward').onchange=refreshBill
  refreshBill()
  if(!active){state.textContent=active===null?'Payment availability could not be checked. Reload to retry.':'Online payment is not available yet. Your cart is saved. No order has been placed.';return false}
  if(summary.issue){state.textContent=summary.issue;return false}
  if(coupon==='AURA50'&&summary.lines.reduce((a,l)=>a+l.qty*l.price,0)<1499){state.textContent='Reopen your cart to update the coupon.';return false}
  return true
 }
 window.auraRefreshReview=()=>{if(cart()!==original||(new URLSearchParams(location.search).get('coupon')||'')!==coupon)location.reload()}
 window.addEventListener('storage',e=>{if(e.key==='aura.cart.v1'&&!order)window.auraRefreshReview?.()})
 if(!await availability())return
 document.title='Checkout | Aura Universe'
 el('paused').hidden=true;el('purchase').hidden=false
 const title=el('stepTitle')
 function step(label){
  title.textContent=label
  title.focus({preventScroll:true})
  title.scrollIntoView({block:'start'})
 }
 const mode=el('switchMode')
 const guestLabel=mode.textContent
 mode.onclick=()=>{
  login.hidden=!login.hidden
  delivery.hidden=!login.hidden
  mode.textContent=login.hidden?guestLabel:'Continue as guest'
  title.textContent=login.hidden?'Delivery details':'Member sign in'
  login.reset()
  note('')
 }
 function restore(){
   try{
     const saved=JSON.parse(sessionStorage.getItem(pendingKey))
     if(/^order_[A-Za-z0-9]+$/.test(saved?.order)&&Date.now()-saved.started<86400000){
       order={order:saved.order};snapshot=saved.snapshot;started=saved.started;waiting=true
       mode.hidden=true;login.hidden=true;delivery.hidden=true;review.hidden=true
       title.textContent='Payment status';note('Checking your earlier payment…');resume();return true
     }
   }catch{}
 }
 login.onsubmit=async e=>{
  e.preventDefault()
  const [email,password,button]=login.elements
  mode.disabled=button.disabled=true;note('Signing in…')
  try{
   const r=await post({email:email.value.trim(),password:password.value},'/auth/v1/token?grant_type=password')
   if(!r.access_token||!r.user?.email_confirmed_at)throw Error()
   token=r.access_token
   pendingKey='aura.pending.'+r.user.id
   mode.hidden=true
   if(restore())return
   try{
    const rewards=await post({},'/rest/v1/rpc/aura_rewards')
    if(rewards.balance>0){
     el('rewardOption').hidden=false
     el('rewardInfo').textContent='Use ₹200 reward ('+rewards.balance+' available) · replaces AURA50'
    }
   }catch{}
   login.hidden=true;delivery.hidden=false;title.textContent='Delivery details';note('')
  }catch{note('Check your sign-in details and confirm your email before ordering.')}
  finally{password.value='';mode.disabled=button.disabled=false}
 }
 const check=el('checkReceipt'),cancelled=el('cancelledOrder')
 let pendingKey,waiting=false,finished=false,checking=false,timer,remaining=0,widget,received=false
 function remember(){
   try{sessionStorage.setItem(pendingKey,JSON.stringify({order:order.order,snapshot,started}))}catch{}
 }
 async function lookup(inspect=false){
   if(!waiting||finished||checking)return
   clearTimeout(timer)
   checking=true;check.disabled=true
   try{
     const state=await post({action:'receipt',order:order.order,inspect:inspect===true})
     if(finished)return
     if(state.receipt){done(state.receipt);return}
     if(state.unpaid===true&&!received){
       cancelled.hidden=false
       note('No successful payment was found. Only reset checkout if you cancelled and no money was deducted.')
       return
     }
     if(inspect===true)cancelled.hidden=true
     note('Waiting for payment confirmation. If money was deducted, do not pay again. Order reference: '+order.order)
   }catch{if(!finished)note('Unable to check payment. Do not pay again. Share this reference with support: '+order.order)}
   finally{
     checking=false;check.disabled=false
     if(waiting&&!finished&&remaining-->0)timer=setTimeout(lookup,4500)
   }
 }
 function resume(){
   if(!waiting||finished)return
   check.hidden=false;remaining=9;lookup()
 }
 check.onclick=()=>lookup(true)
 cancelled.onclick=async()=>{
   if(!waiting||finished||received)return
   cancelled.disabled=true
   try{
     const state=await post({action:'receipt',order:order.order,inspect:true})
     if(finished||received)return
     if(state.receipt)return done(state.receipt)
     if(state.unpaid===true){
       sessionStorage.removeItem(pendingKey)
       waiting=false;clearTimeout(timer);location.reload();return
     }
     cancelled.hidden=true;resume()
   }catch{note('Status unavailable. Do not pay again. Contact support with reference '+order.order+'')}
   finally{cancelled.disabled=false}
 }
 for(const e of ['pageshow','focus'])window.addEventListener(e,resume)
 window.addEventListener('visibilitychange',()=>{if(!document.hidden)resume()})
 function done(receipt){
  if(finished)return
  finished=true;waiting=false;cancelled.hidden=true;check.hidden=true;clearTimeout(timer)
  try{sessionStorage.removeItem(pendingKey)}catch{}
  if(widget&&!received)try{widget.close()}catch{}
  mode.hidden=review.hidden=delivery.hidden=true;el('cartReview').hidden=true;window.auraRefreshReview=null
  step('Order confirmed')
  note('Payment confirmed. Save your order ID for tracking — '+receipt)
  try{if(cart()===snapshot){localStorage.removeItem('aura.cart.v1');window.dispatchEvent(new Event('pageshow'))}}catch{}
 }
 delivery.onsubmit=async e=>{
  e.preventDefault()
  const button=delivery.querySelector('button')
  mode.disabled=button.disabled=true;note('Checking your cart…')
  try{
   snapshot=cart()
   const lines=JSON.parse(snapshot)
   if(!lines?.length){note('Your cart is empty. Add an item first.');return}
   const shipping=Object.fromEntries(new FormData(delivery))
   const prices=await window.auraPrices
   if(!prices){note('Prices unavailable. Reload this page.');return}
   const subtotal=lines.reduce((n,l)=>n+prices[l.id]*l.qty,0)
   const reward=el('redeemReward').checked
   if(reward&&subtotal<=200){note('Rewards require a subtotal over ₹200.');return}
   const expected=100*(subtotal-(reward?200:coupon==='AURA50'?50:0))
   const body={action:'create',lines,shipping,expected,coupon:reward?'FRIEND200':coupon}
   try{
    const via=JSON.parse(localStorage.getItem('aura.friend.v1')||'null')
    if(via?.until>Date.now())body.friend=via.code
    body.creator=localStorage.getItem('aura_referred_by')||''
   }catch{}
   const fingerprint=JSON.stringify(body)
   if(last!==fingerprint||Date.now()-started>1080000){started=Date.now();request=crypto.randomUUID();last=fingerprint}
   order=await post({...body,request})
   if(order.receipt)return done(order.receipt)
   if(order.amount!==expected||!order.order)throw Error()
   el('orderContents').textContent=order.summary
   el('destination').textContent=[shipping.name,shipping.phone,shipping.address,shipping.city+', '+shipping.state+' – '+shipping.pin].join('\n')
   pay.textContent='Pay ₹'+(order.amount/100).toLocaleString('en-IN')+' with Razorpay'
   mode.hidden=delivery.hidden=true;review.hidden=false;step('Review & pay');note('Delivery included. Check your address before paying.')
  }catch(err){note(err.message==='409'?'Stock or rewards have changed. Check your cart and available rewards.':err.message==='400'?'Check your cart, coupon, address and quantity (maximum 20 packs).':'Checkout unavailable. Please try again later.')}
  finally{mode.disabled=button.disabled=false}
 }
 edit.onclick=()=>{mode.hidden=!!token;review.hidden=true;delivery.hidden=false;step('Delivery details');note('')}
 pay.onclick=async()=>{
  pay.disabled=edit.disabled=true
  let submitted=false
  const unlock=()=>{if(!submitted)pay.disabled=edit.disabled=false}
  try{
   if(!window.Razorpay)await new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.onload=resolve;script.onerror=reject;script.src='https://checkout.razorpay.com/v1/checkout.js';document.head.append(script)
   })
   if(snapshot!==cart()||Date.now()-started>1080000){unlock();edit.click();note('Your cart changed or the reservation expired. Review again.');return}
   widget=new window.Razorpay({key:order.key,order_id:order.order,amount:order.amount,currency:'INR',name:'Aura Universe',timeout:Math.max(1,Math.floor((started+1140000-Date.now())/1000)),
    modal:{ondismiss:()=>{if(!finished)resume()}},handler:async result=>{
     if(finished)return
     received=true;cancelled.hidden=true;submitted=true;review.hidden=true
     note('Verifying payment. Please do not pay again.')
     for(const delay of [0,2000,5000]){
      if(delay)await new Promise(resolve=>setTimeout(resolve,delay))
      try{
       const r=await post({action:'verify',razorpay_order_id:result.razorpay_order_id,razorpay_payment_id:result.razorpay_payment_id,razorpay_signature:result.razorpay_signature})
       if(r.receipt)return done(r.receipt)
      }catch{}
     }
     if(finished)return
     resume();note('Confirmation pending. Do not pay again. Contact support with payment ID '+result.razorpay_payment_id)
    }})
   waiting=true;review.hidden=true;remember();step('Payment status')
   note('Waiting for Razorpay confirmation. Do not pay again.')
   widget.open()
   if(!finished){remaining=15;timer=setTimeout(lookup,4000)}
  }catch{if(waiting){resume();return}unlock();note('Could not open Razorpay. Please check your connection.')}
 }
 pendingKey='aura.pending.guest'
 mode.hidden=false
 try{
  guest=sessionStorage.getItem('aura.checkout.guest')
  if(!guest){
   guest=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')
   sessionStorage.setItem('aura.checkout.guest',guest)
  }
  if(!restore()){
   delivery.hidden=false
   note('No account needed · Delivery within India')
  }
 }catch{
  mode.click()
  mode.hidden=true
  note('Allow session storage for guest checkout or sign in to continue.')
 }
})()
