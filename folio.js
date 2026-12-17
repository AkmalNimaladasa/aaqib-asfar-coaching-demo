(() => {
  const controls = document.querySelector('#case-filter');
  const grid = document.querySelector('#case-index');
  if (!controls || !grid) return;
  const buttons = [...controls.querySelectorAll('button[data-filter]')];
  const cards = [...grid.querySelectorAll('[data-weeks]')];
  const status = controls.querySelector('#case-count');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      let count = 0;
      for (const card of cards) {
        const match = filter === 'all' || card.dataset.weeks === filter;
        card.hidden = !match;
        if (match) count++;
      }
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      status.textContent = count === 1 ? '1 case shown' : count + ' cases shown';
    });
  }
  controls.hidden = false;
})();
