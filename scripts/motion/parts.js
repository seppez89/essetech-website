// The Essetech web cast: seven little billboards, one per trade, each with a hat and a prop, looping for one second.
import { THREE, C, G, M, PI, abs, ball, billy, cos, max, mat, min, pill, rbox, sin, tex, toy } from "./actors.js";
const TAU = 2 * PI, cyl = (a, b, h, n = 48) => new THREE.CylinderGeometry(a, b, h, n), tor = (r, q, arc = TAU) => new THREE.TorusGeometry(r, q, 16, 56, arc), lathe = (p) => new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), 64);
const steel = () => mat("#c9d2e2", 0.24, { metalness: 0.75, clearcoat: 0.6 });
export const PROP = {
  wrench(g) { const m = steel(); M(rbox(0.17, 1.0, 0.12, 0.05), m, 0, 0.1, 0, g); const j = M(tor(0.21, 0.085, PI * 1.45), m, 0, 0.78, 0, g); j.rotation.z = PI * 0.775 + PI; M(rbox(0.2, 0.5, 0.16, 0.07), toy(C.red), 0, -0.2, 0, g); },
  cup(g) { M(lathe([[0, -0.36], [0.24, -0.36], [0.34, 0.36], [0.3, 0.36], [0, 0.3]]), toy("#ffffff"), 0, 0.1, 0, g); M(lathe([[0.272, -0.13], [0.345, 0.2], [0.355, 0.2], [0.282, -0.13]]), toy("#7a4527"), 0, 0.1, 0, g); M(cyl(0.37, 0.38, 0.09), toy("#3a2418"), 0, 0.48, 0, g); M(cyl(0.29, 0.33, 0.07), toy("#3a2418"), 0, 0.55, 0, g); },
  flower(g, col = "#ffffff") { M(pill(0.035, 0.7), toy("#2f8f5b"), 0, -0.2, 0, g); const l = M(ball(0.16), toy("#38a869"), 0.15, -0.2, 0, g); l.scale.set(1, 0.42, 0.3); l.rotation.z = 0.5; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, p = M(ball(0.17), toy(col), cos(a) * 0.24, 0.42 + sin(a) * 0.24, 0, g); p.scale.z = 0.5; } M(ball(0.16), toy("#FFB52E"), 0, 0.42, 0.07, g); },
  hammer(g) { M(pill(0.075, 0.95), toy("#c98a4b"), 0, 0.05, 0, g); M(rbox(0.62, 0.27, 0.27, 0.07), steel(), 0, 0.6, 0, g); M(cyl(0.17, 0.17, 0.12).rotateZ(PI / 2), steel(), 0.35, 0.6, 0, g); },
  dumbbell(g) { M(cyl(0.065, 0.065, 1.0).rotateZ(PI / 2), steel(), 0, 0, 0, g); for (const s of [-1, 1]) { M(cyl(0.3, 0.3, 0.15).rotateZ(PI / 2), toy(C.navy), s * 0.4, 0, 0, g); M(cyl(0.22, 0.22, 0.13).rotateZ(PI / 2), toy(C.red), s * 0.55, 0, 0, g); } },
  brush(g) { M(rbox(0.13, 1.25, 0.1, 0.05), toy("#ffffff"), 0, 0.05, 0, g); M(rbox(0.15, 0.4, 0.17, 0.05), toy("#4aa8ff"), 0, 0.52, 0.12, g); M(rbox(0.145, 0.4, 0.06, 0.03), toy("#ffffff"), 0, 0.52, 0.22, g); },
  tooth(g) { const m = toy("#ffffff"); for (const s of [-1, 1]) { const c = M(ball(0.34), m, s * 0.2, 0.2, 0, g); c.scale.set(1, 1, 0.85); const r = M(pill(0.14, 0.4), m, s * 0.22, -0.25, 0, g); r.rotation.z = s * 0.14; } M(ball(0.36), m, 0, 0.08, 0, g); },
  play(g) { M(rbox(1.15, 1.15, 0.3, 0.27, 8), toy(C.red), 0, 0, 0, g); const s = new THREE.Shape(); s.moveTo(-0.2, 0.28); s.lineTo(0.31, 0); s.lineTo(-0.2, -0.28); M(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 5 }), toy("#fff"), 0, 0, 0.14, g); },
  heart(g) { const s = new THREE.Shape(); s.moveTo(0, -0.46); s.bezierCurveTo(-0.85, 0.02, -0.52, 0.62, 0, 0.25); s.bezierCurveTo(0.52, 0.62, 0.85, 0.02, 0, -0.46); M(new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.12, bevelSegments: 8, curveSegments: 40 }), toy("#ff5f7e"), 0, 0, -0.1, g); },
  bubble(g) { M(rbox(1.35, 0.92, 0.3, 0.3, 8), toy("#ffffff"), 0, 0.1, 0, g); const t = M(new THREE.ConeGeometry(0.2, 0.42, 32), toy("#ffffff"), -0.35, -0.42, 0, g); t.rotation.z = PI - 0.35; t.scale.z = 0.7; for (const x of [-0.32, 0, 0.32]) M(ball(0.105), toy(C.blue), x, 0.1, 0.15, g); },
  star(g) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.27 : 0.58; s[i ? "lineTo" : "moveTo"](cos(a) * r, sin(a) * r); } s.closePath(); M(new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.1, bevelSegments: 7 }), toy("#FFB52E"), 0, 0, -0.06, g); },
  bean(g) { const b = M(ball(0.42), toy("#6b3a1e"), 0, 0, 0, g); b.scale.set(0.72, 1, 0.6); const l = M(tor(0.42, 0.035, PI), toy("#3a1d0e"), 0, 0, 0.02, g); l.rotation.set(0, PI / 2, PI / 2 * 0); l.scale.set(0.62, 1, 1); l.rotation.z = -PI / 2; },
  brick(g) { M(rbox(1.2, 0.58, 0.56, 0.07), toy("#d9603c"), 0, 0, 0, g); for (const x of [-0.3, 0, 0.3]) M(cyl(0.1, 0.1, 0.04), toy("#8f3519"), x, 0.285, 0, g); },
  drop(g) { M(lathe(Array.from({ length: 33 }, (_, i) => { const q = i / 32 * PI; return [max(0, 0.42 * sin(q) * Math.pow(sin(q / 2 + PI / 2), 0.9)), -0.5 * cos(q) + 0.08 + (q > PI / 2 ? 0.18 * Math.pow((q - PI / 2) / (PI / 2), 2) : 0)]; })), mat("#5fb4ff", 0.08, { clearcoat: 1 }), 0, 0, 0, g); },
};
export const HAT = {
  cap(b, col) { const m = toy(col), g = G(b, 0, 0.9, 0); const d = M(new THREE.SphereGeometry(0.62, 48, 24, 0, TAU, 0, PI / 2), m, 0, 0, 0, g); d.scale.set(1.12, 0.9, 0.8); const v = M(cyl(0.6, 0.6, 0.075), toy(C.red), 0, 0.03, 0.42, g); v.scale.set(1.0, 1, 0.85); v.rotation.x = 0.2; M(ball(0.07), m, 0, 0.46, 0, g); },
  beret(b, col) { const g = G(b, 0.12, 0.93, 0), d = M(ball(0.7), toy(col), 0, 0.12, 0, g); d.scale.set(1.12, 0.36, 0.8); M(pill(0.045, 0.12), toy(col), 0, 0.4, 0, g); g.rotation.z = -0.12; },
  crown(b) { ["#ffffff", "#ffd1dc", "#fff2b8", "#ffffff", "#ffd1dc"].forEach((c, i) => { const x = (i - 2) * 0.41, f = G(b, x, 1.0 - abs(i - 2) * 0.02, 0.1); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, p = M(ball(0.115), toy(c), cos(a) * 0.15, sin(a) * 0.15, 0, f); p.scale.z = 0.6; } M(ball(0.1), toy("#FFB52E"), 0, 0, 0.06, f); }); },
  hard(b, col) { const m = toy(col), g = G(b, 0, 0.9, 0); const d = M(new THREE.SphereGeometry(0.7, 48, 24, 0, TAU, 0, PI / 2), m, 0, 0.02, 0, g); d.scale.set(1.06, 0.85, 0.82); const v = M(cyl(0.8, 0.84, 0.08), m, 0, 0.02, 0.06, g); v.scale.set(1.04, 1, 0.8); const r = M(tor(0.6, 0.07, PI), m, 0, 0.02, 0, g); r.rotation.y = PI / 2; r.scale.set(0.98, 1.02, 1.6); },
  band(b, col) { M(rbox(2.12, 0.2, 0.52, 0.08), toy(col), 0, 0.79, 0, b); M(rbox(2.13, 0.06, 0.53, 0.03), toy("#fff"), 0, 0.79, 0, b); },
  light(b) { M(tor(0.5, 0.05, PI), steel(), 0, 0.88, 0.08, b); const g = G(b, 0, 1.36, 0.16); M(cyl(0.24, 0.24, 0.12).rotateX(PI / 2), steel(), 0, 0, 0, g); M(cyl(0.18, 0.18, 0.14).rotateX(PI / 2), mat("#eaf6ff", 0.2, { emissive: "#dff3ff", emissiveIntensity: 0.7 }), 0, 0, 0.01, g); },
  party(b) { const g = G(b, 0, 0.9, 0); M(new THREE.ConeGeometry(0.4, 0.86, 48), toy(C.navy), 0, 0.42, 0, g); for (const [y, r] of [[0.12, 0.375], [0.36, 0.26], [0.58, 0.16]]) M(tor(r, 0.035).rotateX(PI / 2), toy("#fff"), 0, y, 0, g); M(ball(0.13), toy("#fff"), 0, 0.88, 0, g); g.rotation.z = -0.1; },
};
export const CAST = {
  you: { label: "YOUR BUSINESS", hat: ["party"], frame: "#ee4c26", move: "cheer" },
  plumber: { label: "PLUMBER", hat: ["cap", "#111a33"], prop: "wrench", frame: "#4a78e0", move: "wave" },
  cafe: { label: "CAFE", hat: ["beret", "#6b3a1e"], prop: "cup", frame: "#d98238", limb: "#5a3018", iris: "#8a5128", move: "sway" },
  florist: { label: "FLORIST", hat: ["crown"], prop: "flower", frame: "#ec6489", limb: "#8c2647", iris: "#2f9a66", move: "sway" },
  builder: { label: "BUILDER", hat: ["hard", "#ffffff"], prop: "hammer", frame: "#ffae1c", move: "wave" },
  gym: { label: "GYM", hat: ["band", "#ee4c26"], prop: "dumbbell", frame: "#7a58dc", limb: "#2f2069", iris: "#6a49c9", move: "lift" },
  dentist: { label: "DENTIST", hat: ["light"], prop: "brush", frame: "#22b294", limb: "#0f5a50", iris: "#1a9b84", move: "wave" },
};
