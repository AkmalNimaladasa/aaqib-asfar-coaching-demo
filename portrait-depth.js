(() => {
  const figure = document.querySelector('[data-depth]');
  if (!figure || !window.matchMedia) return;
  const button = figure.querySelector('button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let paused = false, frame = 0, hovering = false;
  const clamp = (n) => Math.max(-1, Math.min(1, n));
  function place(x, y) {
    const values = {rx: -y*6, ry: x*8, x:x*16, y:y*20, fx:x*5, fy:y*7};
    for (const [key,value] of Object.entries(values)) {
      figure.style.setProperty('--depth-'+key,value.toFixed(2)+(key.startsWith('r')?'deg':'px'));
    }
  }
  function scrollTilt() {
    if (hovering || paused || reduced.matches || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const r = figure.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const drift = clamp((innerHeight*.54-r.top-r.height/2)/(innerHeight*.55));
      place(drift*.16, drift*.68);
    });
  }
  function sync() {
    button.hidden = reduced.matches;
    button.textContent = paused ? 'Play motion' : 'Pause motion';
    figure.classList.toggle('is-depth', !paused && !reduced.matches);
    if (paused || reduced.matches) place(0,0);
    else scrollTilt();
  }
  figure.addEventListener('pointermove', (event) => {
    if (!fine.matches || event.pointerType === 'touch' || paused || reduced.matches) return;
    hovering = true;
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    const r = figure.getBoundingClientRect();
    place(clamp((event.clientX-r.left)/r.width*2-1),clamp((event.clientY-r.top)/r.height*2-1));
  }, {passive:true});
  figure.addEventListener('pointerleave', () => { hovering = false; scrollTilt(); });
  addEventListener('scroll', scrollTilt, {passive:true});
  addEventListener('resize', scrollTilt, {passive:true});
  button.addEventListener('click', () => { paused = !paused; sync(); });
  if (reduced.addEventListener) reduced.addEventListener('change',sync);
  else if (reduced.addListener) reduced.addListener(sync);
  sync();
})();