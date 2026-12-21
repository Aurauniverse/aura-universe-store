(()=>{
 const links={club:'Fan Club',index:'Home',catalogue:'Shop',characters:'Characters',immortals:'The First 100',community:'Community',unboxing:'Unboxings',policies:'Policies',product:'Chapter 01',track:'Tracking',contact:'Contact',careers:'Careers',submit:'Submission',checkout:'Order update',explore:'Explore',hope:'Void Run',valley:'The valley'};
 const id=url=>url.pathname.split('/').pop().replace(/\.html$/,'')||'index';
 const page=id(location),back=document.querySelector('#return-link'),key='aura.next';
 const current=()=>page+location.hash;
 try{
  const pending=JSON.parse(sessionStorage.getItem(key)||'null');
  sessionStorage.removeItem(key);
  if(pending&&pending.to===page&&Date.now()-pending.time<45000&&links[pending.from]&&new URL(document.referrer).origin===location.origin&&performance.getEntriesByType('navigation')[0]?.type==='navigate'){
   history.replaceState({...history.state,originPage:pending.from,prev:pending.prev},'')
  }
 }catch{}
 const prev=history.state?.originPage;
 if(back&&prev&&links[prev]&&history.length>1){
  back.textContent='← '+links[prev];back.setAttribute('aria-label','Back to '+links[prev]);
  back.onclick=e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();history.back()}}
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');
  if(!a||a.target==='_blank'||e.defaultPrevented||e.metaKey||e.ctrlKey||a.hasAttribute('download'))return;
  const u=new URL(a.href);
  if(u.origin===location.origin&&id(u)===page&&u.hash){
   const target=document.getElementById(u.hash.slice(1));
   if(target){e.preventDefault();history.replaceState(history.state,'',u.hash);target.scrollIntoView();return}
  }
  if(u.origin!==location.origin||!links[id(u)]||page===id(u))return;
  try{
   history.replaceState({...history.state,restoreY:scrollY,source:current()},'');
   sessionStorage.setItem(key,JSON.stringify({from:page,to:id(u),time:Date.now()}))
  }catch{}
 });
 window.addEventListener('pageshow',e=>{
  const state=history.state;
  if((e.persisted||performance.getEntriesByType('navigation')[0]?.type==='back_forward')&&state?.source===current()&&Number.isFinite(state.restoreY)){
   requestAnimationFrame(()=>scrollTo({top:state.restoreY,behavior:'instant'}))
  }
 });
 document.querySelectorAll('.card-scene').forEach(c=>{
  c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label','Reveal '+c.querySelector('.char-name').textContent);
  c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();c.click()}};
 });
})();

document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-player]');
 if(!b)return;
 const u=new URL(b.dataset.player);
 if(!['https://www.youtube-nocookie.com','https://www.instagram.com','https://instagram.com'].includes(u.origin))return;
 if(u.hostname.includes('youtube'))u.searchParams.set('autoplay','1');
 const f=document.createElement('iframe');f.allow='autoplay; fullscreen; picture-in-picture';f.allowFullscreen=true;f.title=b.innerText;f.src=u.href;b.replaceWith(f)
});

;(()=>{
const sections={
 index:['Homepage',[
 ['kicker','Chapter label','.issue-kicker',60],['subtitle','Book subtitle','#issue h1 span',42],['author','Creator credit','.byline',80],['hook','Story introduction','.hook',300],['book','Book button','.ink-actions a',25],['promo','Offer strip','.drop-alert',90],['drop','Hoodie banner','.drop-link strong',64],['story','Lore title','.void-text h2',52],['lore','Lore description','.void-text p',600],['previewTitle','Preview heading','#preview .section-title',80],['videos','Creator heading','#creators .section-title',85],
 ['strip','Offer strip','.drop-alert'],['hoodies','Merchandise banner','.drop-link'],['latest','Latest releases','[data-releases]'],['void','Lore feature','.void-spread'],['fans','Fan Club banner','.fan-call'],['reviews','Creator videos','#creators']]],
 catalogue:['Shop',[
 ['print','Edition label','.au-info .au-label',52],['credit','Author name','.au-info p:first-of-type strong',60],['description','Manga description','.au-info p:nth-of-type(2)',550],['collection','Hoodie collection','.drop-intro .au-label',60],['tagline','Hoodie headline','.drop-intro h2',60],['shipping','Delivery heading','.parcel h2',50],['dropText','Hoodie introduction','.drop-intro>p',230]]],
 characters:['Characters',[['roster','Page heading','h1',65],['compareTitle','Comparison title','#compare h2',50],...['Uno','Aura’s mother','Eira','Aura’s father','Shoho','Aura'].map((name,i)=>['bio'+i,name+' · story','.lore-text',650,i]),['compare','Power comparison','#compare']]],
 community:['Community',[['communityTitle','Page heading','.hub-title',70],['communityText','Introduction','.hub-desc',220],['posts','Announcements','[data-releases]']]],
 explore:['Explore',[['discover','Page heading','h1',55],['quiz','Element quiz','#awakening'],['cards','Character cards','#cards'],['polls','Community polls','#votes'],['path','Side story','#path'],['theories','Fan theories','#theories']]],
 club:['Fan Club',[['clubTitle','Club heading','h1',60],['watch','Release watch title','#updates h2',55],['walls','Wallpaper section','#walls'],['gallery','Fan gallery','#gallery'],['updates','Release watch','#updates']]],
 contact:['Contact',[['contactTitle','Page heading','.page-title',55]]]
}
const key='sb_publishable_8HNB-RMShfh32SQNvTqKGw_sivGNgtx'
const url='https://umchemjalhahrmwvtdob.supabase.co/rest/v1/storefront_layout?id=eq.1&select=settings'
const page=location.pathname.split('/').pop().replace(/\.html$/,'')||'index'
const fields=sections[page]?.[1]||[]
const original=new Map()
function apply(v){
 const top=document.querySelector('.au-bar')
 let bar=document.getElementById('auBroadcast')
 if(top&&typeof v.notice==='string'&&v.notice.trim()){
  if(!bar){bar=document.createElement('div');bar.id='auBroadcast';top.after(bar)}
  bar.style.cssText='padding:10px 18px;text-align:center;font:700 14px/1.45 system-ui;color:#fff;background:#851d28;overflow-wrap:anywhere'
  bar.textContent=v.notice.slice(0,125)
 }else bar?.remove()
 for(const [id,,selector,len,idx] of fields){
  document.querySelectorAll(selector).forEach((node,i)=>{
   if(idx!==undefined&&i!==idx)return
   if(!len){
    if(v[id]===false){if(!node.hasAttribute('data-studio-off'))node.dataset.studioOff=node.style.display;node.style.setProperty('display','none','important')}
    else if(node.hasAttribute('data-studio-off')){node.style.display=node.dataset.studioOff;delete node.dataset.studioOff}
    return
   }
   const target=id==='promo'?node.firstChild:node
   if(!target)return; if(!original.has(target))original.set(target,target.textContent)
   target.textContent=typeof v[id]==='string'&&v[id].trim()?v[id].trim().slice(0,len):original.get(target)
  })
 }
}
if(document.getElementById('layoutTab')){
 window.initLayout=client=>{
  const $=id=>document.getElementById('layout'+id), editor=$('Fields'), chooser=$('Page'), frame=$('Preview')
  const message=t=>$('Status').textContent=t
  const table=()=>client.from('storefront_layout')
  let saved,values={},dirty=false,waiting=false,previous=null
  function notify(focus){frame.contentWindow?.postMessage({studioPreview:values,focus},location.origin)}
  function loadFrame(){frame.src=chooser.value+'.html?studioPreview=1'}
  window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==frame.contentWindow||!e.data?.studioReady)return
   editor.querySelectorAll('[data-key]').forEach(field=>{const hint=e.data.studioReady[field.dataset.key];if(hint)field.placeholder=hint})
   notify()})
  for(const [id,[title]] of Object.entries(sections))chooser.add(new Option(title,id))
  function build(){
   editor.replaceChildren()
   for(const [id,name,,len] of [['notice','Storewide notice · blank to remove','',125],...sections[chooser.value][1]]){
    const label=document.createElement('label'), field=document.createElement(len>100?'textarea':'input')
    if(len){
     field.dataset.key=id;field.className='field-input';field.maxLength=len;field.placeholder='Use original text';field.value=values[id]||''
     if(len>100)field.rows=4
     label.append(name,field)
    }else{
     field.type='checkbox';field.checked=values[id]!==false;label.append(field,' Show '+name)
    }
    field.oninput=()=>{
     if(len&&!field.value.trim())delete values[id];else values[id]=len?field.value:field.checked
     dirty=true;message('Unsaved changes · Preview only');notify(id)
    }
    editor.append(label)
   }
   loadFrame()
  }
  chooser.onchange=build
  function lock(on){waiting=on;$('Group').disabled=on||!saved;$('Reload').disabled=on}
  async function read(){
   if(waiting||dirty&&!confirm('Discard unsaved edits and load the live website settings?'))return
   lock(true);message('Loading website settings…')
   try{
    const {data,error}=await table().select('*').eq('id',1).single()
    if(error)throw error
    saved=data;values={...data.settings};dirty=false;build();message('Editing live settings · Changes stay private until published.')
   }catch{message('Unable to load settings. Check your connection and reload.')}
   finally{lock(false)}
  }
  $('Reload').onclick=read
  $('Reset').onclick=()=>{
   if(!confirm('Reset this page to its original text and visible sections?'))return
   sections[chooser.value][1].forEach(([id])=>delete values[id]);dirty=true;build();message('Page reset in preview. Publish to apply.')
  }
  $('Undo').onclick=()=>{if(previous){values={...previous};dirty=true;build();message('Previous version in preview. Publish to restore.')}}
  $('Save').onclick=async()=>{
   if(!dirty||waiting||!saved||!confirm('Publish all pending page edits to the public website?'))return
   lock(true);message('Publishing…')
   try{
    const {data,error}=await table().update({settings:values,updated_at:new Date().toISOString(),revision:crypto.randomUUID()}).eq('id',1).eq('revision',saved.revision).select().maybeSingle()
    if(error)throw error
    if(!data)return message('Another tab saved changes. Reload before publishing again.')
    previous=saved.settings;saved=data;dirty=false;$('Undo').hidden=false;message('Published · Refresh the storefront to see the changes.')
   }catch{message('Could not confirm publication. Reload to check the live version.')}
   finally{lock(false)}
  }
  window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
  return ()=>{if(!saved)return read()}
 }
}else if(parent!==window&&new URLSearchParams(location.search).has('studioPreview')){
 const hints={}
 for(const [id,,selector,len,idx] of fields){
  if(len)hints[id]=document.querySelectorAll(selector)[idx||0]?.textContent?.trim().slice(0,len)||''
 }
 addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==parent||!e.data?.studioPreview)return
  apply(e.data.studioPreview)
  const field=fields.find(d=>d[0]===e.data.focus)
  const target=field?document.querySelectorAll(field[2])[field[4]||0]:document.getElementById('auBroadcast')
  if(e.data.focus&&target)target.scrollIntoView({block:'center',behavior:'instant'})
 })
 document.addEventListener('click',e=>{if(e.target.closest('a,button')){e.preventDefault();e.stopImmediatePropagation()}},true)
 parent.postMessage({studioReady:hints},location.origin)
}else if(document.querySelector('.au-bar')){
 fetch(url,{headers:{apikey:key},cache:'no-store'}).then(r=>r.ok?r.json():[]).then(rows=>{if(rows[0])apply(rows[0].settings)}).catch(()=>{})
}
})()
