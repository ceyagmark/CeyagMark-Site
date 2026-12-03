// Nilolu concept site. Vanilla JS: WebGL hero (hero.js), petal drift, scroll-scrubbed film, product shelf, routine builder.
import { PRODUCTS, INGREDIENTS, WHATSAPP, buildRoutine, lkr } from './products.js';
const $ = s => document.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const portrait = () => innerHeight > innerWidth;

// ---------- hero: start WebGL after first paint so the still image is the LCP ----------
const hero = $('#top');
// The still is the same scene, so the light switches on at the first sign of a person (move, touch, scroll, key)
// or after 7 s, whichever comes first. This keeps Three.js out of the loading window.
let heroStarted = false;
const startHero = () => { if (heroStarted) return; heroStarted = true; evs.forEach(e => removeEventListener(e, startHero)); import('./hero.js').then(m => m.startHero({ host: hero, beamCanvas: $('#beam'), glCanvas: $('#gl'), word: $('#word'), fallback: $('#fb'), reduced })); };
const evs = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'];
evs.forEach(e => addEventListener(e, startHero, { passive: true }));
addEventListener('load', () => setTimeout(startHero, 7000));
window.__startHero = startHero;

// ---------- petal: drifts in a figure eight, passing behind then in front of the word ----------
(function petal() {
  const p = $('#petal'); if (!p) return;
  let raf = 0, vis = true, W = 0, H = 0, s = 140, por = false;
  // read layout once per resize, never inside the frame loop (reading after a transform write forces a reflow)
  const measure = () => { W = hero.clientWidth; H = hero.clientHeight; s = p.clientWidth || 140; por = portrait(); };
  new ResizeObserver(measure).observe(hero);
  function place(t) {
    if (!W) measure();
    const a = t * 0.00011;
    const x = W * (0.5 + 0.40 * Math.sin(a)) - s / 2;
    const y = H * (por ? 0.24 : 0.44) + H * 0.16 * Math.sin(a * 2) - s / 2;
    const rot = Math.sin(a * 1.7) * 28 + a * 40;
    const front = Math.cos(a) > 0; // half the loop in front of the letters and the bottle, half behind
    p.classList.toggle('front', front);
    const sc = front ? 1.08 : 0.86;
    p.style.transform = `translate3d(${x}px,${y}px,0) rotate(${rot}deg) scale(${sc})`;
    p.style.opacity = front ? 1 : 0.92;
  }
  if (reduced) { place(9000); return; }
  const loop = t => { place(t); raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !vis) { vis = true; raf = requestAnimationFrame(loop); } else if (!e.isIntersecting && vis) { vis = false; cancelAnimationFrame(raf); } }).observe(hero);
  raf = requestAnimationFrame(loop);
})();

// ---------- film: scroll scrubs a chained ingredient film; glass cards name each ingredient ----------
(function film() {
  const sec = $('#drop'), vid = $('#film'), cards = $('#cards'), prog = $('#prog');
  const film = INGREDIENTS.filter(i => i.film !== false);
  const ranges = [[0.13, 0.31], [0.37, 0.56], [0.62, 0.81], [0.87, 1.01]];
  film.forEach((ing, i) => {
    const li = document.createElement('li'); li.className = 'card'; li.dataset.i = i;
    li.innerHTML = `<span class="n">${String(i + 1).padStart(2, '0')} / ${String(film.length).padStart(2, '0')}</span><h3>${ing.name}</h3><p class="local">${ing.local}</p><p>${ing.what}</p><p class="in">In: ${ing.in}</p>`;
    cards.appendChild(li);
  });
  const els = [...cards.children], head = sec.querySelector('.drop-head');
  const setStatic = () => { sec.classList.add('static'); vid.removeAttribute('src'); vid.poster = `/work/nilolu-skincare/img/film-end-${portrait() ? 9 : 16}.webp`; vid.style.opacity = .55; els.forEach(e => e.classList.add('on')); };
  if (reduced) { vid.poster = `/work/nilolu-skincare/img/film-start-${portrait() ? 9 : 16}.webp`; setStatic(); return; }
  // Phone (portrait): no video. Nine still keyframes (start, middle, end of each ingredient world) cross-fade
  // while each one pushes in slowly; the drop and the root also sit on a cut-out layer that pushes faster (depth).
  const seq = document.createElement('div'); seq.className = 'seq'; seq.setAttribute('aria-hidden', 'true'); vid.after(seq);
  const K = 9, CUTS = { 0: 'c0', 6: 'c6' }; let layers = null;
  const buildSeq = () => {
    if (layers) return; layers = [];
    for (let k = 0; k < K; k++) {
      const im = new Image(); im.src = `/work/nilolu-skincare/img/seq/k${k}.webp`; im.alt = ''; im.decoding = 'async'; seq.appendChild(im);
      const L = { im, k, cut: null };
      if (CUTS[k]) { const c = new Image(); c.src = `/work/nilolu-skincare/img/seq/${CUTS[k]}.webp`; c.alt = ''; c.className = 'cut'; seq.appendChild(c); L.cut = c; }
      layers.push(L);
    }
  };
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const drawSeq = p => {
    if (!layers) return;
    const f = p * (K - 1);
    for (const L of layers) {
      const d = f - L.k;                           // -1..0 fading in, 0..1 holding then covered by the next one
      const vis = d > -1 && d < 1.05;
      const op = L.k === 0 ? 1 : ss(-0.45, 0, d);    // dwell, then a 0.45-step cross-fade
      const push = 1 + 0.16 * Math.min(1, Math.max(0, (d + 1) / 2));
      L.im.style.opacity = vis ? op : 0;
      L.im.style.transform = `scale(${push.toFixed(4)})`;
      if (L.cut) {
        const cp = 1 + 0.34 * Math.min(1, Math.max(0, (d + 1) / 2));
        L.cut.style.opacity = vis ? op * (1 - ss(0.35, 0.8, d)) : 0;  // subject rushes past the camera
        L.cut.style.transform = `scale(${cp.toFixed(4)})`;
      }
    }
  };
  let src = ''; const pickSrc = () => {
    if (portrait()) { sec.classList.add('seq-on'); buildSeq(); if (src) { src = ''; vid.removeAttribute('src'); vid.load(); } loaded = false; return; }
    sec.classList.remove('seq-on');
    const s = '/work/nilolu-skincare/film/drop-16x9.mp4'; if (s !== src) { src = s; vid.poster = '/work/nilolu-skincare/img/film-start-16.webp'; vid.src = s; vid.load(); }
  };
  let inited = false, loaded = false, dur = 1, target = 0, cur = 0, seeking = false, raf = 0, active = false;
  vid.addEventListener('loadedmetadata', () => { dur = vid.duration || 1; loaded = true; });
  vid.addEventListener('seeked', () => { seeking = false; });
  vid.addEventListener('error', () => { if (!loaded) setStatic(); });
  const progress = () => { const r = sec.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); };
  function tick() {
    raf = requestAnimationFrame(tick);
    target = progress(); cur += (target - cur) * 0.18;
    prog.style.width = (cur * 100).toFixed(1) + '%';
    head.style.opacity = Math.max(0, 1 - cur / 0.08);
    els.forEach((e, i) => e.classList.toggle('on', cur >= ranges[i][0] && cur < ranges[i][1]));
    if (layers && sec.classList.contains('seq-on')) drawSeq(cur);
    if (loaded && !seeking) { const t = Math.min(dur - 0.05, cur * dur); if (Math.abs(t - vid.currentTime) > 0.02) { seeking = true; vid.currentTime = t; } }
  }
  // The section sits just under the fold, so the 600px look-ahead would fire at load. Wait for the first scroll
  // (or a jump link) before fetching the film, so it never competes with the hero.
  let near = false, moved = scrollY > 0;
  const go = () => { if (!near || !moved) return; if (!inited) { inited = true; pickSrc(); } if (!active) { active = true; raf = requestAnimationFrame(tick); } };
  addEventListener('scroll', () => { if (!moved) { moved = true; go(); } }, { passive: true });
  new IntersectionObserver(([e]) => {
    near = e.isIntersecting;
    if (near) go(); else if (active) { active = false; cancelAnimationFrame(raf); }
  }, { rootMargin: '600px 0px' }).observe(sec);
  addEventListener('resize', () => { if (inited) pickSrc(); });
  window.__film = { get p() { return cur; }, get loaded() { return loaded; }, get dur() { return dur; } };
})();

// ---------- shelf ----------
(function shelf() {
  const ul = $('#products');
  ul.innerHTML = Object.values(PRODUCTS).map(p => `<li class="product"><img src="${p.img}" width="640" height="800" loading="lazy" decoding="async" alt="${p.name}, ${p.size}, on a pale glass surface"><div class="body"><h3>${p.name}</h3><p class="meta">${p.size}</p><p class="meta"><strong>Feels:</strong> ${p.texture}.</p><p class="meta"><strong>Smells:</strong> ${p.scent}.</p><p class="meta"><strong>Use:</strong> ${p.how}</p><p class="price">${lkr(p.price)}</p></div></li>`).join('');
})();

// ---------- routine builder ----------
(function routine() {
  const form = $('#quiz'), out = $('#shelves'), total = $('#total'), wa = $('#wa');
  const row = id => { const p = PRODUCTS[id]; return `<li><img src="${p.img}" width="52" height="52" loading="lazy" alt=""><span><span class="nm">${p.name}</span><br><span class="sz">${p.size} · ${lkr(p.price)}</span></span></li>`; };
  function render() {
    const f = new FormData(form); const a = { skin: f.get('skin'), when: f.get('when'), sensitive: f.get('sensitive') };
    const r = buildRoutine(a);
    let html = '';
    if (r.am.length) html += `<div class="shelf-col"><h3>Morning</h3><ol>${r.am.map(row).join('')}</ol></div>`;
    if (r.pm.length) html += `<div class="shelf-col"><h3>Night</h3><ol>${r.pm.map(row).join('')}</ol></div>`;
    if (r.notes.length) html += `<p class="notes">${r.notes.join(' ')}</p>`;
    out.innerHTML = html;
    const set = [...new Set([...r.am, ...r.pm])]; const sum = set.reduce((s, id) => s + PRODUCTS[id].price, 0);
    total.textContent = lkr(sum);
    const lines = ['Hi CeyagMark, I tried the Nilolu demo site. My routine:'];
    const label = { oily: 'oily', dry: 'dry', both: 'both oily and dry' }[a.skin];
    lines.push(`(Skin feels ${label}${a.sensitive === 'yes' ? ', sensitive' : ''})`);
    if (r.am.length) lines.push('Morning: ' + r.am.map((id, i) => `${i + 1}. ${PRODUCTS[id].name}`).join(', '));
    if (r.pm.length) lines.push('Night: ' + r.pm.map((id, i) => `${i + 1}. ${PRODUCTS[id].name}`).join(', '));
    lines.push('Bottles: ' + set.map(id => `${PRODUCTS[id].name} ${PRODUCTS[id].size}`).join('; '));
    lines.push(`Total: ${lkr(sum)}`);
    lines.push('I run a beauty or skincare brand and would like a site like this.');
    lines.push('[WEB-BEAUTY, Nilolu demo]');
    wa.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
    wa.setAttribute('aria-label', `Order on WhatsApp, this routine, total ${lkr(sum)}`);
  }
  // keep the three answers across a reload or a return from WhatsApp
  const KEY = 'nilolu-routine';
  try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const [k, v] of Object.entries(s)) { const el = form.querySelector(`input[name="${k}"][value="${v}"]`); if (el) el.checked = true; } } catch {}
  form.addEventListener('change', () => { render(); try { const f = new FormData(form); localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(f))); } catch {} });
  render();
})();
