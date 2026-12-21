(()=>{
 const base='https://umchemjalhahrmwvtdob.supabase.co'
 const add=(p,t,s)=>{const n=document.createElement(t);if(s)n.textContent=s;p.append(n);return n}
 function card(p,r,files){
  const a=add(p,'article');a.className='au-release'
  if(files.cover){
   const img=add(a,'img');img.alt='';img.loading='lazy';img.decoding='async';img.src=files.cover
   img.onerror=()=>img.remove()
  }
  const d=add(a,'div')
  add(d,'small',(r.featured?'Featured   /   ':'')+(r.kind==='chapter'?'Chapter '+r.chapter:r.kind))
  add(d,'h3',r.title)
  if(r.body)add(d,'p',r.body)
  if(files.document){const link=add(d,'a',r.kind==='chapter'?'Read chapter ↗':'Open PDF ↗');link.href=files.document;link.target='_blank';link.rel='noopener noreferrer'}
  if(r.link&&/^https:\/\//i.test(r.link)){const l=add(d,'a','Learn more ↗');l.href=r.link;l.target='_blank';l.rel='noopener noreferrer'}
 }
 window.auraReleaseCard=card
 const slots=[...document.querySelectorAll('[data-releases]')]
 if(!slots.length)return
 const asset=(r,k)=>r[k]?base+'/functions/v1/aura-publication?id='+r.id+'&asset='+k:null
 async function load(){
  const res=await fetch(base+'/rest/v1/studio_posts?select=id,title,body,chapter,kind,featured,link,cover,document,publish_at&order=featured.desc,publish_at.desc&limit=100',{headers:{apikey:'sb_publishable_8HNB-RMShfh32SQNvTqKGw_sivGNgtx'},cache:'no-store'})
  if(!res.ok)return
  const rows=await res.json()
  for(const slot of slots){
   const type=slot.dataset.releases
   const list=rows.filter(x=>type==='all'||x.kind===type)
   if(!list.length)continue
   if(type==='chapter'){
    list.sort((a,b)=>b.chapter-a.chapter)
    const next=document.querySelector('.au-next')
    if(next&&list.some(r=>r.chapter===2)){if(next.previousElementSibling?.textContent==='Coming soon')next.previousElementSibling.hidden=true;next.hidden=true;next.style.display='none'}
   }
   const root=document.createElement('div');root.className='au-news'
   add(root,'h2',slot.dataset.heading)
   const grid=add(root,'div');let count=0
   function more(){
    for(const r of list.slice(count,count+3))card(grid,r,{cover:asset(r,'cover'),document:asset(r,'document')})
    count+=3
    if(count<list.length){const b=add(root,'button','Show more ↓');b.type='button';b.onclick=()=>{b.remove();more()}}
   }
   more();slot.replaceChildren(root)
  }
 }
 load().catch(()=>{})
})()
