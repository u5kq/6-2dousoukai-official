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
