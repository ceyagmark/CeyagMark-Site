// Ranpol concept site. Vanilla JS. Hero wipe slider + 3D bottle + scroll film + crate builder.
const R = window.RANPOL;
const $ = (s, r = document) => r.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const fmt = n => "Rs " + Math.round(n).toLocaleString("en-LK");
const ease = (t) => { // slow start, quick middle, long soft settle
  const c = (a, b, c2, d) => t => { let x = t, lo = 0, hi = 1; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; const bx = 3 * (1 - m) * (1 - m) * m * a + 3 * (1 - m) * m * m * c2 + m * m * m; if (bx < x) lo = m; else hi = m; } const m = (lo + hi) / 2; return 3 * (1 - m) * (1 - m) * m * b + 3 * (1 - m) * m * m * d + m * m * m; }; return c(0.7, 0, 0.15, 1)(t); };
let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2200); }

/* ================= HERO ================= */
const hero = $("#hero"), stackB = $("#stackBack"), stackF = $("#stackFront");
const FL = R.flavours;
let cur = 0, busy = false, geo = { FW: 1440, FH: 900, portrait: false, u: 1 };
const slides = []; // {back, front, layers:[{el,f}]}

function mapFruit(f) { // landscape design coords -> current frame coords
  if (!geo.portrait) return { x: f.x, y: f.y, w: f.w };
  const s = f.blur ? 0.62 : 0.66;
  if (f.blur && f.x < 0) return { x: -5, y: 930, w: f.w * s }; // landscape parks it below the text; on phones keep it beside the bottle, above the copy
  return { x: f.x / 1440 * 780 + 10, y: 230 + f.y / 900 * 820, w: f.w * s };
}
function buildSlide(fl, idx) {
  const back = document.createElement("div"); back.className = "slide"; back.style.setProperty("--sbg", fl.bg);
  back.innerHTML = '<div class="fill"></div><div class="frame"></div>';
  const front = document.createElement("div"); front.className = "slide"; front.innerHTML = '<div class="frame"></div>';
  const fb = back.querySelector(".frame"), ff = front.querySelector(".frame");
  const layers = [];
  const word = document.createElement("div"); word.className = "layer wordL"; word.innerHTML = `<div class="word">${fl.word}</div>`; fb.appendChild(word); layers.push({ el: word, f: 0.4 });
  fl.fruit.forEach((f, k) => {
    const L = document.createElement("div"); L.className = "layer";
    const m = mapFruit(f);
    const fr = document.createElement("div"); fr.className = "fr" + (f.blur ? " blur" : ""); fr.dataset.k = k;
    fr.style.cssText = `left:${m.x}px;top:${m.y}px;width:${m.w}px;transform:translate(-50%,-50%) rotate(${f.r}deg)`;
    const bob = document.createElement("div"); bob.className = "bob";
    bob.style.setProperty("--bd", (3.2 + Math.random() * 1.8).toFixed(2) + "s"); bob.style.setProperty("--bdl", (-Math.random() * 4).toFixed(2) + "s");
    const img = new Image(); img.alt = ""; img.decoding = "async"; img.src = `/work/ranpol-king-coconut/img/f-${fl.id}-${f.n}.webp`; img.onerror = () => { fr.style.display = "none"; };
    bob.appendChild(img); fr.appendChild(bob); L.appendChild(fr);
    (f.z === "front" ? ff : fb).appendChild(L); layers.push({ el: L, f: f.d, k });
  });
  return { back, front, layers, wordEl: word.firstChild };
}
function fitWords() {
  slides.forEach(s => { const w = s.wordEl; w.style.fontSize = "300px"; const target = geo.portrait ? 740 : 1330; const sw = w.getBoundingClientRect().width / geo.u; const sz = Math.min(geo.portrait ? 330 : 470, 300 * target / sw); w.style.fontSize = sz + "px"; });
}
function layout() {
  const W = hero.clientWidth, H = hero.clientHeight;
  const portrait = W < 820 || H > W * 1.15;
  const FW = portrait ? 800 : 1440, FH = portrait ? 1400 : 900;
  const u = portrait ? Math.min(W / FW, H * 0.62 / (FH * 0.62)) : Math.min(W / FW, H / FH);
  const changed = portrait !== geo.portrait;
  geo = { FW, FH, portrait, u };
  const cy = portrait ? H * 0.355 : H * 0.5;
  hero.style.setProperty("--u", u); hero.style.setProperty("--fw", FW + "px"); hero.style.setProperty("--fh", FH + "px"); hero.style.setProperty("--cy", cy + "px");
  const bw = portrait ? 460 : 470, bh = portrait ? 990 : 1010;
  const cv = $("#bottle"), st = $("#bottleStill");
  [cv, st].forEach(e => { e.style.top = cy + (portrait ? 10 * u : 8 * u) + "px"; });
  cv.style.width = bw * u + "px"; cv.style.height = bh * u + "px"; st.style.width = bw * u * 0.9 + "px"; st.style.height = "auto";
  if (changed) { slides.forEach(s => s.layers.forEach(l => { if (l.k !== undefined) { const f = FL[slides.indexOf(s)].fruit[l.k]; const m = mapFruit(f); const fr = l.el.firstChild; fr.style.left = m.x + "px"; fr.style.top = m.y + "px"; fr.style.width = m.w + "px"; } })); }
  fitWords();
}
function setText(i) {
  const f = FL[i];
  $("#hName").textContent = f.name; $("#hBlurb").textContent = f.blurb; $("#hEyebrow").textContent = i === 0 ? "Sparkling king coconut" : "King coconut + " + f.short.toLowerCase().replace(" and ", " & ");
  $("#hOrder").href = waLink([[i, R.crateSize]]); $("#hOrder").textContent = `Order ${R.crateSize} ${f.name} on WhatsApp`;
  document.querySelectorAll(".tab").forEach((t, k) => { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
  document.querySelector('meta[name="theme-color"]').content = f.bg;
  hero.style.setProperty("--bg", f.bg);
  $("#bottleStill").src = `/work/ranpol-king-coconut/img/bottle-${f.id}.webp`;
  currentFlavour = i; updateOrderLinks();
}
let bottle = null, currentFlavour = 0, lastInput = 0, turning = false;
function turnBottle(i, dir, dur) {
  if (!bottle) return;
  if (reduce.matches) { bottle.setFlavour(i); return; }
  turning = true; const s = bottle.rot, t0 = performance.now(); let swapped = false;
  (function step(now) { const t = Math.min(1, (now - t0) / dur); bottle.spin(0); bottle.rot = s + dir * Math.PI * 2 * ease(t); if (!swapped && t > 0.45) { bottle.setFlavour(i); swapped = true; } if (t < 1) requestAnimationFrame(step); else turning = false; })(t0);
}
function go(to, dir, user) {
  to = (to + FL.length) % FL.length; if (to === cur || busy) return;
  if (user) lastInput = performance.now();
  dir = dir || 1; busy = true;
  const a = slides[cur], b = slides[to], dur = reduce.matches ? 10 : 980;
  const shift = geo.FW * 0.14;
  [b.back, b.front].forEach(e => { e.style.display = "block"; e.style.zIndex = 2; });
  [a.back, a.front].forEach(e => { e.style.zIndex = 1; });
  const opts = { duration: dur, easing: "linear", fill: "both" };
  const run = (el, kf, o) => el.animate(kf, o);
  const clipFrom = dir > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
  const anims = [];
  [b.back, b.front].forEach(e => anims.push(run(e, [{ clipPath: clipFrom }, { clipPath: "inset(0 0 0 0)" }], { duration: dur, easing: "cubic-bezier(.7,0,.15,1)", fill: "both" })));
  b.layers.forEach(l => anims.push(run(l.el, [{ transform: `translateX(${dir * shift * l.f * 2.2}px)` }, { transform: "translateX(0)" }], { duration: dur, easing: "cubic-bezier(.5,0,.1,1)", fill: "both" })));
  a.layers.forEach(l => anims.push(run(l.el, [{ transform: "translateX(0)" }, { transform: `translateX(${-dir * shift * l.f * 1.6}px)` }], { duration: dur, easing: "cubic-bezier(.5,0,.1,1)", fill: "both" })));
  setText(to); turnBottle(to, dir, dur * 1.05);
  setTimeout(() => {
    anims.forEach(x => x.cancel());
    [a.back, a.front].forEach(e => { e.style.display = "none"; });
    [b.back, b.front].forEach(e => { e.style.zIndex = ""; e.style.clipPath = ""; });
    cur = to; busy = false;
  }, dur + 40);
}
function initHero() {
  FL.forEach((fl, i) => { const s = buildSlide(fl, i); slides.push(s); stackB.appendChild(s.back); stackF.appendChild(s.front); if (i !== 0) { s.back.style.display = "none"; s.front.style.display = "none"; } });
  const tabs = $("#tabs");
  FL.forEach((fl, i) => { const b = document.createElement("button"); b.className = "tab"; b.type = "button"; b.role = "tab"; b.style.setProperty("--c", fl.bg); b.innerHTML = `<i></i><span>${fl.name}</span>`; b.setAttribute("aria-label", fl.name); b.addEventListener("click", () => go(i, i > cur ? 1 : -1, true)); b.addEventListener("keydown", e => { if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1, 1, true); document.querySelectorAll(".tab")[cur]?.focus(); } if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1, -1, true); document.querySelectorAll(".tab")[cur]?.focus(); } }); tabs.appendChild(b); });
  $("#next").addEventListener("click", () => go(cur + 1, 1, true)); $("#prev").addEventListener("click", () => go(cur - 1, -1, true));
  document.addEventListener("keydown", e => { if (e.target.closest("input,textarea,select")) return; const r = hero.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight - 80) return; if (e.key === "ArrowRight") go(cur + 1, 1, true); if (e.key === "ArrowLeft") go(cur - 1, -1, true); });
  let sx = null, sy = 0;
  hero.addEventListener("pointerdown", e => { if (e.target.id === "bottle" || e.target.closest("button,a")) { sx = null; return; } sx = e.clientX; sy = e.clientY; });
  hero.addEventListener("pointerup", e => { if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, true); });
  hero.addEventListener("pointermove", () => { }, { passive: true });
  layout(); new ResizeObserver(() => layout()).observe(hero);
  setText(0);
  // autoplay: 4.8 s per flavour, paused 8 s after any input, off for reduced motion, only while visible
  let vis = true; new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(hero);
  setInterval(() => { if (reduce.matches || !vis || document.hidden || busy || turning) return; if (performance.now() - lastInput < 8000) return; go(cur + 1, 1, false); }, 4800);
  document.fonts?.ready.then(() => fitWords());
}

/* ---- 3D bottle (loaded after first paint) ---- */
async function initBottle() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2") || document.createElement("canvas").getContext("webgl");
    if (!gl) throw new Error("no webgl");
    const dbg = gl.getExtension("WEBGL_debug_renderer_info"); const rn = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "";
    if (/swiftshader|llvmpipe|software|basic render/i.test(rn)) throw new Error("software renderer, keeping the pre-rendered bottle");
    const { createBottle } = await import("./bottle.js");
    const flavours = FL.map(f => ({ id: f.id, name: f.name, accent: f.accent, liquid: f.liquid, paper: "#fbf6ea", ink: "#10201c" }));
    bottle = createBottle($("#bottle"), { brand: R.brand, flavours, tag: "330 ml · sample", maxPixelRatio: 2, dragEl: $("#bottle") });
    bottle.setFlavour(currentFlavour);
    FL.forEach(f => { const im = new Image(); im.onload = () => bottle.setFruit(f.id, im); im.src = `/work/ranpol-king-coconut/img/f-${f.id}-label.webp`; });
    $("#bottle").addEventListener("pointerdown", () => { lastInput = performance.now(); });
    requestAnimationFrame(() => requestAnimationFrame(() => { $("#bottleStill").style.display = "none"; }));
    window.__bottle = bottle;
  } catch (e) { $("#bottle").style.display = "none"; console.warn("3D bottle off:", e.message); }
}

/* ================= WHATSAPP ================= */
function waLink(items) { // items: [[flavourIdx, qty], ...]
  const parts = items.filter(([, q]) => q > 0).map(([i, q]) => `${q} x ${FL[i].name}`);
  const n = items.reduce((a, [, q]) => a + q, 0);
  const msg = `Hi CeyagMark, I tried the Ranpol demo site. My crate: ${parts.join(", ")} (${n} bottles, ${fmt(n * R.price)}).\nI sell food or drinks and would like a site like this.\n[WEB-DRINK, Ranpol demo]`;
  return `https://wa.me/${R.wa}?text=${encodeURIComponent(msg)}`;
}

/* ================= CRATE ================= */
const SLOTS = R.crateSize; let crate = new Array(SLOTS).fill(null);
try { const s = JSON.parse(localStorage.getItem("ranpol-crate") || "null"); if (Array.isArray(s) && s.length === SLOTS && s.every(v => v === null || (Number.isInteger(v) && v >= 0 && v < FL.length))) crate = s; } catch { }
const saveCrate = () => { try { localStorage.setItem("ranpol-crate", JSON.stringify(crate)); } catch { } };
let shownTotal = 0, totalAnim = 0;
function updateOrderLinks() {
  const counts = FL.map((_, i) => crate.filter(v => v === i).length); const n = counts.reduce((a, b) => a + b, 0);
  const crateItems = counts.map((q, i) => [i, q]);
  const link = n ? waLink(crateItems) : waLink([[currentFlavour, R.crateSize]]);
  const wa = $("#waOrder"); if (wa) { wa.href = n ? waLink(crateItems) : "#crate"; wa.setAttribute("aria-disabled", n ? "false" : "true"); wa.textContent = n ? `Order ${n} on WhatsApp` : "Add a bottle to order"; if (n) { wa.target = "_blank"; wa.rel = "noopener"; } }
  const sb = $("#sbOrder"); if (sb) { sb.href = link; sb.target = "_blank"; sb.rel = "noopener"; sb.textContent = n ? "Order on WhatsApp" : `Order ${R.crateSize} ${FL[currentFlavour].name}`; }
  $("#sbN").textContent = n; $("#sbT").textContent = fmt(n * R.price); $("#stickyBar").hidden = false;
}
function renderCrate(anim) {
  const box = $("#crateBox"); box.innerHTML = "";
  crate.forEach((v, i) => {
    const s = document.createElement("button"); s.className = "slot"; s.type = "button"; s.dataset.i = i;
    s.setAttribute("aria-label", v === null ? `Slot ${i + 1}, empty` : `Slot ${i + 1}, ${FL[v].name}. Press to remove`);
    s.innerHTML = `<span class="n">${i + 1}</span>` + (v === null ? "" : `<img src="/work/ranpol-king-coconut/img/bottle-${FL[v].id}.webp" alt="${FL[v].name}">`);
    s.addEventListener("click", () => { if (crate[i] !== null) { crate[i] = null; saveCrate(); renderCrate(); } });
    box.appendChild(s);
  });
  const n = crate.filter(v => v !== null).length;
  $("#tBottles").textContent = `${n} / ${SLOTS}`; $("#crateCount").textContent = n;
  const to = n * R.price; cancelAnimationFrame(totalAnim); const from = shownTotal, t0 = performance.now();
  (function step(now) { const t = Math.min(1, (now - t0) / (reduce.matches ? 1 : 450)); shownTotal = from + (to - from) * (1 - Math.pow(1 - t, 3)); $("#tTotal").textContent = fmt(shownTotal); if (t < 1) totalAnim = requestAnimationFrame(step); else shownTotal = to; })(t0);
  updateOrderLinks();
}
function addToCrate(fi, slot) {
  if (slot === undefined || slot === null) slot = crate.indexOf(null);
  if (slot < 0) { toast("The crate is full. Tap a bottle to take it out."); return false; }
  crate[slot] = fi; saveCrate(); renderCrate(); return true;
}
function initCrate() {
  const shelf = $("#shelf");
  FL.forEach((fl, i) => {
    const li = document.createElement("li"); const b = document.createElement("button"); b.type = "button"; b.style.setProperty("--c", fl.bg); b.dataset.i = i;
    b.innerHTML = `<img src="/work/ranpol-king-coconut/img/bottle-${fl.id}.webp" alt="" width="54" height="76"><span><span class="nm">${fl.name}</span><span class="sm">${fmt(R.price)}</span></span><span class="plus" aria-hidden="true">+</span>`;
    b.setAttribute("aria-label", `${fl.name}, ${fmt(R.price)}, add to crate`);
    li.appendChild(b); shelf.appendChild(li);
    let drag = null;
    b.style.touchAction = "pan-y";
    b.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, on: false, g: null, pid: e.pointerId }; });
    b.addEventListener("pointermove", e => {
      if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on && Math.hypot(dx, dy) > 8 && e.pointerType === "mouse") { drag.on = true; b.setPointerCapture(e.pointerId); const g = document.createElement("img"); g.className = "drag-ghost"; g.src = `/work/ranpol-king-coconut/img/bottle-${fl.id}.webp`; g.alt = ""; document.body.appendChild(g); drag.g = g; }
      if (drag.on) { drag.g.style.left = e.clientX + "px"; drag.g.style.top = e.clientY + "px"; document.querySelectorAll(".slot").forEach(s => s.dataset.over = "false"); const t = document.elementFromPoint(e.clientX, e.clientY)?.closest(".slot"); if (t) t.dataset.over = "true"; }
    });
    const end = e => {
      if (!drag) return; const d = drag; drag = null;
      if (d.on) { d.g.remove(); document.querySelectorAll(".slot").forEach(s => s.dataset.over = "false"); const el = document.elementFromPoint(e.clientX, e.clientY); const t = el?.closest(".slot"); if (t) addToCrate(i, +t.dataset.i); else if (el?.closest(".crate-box")) addToCrate(i); b.dataset.dragged = "1"; setTimeout(() => delete b.dataset.dragged, 50); }
    };
    b.addEventListener("pointerup", end); b.addEventListener("pointercancel", () => { if (drag?.g) drag.g.remove(); drag = null; });
    b.addEventListener("click", () => { if (b.dataset.dragged) return; if (addToCrate(i)) toast(`${fl.name} added`); });
  });
  $("#fillMix").addEventListener("click", () => { crate = Array.from({ length: SLOTS }, (_, k) => k % FL.length); saveCrate(); renderCrate(); });
  $("#clearCrate").addEventListener("click", () => { crate = new Array(SLOTS).fill(null); saveCrate(); renderCrate(); });
  renderCrate();
}

/* ================= SCROLL FILM ================= */
const inside = $("#inside"), vid = $("#filmVideo");
const labels = [];
function initFilm() {
  const headEl = inside.querySelector(".inside-head");
  const facts = $("#facts"); R.inside.forEach(l => { const li = document.createElement("li"); li.textContent = `${l.title}: ${l.note}`; facts.appendChild(li); });
  const lab = $("#filmLabels"), svg = $("#leaders");
  R.inside.forEach((l, k) => {
    const d = document.createElement("div"); d.className = "flabel"; d.innerHTML = `<b>${l.title}</b><span>${l.note}</span>`; d.style.setProperty("--tx", l.side === "l" ? "0" : "-100%"); d.style.textAlign = l.side === "l" ? "left" : "right"; lab.appendChild(d);
    const ln = document.createElementNS("http://www.w3.org/2000/svg", "line"); ln.setAttribute("stroke", "#10201c"); ln.setAttribute("stroke-width", "1.5"); ln.style.opacity = 0; svg.appendChild(ln);
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle"); dot.setAttribute("r", 5); dot.setAttribute("fill", "#10201c"); dot.style.opacity = 0; svg.appendChild(dot);
    labels.push({ l, d, ln, dot });
  });
  const portrait = () => innerWidth < 820 || innerHeight > innerWidth * 1.15;
  let loaded = false, dur = 0, target = 0, curT = 0, seeking = false, ok = true;
  const src = () => portrait() ? "/work/ranpol-king-coconut/film/film-9x16.mp4" : "/work/ranpol-king-coconut/film/film-16x9-v2.mp4";
  function mapPt(fx, fy) { // frame fraction -> screen px with object-fit: cover
    const W = inside.querySelector(".film").clientWidth, H = inside.querySelector(".film").clientHeight; const va = portrait() ? 9 / 16 : 16 / 9; const sc = Math.max(W / va, H); const fw = sc * va, fh = sc; return [(W - fw) / 2 + fx * fw, (H - fh) / 2 + fy * fh];
  }
  function place() {
    labels.forEach(({ l, d, ln, dot }) => { const p = portrait() && l.p ? l.p : l; const [px, py] = mapPt(p.px, p.py), [lx, ly] = mapPt(p.lx, p.ly); const FW = inside.querySelector(".film").clientWidth; const side = p.side || l.side; if (side === "l") { d.style.left = "auto"; d.style.right = (FW - lx + 10) + "px"; d.style.textAlign = "right"; } else { d.style.right = "auto"; d.style.left = (lx + 10) + "px"; d.style.textAlign = "left"; } d.style.setProperty("--tx", "0"); d.style.setProperty("--ty", p.above ? "calc(-100% - 6px)" : "-50%"); d.style.top = ly + "px"; ln.setAttribute("x1", px); ln.setAttribute("y1", py); ln.setAttribute("x2", lx); ln.setAttribute("y2", ly); dot.setAttribute("cx", px); dot.setAttribute("cy", py); });
  }
  // Film bottle ends with a blank cream label. Draw the Ranpol Lime & Ginger label (same art as the 3D bottle) over it, tracked per frame.
  const ART = { l: [[222, [.4516, .5375, .545, .71], 0], [226, [.4469, .5347, .545, .79], .55], [229, [.4445, .534, .55, .808], 1], [232, [.4438, .5333, .553, .8125], 1], [236, [.4438, .5347, .553, .8153], 1]],
    p: [[178.6, [.371, .541, .626, .747], 0], [180, [.371, .541, .626, .747], 1], [187, [.371, .541, .626, .747], 1]] };
  const artEl = $("#filmArt"), artCv = $("#filmArtCv");
  function drawArt() {
    const c = artCv.getContext("2d"), W = 240, H = 350, fl = R.flavours[1]; c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, W, H);
    c.fillStyle = "#f7f1df"; c.fillRect(0, 0, W, H); c.fillStyle = fl.accent; c.fillRect(0, 0, W, 20); c.fillRect(0, H - 20, W, 20);
    c.textAlign = "center"; c.fillStyle = "#10201c"; c.font = '700 40px "Fraunces", Georgia, serif'; c.fillText(R.brand, W / 2, 84);
    c.font = '600 12px "Outfit", Arial, sans-serif'; c.letterSpacing = "2px"; c.fillText("SPARKLING KING COCONUT", W / 2, 106); c.letterSpacing = "0px";
    const im = new Image(); im.onload = () => { c.drawImage(im, W / 2 - 46, 118, 92, 92); }; im.src = "/work/ranpol-king-coconut/img/f-lime-label.webp";
    c.fillStyle = fl.accent; c.font = '700 31px "Fraunces", Georgia, serif'; c.fillText("Lime & Ginger", W / 2, 262);
    c.fillStyle = "#10201c"; c.globalAlpha = .7; c.font = '500 13px "Outfit", Arial, sans-serif'; c.fillText("330 ml · sample", W / 2, 296); c.globalAlpha = 1;
  }
  let artDrawn = false;
  function updateArt(f, force) { // f = video frame number (24 fps)
    const K = portrait() ? ART.p : ART.l; let r, al;
    if (f <= K[0][0]) { r = K[0][1]; al = K[0][2]; } else if (f >= K[K.length - 1][0]) { r = K[K.length - 1][1]; al = K[K.length - 1][2]; } else { let i = 0; while (f > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = (f - a[0]) / (b[0] - a[0]); r = a[1].map((v, j) => v + (b[1][j] - v) * u); al = a[2] + (b[2] - a[2]) * u; }
    if (al <= 0.01) { artEl.style.opacity = 0; return; }
    if (!artDrawn) { artDrawn = true; (document.fonts?.ready || Promise.resolve()).then(drawArt); }
    const [x0, y0] = mapPt(r[0], r[1]), [x1, y1] = mapPt(r[2], r[3]);
    artEl.style.left = x0 + "px"; artEl.style.top = y0 + "px"; artEl.style.width = (x1 - x0) + "px"; artEl.style.height = (y1 - y0) + "px"; artEl.style.opacity = (al * 0.94).toFixed(3);
  }
  function setStatic(why) { ok = false; inside.classList.add("static"); vid.style.display = "none"; const f = $("#film"); f.style.background = `#B6D436 url(/work/ranpol-king-coconut/img/film-end-${portrait() ? "9" : "16"}.webp) center/cover no-repeat`; labels.forEach(({ d, ln, dot }) => { d.style.display = "none"; ln.style.display = "none"; dot.style.display = "none"; }); $("#scrollCue").style.display = "none"; updateArt(portrait() ? 187 : 236); addEventListener("resize", () => updateArt(portrait() ? 187 : 236)); }
  if (reduce.matches) { setStatic("reduced motion"); return; }
  vid.src = src(); vid.poster = `/work/ranpol-king-coconut/img/film-start-${portrait() ? "9" : "16"}.webp`; vid.style.opacity = 1; vid.load();
  vid.addEventListener("loadedmetadata", () => { dur = vid.duration; loaded = true; place(); });
  vid.addEventListener("error", () => { if (!loaded) setStatic("video error"); });
  vid.addEventListener("seeked", () => { seeking = false; });
  addEventListener("resize", place);
  let lastP = -1;
  function tick() {
    if (ok) {
      const r = inside.getBoundingClientRect(); const total = r.height - innerHeight; const p = Math.max(0, Math.min(1, -r.top / total)); target = p;
      curT += (target - curT) * 0.2; if (Math.abs(target - curT) < 0.0005) curT = target;
      if (loaded && !seeking && Math.abs(curT - lastP) > 0.0007 && r.bottom > -50 && r.top < innerHeight + 50) { lastP = curT; const tt = Math.min(dur - 0.04, curT * dur); if (Math.abs(tt - vid.currentTime) > 0.001) { seeking = true; vid.currentTime = tt; setTimeout(() => { seeking = false; }, 250); } }
      labels.forEach(({ l, d, ln, dot }) => { const on = curT >= l.t[0] && curT <= l.t[1]; d.classList.toggle("on", on); ln.style.opacity = on ? 0.8 : 0; dot.style.opacity = on ? 1 : 0; });
      if (loaded) updateArt(vid.currentTime * 24);
      $("#scrollCue").style.opacity = curT < 0.04 ? 1 : 0; headEl.style.opacity = curT < 0.1 ? 1 : 0;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  window.__film = { get p() { return curT; }, get dur() { return dur; }, get loaded() { return loaded; } };
}

/* ================= BOOT ================= */
initHero(); initCrate(); initFilm();
// The 3D bottle is progressive enhancement: the page shows the pre-rendered bottle first and swaps to WebGL on the first touch, key or scroll (or after 7 s idle). Keeps the first seconds light on slow phones.
let bottleStarted = false;
const startBottle = () => { if (bottleStarted) return; bottleStarted = true; ["pointerdown", "keydown", "wheel", "touchstart", "scroll", "pointermove"].forEach(ev => removeEventListener(ev, startBottle)); setTimeout(initBottle, 30); };
const boot = () => { ["pointerdown", "keydown", "wheel", "touchstart", "scroll", "pointermove"].forEach(ev => addEventListener(ev, startBottle, { passive: true })); setTimeout(startBottle, 7000); };
if (document.readyState === "complete") boot(); else addEventListener("load", boot);
window.__fnb = { go, get cur() { return cur; }, get crate() { return crate; }, addToCrate };
