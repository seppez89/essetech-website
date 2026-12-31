// Live 3D scale model of Adelaide for the "Who we help" section.
// Build: ./build-town.sh  Output: /motion/town.js
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, InstancedMesh,
  BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, IcosahedronGeometry, TorusGeometry, TubeGeometry,
  PlaneGeometry, ShapeGeometry, Shape, Path, Curve, CurvePath, LineCurve3, QuadraticBezierCurve3, Vector3, Matrix4,
  Color, DirectionalLight, HemisphereLight, TextureLoader, SRGBColorSpace, NeutralToneMapping, PCFShadowMap,
  BufferAttribute, BufferGeometry, Points, DoubleSide, Raycaster, Vector2, ShaderMaterial, AdditiveBlending
} from 'three';
import { Kit, ease, back, clamp, noGpu } from './stage.js';

const C = {
  navy: '#22315f', ink: '#16203f', orange: '#ef5330', coral: '#ff8a62', cream: '#fff6e6', white: '#ffffff', sand: '#ecd9b8',
  glass: '#7fb4ea', glass2: '#a9d2f5', grass: '#8cc56a', grass2: '#79b45b', park: '#9fd07c', road: '#4b5676', line: '#ffffff',
  tree: '#4f9a4e', tree2: '#6bb257', trunk: '#8a5f41', green: '#22b573', red: '#f0392b', stone: '#d9d2c4', yellow: '#ffc94d', water: '#5cb8e6'
};

function windows(k, w, h, d, y0, rows, cols, color = C.glass) {
  const rh = h / rows, cw = w / cols, cd = d / cols;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const y = y0 + rh * r + rh * .24, x = -w / 2 + cw * (c + .5), z = -d / 2 + cd * (c + .5);
    const col = (r * 3 + c * 5) % 7 === 0 ? C.yellow : (r + c) % 3 ? color : C.glass2;
    k.box(cw * .62, rh * .56, .06, col, x, y, d / 2 + .01, .02).box(cw * .62, rh * .56, .06, col, x, y, -d / 2 - .01, .02);
    k.box(.06, rh * .56, cd * .62, col, w / 2 + .01, y, z, .02).box(.06, rh * .56, cd * .62, col, -w / 2 - .01, y, z, .02);
  }
}
function roundRect(hx, hz, r) {
  const p = new CurvePath(), v = (x, z) => new Vector3(x, 0, z);
  p.add(new LineCurve3(v(-hx + r, hz), v(hx - r, hz))); p.add(new QuadraticBezierCurve3(v(hx - r, hz), v(hx, hz), v(hx, hz - r)));
  p.add(new LineCurve3(v(hx, hz - r), v(hx, -hz + r))); p.add(new QuadraticBezierCurve3(v(hx, -hz + r), v(hx, -hz), v(hx - r, -hz)));
  p.add(new LineCurve3(v(hx - r, -hz), v(-hx + r, -hz))); p.add(new QuadraticBezierCurve3(v(-hx + r, -hz), v(-hx, -hz), v(-hx, -hz + r)));
  p.add(new LineCurve3(v(-hx, -hz + r), v(-hx, hz - r))); p.add(new QuadraticBezierCurve3(v(-hx, hz - r), v(-hx, hz), v(-hx + r, hz)));
  return p;
}
function rrShape(S, hx, hz, r) {
  const s = new S(); s.moveTo(-hx + r, -hz); s.lineTo(hx - r, -hz); s.quadraticCurveTo(hx, -hz, hx, -hz + r); s.lineTo(hx, hz - r);
  s.quadraticCurveTo(hx, hz, hx - r, hz); s.lineTo(-hx + r, hz); s.quadraticCurveTo(-hx, hz, -hx, hz - r); s.lineTo(-hx, -hz + r); s.quadraticCurveTo(-hx, -hz, -hx + r, -hz); return s;
}

const SS = 'float ss(float a,float b,float v){float k=clamp((v-a)/(b-a),0.,1.);return k*k*(3.-2.*k);}';
export function mount(stage, opts = {}) {
  let still = !!opts.still; const small = innerWidth < 768;
  const canvas = stage.querySelector('canvas'), bubble = stage.querySelector('.town-tag'), chips = [...stage.querySelectorAll('[data-site]')];
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  // no graphics chip: show a finished still picture instead of a slow animation
  if (noGpu(renderer)) still = true;
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  let dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75);
  let W = 0, H = 0; const scene = new Scene(), cam = new PerspectiveCamera(28, 1, 1, 160);
  const sky = new HemisphereLight('#dcecff', '#d8c49c', 1.45); scene.add(sky);
  const sun = new DirectionalLight('#fff0d6', 2.5); sun.position.set(-16, 26, 14); sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 4, far: 62 });
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; sun.shadow.radius = 5; scene.add(sun);
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: .72, metalness: 0 });
  // at night the painted window colours light up
  const lit = { value: 0 }; mat.onBeforeCompile = s => { s.uniforms.lit = lit; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float lit;').replace('#include <emissivemap_fragment>', 'float yw=step(.8,vColor.r)*step(.4,vColor.g)*step(vColor.b,.2),bw=step(vColor.r,.45)*step(.3,vColor.g)*step(.7,vColor.b);totalEmissiveRadiance+=lit*(vec3(1.,.62,.2)*yw*1.5+vec3(1.,.6,.26)*bw*.95);'); };
  const plain = (color, o = {}) => new MeshStandardMaterial({ color, roughness: .6, ...o });

  // ---------- island ----------
  const RX = 8.4, RZ = 6.3, RR = 2.2, RW = .85;
  const land = new Kit();
  land.add(new CylinderGeometry(17, 17, .7, 96), C.grass, 0, -.36, 0);
  land.add(new CylinderGeometry(17.05, 16.2, 1.3, 96), '#e8d2a6', 0, -1.36, 0);
  scene.add(land.mesh(mat));
  const flat = (shape, color, y) => { const m = new Mesh(new ShapeGeometry(shape, 20), plain(color, { roughness: .9 })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; scene.add(m); return m; };
  const ringRoad = rrShape(Shape, RX + RW, RZ + RW, RR + RW); ringRoad.holes.push(rrShape(Path, RX - RW, RZ - RW, RR - RW * .6));
  flat(ringRoad, C.road, .012);
  flat(rrShape(Shape, RX - RW, RZ - RW, RR - RW * .6), '#efe6d3', .02);
  const lake = new Shape(); lake.absellipse(0, 0, 2.5, 1.15, 0, Math.PI * 2, false, .3); const lm = flat(lake, C.water, .02); lm.position.set(4.5, .02, 10.7); lm.material.roughness = .15;
  // dashes + tram line + paths
  const loop = roundRect(RX, RZ, RR), LEN = loop.getLength(), P = new Vector3(), T = new Vector3();
  const det = new Kit();
  for (let i = 0; i < 44; i++) { loop.getPointAt(i / 44, P); loop.getTangentAt(i / 44, T); det.add(new BoxGeometry(.5, .012, .07), C.line, P.x, .03, P.z, Math.atan2(-T.z, T.x)); }
  for (const z of [-9.32, -8.88]) det.add(new BoxGeometry(27, .05, .07), '#8a90a3', 0, .04, z);
  for (let i = 0; i < 44; i++) det.add(new BoxGeometry(.13, .03, .8), '#b79c78', -13.2 + i * .614, .02, -9.1);
  // hills at the back
  [[-8, -13, 3.6, 1.7], [-3.5, -14, 4.2, 2.3], [2, -14, 4, 1.9], [6.5, -13, 3.8, 2.1]].forEach(([x, z, r, h], i) => { const g = new SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(r * .8, h, 1.9); det.add(g, i % 2 ? C.grass2 : '#86bf66', x, -.02, z); });
  scene.add(det.mesh(mat));

  // ---------- trees ----------
  const spots = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; spots.length < 74 && n < 900; n++) {
    const a = rnd() * 6.283, r = 9 + rnd() * 7, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(x) < RX + 1.5 && Math.abs(z) < RZ + 1.5) continue; if (Math.abs(z + 9.1) < 1.2 || z < -11.2) continue;
    if (((x - 4.5) / 3.3) ** 2 + ((z - 10.7) / 1.9) ** 2 < 1 || Math.hypot(x + 11.6, z - 5) < 2.5 || Math.hypot(x - 11.9, z + 3.4) < 2.4) continue;
    if (spots.some(s => Math.hypot(s[0] - x, s[1] - z) < 1)) continue; spots.push([x, z, .7 + rnd() * .65]);
  }
  [[-2.3, 4.3], [-1.1, 4.5], [1.2, 4.4], [2.3, 4.6], [-6.6, .3], [6.7, .4], [-2.6, -4.6], [2.5, -4.6]].forEach(([x, z]) => spots.push([x, z, .62]));
  const crown = new InstancedMesh(new IcosahedronGeometry(.62, 2), new MeshStandardMaterial({ roughness: .85 }), spots.length), stem = new InstancedMesh(new CylinderGeometry(.07, .1, .6, 7), plain(C.trunk), spots.length);
  crown.castShadow = stem.castShadow = crown.receiveShadow = true; const M = new Matrix4(), S = new Vector3();
  const c1 = new Color(C.tree), c2 = new Color(C.tree2); spots.forEach((s, i) => crown.setColorAt(i, i % 3 ? c1 : c2)); scene.add(crown, stem);
  function trees(t) { spots.forEach(([x, z, k], i) => { const q = back(clamp((t - .9 - (i % 24) * .035) / .6)) * k; M.makeScale(q, q * 1.15, q); M.setPosition(x, .55 * k + .55 * q, z); crown.setMatrixAt(i, M); M.makeScale(k, Math.max(q, .001), k); M.setPosition(x, .3 * k, z); stem.setMatrixAt(i, M); }); crown.instanceMatrix.needsUpdate = stem.instanceMatrix.needsUpdate = true; }

  // ---------- buildings ----------
  const rise = [];
  const site = (kit, x, z, delay) => { const g = new Group(); g.add(kit.mesh(mat)); g.position.set(x, 0, z); scene.add(g); rise.push([g, delay]); return g; };
  const office = (w, h, d, rows, cols, wall, roof) => { const k = new Kit(); k.box(w + .4, .14, d + .4, C.stone, 0, 0, 0, .06).box(w, h, d, wall, 0, .1, 0, .12); windows(k, w, h * .92, d, .25, rows, cols); k.box(w + .16, .16, d + .16, roof, 0, h + .06, 0, .06).box(w * .3, .3, d * .3, C.stone, w * .18, h + .2, -d * .12, .05); return k; };
  // 1 multi-site: three matching offices joined by live links
  const hubs = [[-5.2, -2.6, 2.1, 3.3], [-11.6, 5, 1.8, 1.9], [11.9, -3.4, 1.8, 1.9]];
  hubs.forEach(([x, z, w, h], i) => site(office(w, h, w, i ? 2 : 4, 3, C.white, C.navy), x, z, .25 + i * .18));
  class Arc extends Curve { constructor(a, b, h) { super(); this.a = a; this.b = b; this.h = h; } getPoint(t, o = new Vector3()) { return o.lerpVectors(this.a, this.b, t).setY(this.a.y + (this.b.y - this.a.y) * t + Math.sin(Math.PI * t) * this.h); } }
  const top = i => new Vector3(hubs[i][0], hubs[i][3] + .3, hubs[i][1]);
  const arcs = [new Arc(top(0), top(1), 2.4), new Arc(top(0), top(2), 5.2)], wire = new MeshBasicMaterial({ color: C.orange, transparent: true, opacity: .5 });
  const wires = arcs.map(a => { const m = new Mesh(new TubeGeometry(a, 60, .045, 6), wire); scene.add(m); return m; });
  const pulses = []; const pg = new SphereGeometry(.17, 14, 10), pm = new MeshBasicMaterial({ color: C.orange });
  arcs.forEach((a, k) => { for (let i = 0; i < 4 + k * 3; i++) { const m = new Mesh(pg, pm); scene.add(m); pulses.push([m, a, i / (4 + k * 3), k ? .13 : .22, i % 2]); } });
  // 2 growing: a tower that keeps adding floors under a crane
  const tower = site(new Kit().box(3, .16, 3, C.stone, 0, 0, 0, .06), 0, -1.3, .35), FL = 8, floors = [];
  for (let i = 0; i < FL; i++) { const k = new Kit(); k.box(2.3, .66, 2.3, i % 2 ? C.orange : C.cream, 0, 0, 0, .08); for (let c = 0; c < 4; c++) { const o = -.8 + c * .533; k.box(.38, .36, .05, C.glass, o, .15, 1.15, .02).box(.38, .36, .05, C.glass, o, .15, -1.15, .02).box(.05, .36, .38, C.glass2, 1.15, .15, o, .02).box(.05, .36, .38, C.glass2, -1.15, .15, o, .02); } const m = k.mesh(mat); m.position.y = .16 + i * .68; tower.add(m); floors.push(m); }
  const crane = new Kit().box(.2, 7.6, .2, C.yellow, 0, 0, 0, .02); const cr = site(crane, 1.95, -1.3, .6);
  const jib = new Kit().box(4, .18, .18, C.yellow, -1.1, 0, 0, .02).box(.5, .42, .42, C.ink, .85, -.12, 0, .05).box(.34, .4, .34, C.white, -.02, -.44, 0, .05).mesh(mat); jib.position.y = 7.6; cr.add(jib);
  // 3 busy team without IT: small office with an alert that the van clears
  const shop = site((() => { const k = office(2.5, 1.5, 2, 1, 3, '#ffd9c4', C.orange); k.box(.8, .5, .6, C.white, -.55, 1.66, .3, .07).box(.6, .06, .5, C.ink, -.55, 2.14, .3, .02).box(.5, .03, .55, C.white, -.55, 1.86, .72, .01); return k; })(), 5, 3.1, .5);
  const alert = new Group(), am = plain(C.red, { emissive: C.red, emissiveIntensity: .35 });
  alert.add(new Mesh(new SphereGeometry(.62, 28, 20), am));
  const bang = new Kit().box(.15, .5, .1, C.white, 0, -.08, .6, .05).box(.16, .16, .1, C.white, 0, -.36, .6, .05).mesh(mat);
  const tick = new Kit().add(new BoxGeometry(.13, .32, .1), C.white, -.16, -.06, .6, 0, 0, .78).add(new BoxGeometry(.13, .6, .1), C.white, .1, .04, .6, 0, 0, -.7).mesh(mat);
  alert.add(bang, tick); alert.position.set(.55, 2.9, .2); shop.add(alert);
  const smoke = [0, 1, 2, 3].map(i => { const m = new Mesh(new SphereGeometry(.26, 12, 9), new MeshStandardMaterial({ color: '#8e93a5', transparent: true, opacity: .7, roughness: 1 })); shop.add(m); return m; });
  // 4 security: threats bounce off a shield
  const vault = site(office(2, 1.75, 2, 2, 3, C.navy, C.coral), 5, -2.9, .45);
  const dome = new Mesh(new SphereGeometry(2.55, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2 + .05), new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, uniforms: { t: { value: 0 }, hit: { value: 0 }, at: { value: new Vector3(0, 1, 0) } },
    vertexShader: 'varying vec3 n;varying vec3 v;varying vec3 p;void main(){p=normalize(position);n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader: SS + 'uniform float t,hit;uniform vec3 at;varying vec3 n,v,p;void main(){float f=pow(1.-abs(dot(n,v)),2.2);float d=acos(clamp(dot(p,at),-1.,1.));float r=exp(-pow((d-(1.-hit)*2.2)*7.,2.))*hit;float s=.05*ss(.94,1.,sin(p.y*16.-t*2.));gl_FragColor=vec4(mix(vec3(.2,.5,1.),vec3(1.,.42,.2),r),clamp(f*.85+.17+r*.8+s,0.,.92));}'
  })); vault.add(dome); dome.renderOrder = 3;
  const foes = [0, 1, 2].map(i => { const m = new Mesh(new IcosahedronGeometry(.23, 0), plain(C.red, { flatShading: true, emissive: C.red, emissiveIntensity: .25 })); m.castShadow = true; vault.add(m); return { m, t0: i * -.62, dir: new Vector3(), out: new Vector3(), hit: false, n: i }; });
  const aim = f => { const a = f.n * 2.399 + .5; f.n += 3; f.dir.set(Math.cos(a), .75 + (f.n % 4) * .14, Math.abs(Math.sin(a)) * 1.1 - .1).normalize(); f.out.set(f.dir.x * 1.2 + f.dir.z * .8, 1.1, f.dir.z * 1.2 - f.dir.x * .8).normalize(); f.hit = false; }; foes.forEach(aim);
  // 5 local: Essetech home base with the real logo on the wall
  const base = site(office(2.8, 1.5, 2, 1, 4, C.white, C.orange), -4.9, 3.1, .2);
  // quiet filler blocks
  [[-2.2, -4.2, 1.3, 1.5], [2.7, -4.3, 1.2, 1.1], [-1.9, 2.8, 1.5, 1.2], [1.6, 2.8, 1.6, 1.6], [-7, .9, .9, .8]].forEach(([x, z, w, h], i) => site(office(w, h, w, 2, 2, i % 2 ? '#dfe8f7' : C.cream, i % 2 ? C.navy : C.stone), x, z, .55 + i * .08));

  // ---------- things that move ----------
  const car = (body, van) => { const k = new Kit(); k.box(van ? 1.5 : 1.1, van ? .62 : .3, .62, body, 0, .16, 0, .1); if (van) k.box(.34, .3, .56, C.glass, .62, .42, 0, .06); else k.box(.62, .28, .54, C.glass, -.05, .42, 0, .1); for (const x of [van ? .46 : .33, van ? -.46 : -.33]) for (const z of [.29, -.29]) k.add(new CylinderGeometry(.15, .15, .12, 14), C.ink, x, .15, z, 0, Math.PI / 2); const m = k.mesh(mat); scene.add(m); return m; };
  const van = car(C.white, true); van.scale.setScalar(1.25);
  const cars = [[car(C.yellow), .2], [car(C.glass), .52], [car(C.navy), .74]];
  const tl = new TextureLoader(), logo = (src, w, h, x, y, z, ry, parent) => tl.load(src, t => { t.colorSpace = SRGBColorSpace; t.anisotropy = 4; const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); if (still) draw(); });
  logo('/essetech-mark.png', .36, .485, -.2, .5, .325, 0, van); logo('/essetech-mark.png', .36, .485, -.2, .5, -.325, Math.PI, van);
  const sign = new Kit().box(2.5, .8, .12, C.white, 0, 0, 0, .06).box(.1, .4, .1, C.ink, -.8, -.36, 0, .02).box(.1, .4, .1, C.ink, .8, -.36, 0, .02).mesh(mat); sign.position.set(0, 2.05, .7); base.add(sign);
  logo('/essetech-wordmark.png', 2.1, .437, 0, 2.45, .775, 0, base);
  const tram = new Group(); for (const x of [-1.35, 1.35]) { const k = new Kit(); k.box(2.55, .85, .8, C.red, x, .12, 0, .16).box(2.3, .34, .84, C.glass2, x, .46, 0, .05); tram.add(k.mesh(mat)); } scene.add(tram);
  const clouds = [[-9, 9.5, -7, 1], [7, 11, -9, 1.2], [1, 10, 5, .7]].map(([x, y, z, s], i) => { const k = new Kit(); [[0, 0, 0, 1], [1, -.1, .1, .75], [-1, -.12, 0, .7], [.4, .4, -.1, .7]].forEach(([a, b, c, r]) => k.add(new IcosahedronGeometry(r, 3), C.white, a, b, c)); const m = k.mesh(new MeshStandardMaterial({ color: '#fff', roughness: 1, emissive: '#fff', emissiveIntensity: .55 })); m.receiveShadow = false; m.position.set(x, y, z); m.scale.setScalar(s); scene.add(m); return [m, x, i]; });

  // hot air balloon with the real mark, street lamps, headlights, fireworks
  const bal = new Group(); { const k = new Kit(); for (let i = 0; i < 12; i++) { const g = new SphereGeometry(1.25, 5, 22, i / 12 * Math.PI * 2, Math.PI / 6 + .001, 0, Math.PI * .8); g.scale(1, 1.12, 1); k.add(g, i % 2 ? C.orange : C.cream); } k.add(new CylinderGeometry(.74, .42, .5, 24, 1, true), C.orange, 0, -1.24, 0); k.box(.5, .36, .5, C.trunk, 0, -2.2, 0, .06); for (const [x, z] of [[.2, .2], [-.2, .2], [.2, -.2], [-.2, -.2]]) k.add(new CylinderGeometry(.012, .012, .5, 5), C.ink, x, -1.62, z); const m = k.mesh(new MeshStandardMaterial({ vertexColors: true, roughness: .6, side: DoubleSide, emissive: '#ff7a3a', emissiveIntensity: 0 })); bal.add(m); bal.m = m.material; scene.add(bal); }
  logo('/essetech-mark.png', .95, 1.28, 0, .1, 1.3, 0, bal); logo('/essetech-mark.png', .95, 1.28, 0, .1, -1.3, Math.PI, bal);
  const glowTex = c => new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { c: { value: new Color(c) }, lit }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float lit;varying vec2 v;void main(){gl_FragColor=vec4(c,lit*.85*pow(max(0.,1.-length(v)),1.8));}' });
  const lampM = glowTex('#ffb45e'), posts = new Kit(), heads = new MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffc268', emissiveIntensity: 0 });
  for (let i = 0; i < 14; i++) { loop.getPointAt((i + .5) / 14, P); loop.getTangentAt((i + .5) / 14, T); const x = P.x + T.z * 1.15, z = P.z - T.x * 1.15; posts.add(new CylinderGeometry(.03, .04, 1.1, 6), C.ink, x, .55, z); const h = new Mesh(new SphereGeometry(.11, 10, 8), heads); h.position.set(x, 1.14, z); const g = new Mesh(new PlaneGeometry(3.4, 3.4), lampM); g.rotation.x = -Math.PI / 2; g.position.set(x, .06, z); scene.add(h, g); }
  scene.add(posts.mesh(mat));
  [van, ...cars.map(c => c[0])].forEach((m, i) => { const b = new Mesh(new PlaneGeometry(2.6, 1.3), glowTex('#ffe2a0')); b.rotation.x = -Math.PI / 2; b.position.set(i ? 1.7 : 1.9, .05, 0); m.add(b); });
  const FN = small ? 700 : 1500, fp = new Float32Array(FN * 3), fc = new Float32Array(FN * 3), fv = new Float32Array(FN * 3), fl = new Float32Array(FN), fg = new BufferGeometry();
  fg.setAttribute('position', new BufferAttribute(fp, 3)); fg.setAttribute('color', new BufferAttribute(fc, 3)); fg.setAttribute('life', new BufferAttribute(fl, 1));
  const fire = new Points(fg, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { px: { value: 1 } }, vertexShader: SS + 'attribute vec3 color;attribute float life;uniform float px;varying vec4 c;void main(){c=vec4(color,ss(0.,.5,life));vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=life>0.?px*(.35+life*.65)/-m.z:0.;}', fragmentShader: SS + 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(c.rgb,vec3(1.),ss(.45,0.,d)*.7),c.a*pow(max(0.,1.-d),1.2));}' })); fire.frustumCulled = false; scene.add(fire);
  const FC = ['#ff7a3a', '#ffd166', '#7fb8ff', '#ff6f9c', '#7deab8', '#c9a0ff'].map(c => new Color(c)); let fi = 0, boom = 0;
  function burst() { const x = (Math.random() - .5) * 22, y = 6.5 + Math.random() * 3.2, z = -3 - Math.random() * 7, c = FC[Math.random() * 6 | 0], c2 = FC[Math.random() * 6 | 0], v = 4.6 + Math.random() * 2.6, n = small ? 90 : 170; for (let i = 0; i < n; i++) { const j = fi = (fi + 1) % FN, u = Math.random() * 2 - 1, a = Math.random() * 6.283, r = Math.sqrt(1 - u * u), w = v * (i % 3 ? 1 : .55), k = i % 3 ? c : c2; fp.set([x, y, z], j * 3); fv.set([Math.cos(a) * r * w, u * w, Math.sin(a) * r * w], j * 3); fc.set([k.r, k.g, k.b], j * 3); fl[j] = 1.1 + Math.random() * .7; } }
  const DAY = { s: new Color('#fff0d6'), n: new Color('#8ea6ff'), h: new Color('#dcecff'), hn: new Color('#5a6cd0') }; let night = 0, dusk = 0, laps = 0;
  function atmosphere(dt, t) {
    // night falls on the way round the tour; the wide shot at the end gets the fireworks, then dawn
    const dark = cur ? cur > 2 : laps > 0 && hold < 7.5; dusk = clamp(dusk + (dark ? dt : -dt) / 2.4); night = dusk * dusk * (3 - 2 * dusk); lit.value = night;
    sun.intensity = 2.5 - night * 1.45; sun.color.lerpColors(DAY.s, DAY.n, night); sky.intensity = 1.45 - night * .5; sky.color.lerpColors(DAY.h, DAY.hn, night); heads.emissiveIntensity = night * 3;
    stage.style.setProperty('--night', night.toFixed(3));
    const q = t * .11; bal.position.set(Math.sin(q) * 11, 9.2 + Math.sin(t * .5) * .5, -1 + Math.cos(q) * 6); bal.rotation.y = t * .12; bal.m.emissiveIntensity = night * (.35 + .15 * Math.sin(t * 5)); bal.scale.setScalar(ease(clamp((t - 1.4) / 1.2)) * .95 + .001);
    boom -= dt; if (night > .7 && !cur && boom <= 0) { burst(); if (Math.random() < .4) burst(); boom = .35 + Math.random() * .6; }
    for (let i = 0; i < FN; i++) if (fl[i] > 0) { fl[i] -= dt * .85; const d = Math.exp(-dt * 1.7); fv[i * 3] *= d; fv[i * 3 + 1] = fv[i * 3 + 1] * d - dt * 1.9; fv[i * 3 + 2] *= d; for (let k = 0; k < 3; k++) fp[i * 3 + k] += fv[i * 3 + k] * dt; }
    for (const n of ['position', 'color', 'life']) fg.attributes[n].needsUpdate = true; fire.material.uniforms.px.value = H * 1.7 * Math.min(dpr, 1.5);
  }

  // ---------- camera tour ----------
  const V = (x, y, z) => new Vector3(x, y, z);
  const VIEW = [ // target, distance, turn, tilt, bubble anchor
    { t: V(0, -.6, .6), d: 53, a: .42, e: .56 },
    { t: V(-3.5, 1.6, .2), d: 34, a: -.35, e: .5, b: V(-5.2, 4.2, -2.6) },
    { t: V(.4, 3, -1.2), d: 25, a: .55, e: .3, b: V(0, 6.4, -1.3) },
    { t: V(5, 1.3, 3.2), d: 18, a: .35, e: .42, b: V(5, 3.8, 3.1) },
    { t: V(5, 1.4, -2.6), d: 19, a: -.3, e: .46, b: V(5, 3.5, -2.9) },
    { t: V(-4.6, 1.2, 3.6), d: 18, a: -.25, e: .38, b: V(-4.9, 3.3, 3.1) }
  ];
  let cur = 0, hold = 0, user = 0, spin = 0, spinV = 0;
  const now = { t: VIEW[0].t.clone(), d: 62, a: 1.25, e: .75 };
  function go(i, byUser) { cur = i; hold = 0; spinTo = 0; if (byUser) user = 14; chips.forEach(c => c.setAttribute('aria-pressed', String(+c.dataset.site === i))); bubble.classList.remove('on'); if (i) { bubble.textContent = chips.find(c => +c.dataset.site === i).dataset.say; setTimeout(() => cur === i && bubble.classList.add('on'), still ? 0 : 900); } opts.onSite && opts.onSite(i, byUser); if (still) { snap(); draw(); } }
  let spinTo = 0; const snap = () => { const v = VIEW[cur]; now.t.copy(v.t); now.d = v.d; now.a = v.a; now.e = v.e; };

  function size() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (still) draw(); }
  function camera(dt, T) {
    const v = VIEW[cur], k = 1 - Math.exp(-dt * 1.9);
    now.t.lerp(v.t, k); now.d += (v.d - now.d) * k; now.a += (v.a - now.a) * k; now.e += (v.e - now.e) * k;
    spin += (spinTo - spin) * (1 - Math.exp(-dt * 7));
    const wide = cur ? clamp(1.15 / cam.aspect, 1, 1.5) : clamp(1.62 / cam.aspect, 1, 2.1), d = now.d * wide, a = now.a + spin + Math.sin(T * .22) * (cur ? .1 : .22), e = now.e;
    cam.position.set(now.t.x + Math.sin(a) * Math.cos(e) * d, now.t.y + Math.sin(e) * d, now.t.z + Math.cos(a) * Math.cos(e) * d); cam.lookAt(now.t);
    if (cur) { const p = VIEW[cur].b.clone().project(cam), hw = bubble.offsetWidth / 2 + 12; bubble.style.transform = `translate(${clamp((p.x * .5 + .5) * W, hw, W - hw).toFixed(1)}px,${Math.max(bubble.offsetHeight + 16, (-p.y * .5 + .5) * H).toFixed(1)}px) translate(-50%,-100%)`; }
  }

  // ---------- one step of the world ----------
  let T0 = 0, vs = .9, wait = 0, fixed = 0, broke = true, towerT = 0, hit = 0;
  const STOP = .115, put = (m, s, lane) => { s = ((s % 1) + 1) % 1; loop.getPointAt(s, P); loop.getTangentAt(s, T); m.position.set(P.x - T.z * lane, .02, P.z + T.x * lane); m.rotation.y = Math.atan2(-T.z, T.x); };
  function step(dt) {
    T0 += dt; const t = T0; atmosphere(dt, t);
    rise.forEach(([g, d]) => { const q = back(clamp((t - d * 1.5) / .9)); g.scale.set(.6 + .4 * clamp(q), Math.max(q, .001), .6 + .4 * clamp(q)); });
    if (t < 3.6) trees(t);
    // van: does laps, stops at the busy office and clears the alert
    if (wait > 0) { wait -= dt; if (wait < 1.1 && broke) { broke = false; fixed = 1; } }
    else { const p = vs; vs += dt * 2.5 / LEN; if (vs >= 1) vs -= 1; if (p < STOP && vs >= STOP) { vs = STOP; wait = 2.2; } if (vs > .62 && vs < .7) broke = true; }
    put(van, vs, .38); van.position.y += wait > 0 ? 0 : Math.abs(Math.sin(t * 9)) * .025;
    cars.forEach(([m, o], i) => put(m, o - t * (2 + i * .12) / LEN, -.38));
    fixed = Math.max(0, fixed - dt * 1.5); am.color.set(broke ? C.red : C.green); am.emissive.set(broke ? C.red : C.green); bang.visible = broke; tick.visible = !broke;
    alert.scale.setScalar(1 + Math.sin(fixed * Math.PI) * .45 + (broke ? Math.sin(t * 6) * .06 : 0)); alert.position.y = 2.9 + Math.sin(t * 2) * .08; alert.rotation.y = Math.atan2(cam.position.x - 5, cam.position.z - 3.1);
    smoke.forEach((m, i) => { const q = (t * .45 + i / 4) % 1; m.position.set(-.55 + Math.sin(q * 5 + i) * .15, 2.1 + q * 1.6, .3); m.scale.setScalar(.4 + q * 1.1); m.material.opacity = broke ? (1 - q) * .65 : 0; });
    // tower
    towerT += dt; const cyc = towerT % 13, up = cyc - 1.2; floors.forEach((m, i) => { if (i < 3) return; const q = clamp((up - (i - 3) * 1.25) / .8), gone = clamp((cyc - 11.6 - (FL - 1 - i) * .12) / .3); m.visible = q > 0 && gone < 1; m.position.y = .16 + i * .68 + (1 - q * q) * 2.6 * (q < 1 ? 1 : 0); m.scale.setScalar(1 - gone); });
    jib.rotation.y = Math.sin(t * .5) * .9;
    // links
    const lk = clamp((t - 1.8) / .8); wire.opacity = .5 * lk; pulses.forEach(([m, a, o, sp, rev]) => { let q = (t * sp + o) % 1; if (rev) q = 1 - q; a.getPoint(q, m.position); m.scale.setScalar(lk * (.55 + Math.sin(q * Math.PI) * .7)); });
    // shield
    hit = Math.max(0, hit - dt * 1.3); dome.material.uniforms.hit.value = hit; dome.material.uniforms.t.value = t;
    foes.forEach(f => { f.t0 += dt * .55; if (f.t0 < 0) { f.m.visible = false; return; } f.m.visible = t > 2; const q = f.t0, R = 2.76; if (q < .5) f.m.position.copy(f.dir).multiplyScalar(R + (.5 - q) * 9); else { if (!f.hit) { f.hit = true; hit = 1; dome.material.uniforms.at.value.copy(f.dir); } const o = q - .5; f.m.position.copy(f.dir).multiplyScalar(R).addScaledVector(f.out, o * 8); f.m.position.y -= o * o * 9; } f.m.scale.setScalar(q < .1 ? q * 10 : q > .9 ? Math.max(.001, (1.15 - q) * 4) : 1); f.m.rotation.set(q * 9, q * 7, 0); if (q > 1.15) { f.t0 = -.05; aim(f); } });
    dome.scale.setScalar(ease(clamp((t - 1.6) / .9)) * (1 + Math.sin(hit * 9) * hit * .02) + .001);
    const tq = (t * .07) % 1, tx = tq < .5 ? tq * 2 : 2 - tq * 2, te = tx * tx * (3 - 2 * tx); tram.position.set(-9.6 + te * 19.2, .05, -9.1);
    clouds.forEach(([m, x, i]) => { m.position.x = x + Math.sin(t * .1 + i * 2) * 2.6; });
  }
  function draw() { if (!W) return; if (still) camera(0, 0); renderer.render(scene, cam); }

  // ---------- run only while on screen ----------
  let run = false, raf = 0, last = 0, acc = 0, slow = .016, seen = 0, level = 0;
  function frame(n) {
    if (!run) return; raf = requestAnimationFrame(frame);
    const raw = (n - last) / 1000; last = n; acc += raw; if (small && acc < 1 / 45) return; const dt = Math.min(acc, .05); acc = 0;
    // can't keep up: fewer pixels, then fixed shadows, then a still picture
    if (++seen > 12 && raw < 1) { slow = slow * .92 + raw * .08; if (seen > 40 && slow > .03) { seen = 0; slow = .016; if (++level === 1) { dpr = Math.min(dpr, 1); resize(); } else if (level === 2) { dpr = .8; resize(); renderer.shadowMap.autoUpdate = T0 < 4; } else { freeze(); return; } } }
    hold += dt; user = Math.max(0, user - dt); if (!drag && !user && hold > (cur ? 5.2 : laps ? 11 : 4.6)) { if (cur >= 5) laps++; go(cur >= 5 ? 0 : cur + 1); }
    step(dt); camera(dt, T0); draw();
  }
  const resize = () => { renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); };
  function settle() { T0 = 0; for (let i = 0; i < 120; i++) step(.05); trees(9); snap(); }
  function freeze() { run = false; cancelAnimationFrame(raf); still = true; settle(); renderer.shadowMap.needsUpdate = true; draw(); }
  const play = on => { if (still) { if (on) draw(); return; } if (on === run) return; run = on; if (on) { last = performance.now(); raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf); };
  let vis = false; new IntersectionObserver(e => { vis = e[0].isIntersecting; play(vis && !document.hidden); }, { rootMargin: '60px' }).observe(stage);
  document.addEventListener('visibilitychange', () => play(vis && !document.hidden)); new ResizeObserver(size).observe(stage);

  // drag to turn, tap a building to visit it
  let drag = null; const ray = new Raycaster(), near = [[-5.2, -2.6, 1], [-11.6, 5, 1], [11.9, -3.4, 1], [0, -1.3, 2], [5, 3.1, 3], [5, -2.9, 4], [-4.9, 3.1, 5]];
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, s: spinTo, moved: 0 }; });
  addEventListener('pointermove', e => { if (!drag) return; const d = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(d)); if (drag.moved > 5) { spinTo = drag.s - d / W * 3.4; user = 8; if (still) { spin = spinTo; draw(); } } }, { passive: true });
  addEventListener('pointercancel', () => { drag = null; });
  addEventListener('pointerup', e => {
    if (!drag) return; const m = drag.moved; drag = null; if (m > 5 || e.target !== canvas) return; const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), cam);
    const o = ray.ray.origin, d = ray.ray.direction, k = (1.4 - o.y) / d.y, x = o.x + d.x * k, z = o.z + d.z * k; let b = null, bd = 3.2; near.forEach(n => { const q = Math.hypot(n[0] - x, n[1] - z); if (q < bd) { bd = q; b = n[2]; } }); go(b && b !== cur ? b : 0, true);
  });
  chips.forEach(c => c.addEventListener('click', () => go(+c.dataset.site === cur && user ? 0 : +c.dataset.site, true)));

  if (still) settle();
  size(); if (!still) { step(0); trees(0); } stage.classList.add('ready');
  return { go, night: () => { laps = 1; go(0); hold = 0; dusk = .6; }, info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, dpr, slow, cur, T0, level, still }) };
}
