const toggle=document.querySelector('.menu-toggle');const nav=document.querySelector('.nav');toggle?.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'メニューを閉じる':'メニューを開く');toggle.textContent=open?'×':'☰'});nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle?.setAttribute('aria-expanded','false');if(toggle){toggle.textContent='☰';toggle.setAttribute('aria-label','メニューを開く')}}));
const albumItems=[...document.querySelectorAll('.album-item')];
const filterButtons=[...document.querySelectorAll('.filter-chip')];
filterButtons.forEach(button=>button.addEventListener('click',()=>{
 const filter=button.dataset.filter;
 filterButtons.forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active))});
 albumItems.forEach(item=>{item.hidden=filter!=='all'&&item.dataset.category!==filter});
}));
const viewer=document.querySelector('.photo-viewer');
const viewerTitle=document.querySelector('#viewer-title');
let currentPhoto=0;
const visiblePhotos=()=>albumItems.filter(item=>!item.hidden);
function showPhoto(index){const items=visiblePhotos();if(!items.length)return;currentPhoto=(index+items.length)%items.length;viewerTitle.textContent=items[currentPhoto].dataset.title;}
albumItems.forEach(item=>item.addEventListener('click',()=>{const items=visiblePhotos();showPhoto(items.indexOf(item));viewer.hidden=false;document.body.classList.add('viewer-open');viewer.querySelector('.viewer-close').focus()}));
function closeViewer(){viewer.hidden=true;document.body.classList.remove('viewer-open')}
viewer?.querySelector('.viewer-close')?.addEventListener('click',closeViewer);
viewer?.querySelector('.viewer-prev')?.addEventListener('click',()=>showPhoto(currentPhoto-1));
viewer?.querySelector('.viewer-next')?.addEventListener('click',()=>showPhoto(currentPhoto+1));
viewer?.addEventListener('click',event=>{if(event.target===viewer)closeViewer()});
document.addEventListener('keydown',event=>{if(viewer?.hidden)return;if(event.key==='Escape')closeViewer();if(event.key==='ArrowLeft')showPhoto(currentPhoto-1);if(event.key==='ArrowRight')showPhoto(currentPhoto+1)});

/* STEP 05: short, skippable opening screen */
(function(){
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced)return;
 const opening=document.createElement('div');
 opening.className='opening-screen';
 opening.setAttribute('aria-hidden','true');
 opening.innerHTML='<div class="opening-inner"><div class="opening-mark">6-2</div><h1 class="opening-title">6年2組<br><span>同窓会</span></h1></div>';
 document.body.appendChild(opening);
 let dismissed=false;
 const dismiss=()=>{
  if(dismissed)return;
  dismissed=true;
  opening.classList.add('is-leaving');
  window.setTimeout(()=>opening.remove(),650);
  ['pointerdown','keydown','touchstart'].forEach(type=>window.removeEventListener(type,dismiss));
 };
 ['pointerdown','keydown','touchstart'].forEach(type=>window.addEventListener(type,dismiss,{once:true,passive:true}));
 window.setTimeout(dismiss,900);
})();
/* Gentle section entrance */
(function(){
 const sections=[...document.querySelectorAll('main > section')];
 if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 sections.forEach(section=>section.classList.add('reveal-on-scroll'));
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}
  });
 },{threshold:.12});
 sections.forEach(section=>observer.observe(section));
})();


/* STEP 06: mobile-first navigation and accessibility polish */
(function(){
 const navLinks=[...document.querySelectorAll('.nav a')];
 const sections=navLinks.map(link=>document.querySelector(link.getAttribute('href'))).filter(Boolean);
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    navLinks.forEach(link=>{
     const active=link.getAttribute('href')==='#'+entry.target.id;
     if(active)link.setAttribute('aria-current','location');
     else link.removeAttribute('aria-current');
    });
   });
  },{rootMargin:'-22% 0px -65% 0px',threshold:0});
  sections.forEach(section=>observer.observe(section));
 }
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&nav?.classList.contains('open')){
   nav.classList.remove('open');
   toggle?.setAttribute('aria-expanded','false');
   if(toggle){toggle.textContent='☰';toggle.setAttribute('aria-label','メニューを開く');toggle.focus()}
  }
 });
})();
