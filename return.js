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
