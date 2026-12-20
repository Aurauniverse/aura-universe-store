// Artwork stays visible until an external thumbnail actually decodes.
(()=>{
 function sources(raw){
  let u
  try {u=new URL(raw)} catch {return []}
  if(u.protocol!=='https:')return []
  const host=u.hostname.replace(/^(www|m|music|studio)\./,'')
  const parts=u.pathname.split('/').filter(Boolean)
  if(['youtube.com','youtube-nocookie.com','youtu.be','i.ytimg.com'].includes(host)){
   const id=host==='youtu.be'?parts[0]:u.searchParams.get('v')||parts[1]
   if(/^[\w-]{11}$/.test(id||''))return ['https://i.ytimg.com/vi/'+id+'/hqdefault.jpg','https://img.youtube.com/vi/'+id+'/mqdefault.jpg']
  }
  if(host==='instagram.com'){
   const id=u.pathname.match(/\/(?:reel|reels|p|tv)\/([\w-]+)(?:\/|$)/)?.[1]
   if(id)return ['https://www.instagram.com/p/'+id+'/media/?size=l']
  }
  if(host==='res.cloudinary.com'&&/^\/[\w-]+\/video\/upload\/[\w./-]+\.(mp4|webm|mov)$/i.test(u.pathname)){
   const jpg=u.origin+u.pathname.replace(/\.\w+$/,'.jpg')
   return [jpg.replace('/video/upload/','/video/upload/so_1,w_640,q_auto/'),jpg]
  }
  return []
 }
 function setup(el){
  if(el.dataset.previewReady)return
  el.dataset.previewReady='1'
  const raw=el.dataset.source||el.dataset.player||el.currentSrc||el.src
  const choices=sources(raw)
  const card=el.closest('.creator-video-card,.video-card')
  const author=card?.dataset.author||card?.querySelector('.meta-author')?.textContent||'Aura Universe'
  const art=['thumb1','thumb2','thumb3','thumb4','jacket-s'][Array.from(raw||'').reduce((n,c)=>n+c.charCodeAt(0),0)%5]+'.webp'
  const native=el.tagName==='VIDEO'
  if(native)el.poster=art
  else{
   el.style.backgroundImage='url("'+art+'")'
   const label=document.createElement('strong')
   label.textContent=author
   label.className='creator-cover'
   el.prepend(label)
  }
  const img=new Image()
  img.alt='';img.decoding='async';img.referrerPolicy='no-referrer'
  function next(){
   if(!choices.length)return
   img.src=choices.shift()
  }
  img.onerror=next
  img.onload=()=>{
   if(img.naturalWidth<160)return next()
   if(native){el.poster=img.src;return}
   el.prepend(img)
   el.classList.add('has-cover')
  }
  next()
 }
 const io='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){io.unobserve(e.target);setup(e.target)}
 },{rootMargin:'500px'}):null
 const scan=root=>{
  for(const el of root.querySelectorAll('.au-watch,.player-wrapper video')){
   if(io)io.observe(el);else setup(el)
  }
 }
 const observer=new MutationObserver(records=>{
  for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1&&n.children.length)scan(n)
 })
 for(const grid of document.querySelectorAll('#verifiedVideosContainer,#reelsContainer,#shortsContainer,#fullVideosContainer,.videos-grid,.video-grid')){
  scan(grid);observer.observe(grid,{childList:true})
 }
})()
