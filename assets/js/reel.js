/* The wall: curved reel carousel. Cards sit on an arc; only the middle screens play. */
(() => {
  const root = document.querySelector('.reel'); if (!root) return;
  const stage = root.querySelector('.reel__stage');
  const cards = [...stage.querySelectorAll('.reel__card')];
  const n = cards.length; if (!n) return;
  const num = root.querySelector('.reel__num'), name = root.querySelector('.reel__name');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const titles = cards.map((c) => c.getAttribute('aria-label').replace(/^Play /, ''));

  let pos = 0, target = 0, vel = 0, drag = null, moved = 0, inView = false, hover = false, idleAt = 0, mid = -1, raf = 0, last = 0, W = 220;
  const SHOW = 4.6;                       // cards visible either side
  const wrap = (d) => ((d % n) + n + n / 2) % n - n / 2;
  const measure = () => { W = cards[0].offsetWidth || 220; };

  function layout() {
    const R = W * 7, step = (W * 1.07) / R;          // arc radius and angle per card
    for (let i = 0; i < n; i++) {
      const c = cards[i], d = wrap(i - pos), ad = Math.abs(d);
      if (ad > SHOW) { if (c._on !== 0) { c.style.visibility = 'hidden'; c._on = 0; } continue; }
      const th = d * step, x = Math.sin(th) * R, y = (1 - Math.cos(th)) * R, s = 1 - Math.min(ad, 4) * 0.045 + (ad < 1 ? (1 - ad) * 0.1 : 0);
      c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(th * 57.2958).toFixed(2)}deg) scale(${s.toFixed(3)})`;
      c.style.zIndex = String(100 - Math.round(ad * 10));
      c.style.setProperty('--dim', Math.min(0.62, Math.max(0, ad - 0.35) * 0.2).toFixed(2));
      if (c._on !== 1) { c.style.visibility = 'visible'; c._on = 1; }
    }
    const m = ((Math.round(pos) % n) + n) % n;
    if (m !== mid) { mid = m; num.textContent = String(m + 1).padStart(2, '0'); name.textContent = titles[m]; setLive(); }
  }

  function setLive() {
    cards.forEach((c, i) => {
      const d = Math.abs(wrap(i - mid)), on = inView && d <= 1, v = c.querySelector('video');
      c.classList.toggle('is-mid', d === 0);
      c.setAttribute('tabindex', d === 0 ? '0' : '-1');
      if (on && !reduce) {
        if (!v.src) v.src = v.dataset.src;
        const p = v.play(); if (p) p.then(() => c.classList.add('is-live')).catch(() => {});
      } else { c.classList.remove('is-live'); if (!v.paused) v.pause(); }
    });
  }

  function tick(t) {
    raf = 0; const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    if (drag) { /* position set by pointer */ }
    else if (Math.abs(vel) > 0.02) { pos += vel * dt; vel *= Math.pow(0.04, dt); target = Math.round(pos + vel * 0.25); if (Math.abs(vel) <= 0.02) vel = 0; }
    else {
      if (!reduce && !hover && t - idleAt > 2600 && Math.abs(target - pos) < 0.002) { target += 1; idleAt = t + 400; }
      pos += (target - pos) * Math.min(1, dt * 7);
      if (Math.abs(target - pos) < 0.0005) pos = target;
    }
    layout();
    if (inView) raf = requestAnimationFrame(tick);
  }
  const kick = () => { if (!raf && inView) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const go = (d) => { vel = 0; target = Math.round(target) + d; idleAt = performance.now() + 2500; kick(); };

  // pointer drag
  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = { x: e.clientX, p: pos, lx: e.clientX, lt: e.timeStamp, v: 0 }; moved = 0; vel = 0;
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return; const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx));
    if (moved > 6) { root.classList.add('is-drag'); e.cancelable && e.pointerType !== 'touch' && e.preventDefault(); }
    pos = drag.p - dx / (W * 1.07);
    const dtm = Math.max(1, e.timeStamp - drag.lt); drag.v = -((e.clientX - drag.lx) / (W * 1.07)) / (dtm / 1000) * 0.6 + drag.v * 0.4; drag.lx = e.clientX; drag.lt = e.timeStamp;
    kick();
  }, { passive: false });
  const end = () => { if (!drag) return; vel = moved > 6 ? Math.max(-9, Math.min(9, drag.v)) : 0; target = Math.round(pos + vel * 0.25); drag = null; idleAt = performance.now() + 3000; setTimeout(() => root.classList.remove('is-drag'), 0); kick(); };
  window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);

  // clicks: a drag never opens a video; a side card comes to the middle first
  stage.addEventListener('click', (e) => {
    const c = e.target.closest('.reel__card'); if (!c) return;
    const d = Math.round(wrap(+c.dataset.i - Math.round(pos)));
    if (moved > 6) { e.stopPropagation(); e.preventDefault(); moved = 0; return; }
    if (d !== 0) { e.stopPropagation(); e.preventDefault(); go(d); }
  }, true);

  root.querySelectorAll('.reel__btn').forEach((b) => b.addEventListener('click', () => go(+b.dataset.dir)));
  stage.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { go(1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); } });
  stage.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2) { e.preventDefault(); vel = 0; pos += e.deltaX / (W * 2.2); target = Math.round(pos); idleAt = performance.now() + 2500; kick(); } }, { passive: false });
  stage.addEventListener('pointerenter', () => { hover = true; }); stage.addEventListener('pointerleave', () => { hover = false; idleAt = performance.now(); });
  stage.addEventListener('dragstart', (e) => e.preventDefault());

  new IntersectionObserver((en) => { inView = en[0].isIntersecting; idleAt = performance.now(); setLive(); kick(); }, { threshold: 0.15 }).observe(stage);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cards.forEach((c) => c.querySelector('video').pause()); else setLive(); });
  const lb = document.querySelector('.lightbox'); if (lb) { stage.addEventListener('click', () => setTimeout(() => { if (lb.open) cards.forEach((c) => c.querySelector('video').pause()); }, 50)); lb.addEventListener('close', setLive); }
  addEventListener('resize', () => { measure(); layout(); });
  measure(); layout();
})();
