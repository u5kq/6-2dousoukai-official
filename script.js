const toggle=document.querySelector('.menu-toggle');const nav=document.querySelector('.nav');const closeMenu=()=>{nav?.classList.remove('open');document.body.classList.remove('menu-open');toggle?.setAttribute('aria-expanded','false');if(toggle){toggle.textContent='☰';toggle.setAttribute('aria-label','メニューを開く')}};toggle?.setAttribute('aria-controls','site-navigation');nav?.setAttribute('id','site-navigation');toggle?.addEventListener('click',()=>{const open=nav.classList.toggle('open');document.body.classList.toggle('menu-open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'メニューを閉じる':'メニューを開く');toggle.textContent=open?'×':'☰'});nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu()});document.addEventListener('click',event=>{if(nav?.classList.contains('open')&&!nav.contains(event.target)&&!toggle?.contains(event.target))closeMenu()});
const albumGrid=document.querySelector('#album-grid');
const filterButtons=[...document.querySelectorAll('.filter-chip')];
const viewer=document.querySelector('.photo-viewer');
const viewerTitle=document.querySelector('#viewer-title');
const viewerPhoto=viewer?.querySelector('.viewer-photo');
const viewerFallback=viewer?.querySelector('.viewer-fallback');
const viewerCaption=viewer?.querySelector('.viewer-caption');
let albumItems=[];
let currentPhoto=0;
let activeFilter='all';
const visiblePhotos=()=>albumItems.filter(item=>!item.hidden);
function applyAlbumFilter(){albumItems.forEach(item=>{item.hidden=activeFilter!=='all'&&item.dataset.category!==activeFilter});}
function showPhoto(index){
 const items=visiblePhotos();if(!items.length)return;
 currentPhoto=(index+items.length)%items.length;
 const item=items[currentPhoto];
 viewerTitle.textContent=item.dataset.title;
 const source=item.dataset.image;
 if(source){
  viewerPhoto.src=source;viewerPhoto.alt=item.dataset.alt||item.dataset.title;
  viewerPhoto.hidden=false;viewerFallback.hidden=true;
  viewerCaption.replaceChildren();
  if(item.dataset.credit)viewerCaption.append(document.createTextNode(item.dataset.credit+' '));
  if(item.dataset.sourcePage){
   const sourceLink=document.createElement('a');sourceLink.href=item.dataset.sourcePage;sourceLink.target='_blank';sourceLink.rel='noopener noreferrer';sourceLink.textContent='写真の出典';
   viewerCaption.append(sourceLink);
  }
  if(item.dataset.licenseUrl){
   viewerCaption.append(document.createTextNode(' · '));
   const licenseLink=document.createElement('a');licenseLink.href=item.dataset.licenseUrl;licenseLink.target='_blank';licenseLink.rel='noopener noreferrer';licenseLink.textContent='ライセンス';
   viewerCaption.append(licenseLink);
  }
 }else{
  viewerPhoto.removeAttribute('src');viewerPhoto.alt='';
  viewerPhoto.hidden=true;viewerFallback.hidden=false;viewerCaption.textContent='掲載写真を準備中です';
 }
}
function openPhoto(item){showPhoto(visiblePhotos().indexOf(item));viewer.hidden=false;document.body.classList.add('viewer-open');viewer.querySelector('.viewer-close').focus();}
function closeViewer(){viewer.hidden=true;document.body.classList.remove('viewer-open')}
function makePhotoCard(photo,index){
 const button=document.createElement('button');
 button.type='button';button.className='memory-card album-item '+(index===0?'memory-large':'memory-small');
 button.dataset.category=photo.category;button.dataset.title=photo.title;
 button.dataset.image=photo.image||'';button.dataset.alt=photo.alt||photo.title;
 button.dataset.credit=photo.credit||'';button.dataset.sourcePage=photo.sourcePage||'';button.dataset.licenseUrl=photo.licenseUrl||'';
 button.setAttribute('aria-label',photo.title+'を拡大');
 const art=document.createElement('div');art.className='photo-placeholder '+(photo.tone||'photo-group');
 const icon=document.createElement('span');icon.textContent=photo.icon||'📷';
 const label=document.createElement('small');label.textContent=photo.image?'LOCAL PHOTO':'PHOTO TO COME';
 if(photo.image){
  const image=document.createElement('img');image.className='album-photo';image.alt=photo.alt||photo.title;image.loading='lazy';
  image.addEventListener('load',()=>{image.classList.add('is-loaded');art.classList.add('has-photo')});
  image.addEventListener('error',()=>{image.removeAttribute('src');label.textContent='PHOTO UNAVAILABLE'});
  image.src=photo.image;art.append(image);
 }
 art.append(icon,label);
 const caption=document.createElement('span');caption.textContent=photo.title;
 button.append(art,caption);
 if(photo.credit){const credit=document.createElement('small');credit.className='photo-credit';credit.textContent=photo.credit;button.append(credit)}
 button.addEventListener('click',()=>openPhoto(button));
 return button;
}
async function loadAlbum(){
 try{
  const response=await fetch('./photos.json',{cache:'no-cache'});
  if(!response.ok)throw new Error('Photo manifest unavailable');
  const data=await response.json();
  const photos=Array.isArray(data.photos)?data.photos:[];
  albumGrid.replaceChildren();
  albumItems=photos.map(makePhotoCard);
  albumItems.forEach(item=>albumGrid.append(item));
  applyAlbumFilter();
  if(!albumItems.length){const empty=document.createElement('p');empty.className='album-loading';empty.textContent='掲載できる写真を準備中です。';albumGrid.append(empty)}
 }catch(error){
  albumGrid.replaceChildren();
  const message=document.createElement('p');message.className='album-loading';message.textContent='写真アルバムを読み込めませんでした。時間をおいて再読み込みしてください。';albumGrid.append(message);
 }
}
filterButtons.forEach(button=>button.addEventListener('click',()=>{activeFilter=button.dataset.filter;filterButtons.forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active))});applyAlbumFilter()}));
viewer?.querySelector('.viewer-close')?.addEventListener('click',closeViewer);
viewer?.querySelector('.viewer-prev')?.addEventListener('click',()=>showPhoto(currentPhoto-1));
viewer?.querySelector('.viewer-next')?.addEventListener('click',()=>showPhoto(currentPhoto+1));
viewer?.addEventListener('click',event=>{if(event.target===viewer)closeViewer()});
document.addEventListener('keydown',event=>{if(viewer?.hidden)return;if(event.key==='Escape')closeViewer();if(event.key==='ArrowLeft')showPhoto(currentPhoto-1);if(event.key==='ArrowRight')showPhoto(currentPhoto+1)});
(function(){let startX=0,startY=0;const content=viewer?.querySelector('.viewer-content');content?.addEventListener('touchstart',event=>{const touch=event.changedTouches[0];startX=touch.clientX;startY=touch.clientY},{passive:true});content?.addEventListener('touchend',event=>{const touch=event.changedTouches[0],dx=touch.clientX-startX,dy=touch.clientY-startY;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.25)showPhoto(currentPhoto+(dx<0?1:-1))},{passive:true})})();
loadAlbum();
/* First visit welcome message, shown after the opening animation */
(function(){
 const KEY='class62-reunion-welcome-seen-v1';
 let seen=false;try{seen=localStorage.getItem(KEY)==='yes'}catch{}
 if(seen)return;
 const show=()=>{
  if(document.querySelector('.welcome-overlay'))return;
  const overlay=document.createElement('div');
  overlay.className='welcome-overlay';
  overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','welcome-title');
  overlay.innerHTML=`
   <section class="welcome-card">
    <div class="welcome-decoration welcome-flower" aria-hidden="true">✿</div>
    <div class="welcome-decoration welcome-sparkle" aria-hidden="true">✧</div>
    <div class="welcome-mascot-wrap"><img src="./assets/toyo-chan.png" alt="" class="welcome-mascot"></div>
    <span class="welcome-kicker">WELCOME TO OUR MEMORY BOOK</span>
    <h2 id="welcome-title">6年2組同窓会<br><span>特設ページへようこそ！！</span></h2>
    <p class="welcome-lead">このサイトでは、同窓会の運営と個人情報の保護に配慮しながら、6年2組の思い出の写真や記事を掲載していきます。よろしければ、ゆっくりご覧ください！</p>
    <div class="welcome-privacy">
     <h3><span aria-hidden="true">🔒</span> 個人情報保護についてのお願い</h3>
     <ul>
      <li>当サイトは、URLをお知らせしている方を対象とした限定公開を予定しています。</li>
      <li>クラス外の方へのURL共有・転載はお控えください。</li>
      <li>写真やお名前を掲載する場合があります。掲載にあたっては、本人や必要な保護者の確認・許可を大切にし、個人情報の保護に配慮します。</li>
     </ul>
    </div>
    <p class="welcome-note">掲載内容について気になることがあれば、企画者までお知らせください。</p>
    <button type="button" class="welcome-continue">内容を確認してサイトを見る <span aria-hidden="true">→</span></button>
    <small class="welcome-credit">© 6年2組同窓会実行委員</small>
   </section>`;
  document.body.append(overlay);document.body.classList.add('welcome-open');
  const button=overlay.querySelector('.welcome-continue');
  button.addEventListener('click',()=>{try{localStorage.setItem(KEY,'yes')}catch{}overlay.classList.add('is-closing');document.body.classList.remove('welcome-open');window.setTimeout(()=>overlay.remove(),220)});
  button.focus();
 };
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced){window.setTimeout(show,80);return}
 const opening=document.createElement('div');opening.className='opening-screen';opening.setAttribute('aria-hidden','true');
 opening.innerHTML='<div class="opening-inner"><img class="opening-mascot" src="./assets/toyo-chan.png" alt=""><h1 class="opening-title">6年2組<br><span>同窓会</span></h1></div>';
 document.body.appendChild(opening);let dismissed=false;
 const dismiss=()=>{if(dismissed)return;dismissed=true;opening.classList.add('is-leaving');window.setTimeout(()=>{opening.remove();show()},650);['pointerdown','keydown','touchstart'].forEach(type=>window.removeEventListener(type,dismiss))};
 ['pointerdown','keydown','touchstart'].forEach(type=>window.addEventListener(type,dismiss,{once:true,passive:true}));
 window.setTimeout(dismiss,900);
})();
/* Gentle section entrance */
(function(){const sections=[...document.querySelectorAll('main > section')];if(!('IntersectionObserver'in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;sections.forEach(section=>section.classList.add('reveal-on-scroll'));const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}})},{threshold:.12});sections.forEach(section=>observer.observe(section))})();
/* STEP 06: mobile-first navigation and accessibility polish */
(function(){const navLinks=[...document.querySelectorAll('.nav a')];const sections=navLinks.map(link=>{const href=link.getAttribute('href');return href&&href.startsWith('#')?document.getElementById(href.slice(1)):null}).filter(Boolean);if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(!entry.isIntersecting)return;navLinks.forEach(link=>{const active=link.getAttribute('href')==='#'+entry.target.id;if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')})})},{rootMargin:'-22% 0px -65% 0px',threshold:0});sections.forEach(section=>observer.observe(section))}document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav?.classList.contains('open')){nav.classList.remove('open');toggle?.setAttribute('aria-expanded','false');if(toggle){toggle.textContent='☰';toggle.setAttribute('aria-label','メニューを開く');toggle.focus()}}})})();
/* STEP 09: polished anchor transitions and card reveal */
(function(){const links=[...document.querySelectorAll('a[href^="#"]')];links.forEach(link=>link.addEventListener('click',event=>{const target=document.querySelector(link.getAttribute('href'));if(!target)return;event.preventDefault();target.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});history.replaceState(null,'',link.getAttribute('href'))}));const cards=[...document.querySelectorAll('.album-item,.event-ticket,.rsvp-placeholder')];if(!('IntersectionObserver'in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('detail-visible');observer.unobserve(entry.target)}})},{threshold:.12});cards.forEach(card=>{card.classList.add('detail-reveal');observer.observe(card)})})();


/* PayPay checkout remains disabled until an adult organizer configures an approved official checkout URL. */
(function(){
 const link=document.querySelector('#payment-checkout-link');
 const board=document.querySelector('.payment-board');
 if(!link||!board)return;
 const configured=(board.dataset.checkoutUrl||'').trim();
 if(!configured)return;
 let url;
 try{url=new URL(configured)}catch{return}
 if(url.protocol!=='https:'||!/(^|\\.)paypay\\.ne\\.jp$/.test(url.hostname))return;
 link.href=url.href;
 link.target='_blank';
 link.rel='noopener noreferrer';
 link.removeAttribute('aria-disabled');
 link.removeAttribute('tabindex');
 link.textContent='PayPay公式決済ページへ進む';
 const arrow=document.createElement('span');arrow.textContent='↗';link.append(arrow);
})();


/* Payment timing selector: switch between advance and on-the-day instructions. */
(function(){
 const buttons=[...document.querySelectorAll('[data-payment-mode]')];
 const screens=[...document.querySelectorAll('[data-payment-screen]')];
 if(!buttons.length||!screens.length)return;
 buttons.forEach(button=>button.addEventListener('click',()=>{
  const mode=button.dataset.paymentMode;
  buttons.forEach(item=>{
   const active=item===button;
   item.classList.toggle('is-active',active);
   item.setAttribute('aria-pressed',String(active));
  });
  screens.forEach(screen=>{
   const active=screen.dataset.paymentScreen===mode;
   screen.hidden=!active;
   screen.classList.toggle('is-selected',active);
  });
 }));
})();


/* Live countdown to the planned reunion meeting time (Japan time). */
(function(){
 const output=document.querySelector('#event-countdown-value');
 if(!output)return;
 const target=new Date('2027-03-31T18:30:00+09:00').getTime();
 const note=document.querySelector('#event-countdown-note');
 const fields={days:document.querySelector('#countdown-days'),hours:document.querySelector('#countdown-hours'),minutes:document.querySelector('#countdown-minutes'),seconds:document.querySelector('#countdown-seconds')};
 const pad=value=>String(value).padStart(2,'0');
 const update=()=>{
  const diff=target-Date.now();
  if(diff<=0){
   Object.values(fields).forEach(field=>{if(field)field.textContent='00'});
   output.textContent=diff>-86400000?'開催日になりました':'開催日時を過ぎました';
   if(note)note.textContent='当日の案内・最新のお知らせをご確認ください';
   window.clearInterval(timer);
   return;
  }
  const days=Math.floor(diff/86400000),hours=Math.floor(diff%86400000/3600000),minutes=Math.floor(diff%3600000/60000),seconds=Math.floor(diff%60000/1000);
  if(fields.days)fields.days.textContent=String(days);
  if(fields.hours)fields.hours.textContent=pad(hours);
  if(fields.minutes)fields.minutes.textContent=pad(minutes);
  if(fields.seconds)fields.seconds.textContent=pad(seconds);
  output.textContent='開催日まで あと'+days+'日';
  if(note)note.textContent='2027年3月31日（水）18:30集合予定';
 };
 update();
 const timer=window.setInterval(update,1000);
})();

/* Share tools and quick navigation */
(function(){
 const shareButton=document.querySelector('[data-share-site]');
 const eventButton=document.querySelector('[data-copy-event]');
 const calendarButton=document.querySelector('[data-download-calendar]');
 const feedback=document.querySelector('[data-copy-feedback]');
 const pageUrl=window.location.href.split('#')[0];
 const eventText='6年2組 同窓会\n開催日：2027年3月31日（水）\n集合時間：18:30予定\n会場：未定（決まり次第お知らせ）\n当日の流れ：集合・受付／食事会／解散（時刻未定）\n'+pageUrl;
 async function copyText(value){
  if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(value);return true}
  const field=document.createElement('textarea');field.value=value;field.setAttribute('readonly','');field.style.position='fixed';field.style.opacity='0';document.body.append(field);field.select();const ok=document.execCommand('copy');field.remove();return ok;
 }
 shareButton?.addEventListener('click',async()=>{
  const payload={title:'6年2組 同窓会',text:'同窓会の案内はこちら',url:pageUrl};
  try{
   if(navigator.share)await navigator.share(payload);
   else{await copyText(pageUrl);shareButton.dataset.done='true';shareButton.lastChild.textContent=' URLをコピーしました';}
  }catch(error){if(error.name!=='AbortError'){try{await copyText(pageUrl);shareButton.lastChild.textContent=' URLをコピーしました'}catch{shareButton.lastChild.textContent=' コピーできませんでした'}}}
 });
 eventButton?.addEventListener('click',async()=>{
  try{const ok=await copyText(eventText);if(feedback)feedback.textContent=ok?'開催情報と案内URLをコピーしました':'コピーできませんでした';}
  catch{if(feedback)feedback.textContent='コピーできませんでした';}
 });
 calendarButton?.addEventListener('click',()=>{
  const stamp=new Date().toISOString().slice(0,19).replace(/[-:]/g,'')+'Z';
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Class 6-2 Reunion//JP','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:class6-2-reunion-20270331@reunion.local','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:20270331','DTEND;VALUE=DATE:20270401','SUMMARY:6年2組 同窓会','DESCRIPTION:集合時間：18:30予定\\n会場：未定（決まり次第お知らせ）\\n詳細は公式案内ページをご確認ください。','URL:'+pageUrl,'END:VEVENT','END:VCALENDAR'].join('\r\n');
  const blob=new Blob([ics],{type:'text/calendar;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const download=document.createElement('a');download.href=url;download.download='class-6-2-reunion-20270331.ics';document.body.append(download);download.click();download.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),1500);
  if(feedback)feedback.textContent='カレンダーファイルを作成しました。開いて登録してください。';
 });
 const topButton=document.createElement('button');
 topButton.type='button';topButton.className='back-to-top';topButton.setAttribute('aria-label','ページ上部へ戻る');topButton.innerHTML='<span aria-hidden="true">↑</span><small>TOP</small>';
 topButton.addEventListener('click',()=>window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
 document.body.append(topButton);
 const updateTop=()=>topButton.classList.toggle('is-visible',window.scrollY>420);
 window.addEventListener('scroll',updateTop,{passive:true});updateTop();
})();
