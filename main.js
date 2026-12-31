(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  gsap.registerPlugin(ScrollTrigger, SplitText);
  history.scrollRestoration = 'manual';

  /* ---------- Links from config.js ---------- */
  $$('[data-link]').forEach((a) => {
    const v = SITE[a.dataset.link]; if (!v) { a.hidden = true; return; }
    a.hidden = false; a.href = a.dataset.link === 'email' ? 'mailto:' + v : v;
    if (a.dataset.link === 'email') a.textContent = v;
  });
  $$('a[href^="http"]').forEach((a) => { a.target = '_blank'; a.rel = 'noopener'; });

  if (SITE.photo) { const f = $('[data-photo]'); $('img', f).src = SITE.photo; f.hidden = false; }

  /* ---------- Smooth scroll ---------- */
  const lenis = calm ? null : new Lenis({ lerp: .11 });
  if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  const jump = (y) => { if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); };

  /* ---------- Opening: the dots form the name, then scatter ---------- */
  const story = $('.story'), D = new Dots($('#dots')), heroEl = $('.scene--name');
  const END = Dots.BURST; let S = [], clock = calm ? END : 0, hp = 0, dirty = true;
  const edge = (w) => clamp(w * .044, 20, 72);
  function buildHero() {
    D.size(); const w = D.w, h = D.h, small = w <= 820, P = edge(w);
    S = [D.cloud(), D.text(['SAMARTH', 'NAKATE'], small ? { x: P, y: h * .12, w: w - P * 2, h: h * .64 } : { x: P, y: h * .12, w: w - P * 2, h: h * .68 })]; dirty = true;
  }
  function renderHero() {
    const t = calm ? 0 : clamp((hp - .06) / .94);
    const on = clock < END; if (on) D.burst(S[1], clock); else D.draw(S[1], S[0], t, 0);
    const rise = 1 - Math.pow(1 - clamp((clock - 2.3) / .7), 4), o = on ? rise : 1 - clamp(t * 2.6);
    heroEl.style.opacity = o; heroEl.style.visibility = o > .01 ? 'visible' : 'hidden'; heroEl.style.transform = calm ? '' : `translateY(${(on ? (1 - rise) * 130 : -t * 90).toFixed(1)}px)`;
  }

  /* ---------- E-commerce card: the dots settle into who pays ---------- */
  const C = new Dots($('#card')), cardEl = $('.proj--ecom'), cardL = $('.labels', cardEl);
  C.white = '#09090B'; C.sun = '#2563EB';
  let CS = [], cp = calm ? 1 : 0, cDirty = true;
  function buildCard() {
    C.size(); cardL.textContent = '';
    const w = C.w, h = C.h, small = w <= 820, P = edge(w), top = $('.proj__t', cardEl);
    const y = small ? top.offsetTop + top.offsetHeight + 62 : h * .25, foot = small ? $('.proj__d', cardEl).offsetHeight + 74 : h * .13;
    const box = small ? { x: P, y, w: w - P * 2, h: h - y - foot } : { x: w * .47, y, w: w * .53 - P, h: h - y - foot };
    const s = C.columns(DATA.sub, [2847, 1053], box, small ? 20 : 56);
    [['73%', '2,847 non-subscribers'], ['27%', '1,053 subscribers']].forEach(([n, t], i) => {
      const x = box.x + i * (s.cw + s.gap), big = document.createElement('span'), lab = document.createElement('span');
      big.className = 'n' + (i ? ' s' : ''); big.textContent = n; lab.className = i ? 's' : ''; lab.textContent = t;
      cardL.append(big, lab);
      big.style.left = lab.style.left = x + 'px'; big.style.top = s.tops[i] - big.offsetHeight - 10 + 'px'; lab.style.top = box.y + box.h + 12 + 'px';
      if (!i) { const r = document.createElement('span'); r.textContent = small ? 'of revenue' : 'of revenue comes from'; r.style.left = x + big.offsetWidth + 12 + 'px'; cardL.append(r); r.style.top = s.tops[0] - r.offsetHeight - (small ? 14 : 20) + 'px'; }
    });
    CS = [C.cloud(), s]; cDirty = true;
  }
  function renderCard() {
    C.draw(CS[0], CS[1], cp, cp); const o = clamp(cp * 5 - 4); [...cardL.children].forEach((e) => { e.style.opacity = o; });
  }

  /* ---------- E-commerce page: the same dots answer three questions ---------- */
  const tale = $('.tale'), T = new Dots($('#tale')), scenes = $$('.scene', tale), labels = $('.labels', tale);
  T.white = '#09090B'; T.sun = '#2563EB';
  let TS = [], marks = [], p = 0, tDirty = true;
  const mark = (scene, txt, x, y, o = {}) => {
    const e = document.createElement(o.line ? 'i' : 'span');
    if (o.line) e.style.height = o.line + 'px'; else e.textContent = txt;
    if (o.s) e.className = 's'; e.style.left = x + 'px'; e.style.top = y + 'px'; if (o.w) { e.style.width = o.w + 'px'; e.style.whiteSpace = 'normal'; }
    if (o.mid) e.style.transform = 'translateX(-50%)';
    labels.append(e); marks.push([scene, e]);
  };
  function buildTale() {
    T.size(); labels.textContent = ''; marks = [];
    const w = T.w, h = T.h, small = w <= 820, P = edge(w);
    // On phones the chart starts under the longest text of its scene
    const under = (i) => { const r = scenes[i]; return r.offsetTop + r.offsetHeight + 18; };
    const area = (i, foot) => small ? { x: P, y: under(i), w: w - P * 2, h: h - under(i) - foot } : { x: w * .5, y: h * .13, w: w * .5 - P, h: h * .74 };
    const sum = (arr, k) => arr.reduce((a, v) => (a[v]++, a), Array(k).fill(0));
    const b0 = area(0, 118), c = T.columns(DATA.cat, sum([...DATA.cat], 4), b0, small ? 10 : 22);
    ['Clothing', 'Accessories', 'Footwear', 'Outerwear'].forEach((t, i) => mark(0, t, b0.x + i * (c.cw + c.gap), b0.y + b0.h + 12));
    const b1 = area(1, 118), s = T.columns(DATA.sub, [2847, 1053], b1, small ? 24 : 60);
    mark(1, '2,847 non-subscribers', b1.x, b1.y + b1.h + 12, { w: s.cw }); mark(1, '1,053 subscribers', b1.x + s.cw + s.gap, b1.y + b1.h + 12, { s: 1, w: s.cw });
    const b2 = area(2, 112); b2.y += small ? 30 : h * .05; b2.h -= small ? 30 : h * .08;
    const t = T.strip(b2), y0 = t.base[0] - t.vs * t.maxes[0], y1 = t.base[1], mx = t.at(59.8);
    mark(2, '', mx - 2, y0 - 12, { line: y1 - y0 + 12 }); mark(2, 'Average order', mx, y0 - 36, { mid: 1 });
    mark(2, 'Non-subscribers', b2.x, t.base[0] + 8); mark(2, 'Subscribers', b2.x, t.base[1] + 8, { s: 1 }); mark(2, '$100', b2.x + b2.w - 38, t.base[1] + 8);
    TS = [T.cloud(), c, s, t]; tDirty = true;
  }
  const HOLD = .42;
  function renderTale() {
    // f runs 0 to 3: scattered, categories, who pays, order size
    const f = calm ? Math.max(1, Math.round(p * 3)) : p * 3, k = Math.min(2, Math.floor(f)), t = calm ? f - k : clamp((f - k - HOLD * .5) / (1 - HOLD));
    T.draw(TS[k], TS[k + 1], t, k === 0 ? 0 : k === 1 ? t : 1);
    scenes.forEach((e, i) => {
      const o = i === k - 1 ? 1 - clamp(t * 3.2) : i === k ? clamp(t * 3.2 - 2.2) : 0;
      e.style.opacity = o; e.style.visibility = o > .01 ? 'visible' : 'hidden';
      e.style.transform = calm ? '' : `translateY(${(i === k - 1 ? -t * 90 : (1 - o) * 60).toFixed(1)}px)`;
    });
    marks.forEach(([sc, e]) => { e.style.opacity = sc === k - 1 ? 1 - clamp(t * 5) : sc === k ? clamp(t * 6 - 5) : 0; });
  }

  /* Last screen: the same dots say hi */
  const B = new Dots($('#bye')), bye = $('.contact'); let BS = [], bt = calm ? 1 : 0, bDirty = false;
  function buildBye() {
    B.size(); const w = B.w, h = B.h, P = clamp(w * .044, 20, 72), inH = $('.contact__in').offsetHeight;
    BS = [B.cloud(), B.text(['SAY HI'], { x: P, y: h * .12, w: w - P * 2, h: Math.max(90, h - inH - h * .17) })]; bDirty = true;
  }
  const seen = { a: true, b: false, t: false, c: false };
  new IntersectionObserver((e) => { seen.c = e[0].isIntersecting; cDirty = true; }).observe(cardEl);
  new IntersectionObserver((e) => { seen.t = e[0].isIntersecting; tDirty = true; }).observe(tale);
  new IntersectionObserver((e) => { seen.a = e[0].isIntersecting; dirty = true; }).observe(story);
  new IntersectionObserver((e) => { seen.b = e[0].isIntersecting; bDirty = true; }).observe(bye);
  [[D, '.stage'], [T, '.tale__in'], [C, '.proj--ecom'], [B, '.contact']].forEach(([d, s]) => {
    if (calm || !matchMedia('(hover:hover)').matches) return;
    const el = $(s), m = d.mouse;
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); m.tx = e.clientX - r.left; m.ty = e.clientY - r.top; if (m.on < .01) { m.x = m.tx; m.y = m.ty; } m.go = 1; });
    el.addEventListener('pointerleave', () => { m.go = 0; });
  });
  const follow = (m) => {
    const g = m.go || 0; if (g === 0 && m.on < .01) { m.on = 0; return false; }
    m.on += (g - m.on) * .1; const dx = m.tx - m.x, dy = m.ty - m.y; m.x += dx * .16; m.y += dy * .16;
    return Math.abs(dx) + Math.abs(dy) > .3 || Math.abs(g - m.on) > .01;
  };
  gsap.ticker.add(() => {
    if (!$('#home').hidden && seen.a && S.length) { if (follow(D.mouse) || dirty) { dirty = false; renderHero(); } }
    if (seen.c && CS.length) { if (follow(C.mouse) || cDirty) { cDirty = false; renderCard(); } }
    if (seen.t && TS.length) { if (follow(T.mouse) || tDirty) { tDirty = false; renderTale(); } }
    if (seen.b && BS.length) { if (follow(B.mouse) || bDirty) { bDirty = false; B.draw(BS[0], BS[1], bt, 1); } }
  });

  /* ---------- Scroll motion ---------- */
  const TA = 'play reverse play reverse';
  let ctx = null, splits = [], hello = null;
  function motion(root) {
    ctx && ctx.revert(); splits.forEach((s) => s.revert()); splits = [];
    if (calm) return;
    ctx = gsap.context(() => {
      // Wave titles: letters widen as they rise (skill preset 9, on the font's width axis)
      const wave = (el, st, scrub) => {
        const s = new SplitText(el, { type: 'words,chars', wordsClass: 'w', aria: 'auto' }); splits.push(s);
        gsap.from(s.chars, { yPercent: 115, rotate: 6, duration: .9, stagger: .035, ease: 'expo.out', scrollTrigger: st });
      };
      const all = (s, f) => $$(s, root).forEach(f);
      all('.h, .try h2, .decide__q', (el) => wave(el, { trigger: el, start: 'top 88%', toggleActions: TA }));

      all('.say', (el) => {
        const s = new SplitText(el, { type: 'words', aria: 'auto' }); splits.push(s);
        gsap.fromTo(s.words, { opacity: .16 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: .6 } });
      });

      // Featured projects stack: each one shrinks back as the next slides over it
      const cards = $$('.proj', root);
      cards.forEach((c, i) => {
        const inn = $('.proj__in', c), t = $('.proj__t', c);
        const s = new SplitText(t, { type: 'words,chars', wordsClass: 'w', aria: 'auto' }); splits.push(s);
        const enter = { trigger: c, start: 'top 75%', end: 'top top', scrub: .7 };
        gsap.fromTo(s.chars, { yPercent: 110 }, { yPercent: 0, stagger: .08, ease: 'power3.out', scrollTrigger: enter });
        gsap.fromTo(t, { fontStretch: '62%' }, { fontStretch: '125%', ease: 'power2.out', scrollTrigger: enter });
        const over = c.nextElementSibling;
        if (over) gsap.to(inn, { scale: .9, yPercent: -4, borderRadius: 28, opacity: .55, ease: 'none', scrollTrigger: { trigger: over, start: 'top bottom', end: 'top top', scrub: true } });
        const a = $$('.shot', c);
        if (a[0]) gsap.fromTo(a[0], { rotateX: 48, rotateZ: -7, yPercent: 46, scale: .84 }, { rotateX: 0, rotateZ: 0, yPercent: 0, scale: 1, ease: 'power2.out', scrollTrigger: enter });
        if (a[1]) gsap.fromTo(a[1], { yPercent: 170, rotateZ: 9 }, { yPercent: 0, rotateZ: 0, ease: 'power2.out', scrollTrigger: { ...enter, end: 'top -4%' } });
        const st = $('.stamp', c); if (st) gsap.from(st, { scale: 3.4, opacity: 0, rotate: 14, duration: .42, ease: 'power4.in', scrollTrigger: { trigger: c, start: 'top 12%', toggleActions: TA } });
      });
      if (root.id === 'home') {
        // Masthead: the letters rise and widen, then the marker is drawn over what I want
        const t = $('.about__t'), hi = $('.about__i'), s = new SplitText(t, { type: 'words,chars', wordsClass: 'w', aria: 'auto' }); splits.push(s);
        const st = { trigger: t, start: 'top 95%', end: 'top 25%', scrub: .7 };
        gsap.fromTo(s.chars, { yPercent: 112 }, { yPercent: 0, stagger: .06, ease: 'power3.out', scrollTrigger: st });
        gsap.fromTo(t, { fontStretch: '62%' }, { fontStretch: '125%', ease: 'power2.out', scrollTrigger: st });
        const s2 = new SplitText(hi, { type: 'words,chars', wordsClass: 'w', aria: 'auto' }); splits.push(s2);
        gsap.from(s2.chars, { yPercent: 115, rotate: 5, duration: .8, stagger: .025, ease: 'expo.out', scrollTrigger: { trigger: hi, start: 'top 84%', toggleActions: TA } });
        gsap.from('.more-x', { y: 50, opacity: 0, duration: .8, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.more-x', start: 'top 92%', toggleActions: TA } });

        // The three tools glide in one after another, once their box has opened
        const tools = gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: '.tools', start: 'top 80%', toggleActions: TA } });
        tools.from('.tools em', { opacity: 0, y: 14, duration: .9, stagger: .16 }, .55)
          .from('.t-claude', { y: 34, duration: 1.2 }, .45)
          .set('.px', { opacity: 1 }, .01)
          .from('.px rect', { opacity: 0, scale: .3, transformOrigin: '50% 50%', duration: .7, stagger: { amount: .55, from: 'center' }, ease: 'sine.out' }, .45)
          // the clean official logo takes over from the pixels, so no gaps show
          .from('.t-claude .solid', { opacity: 0, duration: .45, ease: 'sine.out' }, 1.3).from('.arm', { opacity: 0, duration: .45, ease: 'sine.out' }, 1.3)
          .to('.px', { opacity: 0, duration: .2 }, 1.78)
          .call(() => { if (!tools.reversed() && hello && !hello.isActive()) hello.restart(); }, null, 2)
          .from('.t-anti', { y: 46, opacity: 0, duration: 1.3 }, .62)
          .from('.t-gem', { scale: .2, rotate: -140, opacity: 0, duration: 1.4 }, .78);
        gsap.fromTo('.about mark', { '--m': 0 }, { '--m': 1, duration: .8, stagger: .35, ease: 'power3.inOut', scrollTrigger: { trigger: '.about__want', start: 'top 74%', toggleActions: TA } });
        gsap.fromTo('.about .cgpa, .about__photo', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'power2.inOut', scrollTrigger: { trigger: '.about__spread', start: 'top 85%', end: 'top 35%', scrub: .6 } });
      }
      const sky = $('.proj--sky', root);
      if (sky) {
        const sc = { trigger: sky, start: 'top 45%', end: 'top -2%', scrub: .8 };
        gsap.fromTo('.proj--sky .audit', { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 42%)', ease: 'none', scrollTrigger: sc });
        gsap.fromTo('.proj--sky .scan', { left: '100%' }, { left: '42%', ease: 'none', scrollTrigger: sc });
        gsap.fromTo('.proj--sky .proj__art', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: sky, start: 'top bottom', end: 'top top', scrub: true } });
      }

      all('.rows li, .hacks li, .about__f>div, .team li, .roles li, .steps li', (el) => gsap.from(el, { y: 70, opacity: 0, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 94%', toggleActions: TA } }));
      all('.skills dd', (el) => gsap.from(el.children, { y: '1.1em', opacity: 0, duration: .7, stagger: .04, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', toggleActions: TA } }));
      all('[data-count]', (el) => { const o = { v: 0 }, n = +el.dataset.count; gsap.to(o, { v: n, duration: 1.1, ease: 'expo.out', onUpdate: () => { el.textContent = o.v.toFixed(2); }, scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: TA } }); });
      all('.own', (el) => gsap.from(el.children, { clipPath: 'inset(100% 0 0 0)', duration: .9, stagger: .15, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: TA } }));

      // Project pages
      all('.wide img, .pair img, .decide img, .sqlrow img', (el) => gsap.fromTo(el, { scale: .86, y: 90 }, { scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 105%', end: 'top 45%', scrub: .6 } }));
      all('.flow', (el) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 78%', end: innerWidth > 820 ? 'top 28%' : 'bottom 60%', scrub: .6 } });
        $$(':scope>li', el).forEach((li) => { tl.fromTo(li, { '--on': 0 }, { '--on': 1, duration: .4 }).from(li.children, { opacity: 0, y: 18, duration: .4 }, '<').fromTo(li, { '--ln': 0 }, { '--ln': 1, duration: .8, ease: 'none' }); });
      });
      all('.hb i', (el) => gsap.from(el, { scaleX: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: TA } }));
      all('.cols', (el) => { gsap.from($$('i', el), { scaleY: 0, duration: 1, stagger: .09, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 78%', toggleActions: TA } }); });
      all('.stars', (el) => gsap.from(el.children, { scale: 0, duration: .5, stagger: { each: .0016, from: 'random' }, ease: 'back.out(3)', scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: TA } }));
      all('.pips', (el) => gsap.from(el.children, { scale: 0, y: -60, duration: .6, stagger: { amount: .7, from: 'random' }, ease: 'back.out(2)', scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: TA } }));
      all('.badge b', (el) => gsap.from(el, { scale: 0, rotate: -120, duration: .9, ease: 'back.out(1.6)', scrollTrigger: { trigger: el, start: 'top 92%', toggleActions: TA } }));
      all('.plant, .lock', (el) => gsap.from(el.children, { scale: 0, duration: .5, stagger: .08, ease: 'back.out(2)', scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: TA } }));
      all('.removes li', (el) => gsap.fromTo(el, { '--cut': 0 }, { '--cut': 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 70%', end: 'top 42%', scrub: .5 } }));
      all('.next b', (el) => gsap.from(el, { yPercent: 70, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom bottom', scrub: .5 } }));

      if (root.id === 'home') {
        const track = (trigger, start, end, set) => ScrollTrigger.create({ trigger, start, end, onUpdate: (s) => set(s.progress), onRefresh: (s) => set(s.progress) });
        track(story, 'top top', 'bottom 35%', (v) => { hp = v; dirty = true; });
        track(cardEl, 'top 70%', 'top 8%', (v) => { cp = v; cDirty = true; });
      }
      if (root.id === 'case-ecommerce') ScrollTrigger.create({ trigger: tale, start: 'top 45%', end: 'bottom 115%', onUpdate: (s) => { p = s.progress; tDirty = true; }, onRefresh: (s) => { p = s.progress; tDirty = true; } });
      ScrollTrigger.create({ trigger: bye, start: 'top 70%', end: 'top 8%', scrub: true, onUpdate: (s) => { bt = s.progress; bDirty = true; }, onRefresh: (s) => { bt = s.progress; bDirty = true; } });
    });
  }
  if (calm) addEventListener('scroll', () => { const r = tale.getBoundingClientRect(); p = clamp(-r.top / (r.height - innerHeight)); tDirty = true; }, { passive: true });

  /* ---------- Nav ---------- */
  const nav = $('#nav'); let lastY = 0;
  const paintNav = () => {
    let tone = 'light'; $$('[data-nav]').forEach((s) => { if (s.offsetParent === null) return; const r = s.getBoundingClientRect(); if (r.top <= 32 && r.bottom > 32) tone = s.dataset.nav; });
    // the white and yellow parts of a dark-blue page still need dark text
    $$('.case:not([hidden]) :is(.try,.next,.decide)').forEach((s) => { const r = s.getBoundingClientRect(); if (r.top <= 32 && r.bottom > 32) tone = /rgb\((\d+), (\d+), (\d+)/.exec(getComputedStyle(s).backgroundColor).slice(1).reduce((a, v, i) => a + v * [.3, .59, .11][i], 0) > 150 ? 'dark' : 'light'; });
    nav.classList.toggle('dark', tone === 'dark');
    const y = scrollY; if (Math.abs(y - lastY) > 6) { nav.classList.toggle('up', y > lastY && y > innerHeight * .5); lastY = y; }
  };
  addEventListener('scroll', paintNav, { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('up'));

  /* ---------- Pages and the transition between them ---------- */
  const home = $('#home'), cases = {}; $$('.case').forEach((c) => { cases[c.id.slice(5)] = c; });
  const wipe = $('.wipe'), wipeT = $('.wipe span'); let homeY = 0, current = 'home', busy = false, queued = null;
  const view = (h) => cases[h] ? h : 'home';
  function show(v, hash) {
    if (current === 'home' && v !== 'home') homeY = scrollY;
    home.hidden = v !== 'home'; Object.entries(cases).forEach(([k, c]) => { c.hidden = k !== v; });
    const was = current; current = v; document.title = v === 'home' ? 'Samarth Nakate, Data Analyst' : cases[v].dataset.title + ', Samarth Nakate';
    // Canvases can only be measured while their page is showing
    if (v === 'home') { buildHero(); buildCard(); } else if (v === 'ecommerce') buildTale();
    motion(v === 'home' ? home : cases[v]); if (lenis) lenis.resize(); ScrollTrigger.refresh();
    const el = hash && !cases[hash] && document.getElementById(hash);
    jump(v !== 'home' ? 0 : el && hash !== 'top' ? el.getBoundingClientRect().top + scrollY : was !== 'home' && !hash ? homeY : 0);
    ScrollTrigger.update(); paintNav(); nav.classList.remove('up');
    if (v !== 'home') { const h = $('h1', cases[v]); h.tabIndex = -1; h.focus({ preventScroll: true }); h.style.outline = 'none'; }
  }
  function enter(v) {
    if (calm || v === 'home') return;
    const c = cases[v], h = $('h1', c), s = new SplitText(h, { type: 'words,chars', wordsClass: 'w', aria: 'auto' }); splits.push(s);
    gsap.fromTo(h, { fontStretch: '62%' }, { fontStretch: '125%', duration: 1.3, ease: 'expo.out' });
    gsap.from(s.chars, { yPercent: 115, duration: 1, stagger: .04, ease: 'expo.out' });
    gsap.from($$('.lead,.facts>div,.top>.btn,.top>.btns', c), { y: 50, opacity: 0, duration: .9, stagger: .07, delay: .2, ease: 'expo.out' });
  }
  function go(hash) {
    const v = view(hash);
    if (busy) { queued = hash; return; }
    if (v === current) { const el = document.getElementById(hash || 'top'); if (v === 'home' && el) { const y = hash === 'top' || !hash ? 0 : el.getBoundingClientRect().top + scrollY; lenis ? lenis.scrollTo(y, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) }) : scrollTo(0, y); } return; }
    if (calm) { show(v, hash); return; }
    busy = true; if (lenis) lenis.stop();
    const c = cases[v]; wipe.style.setProperty('--c', c ? c.dataset.bg : '#2563EB'); wipe.style.setProperty('--k', c ? getComputedStyle(document.documentElement) && ({ mirai: '#D9541E', ecommerce: '#09090B', yori: '#F0A074', truesky: '#FFD83D' })[v] : '#fff');
    wipeT.textContent = c ? c.dataset.title : 'Samarth';
    gsap.timeline({ onComplete: () => { busy = false; gsap.set(wipe, { visibility: 'hidden' }); if (queued !== null) { const q = queued; queued = null; go(q); } } })
      .set(wipe, { visibility: 'visible' })
      .fromTo(wipe, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: .6, ease: 'expo.inOut' })
      .fromTo(wipeT, { fontStretch: '62%', yPercent: 60 }, { fontStretch: '125%', yPercent: 0, duration: .7, ease: 'expo.out' }, '-=.28')
      .add(() => { show(v, hash); if (lenis) lenis.start(); })
      .to(wipeT, { yPercent: -70, opacity: 0, duration: .35, ease: 'power3.in' })
      .add(() => enter(v))
      .to(wipe, { clipPath: 'inset(0 0 100% 0)', duration: .6, ease: 'expo.inOut' }, '-=.1')
      .set(wipeT, { opacity: 1 });
  }
  const contactLink = (h) => h === 'contact';
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return;
    const h = a.getAttribute('href').slice(1); e.preventDefault();
    if (contactLink(h)) { const y = bye.getBoundingClientRect().top + scrollY; lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo(0, y); return; }
    if (h === 'top' && current !== 'home' && a.closest('.contact__l')) { lenis ? lenis.scrollTo(0) : scrollTo(0, 0); return; }
    if (location.hash.slice(1) !== h) try { history.pushState(null, '', '#' + h); } catch (err) { /* sandboxed preview */ }
    go(h);
  });
  addEventListener('popstate', () => go(location.hash.slice(1)));

  /* ---------- Yori: the 25% rule ---------- */
  const pay = $('#pay'), AVG = 45000;
  const rule = () => {
    const v = +pay.value, d = (v - AVG) / AVG * 100, held = Math.abs(d) >= 25;
    $('#payOut').textContent = '₹' + v.toLocaleString('en-IN'); $('#dev').textContent = (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(Math.round(d)) + '%';
    const st = $('#state'), n = held ? 'Held' : 'Cleared';
    if (st.textContent !== n) { st.textContent = n; $('#verdict').classList.toggle('ok', !held); if (!calm) gsap.fromTo(st, { scale: 1.5, transformOrigin: '0 100%' }, { scale: 1, duration: .5, ease: 'back.out(2.4)' }); }
  };
  pay.addEventListener('input', rule); rule();

  /* ---------- TrueSky: drag to compare ---------- */
  const cmp = $('.cmp'); $('input', cmp).addEventListener('input', (e) => cmp.style.setProperty('--x', e.target.value + '%'));
  $('#stars').innerHTML = Array.from({ length: 561 }, (_, i) => `<i${[97, 288, 460].includes(i) ? ' class="f"' : ''}></i>`).join('');

  /* ---------- LeetCode dots ---------- */
  $$('[data-dots]').forEach((li) => li.insertAdjacentHTML('beforeend', '<div class="pips" aria-hidden="true">' + '<i></i>'.repeat(+li.dataset.dots) + '</div>'));

  /* ---------- AI tools react to the pointer (or a tap) ---------- */
  // Hover moves the wrapper and scrolling moves the logo inside it, so the two never fight
  if (!calm) {
    const ico = $$('.tools .ico'), soft = { ease: 'sine.inOut' };
    const moves = [
      // Claude Code: stays upright, a soft hop with a blink
      gsap.timeline({ paused: true, defaults: soft })
        .to(ico[0], { scaleY: .93, scaleX: 1.04, duration: .16 })
        .to(ico[0], { y: -13, scaleY: 1.03, scaleX: .985, duration: .34, ease: 'sine.out' })
        .to('.lids', { opacity: 1, duration: .12, repeat: 1, yoyo: true }, '<.08')
        .to(ico[0], { y: 0, scaleY: 1, scaleX: 1, duration: .34, ease: 'sine.in' })
        .to(ico[0], { scaleY: .95, scaleX: 1.03, duration: .12, ease: 'sine.out' })
        .to(ico[0], { scaleY: 1, scaleX: 1, duration: .4 })
        // it says hi: the arm waves twice while the bubble is up
        .fromTo('.hi', { scale: 0 }, { scale: 1, duration: .5, ease: 'back.out(1.8)' }, .3)
        .to('.arm', { y: -5.9, duration: .3, ease: 'sine.out' }, .3)
        .to('.arm', { y: -2, duration: .22, repeat: 3, yoyo: true }, .6)
        .to('.arm', { y: 0, duration: .4 }, 1.5)
        .to('.hi', { scale: 0, duration: .35, ease: 'power2.in' }, 2.1),
      // Antigravity: floats up and drifts back
      gsap.timeline({ paused: true, defaults: soft })
        .to(ico[1], { y: -24, duration: .75 }).to(ico[1], { y: 0, duration: .95 }),
      // Gemini: one slow turn, breathing out and in
      gsap.timeline({ paused: true, defaults: soft })
        .to(ico[2], { rotate: 360, duration: 1.4, ease: 'power2.inOut', transformOrigin: '50% 50%' }, 0)
        .to(ico[2], { scale: 1.16, duration: .7 }, 0).to(ico[2], { scale: 1, duration: .7 }, .7)
    ];
    hello = moves[0];
    moves.forEach((t, i) => ico[i].closest('li').addEventListener('pointerenter', () => { if (!t.isActive()) t.restart(); }));
  }

  /* ---------- Magnetic button (skill preset 3) ---------- */
  if (!calm && matchMedia('(hover:hover)').matches) $$('.magnetic').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: .5, ease: 'elastic.out(1,.4)' }), y = gsap.quickTo(el, 'y', { duration: .5, ease: 'elastic.out(1,.4)' });
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .3); y((e.clientY - r.top - r.height / 2) * .3); });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  });

  /* ---------- Start ---------- */
  async function start() {
    try { const f = new FontFace('Archivo Wide', 'url(assets/fonts/archivo.woff2)', { weight: '100 900', stretch: '62% 125%' }); await f.load(); document.fonts.add(f); await document.fonts.load('900 100px Archivo'); } catch (e) { /* falls back to Arial Black */ }
    buildBye();
    const h = location.hash.slice(1); show(view(h), h);
    if (cases[h]) { clock = END; enter(h); } else if (calm || h || scrollY > 10) clock = END; else {
      // Play the opening. Scrolling, tapping or any key skips to the finished name.
      const root = document.documentElement, o = { s: 0 }, skips = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
      const done = () => { tw.kill(); clock = END; dirty = true; root.classList.remove('opening'); skips.forEach((n) => removeEventListener(n, done)); };
      root.classList.add('opening');
      const tw = gsap.to(o, { s: END, duration: END, ease: 'none', delay: .1, onUpdate: () => { clock = o.s; dirty = true; if (clock > 2.3) root.classList.remove('opening'); }, onComplete: done });
      skips.forEach((n) => addEventListener(n, done, { passive: true }));
    }
    let w = innerWidth, ht = innerHeight, tm;
    addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(() => { if (innerWidth === w && Math.abs(innerHeight - ht) < 120) return; w = innerWidth; ht = innerHeight; if (current === 'home') { buildHero(); buildCard(); } else if (current === 'ecommerce') buildTale(); buildBye(); ScrollTrigger.refresh(); }, 180); });
  }
  start();
})();
