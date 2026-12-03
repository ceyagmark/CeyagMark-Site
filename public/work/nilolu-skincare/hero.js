// Hero: refracting glass dropper bottle (WebGL) + 2D light beam with rainbow fan.
// Method (Halo-style): the page background (gradient + beam + brand word) is drawn to a 2D canvas and
// uploaded as a texture; bottle back faces go to a half-float target (normal + depth); front faces
// refract in, step through the thickness, refract out (TIR -> reflect), sample the background per colour
// channel (dispersion) and apply Beer-Lambert absorption (golden serum below the fill line).
import * as THREE from './vendor/three.module.min.js';

export function startHero(opts) {
  const { host, beamCanvas, glCanvas, word, fallback, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches } = opts;
  const Q = new URLSearchParams(location.search);
  const stats = { fps: 0, pr: 1, webgl: false, frames: 0 };
  window.__hero = { stats };

  // ---------- 2D layers ----------
  const bctx = beamCanvas.getContext('2d');
  const small = document.createElement('canvas'); const sctx = small.getContext('2d');
  const texCanvas = document.createElement('canvas'); const tctx = texCanvas.getContext('2d');
  let W = 1, H = 1, BS = 0.5; // beam canvas scale
  const pointer = { x: 0.2, y: 0.25, has: false, last: 0 }; // normalised 0..1
  let vp = { x: 0.2, y: 0.25 }; // smoothed virtual pointer
  let centre = { x: 0.62, y: 0.52 }; // bottle centre on screen (normalised), updated from projection

  function bgGradient(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, w * 0.4, h);
    g.addColorStop(0, '#eef3f6'); g.addColorStop(0.55, '#dfe8ee'); g.addColorStop(1, '#cfdbe4');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }

  function drawBeam(t) {
    const sw = small.width, sh = small.height;
    sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.clearRect(0, 0, sw, sh);
    sctx.globalCompositeOperation = 'lighter';
    const cx = centre.x * sw, cy = centre.y * sh;
    // light comes from the pointer side
    let dx = vp.x * sw - cx, dy = vp.y * sh - cy; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const R = Math.hypot(sw, sh);
    const sx = cx + dx * R, sy = cy + dy * R;
    // incoming white beam (tapers towards the bottle)
    const nx = -dy, ny = dx; const w0 = sh * 0.018, w1 = sh * 0.008;
    const gIn = sctx.createLinearGradient(sx, sy, cx, cy);
    gIn.addColorStop(0, 'rgba(255,255,255,0)'); gIn.addColorStop(0.55, 'rgba(255,255,255,0.55)'); gIn.addColorStop(1, 'rgba(255,255,255,0.95)');
    sctx.fillStyle = gIn; sctx.beginPath();
    sctx.moveTo(sx + nx * w0, sy + ny * w0); sctx.lineTo(cx + nx * w1, cy + ny * w1); sctx.lineTo(cx - nx * w1, cy - ny * w1); sctx.lineTo(sx - nx * w0, sy - ny * w0); sctx.fill();
    // dispersed fan on the far side
    const base = Math.atan2(-dy, -dx); const spread = 0.46 + 0.03 * Math.sin(t * 0.0007);
    const cols = ['240,60,90', '250,130,50', '245,200,60', '90,200,120', '60,170,240', '90,100,235', '160,90,230'];
    const L = R * 0.9;
    for (let i = 0; i < cols.length; i++) {
      const a0 = base - spread / 2 + (spread * i) / cols.length, a1 = a0 + spread / cols.length * 1.15;
      const g = sctx.createRadialGradient(cx, cy, 0, cx, cy, L);
      g.addColorStop(0, `rgba(${cols[i]},0.0)`); g.addColorStop(0.05, `rgba(${cols[i]},0.6)`); g.addColorStop(0.5, `rgba(${cols[i]},0.22)`); g.addColorStop(1, `rgba(${cols[i]},0)`);
      sctx.fillStyle = g; sctx.beginPath(); sctx.moveTo(cx, cy);
      sctx.lineTo(cx + Math.cos(a0) * L, cy + Math.sin(a0) * L); sctx.lineTo(cx + Math.cos(a1) * L, cy + Math.sin(a1) * L); sctx.fill();
    }
    // glow where the light enters
    const gl = sctx.createRadialGradient(cx, cy, 0, cx, cy, sh * 0.16);
    gl.addColorStop(0, 'rgba(255,248,235,0.7)'); gl.addColorStop(1, 'rgba(255,248,235,0)');
    sctx.fillStyle = gl; sctx.fillRect(cx - sh * 0.2, cy - sh * 0.2, sh * 0.4, sh * 0.4);
    sctx.globalCompositeOperation = 'source-over';

    // composite onto the visible beam canvas: gradient + two blurred copies (bloom)
    const bw = beamCanvas.width, bh = beamCanvas.height;
    bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.globalCompositeOperation = 'source-over'; bctx.filter = 'none';
    bgGradient(bctx, bw, bh);
    bctx.globalCompositeOperation = 'source-over';
    if (Q.has('nobloom')) { bctx.drawImage(small, 0, 0, bw, bh); bctx.globalCompositeOperation = 'source-over'; return; }
    bctx.filter = `blur(${Math.round(bh * 0.02)}px)`; bctx.globalAlpha = 0.9; bctx.drawImage(small, 0, 0, bw, bh);
    bctx.filter = `blur(${Math.max(1, Math.round(bh * 0.004))}px)`; bctx.globalAlpha = 0.6; bctx.drawImage(small, 0, 0, bw, bh);
    bctx.filter = 'none'; bctx.globalAlpha = 1; bctx.globalCompositeOperation = 'source-over';
  }

  function drawWord() {
    // the brand word as the glass sees it (static; redrawn on resize only)
    tctx.setTransform(1, 0, 0, 1, 0, 0); tctx.clearRect(0, 0, texCanvas.width, texCanvas.height);
    if (!word) return;
    const hr = host.getBoundingClientRect(), r = word.getBoundingClientRect(), cs = getComputedStyle(word);
    const k = texCanvas.width / hr.width;
    tctx.fillStyle = cs.color; tctx.textBaseline = 'alphabetic'; tctx.textAlign = 'left';
    tctx.font = `${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize) * k}px ${cs.fontFamily}`;
    if ('letterSpacing' in tctx) tctx.letterSpacing = `${(parseFloat(cs.letterSpacing) || 0) * k}px`;
    const m = tctx.measureText(word.textContent);
    const asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
    const y = (r.top - hr.top + r.height / 2) * k + (asc - desc) / 2;
    const x = (r.left - hr.left + r.width / 2) * k - m.width / 2;
    tctx.fillText(word.textContent, x, y);
  }

  // ---------- WebGL ----------
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: glCanvas, alpha: true, antialias: true, powerPreference: 'high-performance', premultipliedAlpha: true });
    if (!renderer.capabilities.isWebGL2) throw new Error('webgl2 needed');
  } catch (e) {
    host.classList.add('no-webgl'); if (fallback) fallback.hidden = false; stats.webgl = false;
    // still draw the 2D beam so the page keeps its light
    resize2D(); drawBeam(0); return { stats };
  }
  stats.webgl = true; host.classList.add('has-webgl');
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50); camera.position.set(0, 0.15, 8.2);
  const bgTex = new THREE.CanvasTexture(texCanvas); bgTex.colorSpace = THREE.SRGBColorSpace; bgTex.minFilter = THREE.LinearFilter; bgTex.generateMipmaps = false;
  let rtBack = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: true });
  const rtBg = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false }); rtBg.texture.colorSpace = THREE.SRGBColorSpace;
  // procedural twin of the 2D beam layer (gradient + beam + fan + glow) with the word on top; rendered at half size
  const bgMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false,
    uniforms: { tWord: { value: bgTex }, uC: { value: new THREE.Vector2(0.6, 0.5) }, uDir: { value: new THREE.Vector2(-1, 0.5) }, uAsp: { value: 1.6 }, uSpread: { value: 0.46 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: /* glsl */`
      uniform sampler2D tWord; uniform vec2 uC; uniform vec2 uDir; uniform float uAsp; uniform float uSpread; varying vec2 vUv;
      vec3 spec(float h){ return clamp(vec3(abs(h*6.-3.)-1., 2.-abs(h*6.-2.), 2.-abs(h*6.-4.)), 0., 1.); }
      vec3 srgb2lin(vec3 c){ return pow(c, vec3(2.2)); }
      void main(){
        vec2 uv = vUv; float t = clamp((1.-uv.y)*0.92 + uv.x*0.18, 0., 1.);
        vec3 col = t < .55 ? mix(vec3(.933,.953,.965), vec3(.875,.910,.933), t/.55) : mix(vec3(.875,.910,.933), vec3(.812,.859,.894), (t-.55)/.45);
        vec2 p = vec2(uv.x*uAsp, uv.y), c = vec2(uC.x*uAsp, uC.y), d = p - c;
        vec2 dir = normalize(uDir); float along = dot(d, dir), perp = dot(d, vec2(-dir.y, dir.x));
        if (along > 0.) { float w = mix(0.010, 0.022, clamp(along/1.2, 0., 1.)); float fade = smoothstep(1.6, 0.4, along);
          col += vec3(1.) * (exp(-pow(perp/w,2.))*0.75 + exp(-pow(perp/(w*5.),2.))*0.25) * fade; }
        float r = length(d); float ang = atan(-perp, -along);
        float h = ang / uSpread + 0.5;
        if (along < 0. && h > 0. && h < 1.) { float f = smoothstep(0., 0.05, r) * exp(-r*1.4); col = mix(col, spec(1.-h)*0.9+0.1, 0.6 * f * smoothstep(0.,.08,h) * smoothstep(1.,.92,h)); }
        col += vec3(1.,.97,.92) * 0.6 * exp(-pow(r/0.07, 2.));
        vec4 wd = texture2D(tWord, uv); col = mix(col, wd.rgb, wd.a);
        gl_FragColor = vec4(min(col, vec3(1.)), 1.);
      }` });
  const bgScene = new THREE.Scene(); const bgQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat); bgQuad.frustumCulled = false; bgScene.add(bgQuad);
  const bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // bottle profile (radius, y): rounded base, straight body, soft shoulder, neck, lip
  const prof = [];
  const P = (r, y) => prof.push(new THREE.Vector2(r, y));
  P(0.0, -1.15); P(0.42, -1.15); P(0.55, -1.13); P(0.61, -1.07); P(0.635, -0.98);
  for (let y = -0.9; y <= 0.42; y += 0.12) P(0.64, y);
  for (let i = 1; i <= 10; i++) { const a = (i / 10) * Math.PI / 2; P(0.24 + 0.40 * Math.cos(a), 0.42 + 0.36 * Math.sin(a)); }
  P(0.23, 0.86); P(0.23, 1.0); P(0.25, 1.02); P(0.25, 1.06); P(0.0, 1.06);
  const bottleGeo = new THREE.LatheGeometry(prof, 96); bottleGeo.computeVertexNormals();

  const vert = /* glsl */`
    varying vec3 vN; varying vec3 vV; varying vec3 vW;
    void main(){ vec4 wp = modelMatrix*vec4(position,1.); vW = wp.xyz; vec4 mv = viewMatrix*wp; vV = mv.xyz;
      vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*mv; }`;
  const backMat = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: vert,
    fragmentShader: /* glsl */`varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){ gl_FragColor = vec4(normalize(vN), -vV.z); }` });
  const frontMat = new THREE.ShaderMaterial({ side: THREE.FrontSide, vertexShader: vert,
    uniforms: { tBg: { value: rtBg.texture }, tBack: { value: rtBack.texture }, uRes: { value: new THREE.Vector2(1, 1) }, uScale: { value: 0.12 },
      uFill: { value: 0.18 }, uLight: { value: new THREE.Vector3(-0.6, 0.4, 0.7) }, uTime: { value: 0 } },
    fragmentShader: /* glsl */`
      uniform sampler2D tBg; uniform sampler2D tBack; uniform vec2 uRes; uniform float uScale; uniform float uFill; uniform vec3 uLight; uniform float uTime;
      varying vec3 vN; varying vec3 vV; varying vec3 vW;
      vec3 bg(vec2 uv){ return texture2D(tBg, clamp(uv, 0.001, 0.999)).rgb; }
      float strip(vec3 R, float x, float w){ return exp(-pow((R.x-x)/w,2.)) * smoothstep(-0.35,0.5,R.y); }
      void main(){
        vec2 uv = gl_FragCoord.xy / uRes;
        vec3 V = normalize(vV); vec3 N = normalize(vN);
        float ndv = max(dot(N,-V),0.);
        vec4 back = texture2D(tBack, uv);
        float thick = back.a > 0. ? max(back.a - (-vV.z), 0.02) : 0.05;
        vec3 col; float iorR = 1.44, iorG = 1.47, iorB = 1.51;
        vec3 r1 = refract(V, N, 1.0/iorG);
        vec2 uvExit = uv + r1.xy * thick * uScale;
        vec4 b2 = texture2D(tBack, uvExit); vec3 N2 = b2.a > 0. ? normalize(b2.xyz) : normalize(back.xyz + vec3(0.,0.,1e-3));
        vec3 rR = refract(refract(V,N,1.0/iorR), -N2, iorR); if(dot(rR,rR)<1e-4) rR = reflect(r1,-N2);
        vec3 rG = refract(r1, -N2, iorG);                     if(dot(rG,rG)<1e-4) rG = reflect(r1,-N2);
        vec3 rB = refract(refract(V,N,1.0/iorB), -N2, iorB); if(dot(rB,rB)<1e-4) rB = reflect(r1,-N2);
        float k = uScale * 0.9;
        col.r = bg(uvExit + rR.xy*k).r; col.g = bg(uvExit + rG.xy*k).g; col.b = bg(uvExit + rB.xy*k).b;
        // Beer-Lambert: golden serum below the fill line, faintly cool glass above
        float inSerum = smoothstep(uFill+0.012, uFill-0.012, vW.y + 0.015*sin(vW.x*9.+uTime*0.8)*0.0);
        vec3 sigGlass = vec3(0.10,0.05,0.03), sigSerum = vec3(0.10,0.42,1.25);
        col *= exp(-mix(sigGlass, sigSerum, inSerum) * thick * 1.6);
        col += inSerum * vec3(0.10,0.06,0.0) * (1.-ndv); // warm inner glow
        // meniscus line
        col += vec3(1.,0.93,0.75) * 0.55 * exp(-pow((vW.y-uFill)/0.008,2.)) * ndv;
        // reflections: soft studio strips + light from the beam side
        vec3 R = reflect(V, N);
        float fres = 0.04 + 0.96*pow(1.-ndv, 4.);
        vec3 env = vec3(0.92,0.96,1.0) * (strip(R, 0.62, 0.07)*1.1 + strip(R, -0.5, 0.05)*0.6) + vec3(0.85,0.9,0.95)*0.25;
        vec3 L = normalize(uLight);
        float spec = pow(max(dot(R, L),0.), 90.) * 2.2;
        col = mix(col, env, fres*0.85) + spec*vec3(1.,0.98,0.94);
        col += vec3(1.) * 0.10 * exp(-pow(ndv/0.07,2.)); // bright glass rim
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }` });

  const group = new THREE.Group();
  const mainScene = new THREE.Scene(), backScene = new THREE.Scene();
  const glass = new THREE.Mesh(bottleGeo, frontMat); group.add(glass);
  const glassBack = new THREE.Mesh(bottleGeo, backMat); backScene.add(glassBack);
  // dropper: brushed gold collar (the warm accent) + water-lily blue rubber bulb
  const gold = new THREE.MeshStandardMaterial({ color: 0xc9a46a, metalness: 0.9, roughness: 0.32 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x5a6f9a, metalness: 0.0, roughness: 0.55 });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.30, 64, 1), gold); collar.position.y = 1.2; group.add(collar);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.02, 12, 64), gold); ring.rotation.x = Math.PI / 2; ring.position.y = 1.05; group.add(ring);
  const bp = []; for (let i = 0; i <= 24; i++) { const t = i / 24; const y = 1.35 + t * 0.62; const r = t < 0.75 ? 0.19 - 0.025 * Math.sin(t * Math.PI * 1.3) : 0.19 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.75) / 0.25, 2))); bp.push(new THREE.Vector2(Math.max(r, 0.0001), y)); }
  const bulb = new THREE.Mesh(new THREE.LatheGeometry(bp, 64), rubber); group.add(bulb);
  // brand print on the glass: white serif NILOLU, product name and size, same as the labelled product shot.
  // It sits on the serum part of the body (below the fill line) so the white reads, and faces the camera
  // (the bottle only sways a little, it no longer turns all the way round).
  const LBL_W = 1100, LBL_H = 970, LBL_ARC = 1.7;
  const lblCanvas = document.createElement('canvas'); lblCanvas.width = LBL_W; lblCanvas.height = LBL_H; const lctx = lblCanvas.getContext('2d');
  const lblTex = new THREE.CanvasTexture(lblCanvas); lblTex.colorSpace = THREE.SRGBColorSpace; lblTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const lblH = 0.97, lblR = 0.647;
  const lblGeo = new THREE.CylinderGeometry(lblR, lblR, lblH, 64, 1, true, -LBL_ARC / 2, LBL_ARC);
  const label = new THREE.Mesh(lblGeo, new THREE.MeshBasicMaterial({ map: lblTex, transparent: true, depthWrite: false, toneMapped: false }));
  label.position.y = -0.435; label.renderOrder = 2; group.add(label);
  function drawLabel() {
    lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, LBL_W, LBL_H);
    lctx.fillStyle = '#ffffff'; lctx.textAlign = 'center'; lctx.textBaseline = 'alphabetic';
    lctx.shadowColor = 'rgba(40,30,10,0.35)'; lctx.shadowBlur = 10; lctx.shadowOffsetY = 1;
    const ls = (px) => { if ('letterSpacing' in lctx) lctx.letterSpacing = px + 'px'; };
    const cx = LBL_W / 2 + 15; // letter spacing adds a trailing gap, shift back so the word is centred
    ls(30); lctx.font = '400 196px "Instrument Serif", Georgia, serif'; lctx.fillText('NILOLU', cx, LBL_H * 0.32);
    ls(5); lctx.font = '400 92px "Instrument Serif", Georgia, serif'; lctx.fillText('Blue Lily Drop Serum', LBL_W / 2 + 2, LBL_H * 0.72);
    ls(3); lctx.font = '400 66px "Instrument Serif", Georgia, serif'; lctx.fillText('30 ml', LBL_W / 2 + 1, LBL_H * 0.87);
    lblTex.needsUpdate = true;
  }
  mainScene.add(group);
  mainScene.add(new THREE.HemisphereLight(0xf4f8ff, 0x9aa7b5, 1.4));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-3, 3, 4); mainScene.add(key);
  const rim = new THREE.DirectionalLight(0xffe7c2, 1.2); rim.position.set(3, 1, -2); mainScene.add(rim);

  const ndc = new THREE.Vector3();
  function layout() {
    const r = host.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    const portrait = H > W;
    camera.aspect = W / H;
    // desktop: bottle ~60% of hero height, right of centre over the end of the word; phone: smaller, between word and copy
    camera.position.z = portrait ? 18.5 : 10.5; camera.updateProjectionMatrix();
    const halfH = camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), halfW = halfH * camera.aspect;
    if (portrait) group.position.set(halfW * 0.18, 0.12 * halfH - 0.4, 0);
    else group.position.set(halfW * 0.36, -0.02 * halfH - 0.4, 0);
  }
  function resize2D() {
    const r = host.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    BS = W > 900 ? 0.5 : 0.6;
    beamCanvas.width = Math.max(2, Math.round(W * BS)); beamCanvas.height = Math.max(2, Math.round(H * BS));
    small.width = Math.max(2, Math.round(W * 0.25)); small.height = Math.max(2, Math.round(H * 0.25));
  }
  let pr = Math.min(devicePixelRatio || 1, 1.5);
  function resize() {
    resize2D(); layout();
    texCanvas.width = Math.max(2, Math.round(W * 0.5)); texCanvas.height = Math.max(2, Math.round(H * 0.5));
    renderer.setPixelRatio(pr); renderer.setSize(W, H, false);
    const dw = Math.round(W * pr), dh = Math.round(H * pr);
    rtBack.setSize(dw, dh); rtBg.setSize(Math.max(2, Math.round(W * 0.5)), Math.max(2, Math.round(H * 0.5))); bgMat.uniforms.uAsp.value = W / H; frontMat.uniforms.uRes.value.set(dw, dh);
    // view-space units -> screen uv at the bottle's depth
    const d = camera.position.z; frontMat.uniforms.uScale.value = 1 / (2 * d * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    drawWord(); bgTex.dispose(); bgTex.needsUpdate = true; stats.pr = pr;
  }

  let t0 = performance.now(), frames = 0, lastFpsT = t0, adapt = 0, running = false, rafId = 0, started = false;
  function frame(now) {
    rafId = requestAnimationFrame(frame);
    const t = now - t0; frames++; stats.frames++;
    if (now - lastFpsT > 1000) {
      stats.fps = frames * 1000 / (now - lastFpsT); frames = 0; lastFpsT = now;
      if (stats.fps < 48 && adapt < 2 && t > 2500) { adapt++; pr = Math.max(0.75, pr * 0.75); resize(); }
    }
    // pointer: real when recent, otherwise a slow circle
    const idle = !pointer.has || now - pointer.last > 3500;
    const tx = idle ? 0.5 + 0.38 * Math.cos(t * 0.00018) : pointer.x;
    const ty = idle ? 0.35 + 0.28 * Math.sin(t * 0.00018) : pointer.y;
    vp.x += (tx - vp.x) * 0.06; vp.y += (ty - vp.y) * 0.06;
    renderOnce(t);
  }
  function renderOnce(t) {
    // camera orbit +-3.5 degrees with the pointer
    const ang = (vp.x - 0.5) * THREE.MathUtils.degToRad(7);
    camera.position.x = Math.sin(ang) * camera.position.z * 0.15; camera.lookAt(group.position.x * 0.15, 0, 0);
    group.rotation.y = ang * 2 + 0.14 * Math.sin(t * 0.0004); // sway, so the label stays facing the camera
    camera.updateMatrixWorld(); group.updateMatrixWorld();
    ndc.set(0, 0.05, 0).applyMatrix4(group.matrixWorld).project(camera);
    centre.x = (ndc.x + 1) / 2; centre.y = (1 - ndc.y) / 2;
    // light direction for the specular matches the beam side
    frontMat.uniforms.uLight.value.set((vp.x - centre.x) * 2, (centre.y - vp.y) * 2, 0.8);
    frontMat.uniforms.uTime.value = t * 0.001;
    if (!Q.has('nobeam')) drawBeam(t);
    { let dx = vp.x * W - centre.x * W, dy = vp.y * H - centre.y * H; bgMat.uniforms.uDir.value.set(dx, -dy); bgMat.uniforms.uC.value.set(centre.x, 1 - centre.y); }
    renderer.setRenderTarget(rtBg); renderer.render(bgScene, bgCam);
    if (Q.has('noglass')) return;
    glassBack.matrix.copy(glass.matrixWorld); glassBack.matrixAutoUpdate = false; glassBack.matrixWorld.copy(glass.matrixWorld);
    renderer.setRenderTarget(rtBack); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(backScene, camera);
    renderer.setRenderTarget(null); renderer.clear(); renderer.render(mainScene, camera);
  }

  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = host.getBoundingClientRect(); pointer.x = (e.clientX - r.left) / r.width; pointer.y = (e.clientY - r.top) / r.height; pointer.has = true; pointer.last = performance.now();
  }, { passive: true });
  addEventListener('resize', () => { resize(); if (!running) renderOnce(0); });
  glCanvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(rafId); host.classList.add('no-webgl'); if (fallback) fallback.hidden = false; });

  resize();
  const go = () => { started = true; if (reduced) { vp = { x: 0.18, y: 0.22 }; renderOnce(0); host.classList.add('hero-ready'); return; } running = true; rafId = requestAnimationFrame(frame); host.classList.add('hero-ready'); };
  // pause when off screen
  new IntersectionObserver(([en]) => {
    if (reduced || !started) return;
    if (en.isIntersecting && !running) { running = true; lastFpsT = performance.now(); frames = 0; rafId = requestAnimationFrame(frame); }
    else if (!en.isIntersecting && running) { running = false; cancelAnimationFrame(rafId); }
  }).observe(host);
  (document.fonts ? Promise.all([document.fonts.load('196px "Instrument Serif"'), document.fonts.load('92px "Instrument Serif"'), document.fonts.ready]).catch(() => {}) : Promise.resolve()).then(() => { drawWord(); drawLabel(); bgTex.needsUpdate = true; go(); });
  return { stats, renderOnce };
}
