// The live 3D cast on the Essetech pages. Three scenes: "arc" (hero carousel), "wake" (put your name on it), "chat" (picked by the AI).
import { THREE, C, G, M, PI, abs, ball, billy, clamp, cos, key, lerp, mat, max, min, rbox, rng, sin, sm, span, tex, toy } from "./actors.js";
import { studio } from "./light.js";
import { CAST, HAT, PROP } from "./parts.js";
const TAU = 2 * PI, still = matchMedia("(prefers-reduced-motion: reduce)"), small = matchMedia("(max-width: 760px)").matches;
const EXTRA = { you: ["play", "star", "heart"], plumber: ["drop", "wrench", "drop"], cafe: ["cup", "bean", "bean"], florist: ["flower", "heart", "flower"], builder: ["brick", "hammer", "brick"], gym: ["dumbbell", "star", "dumbbell"], dentist: ["tooth", "brush", "star"] };
const ease = (a, b, r, dt) => lerp(a, b, 1 - Math.exp(-r * dt));

/** Renderer, light, camera and a clock that sleeps when the canvas is off screen. */
function world(host, { dist, look, fov = 24, wide = 3.6, tall = 4 }) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: location.hash === "#still" });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.8; renderer.setClearColor(0, 0); host.append(renderer.domElement); renderer.domElement.setAttribute("aria-hidden", "true");
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer), lamps = studio({ top: [0.95, 0.98, 1.06], low: [0.6, 0.58, 0.6], lamps: [{ dir: [-0.6, 0.75, 0.75], size: 0.46, power: 7, color: [1, 0.97, 0.92] }, { dir: [0.9, 0.3, 0.45], size: 0.36, power: 3, color: [0.86, 0.92, 1] }, { dir: [0.1, 0.5, -1], size: 0.5, power: 5, color: [1, 1, 1] }] });
  scene.environment = pm.fromEquirectangular(lamps).texture; lamps.dispose(); pm.dispose(); scene.environmentIntensity = 0.86;
  const sun = new THREE.DirectionalLight("#fff4e6", 1.1); sun.position.set(-4, 9, 9); scene.add(sun);
  if (!small) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 6, bottom: -4, near: 1, far: 30 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5; }
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 120), ptr = { x: 0, y: 0, on: false }; let dpr = min(devicePixelRatio || 1, small ? 1.75 : 2), W = 0, H = 0, reach = dist;
  const size = () => { W = host.clientWidth; H = host.clientHeight; if (!W || !H) return; renderer.setPixelRatio(dpr); const head = Math.round(H * (+host.dataset.head || 0)); renderer.setSize(W, H + head); if (head) camera.setViewOffset(W, H, 0, -head, W, H + head); camera.aspect = W / H; const t = Math.tan(fov * PI / 360); reach = max(tall / 2 / t, wide / 2 / (t * camera.aspect)); camera.updateProjectionMatrix(); if (still.matches && last) draw(last); };
  addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; const r = host.getBoundingClientRect(); ptr.x = clamp((e.clientX - r.left - r.width / 2) / (innerWidth / 2), -1, 1); ptr.y = clamp((e.clientY - r.top - r.height / 2) / (innerHeight / 2), -1, 1); ptr.on = true; }, { passive: true });
  let seen = false, last = 0, raf = 0, slow = 0, count = 0, cx = 0, cy = 0;
  const api = { renderer, scene, camera, ptr, host, tick: () => {}, get W() { return W; }, get H() { return H; }, get reach() { return reach; } };
  const draw = (now) => {
    const dt = min(0.05, (now - last) / 1000 || 0.016); last = now; cx = ease(cx, ptr.x, 4, dt); cy = ease(cy, ptr.y, 4, dt);
    camera.position.set(cx * 0.9, look + 0.35 - cy * 0.45, reach); camera.lookAt(cx * 0.15, look, 0); api.tick(now / 1000, dt); renderer.render(scene, camera);
    if (++count > 20) { slow = slow * 0.95 + (dt > 0.026 ? 0.05 : 0); if (slow > 0.6 && dpr > 1) { dpr = max(1, dpr * 0.8); slow = 0; count = 0; size(); } }
  };
  const loop = (now) => { raf = 0; if (!seen || document.hidden) return; draw(now); if (!still.matches) raf = requestAnimationFrame(loop); };
  const go = () => { if (!raf && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; go(); }, { rootMargin: "80px" }).observe(host); document.addEventListener("visibilitychange", go);
  size(); new ResizeObserver(size).observe(host);
  api.once = () => { if (still.matches) requestAnimationFrame((n) => { for (let i = 0; i < 90; i++) api.tick(n / 1000 + i / 30, 1 / 30); draw(n); }); }; api.visible = () => seen; return api;
}
const shade = (o) => { if (small) return o; o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
let blobTex; const blob = (p, s = 1) => { blobTex ||= tex(1, 1, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, "rgba(17,26,51,.62)"); g.addColorStop(0.45, "rgba(17,26,51,.26)"); g.addColorStop(1, "rgba(17,26,51,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(3.3 * s, 1.5 * s), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -PI / 2; p.add(m); return m; };

/** One character with a hat, a prop, a shadow, and its own sense of timing. */
function actor(scene, name, over = {}) {
  const k = { ...CAST[name], ...over }, seat = G(scene), b = billy(seat, k), r = rng(name.length * 77 + name.charCodeAt(0))(); let prop = null;
  const hat = G(b.body); if (k.hat) HAT[k.hat[0]](hat, k.hat[1]);
  if (k.prop) { prop = G(b.hands[1]); PROP[k.prop](prop); if (k.prop === "dumbbell") prop.position.set(0, -0.04, 0.12); else { prop.rotation.z = 3.42; prop.scale.setScalar(0.9); prop.position.set(0, k.prop === "cup" ? -0.3 : -0.32, 0.12); } }
  shade(seat); const sh = blob(seat);
  const a = { k, name, seat, b, hat, prop, w: 0, act: 9, live: 1, gx: 0, gy: 0, big: 1, hop() { a.act = 0; },
    update(t, dt, { gaze = null, live = 1, sad = 0 } = {}) {
      a.act += dt; const s = t * (3.3 + r * 0.7) + r * 9, q = sin(s), up = abs(q), w = a.w, act = a.act, busy = act < 1.25; a.live = live;
      const p = { live, ry: 0.13 * q * w, rz: 0.05 * q * (0.45 + 0.55 * w), y: 0.12 * up * w, sq: 1 + 0.045 * cos(2 * s + PI) * (0.4 + 0.6 * w), open: (0.25 + 0.6 * w + 0.15 * up * w) * (1 - sad), smile: sad ? -0.5 : 0.8, brow: (0.35 * w + 0.2 * up * w) * (1 - sad), tilt: sad * -0.25, lL: 0.13 * q * w, lR: -0.13 * q * w, low: 0.1 };
      if (k.move === "cheer") Object.assign(p, { aL: lerp(0.5, 2.45, w) + 0.22 * q, aR: lerp(0.5, 2.45, w) - 0.22 * q, eL: 0.25, eR: 0.25 });
      if (k.move === "wave") Object.assign(p, { aL: 0.42 + 0.1 * q, eL: 0.35, aR: 2.25 + 0.2 * q * (0.4 + w), eR: 0.35 + 0.18 * q * w });
      if (k.move === "sway") Object.assign(p, { aL: 0.7 - 0.18 * q, eL: 0.5, aR: 2.1 + 0.14 * q, eR: 0.45, rz: 0.07 * q });
      if (k.move === "lift") Object.assign(p, { aL: 0.6, eL: 1.5, aR: 2.1 + 0.45 * q * (0.3 + w), eR: 0.35 });
      if (sad) { p.aL = p.aR = lerp(p.aL, 0.16, sad); p.eL = p.eR = 0.1; p.lid = 0.3 * sad; }
      if (busy) { // crouch, leap, one full turn, land, settle
        p.sq = key(act, [[0, 1], [0.12, 0.7, "out"], [0.22, 1.24, "out"], [0.45, 1.06], [0.74, 1.12], [0.82, 0.68, "out"], [0.98, 1.1], [1.12, 0.97], [1.25, 1]]); const j = clamp((act - 0.14) / 0.62); p.y = 4 * j * (1 - j) * 1.15; p.ry += TAU * sm(j); p.aL = p.aR = key(act, [[0, 0.5], [0.12, 0.2], [0.26, 2.75, "out"], [0.7, 2.6], [0.86, 1.2], [1.25, k.move === "cheer" ? 2.45 : 1.6]]); p.lL = 0.5 * sin(j * PI); p.lR = -0.35 * sin(j * PI); p.open = 1; p.brow = 0.8; p.rz = 0;
      }
      const bl = (t * 0.31 + r * 5) % 1; if (bl < 0.05) p.lid = max(p.lid || 0, sin(bl / 0.05 * PI));
      const gz = gaze || [sin(t * 0.7 + r * 8) * 0.25, 0.04 * sin(t + r * 4)]; a.gx = ease(a.gx, gz[0], 9, dt); a.gy = ease(a.gy, gz[1], 9, dt); p.gx = a.gx; p.gy = a.gy; p.ry += a.gx * 0.3; p.lean = -a.gy * 0.12;
      b.pose(p); sh.scale.setScalar(1 - min(0.45, p.y * 0.3)); sh.position.y = 0.012;
    } }; return a;
}
/** Paper and dots that burst out, fall and shrink away. */
function confetti(scene, n = 70) {
  const g = rbox(0.17, 0.1, 0.02, 0.006, 1), mesh = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.5 }), n), R = rng(5), d = new THREE.Object3D(), col = new THREE.Color(), bits = Array.from({ length: n }, () => ({})); mesh.frustumCulled = false; scene.add(mesh); let age = 99;
  return { fire(cols, x = 0, y = 1.6, z = 0, pw = 1) { age = 0; bits.forEach((b, i) => { const a = R() * TAU, v = (2 + R() * 5.5) * pw; Object.assign(b, { x, y, z, vx: cos(a) * v, vy: abs(sin(a)) * v + 1.8, vz: (R() - 0.25) * 5, r: [R() * 9, R() * 9, R() * 9], s: 0.7 + R() * 0.8 }); mesh.setColorAt(i, col.set(cols[i % cols.length])); }); mesh.instanceColor.needsUpdate = true; },
    update(dt) { age += dt; mesh.visible = age < 2.6; if (!mesh.visible) return; const k = 1.7, q = age, dr = (1 - Math.exp(-k * q)) / k; bits.forEach((b, i) => { d.position.set(b.x + b.vx * dr, b.y + b.vy * dr - 1.5 * q * q, b.z + b.vz * dr); d.rotation.set(b.r[0] + q * 5, b.r[1] + q * 4, b.r[2] + q * 3); d.scale.setScalar(b.s * (1 - span(q, 1.7, 2.6)) + 0.0001); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); }); mesh.instanceMatrix.needsUpdate = true; } };
}

/** Hero: seven characters in an arc. Whips round once on arrival, then takes turns. */
export function arc(host, { names = Object.keys(CAST), onChange = () => {}, onReady = () => {}, hold = 4.2 } = {}) {
  const N = names.length, st = world(host, { dist: 12, look: small ? 1.72 : 1.78, wide: small ? 3.5 : 9.2, tall: small ? 4.7 : 5 }), { scene, ptr } = st, cast = names.map((n) => actor(scene, n)), pop = confetti(scene);
  let target = still.matches ? 0 : N, pos = 0, vel = 0, on = -1, wait = 0, auto = !still.matches, drag = null, age = 0; const mod = (v) => ((v % N) + N) % N;
  const SPOT = small ? [[-1.35, 3.62, -1.4, 0.7], [1.42, 3.5, -1.8, 0.74], [1.55, 0.35, 0.6, 0.5]] : [[-3.35, 3.5, -1.6, 0.92], [3.2, 3.62, -2, 0.98], [-5.3, 2.95, -3, 0.9], [5.5, 3.1, -3, 0.86], [-1.9, 0.1, 2.0, 0.5], [2.15, 0.02, 1.8, 0.48]];
  const loose = {}, props = (i) => loose[i] ||= SPOT.map((s, j) => { const kind = EXTRA[names[i]][j % 3], g = G(scene), inner = G(g); PROP[kind](inner); shade(g); g.scale.setScalar(0.0001); return { g, inner, s, j, w: 0 }; });
  const settle = (i) => { if (i === on) return; on = i; cast[i].hop(); props(i); onChange(i); const f = cast[i].k.frame; setTimeout(() => on === i && pop.fire([f, "#ffffff", C.navy, "#ffffff", "#ffd15c"]), still.matches ? 9e6 : 170); };
  const go = (d, byHand) => { target = Math.round(target) + d; wait = byHand ? -5 : 0; };
  st.tick = (t, dt) => {
    age += dt; if (still.matches) pos = target; else if (!drag) { const k = age < 2.4 ? 11 : 46, c = age < 2.4 ? 5.9 : 11.5; vel += ((target - pos) * k - vel * c) * dt; pos += vel * dt; }
    if (!drag && abs(target - pos) < (age < 2.4 ? 0.35 : 0.62)) settle(mod(Math.round(target))); if (auto && !drag) { wait += dt; if (wait > hold) go(1); }
    const lean = clamp(vel * 0.03, -0.35, 0.35), gap = small ? 2.8 : 2.42;
    cast.forEach((a, i) => { let d = mod(i - pos + N / 2) - N / 2; const m = abs(d), f = 1 - sm(clamp(m)), x = Math.sign(d) * (gap * min(m, 1) * 1.16 + max(0, m - 1) * gap * 0.9); a.w = f; a.seat.position.set(x, -0.1 * m * m - 0.02, -1.15 * m + (small ? 0 : 0.3) * f); a.seat.rotation.set(0, d * 0.16, -d * 0.075 - lean * 0.5); const e = sm(clamp((N / 2 - m) / 0.45)), s = lerp(small ? 0.84 : 0.86, 1.1, f) * e; a.seat.scale.setScalar(max(0.0001, s)); a.seat.visible = s > 0.01;
      a.update(t, dt, { gaze: ptr.on ? [clamp(ptr.x * 1.1 - x * 0.07, -0.55, 0.55), clamp(-ptr.y * 0.6, -0.35, 0.35)] : f < 0.5 ? [clamp(-d * 0.22, -0.5, 0.5), 0.02] : null }); });
    for (const i in loose) loose[i].forEach((o) => { const want = +i === on ? 1 : 0; o.w = ease(o.w, want, want ? 5 - o.j * 0.4 : 9, dt); o.g.visible = o.w > 0.01; if (!o.g.visible) return; const [x, y, z, s] = o.s, z2 = z + 3; o.g.position.set(x * lerp(0.35, 1, o.w) - ptr.x * z2 * 0.07, y + 0.13 * sin(t * 1.1 + o.j * 1.9) + ptr.y * z2 * 0.05, z); o.inner.rotation.set(0.22 + 0.2 * sin(t * 0.8 + o.j), 0.55 * sin(t * 0.6 + o.j * 2.2) + (1 - o.w) * 4, 0.18 * sin(t * 0.9 + o.j * 1.3) + (o.j % 2 ? 0.2 : -0.2)); o.g.scale.setScalar(max(0.0001, s * o.w)); });
    pop.update(dt);
  };
  const el = st.renderer.domElement, v = new THREE.Vector3(); el.style.touchAction = "pan-y";
  el.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, p: pos, moved: 0 }; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x; drag.moved = max(drag.moved, abs(dx)); if (drag.moved > 5) { const n = drag.p - dx / (st.W / (small ? 1.5 : 5)); vel = 0; pos = n; } });
  const drop = (e) => { if (!drag) return; const d = drag; drag = null; if (d.moved > 5) { target = abs(pos - d.p) > 0.15 && Math.round(pos) === Math.round(d.p) ? Math.round(d.p) + Math.sign(pos - d.p) : Math.round(pos); wait = -5; return; } if (e.type !== "pointerup") return;
    const r = el.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 2 - 1; let best = 9, hit = 0; cast.forEach((a, i) => { if (!a.seat.visible) return; v.copy(a.seat.position).setY(1.5).project(st.camera); const q = abs(v.x - x); if (q < best) { best = q; hit = i; } }); const d2 = Math.round(mod(hit - target + N / 2) - N / 2); if (d2) go(d2, true); else { cast[hit].hop(); pop.fire([cast[hit].k.frame, "#fff", C.navy, "#ffd15c"]); wait = -3; } };
  el.addEventListener("pointerup", drop); el.addEventListener("pointercancel", drop);
  st.once(); requestAnimationFrame(() => requestAnimationFrame(onReady));
  return { next: () => { go(1, true); st.once(); }, prev: () => { go(-1, true); st.once(); }, set auto(v2) { auto = v2; wait = 0; }, get auto() { return auto; } };
}

const PLINTH = (scene, col) => { const g = M(new THREE.LatheGeometry([[0, 0], [1.72, 0], [1.8, 0.07], [1.8, 0.26], [1.72, 0.33], [0, 0.33]].map(([a, c]) => new THREE.Vector2(a, c)), 80), toy(col), 0, -0.33, 0, scene); shade(g); return g; };
/** "Put your name on it": a grey sign that wakes up wearing the visitor's business name and colour. */
export function wake(host, { onReady = () => {} } = {}) {
  const st = world(host, { dist: 12, look: 1.6, wide: 4.6, tall: 4.7 }), { scene, ptr } = st, a = actor(scene, "you", { hat: null }), pop = confetti(scene, 90), hats = ["party", "crown", "hard"].map((h, i) => { const g = G(a.b.body); HAT[h](g, "#ffffff"); shade(g); g.visible = false; return g; }); const plate = PLINTH(scene, C.navy); blob(scene, 1.45).position.y = -0.34;
  let live = 0, want = 0, hat = 0, spin = 0, begun = false, name = "YOUR BUSINESS", timer = 0; a.k.move = "cheer";
  const up = () => { want = 1; a.hop(); hats.forEach((h, i) => { h.visible = i === hat; h.scale.setScalar(0.0001); }); setTimeout(() => pop.fire([a.b.live.frame.getStyle(), "#ffffff", "#ffd15c", C.red]), 220); };
  st.tick = (t, dt) => { if (!begun && st.visible()) { timer += dt; if (timer > 0.9) { begun = true; up(); } } live = ease(live, want, 7, dt); spin += dt * 0.35; a.w = live; a.update(t, dt, { live, sad: 1 - sm(clamp(live)), gaze: ptr.on ? [clamp(ptr.x * 1.3, -0.6, 0.6), clamp(-ptr.y * 0.7, -0.4, 0.4)] : null }); const h = hats[hat]; h.scale.setScalar(ease(h.scale.x, want ? 1 : 0.0001, 8, dt)); pop.update(dt); };
  st.renderer.domElement.addEventListener("click", up); st.once(); requestAnimationFrame(() => requestAnimationFrame(onReady));
  return { hop: up, name(s) { name = (s.trim() || "Your business").toUpperCase().slice(0, 26); a.b.rename(name); begun = true; if (!want) up(); st.once(); }, colour(c, limb) { a.b.live.frame.set(c); if (limb) a.b.live.limb.set(limb); up(); st.once(); }, hat(i) { hat = i; up(); st.once(); } };
}
/** Five signs in a row. Four stay grey. The one in the middle gets the answer. */
export function chat(host, { onReady = () => {} } = {}) {
  const st = world(host, { dist: 14, look: 1.6, wide: small ? 4.3 : 10.6, tall: 4.15 }), { scene, ptr } = st, pop = confetti(scene, 90), greys = (small ? [-1, 1] : [-2, -1, 1, 2]).map((i) => { const g = actor(scene, "dentist", { hat: null, prop: null, label: ["SOMEONE", "WHO?", "", "NO IDEA", "ANOTHER ONE"][i + 2] }); g.i = i; g.k.move = ""; return g; }), a = actor(scene, "you", { hat: null }), KIT = [["cap", C.navy, "wrench"], ["beret", "#6b3a1e", "cup"], ["hard", "#ffffff", "hammer"]].map(([h, c, p]) => { const g = G(a.b.body); HAT[h](g, c); const q = G(a.b.hands[1]); PROP[p](q); q.rotation.z = 3.42; q.scale.setScalar(0.9); q.position.set(0, -0.32, 0.12); shade(g); shade(q); g.visible = q.visible = false; return [g, q]; });
  let live = 0, want = 0, look = 0; a.k.move = "cheer";
  st.tick = (t, dt) => { live = ease(live, want, 7, dt); look = ease(look, want, 5, dt); a.w = live; a.seat.position.set(0, 0, 0.9 * live); a.seat.scale.setScalar(lerp(0.92, 1.12, live)); a.update(t, dt, { live, sad: 1 - sm(clamp(live)), gaze: ptr.on ? [clamp(ptr.x, -0.5, 0.5), clamp(-ptr.y * 0.6, -0.3, 0.4)] : [0, 0.25 * (1 - live)] }); greys.forEach((g) => { g.w = 0; g.seat.position.set(g.i * (small ? 2.35 : 2.55), 0, -0.7 * abs(g.i)); g.seat.rotation.y = -g.i * 0.1; g.seat.scale.setScalar(0.84); g.update(t, dt, { live: 0, sad: 1, gaze: [-g.i * 0.3 * look, 0.2 * (1 - look)] }); }); pop.update(dt); };
  requestAnimationFrame(() => requestAnimationFrame(onReady));
  return { ask(i) { want = 0; KIT.forEach(([g, q], j) => setTimeout(() => { g.visible = q.visible = j === i; }, 260)); st.once(); }, pick() { want = 1; a.hop(); setTimeout(() => pop.fire([C.red, "#ffffff", "#ffd15c", "#4E6AAF"], 0, 1.8, 1), 200); st.once(); } };
}
