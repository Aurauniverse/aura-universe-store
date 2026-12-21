;(async()=>{
 const el=id=>document.getElementById(id), base='https://umchemjalhahrmwvtdob.supabase.co'
 const login=el('loginOrder'),delivery=el('delivery'),review=el('reviewOrder'),pay=el('payOrder'),edit=el('editDelivery')
 const note=s=>el('payNote').textContent=s
 const cart=()=>localStorage.getItem('aura.cart.v1')
 const coupon=new URLSearchParams(location.search).get('coupon')||''
 let token,order,snapshot,request,last
 async function post(body,path='/functions/v1/aura-checkout'){
  const headers={'Content-Type':'application/json'}
  if(token)headers.Authorization='Bearer '+token
  if(path.startsWith('/auth/'))headers.apikey='sb_publishable_8HNB-RMShfh32SQNvTqKGw_sivGNgtx'
  const r=await fetch(base+path,{method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(18000)})
  if(!r.ok)throw Error(String(r.status))
  return r.json()
 }
 try{if(!(await post({action:'status'})).enabled)return}catch{return}
 document.title='Checkout | Aura Universe'
 el('paused').hidden=true;el('purchase').hidden=false
 document.querySelector('main header').hidden=true
 login.onsubmit=async e=>{
  e.preventDefault()
  const [email,password,button]=login.elements
  button.disabled=true;note('Signing in…')
  try{
   const r=await post({email:email.value.trim(),password:password.value},'/auth/v1/token?grant_type=password')
   if(!r.access_token||!r.user?.email_confirmed_at)throw Error()
   token=r.access_token;login.hidden=true;delivery.hidden=false;note('Delivery within India · up to 20 packs per order.')
  }catch{note('Check your sign-in details and confirm your email before ordering.')}
  finally{password.value='';button.disabled=false}
 }
 function done(receipt){
  review.hidden=delivery.hidden=true
  note('Payment confirmed. Save your order ID for tracking — '+receipt)
  try{if(cart()===snapshot){localStorage.removeItem('aura.cart.v1');window.dispatchEvent(new Event('pageshow'))}}catch{}
 }
 delivery.onsubmit=async e=>{
  e.preventDefault()
  const button=delivery.querySelector('button')
  button.disabled=true;note('Checking your cart…')
  try{
   snapshot=cart()
   const lines=JSON.parse(snapshot)
   if(!lines?.length){note('Your cart is empty. Add an item first.');return}
   const shipping=Object.fromEntries(new FormData(delivery))
   const expected=100*(lines.reduce((n,l)=>n+[299,999,1499,1799][l.id]*l.qty,0)-(coupon==='AURA50'?50:0))
   const body={action:'create',lines,shipping,expected,coupon}
   const fingerprint=JSON.stringify(body)
   if(last!==fingerprint){request=crypto.randomUUID();last=fingerprint}
   order=await post({...body,request})
   if(order.receipt)return done(order.receipt)
   if(order.amount!==expected||!order.order)throw Error()
   el('orderContents').textContent=order.summary
   el('destination').textContent=Object.values(shipping).join(' · ')
   pay.textContent='Pay ₹'+(order.amount/100).toLocaleString('en-IN')+' with Razorpay'
   delivery.hidden=true;review.hidden=false;note('Delivery included. Check your items and address before paying.')
  }catch(err){note(err.message==='400'?'Check your cart, coupon, address and quantity (maximum 20 packs).':'Checkout unavailable. Check your account or try again later.')}
  finally{button.disabled=false}
 }
 edit.onclick=()=>{review.hidden=true;delivery.hidden=false;note('')}
 pay.onclick=async()=>{
  pay.disabled=edit.disabled=true
  let submitted=false
  const unlock=()=>{if(!submitted)pay.disabled=edit.disabled=false}
  try{
   if(!window.Razorpay)await new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.onload=resolve;script.onerror=reject;script.src='https://checkout.razorpay.com/v1/checkout.js';document.head.append(script)
   })
   if(snapshot!==cart()){unlock();edit.click();note('Your cart changed. Review again.');return}
   new window.Razorpay({key:order.key,order_id:order.order,amount:order.amount,currency:'INR',name:'Aura Universe',
    modal:{ondismiss:unlock},handler:async result=>{
     submitted=true;review.hidden=true
     note('Verifying payment. Please do not pay again.')
     for(const delay of [0,2000,5000]){
      if(delay)await new Promise(resolve=>setTimeout(resolve,delay))
      try{
       const r=await post({action:'verify',razorpay_order_id:result.razorpay_order_id,razorpay_payment_id:result.razorpay_payment_id,razorpay_signature:result.razorpay_signature})
       if(r.receipt)return done(r.receipt)
      }catch{}
     }
     note('Confirmation pending. Do not pay again. Check My orders or contact support with payment ID '+result.razorpay_payment_id)
    }}).open()
  }catch{unlock();note('Could not open Razorpay. Please check your connection.')}
 }
})()
