(() => {
  const tiles = [...document.querySelectorAll('[data-photo-depth]')];
  if (!tiles.length || !window.matchMedia || !('IntersectionObserver' in window)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer:fine)');
  const inView = new Set();
  let pointerTile = null, raf = 0;
  const limit = (n) => Math.max(-1, Math.min(1, n));
  function pose(tile,x,y,lift,glint) {
    tile.style.setProperty('--photo-rx',(-y*5.8).toFixed(2)+'deg');
    tile.style.setProperty('--photo-ry',(x*7.5).toFixed(2)+'deg');
    tile.style.setProperty('--photo-rise',(-lift).toFixed(2)+'px');
    tile.style.setProperty('--photo-light-x',((x+1)*50).toFixed(1)+'%');
    tile.style.setProperty('--photo-light-y',((y+1)*50).toFixed(1)+'%');
    tile.style.setProperty('--photo-glint',glint.toFixed(2));
  }
  function render() {
    raf = 0;
    if (reduced.matches) return;
    const height = window.innerHeight;
    const readableTop = document.querySelector('.mast')?.offsetHeight || 0;
    const lead = readableTop + (height-readableTop)*.52;
    const span = Math.max(1,(height-readableTop)*.54);
    for (const tile of inView) {
      if (tile===pointerTile) continue;
      const r = tile.getBoundingClientRect();
      if (r.bottom <= readableTop || r.top >= height || !r.height) {
        tile.classList.remove('depth-active'); continue;
      }
      const drift = limit((lead-(r.top+r.height*.5))/span);
      const side = r.left+r.width*.5 < innerWidth*.5 ? -1 : 1;
      pose(tile,drift*.31*side,drift*.59,1.8,.30);
      tile.classList.add('depth-active');
    }
  }
  function queue() {if(!raf && inView.size && !reduced.matches) raf=requestAnimationFrame(render);}
  const observe = new IntersectionObserver((entries) => {
    for (const {target,isIntersecting} of entries) {
      if (isIntersecting) inView.add(target);
      else {inView.delete(target);target.classList.remove('depth-active');if(pointerTile===target)pointerTile=null;}
    }
    queue();
  });
  for(const tile of tiles) {
    tile.addEventListener('pointermove', (e) => {
      if (!fine.matches || reduced.matches || e.pointerType==='touch') return;
      if(pointerTile && pointerTile!==tile) pointerTile.classList.remove('depth-active');
      pointerTile=tile;
      const r=tile.getBoundingClientRect();
      pose(tile,limit((e.clientX-r.left)/r.width*2-1),limit((e.clientY-r.top)/r.height*2-1),4,.60);
      tile.classList.add('depth-active');
    }, {passive:true});
    tile.addEventListener('pointerleave', () => { if(pointerTile===tile) pointerTile=null;queue(); });
  }
  function sync() {
    pointerTile=null;
    observe.disconnect();
    inView.clear();
    for (const tile of tiles) {
      tile.classList.remove('depth-active');
      tile.classList.toggle('depth-ready',!reduced.matches);
      if(!reduced.matches) observe.observe(tile);
    }
    queue();
  }
  if(reduced.addEventListener) reduced.addEventListener('change',sync);
  else reduced.addListener?.(sync);
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',queue,{passive:true});
  sync();
})();
