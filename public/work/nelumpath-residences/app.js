/* Nelumpath Residences concept. Vanilla JS, no build step. */
(function () {
  "use strict";
  var D = window.NELUM, L = window.NELUM_LOAN;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var portrait = function () { return innerWidth / innerHeight < 1; };
  var state = { floor: 14, unit: null, view: 0 };

  /* ---------- 1. Arrival flight: stills with push, pan and crossfades (no video) ---------- */
  var flight = $("#flight"), frameBox = $("#flightFrames"), cards = [].slice.call(document.querySelectorAll(".card")),
      copy = $(".flight-copy"), bar = $(".flight-progress span");
  // Each shot: file stem, scale start/end, pan x/y start/end (% of frame). Tilt-up shots pan y downwards.
  var SHOTS = [
    // In-between stills (mid-lake, sky garden close) were made in Flow but could not be downloaded (flow-mcp tile menu bug); add them here when fetched.
    { f: "flight-1", s: [1.0, 1.16], x: [0, 0], y: [0, 2] },
    { f: "flight-2", s: [1.04, 1.12], x: [0, -1], y: [-3, 4] },
    { f: "flight-3", s: [1.02, 1.16], x: [0, 0], y: [-3, 5] },
    { f: "flight-4", s: [1.08, 1.0], x: [0, 0], y: [1, 0] }
  ];
  var FADE = 0.35, frames = [frameBox.querySelector(".frame")], framesLoaded = false, target = 0, shown = -1;
  function flightP() {
    var r = flight.getBoundingClientRect(), span = flight.offsetHeight - innerHeight;
    return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
  }
  function loadFrames() {
    if (framesLoaded || reduce) return; framesLoaded = true;
    SHOTS.slice(1).forEach(function (sh, k) {
      var pic = document.createElement("picture"); pic.className = "frame"; pic.dataset.i = k + 1; pic.setAttribute("aria-hidden", "true");
      pic.innerHTML = '<source media="(max-aspect-ratio: 1/1)" srcset="/work/nelumpath-residences/img/' + sh.f + '-916.webp"><img src="/work/nelumpath-residences/img/' + sh.f + '-169.webp" alt="" width="1600" height="893" decoding="async">';
      frameBox.appendChild(pic); frames.push(pic);
    });
    shown = -1;
  }
  function framesAt(p) {
    var n = SHOTS.length, pos = p * n;
    for (var i = 0; i < frames.length; i++) {
      var sh = SHOTS[i], t = pos - i;
      var op = i === 0 ? 1 : Math.min(1, Math.max(0, (t + FADE) / FADE));
      if (op <= 0 || t > 1 + FADE + 0.05) { frames[i].style.opacity = 0; frames[i].style.visibility = "hidden"; continue; }
      var u = Math.min(1, Math.max(0, (t + FADE) / (1 + FADE)));
      var sc = sh.s[0] + (sh.s[1] - sh.s[0]) * u, x = sh.x[0] + (sh.x[1] - sh.x[0]) * u, y = sh.y[0] + (sh.y[1] - sh.y[0]) * u;
      frames[i].style.visibility = "visible"; frames[i].style.opacity = op.toFixed(3);
      frames[i].style.transform = "translate3d(" + x.toFixed(2) + "%," + y.toFixed(2) + "%,0) scale(" + sc.toFixed(4) + ")";
    }
  }
  function cardsAt(p) {
    var last = -1;
    cards.forEach(function (c, i) { if (p >= +c.dataset.at) last = i; });
    var mobile = innerWidth <= 760;
    cards.forEach(function (c, i) { c.classList.toggle("on", mobile ? i === last : i <= last); });
    copy.style.opacity = p < 0.1 ? 1 : Math.max(0, 1 - (p - 0.1) * 8);
    bar.style.width = (p * 100).toFixed(1) + "%";
  }
  function tick() {
    target = flightP();
    var next = shown < 0 ? target : shown + (target - shown) * 0.14;
    if (Math.abs(target - next) < 0.0004) next = target;
    if (next !== shown) { shown = next; framesAt(shown); cardsAt(shown); }
    requestAnimationFrame(tick);
  }
  if (reduce) cards.forEach(function (c) { c.classList.add("on"); });
  else {
    requestAnimationFrame(tick);
    // Extra stills load after first paint so they never compete with the LCP image.
    var kick = function () { loadFrames(); removeEventListener("scroll", kick); removeEventListener("pointerdown", kick); };
    addEventListener("scroll", kick, { passive: true }); addEventListener("pointerdown", kick);
    addEventListener("load", function () { setTimeout(loadFrames, 1500); });
  }

  /* ---------- 2. Tower + unit explorer ---------- */
  var svg = $("#tower"), NS = "http://www.w3.org/2000/svg";
  var floorEls = [];
  var top = 24, fh = (520 - top - 16) / D.floors.length;
  (function drawTower() {
    var crown = document.createElementNS(NS, "path");
    crown.setAttribute("d", "M30 " + (top - 2) + " L80 4 L130 " + (top - 2) + " Z");
    crown.setAttribute("fill", "#d7cdbd"); crown.setAttribute("aria-hidden", "true"); svg.appendChild(crown);
    D.floors.slice().reverse().forEach(function (f, i) {
      var g = document.createElementNS(NS, "g"), y = top + i * fh;
      g.setAttribute("class", "fl " + f.status);
      var rect = document.createElementNS(NS, "rect");
      rect.setAttribute("x", f.status === "garden" ? 22 : 30); rect.setAttribute("y", y.toFixed(1));
      rect.setAttribute("width", f.status === "garden" ? 116 : 100); rect.setAttribute("height", (fh - 1).toFixed(1)); rect.setAttribute("rx", 1.5);
      g.appendChild(rect);
      if (f.floor % 4 === 0 || f.status === "garden") {
        var t = document.createElementNS(NS, "text");
        t.setAttribute("x", 36); t.setAttribute("y", (y + fh * 0.72).toFixed(1)); t.textContent = f.floor;
        g.appendChild(t);
      }
      var avail = f.units.length ? (f.status === "sold" ? "sold" : f.status === "reserved" ? "reserved" : "2 homes available") : f.status === "garden" ? "sky garden, no homes" : "lobby, no homes";
      if (f.units.length) {
        g.setAttribute("role", "button"); g.setAttribute("tabindex", "-1");
        g.setAttribute("aria-label", "Floor " + f.floor + ", " + avail + " (sample)");
        g.setAttribute("aria-pressed", "false");
        g.addEventListener("click", function () { pickFloor(f.floor, true); });
        g.dataset.floor = f.floor; floorEls.push(g);
      } else {
        g.setAttribute("aria-hidden", "true");
        if (f.status === "garden") g.addEventListener("click", function () { $("#garden").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); });
      }
      svg.appendChild(g);
    });
    var base = document.createElementNS(NS, "rect");
    base.setAttribute("x", 10); base.setAttribute("y", 520 - 14); base.setAttribute("width", 140); base.setAttribute("height", 6); base.setAttribute("rx", 3);
    base.setAttribute("fill", "#8a5733"); base.setAttribute("aria-hidden", "true"); svg.appendChild(base);
  })();
  // Keyboard: one tab stop, arrows move floor by floor (roving tabindex).
  svg.addEventListener("keydown", function (e) {
    var i = floorEls.indexOf(document.activeElement); if (i < 0) return;
    var n = null;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") n = Math.max(0, i - 1);
    else if (e.key === "ArrowDown" || e.key === "ArrowLeft") n = Math.min(floorEls.length - 1, i + 1);
    else if (e.key === "Home") n = 0; else if (e.key === "End") n = floorEls.length - 1;
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pickFloor(+document.activeElement.dataset.floor, true); return; }
    if (n !== null) { e.preventDefault(); floorEls[i].tabIndex = -1; floorEls[n].tabIndex = 0; floorEls[n].focus(); pickFloor(+floorEls[n].dataset.floor, false); }
  });

  function floorData(n) { return D.floors[n - 1]; }
  function stepFloor(dir) {
    var n = state.floor;
    do { n += dir; } while (n >= 1 && n <= D.floors.length && !floorData(n).units.length);
    if (n >= 1 && n <= D.floors.length) pickFloor(n);
  }
  $("#floorUp").addEventListener("click", function () { stepFloor(1); });
  $("#floorDown").addEventListener("click", function () { stepFloor(-1); });
  function pickFloor(n, focusTabs) {
    state.floor = n;
    $("#floorNow").textContent = "Floor " + n + " · " + floorData(n).status;
    $("#floorUp").disabled = n >= D.floors.length; $("#floorDown").disabled = n <= 3;
    floorEls.forEach(function (g) { var on = +g.dataset.floor === n; g.setAttribute("aria-pressed", on); g.tabIndex = on ? 0 : -1; });
    var f = floorData(n), tabs = $("#unitTabs"); tabs.innerHTML = "";
    f.units.forEach(function (u, i) {
      var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.setAttribute("role", "radio");
      b.textContent = "Home " + u.code + " · " + D.types[u.type].beds + " bed";
      b.dataset.code = u.code; b.tabIndex = -1;
      b.addEventListener("click", function () { pickUnit(u.code); });
      tabs.appendChild(b);
    });
    var keep = state.unit && f.units.filter(function (u) { return u.type === state.unit.type; })[0];
    pickUnit((keep || f.units[0]).code);
    if (focusTabs) { /* stay on the tower; the panel updates live */ }
  }
  $("#unitTabs").addEventListener("keydown", function (e) {
    var bs = [].slice.call(this.querySelectorAll(".chip")), i = bs.indexOf(document.activeElement); if (i < 0) return;
    if (/Arrow(Right|Down|Left|Up)/.test(e.key)) {
      e.preventDefault(); var n = (i + (/Right|Down/.test(e.key) ? 1 : -1) + bs.length) % bs.length;
      bs[n].focus(); pickUnit(bs[n].dataset.code);
    }
  });
  function unitByCode(code) {
    for (var i = 0; i < D.floors.length; i++) for (var j = 0; j < D.floors[i].units.length; j++)
      if (D.floors[i].units[j].code === code) return Object.assign({ floor: D.floors[i].floor, status: D.floors[i].status }, D.floors[i].units[j]);
    return null;
  }
  function pickUnit(code) {
    var u = unitByCode(code); if (!u) return;
    var typeChanged = !state.unit || state.unit.type !== u.type;
    state.unit = u;
    [].forEach.call(document.querySelectorAll("#unitTabs .chip"), function (b) { var on = b.dataset.code === code; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; });
    var t = D.types[u.type];
    $("#unitFloor").textContent = "Floor " + u.floor + " · " + t.name + " · " + statusWord(u.status);
    $("#unitTitle").textContent = "Home " + u.code;
    $("#unitPrice").innerHTML = L.lkr(u.price) + " <small>(sample)</small>";
    var svc = t.sqft * D.serviceChargePerSqft;
    $("#unitFacts").innerHTML =
      "<dt>Size</dt><dd>" + t.sqft.toLocaleString("en-LK") + " sq ft</dd>" +
      "<dt>Bedrooms</dt><dd>" + t.beds + "</dd><dt>Bathrooms</dt><dd>" + t.baths + "</dd>" +
      "<dt>View</dt><dd>" + u.view + "</dd>" +
      "<dt>Service charge</dt><dd>" + L.lkr(svc) + " a month</dd>" +
      "<dt>Utilities (estimate)</dt><dd>" + L.lkr(D.utilitiesEstimate[u.type]) + " a month</dd>";
    if (typeChanged) setPlanType(u.type);
    calc(); similar(); syncBook();
  }
  function statusWord(s) { return s === "available" ? "available" : s === "reserved" ? "reserved" : "sold"; }

  /* plan: iso -> top-down */
  var plan = $("#plan"), iso = $("#planIso"), topImg = $("#planTop"), turn = $("#turn"),
      roomsSvg = $("#roomsSvg"), tip = $("#roomTip");
  function setPlanType(type) {
    var t = D.types[type];
    iso.src = "/work/nelumpath-residences/img/plan-" + type + "-iso.webp"; iso.alt = t.name + " floor plan in 3D, seen from an angle.";
    topImg.src = "/work/nelumpath-residences/img/plan-" + type + "-top.webp"; topImg.alt = t.name + " floor plan seen from directly above.";
    roomsSvg.innerHTML = "";
    t.rooms.forEach(function (r) {
      if (!r.poly) return;
      var p = document.createElementNS(NS, "polygon");
      p.setAttribute("points", r.poly.map(function (pt) { return pt[0] + "," + (pt[1] * 0.5625); }).join(" "));
      p.setAttribute("class", "room"); p.setAttribute("tabindex", "0"); p.setAttribute("role", "button");
      var label = r.name + ", " + r.sqft + " square feet (sample)";
      p.setAttribute("aria-label", label);
      var on = function () { [].forEach.call(roomsSvg.children, function (c) { c.classList.toggle("on", c === p); }); tip.textContent = r.name + " · " + r.sqft + " sq ft (sample)"; tip.classList.add("on"); };
      var off = function () { p.classList.remove("on"); tip.classList.remove("on"); };
      p.addEventListener("pointerenter", on); p.addEventListener("pointerleave", off);
      p.addEventListener("focus", on); p.addEventListener("blur", off);
      p.addEventListener("click", on);
      roomsSvg.appendChild(p);
    });
    roomsSvg.setAttribute("aria-hidden", state.view < 100);
    setView(state.view, true);
  }
  // Crossfade with a light 3D tilt: the angled render tips back and fades as the flat plan settles in.
  function setView(v) {
    state.view = v; turn.value = v;
    var k = v / 100, e = k * k * (3 - 2 * k);
    iso.style.opacity = (1 - e).toFixed(3);
    iso.style.transform = reduce ? "" : "perspective(1400px) rotateX(" + (e * 28).toFixed(2) + "deg) scale(" + (1 - e * 0.06).toFixed(4) + ")";
    topImg.style.opacity = e.toFixed(3);
    topImg.style.transform = reduce ? "" : "perspective(1400px) rotateX(" + ((1 - e) * -22).toFixed(2) + "deg) scale(" + (0.94 + e * 0.06).toFixed(4) + ")";
    var flat = v >= 100;
    plan.classList.toggle("flat", flat);
    roomsSvg.setAttribute("aria-hidden", !flat);
    [].forEach.call(roomsSvg.children, function (c) { c.setAttribute("tabindex", flat ? "0" : "-1"); });
    $("#viewIso").setAttribute("aria-pressed", v === 0); $("#viewTop").setAttribute("aria-pressed", flat);
  }
  turn.addEventListener("input", function () { setView(+turn.value); });
  function animateTo(v) {
    if (reduce) return setView(v);
    var from = state.view, t0 = performance.now(), dur = 1400;
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      setView(Math.round(from + (v - from) * e));
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  $("#viewIso").addEventListener("click", function () { animateTo(0); });
  $("#viewTop").addEventListener("click", function () { animateTo(100); });

  /* loan calculator */
  var cD = $("#cDeposit"), cY = $("#cYears"), cR = $("#cRate"), cM = $("#cMonthly"), cErr = $("#calcErr");
  function num(el) { var v = parseFloat(String(el.value).replace(/,/g, "")); return isFinite(v) ? v : NaN; }
  function calc() {
    if (!state.unit) return;
    var dep = num(cD), yrs = num(cY), rate = num(cR), errs = [];
    [[cD, dep, 0, 90, "Deposit must be 0 to 90 percent."], [cY, yrs, 1, 30, "Years must be 1 to 30."], [cR, rate, 0, 30, "Rate must be 0 to 30 percent."]].forEach(function (c) {
      var bad = !(c[1] >= c[2] && c[1] <= c[3]); c[0].setAttribute("aria-invalid", bad); if (bad) errs.push(c[4]);
    });
    var price = state.unit.price;
    $("#cDepositOut").textContent = dep >= 0 && dep <= 90 ? L.lkr(price * dep / 100) + " up front, loan " + L.lkr(price * (1 - dep / 100)) : "";
    cErr.textContent = errs.join(" ");
    cM.textContent = errs.length ? "–" : L.lkr(L.monthly(price * (1 - dep / 100), rate, yrs));
  }
  [cD, cY, cR].forEach(function (el) { el.addEventListener("input", calc); });
  $("#calc").addEventListener("submit", function (e) { e.preventDefault(); calc(); });

  /* similar homes */
  function similar() {
    var u = state.unit, list = [];
    D.floors.forEach(function (f) {
      if (f.status !== "available" && f.status !== "reserved") return;
      f.units.forEach(function (x) { if (x.type === u.type && x.code !== u.code) list.push(Object.assign({ floor: f.floor, status: f.status }, x)); });
    });
    list.sort(function (a, b) { return (a.status === "available" ? 0 : 50) + Math.abs(a.floor - u.floor) - ((b.status === "available" ? 0 : 50) + Math.abs(b.floor - u.floor)); });
    var ul = $("#similar"); ul.innerHTML = "";
    list.slice(0, 3).forEach(function (x, i) {
      var li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.className = "sim";
      var thumb = ["/work/nelumpath-residences/img/sim-1.webp", "/work/nelumpath-residences/img/sim-2.webp", "/work/nelumpath-residences/img/sim-3.webp"][i];
      b.innerHTML = '<img src="' + thumb + '" alt="" width="192" height="144" loading="lazy" decoding="async"><div><b>Home ' + x.code + '</b><span>Floor ' + x.floor + " · " + D.types[x.type].beds + " bed · " + L.lkrShort(x.price) + " (sample)</span></div>";
      b.setAttribute("aria-label", "Open home " + x.code + ", floor " + x.floor + ", " + L.lkr(x.price) + " sample price");
      b.addEventListener("click", function () { pickFloor(x.floor); pickUnit(x.code); $("#explore").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); });
      li.appendChild(b); ul.appendChild(li);
    });
  }

  /* ---------- 3. Bare or furnished brush ---------- */
  var rv = $("#reveal"), cv = $("#revealCanvas"), ctx = cv.getContext("2d"), furn = new Image(), mask = document.createElement("canvas"), mctx = mask.getContext("2d");
  var rvRange = $("#revealRange"), rvToggle = $("#revealToggle"), wipe = 0, full = false, rvLoaded = false;
  furn.decoding = "async";
  function rvSize() {
    var r = rv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = mask.width = Math.round(r.width * dpr); cv.height = mask.height = Math.round(r.height * dpr);
    mctx.fillStyle = "#000"; drawReveal();
  }
  function drawReveal() {
    if (!rvLoaded) return;
    var w = cv.width, h = cv.height;
    ctx.globalCompositeOperation = "source-over"; ctx.clearRect(0, 0, w, h);
    if (full) { ctx.drawImage(furn, 0, 0, w, h); return; }
    ctx.drawImage(mask, 0, 0);
    if (wipe > 0) { var g = ctx.createLinearGradient(0, 0, w * wipe / 100 + w * .06, 0); g.addColorStop(Math.max(0, 1 - .06 / Math.max(.06, wipe / 100 + .06)), "#000"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w * wipe / 100 + w * .06, h); }
    ctx.globalCompositeOperation = "source-in"; ctx.drawImage(furn, 0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
  }
  var last = null, raf = 0;
  function dab(x, y) {
    var dpr = cv.width / rv.clientWidth, rad = Math.max(40, rv.clientWidth * 0.07) * dpr;
    var pts = last ? Math.ceil(Math.hypot(x - last[0], y - last[1]) / (rad * .3)) : 1;
    for (var i = 1; i <= pts; i++) {
      var px = last ? last[0] + (x - last[0]) * i / pts : x, py = last ? last[1] + (y - last[1]) * i / pts : y;
      var g = mctx.createRadialGradient(px, py, 0, px, py, rad);
      g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(1, "rgba(0,0,0,0)");
      mctx.fillStyle = g; mctx.beginPath(); mctx.arc(px, py, rad, 0, 7); mctx.fill();
    }
    last = [x, y];
    if (!raf) raf = requestAnimationFrame(function () { raf = 0; drawReveal(); });
  }
  function pos(e) { var r = cv.getBoundingClientRect(), s = cv.width / r.width; return [(e.clientX - r.left) * s, (e.clientY - r.top) * s]; }
  var down = false;
  rv.addEventListener("pointerdown", function (e) { down = true; rv.classList.add("touched"); if (e.pointerType !== "mouse") { rv.classList.add("dragging"); rv.setPointerCapture(e.pointerId); } last = null; dab.apply(null, pos(e)); });
  rv.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" || down) { rv.classList.add("touched"); dab.apply(null, pos(e)); } });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (t) { rv.addEventListener(t, function () { down = false; last = null; rv.classList.remove("dragging"); }); });
  rvRange.addEventListener("input", function () { wipe = +rvRange.value; full = false; rvToggle.setAttribute("aria-pressed", "false"); rvToggle.textContent = "Show furnished"; rv.classList.add("touched"); drawReveal(); });
  rvToggle.addEventListener("click", function () {
    full = !full; rvToggle.setAttribute("aria-pressed", full); rvToggle.textContent = full ? "Show bare shell" : "Show furnished";
    rv.classList.add("touched"); drawReveal();
  });
  $("#revealReset").addEventListener("click", function () { full = false; wipe = 0; rvRange.value = 0; mctx.clearRect(0, 0, mask.width, mask.height); rvToggle.setAttribute("aria-pressed", "false"); rvToggle.textContent = "Show furnished"; drawReveal(); });
  var rvIO = new IntersectionObserver(function (en) {
    if (!en[0].isIntersecting) return; rvIO.disconnect();
    furn.onload = function () { rvLoaded = true; rvSize(); };
    furn.src = "/work/nelumpath-residences/img/living-furnished.webp";
  }, { rootMargin: "400px" });
  rvIO.observe(rv);
  addEventListener("resize", function () { if (rvLoaded) { var old = document.createElement("canvas"); old.width = mask.width; old.height = mask.height; old.getContext("2d").drawImage(mask, 0, 0); rvSize(); mctx.drawImage(old, 0, 0, mask.width, mask.height); drawReveal(); } });

  /* ---------- 4. Book a viewing ---------- */
  var bUnit = $("#bUnit"), bDay = $("#bDay");
  D.floors.forEach(function (f) { if (f.status === "available" || f.status === "reserved") f.units.forEach(function (u) { var o = document.createElement("option"); o.value = u.code; o.textContent = "Home " + u.code + " · floor " + f.floor + " · " + D.types[u.type].beds + " bed"; bUnit.appendChild(o); }); });
  var gen = document.createElement("option"); gen.value = "any"; gen.textContent = "Not sure yet, show me a few"; bUnit.insertBefore(gen, bUnit.firstChild);
  var tm = new Date(Date.now() + 864e5), iso8601 = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  bDay.min = iso8601(tm); bDay.value = iso8601(new Date(Date.now() + 3 * 864e5));
  function syncBook() { if (state.unit && [].some.call(bUnit.options, function (o) { return o.value === state.unit.code; })) bUnit.value = state.unit.code; }
  [].forEach.call(document.querySelectorAll("[data-book]"), function (a) { a.addEventListener("click", syncBook); });
  $("#bookForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#bName").value.trim(), err = $("#bookErr"), time = (document.querySelector('input[name="time"]:checked') || {}).value;
    $("#bName").setAttribute("aria-invalid", !name); bDay.setAttribute("aria-invalid", !bDay.value || bDay.value < bDay.min);
    if (!name || !bDay.value || bDay.value < bDay.min) { err.textContent = !name ? "Please add your name." : "Please pick a day from tomorrow on."; (!name ? $("#bName") : bDay).focus(); return; }
    err.textContent = "";
    var unit = bUnit.value === "any" ? "any available home" : "home " + bUnit.value;
    var msg = "Hi CeyagMark, I tried the Nelumpath Residences demo site. I would like to view " + unit + " on " + bDay.value + " (" + time + "). Name: " + name + ".\nI sell or develop property and would like a site like this.\n[WEB-HOME, Nelumpath demo]";
    var url = "https://wa.me/" + D.whatsapp + "?text=" + encodeURIComponent(msg);
    if (window.__navigate) window.__navigate(url); else location.href = url; // hook used by tests only
  });

  pickFloor(state.floor);
  window.__nelum = { state: state, pickFloor: pickFloor, pickUnit: pickUnit, setView: setView };
})();
