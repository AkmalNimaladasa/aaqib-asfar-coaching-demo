(() => {
 const screens=[...document.querySelectorAll('[data-film-toggle]')];
 if (!screens.length) return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const states=new Map(screens.map(screen=>[screen,{video:screen.querySelector('video'),visible:false,userPaused:false,requested:false}]));
 function play(state) {
  const video=state.video;
  if (!video.getAttribute('src')) video.src=video.dataset.filmSrc;
  video.muted=true;
  video.play().catch(()=>{});
 }
 function refresh(state) {
  if (!document.hidden && state.visible && !state.userPaused && (!reduced.matches || state.requested)) play(state);
  else state.video.pause();
 }
 const observer=('IntersectionObserver' in window)?new IntersectionObserver(entries=>{
  for (const entry of entries) {
   const state=states.get(entry.target);
   state.visible=entry.isIntersecting && entry.intersectionRatio>=.24;
   refresh(state);
  }
 },{threshold:[0,.24,.45]}):null;
 for (const [screen,state] of states) {
  screen.addEventListener('click',()=>{
   state.visible=true;
   if (!state.video.paused) {state.userPaused=true;state.video.pause();}
   else {state.userPaused=false;state.requested=true;play(state);}
  });
  if(observer) observer.observe(screen);
 }
 document.addEventListener('visibilitychange',()=>states.forEach(refresh));
 const resetMotion=()=>states.forEach(state=>{state.requested=false;if(reduced.matches){state.video.pause();state.video.removeAttribute('src');state.video.load();}else refresh(state);});
 if(reduced.addEventListener)reduced.addEventListener('change',resetMotion);else reduced.addListener?.(resetMotion);
})();
