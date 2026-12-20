import assert from 'node:assert/strict'
import {createHmac} from 'node:crypto'
let handler, captured=0
const env={RAZORPAY_KEY_ID:'mock',RAZORPAY_KEY_SECRET:'sample',RAZORPAY_WEBHOOK_SECRET:'sample2',STORE_ORIGIN:'https://test.invalid',SUPABASE_URL:'https://mock.invalid'}
globalThis.Deno={env:{get:k=>env[k]},serve:fn=>handler=fn}
await import('./index.js')
const p={id:'pay_Sample',order_id:'order_Sample',status:'captured',amount:29900,currency:'INR'}
globalThis.fetch=async url=>{
 if(url.endsWith('capture_store_copy')){captured++;return Response.json({status:'paid',serial:3})}
 if(url.endsWith('/payments/pay_Sample'))return Response.json(p)
 throw Error('Unexpected network call')
}
const sign=(s,k)=>createHmac('sha256',k).update(s).digest('hex')
const send=(body,headers={})=>handler(new Request('https://test.invalid',{method:'POST',headers:{origin:env.STORE_ORIGIN,...headers},body:JSON.stringify(body)}))
const hook=async (data,key='sample2')=>{
 const body={event:'payment.captured',payload:{payment:{entity:data}}}
 return send(body,{'x-razorpay-signature':sign(JSON.stringify(body),key)})
}
assert.equal((await send({action:'start'})).status,503)
assert.equal((await send({payment:'success'})).status,401)
assert.equal((await hook(p,'wrong')).status,401)
for(const diff of [{currency:'USD'},{amount:299},{status:'authorized'}])assert.equal((await hook({...p,...diff})).status,409)
assert.equal(captured,0)
assert.equal((await (await hook(p)).json()).status,'paid')
const cb={razorpay_order_id:p.order_id,razorpay_payment_id:p.id,razorpay_signature:sign(p.order_id+'|'+p.id,'sample')}
assert.equal((await (await send(cb)).json()).status,'paid')
assert.equal(captured,2)
console.log('8 payment cases passed (mock gateway and database)')