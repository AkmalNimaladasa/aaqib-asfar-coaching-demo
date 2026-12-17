const config = { whatsappNumber: "94725901170" }; // Verified business WhatsApp only; digits including country code.
const posts = [
  {kind:'reel',id:'DgxPxZOyWF6',img:'choices',title:'Easy choices vs. hard choices'},
  {kind:'carousel',id:'DgfH8E_iEmk',img:'notes',title:'Why start before January?',slides:4},
  {kind:'reel',id:'Dgr8Y7_sE5E',img:'press',title:'Incline press'},
  {kind:'carousel',id:'DfzZ9URiA3-',img:'mindset',title:'Five habits for gut health'},
  {kind:'photo',id:'CkgAJTBIVD2',img:'hero',title:'Aaqib’s pinned photo'},
  {kind:'reel',id:'Dgofx6mPRER',img:'titan-4',title:'Four training mistakes · Team Titan'}
];
const label = {reel:'Reel',carousel:'Carousel',photo:'Photo'};
const $ = id => document.getElementById(id);
const dialog=$('post-dialog');
const linkFor = p => 'https://www.instagram.com/'+(p.kind==='reel'?'reel':'p')+'/'+p.id+'/';
function showPost(p) {
  $('post-title').textContent=p.title;
  $('original').href=linkFor(p);
  if(p.slides){
    const stage=document.createElement('div'); stage.className='slide-stage';
    const image=new Image(); const nav=document.createElement('div'); nav.className='slide-nav';
    const prev=document.createElement('button'), next=document.createElement('button'), pager=document.createElement('span');
    prev.type=next.type='button'; prev.textContent='Previous'; next.textContent='Next'; pager.setAttribute('aria-live','polite');
    let index=1;
    const draw=()=>{
      image.alt=p.title+' Instagram slide '+index;
      image.src='./slide-'+index+'.webp';
      pager.textContent=index+' / '+p.slides;
      prev.disabled=index===1; next.disabled=index===p.slides;
    };
    prev.addEventListener('click',()=>{if(index>1){index--;draw();}});
    next.addEventListener('click',()=>{if(index<p.slides){index++;draw();}});
    image.addEventListener('touchstart',e=>{stage.dataset.touch=e.changedTouches[0].screenX;},{passive:true});
    image.addEventListener('touchend',e=>{const offset=e.changedTouches[0].screenX-Number(stage.dataset.touch);if(offset>45)prev.click();if(offset<-45)next.click();},{passive:true});
    nav.append(prev,pager,next); stage.append(image,nav); $('embed').replaceChildren(stage); draw(); dialog.showModal(); return;
  }
  const frame=document.createElement('iframe');
  frame.src=linkFor(p)+'embed/';
  frame.title=p.title+' on Instagram'; frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture'; frame.allowFullscreen=true;
  $('embed').replaceChildren(frame);
  dialog.showModal();
}
dialog.addEventListener('close',()=> $('embed').replaceChildren());
for(const p of posts) {
  const card=document.createElement('article'); card.className='media-card'; card.dataset.kind=p.kind;
  const btn=document.createElement('button'); btn.type='button'; btn.className='media-trigger';
  const img=document.createElement('img'); img.src='./'+p.img+'.webp'; img.alt=''; img.loading='lazy';
  const badge=document.createElement('span'); badge.className='badge'; badge.textContent=label[p.kind];
  const title=document.createElement('strong'); title.textContent=p.title;
  btn.append(img,badge,title); btn.addEventListener('click',()=>showPost(p)); card.append(btn); $('media').append(card);
}
document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  document.querySelectorAll('.media-card').forEach(card=>card.hidden=btn.dataset.filter!=='all'&&card.dataset.kind!==btn.dataset.filter);
}));
const wa = /^[1-9]\d{7,14}$/.test(config.whatsappNumber) ? config.whatsappNumber : '';
if(wa){
  $('channel-note').textContent='Review your message before opening WhatsApp. The site doesn’t store your answers.';
  $('send-link').textContent='Continue to WhatsApp';
}
$('coaching-form').addEventListener('submit', e=>{
  e.preventDefault();
  const data=new FormData(e.currentTarget);
  if(!data.get('name').trim()){ $('name').setCustomValidity('Enter your first name.'); $('name').reportValidity(); return; }
  const msg=['Hi Aaqib, I’m '+data.get('name').trim()+'. I’m interested in 1:1 online coaching.','My goal: '+data.get('goal'),'When I’d like to start: '+data.get('start'),data.get('notes').trim()?'A bit about me: '+data.get('notes').trim():'','Could you share how your coaching works and what the next step is?'].filter(Boolean).join('\n');
  $('draft').value=msg;
  if(wa) $('send-link').href='https://wa.me/'+wa+'?text='+encodeURIComponent(msg);
  $('draft-box').hidden=false; $('status').textContent=''; $('draft').focus();
});
$('name').addEventListener('input',e=>e.target.setCustomValidity(''));
$('copy').addEventListener('click',async()=>{
  try { await navigator.clipboard.writeText($('draft').value); $('status').textContent='Message copied.'; }
  catch { $('draft').focus(); $('draft').select(); $('status').textContent='Select and copy the highlighted message.'; }
});
