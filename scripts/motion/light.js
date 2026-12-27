import { THREE, PI, clamp, cos, lerp, sin, sm, span } from "./actors.js";
const TAU = 2 * PI, V = (a) => new THREE.Vector3(...a);
export function studio({ top, low, lamps }, W = 512, H = 256) {
  const d = new Float32Array(W * H * 4), v = new THREE.Vector3(), L = lamps.map((l) => ({ ...l, d: V(l.dir).normalize() }));
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const phi = ((i + 0.5) / W) * TAU - PI, th = ((j + 0.5) / H) * PI - PI / 2, k = (j * W + i) * 4; v.set(cos(th) * cos(phi), sin(th), cos(th) * sin(phi)); const u = clamp(v.y * 0.5 + 0.5) ** 1.3; for (let c = 0; c < 3; c++) d[k + c] = lerp(low[c], top[c], u); for (const l of L) { const a = Math.acos(clamp(v.dot(l.d), -1, 1)), q = 1 - sm(span(a, l.size * 0.82, l.size)); for (let c = 0; c < 3; c++) d[k + c] += l.color[c] * l.power * q; } d[k + 3] = 1; }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; return t;
}
