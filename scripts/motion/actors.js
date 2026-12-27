// The cast: a little billboard called Billy, his grey neighbours, and the peg people who ignore them.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export const { sin, cos, PI, min, max, abs, floor } = Math;
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => clamp((t - a) / (b - a)), sm = (t) => t * t * (3 - 2 * t);
export const E = { lin: (t) => t, io: sm, out: (t) => 1 - (1 - t) ** 3, out5: (t) => 1 - (1 - t) ** 5, in: (t) => t ** 3, in2: (t) => t * t, out2: (t) => 1 - (1 - t) ** 2, back: (t) => { const c = 2.2; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; }, spring: (t) => t >= 1 ? 1 : 1 - Math.exp(-5.5 * t) * cos(t * 15) };
/** Keyframes: [[time, value, ease into this key], ...] */
export const key = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], E[ks[i][2] || "io"](span(t, ks[i - 1][0], ks[i][0]))); return ks.at(-1)[1]; };
export const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const C = { red: "#E84425", navy: "#111a33", blue: "#4E6AAF", cream: "#FFF3DF", sun: "#FFB52E", ink: "#141a2c" };
export const mat = (color, roughness = 0.5, more = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0, side: THREE.DoubleSide, ...more });
export const toy = (color, more = {}) => mat(color, 0.38, { clearcoat: 0.55, clearcoatRoughness: 0.18, ...more });
export const M = (g, m, x = 0, y = 0, z = 0, p = null) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p?.add(o); return o; };
export const G = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p?.add(g); return g; };
export const rbox = (w, h, d, r = 0.08, s = 5) => new RoundedBoxGeometry(w, h, d, s, min(r, w / 2.01, h / 2.01, d / 2.01));
export const ball = (r, a = 40, b = 28) => new THREE.SphereGeometry(r, a, b), pill = (r, l) => new THREE.CapsuleGeometry(r, l, 10, 24);
const cap = (r, th) => new THREE.SphereGeometry(r, 40, 16, 0, 2 * PI, 0, th).rotateX(PI / 2);   // a cap of a sphere, facing +z
export const FONT = "\"Space Grotesk\"";
export const tex = (w, h, px, draw) => { const c = document.createElement("canvas"); c.width = Math.round(w * px); c.height = Math.round(h * px); const g = c.getContext("2d"); draw(g, c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const fit = (g, s, x, y, maxW, size, weight = 900) => { g.textAlign = "center"; g.textBaseline = "alphabetic"; do { g.font = `${weight} ${size}px ${FONT}`; size *= 0.97; } while (g.measureText(s).width > maxW); g.fillText(s, x, y); };

const LID = new THREE.Color("#f6d3ae");
export function billy(scene, o = {}) {
  const root = G(scene), sq = G(root), body = G(sq, 0, 1.52, 0), grey = { frame: new THREE.Color("#868d99"), face: new THREE.Color("#c9ccd1"), limb: new THREE.Color("#5b616d"), shoe: new THREE.Color("#777d88") }, live = { frame: new THREE.Color(o.frame || "#ee4c26"), face: new THREE.Color("#fffaf2"), limb: new THREE.Color(o.limb || C.navy), shoe: new THREE.Color("#ffffff") };
  const m = { frame: toy("#fff"), face: mat("#fff", 0.5), limb: mat("#fff", 0.45), shoe: toy("#fff") };
  const W = 2.05, H = 1.86;
  M(rbox(W, H, 0.44, 0.2, 8), m.frame, 0, 0, 0, body);
  M(rbox(W - 0.26, H - 0.26, 0.1, 0.12, 6), m.face, 0, 0, 0.2, body); M(rbox(W - 0.26, H - 0.26, 0.1, 0.12, 6), m.face, 0, 0, -0.2, body);
  const ph = 0.4, write = (name) => tex(1.6, ph, 480, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = C.navy; fit(g, name, w / 2, h * 0.72, w * 0.94, h * 0.7); }), label = write(o.label || "YOUR BUSINESS");
  m.label = mat("#fff", 0.5, { map: label }); M(new THREE.PlaneGeometry(1.6, ph), m.label, 0, -0.55, 0.2515, body);
  // eyes
  const white = mat("#fbfaf6", 0.12, { clearcoat: 1, clearcoatRoughness: 0.02 }), iris = mat(o.iris || "#3f6fd8", 0.25, { clearcoat: 1 }), pupil = mat("#080b14", 0.08, { clearcoat: 1 }), glint = mat("#ffffff", 0.3, { emissive: "#ffffff", emissiveIntensity: 1.6 }), ink = mat(C.ink, 0.4), eyes = [];
  for (const s of [-1, 1]) {
    const skin = toy("#fff");
    const e = G(body, s * 0.345, 0.3, 0.235); e.scale.set(1, 1.12, 0.62);
    M(ball(0.315), white, 0, 0, 0, e); const look = G(e); M(cap(0.3205, 0.64), iris, 0, 0, 0, look); M(cap(0.3235, 0.43), pupil, 0, 0, 0, look);
    const gl = G(e); const g1 = M(cap(0.3275, 0.15), glint, 0, 0, 0, gl); g1.rotation.set(-0.3, 0.26, 0); const g2 = M(cap(0.327, 0.07), glint, 0, 0, 0, gl); g2.rotation.set(0.24, -0.22, 0);
    const lid = M(new THREE.SphereGeometry(0.338, 40, 20, 0, 2 * PI, 0, PI / 2), skin, 0, 0, 0, e), low = M(new THREE.SphereGeometry(0.336, 40, 20, 0, 2 * PI, PI / 2, PI / 2), skin, 0, 0, 0, e);
    M(new THREE.TorusGeometry(0.339, 0.017, 12, 64).rotateX(PI / 2), ink, 0, 0, 0, lid);
    const brow = G(body, s * 0.36, 0.78, 0.34); M(pill(0.05, 0.27).rotateZ(PI / 2), ink, 0, 0, 0, brow);
    eyes.push({ s, e, look, gl, lid, low, brow, skin });
  }
  // mouth: a line that bends both ways, and an open grin
  const line = M(new THREE.TorusGeometry(0.19, 0.03, 12, 40, PI * 0.8).rotateZ(PI * 1.1).translate(0, 0.12, 0), ink, 0, -0.17, 0.26, body);
  const half = new THREE.Shape(); half.moveTo(-0.27, 0); half.absarc(0, 0, 0.27, PI, 2 * PI, false); half.lineTo(-0.27, 0);
  const grin = G(body, 0, -0.08, 0.245); M(new THREE.ExtrudeGeometry(half, { depth: 0.02, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.012, bevelSegments: 4, curveSegments: 32 }), mat("#4a0f16", 0.4), 0, 0, 0, grin); const tongue = M(ball(0.15), toy("#ff7a6b"), 0, -0.185, 0.02, grin); tongue.scale.set(1, 0.48, 0.2); M(rbox(0.4, 0.07, 0.03, 0.014), mat("#fff", 0.2), 0, -0.028, 0.036, grin);
  // limbs
  const arms = [-1, 1].map((s) => { const a = G(body, s * (W / 2 - 0.02), -0.12, 0), up = M(pill(0.085, 0.36), m.limb, 0, -0.21, 0, a), el = G(a, 0, -0.42, 0); M(pill(0.082, 0.32), m.limb, 0, -0.19, 0, el); const hand = G(el, 0, -0.45, 0); M(ball(0.165), m.shoe, 0, 0, 0, hand); M(pill(0.058, 0.09), m.shoe, -s * 0.13, 0.07, 0.03, hand).rotation.z = s * 0.7; return { s, a, el, up }; });
  const legs = [-1, 1].map((s) => { const l = G(sq, s * 0.44, 0.68, 0); M(pill(0.105, 0.5), m.limb, 0, -0.27, 0, l); const f = G(l, 0, -0.55, 0); const sh = M(ball(0.225), m.shoe, 0, 0.005, 0.09, f); sh.scale.set(0.92, 0.62, 1.42); return { s, l, f }; });
  const shoeMin = 0.0;
  return { live, grey, rename(name) { m.label.map.dispose(); m.label.map = write(name); }, root, body, m, eyes, hands: arms.map((q) => q.el.children[1]), pose(p) {
    p = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, sq: 1, lean: 0, lid: 0, low: 0, gx: 0, gy: 0, brow: 0, tilt: 0, smile: 0.4, open: 0, aL: 0.25, aR: 0.25, eL: 0.2, eR: 0.2, fL: 0, fR: 0, lL: 0, lR: 0, live: 1, eye: 1, ...p };
    root.position.set(p.x, p.y + shoeMin, p.z); root.rotation.set(p.rx, p.ry, p.rz, "YXZ");
    const w = 1 / Math.sqrt(max(0.3, p.sq)); sq.scale.set(w, p.sq, w); body.rotation.set(p.lean, 0, 0);
    eyes.forEach(({ s, e, look, gl, lid, low, brow }) => { const L = s < 0 ? (p.lidL ?? p.lid) : (p.lidR ?? p.lid); e.scale.set(p.eye, 1.12 * p.eye, 0.62 * p.eye); look.rotation.set(-p.gy, p.gx, 0); gl.rotation.set(-p.gy * 0.75, p.gx * 0.75, 0); lid.rotation.x = lerp(-1.12, 0.24, L); low.rotation.x = lerp(1.12, 0.2, max(p.low, L > 0.9 ? 1 : 0)); brow.position.y = 0.72 + p.brow * 0.12; brow.rotation.z = -s * p.tilt; });
    line.scale.set(1, p.smile || 0.02, 1); line.position.y = -0.17 + (p.smile < 0 ? -0.07 : 0); const o = p.open; line.scale.multiplyScalar(o > 0.12 ? 0.001 : 1); grin.scale.set(o > 0.12 ? lerp(0.7, 1, o) : 0.001, o > 0.12 ? o : 0.001, o > 0.12 ? 1 : 0.001);
    arms.forEach(({ s, a, el }) => { const r = s < 0 ? p.aL : p.aR, b = s < 0 ? p.eL : p.eR, f = s < 0 ? p.fL : p.fR; a.rotation.set(-f, 0, s * r); el.rotation.set(0, 0, s * b); });
    legs.forEach(({ s, l, f }) => { const r = s < 0 ? p.lL : p.lR; l.rotation.set(-r, 0, 0); f.rotation.x = r * 0.6; });
    for (const k of ["frame", "face", "limb", "shoe"]) m[k].color.lerpColors(grey[k], live[k], p.live);
    // a closing lid takes the warm face colour, so a wink reads as skin and not as a red ball
    eyes.forEach(({ s, skin }) => { const L = s < 0 ? (p.lidL ?? p.lid) : (p.lidR ?? p.lid); skin.color.copy(m.frame.color).lerp(LID, p.live * span(L, 0.03, 0.35)); });
    m.label.color.copy(m.face.color);
  } };
}

/** A grey sign that never moves. */
export function sign(scene, words, x, z, tone = "#8b919c") {
  const g = G(scene, x, 0, z), f = mat(tone, 0.6), p = mat("#c3c7cd", 0.7), W = 2.05, H = 1.86;
  M(rbox(W, H, 0.3, 0.16, 6), f, 0, 1.75, 0, g); M(rbox(0.2, 1, 0.2, 0.05), f, 0, 0.5, 0, g); M(new THREE.CylinderGeometry(0.42, 0.5, 0.12, 40), f, 0, 0.06, 0, g);
  M(new THREE.PlaneGeometry(W - 0.3, H - 0.3), mat("#fff", 0.7, { map: tex(W - 0.3, H - 0.3, 420, (c, w, h) => { c.fillStyle = "#c3c7cd"; c.fillRect(0, 0, w, h); c.fillStyle = "#666c78"; const n = words.length; words.forEach((s, i) => fit(c, s, w / 2, h * (0.5 + (i - (n - 1) / 2) * 0.34 + 0.12), w * 0.84, h * 0.32, 800)); }) }), 0, 1.75, 0.1515, g);
  return g;
}

const SKIN = ["#f2c7a0", "#d99e6e", "#a86d43", "#7a4a2d", "#f7d8bd"], HAIR = ["#2a1d18", "#5a3521", "#c98b3c", "#1b1b22", "#8c8f98", "#a8432a"], TOP = [C.red, "#ffffff", "#6f8fdc", C.navy, C.red, "#ffffff", "#4E6AAF", "#ff8a6e"];
const profile = [[0, 0], [0.34, 0], [0.385, 0.04], [0.39, 0.12], [0.35, 0.5], [0.27, 0.86], [0.16, 1.02], [0, 1.06]].map(([a, b]) => new THREE.Vector2(a, b));
const lathe = new THREE.LatheGeometry(new THREE.SplineCurve(profile.slice(1)).getPoints(30), 40);
export function peg(scene, i, dull = 0) {
  const r = rng(i * 977 + 5), q = new THREE.Color("#9aa0aa"), col = (c, k = dull) => new THREE.Color(c).lerp(q, k), root = G(scene), b = G(root), top = toy(col(TOP[i % TOP.length])), skin = mat(col(SKIN[floor(r() * SKIN.length)], dull * 0.8), 0.5), hair = mat(col(HAIR[floor(r() * HAIR.length)], dull * 0.7), 0.6), ink = mat("#10131d", 0.15, { clearcoat: 1 });
  const s = 0.92 + r() * 0.28; M(lathe, top, 0, 0, 0, b); const head = G(b, 0, 1.02, 0); M(ball(0.33), skin, 0, 0.27, 0, head);
  const style = floor(r() * 4); M(new THREE.SphereGeometry(0.352, 40, 24, 0, 2 * PI, 0, style === 1 ? 1.35 : 1.6), hair, 0, 0.285, -0.025, head).rotation.x = -0.5; if (style === 0) M(ball(0.15), hair, 0, 0.66, -0.1, head); if (style === 2) for (const k of [-1, 1]) M(ball(0.13), hair, k * 0.33, 0.35, -0.12, head);
  if (style === 3) { M(new THREE.CylinderGeometry(0.36, 0.37, 0.08, 40), top, 0, 0.42, 0, head); }
  const eyes = [-1, 1].map((k) => { const e = G(head, k * 0.115, 0.29, 0.293); const o = M(ball(0.05, 24, 16), ink, 0, 0, 0, e); o.scale.z = 0.6; M(ball(0.016, 12, 8), mat("#fff", 0.3, { emissive: "#fff", emissiveIntensity: 1.2 }), 0.014, 0.02, 0.028, e); return e; }), mouth = M(ball(0.07, 24, 16), mat("#5a1720", 0.4), 0, 0.14, 0.3, head);
  const glow = new THREE.MeshPhysicalMaterial({ color: "#dfeaff", emissive: "#a9c8ff", emissiveIntensity: 1.4, roughness: 0.4, side: THREE.DoubleSide });
  const hold = G(b, 0, 0.7, 0), ph = G(hold, 0, 0, 0.5); M(rbox(0.25, 0.4, 0.035, 0.04), mat("#15181f", 0.3), 0, 0, 0, ph); M(new THREE.PlaneGeometry(0.21, 0.35), glow, 0, 0, -0.019, ph); const arms = [-1, 1].map((k) => { const a = G(b, k * 0.3, 0.72, 0); M(pill(0.062, 0.3).rotateX(PI / 2).translate(0, 0, 0.17), top, 0, 0, 0, a); M(ball(0.082, 24, 16), skin, 0, 0, 0.4, a); return a; });
  /** wow 0: head in the phone. wow 1: looking up, mouth open, arms up. */
  return { root, i, pose({ x, z, y = 0, ry = 0, rz = 0, wow = 0, up = 0.12, sq = 1, turn = 0 }) { root.position.set(x, y, z); root.rotation.set(0, ry, rz); const w = 1 / Math.sqrt(sq); root.scale.set(s * w, s * sq, s * w); head.rotation.set(lerp(0.52, -up, wow), turn, 0); eyes.forEach((e) => { e.scale.set(lerp(1, 1.45, wow), lerp(0.75, 1.55, wow), 1); }); mouth.scale.set(lerp(0.5, 1, wow), lerp(0.12, 1.25, wow), 0.35); hold.rotation.x = lerp(0, 0.9, wow); ph.rotation.x = lerp(-0.6, -0.2, wow); arms.forEach((a, k) => { const q = k ? 1 : -1; a.rotation.set(lerp(-0.02, -1.15, wow), lerp(-q * 0.5, q * 0.3, wow), 0, "YXZ"); }); hold.position.set(0, lerp(0.74, 0.5, wow), 0); hold.scale.setScalar(wow > 0.35 ? 0.001 : 1); } };
}
export { THREE };
