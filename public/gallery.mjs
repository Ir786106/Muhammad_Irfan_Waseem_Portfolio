for (const gallery of document.querySelectorAll('[data-captures]')) {
  const dialog = gallery.querySelector('dialog');
  if (!dialog?.showModal) continue;
  const links = [...gallery.querySelectorAll('figure a')];
  const image = dialog.querySelector('img');
  const title = dialog.querySelector('[data-capture-title]');
  let current = 0;
  let opener;
  let touchStart;
  let opened = false;

  function show(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    title.textContent = link.closest('figure').querySelector('figcaption').textContent + ' · ' + (current + 1) + ' / ' + links.length;
    image.alt = link.querySelector('img').alt;
    image.src = link.href;
  }

  links.forEach((link, index) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    show(index);
    dialog.showModal();
    opened = true;
    document.documentElement.classList.add('capture-open');
  }));

  dialog.querySelector('[data-capture-close]').addEventListener('click', () => dialog.close());
  dialog.querySelectorAll('[data-capture-step]').forEach(button => {
    button.addEventListener('click', () => show(current + Number(button.dataset.captureStep)));
  });
  dialog.addEventListener('keydown', event => {
    if (links.length < 2 || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    show(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  dialog.addEventListener('close', () => {
    touchStart = undefined;
    if (opened) document.documentElement.classList.remove('capture-open');
    opened = false;
    opener?.focus();
  });
  image.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : undefined;
  }, { passive: true });
  image.addEventListener('touchend', event => {
    if (!touchStart) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touchStart.clientX;
    const dy = end.clientY - touchStart.clientY;
    touchStart = undefined;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
}
