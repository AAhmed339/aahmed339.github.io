/* موقع أحمد الجابري: اللغة، قاعة المشاريع، المهارات، المسيرة، التكبير والفيديو */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const data = JSON.parse($('#data').textContent);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  // أجهزة بموارد محدودة أو وضع توفير البيانات: نوقف المؤثرات الثقيلة
  const lite = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2 || (navigator.connection && navigator.connection.saveData);
  if (lite) root.classList.add('lite');
  // صفحة /en/ تقرأ الملفات من المجلد الأعلى
  const base = document.body.dataset.base || '';
  const at = p => /^(https?:|mailto:|tel:|#)/.test(p) ? p : base + p;

  /* اللغة: الرابط أولًا، ثم لغة الصفحة الإنجليزية، ثم آخر اختيار محفوظ */
  const KEY = 'aj-lang', langBtn = $('#lang'), ATTRS = ['aria-label', 'alt', 'href', 'content'];
  let lang = root.lang === 'en' ? 'en' : 'ar';
  const idx = () => lang === 'ar' ? 0 : 1;
  const store = v => { try { if (v) localStorage.setItem(KEY, v); return localStorage.getItem(KEY); } catch (_) { return null; } };
  function paint(next) {
    lang = next; root.lang = next; root.dir = next === 'ar' ? 'rtl' : 'ltr';
    $$('[data-ar]').forEach(n => { n.textContent = n.getAttribute('data-' + next); });
    ATTRS.forEach(a => $$('[data-ar-' + a + ']').forEach(n => {
      const v = n.getAttribute('data-' + next + '-' + a); n.setAttribute(a, a === 'href' ? at(v) : v);
    }));
    langBtn.textContent = next === 'ar' ? 'English' : 'العربية'; langBtn.lang = next === 'ar' ? 'en' : 'ar';
    more.textContent = moreText(); tabs[cur].scrollIntoView && centerTab();
  }
  function setLang(next) {
    store(next);
    const q = new URLSearchParams(location.search), page = document.body.dataset.lang || 'ar';
    next === page ? q.delete('lang') : q.set('lang', next);
    try { history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '') + location.hash); } catch (_) {}
    if (document.startViewTransition && !calm.matches && !lite) document.startViewTransition(() => paint(next)); else paint(next);
  }
  langBtn.addEventListener('click', () => setLang(lang === 'ar' ? 'en' : 'ar'));

  /* القائمة والشريط العلوي */
  const top = $('#top'), menu = $('#menu'), nav = $('#nav');
  const toggleNav = o => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', String(o)); if (o) top.classList.add('solid'); else onScroll(); };
  menu.addEventListener('click', () => toggleNav(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) toggleNav(false); });
  document.addEventListener('click', e => { if (nav.classList.contains('open') && !e.target.closest('#top')) toggleNav(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { toggleNav(false); menu.focus(); } });

  /* حركة الخلفية مع التمرير */
  const par = $$('[data-par]'); let tick = false;
  function onScroll() {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      tick = false; const y = scrollY;
      if (!nav.classList.contains('open')) top.classList.toggle('solid', y > 40);
      if (!calm.matches && !lite && y < innerHeight) par.forEach(n => { n.style.translate = n.classList.contains('me') ? `-50% ${(y * n.dataset.par).toFixed(1)}px` : `0 ${(y * n.dataset.par).toFixed(1)}px`; });
    });
  }
  addEventListener('scroll', onScroll, { passive: true });

  /* ظهور العناوين والخطوط عند الوصول إليها */
  const seen = $$('.rv,.facts,.cat,.ways,.gantt');
  if ('IntersectionObserver' in window && !calm.matches) {
    // العنوان مقصوص قبل ظهوره، لذلك نراقب العنصر الذي يليه أو الحاوية
    const goal = new Map();
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { goal.get(e.target).forEach(n => n.classList.add('in')); io.unobserve(e.target); } }), { threshold: 0, rootMargin: '0px 0px -12% 0px' });
    seen.forEach(n => { const t = n.classList.contains('rv') ? n.nextElementSibling || n.parentElement : n; goal.has(t) ? goal.get(t).push(n) : (goal.set(t, [n]), io.observe(t)); });
  } else seen.forEach(n => n.classList.add('in'));
  const links = new Map($$('#nav a').map(a => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach((a, id) => { a.classList.toggle('on', id === e.target.id); id === e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); }), { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* قاعة المشاريع */
  const stage = $('#stage'), slides = $$('.slide'), tabs = $$('#tabs button'), panels = $$('.panel'), N = slides.length;
  let cur = 0;
  const off = (i, c) => { let d = (i - c + N) % N; if (d > N / 2) d -= N; return d; };
  function place(shift = 0) { slides.forEach((s, i) => { s.style.setProperty('--d', (off(i, cur) + shift).toFixed(3)); }); }
  function centerTab() { const b = tabs[cur], p = b.parentElement; if (p.scrollWidth > p.clientWidth + 2) p.scrollBy({ left: b.getBoundingClientRect().left + b.offsetWidth / 2 - p.getBoundingClientRect().left - p.clientWidth / 2, behavior: calm.matches ? 'auto' : 'smooth' }); }
  function count(panel) {
    if (calm.matches || lite) return;
    $$('.num', panel).forEach(n => {
      const txt = n.dataset.v || (n.dataset.v = n.textContent), m = txt.match(/[\d.,]+/); if (!m) return;
      const end = parseFloat(m[0].replace(/,/g, '')), dec = (m[0].split('.')[1] || '').length, t0 = performance.now(), D = 900;
      const run = n._run = (n._run || 0) + 1;
      (function step(t) {
        if (n._run !== run) return; const k = Math.min(1, Math.max(0, (t - t0) / D)), v = end * (1 - Math.pow(1 - k, 3));
        n.textContent = k < 1 ? txt.replace(m[0], v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })) : txt;
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    });
  }
  function go(i, focus) {
    const was = cur; cur = (i + N) % N; place();
    slides.forEach((s, k) => { const on = k === cur; s.classList.toggle('on', on); s.tabIndex = on ? 0 : -1; s.setAttribute('aria-hidden', String(!on)); });
    tabs.forEach((b, k) => { b.setAttribute('aria-selected', String(k === cur)); b.tabIndex = k === cur ? 0 : -1; });
    panels.forEach((p, k) => p.classList.toggle('on', k === cur));
    if (was !== cur) { count(panels[cur]); centerTab(); }
    if (focus) tabs[cur].focus({ preventScroll: true });
  }
  $('#prev').addEventListener('click', () => go(cur - 1)); $('#next').addEventListener('click', () => go(cur + 1));
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => go(i));
    b.addEventListener('keydown', e => {
      const fwd = root.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight', back = root.dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
      const to = e.key === fwd ? cur + 1 : e.key === back ? cur - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? N - 1 : null;
      if (to !== null) { e.preventDefault(); go(to, true); }
    });
  });
  let sx = null, moved = 0;
  stage.addEventListener('pointerdown', e => { if (e.button || e.target.closest('.ar')) return; sx = e.clientX; moved = 0; });
  addEventListener('pointermove', e => {
    if (sx === null) return; moved = e.clientX - sx;
    if (Math.abs(moved) > 6) { stage.classList.add('drag'); place(moved / slides[0].offsetWidth * 1.5 * (root.dir === 'rtl' ? -1 : 1)); }
  }, { passive: true });
  const drop = e => {
    if (sx === null) return; sx = null; stage.classList.remove('drag');
    const s = root.dir === 'rtl' ? 1 : -1;
    if (e.type === 'pointerup' && Math.abs(moved) > 46) go(cur + Math.sign(moved) * s); else place();
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  slides.forEach((s, i) => s.addEventListener('click', () => { if (Math.abs(moved) > 8) return; i === cur ? openShots(i, 0) : go(i); }));
  function toProject(i) { go(i); $('#projects').scrollIntoView(); }
  $$('[data-go]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); toProject(+a.dataset.go); }));
  $$('[data-zoom]').forEach(b => b.addEventListener('click', () => openShots(+b.dataset.zoom, 0)));
  $$('[data-shot]').forEach(b => b.addEventListener('click', () => { const [i, j] = b.dataset.shot.split(',').map(Number); openShots(i, j); }));

  /* المهارات الإضافية */
  const more = $('#more'), sk = $('#sk');
  function moreText() { const o = sk.classList.contains('all'); return lang === 'ar' ? (o ? 'إخفاء المهارات الإضافية' : 'عرض المهارات الإضافية') : (o ? 'Hide additional skills' : 'Show additional skills'); }
  more.removeAttribute('data-ar'); more.removeAttribute('data-en');
  more.addEventListener('click', () => { const o = sk.classList.toggle('all'); more.setAttribute('aria-expanded', String(o)); more.textContent = moreText(); });

  /* المسيرة */
  const bars = $$('.bar'), stops = $$('.stop');
  function pick(k) { bars.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k))); stops.forEach(s => { if (s.dataset.k !== 'bachelor') s.classList.toggle('on', s.dataset.k === k); }); }
  bars.forEach(b => b.addEventListener('click', () => pick(b.dataset.k)));
  $$('[data-career]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); pick(a.dataset.career); (innerWidth > 900 ? $('#career') : $('#c-' + a.dataset.career)).scrollIntoView(); }));

  /* نافذة التكبير */
  const lb = $('#lb'), box = $('#lb-c'), img = $('#lb-i'), lvl = $('#z-l'), zi = $('#z-in'), zo = $('#z-out');
  let set = [], pos = 0, z = 1, fit = 1;
  function size(keep) {
    const cx = (box.scrollLeft + box.clientWidth / 2) / Math.max(1, box.scrollWidth), cy = (box.scrollTop + box.clientHeight / 2) / Math.max(1, box.scrollHeight);
    img.style.width = Math.round(img.naturalWidth * fit * z) + 'px';
    if (keep) { box.scrollLeft = cx * box.scrollWidth - box.clientWidth / 2; box.scrollTop = cy * box.scrollHeight - box.clientHeight / 2; }
    lvl.textContent = Math.round(z * 100) + '%'; zo.disabled = z <= 1; zi.disabled = z >= 5; box.classList.toggle('big', box.scrollWidth > box.clientWidth + 2 || box.scrollHeight > box.clientHeight + 2);
  }
  function refit() {
    if (!img.naturalWidth || !lb.open) return; const w = box.clientWidth - 16, h = box.clientHeight - 16, full = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    // اللقطات الطويلة تُعرض بعرض الشاشة ثم تُمرَّر للأسفل
    fit = img.naturalHeight / img.naturalWidth > 1.05 && set[pos].tall ? Math.min(w, 1500) / img.naturalWidth : Math.min(full, 1.6); z = 1; size(); box.scrollTo(0, 0);
  }
  function show(i) {
    pos = (i + set.length) % set.length; const s = set[pos];
    $('#lb-t').textContent = s.title[idx()]; $('#lb-d').textContent = s.cap[idx()] + (set.length > 1 ? (lang === 'ar' ? `  (${pos + 1} من ${set.length})` : `  (${pos + 1} of ${set.length})`) : '');
    img.alt = s.title[idx()] + (lang === 'ar' ? '، ' : ', ') + s.cap[idx()]; img.style.width = ''; img.src = at(s.src);
  }
  img.addEventListener('load', refit); addEventListener('resize', () => { if (z === 1) refit(); });
  img.addEventListener('error', () => { if (img.getAttribute('src')) $('#lb-d').textContent = lang === 'ar' ? 'تعذر تحميل الصورة. تحقق من الاتصال ثم أعد المحاولة.' : 'The image did not load. Check your connection and try again.'; });
  function open(list, i) { set = list; lb.classList.toggle('one', set.length < 2); lb.showModal(); root.style.overflow = 'hidden'; show(i); $('#lb-x').focus(); }
  function openShots(i, j) { open(data.projects[i].shots.map(s => ({ src: s[0], title: data.projects[i].t, cap: [s[1], s[2]], tall: s[4] > s[3] })), j); }
  function openCert(i) { open(data.certs.map(c => ({ src: c[0], title: [c[1], c[2]], cap: [c[3], c[4]] })), i); }
  $$('[data-cert]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openCert(+b.dataset.cert); }));
  const zoom = v => { z = Math.min(5, Math.max(1, v)); size(true); };
  zi.addEventListener('click', () => zoom(z + .5)); zo.addEventListener('click', () => zoom(z - .5)); $('#z-fit').addEventListener('click', refit);
  $('#lb-p').addEventListener('click', () => show(pos - 1)); $('#lb-n').addEventListener('click', () => show(pos + 1)); $('#lb-x').addEventListener('click', () => lb.close());
  lb.addEventListener('close', () => { root.style.overflow = ''; img.removeAttribute('src'); });
  lb.addEventListener('keydown', e => {
    const f = root.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight', b = root.dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    if (e.key === '+' || e.key === '=') zoom(z + .5); else if (e.key === '-') zoom(z - .5); else if (z === 1 && set.length > 1 && e.key === f) show(pos + 1); else if (z === 1 && set.length > 1 && e.key === b) show(pos - 1); else return; e.preventDefault();
  });
  let g = null, tapped = 0;
  box.addEventListener('pointerdown', e => { g = { x: e.clientX, y: e.clientY, l: box.scrollLeft, t: box.scrollTop, m: 0, mouse: e.pointerType === 'mouse' }; if (g.mouse) { e.preventDefault(); box.classList.add('gr'); } });
  box.addEventListener('pointermove', e => { if (!g) return; const dx = e.clientX - g.x, dy = e.clientY - g.y; g.m = Math.max(g.m, Math.abs(dx) + Math.abs(dy)); if (g.mouse) { box.scrollLeft = g.l - dx; box.scrollTop = g.t - dy; } });
  addEventListener('pointerup', e => {
    if (!g) return; const s = g; g = null; box.classList.remove('gr'); if (s.m > 8) { const dx = e.clientX - s.x; if (!s.mouse && z === 1 && set.length > 1 && Math.abs(dx) > 60 && Math.abs(e.clientY - s.y) < 50) show(pos + Math.sign(dx) * (root.dir === 'rtl' ? 1 : -1)); return; }
    if (!lb.open || !box.contains(e.target)) return; if (e.target === box) { lb.close(); return; }
    if (s.mouse || Date.now() - tapped < 320) zoom(z > 1 ? 1 : 2.5); tapped = Date.now();
  });

  /* الفيديو */
  const vd = $('#vd'), vid = $('#vd-v'), ve = $('#vd-e');
  $$('[data-video]').forEach(b => b.addEventListener('click', () => {
    ve.hidden = true; $('#vd-t').textContent = data.projects[+b.dataset.i].t[idx()]; $('#vd-a').href = at(b.dataset.video);
    vid.poster = at(b.dataset.poster); vid.src = at(b.dataset.video); vd.showModal(); root.style.overflow = 'hidden'; $('#vd-x').focus(); const p = vid.play(); if (p) p.catch(() => {});
  }));
  vid.addEventListener('error', () => { if (vid.getAttribute('src')) ve.hidden = false; });
  $('#vd-x').addEventListener('click', () => vd.close());
  vd.addEventListener('close', () => { root.style.overflow = ''; vid.pause(); vid.removeAttribute('src'); vid.load(); });

  /* البداية */
  const q = new URLSearchParams(location.search).get('lang');
  const first = q === 'en' || q === 'ar' ? q : (document.body.dataset.lang === 'en' ? 'en' : store() || 'ar');
  const hash = () => { const i = panels.findIndex(p => '#' + p.id === location.hash); if (i >= 0) { go(i); requestAnimationFrame(() => $('#projects').scrollIntoView({ behavior: 'instant' })); } };
  go(0); if (first !== lang) paint(first); hash(); addEventListener('hashchange', hash); addEventListener('load', () => setTimeout(hash, 60)); onScroll();
})();
