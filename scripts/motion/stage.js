// Shared by the homepage 3D scenes: model helpers, plus a loop that only runs on screen and steps down on slow machines.
import { BufferAttribute, Color, Mesh, WebGLRenderer, SRGBColorSpace, NeutralToneMapping, PCFShadowMap } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ---------- helpers ----------
export function paint(geo, color) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.deleteAttribute('uv');
  const c = new Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new BufferAttribute(a, 3));
  return g;
}
export class Kit {
  constructor() { this.parts = []; }
  add(geo, color, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    const g = paint(geo, color);
    if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry);
    g.translate(x, y, z); this.parts.push(g); return this;
  }
  box(w, h, d, color, x, y, z, r = .08, ry = 0) { return this.add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), color, x, y + h / 2, z, ry); }
  mesh(mat) { const m = new Mesh(mergeGeometries(this.parts), mat); m.castShadow = m.receiveShadow = true; return m; }
}
export const ease = t => 1 - Math.pow(1 - t, 3);
export const back = t => { const c = 1.9; return t <= 0 ? 0 : t >= 1 ? 1 : 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export function noGpu(renderer) { const gl = renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|software|basic render/i.test(x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''); }

// step(dt, t) moves the world, view(dt, t) places the camera, both given by the scene.
export function live(el, canvas, cam, scene, { still = false, small = innerWidth < 768, shadows = false, step, view, settle = 6 }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  if (noGpu(renderer)) still = true;
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = shadows; renderer.shadowMap.type = PCFShadowMap;
  let dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75), W = 0, H = 0, t = 0, on = false, raf = 0, last = 0, acc = 0, slow = .016, seen = 0, level = 0, vis = false;
  const fit = () => { renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); };
  const paintOnce = () => { if (W) { view(0, t, W, H); renderer.render(scene, cam); } };
  const finish = () => { still = true; for (let i = 0; i < settle * 20; i++) step(.05, t += .05); for (let i = 0; i < 80; i++) view(.1, t, W || 1, H || 1); };
  function size() { const w = el.clientWidth, h = el.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; cam.aspect = w / h; cam.updateProjectionMatrix(); fit(); if (still || !on) paintOnce(); }
  function frame(n) {
    if (!on) return; raf = requestAnimationFrame(frame);
    const raw = (n - last) / 1000; last = n; acc += raw; if (small && acc < 1 / 45) return; const dt = Math.min(acc, .05); acc = 0;
    if (++seen > 12 && raw < 1) { slow = slow * .92 + raw * .08; if (seen > 40 && slow > .03) { seen = 0; slow = .016; if (++level < 3) { dpr = level === 1 ? Math.min(dpr, 1) : .75; fit(); } else { on = false; cancelAnimationFrame(raf); finish(); paintOnce(); return; } } }
    step(dt, t += dt); view(dt, t, W, H); renderer.render(scene, cam);
  }
  const play = v => { if (still) { if (v) paintOnce(); return; } if (v === on) return; on = v; if (on) { last = performance.now(); raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf); };
  new IntersectionObserver(e => { vis = e[0].isIntersecting; play(vis && !document.hidden); }, { rootMargin: '60px' }).observe(el);
  document.addEventListener('visibilitychange', () => play(vis && !document.hidden)); new ResizeObserver(size).observe(el);
  if (still) finish(); else step(0, 0); size(); el.classList.add('ready');
  return { renderer, redraw: () => still && paintOnce(), isStill: () => still, info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, dpr, slow, level, still, t }) };
}
