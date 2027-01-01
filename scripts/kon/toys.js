// Soft toys drawn once as pictures for the page: onigiri, cherry blossom, train and the round letter buttons.
import { Group, Mesh, SphereGeometry, BoxGeometry, Vector3, Color } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { furry, groom, solid, srgb } from './fur.js';
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, A = new Color();
const mold = (fn, seg = 220) => { const g = new SphereGeometry(1, seg, seg * .7 | 0), p = g.attributes.position, v = new Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };

export function onigiri() {
  const g = mold(v => {
    const a = Math.atan2(v.y, v.x), r = Math.hypot(v.x, v.y), t = ((a - Math.PI / 2) % (2 * Math.PI / 3) + 2 * Math.PI) % (2 * Math.PI / 3) - Math.PI / 3, flat = .74 / Math.cos(t), R = Math.pow(Math.pow(flat, -7) + Math.pow(1.0, -7), -1 / 7);
    v.x *= R; v.y = v.y * R - .06; v.z *= .5; });
  return furry(groom(g, (v, n, c, f) => { const nori = sm(.43, .40, Math.abs(v.x) + Math.sin(v.y * 30) * .008) * sm(.02, -.02, v.y); srgb(c, '#fffaf0').lerp(srgb(A, '#24422f'), nori); f.set(v.x * .6, -.4, 0); return 1 - nori * .45; }), { len: .13, shells: 60, density: 42, rim: .5, clump: .3 });
}
export function sakura() {
  const g = mold(v => { const a = Math.atan2(v.y, v.x), r = Math.hypot(v.x, v.y), k = Math.abs(Math.cos(2.5 * (a - Math.PI / 2))), notch = Math.exp(-(((a - Math.PI / 2 + 4 * Math.PI + Math.PI / 5) % (2 * Math.PI / 5) - Math.PI / 5) ** 2) / .012), R = .52 + .58 * Math.pow(k, .6) - .13 * notch; v.x *= R; v.y *= R; v.z *= .34 * (.55 + .45 * k) + .1 * (1 - r); }, 300);
  const o = new Group(); o.add(furry(groom(g, (v, n, c, f) => { const r = Math.hypot(v.x, v.y); srgb(c, '#ffb3cb').lerp(srgb(A, '#ff7ba4'), sm(.62, .1, r)); f.set(v.x * .8, v.y * .8 - .2, 0); return 1; }), { len: .1, shells: 56, density: 46, rim: .6, clump: .3 }));
  const m = mold(v => { v.multiplyScalar(.2); v.z *= .8; }, 80); m.translate(0, 0, .4); o.add(furry(groom(m, (v, n, c) => { srgb(c, '#ffc93a'); return 1; }), { len: .09, shells: 40, density: 50, order: 2 })); return o;
}
export function train() {
  const o = new Group(), W = 1.06, H = 1.2, L = 3.1, R = .2, b = new BoxGeometry(W, H, L, 40, 72, 110), p = b.attributes.position, nn = b.attributes.normal, q0 = new Vector3(), q1 = new Vector3();
  for (let i = 0; i < p.count; i++) { q0.fromBufferAttribute(p, i); q1.set(Math.max(-W / 2 + R, Math.min(W / 2 - R, q0.x)), Math.max(-H / 2 + R, Math.min(H / 2 - R, q0.y)), Math.max(-L / 2 + R, Math.min(L / 2 - R, q0.z))); q0.sub(q1).normalize(); nn.setXYZ(i, q0.x, q0.y, q0.z); q1.addScaledVector(q0, R); p.setXYZ(i, q1.x, q1.y, q1.z); }
  o.add(furry(groom(b, (v, n, c, f) => { const red = Math.max(sm(-.2, -.24, v.y), sm(.36, .40, v.y)); srgb(c, '#fff0d6').lerp(srgb(A, '#ef4a2c'), red); f.set(0, -.5, 0); return 1; }), { len: .045, shells: 44, density: 62, rim: .5, clump: .15 }));
  const box = (w, h, d, x, y, z, c = '#24406b', gloss = 1) => { const m = new Mesh(new RoundedBoxGeometry(w, h, d, 6, Math.min(w, h, d) * .45), solid(c, { gloss })); m.position.set(x, y, z); o.add(m); return m; };
  const F = L / 2 + .035;
  box(.25, .4, .08, -.35, .11, F); box(.25, .4, .08, .35, .11, F); box(.24, .34, .08, 0, .14, F); // windscreen and middle door
  box(.3, .86, .05, 0, -.1, F - .015, '#f6e3c2', .3);
  for (const x of [-.36, .36]) { const r = new Mesh(new SphereGeometry(.095, 28, 20), solid('#fff3c4', { gloss: 1 })); r.scale.z = .5; r.position.set(x, -.33, F + .01); o.add(r); const q = new Mesh(new SphereGeometry(.045, 20, 14), solid('#c31f1a', { gloss: 1 })); q.scale.z = .5; q.position.set(x * .62 + (x > 0 ? .0 : 0), -.33, F + .01); o.add(q); }
  box(.5, .13, .06, 0, .46, F - .01, '#fff7df', .4);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const z = -1.3 + i * .52, door = i === 1 || i === 4; if (door) box(.05, .84, .36, s * (W / 2 + .02), -.06, z, '#f6e3c2', .3); box(.08, .36, door ? .2 : .36, s * (W / 2 + .035), .1, z); }
  box(.86, .2, L * .9, 0, -H / 2 - .06, 0, '#39415a', .4); box(.3, .14, .2, 0, -H / 2 - .02, L / 2 + .06, '#566079', .6);
  box(.56, .12, .8, 0, H / 2 + .07, -.5, '#aab3c2', .5);
  for (const s of [-1, 1]) { const r = box(.035, .5, .035, s * .16, H / 2 + .26, .5, '#6b7488', .6); r.rotation.x = .6; const q = box(.035, .5, .035, s * .16, H / 2 + .5, .48, '#6b7488', .6); q.rotation.x = -.7; } box(.7, .035, .05, 0, H / 2 + .68, .33, '#6b7488', .6);
  return o;
}
export function button(ch, bg, ink = '#ffffff') {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#000'; x.fillRect(0, 0, S, S); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 300px "Hiragino Maru Gothic ProN","Hiragino Sans"'; x.lineWidth = 12; x.strokeStyle = '#fff'; x.lineJoin = 'round'; x.fillText(ch, S / 2, S / 2 + 8); x.strokeText(ch, S / 2, S / 2 + 8);
  const d = x.getImageData(0, 0, S, S).data, at = (u, v) => { const i = (Math.min(S - 1, Math.max(0, v | 0)) * S + Math.min(S - 1, Math.max(0, u | 0))) * 4; return d[i] / 255; };
  const g = mold(v => { v.z *= .42; const r = Math.hypot(v.x, v.y); v.x *= 1 + .0 * r; }, 420);
  return furry(groom(g, (v, n, c2, f) => { const k = v.z > 0 ? at((v.x / 1.0 * .5 + .5) * S, (.5 - v.y / 1.0 * .5) * S) : 0; srgb(c2, bg).lerp(srgb(A, ink), k); f.set(v.x * .5, v.y * .5 - .15, 0); return 1 - k * .2; }), { len: .09, shells: 50, density: 52, rim: .5, clump: .2 });
}
