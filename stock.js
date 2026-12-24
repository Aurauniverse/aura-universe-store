window.stockStudio=client=>{
 const host=document.getElementById('catalogTab'),$=s=>host.querySelector(s)
 const fmt=n=>'₹'+n.toLocaleString('en-IN'),net=r=>Math.round(r.price*(100-r.discount)/100)
 const status=r=>!r.active?'Paused':r.stock==null?'Not set':r.available<=0?'Sold out':r.available<=5?'Low stock':'In stock'
 const covers=['jacket-s','look7','look6','look3','look5','look8','look2']
 const labels=['Manga · shared with bundles','1 hoodie + 1 manga','2 hoodies, no manga','2 hoodies + 1 manga']
 let rows=[],edit=null,dirty=false,busy=false
 const list=$('#stockList'),form=$('#stockEdit'),msg=$('#stockMessage')
 const note=s=>msg.textContent=s
 function render(){
  const group=$('#stockKind').value,term=$('#stockSearch').value.trim().toLowerCase()
  const low=rows.filter(r=>r.active&&r.available!=null&&r.available<=5).length
  $('#stockSummary').textContent='1 manga · 6 designs · 3 offers    /    '+low+' low or sold out · '+rows.filter(r=>r.stock==null).length+' not set'
  const entries=[...rows.filter(r=>r.price!=null),...Array.from({length:covers.length-1},(_,i)=>rows.find(r=>r.sku==='h'+i+'-S'))].filter(Boolean)
  list.replaceChildren()
  for(const entry of entries){
   const id=Number(entry.sku.slice(1).split('-')[0]),hood=entry.sku.startsWith('h')
   const parts=hood?['S','M','L','XL','XXL'].map(size=>rows.find(r=>r.sku==='h'+id+'-'+size)).filter(Boolean):[entry]
   if(group==='offers'&&(hood||!id)||group==='designs'&&!hood||group==='low'&&!parts.some(r=>r.available!=null&&r.available<=5)||group==='unset'&&!parts.some(r=>r.stock==null))continue
   if(!(entry.label+' '+(hood?'hoodie':labels[id])).toLowerCase().includes(term))continue
   const block=document.createElement('article'),head=document.createElement('div')
   const img=document.createElement('img');img.src=(hood?covers[id+1]:id?'look7':'jacket-s')+'.webp';img.loading='lazy';img.alt=''
   const title=document.createElement('strong'),sub=document.createElement('small')
   title.textContent=entry.label
   sub.textContent=hood?'Hoodie · prices set by offer':labels[id]+' · '+fmt(net(entry))+(entry.discount?' ('+entry.discount+'% off)':'')
   head.append(title,sub);block.append(img,head)
   const variants=document.createElement('div');variants.className='variantButtons'
   for(const r of parts){
    const button=document.createElement('button');button.className='btn'
    button.textContent=(hood?r.sku.split('-')[1]+' · ':'Edit · ')+(r.available==null?'':r.available+' left · ')+status(r)
    if(r.available!=null&&r.available<=5)button.style.color='#ffbd86'
    button.onclick=()=>open(r);variants.append(button)
   }
   block.append(variants);list.append(block)
  }
  if(!list.children.length)list.textContent='No matching products.'
 }
 async function load(){
  if(busy)return
  note('Refreshing inventory…')
  try{
   const {data,error}=await client.rpc('aura_availability')
   if(error||!Array.isArray(data)||!data.length)throw Error()
   rows=data.filter(r=>!r.sku.startsWith('h')||/^h[0-5]-/.test(r.sku));render();note('Updated '+new Date().toLocaleTimeString())
  }catch{note('Unable to refresh stock. Check your connection.')}
 }
 const x=form.elements
 function showPrice(){
  $('#stockNet').textContent=edit?.price!=null?'Final price · '+fmt(net({price:Number(x.base.value),discount:Number(x.off.value)})):'Uses the selected bundle price.'
 }
 function open(r){
  if(busy||dirty&&!confirm('Discard the unsaved edit?'))return
  edit=r;dirty=false;form.hidden=false;$('#stockName').textContent=r.label+(r.price==null?' / '+r.sku.split('-')[1]:'')
  $('#offerFields').hidden=r.price==null
  x.base.required=r.price!=null;x.base.value=r.price??'';x.off.value=r.discount;x.units.value=r.stock??'';x.enabled.checked=r.active
  $('#stockInfo').textContent=(r.stock==null?'Stock not set':r.available+' available · '+Math.max(0,r.stock-r.available)+' held')+(r.sku==='p0'?' · All manga copies share this count.':r.price?' · Offer limit in addition to physical stock.':' · Verify the count for this print and size before enabling sales.')
  $('#stockResult').textContent='';showPrice();form.scrollIntoView({block:'start'})
 }
 form.oninput=()=>{dirty=true;showPrice()}
 $('#stockCancel').onclick=()=>{if(!busy){dirty=false;form.hidden=true}}
 form.onsubmit=async e=>{
  e.preventDefault()
  if(!edit||busy||!form.reportValidity())return
  const patch={stock:Number(x.units.value),active:x.enabled.checked,revision:crypto.randomUUID()}
  if(edit.price!=null)Object.assign(patch,{price:Number(x.base.value),discount:Number(x.off.value)})
  if(!confirm('Save '+edit.label+' to the live store?'))return
  const out=$('#stockResult')
  busy=true;$('#stockSave').disabled=true;out.textContent='Saving…'
  try{
   const {data,error}=await client.from('aura_catalog').update(patch).eq('sku',edit.sku).eq('revision',edit.revision).select('sku').maybeSingle()
   if(error)throw error
   if(!data){out.textContent='Stock changed. Close, refresh and edit the latest count.';return}
   dirty=false;form.hidden=true;busy=false;await load();if(rows.some(r=>r.revision===patch.revision))note('Saved · '+edit.label)
  }catch{out.textContent='Save not confirmed. Refresh to check.'}
  finally{busy=false;$('#stockSave').disabled=false}
 }
 $('#stockSearch').oninput=render;$('#stockKind').onchange=render;$('#stockReload').onclick=load
 window.addEventListener('beforeunload',e=>{if(dirty||busy){e.preventDefault();e.returnValue=''}})
 return load
}