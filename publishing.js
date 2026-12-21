window.setupPublishing=function(client){
 const el=id=>document.getElementById('press'+id), f=el('Form'), x=f.elements, bucket=client.storage.from('aura-library')
 const table=()=>client.from('studio_posts'), note=s=>el('Note').textContent=s
 let rows=[], current=null,dirty=false,busy=false,urls=[],cache=new WeakMap()
 const state=r=>!r.publish_at?'Draft':Date.parse(r.publish_at)>Date.now()?'Scheduled':Date.parse(r.expires_at)<=Date.now()?'Expired':'Published'
 const local=v=>{if(!v)return '';const d=new Date(v);return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}
 const stamp=v=>v?new Date(v).toISOString():null
 const routes={chapter:'Shop · Manga chapters',project:'Explore · Projects',announcement:'Community · Announcements'}
 function sync(){
  el('Number').hidden=x.kind.value!=='chapter'
  x.chapter.required=!el('Number').hidden
  el('Route').textContent=routes[x.kind.value]+'  /  Latest on Home'
  el('Go').textContent=Date.parse(x.start.value)>Date.now()?'Schedule':current?.publish_at?'Publish changes':'Publish'
 }
 function edit(row){
  if(busy||dirty&&!confirm('Discard unsaved changes?'))return
  current=row;f.reset();dirty=false;note('')
  el('Title').textContent=row?'Edit release':'New release'
  if(row){
   x.kind.value=row.kind;x.chapter.value=row.chapter||'';x.headline.value=row.title
   x.body.value=row.body;x.link.value=row.link||'';x.featured.checked=row.featured
   x.start.value=local(row.publish_at);x.end.value=local(row.expires_at)
  }
  document.getElementById('removeCover').hidden=!row?.cover
  document.getElementById('removeDoc').hidden=!row?.document
  sync();f.scrollIntoView({block:'start'})
 }
 f.oninput=()=>{dirty=true;sync()}
 window.addEventListener('beforeunload',e=>{if(dirty||busy){e.preventDefault();e.returnValue=''}})
 function list(){
  const box=el('List');box.replaceChildren()
  const query=el('Find').value.toLowerCase().trim(), filter=el('Status').value
  for(const r of rows){
   if(filter!=='All'&&state(r)!==filter||!(r.title+' '+r.kind).toLowerCase().includes(query))continue
   const block=document.createElement('div'), title=document.createElement('b'), meta=document.createElement('small'), button=document.createElement('button')
   title.textContent=r.title
   meta.textContent=[state(r),r.kind,r.publish_at&&new Date(r.publish_at).toLocaleString(),r.document&&'PDF'].filter(Boolean).join(' · ')
   button.textContent='Edit';button.onclick=()=>edit(r)
   block.append(title,meta,button);box.append(block)
  }
  if(!box.children.length)box.textContent=rows.length?'No matching releases.':'Your first draft will appear here.'
 }
 async function refresh(){
  el('List').textContent='Loading releases…'
  try{
   const {data,error}=await table().select('*').order('updated_at',{ascending:false})
   if(error)throw error
   rows=data;list()
  }catch{el('List').textContent='Could not load the library. Sign in again or refresh.'}
 }
 el('Reload').onclick=refresh;el('Find').oninput=list;el('Status').onchange=list
 el('New').onclick=()=>edit(null)
 el('Close').onclick=()=>el('Modal').close()
 el('Modal').onclose=()=>{urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
 async function fileFor(k,preview){
  const file=x[k].files[0], image=k==='cover',old=current?.[k]
  if(!file){
   if(!old||(image?x.dropCover:x.dropDoc).checked)return null
   if(!preview)return old
   const {data,error}=await bucket.createSignedUrl(old,300)
   if(error)throw Error('Preview unavailable. Refresh and retry.')
   return data.signedUrl
  }
  if(!file.size||file.size>(image?12:50)*1048576)throw Error(image?'Choose a cover up to 12 MB.':'Choose a PDF up to 50 MB.')
  if(!image&&await file.slice(0,5).text()!=='%PDF-')throw Error('Choose a PDF document.')
  if(image&&!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Choose JPG, PNG or WebP.')
  if(preview){const url=URL.createObjectURL(file);urls.push(url);return url}
  if(cache.has(file))return cache.get(file)
  let blob=file
  if(image){
   note('Optimizing cover…')
   const bitmap=await createImageBitmap(file)
   const canvas=document.createElement('canvas'), scale=Math.min(1,1400/Math.max(bitmap.width,bitmap.height))
   canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale))
   canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close()
   blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.87))
   if(blob?.type!=='image/webp')throw Error('This browser cannot optimize the cover. Try Chrome.')
  }
  note(image?'Uploading cover…':'Uploading PDF… Keep this page open.')
  const name=crypto.randomUUID()+(image?'.webp':'.pdf')
  const {error}=await bucket.upload(name,blob,{contentType:image?'image/webp':'application/pdf',upsert:false})
  if(error)throw Error('Upload failed. Check your connection and retry. '+error.message)
  cache.set(file,name);return name
 }
 async function run(mode){
  if(busy)return
  const preview=mode==='preview',draft=mode==='draft'
  const r={kind:x.kind.value,title:x.headline.value.trim(),body:x.body.value.trim(),link:x.link.value.trim()||null,chapter:x.kind.value==='chapter'?Number(x.chapter.value):null,featured:x.featured.checked}
  if(!r.title||!f.reportValidity())return note('Check your title and required fields.')
  if(r.link){try{const u=new URL(r.link);if(u.protocol!=='https:'||u.username||u.password)throw Error()}catch{return note('Enter an HTTPS link without credentials.')}}
  r.publish_at=draft?null:stamp(x.start.value)||new Date().toISOString()
  r.expires_at=stamp(x.end.value)
  if(!draft&&r.expires_at&&Date.parse(r.expires_at)<=Math.max(Date.now(),Date.parse(r.publish_at)))return note('Choose a future end time after publication.')
  if(draft&&current?.publish_at&&!confirm('This will unpublish the release and keep it as a draft. Continue?'))return
  if(!draft&&!preview&&!confirm((state(r)==='Scheduled'?'Schedule':'Publish')+' “'+r.title+'” for everyone? Attached files will be public when published.'))return
  busy=true;f.querySelector('fieldset').disabled=true
  try{
   r.cover=await fileFor('cover',preview);r.document=await fileFor('document',preview)
   if(preview){
    el('Card').replaceChildren();window.auraReleaseCard(el('Card'),r,r);el('Modal').showModal();note('Preview only. No changes saved.');return
   }
   note('Saving…');r.revision=crypto.randomUUID();r.updated_at=new Date().toISOString()
   const op=current?table().update(r).eq('id',current.id).eq('revision',current.revision):table().insert(r)
   const {data,error}=await op.select().maybeSingle()
   if(error)throw Error('Save failed. '+error.message)
   if(!data)throw Error('This release changed elsewhere. Refresh the library before editing.')
   dirty=false;busy=false;edit(data);note(state(data)+' · Saved to Studio.');await refresh()
  }catch(err){note(err.message||'Unable to save. Please retry.')}
  finally{busy=false;f.querySelector('fieldset').disabled=false}
 }
 el('Preview').onclick=()=>run('preview')
 f.onsubmit=e=>{e.preventDefault();return run(e.submitter?.value||'draft')}
 sync()
 return refresh
}
