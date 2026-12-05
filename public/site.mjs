const root = document.documentElement;
const theme = document.querySelector('[data-theme-toggle]');
const preference = matchMedia('(prefers-color-scheme: dark)');
const activeTheme = () => root.dataset.theme || (preference.matches ? 'dark' : 'light');

function syncTheme() {
  const dark = activeTheme() === 'dark';
  theme.setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? '#171917' : '#F3EFE5';
}

theme.hidden = false;
theme.addEventListener('click', () => {
  root.dataset.theme = activeTheme() === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch {}
  syncTheme();
});
preference.addEventListener('change', syncTheme);
syncTheme();

const header = document.querySelector('.header');
const menu = document.querySelector('[data-menu]');
const nav = document.querySelector('#navigation');
const narrow = matchMedia('(max-width: 820px)');
const pageContent = document.querySelectorAll('main, footer');
header.dataset.enhanced = '';
menu.hidden = false;

function setMenu(open, restoreFocus = false) {
  header.toggleAttribute('data-open', open);
  root.toggleAttribute('data-menu-open', open);
  for (const element of pageContent) element.inert = open;
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  if (restoreFocus) menu.focus();
}

menu.addEventListener('click', () => {
  const opening = !header.hasAttribute('data-open');
  setMenu(opening);
  if (opening) nav.querySelector('a').focus({ preventScroll: true });
});
header.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.hasAttribute('data-open')) setMenu(false, true);
});
nav.addEventListener('click', event => {
  if (!event.target.closest('a') || !narrow.matches) return;
  const destination = new URL(event.target.closest('a').href);
  setMenu(false);
  if (destination.pathname === location.pathname && destination.hash) {
    const section = document.getElementById(destination.hash.slice(1));
    if (section) {
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
    }
  }
});
narrow.addEventListener('change', () => setMenu(false));

const filters = document.querySelector('[data-filters]');
if (filters) {
  filters.hidden = false;
  const buttons = [...filters.querySelectorAll('button')];
  const cards = [...document.querySelectorAll('[data-category]')];
  const search = document.querySelector('[data-project-search]');
  const input = search.querySelector('input');
  const entries = cards.map(card => [card, card.textContent.toLowerCase().replace(/\s+/g, ' ')]);
  let category = 'All';
  search.hidden = false;
  function update() {
    const terms = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    for (const [card, text] of entries) {
      card.hidden = (category !== 'All' && card.dataset.category !== category) || !terms.every(term => text.includes(term));
    }
    const count = cards.filter(card => !card.hidden).length;
    document.querySelector('[data-empty-projects]').hidden = count > 0;
    const archiveHeading = document.querySelector('.archive-heading');
    archiveHeading.hidden = !document.querySelector('.archive-list [data-category]:not([hidden])');
    document.querySelector('[data-results]').textContent = count + (count === 1 ? ' project shown.' : ' projects shown.');
  }
  input.addEventListener('input', update);
  filters.addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    category = button.dataset.filter;
    for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
    update();
  });
}

const copy = document.querySelector('[data-copy]');
if (copy && navigator.clipboard) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const status = document.querySelector('[data-copy-status]');
    try {
      await navigator.clipboard.writeText(copy.dataset.copy);
      status.textContent = 'Email address copied.';
    } catch {
      status.textContent = 'Copying failed. Select the email address above to copy it.';
    }
  });
}


document.addEventListener('pointerdown', event => {
  if (narrow.matches && header.hasAttribute('data-open') && !header.contains(event.target)) {
    setMenu(false, nav.contains(document.activeElement));
  }
});

if (document.body.classList.contains('home-page')) {
  const links = [...nav.querySelectorAll('[data-section]')];
  const sections = links.slice(1).map(link => document.getElementById(link.dataset.section));
  let queued = false;
  let previousSection;
  function updateSection() {
    queued = false;
    const marker = header.getBoundingClientRect().bottom + innerHeight * .18;
    const active = sections.findLast(section => section.getBoundingClientRect().top <= marker)?.id || 'top';
    if (previousSection === active) return;
    previousSection = active;
    for (const link of links) {
      if (link.dataset.section === active) link.setAttribute('aria-current', active === 'top' ? 'page' : 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function queueSection() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(updateSection);
    }
  }
  window.addEventListener('scroll', queueSection, { passive: true });
  window.addEventListener('resize', queueSection);
  window.addEventListener('hashchange', queueSection);
  updateSection();
}

const mediaPointer = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
if (mediaPointer.matches) {
  for (const figure of document.querySelectorAll('.project-visual.official')) {
    figure.addEventListener('pointermove', event => {
      if (!mediaPointer.matches || event.pointerType !== 'mouse') return;
      const box = figure.getBoundingClientRect();
      figure.style.setProperty('--media-x', event.clientX - box.left + 'px');
      figure.style.setProperty('--media-y', event.clientY - box.top + 'px');
      figure.dataset.pointer = '';
    }, { passive: true });
    figure.addEventListener('pointerleave', () => figure.removeAttribute('data-pointer'));
    mediaPointer.addEventListener('change', () => figure.removeAttribute('data-pointer'));
  }
}

const inquiry = document.querySelector('[data-inquiry]');
if (inquiry) {
  inquiry.hidden = false;
  const { name, message } = inquiry.elements;
  const status = inquiry.querySelector('[data-inquiry-status]');
  const manual = inquiry.querySelector('[data-inquiry-manual]');
  const draft = manual.querySelector('textarea');

  function readInquiry() {
    name.setCustomValidity(name.value && !name.value.trim() ? 'Enter your full name.' : '');
    message.setCustomValidity(message.value && message.value.trim().length < 10
      ? 'Enter at least 10 characters for your message.' : '');
    if (!inquiry.reportValidity()) return;
    const fields = new FormData(inquiry);
    return {
      subject: fields.get('type') + ' — Portfolio inquiry',
      body: [
        'Name: ' + fields.get('name').trim(),
        'Email: ' + fields.get('email').trim(),
        '', message.value.trim()
      ].join('\r\n')
    };
  }

  inquiry.addEventListener('input', event => {
    if (event.target === name || event.target === message) event.target.setCustomValidity('');
    status.textContent = '';
    manual.hidden = true;
    draft.value = '';
  });

  inquiry.addEventListener('submit', event => {
    event.preventDefault();
    const details = readInquiry();
    if (!details) return;
    status.textContent = 'Your email app should open a draft. You can also copy your inquiry.';
    location.href = 'mailto:' + inquiry.dataset.email + '?subject=' + encodeURIComponent(details.subject)
      + '&body=' + encodeURIComponent(details.body);
  });

  inquiry.querySelector('[data-inquiry-copy]').addEventListener('click', async () => {
    const details = readInquiry();
    if (!details) return;
    const text = 'To: ' + inquiry.dataset.email + '\r\nSubject: ' + details.subject + '\r\n\r\n' + details.body;
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Inquiry copied.';
    } catch {
      manual.hidden = false;
      draft.value = text;
      draft.focus();
      draft.select();
      status.textContent = 'Copy the selected inquiry text using your device.';
    }
  });
}
