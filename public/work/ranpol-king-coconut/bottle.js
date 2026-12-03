// 3D glass bottle drawn in code: lathe glass (Fresnel rim shader), lathe liquid, crimped crown cap, canvas label.
// No model files. Usage: const b = createBottle(canvas, {brand, flavours}); b.setFlavour(i); b.dispose()
import * as THREE from "./vendor/three.module.min.js";

const smooth = (pts, n = 120) => new THREE.SplineCurve(pts.map(p => new THREE.Vector2(p[0], p[1]))).getPoints(n);

function glassMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uTint: { value: new THREE.Color(0xdff5ee) } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); vW = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV; varying vec3 vW; uniform vec3 uTint;
      void main(){
        vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n;
        float f = pow(1. - abs(dot(n, normalize(vV))), 2.6);
        // long vertical studio streaks from two soft strip lights
        float s1 = smoothstep(.80,.97, dot(n, normalize(vec3(-.62,.05,.78))));
        float s2 = smoothstep(.86,.985, dot(n, normalize(vec3(.70,.10,.70))))*.6;
        float rimSoft = smoothstep(.25,.9,f);
        float a = .03 + f*.5 + (s1+s2)*.7;
        vec3 col = mix(uTint, vec3(1.), clamp(s1+s2+f*.5,0.,1.));
        gl_FragColor = vec4(col, clamp(a,0.,.95));
      }`
  });
}

export function drawLabel(ctx, W, H, o) {
  // o: {brand, flavour, accent, ink, paper, fruit (Image|null), tag}
  ctx.fillStyle = o.paper; ctx.fillRect(0, 0, W, H);
  // thin accent bands
  ctx.fillStyle = o.accent; ctx.fillRect(0, 0, W, H * 0.07); ctx.fillRect(0, H * 0.93, W, H * 0.07);
  ctx.textAlign = "center"; ctx.fillStyle = o.ink;
  ctx.font = `700 ${H * 0.17}px "Fraunces", "Instrument Serif", Georgia, serif`;
  ctx.fillText(o.brand, W / 2, H * 0.30);
  ctx.font = `600 ${H * 0.062}px "Outfit", "Hanken Grotesk", Arial, sans-serif`;
  ctx.letterSpacing = `${H * 0.012}px`;
  ctx.fillText("SPARKLING KING COCONUT", W / 2, H * 0.395);
  ctx.letterSpacing = "0px";
  if (o.fruit) {
    const s = H * 0.33, fx = W / 2 - s / 2, fy = H * 0.44;
    ctx.drawImage(o.fruit, fx, fy, s, s);
  }
  ctx.fillStyle = o.accent;
  ctx.font = `700 ${H * 0.10}px "Fraunces", Georgia, serif`;
  ctx.fillText(o.flavour, W / 2, H * 0.90);
  ctx.fillStyle = o.ink; ctx.globalAlpha = 0.7;
  ctx.font = `500 ${H * 0.045}px "Outfit", Arial, sans-serif`;
  ctx.fillText(o.tag || "330 ml", W / 2, H * 0.835);
  ctx.globalAlpha = 1;
}

export function createBottle(canvas, opts) {
  const flavours = opts.flavours;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  let pr = Math.min(window.devicePixelRatio || 1, opts.maxPixelRatio || 2);
  const prMax = pr, prMin = 0.75;
  renderer.setPixelRatio(pr);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
  camera.position.set(0, 2.2, 13.5); camera.lookAt(0, 2.15, 0);

  // environment: a few emissive planes -> PMREM
  const envScene = new THREE.Scene(); envScene.background = new THREE.Color(0x10201c);
  const plane = (w, h, x, y, z, c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); envScene.add(m); };
  plane(1.2, 10, -6, 2, 4, 0xffffff, 9); plane(1, 10, 6, 2, 3, 0xfff1d6, 6); plane(10, 1.5, 0, 8, 0, 0xffffff, 4); plane(8, 8, 0, 2, -8, 0xcfeee4, 1.2);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(envScene, 0.02).texture; pm.dispose();

  const group = new THREE.Group(); scene.add(group);

  // glass
  const outer = smooth([[0.001, 0], [0.50, 0], [0.585, 0.07], [0.605, 0.22], [0.605, 1.95], [0.58, 2.28], [0.49, 2.65], [0.34, 3.05], [0.265, 3.35], [0.255, 3.9], [0.30, 3.97], [0.30, 4.06]], 160);
  const glass = new THREE.Mesh(new THREE.LatheGeometry(outer, 72), glassMaterial()); glass.renderOrder = 3; group.add(glass);

  // liquid
  const inner = smooth([[0.001, 0.09], [0.47, 0.09], [0.55, 0.16], [0.572, 0.28], [0.572, 1.93], [0.55, 2.25], [0.46, 2.6], [0.31, 2.98], [0.235, 3.3], [0.232, 3.52]], 120);
  const liquidMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0, emissive: 0x000000, emissiveIntensity: 0.95, envMapIntensity: 0.18, transparent: true, opacity: 1, toneMapped: false });
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(inner, 64), liquidMat); liquid.renderOrder = 1; group.add(liquid);
  // liquid surface disc
  const surf = new THREE.Mesh(new THREE.CircleGeometry(0.232, 40), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
  surf.rotation.x = -Math.PI / 2; surf.position.y = 3.52; group.add(surf);

  // bubbles (cheap points)
  const NB = 70, bp = new Float32Array(NB * 3), bs = [];
  for (let i = 0; i < NB; i++) { const a = Math.random() * 6.28, r = Math.random() * 0.42; bp[i * 3] = Math.cos(a) * r; bp[i * 3 + 1] = 0.2 + Math.random() * 3; bp[i * 3 + 2] = Math.sin(a) * r; bs.push(0.18 + Math.random() * 0.4); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.BufferAttribute(bp, 3));
  const bubbles = new THREE.Points(bg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.05, transparent: true, opacity: 0.55, depthWrite: false })); bubbles.renderOrder = 2; group.add(bubbles);

  // crown cap
  const capGeo = new THREE.LatheGeometry([new THREE.Vector2(0.001, 4.2), new THREE.Vector2(0.3, 4.2), new THREE.Vector2(0.345, 4.14), new THREE.Vector2(0.345, 4.0), new THREE.Vector2(0.36, 3.96)], 96);
  // crimps: push vertices out by cosine of angle near the skirt
  const pos = capGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); if (y < 4.15) { const a = Math.atan2(z, x), k = 1 + 0.045 * Math.cos(a * 21); pos.setX(i, x * k); pos.setZ(i, z * k); } }
  capGeo.computeVertexNormals();
  const cap = new THREE.Mesh(capGeo, new THREE.MeshStandardMaterial({ color: 0xc9a14a, metalness: 0.95, roughness: 0.28, envMapIntensity: 1.4 })); group.add(cap);

  // label
  const LW = 1024, LH = 640; const lc = document.createElement("canvas"); lc.width = LW; lc.height = LH; const lctx = lc.getContext("2d");
  const ltex = new THREE.CanvasTexture(lc); ltex.colorSpace = THREE.SRGBColorSpace; ltex.anisotropy = 4;
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.612, 0.612, 1.45, 64, 1, true, -1.15, 2.3), new THREE.MeshStandardMaterial({ map: ltex, emissiveMap: ltex, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.7, metalness: 0, side: THREE.FrontSide, envMapIntensity: 0.1, toneMapped: false }));
  label.position.y = 1.15; group.add(label);

  // soft ground shadow
  const sc = document.createElement("canvas"); sc.width = sc.height = 128; const sx = sc.getContext("2d"); const gr = sx.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, "rgba(0,0,0,.55)"); gr.addColorStop(1, "rgba(0,0,0,0)"); sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.02; group.add(shadow);

  let cur = 0, fruitImgs = {}, brand = opts.brand;
  function paintLabel() { const f = flavours[cur]; drawLabel(lctx, LW, LH, { brand, flavour: f.name, accent: f.accent, ink: f.ink || "#10201c", paper: f.paper || "#fbf6ea", fruit: fruitImgs[f.id] || null, tag: opts.tag }); ltex.needsUpdate = true; }
  function setFlavour(i) { cur = i; const f = flavours[i]; liquidMat.color.set(f.liquid); liquidMat.emissive.set(f.liquid); surf.material.color.set(f.liquid); paintLabel(); }
  function setFruit(id, img) { fruitImgs[id] = img; if (flavours[cur].id === id) paintLabel(); }

  // interaction: drag to turn, idle sway, inertia
  let rotY = -0.35, vel = 0, dragging = false, lastX = 0, lastT = 0, idle = !opts.noIdle, tilt = 0;
  const el = opts.dragEl || canvas;
  el.style.touchAction = "pan-y";
  el.addEventListener("pointerdown", e => { dragging = true; lastX = e.clientX; el.setPointerCapture?.(e.pointerId); });
  el.addEventListener("pointermove", e => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; vel = dx * 0.012; rotY += vel; });
  const up = () => { dragging = false; }; el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);

  let w = 0, h = 0;
  function resize() { const r = canvas.getBoundingClientRect(); w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  resize(); const ro = new ResizeObserver(resize); ro.observe(canvas);

  // stats + adaptive pixel ratio
  const stats = { frames: 0, slow: 0, ft: [], pr };
  let last = performance.now(), running = true, raf = 0, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function frame(now) {
    if (!running) return; raf = requestAnimationFrame(frame);
    const dt = now - last; last = now; stats.frames++; if (stats.ft.length < 600) stats.ft.push(dt);
    if (dt > 19.5) { stats.slow++; if (stats.slow > 6 && pr > prMin) { pr = Math.max(prMin, pr - 0.25); renderer.setPixelRatio(pr); stats.slow = 0; stats.pr = pr; } } else if (stats.slow > 0) stats.slow -= 0.2;
    if (!dragging) { rotY += vel; vel *= 0.94; if (idle && !reduce && Math.abs(vel) < 0.002) { rotY += Math.sin(now / 2600) * 0.0016; } }
    group.rotation.y = rotY; group.rotation.z = Math.sin(now / 3300) * 0.012 * (reduce ? 0 : 1);
    const p = bg.attributes.position; if (!reduce) for (let i = 0; i < NB; i++) { let y = p.getY(i) + bs[i] * 0.006; if (y > 3.4) y = 0.2; p.setY(i, y); } p.needsUpdate = true;
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);
  function pause(v) { if (v && running) { running = false; cancelAnimationFrame(raf); } else if (!v && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } }
  setFlavour(0);
  return { setFlavour, setFruit, paintLabel, pause, stats, get rot() { return rotY; }, set rot(v) { rotY = v; }, spin(v) { vel = v; }, set brand(b) { brand = b; paintLabel(); }, dispose() { running = false; cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); } };
}
