/* Gedji network: channel-flip page transitions, on-screen channel tag, number-key channel changing. Runs on every page. */
(() => {
  const CH = { 0: '/', 1: '/music/', 2: '/shows/', 3: '/brands/', 4: '/after-hours/', 5: '/work/' };
  const NAMES = { '/': ['CH 00', 'Home'], '/music/': ['CH 01', 'Music'], '/shows/': ['CH 02', 'Shows'], '/brands/': ['CH 03', 'Brands'], '/after-hours/': ['CH 04', 'After Hours'], '/work/': ['CH 05', 'The Guide'] };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const path = location.pathname.replace(/index\.html$/, '');

  const flip = document.createElement('div');
  flip.className = 'flip'; flip.setAttribute('aria-hidden', 'true'); flip.innerHTML = '<i class="flip__line"></i>';
  const osd = document.createElement('div');
  osd.className = 'osd'; osd.setAttribute('aria-hidden', 'true');
  document.body.append(flip, osd);

  const showOsd = (p) => {
    const n = NAMES[p]; if (!n) return;
    osd.innerHTML = `<b>${n[0]}</b><span>${n[1]}</span>`;
    osd.classList.remove('is-on'); void osd.offsetWidth; osd.classList.add('is-on');
  };

  /* arrival: static clears, the channel tag blinks on (home keeps its own loader on first visit) */
  const arrivedByFlip = sessionStorage.getItem('gedji-flip') === '1';
  sessionStorage.removeItem('gedji-flip');
  const hasLoader = !!document.querySelector('.loader') && !arrivedByFlip;
  if (!reduce && !hasLoader) {
    flip.classList.add('is-in');
    requestAnimationFrame(() => requestAnimationFrame(() => { flip.classList.remove('is-in'); flip.classList.add('is-out'); }));
    setTimeout(() => showOsd(path), 120);
  }
  if (hasLoader && document.querySelector('.loader') && arrivedByFlip === false) { /* first visit to home: loader plays instead */ }
  if (arrivedByFlip && document.querySelector('.loader')) {
    const l = document.querySelector('.loader'); l.style.display = 'none'; document.body.classList.remove('is-loading');
    document.documentElement.classList.add('skip-intro');
  }

  /* leaving: flip to static, then change the page */
  const go = (url) => {
    if (reduce) { location.href = url; return; }
    sessionStorage.setItem('gedji-flip', '1');
    try { showOsd(new URL(url, location.href).pathname.replace(/index\.html$/, '')); } catch (e) {}
    flip.classList.remove('is-out'); flip.classList.add('is-in');
    setTimeout(() => { location.href = url; }, 330);
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    const samePage = url.pathname.replace(/index\.html$/, '') === path;
    if (samePage) return; // in-page anchors handled elsewhere
    e.preventDefault(); go(url.href);
  });
  /* rows that act like links */
  document.querySelectorAll('[data-href]').forEach((el) => {
    el.addEventListener('click', (e) => { if (e.target.closest('a,button')) return; go(el.dataset.href); });
    el.setAttribute('role', 'link'); el.tabIndex = 0;
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(el.dataset.href); });
  });
  window.addEventListener('pageshow', (e) => { if (e.persisted) { flip.classList.remove('is-in'); flip.classList.add('is-out'); } });

  /* the remote: number keys change the channel */
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (document.querySelector('dialog[open]')) return;
    const url = CH[e.key];
    if (url && url !== path) go(url);
    else if (url) showOsd(path);
  });
  window.gedjiGo = go;
})();
