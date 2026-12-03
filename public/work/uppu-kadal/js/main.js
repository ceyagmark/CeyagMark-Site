(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* ---------- layered film: real cut-out layers moved by GSAP, labels follow the real positions ----------
     All coordinates are percent of the stage (the stage always has the photo's aspect ratio, cropped like object-fit: cover). */
  var CFG = {
    land: { // 16:9
      pot: [50, 66], zoom: [1.5, -3.5],
      // name, image, width %, rest-in-pot offset, spread A (act 2 start), spread B (act 2 end), label offset
      items: [
        { k: 'crab',    t: 'Lagoon crab',  w: 22, a: [46, 42], b: [44, 38], lo: [0, -17] },
        { k: 'chilli',  t: 'Red chilli',   w: 9,  a: [30, 42], b: [26, 38], lo: [-12, -6] },
        { k: 'leaves',  t: 'Curry leaves', w: 11, a: [64, 34], b: [68, 31], lo: [12, -9] },
        { k: 'drum',    t: 'Drumstick',    w: 9,  a: [34, 55], b: [30, 58], lo: [-12, 4] },
        { k: 'tamarind',t: 'Tamarind',     w: 8,  a: [58, 54], b: [62, 57], lo: [12, 6] },
        { k: 'coconut', t: 'Coconut milk', w: 14, a: [68, 47], b: [72, 44], lo: [10, -6] }
      ]
    },
    port: { // 9:16
      pot: [49.5, 73], zoom: [1.4, -10],
      items: [
        { k: 'crab',    t: 'Lagoon crab',  w: 52, a: [50, 40], b: [50, 34], lo: [0, -14] },
        { k: 'chilli',  t: 'Red chilli',   w: 22, a: [30, 48], b: [28, 44], lo: [4, -7] },
        { k: 'leaves',  t: 'Curry leaves', w: 26, a: [68, 47], b: [70, 43], lo: [-4, -9] },
        { k: 'drum',    t: 'Drumstick',    w: 22, a: [26, 58], b: [20, 62], lo: [2, 6] },
        { k: 'tamarind',t: 'Tamarind',     w: 20, a: [74, 58], b: [80, 62], lo: [-2, 6] },
        { k: 'coconut', t: 'Coconut milk', w: 32, a: [64, 52], b: [70, 50], lo: [0, -9] }
      ]
    }
  };
  var mq = window.matchMedia('(orientation: portrait)');
  var ings = $('#ings'), leaders = $('#leaders'), labelsEl = $('#labels');
  var bgServed = $('#bgServed'), bgEmpty = $('#bgEmpty');
  var acts = [$('#act1'), $('#act2'), $('#act3')];
  var B = [0, 0.33, 0.66, 1];
  var items = [], P = [], cfg;
  var NS = 'http://www.w3.org/2000/svg';

  function build() {
    cfg = mq.matches ? CFG.port : CFG.land;
    bgEmpty.src = mq.matches ? bgEmpty.dataset.port : bgEmpty.dataset.land; // loaded after first paint so it never competes with the served photo
    ings.innerHTML = ''; leaders.innerHTML = ''; labelsEl.innerHTML = '';
    items = []; P = [];
    cfg.items.forEach(function (it) {
      var img = new Image(); img.className = 'ing'; img.alt = ''; img.decoding = 'async';
      img.src = '/work/uppu-kadal/assets/layers/' + it.k + '.webp'; img.style.width = it.w + '%';
      ings.appendChild(img);
      var li = document.createElement('li'); li.textContent = it.t; labelsEl.appendChild(li);
      var ln = document.createElementNS(NS, 'line'), dt = document.createElementNS(NS, 'circle'); dt.setAttribute('r', '0.7');
      leaders.appendChild(ln); leaders.appendChild(dt);
      items.push({ img: img, li: li, ln: ln, dt: dt, c: it });
      P.push({ x: cfg.pot[0], y: cfg.pot[1], s: 0.3, r: 0, o: 0, lab: 0 });
    });
  }

  function render() {
    items.forEach(function (it, i) {
      var p = P[i];
      it.img.style.opacity = p.o;
      it.img.style.transform = 'translate(-50%,-50%) translate(' + (p.x) + 'cqw,' + (p.y) + 'cqh) scale(' + p.s + ') rotate(' + p.r + 'deg)';
      var lx = p.x + it.c.lo[0], ly = p.y + it.c.lo[1];
      it.li.style.left = lx + '%'; it.li.style.top = ly + '%'; it.li.style.opacity = p.lab;
      it.ln.setAttribute('x1', lx); it.ln.setAttribute('y1', ly); it.ln.setAttribute('x2', p.x); it.ln.setAttribute('y2', p.y);
      it.ln.style.opacity = p.lab; it.dt.setAttribute('cx', p.x); it.dt.setAttribute('cy', p.y); it.dt.style.opacity = p.lab;
    });
  }

  function timeline() {
    var tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: render, paused: true });
    var px = cfg.pot[0], py = cfg.pot[1];
    var Z = cfg.zoom;
    gsap.set('#world', { transformOrigin: '50% 100%' });
    tl.fromTo('#world', { scale: Z[0], yPercent: Z[1] }, { scale: 1, yPercent: 0, duration: 0.13, ease: 'power2.inOut' }, 0.02); // camera pulls back as the pot opens
    tl.fromTo(['#steam', bgServed], { opacity: 1 }, { opacity: 0, duration: 0.1 }, 0.02);           // served photo fades to empty pot
    cfg.items.forEach(function (it, i) {
      var p = P[i], isCrab = i === 0, t0 = isCrab ? 0.02 : 0.16;
      // lift / burst out of the pot mouth to spread A
      tl.fromTo(p, { x: px, y: py, s: isCrab ? 0.9 : 0.3, o: 0, r: 0 },
        { x: it.a[0], y: it.a[1], s: 1, o: 1, r: (i % 2 ? -8 : 8), duration: isCrab ? 0.3 : 0.17, ease: 'power2.out' }, t0);
      // drift apart across act 2
      tl.to(p, { x: it.b[0], y: it.b[1], r: (i % 2 ? 10 : -10), duration: 0.33, ease: 'sine.inOut' }, 0.33);
      // labels in and out
      tl.fromTo(p, { lab: 0 }, { lab: 1, duration: 0.05 }, 0.37 + i * 0.012);
      tl.to(p, { lab: 0, duration: 0.04 }, 0.61);
      // spiral back into the pot: custom param drives a shrinking radius with rotation
      var sp = { t: 0 }, ox = it.b[0], oy = it.b[1], turns = 1.25 + i * 0.12, a0 = Math.atan2(oy - py, ox - px), r0 = Math.hypot(ox - px, (oy - py) * 0.8);
      tl.to(sp, { t: 1, duration: 0.27, ease: 'power2.in', onUpdate: function () {
        var k = sp.t, a = a0 + k * turns * Math.PI * 2, rr = r0 * (1 - k);
        p.x = px + Math.cos(a) * rr; p.y = py + Math.sin(a) * rr * 0.8; p.s = 1 - 0.65 * k; p.r += 6; p.o = k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1;
      } }, 0.68);
    });
    tl.fromTo('#world', { scale: 1, yPercent: 0 }, { scale: Z[0], yPercent: Z[1], duration: 0.14, ease: 'power2.inOut', immediateRender: false }, 0.8);
    tl.fromTo(['#steam', bgServed], { opacity: 0 }, { opacity: 1, duration: 0.12, immediateRender: false }, 0.86);          // pot is full again: served photo returns
    return tl;
  }

  function staticRm() {
    document.documentElement.classList.add('rm');
    acts.forEach(function (a) { a.classList.add('on'); });
    var ul = document.createElement('ul'); ul.className = 'static-labels';
    CFG.land.items.forEach(function (it) { var li = document.createElement('li'); li.textContent = it.t; ul.appendChild(li); });
    $('#act2').appendChild(ul);
  }
  /* steam: a light canvas layer over the served photo only */
  var steam = $('#steam'), sctx = steam && steam.getContext('2d'), puffs = [], steamOn = false, raf = 0;
  function steamInit() {
    steam.width = 320; steam.height = mq.matches ? 568 : 180;
    puffs = [];
    for (var i = 0; i < 12; i++) puffs.push({ x: 0, y: 0, a: 0, s: 0, t: Math.random() });
  }
  function steamFrame(ts) {
    raf = 0; if (!steamOn) return;
    var w = steam.width, h = steam.height, ox = w * 0.5, oy = h * (mq.matches ? 0.5 : 0.42);
    sctx.clearRect(0, 0, w, h);
    puffs.forEach(function (p) {
      p.t += 0.0035; if (p.t > 1) { p.t = 0; p.x = (Math.random() - 0.5) * w * 0.28; }
      var k = p.t, x = ox + p.x + Math.sin(k * 6 + p.x) * 7, y = oy - k * h * 0.28, r = (10 + k * 26) * (h / 180 > 1.5 ? 1.6 : 1);
      var g = sctx.createRadialGradient(x, y, 0, x, y, r);
      var al = 0.16 * Math.sin(Math.PI * k);
      g.addColorStop(0, 'rgba(255,255,255,' + al + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
      sctx.fillStyle = g; sctx.beginPath(); sctx.arc(x, y, r, 0, 6.3); sctx.fill();
    });
    raf = requestAnimationFrame(steamFrame);
  }
  function setSteam(on) { if (on && !steamOn) { steamOn = true; if (!raf) raf = requestAnimationFrame(steamFrame); } else if (!on) { steamOn = false; } }
  function setActs(p) {
    var idx = p < B[1] ? 0 : (p < B[2] ? 1 : 2);
    acts.forEach(function (a, i) { a.classList.toggle('on', i === idx); });
  }

  if (reduce || !window.matchMedia) {
    staticRm();
  } else {
    window.addEventListener('load', function () {
      if (!window.gsap || !window.ScrollTrigger) { staticRm(); return; }
      gsap.registerPlugin(ScrollTrigger);
      var st;
      function init() {
        if (st) { st.kill(); }
        build(); steamInit(); var tl = timeline(); render(); setActs(0);
        st = ScrollTrigger.create({ trigger: '#film', start: 'top top', end: 'bottom bottom', scrub: 0.6, animation: tl,
          onUpdate: function (s) { setActs(s.progress); setSteam(s.progress < 0.08 || s.progress > 0.9); }, onToggle: function (s) { if (!s.isActive) setSteam(false); } });
        setSteam(true);
        $('#act1').classList.add('on');
      }
      init();
      var last = mq.matches;
      window.addEventListener('resize', function () { if (mq.matches !== last) { last = mq.matches; init(); } });
    });
  }
})();

(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---------- menu by heat ---------- */
  var fmt = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 });
  var DISHES = [
    { n: 'Jaffna crab curry', d: 'Lagoon crab, roasted curry powder, tamarind, in a clay pot.', h: 5, mp: true, img: 'crab-curry' },
    { n: 'Pepper and garlic crab', d: 'Wok-tossed, black pepper, lots of garlic.', h: 4, mp: true, img: 'pepper-crab' },
    { n: 'Devilled prawns', d: 'Sticky red glaze, onion, green chilli.', h: 3, price: 2650, img: 'devilled-prawns' },
    { n: 'Cuttlefish curry', d: 'Dark Jaffna gravy, curry leaf, a slow burn.', h: 4, price: 2300, img: 'cuttlefish-curry' },
    { n: 'Seer fish fry', d: 'Thick steak, turmeric crust, lime.', h: 2, price: 2950, img: 'seer-fish' },
    { n: 'Fish cutlets (3)', d: 'Crisp outside, soft and peppery inside.', h: 1, price: 1200, img: 'fish-cutlets' },
    { n: 'Prawn coconut curry', d: 'Mild, creamy, good with rice.', h: 2, price: 2450, img: 'prawn-curry' },
    { n: 'String hoppers with sambol', d: 'Steamed nests, fiery red sambol on the side.', h: 3, price: 1450, img: 'string-hoppers' }
  ];
  var NOTES = ['Mild. Gentle and coconut-rich.', 'Warm. A little tingle.', 'Medium. Proper Jaffna warmth.', 'Hot. You will reach for water.', 'Very hot. Jaffna crab curry heat.'];
  var list = $('#dishes'), heat = $('#heat'), out = $('#heatOut'), note = $('#heatNote');
  DISHES.forEach(function (x) {
    var li = document.createElement('li'); li.className = 'dish'; li.dataset.h = x.h;
    var img = new Image(); img.alt = x.n; img.width = 96; img.height = 96; img.loading = 'lazy';
    img.src = '/work/uppu-kadal/assets/dishes/' + x.img + '.webp';
    var box = document.createElement('div');
    box.innerHTML = '<h3></h3><p class="d"></p><p><span class="chillies" aria-label="Heat ' + x.h + ' of 5">' + '●'.repeat(x.h) + '○'.repeat(5 - x.h) + '</span> <span class="price"></span></p>';
    box.querySelector('h3').textContent = x.n;
    box.querySelector('.d').textContent = x.d;
    box.querySelector('.price').textContent = x.mp ? "Per 500 g, today's price on request" : fmt.format(x.price);
    li.appendChild(img); li.appendChild(box); list.appendChild(li);
  });
  function applyHeat() {
    var v = +heat.value, shown = 0;
    out.textContent = v + ' of 5'; note.textContent = NOTES[v - 1];
    Array.prototype.forEach.call(list.children, function (li) { var ok = +li.dataset.h <= v; li.hidden = !ok; if (ok) shown++; });
    note.textContent = NOTES[v - 1] + ' Showing ' + shown + ' of ' + DISHES.length + ' dishes.';
  }
  heat.addEventListener('input', applyHeat); applyHeat();

  /* ---------- open now (fixed sample hours, Colombo time) ---------- */
  function colomboHour() {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Colombo', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    var h = +p.find(function (x) { return x.type === 'hour'; }).value % 24, m = +p.find(function (x) { return x.type === 'minute'; }).value;
    return h + m / 60;
  }
  var h = colomboHour(), openEl = $('#openNow');
  openEl.textContent = (h >= 18 && h < 23) ? 'Open now, until 11 pm' : 'Opens at 6 pm (sample hours)';

  /* ---------- booking card, one line at a time ---------- */
  var steps = Array.prototype.slice.call(document.querySelectorAll('.step'));
  var si = 0, next = $('#bNext'), back = $('#bBack'), send = $('#bSend'), count = $('#stepCount');
  var dateIn = $('#bDate'); var tm = new Date(); tm.setDate(tm.getDate() + 1);
  dateIn.min = new Date().toISOString().slice(0, 10); dateIn.value = tm.toISOString().slice(0, 10);
  function showStep() {
    steps.forEach(function (s, i) { s.hidden = i !== si; });
    count.textContent = 'Step ' + (si + 1) + ' of ' + steps.length;
    back.hidden = si === 0; next.hidden = si === steps.length - 1;
    var f = steps[si].querySelector('input,select'); if (f && si > 0) f.focus();
    setSendLink();
  }
  function setSendLink() {
    var d = new Date(dateIn.value + 'T12:00:00');
    var ds = isNaN(d) ? dateIn.value : d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    var msg = 'Hi CeyagMark, I tried the Uppu Kadal demo site.\nMy booking: table for ' + $('#bPeople').value + ' on ' + ds + ' at ' + $('#bTime').value + '.' + ($('#bNote').value ? ' Note: ' + $('#bNote').value : '') + '\nI run a restaurant and would like a site like this.\n[WEB-FOOD, Uppu Kadal demo]';
    send.href = 'https://wa.me/94703727895?text=' + encodeURIComponent(msg);
  }
  ['bDate', 'bTime', 'bPeople', 'bNote'].forEach(function (id) { $('#' + id).addEventListener('input', setSendLink); $('#' + id).addEventListener('change', setSendLink); });
  next.addEventListener('click', function () { if (si === 0 && !dateIn.value) { dateIn.focus(); return; } si = Math.min(steps.length - 1, si + 1); showStep(); });
  back.addEventListener('click', function () { si = Math.max(0, si - 1); showStep(); });
  $('#bookForm').addEventListener('submit', function (e) { e.preventDefault(); });
  showStep();

  /* sticky reserve hides while booking card is on screen */
  var sr = $('#stickyReserve');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { sr.style.visibility = e.isIntersecting ? 'hidden' : 'visible'; }); }, { threshold: 0.2 }).observe($('#reserve'));
  }
})();
