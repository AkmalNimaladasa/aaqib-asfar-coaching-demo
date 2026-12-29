const menu = document.querySelector('.menu');
const nav = document.querySelector('#site-nav');
if (menu && nav) {
  const setMenu = open => {
    menu.setAttribute('aria-expanded',String(open));
    nav.classList.toggle('is-open', open);
    menu.textContent=open?'Close':'Menu';
  };
  const isMenuOpen=()=>menu.getAttribute('aria-expanded')==='true';
  menu.addEventListener('click',()=>setMenu(!isMenuOpen()));
  const mobile=window.matchMedia('(max-width:730px)');
  mobile.addEventListener('change',()=>{if(!mobile.matches)setMenu(false);});
  document.addEventListener('click',e=>{if(isMenuOpen()&&!e.target.closest('.mast'))setMenu(false);});
  nav.addEventListener('click',e=>{if(e.target.closest('a')&&isMenuOpen())setMenu(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus();}});
}
document.querySelectorAll('[data-edition]').forEach(edition=>{
  const key=edition.dataset.edition;
  const total=Number(edition.dataset.count);
  const image=edition.querySelector('img');
  const prev=edition.querySelector('[data-prev]');
  const next=edition.querySelector('[data-next]');
  const page=edition.querySelector('output');
  const fig=edition.querySelector('figure');
  const imgSrc=n=>'./edition-'+key+'-'+n+'.webp';
  let index=1,start=0;
  const jump=n=>{
    if(n<1||n>total||n===index)return;
    index=n; image.src=imgSrc(n); image.alt=edition.getAttribute('aria-label')+', image '+n+' of '+total;
    page.value=String(n).padStart(2,'0')+' / '+String(total).padStart(2,'0');
    prev.disabled=n===1;next.disabled=n===total;
    if(n<total){const preload=new Image();preload.src=imgSrc(n+1);}
  };
  prev.addEventListener('click',()=>jump(index-1)); next.addEventListener('click',()=>jump(index+1));
  fig.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();jump(index+(e.key==='ArrowLeft'?-1:1));}});
  image.addEventListener('touchstart',e=>{start=e.changedTouches[0].clientX;},{passive:true});
  image.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>52){e.preventDefault();jump(index+(dx<0?1:-1));}},{passive:false});
});
const form=document.getElementById('coaching-form');
if(form){
  const name=document.getElementById('name'), goal=document.getElementById('goal'), start=document.getElementById('start'), notes=document.getElementById('notes'), draft=document.getElementById('draft'), target=document.getElementById('send-link'), prepare=document.getElementById('prepare-enquiry'), fallback=document.getElementById('enquiry-fallback');
  if(name && goal && start && notes && draft && target){
    name.addEventListener('input',()=>name.setCustomValidity(''));
    form.addEventListener('submit',e=>{
      e.preventDefault();
      if(!name.value.trim()){name.setCustomValidity('Enter your first name.');name.reportValidity();return;}
      if(!form.reportValidity())return;
      const msg=['Hi Aaqib, I’m '+name.value.trim()+'. I’m interested in your 1:1 online coaching.','Main goal: '+goal.value,'When I’d like to start: '+start.value,notes.value.trim()?'A bit about me: '+notes.value.trim():'','Could you tell me how your coaching works and what the next step is?'].filter(Boolean).join('\n');
      draft.value=msg;
      target.href='https://wa.me/94725901170?text='+encodeURIComponent(msg);
      document.getElementById('draft-box').hidden=false;draft.focus();
    });
    if(prepare)prepare.disabled=false;
    if(fallback)fallback.hidden=true;
  }
}
// Native clips play only while visible; reduced-motion visitors can start them themselves.
const clips=[...document.querySelectorAll('video[data-motion]')];
if(clips.length){
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const watcher=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
    if(isIntersecting&&!reduced.matches&&!target.dataset.paused)target.play().catch(()=>{});
    else target.pause();
  }),{threshold:0.55});
  clips.forEach(v=>{v.muted=true;watcher.observe(v);});
}
document.querySelectorAll('[data-chapter]').forEach(section=>{
 const frames=[...section.querySelectorAll('[data-frame]')], jumps=[...section.querySelectorAll('[data-jump]')];
 const prev=section.querySelector('[data-prev]'),next=section.querySelector('[data-next]'),output=section.querySelector('output'),rail=section.querySelector('.chapter-view');
 let at=0,start=0;
 function select(i){
   if(!Number.isInteger(i)||i<0||i>=frames.length)return;
   frames.forEach((f,n)=>{f.hidden=n!==i;f.classList.toggle('shown',n===i);});
   jumps.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
   at=i;prev.disabled=!i;next.disabled=i===frames.length-1;
   output.value= String(i+1).padStart(2,'0')+' / '+String(frames.length).padStart(2,'0');
 }
 jumps.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
 prev.addEventListener('click',()=>select(at-1));next.addEventListener('click',()=>select(at+1));
 rail.addEventListener('keydown',e=>{if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&e.target.closest('.chapter-controls,.chapter-index')){e.preventDefault();select(at+(e.key==='ArrowLeft'?-1:1));jumps[at].focus();}});
 const strip=section.querySelector('.chapter-frames');
 strip.addEventListener('touchstart',e=>{start=e.changedTouches[0].clientX;},{passive:true});
 strip.addEventListener('touchend',e=>{const distance=e.changedTouches[0].clientX-start;if(Math.abs(distance)>55)select(at+(distance<0?1:-1));},{passive:true});
});

const photoViewer=document.querySelector('.image-viewer');
if(photoViewer?.showModal){
  const big=photoViewer.querySelector('img');
  const caption=photoViewer.querySelector('figcaption span');
  const source=photoViewer.querySelector('figcaption a');
  let origin;
  document.addEventListener('click',e=>{
    const card=e.target.closest('a.story-photo');
    if(!card||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const picture=card.querySelector('img');
    if(!picture)return;
    e.preventDefault();
    origin=card;
    big.src=picture.currentSrc||picture.src;
    big.alt=picture.alt;
    caption.textContent=card.querySelector('figcaption strong')?.textContent||picture.alt;
    source.href=card.href;
    photoViewer.showModal();
  });
  photoViewer.addEventListener('click',e=>{if(e.target===photoViewer)photoViewer.close();});
  photoViewer.addEventListener('close',()=>{big.removeAttribute('src');origin?.focus({preventScroll:true});});
}
