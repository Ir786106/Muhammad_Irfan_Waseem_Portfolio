const hero = document.querySelector('[data-scene]');
const character = hero.querySelector('[data-character]');
const closeButton = hero.querySelector('[data-skip-intro]');
const contact = document.querySelector('[data-contact-scene]');
const craft = document.querySelector('[data-chapter]');
const pause = hero.querySelector('[data-pause-motion]');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

let heroVisible = false;
let contactVisible = false;
let craftVisible = false;
let paused = false;
try { paused = sessionStorage.getItem('cinema-paused') === 'true'; } catch {}
let frame = 0;
let blinkTimer = 0;
let openingTimer = 0;
const reveals = new Set();
let nextX = 0;
let nextY = 0;
let x = 0;
let y = 0;
let bounds;
let pointer;
let depth = -1;

const enabled = () => motion.matches && !paused && !document.hidden;

function syncControl() {
  pause.hidden = !motion.matches;
  pause.setAttribute('aria-pressed', String(paused));
}

function finishIntro(restoreFocus = false) {
  clearTimeout(openingTimer);
  hero.removeAttribute('data-opening');
  closeButton.hidden = true;
  if (restoreFocus) hero.querySelector('.hero-actions a').focus({ preventScroll: true });
}

function blinkLater(delay) {
  blinkTimer = setTimeout(() => {
    character.toggleAttribute('data-blink', true);
    blinkTimer = setTimeout(() => {
      character.removeAttribute('data-blink');
      blinkLater(3800 + Math.random() * 3200);
    }, 135);
  }, delay);
}

function draw() {
  frame = 0;
  if (!enabled() || !heroVisible) return;
  if (!bounds) {
    const rect = hero.getBoundingClientRect();
    bounds = { left: rect.left, top: rect.top + scrollY, width: rect.width, height: rect.height };
  }
  if (pointer) {
    nextX = ((pointer.clientX - bounds.left) / bounds.width - .5) * 32;
    nextY = ((pointer.clientY + scrollY - bounds.top) / bounds.height - .5) * 23;
  }
  const nextDepth = Math.round(Math.min(110, Math.max(0, scrollY - bounds.top) * .21) * 10) / 10;
  x += (nextX - x) * .13;
  y += (nextY - y) * .13;
  hero.style.setProperty('--pointer-x', x.toFixed(2) + 'px');
  hero.style.setProperty('--pointer-y', y.toFixed(2) + 'px');
  if (depth !== nextDepth) {
    depth = nextDepth;
    hero.style.setProperty('--scroll-depth', depth + 'px');
  }
  if (Math.abs(nextX - x) > .03 || Math.abs(nextY - y) > .03) queue();
}

function queue() {
  if (!frame && enabled() && heroVisible) frame = requestAnimationFrame(draw);
}

function sync() {
  const active = enabled() && heroVisible;
  hero.toggleAttribute('data-active', active);
  contact.toggleAttribute('data-active', enabled() && contactVisible);
  craft.toggleAttribute('data-active', enabled() && craftVisible);
  syncControl();
  if (!enabled()) {
    finishIntro();
    for (const animation of reveals) animation.cancel();
    reveals.clear();
  }
  if (active) {
    if (!blinkTimer) blinkLater(2100);
    queue();
    return;
  }
  clearTimeout(blinkTimer);
  blinkTimer = 0;
  character.removeAttribute('data-blink');
  cancelAnimationFrame(frame);
  frame = 0;
  nextX = nextY = x = y = 0;
  pointer = null;
  depth = -1;
  hero.style.removeProperty('--pointer-x');
  hero.style.removeProperty('--pointer-y');
  hero.style.removeProperty('--scroll-depth');
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.target === hero) heroVisible = entry.isIntersecting;
    else if (entry.target === craft) craftVisible = entry.isIntersecting;
    else contactVisible = entry.isIntersecting;
  }
  sync();
});
observer.observe(hero);
observer.observe(contact);
observer.observe(craft);
syncControl();
pause.addEventListener('click', () => {
  paused = !paused;
  try { sessionStorage.setItem('cinema-paused', String(paused)); } catch {}
  sync();
});
document.addEventListener('visibilitychange', sync);
motion.addEventListener('change', sync);

function resetPointer() {
  pointer = null;
  nextX = nextY = 0;
  queue();
}
finePointer.addEventListener('change', resetPointer);
hero.addEventListener('pointerleave', resetPointer);
hero.addEventListener('pointermove', event => {
  if (!finePointer.matches || event.pointerType !== 'mouse' || !enabled()) return;
  pointer = event;
  queue();
}, { passive: true });
window.addEventListener('scroll', queue, { passive: true });
function refreshBounds() {
  bounds = undefined;
  queue();
}
window.addEventListener('resize', refreshBounds);
if ('ResizeObserver' in window) new ResizeObserver(refreshBounds).observe(hero);

closeButton.addEventListener('click', () => finishIntro(true));
hero.addEventListener('keydown', event => {
  if (event.key === 'Escape' && hero.hasAttribute('data-opening')) finishIntro(event.target === closeButton);
});
let openingSeen = false;
try { openingSeen = sessionStorage.getItem('cinema-intro') === 'seen'; } catch {}
if (!openingSeen && enabled()) {
  try { sessionStorage.setItem('cinema-intro', 'seen'); } catch {}
  hero.setAttribute('data-opening', '');
  closeButton.hidden = false;
  openingTimer = setTimeout(() => finishIntro(document.activeElement === closeButton), 1550);
}


const revealTargets = [...document.querySelectorAll('.project-visual, .about-portrait')];
const revealObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    revealObserver.unobserve(entry.target);
    if (!enabled()) continue;
    const reveal = entry.target.animate(
      [{ opacity: .78, transform: 'translateY(7px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' }
    );
    reveals.add(reveal);
    reveal.finished.then(() => reveals.delete(reveal), () => reveals.delete(reveal));
  }
}, { threshold: .18 });
for (const target of revealTargets) revealObserver.observe(target);
