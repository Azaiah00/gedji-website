/* Gedji site motion. GSAP 3.15 + ScrollTrigger + SplitText, Lenis 1.3 */
(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduce) root.classList.add('reduced');

  const endLoading = () => {
    document.body.classList.remove('is-loading');
    const l = $('.loader'); if (l) l.style.display = 'none';
  };

  /* ---------- video autoplay only while on screen ---------- */
  const vio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) { const p = v.play(); if (p) p.catch(() => {}); }
      else v.pause();
    });
  }, { rootMargin: '120px 300px' });
  if (!reduce) $$('video[data-autoplay]').forEach((v) => vio.observe(v));

  /* ---------- lightbox ---------- */
  const lb = $('.lightbox'), lbv = $('.lightbox__video');
  let lenis = null;
  const openVideo = (src, poster, sound) => {
    lbv.src = src; lbv.poster = poster || ''; lbv.muted = !sound;
    lb.classList.remove('is-vertical');
    lbv.onloadedmetadata = () => lb.classList.toggle('is-vertical', lbv.videoHeight > lbv.videoWidth);
    lb.showModal(); lenis && lenis.stop();
    const p = lbv.play(); if (p) p.catch(() => {});
  };
  lb.addEventListener('close', () => { lbv.pause(); lbv.removeAttribute('src'); lbv.load(); lenis && lenis.start(); });
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  $('.lightbox__close').addEventListener('click', () => lb.close());
  $$('[data-video]').forEach((el) => el.addEventListener('click', () => openVideo(el.dataset.video, el.dataset.poster, el.hasAttribute('data-sound'))));
  const reelFrame = $('.reel__frame');
  const openReel = () => openVideo('assets/video/showreel.mp4', 'assets/video/showreel.jpg', false);
  reelFrame.addEventListener('click', openReel);
  reelFrame.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openReel(); } });

  /* ---------- mobile menu ---------- */
  const menuBtn = $('.nav__menu'), menu = $('#menu');
  const setMenu = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open; document.body.style.overflow = open ? 'hidden' : '';
    if (open && window.gsap && !reduce) gsap.from('#menu a', { yPercent: 60, opacity: 0, stagger: 0.05, duration: 0.5, ease: 'back.out(2)' });
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  $$('#menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });


  /* ---------- now playing: tv player ---------- */
  const np = $('.np'), tv = $('.tv'), tvv = $('.tv__video');
  if (np && tvv) {
    const snd = $('.tv__sound'), prog = $('.tv__prog span');
    const setSound = (on) => { tvv.muted = !on; snd.setAttribute('aria-pressed', String(on)); snd.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); };
    if (!reduce) vio.observe(tvv); tvv.setAttribute('data-autoplay', '');
    tvv.addEventListener('play', () => np.classList.add('is-playing'));
    tvv.addEventListener('pause', () => np.classList.remove('is-playing'));
    tvv.addEventListener('timeupdate', () => { if (tvv.duration) prog.style.width = (tvv.currentTime / tvv.duration * 100) + '%'; });
    snd.addEventListener('click', () => { setSound(tvv.muted); const p = tvv.play(); if (p) p.catch(() => {}); });
    $$('.track').forEach((b) => b.addEventListener('click', () => {
      $$('.track').forEach((x) => x.classList.toggle('is-on', x === b));
      tv.classList.remove('is-flip'); void tv.offsetWidth; tv.classList.add('is-flip');
      setTimeout(() => {
        tvv.src = b.dataset.src; tvv.poster = b.dataset.poster;
        $('.tv__title').textContent = b.dataset.title; $('.tv__artist').textContent = b.dataset.artist;
        setSound(true); const p = tvv.play(); if (p) p.catch(() => { setSound(false); tvv.play().catch(() => {}); });
      }, 140);
      if (window.innerWidth < 900) tv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }));
    lb.addEventListener('close', () => {}); $$('[data-video]').forEach((el) => el.addEventListener('click', () => { tvv.pause(); }));
  }

  /* ---------- secret channel 00 ---------- */
  const egg = $('.fl--egg'), ch = $('.ch00');
  if (egg && ch) { let n = 0, tmr; egg.addEventListener('click', () => { n++; clearTimeout(tmr); tmr = setTimeout(() => { n = 0; }, 1200); if (window.gsap) gsap.fromTo(egg, { scaleY: .8, scaleX: 1.15 }, { scaleY: 1, scaleX: 1, duration: .6, ease: 'elastic.out(1,.35)' }); if (n >= 3) { n = 0; ch.classList.add('is-on'); setTimeout(() => ch.classList.remove('is-on'), 2600); } }); ch.addEventListener('click', () => ch.classList.remove('is-on')); }
  if (!window.gsap || !window.ScrollTrigger) { endLoading(); return; }
  const pins = new Map();
  gsap.registerPlugin(ScrollTrigger);
  const hasSplit = !!window.SplitText; if (hasSplit) gsap.registerPlugin(SplitText);

  /* ---------- smooth scroll ---------- */
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); const t = id === '#top' ? 0 : $(id);
    if (t === null) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(t, { duration: 1.4 }); else (t === 0 ? window : t).scrollTo ? (t === 0 ? window.scrollTo({ top: 0 }) : t.scrollIntoView()) : 0;
    if (t && t.focus) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  }));

  /* color theme per section; created last so pinned sections above are measured first */
  function initThemes() {
  const themeMeta = $('meta[name="theme-color"]');
  const setTheme = (bg, fg) => {
    gsap.to(root, { '--bg': bg, '--fg': fg, duration: 0.7, ease: 'power2.out', overwrite: true });
    themeMeta && themeMeta.setAttribute('content', bg);
  };
  $$('[data-bg]').forEach((sec) => {
    // a pinned section's box doesn't grow while pinned, so extend its range by the pin's length
    const pinST = () => { const p = pins.get(sec); return p && ScrollTrigger.getAll().includes(p) ? p : null; };
    ScrollTrigger.create({
      trigger: sec, start: 'top 55%',
      end: (self) => { const p = pinST(); return p ? p.end + sec.offsetHeight - innerHeight * 0.55 : self.trigger.getBoundingClientRect().bottom + scrollY - innerHeight * 0.55; },
      onToggle: (self) => { if (self.isActive) setTheme(sec.dataset.bg, sec.dataset.fg); }
    });
  });

  }

  /* ---------- nav hide / solid, progress bar ---------- */
  const nav = $('.nav');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      nav.classList.toggle('is-solid', y > 40);
      nav.classList.toggle('is-hidden', self.direction === 1 && y > 300 && menu.hidden);
    }
  });
  gsap.to('.progress span', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  /* ---------- cursor + magnetic buttons ---------- */
  if (fine) {
    const cur = $('.cursor'), label = $('.cursor__label');
    const cx = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
    const cy = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
    window.addEventListener('pointermove', (e) => { cur.classList.add('is-on'); cx(e.clientX); cy(e.clientY); }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('is-on'));
    $$('[data-cursor]').forEach((el) => {
      el.addEventListener('pointerenter', () => { label.textContent = el.dataset.cursor; cur.classList.add('is-big'); });
      el.addEventListener('pointerleave', () => cur.classList.remove('is-big'));
    });
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: 'power3' });
      });
      el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,0.35)' }));
    });
  }

  /* ---------- reduced motion: show everything, stop here ---------- */
  if (reduce) { initThemes(); endLoading(); return; }

  /* ---------- split text ---------- */
  const heroChars = [];
  if (hasSplit) {
    $$('.hero__line').forEach((l) => heroChars.push(...SplitText.create(l, { type: 'chars', charsClass: 'char', tag: 'span' }).chars));
  }

  /* ---------- loader + hero intro ---------- */
  const floats = $$('.fl');
  gsap.set('.loader__word span', { yPercent: 115 });
  gsap.set(heroChars, { yPercent: -170, opacity: 0 });
  gsap.set(floats, { scale: 0, rotation: -25 });
  gsap.set(['.hero__eyebrow', '.hero__lede', '.hero__ctas > *', '.hero__scroll'], { y: 30, opacity: 0 });

  const intro = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => { lenis && lenis.start(); } });
  intro
    .to('.loader__word span', { yPercent: 0, duration: 0.6, ease: 'back.out(2.2)', stagger: 0.06 })
    .to('.loader__word span', { scaleY: 0.82, scaleX: 1.12, duration: 0.12, stagger: 0.06, ease: 'power2.out' }, '-=0.35')
    .to('.loader__word span', { scaleY: 1, scaleX: 1, duration: 0.5, stagger: 0.06, ease: 'elastic.out(1,0.4)' }, '>-0.2')
    .to('.loader__word span', { yPercent: -120, duration: 0.45, ease: 'power3.in', stagger: 0.04 }, '+=0.1')
    .to('.loader__panel', { yPercent: -100, duration: 0.55, ease: 'power3.inOut', stagger: 0.09 }, '-=0.25')
    .set('.loader', { backgroundColor: 'transparent' })
    .to('.loader__panel', { yPercent: -200, duration: 0.6, ease: 'power3.inOut', stagger: 0.09 })
    .add(() => endLoading())
    .addLabel('hero', '-=0.75');

  heroChars.forEach((c, i) => {
    const t = 'hero+=' + (i * 0.045).toFixed(3);
    intro.to(c, { yPercent: 0, opacity: 1, duration: 0.42, ease: 'power2.in' }, t)
      .to(c, { scaleY: 0.72, scaleX: 1.2, duration: 0.09, ease: 'power1.out' }, '>')
      .to(c, { scaleY: 1, scaleX: 1, duration: 0.7, ease: 'elastic.out(1.1,0.35)' }, '>');
  });
  intro
    .to(floats, { scale: 1, rotation: 0, duration: 1.2, ease: 'elastic.out(1,0.5)', stagger: 0.09 }, 'hero+=0.35')
    .to(['.hero__eyebrow', '.hero__lede', '.hero__ctas > *', '.hero__scroll'], { y: 0, opacity: 1, duration: 0.8, stagger: 0.08 }, 'hero+=0.5');

  /* idle float + mouse depth (different transform channels so they stack) */
  floats.forEach((f, i) => {
    gsap.to(f, { y: gsap.utils.random(-26, -12), rotation: gsap.utils.random(-6, 6), duration: gsap.utils.random(2.4, 3.8), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.6 + i * 0.2 });
  });
  if (fine) {
    const movers = floats.map((f) => ({ x: gsap.quickTo(f, 'xPercent', { duration: 1, ease: 'power3' }), y: gsap.quickTo(f, 'yPercent', { duration: 1, ease: 'power3' }), d: +f.dataset.depth || 0.5 }));
    window.addEventListener('pointermove', (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      movers.forEach((m) => { m.x(nx * 22 * m.d); m.y(ny * 22 * m.d); });
    }, { passive: true });
  }
  gsap.to('.hero__float', { yPercent: -35, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__inner', { yPercent: -14, opacity: 0.25, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });

  /* ---------- showreel grows to full screen ---------- */
  ScrollTrigger.matchMedia({
    '(min-width: 901px)': () => {
      const reelTl = gsap.timeline({ scrollTrigger: { trigger: '.reel', start: 'top top', end: '+=110%', pin: true, scrub: 0.6, anticipatePin: 1 } });
      pins.set($('.reel'), reelTl.scrollTrigger);
      reelTl
        .fromTo('.reel__frame', { clipPath: 'inset(14% 16% 14% 16% round 32px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none' })
        .fromTo('.reel__video', { scale: 1.15 }, { scale: 1, ease: 'none' }, 0)
        .fromTo('.reel__label', { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.25 }, 0.75);
    },
    '(max-width: 900px)': () => {
      gsap.fromTo('.reel__frame', { scale: 0.82, rotation: -3 }, { scale: 1, rotation: 0, ease: 'none', scrollTrigger: { trigger: '.reel', start: 'top 95%', end: 'center 55%', scrub: 0.6 } });
    }
  });

  /* ---------- statement: words light up as you read ---------- */
  if (hasSplit) {
    const words = SplitText.create('[data-reveal-words]', { type: 'words', wordsClass: 'word', tag: 'span' }).words;
    gsap.to(words, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: '.statement__text', start: 'top 78%', end: 'bottom 45%', scrub: true } });
  }
  gsap.from('.statement__links li', { y: 40, opacity: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.statement__links', start: 'top 88%' } });

  /* ---------- headings: chars hop in ---------- */
  if (hasSplit) {
    $$('[data-split]').forEach((h) => {
      const s = SplitText.create(h, { type: 'words,chars', mask: 'words', charsClass: 'char' });
      gsap.from(s.chars, { yPercent: 115, rotation: 10, duration: 0.8, ease: 'back.out(2)', stagger: 0.025, scrollTrigger: { trigger: h, start: 'top 85%', once: true }, onComplete: () => s.revert() });
    });
  }

  /* ---------- marquees react to scroll speed ---------- */
  const mqs = $$('.marquee').map((m) => {
    const track = $('.marquee__track', m);
    track.innerHTML += track.innerHTML + track.innerHTML;
    return { track, dir: +m.dataset.dir || 1, x: 0 };
  });
  let boost = 0;
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => { boost = Math.min(Math.abs(self.getVelocity()) / 220, 14); } });
  gsap.ticker.add((time, dt) => {
    boost *= 0.93;
    mqs.forEach((m) => {
      const w = m.track.scrollWidth / 3; if (!w) return;
      m.x -= (0.06 + boost * 0.05) * dt * m.dir;
      if (m.x <= -w) m.x += w; if (m.x > 0) m.x -= w;
      m.track.style.transform = `translate3d(${m.x}px,0,0)`;
    });
  });

  /* ---------- work: horizontal scroll ---------- */
  ScrollTrigger.matchMedia({
    '(min-width: 901px)': () => {
      const track = $('.work__track');
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      const tween = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: '.work', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 }
      });
      pins.set($('.work'), tween.scrollTrigger);
      $$('.card', track).forEach((card, i) => {
        gsap.from(card, { y: i % 2 ? 90 : -40, rotation: i % 2 ? 5 : -4, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 100%', end: 'left 55%', scrub: true } });
      });
    },
    '(max-width: 900px)': () => {
      gsap.from('.card', { y: 50, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.work__track', start: 'top 85%' } });
    }
  });

  /* ---------- candy shop ---------- */
  gsap.from('.phone', { rotation: -10, y: 120, scale: 0.88, ease: 'none', scrollTrigger: { trigger: '.candy', start: 'top 90%', end: 'top 25%', scrub: true } });
  gsap.from('.candy__logo', { scale: 0, rotation: -12, duration: 1.1, ease: 'elastic.out(1,0.5)', scrollTrigger: { trigger: '.candy__phone', start: 'top 80%' } });
  gsap.from('.checks li', { x: -30, opacity: 0, stagger: 0.08, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: '.checks', start: 'top 85%' } });
  const members = $$('.member img');
  const lineupTl = gsap.timeline({ scrollTrigger: { trigger: '.lineup', start: 'top 80%' } });
  members.forEach((m, i) => {
    const order = [2, 1, 3, 0, 4][i] ?? i;
    lineupTl.from(m, { yPercent: 105, duration: 0.55, ease: 'power3.out' }, order * 0.12)
      .to(m, { scaleY: 0.86, scaleX: 1.08, duration: 0.1, ease: 'power1.out' }, '>')
      .to(m, { scaleY: 1, scaleX: 1, duration: 0.8, ease: 'elastic.out(1,0.35)' }, '>');
  });
  gsap.from('.member figcaption', { opacity: 0, y: 16, stagger: 0.08, duration: 0.6, scrollTrigger: { trigger: '.lineup', start: 'top 60%' } });


  /* ---------- now playing entrance ---------- */
  gsap.from('.tv', { y: 120, rotation: 8, scale: .9, ease: 'none', scrollTrigger: { trigger: '.np', start: 'top 90%', end: 'top 30%', scrub: true } });
  gsap.from('.np__host', { y: 160, rotation: -14, scale: .6, duration: 1.1, ease: 'elastic.out(1,0.5)', scrollTrigger: { trigger: '.np__stage', start: 'top 70%' } });
  gsap.from('.track', { x: -40, opacity: 0, stagger: .07, duration: .6, ease: 'power3.out', scrollTrigger: { trigger: '.tracks', start: 'top 85%' } });
  gsap.from('.np__chips li', { y: 20, opacity: 0, stagger: .05, duration: .5, ease: 'back.out(2)', scrollTrigger: { trigger: '.np__chips', start: 'top 92%' } });

  /* ---------- services: rows + cursor preview ---------- */
  gsap.from('.svc__row', { y: 40, opacity: 0, stagger: 0.07, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: '.svc', start: 'top 82%' } });
  if (fine) {
    const pv = $('.svc__preview'), pvv = $('video', pv);
    const px = gsap.quickTo(pv, 'x', { duration: 0.55, ease: 'power3' }), py = gsap.quickTo(pv, 'y', { duration: 0.55, ease: 'power3' });
    $('.svc').addEventListener('pointermove', (e) => { px(e.clientX + 24); py(e.clientY - 120); }, { passive: true });
    $$('.svc__row').forEach((row) => {
      row.addEventListener('pointerenter', () => {
        const src = row.dataset.preview;
        if (!pvv.src.endsWith(src)) { pvv.src = src; }
        const p = pvv.play(); if (p) p.catch(() => {});
        gsap.to(pv, { opacity: 1, scale: 1, rotation: gsap.utils.random(-4, 4), duration: 0.5, ease: 'back.out(2)' });
      });
      row.addEventListener('pointerleave', () => gsap.to(pv, { opacity: 0, scale: 0.6, duration: 0.3, ease: 'power2.in', onComplete: () => pvv.pause() }));
    });
  }

  /* ---------- process: stacking cards ---------- */
  const steps = $$('.step');
  steps.forEach((s, i) => s.style.setProperty('--i', i));
  ScrollTrigger.matchMedia({
    '(min-width: 701px)': () => {
      steps.forEach((s, i) => {
        const next = steps[i + 1];
        if (next) gsap.to(s, { scale: 0.93, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 20%', scrub: true } });
        gsap.from($('img', s), { y: 140, rotation: 14, ease: 'back.out(1.6)', duration: 1, scrollTrigger: { trigger: s, start: 'top 75%' } });
      });
    },
    '(max-width: 700px)': () => {
      steps.forEach((s) => gsap.from(s, { y: 60, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 88%' } }));
    }
  });

  /* ---------- contact: the crew drops in ---------- */
  const drops = $$('.drop img');
  gsap.from(drops, {
    y: () => -innerHeight * 1.1, rotation: () => gsap.utils.random(-50, 50), duration: 1.5, ease: 'bounce.out',
    stagger: { each: 0.11, from: 'random' },
    scrollTrigger: { trigger: '.contact', start: 'top 55%' }
  });
  gsap.from('.form', { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.form', start: 'top 85%' } });

  /* ---------- footer word ---------- */
  gsap.from('.footer__word span', { yPercent: 100, scaleY: 1.4, duration: 1, ease: 'elastic.out(1,0.45)', stagger: 0.07, scrollTrigger: { trigger: '.footer__word', start: 'top 92%' } });

  initThemes();

  /* ---------- refresh once fonts & images settle ---------- */
  const refresh = () => ScrollTrigger.refresh();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  window.addEventListener('load', refresh);
})();
