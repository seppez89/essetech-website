// The live mascot on /level-up-japanese/. He opens the page, drops away, then peeks in from the corner.
// Build: bash scripts/kon/build.sh <node_modules with three and esbuild>
import { Scene, PerspectiveCamera, WebGLRenderer, LinearSRGBColorSpace } from 'three';
import { makeFox } from './fox.js';
import { shared } from './fur.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const spring = t => t <= 0 ? 0 : 1 - Math.exp(-6.2 * t) * Math.cos(9.5 * t);
// value between keyed times: [[time, value], ...]
const key = (k, t) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return mix(k[i - 1][1], k[i][1], io((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]))); return k[k.length - 1][1]; };

export const INTRO = 3.9; // seconds until he has dropped away

export function start(canvas, { intro = true, onDrop, onReady } = {}) {
  const host = canvas.parentElement, phone = () => innerWidth < 760;
  let r; try { r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { return null; }
  const gl = r.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
  if (/swiftshader|llvmpipe|software|basic render/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '')) { r.dispose(); return null; }
  r.outputColorSpace = LinearSRGBColorSpace; r.setClearAlpha(0);
  const full = phone() ? 26 : 44, fox = makeFox({ shells: full, seg: phone() ? 84 : 112 }), scene = new Scene(), cam = new PerspectiveCamera(22, 1, .1, 60);
  scene.add(fox.root);
  const DIST = 12, WORLD = 2 * DIST * Math.tan(11 * Math.PI / 180); cam.position.z = DIST;
  let W = 1, H = 1, dpr = 1, unit = 1, tier = 0;
  const fit = () => { W = host.clientWidth; H = host.clientHeight; dpr = Math.min(devicePixelRatio || 1, phone() ? 1.6 : 1.75) * [1, .8, .62][tier]; r.setPixelRatio(dpr); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); unit = WORLD / H; };
  fit(); addEventListener('resize', fit);
  // place the middle of his head at a pixel in the hero, with a head width in pixels
  const put = (x, y, w, sq = 0) => { const s = w * unit / 2.7; fox.root.position.set((x - W / 2) * unit, (H / 2 - y) * unit, 0); fox.root.scale.set(s * (1 - sq * .5), s * (1 + sq), s); };
  const P = fox.pose, aim = { x: 0, y: 0 }, eye = { x: 0, y: 0 }; let t = intro ? 0 : INTRO + .3, idle = 0, laugh = -9, blinkAt = 1.9, raf = 0, last = 0, seen = true, paused = false, dropped = !intro, slow = 0, frames = 0, seat = 0, asleep = false, drew = false;

  const spot = () => { // where he peeks from once the page is built
    if (phone()) return { x: W - 54, y: H - 104, w: 228, roll: .2 };
    const w = clamp(Math.min(W * .36, H * .575), 340, 620); return { x: W - w * .36, y: H - w * .33, w, roll: .15 };
  };
  addEventListener('pointermove', e => { const b = host.getBoundingClientRect(), s = spot(); aim.x = clamp((e.clientX - b.left - s.x) / (W * .55), -1, 1); aim.y = clamp(-(e.clientY - b.top - s.y) / (H * .6), -1, 1); idle = 0; }, { passive: true });

  function step(dt) {
    t += dt; idle += dt; shared.uT.value += dt;
    if (!phone() && idle > 3.2 || phone()) { const k = Math.floor(shared.uT.value / 2.6); aim.x = [-.75, .05, -.45, .3, -.9, -.2][k % 6]; aim.y = [.1, .35, -.15, .2, .3, .05][k % 6]; }
    P.earL = Math.max(0, Math.sin(t * 2.1) - .93) * 3.4; P.earR = Math.max(0, Math.sin(t * 1.7 + 2) - .94) * 3.6;
    let blink = 0; if (t > blinkAt) { const b = (t - blinkAt) / .2; blink = b < 1 ? Math.sin(b * Math.PI) : 0; if (b >= 1) blinkAt = t + 1.6 + Math.random() * 3; }
    if (t < INTRO) {
      const w = Math.min(W * (phone() ? 1.02 : .62), H * .84, 820), up = spring(t / .95), out = clamp((t - 3.32) / .5);
      const y = mix(H + w * .9, H * .54, up) - Math.sin(clamp((t - 3.1) / .3) * Math.PI) * 26 + out * out * (H * .5 + w * 1.0);
      const sq = Math.sin(clamp(t / .5) * Math.PI) * .12 - Math.sin(clamp((t - .34) / .36) * Math.PI) * .1 + out * .16;
      const lf = clamp((t - 2.25) / .16) * (1 - clamp((t - 3.2) / .16)), shake = lf * Math.sin(t * 27);
      put(W / 2, y + shake * 7, w, sq + shake * .012);
      P.gx = key([[.75, 0], [.9, -.42], [1.28, -.42], [1.44, .42], [1.86, .42], [2.02, 0]], t); P.gy = key([[.75, 0], [.9, .12], [1.28, .06], [1.44, .14], [2.02, 0]], t);
      P.yaw = key([[.8, 0], [1.08, -.5], [1.3, -.5], [1.62, .5], [1.86, .5], [2.16, 0]], t); P.pitch = key([[0, .25], [.5, -.06], [.9, 0], [2.2, 0], [2.4, -.17], [3.15, -.12], [3.3, .1]], t) + shake * .025;
      P.roll = key([[.8, 0], [1.08, .1], [1.3, .1], [1.62, -.1], [1.86, -.1], [2.16, 0]], t) + lf * Math.sin(t * 9) * .05;
      P.happy = lf; P.open = Math.max(key([[.1, .7], [.7, .2], [1, 0]], t), lf * (.82 + .18 * Math.sin(t * 27))); P.blink = lf ? 0 : blink;
      P.earL += lf * .22; P.earR += lf * .22;
      if (!dropped && t > 3.5) { dropped = true; onDrop && onDrop(); }
    } else {
      if (!dropped) { dropped = true; onDrop && onDrop(); }
      const s = spot(), up = spring((t - INTRO - .25) / 1.05), lt = t - laugh, lf = clamp(lt / .14) * (1 - clamp((lt - 1.25) / .2)), shake = lf * Math.sin(t * 27), k = 1 - Math.exp(-dt * 5), ke = 1 - Math.exp(-dt * 13);
      seat = mix(seat, asleep ? 1 : 0, 1 - Math.exp(-dt * 6));
      eye.x = mix(eye.x, aim.x, ke); eye.y = mix(eye.y, aim.y, ke);
      P.gx = clamp(eye.x * .5 - P.yaw * .35, -.5, .5); P.gy = eye.y * .34;
      P.yaw = mix(P.yaw, aim.x * .46 - .12, k); P.pitch = mix(P.pitch, -aim.y * .24 - lf * .14, k) + shake * .012;
      P.roll = s.roll + Math.sin(t * .9) * .025 + lf * Math.sin(t * 9) * .05;
      P.happy = lf; P.open = Math.max(lf * (.85 + .15 * Math.sin(t * 27)), .0); P.blink = lf ? 0 : blink;
      put(s.x + (1 - Math.min(up, 1)) * s.w * .3, s.y + (1 - up) * s.w * 1.25 + seat * s.w * 1.2 + Math.sin(t * 1.5) * 4 - lf * 14 + shake * 5, s.w, Math.sin(t * 1.5) * .006);
    }
    fox.apply(dt); r.render(scene, cam);
    if (!drew) { drew = true; onReady && onReady(); }
  }
  // stay smooth: fewer layers and pixels on slower machines
  const watch = dt => { frames++; slow = mix(slow, dt, .08); if (frames > 24 && slow > .03 && tier < 2) { tier++; frames = 0; slow = .016; fox.shells([full, full * .7, full * .5][tier]); fit(); } };
  const loop = n => { raf = 0; const real = (n - last) / 1000; last = n; if (real < .5) watch(real); step(Math.min(real, .05)); go(); };
  const go = () => { if (!raf && seen && !paused && !document.hidden) raf = requestAnimationFrame(loop); };
  const wake = () => { last = performance.now(); go(); };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }, { rootMargin: '40px' }).observe(host);
  document.addEventListener('visibilitychange', wake);
  wake();
  return {
    laugh: () => { laugh = t; if (paused) return; wake(); }, hide: v => { asleep = v; }, look: (x, y) => { aim.x = x; aim.y = y; idle = 0; },
    skip: () => { if (t < 3.1) t = 3.1; }, pause: v => { paused = v; if (!v) wake(); }, seek: (v, n = 1) => { paused = true; for (let i = 0; i < n; i++) { t = v - (n - 1 - i) / 60; step(0.0001 + (n > 1 ? 1 / 60 : 0)); } }, get t() { return t; }, spot
  };
}
