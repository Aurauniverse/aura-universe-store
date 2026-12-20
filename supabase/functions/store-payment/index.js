// Supabase Edge Function. Deploy with verify_jwt=false for signed Razorpay events.
// Keep STORE_OPEN unset until test-mode payment and webhook checks pass.
const env = name => Deno.env.get(name)
const origin = env('STORE_ORIGIN') || 'https://aura-universe-store.aurapowerofshadow.workers.dev'
const headers = {'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'content-type, apikey, authorization, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'}
const reply = (data,status=200) => Response.json(data,{headers,status})
async function signature(secret,message,hex) {
  if (!secret || !/^[a-f0-9]{64}$/i.test(hex)) return false
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify'])
  return crypto.subtle.verify('HMAC',key,Uint8Array.from(hex.match(/../g),x=>parseInt(x,16)),encoder.encode(message))
}
async function call(url,options) {
  const result=await fetch(url,{...options,signal:AbortSignal.timeout(8000)})
  if(!result.ok) throw Error('Upstream request failed')
  return result.json()
}
const key=env('RAZORPAY_KEY_ID'), secret=env('RAZORPAY_KEY_SECRET')
function gateway(path,body) {
  return call('https://api.razorpay.com/v1/'+path,{method:body?'POST':'GET',headers:{
    Authorization:'Basic '+btoa(key+':'+secret),'Content-Type':'application/json'},body:JSON.stringify(body)})
}
function db(path,body,method='POST') {
  const token=env('SUPABASE_SERVICE_ROLE_KEY')
  return call(env('SUPABASE_URL')+'/rest/v1/'+path,{method,headers:{apikey:token,Authorization:'Bearer '+token,
    'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify(body)})
}
function valid(d) {
  return d && Object.keys(d).length===8 &&
    Object.entries({name:2,email:5,mobile:10,address:8,pin:6,city:2,state:2,creator:1}).every(([k,min])=>
      typeof d[k]==='string' && d[k].trim().length>=min && d[k].length<=(k==='address'?400:120) && !/[<>\x00-\x1f]/.test(d[k])) &&
    /^[6-9]\d{9}$/.test(d.mobile) && /^[1-9]\d{5}$/.test(d.pin) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)
}
Deno.serve(async req=>{
  if(req.method==='OPTIONS') return new Response(null,{headers})
  if(req.method!=='POST') return reply({},405)
  try {
    const raw=await req.text()
    if(raw.length>65536) return reply({},413)
    const hook=req.headers.get('x-razorpay-signature')
    if(hook && !await signature(env('RAZORPAY_WEBHOOK_SECRET'),raw,hook)) return reply({},401)
    const body=JSON.parse(raw)
    let payment
    if(hook){
      if(body.event!=='payment.captured') return reply({ignored:true})
      payment=body.payload?.payment?.entity
    } else {
      if(req.headers.get('origin')!==origin) return reply({},403)
      if(body.action==='start'){
        if(!key || !secret || !env('RAZORPAY_WEBHOOK_SECRET') || env('STORE_OPEN')!=='yes') return reply({status:'paused'},503)
        if(!valid(body.details)) return reply({status:'invalid'},400)
        const ref=await db('rpc/reserve_store_copy',{details:body.details})
        if(!ref) return reply({status:'unavailable'},409)
        const order=await gateway('orders',{amount:29900,currency:'INR',receipt:ref})
        if(!/^order_[A-Za-z0-9]+$/.test(order.id)) throw Error()
        const rows=await db('store_checkouts?reference=eq.'+encodeURIComponent(ref)+'&select=reference',{gateway_order:order.id},'PATCH')
        if(rows.length!==1) throw Error()
        return reply({key,order:order.id,reference:'AU-'+ref.replaceAll('-','').toUpperCase()})
      }
      const {razorpay_payment_id:id,razorpay_order_id:order,razorpay_signature:sig}=body
      if(!/^pay_[A-Za-z0-9]+$/.test(id)||!/^order_[A-Za-z0-9]+$/.test(order)||
         !await signature(secret,order+'|'+id,sig)) return reply({},401)
      payment=await gateway('payments/'+id)
      if(payment.id!==id || payment.order_id!==order) return reply({},409)
    }
    if(!payment || payment.amount!==29900 || payment.currency!=='INR' || payment.status!=='captured' ||
       !/^pay_[A-Za-z0-9]+$/.test(payment.id) || !/^order_[A-Za-z0-9]+$/.test(payment.order_id)) return reply({status:'unverified'},409)
    const result=await db('rpc/capture_store_copy',{gateway:payment.order_id,payment:payment.id})
    return reply(result)
  } catch { return reply({status:'pending'},503) }
})
