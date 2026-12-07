/* Gedji channel pages: motion and interaction shared by /music, /shows, /brands, /after-hours, /work */
(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const play = (v) => { const p = v.play(); if (p) p.catch(() => {}); };

  /* ---------- videos play only while on screen ---------- */
  const vio = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? play(e.target) : e.target.pause())), { rootMargin: '120px 300px' });
  if (!reduce) $$('video[data-autoplay]').forEach((v) => vio.observe(v));

  /* ---------- lightbox ---------- */
  const lb = $('.lightbox'), lbv = $('.lightbox__video');
  let lenis = null;
  const openVideo = (src, poster, sound) => {
    lbv.src = src; lbv.poster = poster || ''; lbv.muted = !sound;
    lb.classList.remove('is-vertical');
    lbv.onloadedmetadata = () => lb.classList.toggle('is-vertical', lbv.videoHeight > lbv.videoWidth);
    lb.showModal(); lenis && lenis.stop(); play(lbv);
  };
  if (lb) {
    lb.addEventListener('close', () => { lbv.pause(); lbv.removeAttribute('src'); lbv.load(); lenis && lenis.start(); });
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
    $('.lightbox__close').addEventListener('click', () => lb.close());
    $$('[data-video]').forEach((el) => el.addEventListener('click', () => { const tv = $('.tv__video'); tv && tv.pause(); openVideo(el.dataset.video, el.dataset.poster, el.hasAttribute('data-sound')); }));
  }

  /* ---------- mobile menu ---------- */
  const menuBtn = $('.nav__menu'), menu = $('#menu');
  const setMenu = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open; document.body.style.overflow = open ? 'hidden' : '';
    if (open && window.gsap && !reduce) gsap.from('#menu a', { yPercent: 60, opacity: 0, stagger: 0.05, duration: 0.5, ease: 'back.out(2)' });
  };
  if (menuBtn) {
    menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
    $$('#menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });
  }

  /* ---------- TV player (music) ---------- */
  const tv = $('.tv'), tvv = $('.tv__video'), np = $('.np');
  if (tv && tvv) {
    const snd = $('.tv__sound'), prog = $('.tv__prog span');
    const setSound = (on) => { tvv.muted = !on; snd.setAttribute('aria-pressed', String(on)); snd.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); };
    tvv.setAttribute('data-autoplay', ''); if (!reduce) vio.observe(tvv);
    tvv.addEventListener('play', () => np && np.classList.add('is-playing'));
    tvv.addEventListener('pause', () => np && np.classList.remove('is-playing'));
    tvv.addEventListener('timeupdate', () => { if (tvv.duration) prog.style.width = (tvv.currentTime / tvv.duration * 100) + '%'; });
    snd.addEventListener('click', () => { setSound(tvv.muted); play(tvv); });
    $$('.track').forEach((b) => b.addEventListener('click', () => {
      $$('.track').forEach((x) => x.classList.toggle('is-on', x === b));
      tv.classList.remove('is-flip'); void tv.offsetWidth; tv.classList.add('is-flip');
      setTimeout(() => {
        tvv.src = b.dataset.src; tvv.poster = b.dataset.poster;
        $('.tv__title').textContent = b.dataset.title; $('.tv__artist').textContent = b.dataset.artist;
        setSound(true); const p = tvv.play(); if (p) p.catch(() => { setSound(false); play(tvv); });
      }, 140);
      if (innerWidth < 900) tv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }));
  }

  /* ---------- format cards: video peeks in on hover ---------- */
  if (fine) $$('.fmt[data-preview]').forEach((f) => {
    const v = $('video', f);
    f.addEventListener('pointerenter', () => { if (!v.src) v.src = f.dataset.preview; play(v); });
    f.addEventListener('pointerleave', () => v.pause());
  });

  /* ---------- after hours: the lineup screen tunes to each slot ---------- */
  const gs = $('.guide__screen');
  if (gs) {
    const gv = $('video', gs); let tmr;
    $$('.guide__row[data-preview]').forEach((r) => {
      const tune = () => {
        $$('.guide__row').forEach((x) => x.classList.toggle('is-on', x === r));
        gs.classList.add('is-flip'); clearTimeout(tmr);
        tmr = setTimeout(() => { gs.classList.remove('is-flip'); if (!gv.src.endsWith(r.dataset.preview)) gv.src = r.dataset.preview; gs.classList.add('is-on'); play(gv); }, 160);
      };
      r.addEventListener('pointerenter', tune);
      r.addEventListener('click', () => openVideo(r.dataset.preview, '', true));
    });
  }

  /* ---------- shelves: drag to scroll + progress bar ---------- */
  $$('.shelf').forEach((sh) => {
    const tr = $('.shelf__track', sh), bar = $('.shelf__bar i', sh);
    const upd = () => { const max = tr.scrollWidth - tr.clientWidth; const vis = tr.clientWidth / tr.scrollWidth; bar.style.width = (vis * 100) + '%'; bar.style.transform = `translateX(${max ? (tr.scrollLeft / max) * (100 / vis - 100) : 0}%)`; };
    tr.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
    if (!fine) return;
    let down = false, sx = 0, sl = 0, moved = 0;
    tr.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = tr.scrollLeft; tr.classList.add('is-drag'); });
    addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); tr.scrollLeft = sl - dx; });
    addEventListener('pointerup', () => { if (!down) return; down = false; tr.classList.remove('is-drag'); });
    tr.addEventListener('click', (e) => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); } }, true);
    tr.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation(); }, { passive: true });
  });

  /* ---------- the guide: filters ---------- */
  const filts = $$('.filt');
  if (filts.length) {
    const tiles = $$('.lib__grid .tile'), count = $('.lib__count b');
    filts.forEach((b) => b.addEventListener('click', () => {
      const f = b.dataset.f;
      filts.forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      let n = 0;
      tiles.forEach((t) => { const show = f === 'all' || t.dataset.filter.split(' ').includes(f); t.classList.toggle('is-hidden', !show); if (show) n++; });
      count.textContent = n;
      if (window.gsap && !reduce) gsap.fromTo(tiles.filter((t) => !t.classList.contains('is-hidden')), { y: 40, opacity: 0, rotation: () => gsap.utils.random(-3, 3) }, { y: 0, opacity: 1, rotation: 0, duration: 0.6, stagger: 0.04, ease: 'back.out(1.6)' });
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    }));
  }

  /* ---------- ticker text ---------- */
  const tk = $('.ticker__track');
  if (tk) {
    const words = { music: ['Now playing', 'Music videos', 'Lyric videos', 'Visualizers', 'Teasers', 'Rollout kits', 'Animated artists'], shows: ['Live', 'Full episodes', 'Clips', 'Opens', 'Host promos', 'Milestones', 'Thumbnails'], brands: ['On air', 'Commercials', 'Social', 'Trailers', 'Motion graphics', 'Mascots', 'Story ads'], 'after-hours': ['After hours', 'CGI stunts', 'Micro-dramas', 'Mascots that post', 'Trailers for anything', 'Clip farms', 'Glow-ups'], work: ['The guide', 'Music', 'Shows', 'Ads', 'Animation', 'Characters', 'Trailers'] }[document.body.dataset.channel] || [];
    tk.innerHTML = Array(4).fill(words.map((w) => `<span>${w}</span>`).join('')).join('');
  }

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const hasSplit = !!window.SplitText; if (hasSplit) gsap.registerPlugin(SplitText);

  /* ---------- smooth scroll ---------- */
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); const t = id === '#top' ? 0 : $(id);
    if (t === null) return; e.preventDefault();
    if (lenis) lenis.scrollTo(t, { duration: 1.3 }); else if (t === 0) scrollTo({ top: 0 }); else t.scrollIntoView();
  }));

  /* ---------- nav + progress ---------- */
  const nav = $('.nav');
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => { const y = self.scroll(); nav.classList.toggle('is-solid', y > 40); nav.classList.toggle('is-hidden', self.direction === 1 && y > 300 && (!menu || menu.hidden)); } });
  gsap.to('.progress span', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  if (fine) $$('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: 'power3' }); });
    el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,0.35)' }));
  });

  /* ---------- section colors ---------- */
  const themeMeta = $('meta[name="theme-color"]');
  const setTheme = (bg, fg) => { gsap.to(root, { '--bg': bg, '--fg': fg, duration: 0.7, ease: 'power2.out', overwrite: true }); gsap.to(document.body, { '--bg': bg, '--fg': fg, duration: 0.7, ease: 'power2.out', overwrite: true }); themeMeta && themeMeta.setAttribute('content', bg); };

  if (reduce) { $$('[data-bg]').forEach((sec) => ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => s.isActive && setTheme(sec.dataset.bg, sec.dataset.fg) })); return; }

  /* ---------- hero entrance ---------- */
  const title = $('.chero__title');
  const ht = gsap.timeline({ delay: 0.25 });
  if (title && hasSplit && !title.classList.contains('glitch')) {
    const sp = SplitText.create(title, { type: 'chars', charsClass: 'char' });
    title.removeAttribute('data-split');
    ht.from(sp.chars, { yPercent: -160, opacity: 0, duration: 0.5, ease: 'power2.in', stagger: 0.035 })
      .to(sp.chars, { scaleY: 0.75, scaleX: 1.18, duration: 0.09, stagger: 0.035, transformOrigin: '50% 100%' }, '>-0.4')
      .to(sp.chars, { scaleY: 1, scaleX: 1, duration: 0.7, stagger: 0.035, ease: 'elastic.out(1.1,0.35)', onComplete: () => sp.revert() }, '>-0.2');
  } else if (title) ht.from(title, { y: 60, opacity: 0, duration: 0.8, ease: 'power3.out' });
  ht.from(['.chero .eyebrow', '.chero__lede', '.chero__ctas > *'], { y: 30, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' }, 0.3)
    .from('.chero__host', { y: 200, rotation: 18, scale: 0.6, duration: 1.3, ease: 'elastic.out(1,0.5)' }, 0.35)
    .from('.chero__prop', { y: 120, rotation: -20, opacity: 0, duration: 1, ease: 'back.out(1.6)' }, 0.5);
  const host = $('.chero__host');
  if (host) {
    gsap.to(host, { y: -18, rotation: 3, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.8 });
    if (fine) { const mx = gsap.quickTo(host, 'xPercent', { duration: 1, ease: 'power3' }); addEventListener('pointermove', (e) => mx((e.clientX / innerWidth - 0.5) * 14), { passive: true }); }
    gsap.to('.chero__art', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.chero', start: 'top top', end: 'bottom top', scrub: true } });
  }
  const tkt = $('.ticker__track'); if (tkt) gsap.to(tkt, { xPercent: -50, duration: 40, ease: 'none', repeat: -1 });

  /* ---------- headings ---------- */
  if (hasSplit) $$('[data-split]').forEach((h) => {
    const s = SplitText.create(h, { type: 'words,chars', mask: 'words', charsClass: 'char' });
    gsap.from(s.chars, { yPercent: 115, rotation: 10, duration: 0.8, ease: 'back.out(2)', stagger: 0.025, scrollTrigger: { trigger: h, start: 'top 85%', once: true }, onComplete: () => s.revert() });
  });
  if (hasSplit) $$('[data-reveal-words]').forEach((p) => {
    const w = SplitText.create(p, { type: 'words', wordsClass: 'word' }).words;
    gsap.to(w, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: p, start: 'top 78%', end: 'bottom 50%', scrub: true } });
  });

  /* ---------- reveals ---------- */
  const rise = (sel, trig, o = {}) => $$(trig).forEach((t) => { const els = $$(sel, t); if (els.length) gsap.from(els, Object.assign({ y: 60, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: t, start: 'top 82%' } }, o)); });
  rise('.fmt', '.fmt__grid', { rotation: (i) => (i % 2 ? 3 : -3), ease: 'back.out(1.5)' });
  rise('.air', '.airs__list');
  rise('.tile', '.shelf__track', { x: 120, y: 0, stagger: 0.07 });
  rise('.tile', '.case__media', { y: 140, rotation: (i) => (i ? 6 : -6) });
  rise('.track', '.tracks', { x: -40, y: 0, duration: 0.6, stagger: 0.06 });
  rise('.guide__row', '.guide__list', { x: 60, y: 0, stagger: 0.07 });
  rise('li', '.flow__out', { scale: 0.6, y: 20, ease: 'back.out(2)' });
  rise('.flow__in', '.flow__grid', { x: -60, y: 0 });
  rise('.vs__col', '.vs__cols', { y: 80, rotation: (i) => (i ? 3 : -3) });
  rise('.band__inner > p, .band__inner > .btn', '.band');
  if (tv) gsap.from('.tv', { y: 120, rotation: 8, scale: 0.9, ease: 'none', scrollTrigger: { trigger: '.np', start: 'top 90%', end: 'top 30%', scrub: true } });
  $$('.lib__grid .tile').forEach((t, i) => gsap.from(t, { y: 70, opacity: 0, rotation: i % 2 ? 3 : -2, duration: 0.8, ease: 'back.out(1.4)', scrollTrigger: { trigger: t, start: 'top 92%' } }));

  /* up next: the card swings up as you reach the end of the channel */
  const un = $('.upnext__link');
  if (un) gsap.from(un, { y: 160, rotation: -3, scale: 0.92, ease: 'none', scrollTrigger: { trigger: '.upnext', start: 'top 95%', end: 'top 35%', scrub: true } });
  gsap.from('.footer__word span', { yPercent: 100, scaleY: 1.4, duration: 1, ease: 'elastic.out(1,0.45)', stagger: 0.07, scrollTrigger: { trigger: '.footer__word', start: 'top 92%' } });

  $$('[data-bg]').forEach((sec) => ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => s.isActive && setTheme(sec.dataset.bg, sec.dataset.fg) }));
  const refresh = () => ScrollTrigger.refresh();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  addEventListener('load', refresh);
})();
