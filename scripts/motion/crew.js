// The AI employees at work: four robots, four jobs, one night shift.
import {
  Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, PlaneGeometry, CapsuleGeometry, ConeGeometry,
  BufferGeometry, BufferAttribute, ShaderMaterial, AdditiveBlending, Vector3, DirectionalLight, HemisphereLight, PointLight, DoubleSide, Points
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Kit, back, clamp, mix, smooth, live } from './stage.js';

const INK = '#0c1330', WHITE = '#ffffff', PAPER = '#fff6e6', DESK = '#2c3b74', DESK2 = '#3b4d92';
const JOBS = [{ c: '#ef5330', g: '#ff8a62' }, { c: '#4f8df0', g: '#8fbcff' }, { c: '#ffbf3a', g: '#ffd987' }, { c: '#25b97a', g: '#7deab8' }];
const GAP = 6.4, X0 = i => (i - 1.5) * GAP;

const SS = 'float ss(float a,float b,float v){float k=clamp((v-a)/(b-a),0.,1.);return k*k*(3.-2.*k);}';
export function mount(stage, opts = {}) {
  const small = innerWidth < 768, canvas = stage.querySelector('canvas'), chips = [...stage.querySelectorAll('[data-job]')], tag = stage.querySelector('.town-tag');
  const scene = new Scene(), cam = new PerspectiveCamera(30, 1, .5, 120);
  scene.add(new HemisphereLight('#a9bcff', '#3a2140', 1.5));
  const key = new DirectionalLight('#ffe7cf', 2.5); key.position.set(-9, 15, 13); key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -16, right: 16, top: 9, bottom: -7, near: 2, far: 44 }); key.shadow.mapSize.setScalar(small ? 1024 : 2048); key.shadow.bias = -.0006; key.shadow.normalBias = .04; key.shadow.radius = 4; scene.add(key);
  const back1 = new DirectionalLight('#ff7a4f', 2.2); back1.position.set(8, 7, -12); scene.add(back1);
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: .5 }), plain = (color, o = {}) => new MeshStandardMaterial({ color, roughness: .45, ...o });
  const lightTex = 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const pool = (color, s, a = .5) => new Mesh(new PlaneGeometry(s, s), new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { c: { value: plain(color).color }, a: { value: a } }, vertexShader: lightTex, fragmentShader: 'uniform vec3 c;uniform float a;varying vec2 v;void main(){float r=length(v);gl_FragColor=vec4(c,a*pow(max(0.,1.-r),2.));}' }));

  // floor: a glossy ring of light under every desk
  const floor = new Mesh(new RoundedBoxGeometry(GAP * 4 + 1.4, .5, 8.6, 4, .24), plain('#17214c', { roughness: .32 })); floor.position.y = -.26; floor.receiveShadow = true; scene.add(floor);
  const edge = new Mesh(new RoundedBoxGeometry(GAP * 4 + 1.6, .09, 8.8, 3, .04), new MeshBasicMaterial({ color: '#ef5330' })); edge.position.y = -.46; scene.add(edge);
  const under = pool('#ef5330', 40, .34); under.rotation.x = -Math.PI / 2; under.position.y = -1.2; under.scale.set(1, .5, 1); scene.add(under);

  // ---------- one robot ----------
  function robot(i) {
    const { c, g } = JOBS[i], R = new Group(), k = new Kit();
    k.box(1.15, 1.05, .85, c, 0, .62, 0, .3).box(.62, .3, .06, WHITE, 0, 1.0, .42, .08).add(new CylinderGeometry(.16, .2, .22, 20), '#dfe6f7', 0, 1.74, 0).add(new CylinderGeometry(.34, .46, .5, 24), '#dfe6f7', 0, .38, 0).add(new CylinderGeometry(.62, .66, .16, 32), INK, 0, .1, 0);
    const torso = k.mesh(mat); R.add(torso);
    const head = new Group(); head.position.y = 1.86;
    const hk = new Kit().box(1.5, 1.08, 1.02, WHITE, 0, 0, 0, .36).box(1.22, .74, .1, INK, 0, .17, .48, .22).add(new CylinderGeometry(.19, .19, 1.72, 24), c, 0, .54, 0, 0, 0, Math.PI / 2).add(new CylinderGeometry(.035, .035, .36, 8), '#dfe6f7', 0, 1.22, 0);
    head.add(hk.mesh(mat)); const em = new MeshBasicMaterial({ color: g });
    const eyes = [-.26, .26].map(x => { const e = new Mesh(new CapsuleGeometry(.085, .12, 6, 14), em); e.position.set(x, .6, .54); e.scale.z = .3; head.add(e); return e; });
    const smile = new Mesh(new TorusGeometry(.13, .032, 8, 18, Math.PI), em); smile.rotation.z = Math.PI; smile.position.set(0, .42, .55); head.add(smile);
    const bulb = new Mesh(new SphereGeometry(.13, 18, 12), new MeshBasicMaterial({ color: g })); bulb.position.y = 1.46; head.add(bulb); const halo = pool(g, 1.5, .8); halo.position.y = 1.46; head.add(halo);
    R.add(head);
    const arms = [-1, 1].map(s => { const a = new Group(); a.position.set(s * .66, 1.45, .05); const up = new Mesh(new CapsuleGeometry(.12, .5, 6, 14), plain('#dfe6f7')); up.position.y = -.34; const fore = new Group(); fore.position.y = -.68; const f = new Mesh(new CapsuleGeometry(.13, .42, 6, 14), plain(c)); f.position.y = -.28; const hand = new Mesh(new SphereGeometry(.19, 18, 12), plain(WHITE)); hand.position.y = -.62; fore.add(f, hand); a.add(up, fore); a.fore = fore; a.hand = hand; [up, f, hand].forEach(m => m.castShadow = true); R.add(a); return a; });
    return { R, head, arms, eyes, bulb, halo, torso };
  }
  const pose = (r, l, rr, k) => { const L = [l, rr]; r.arms.forEach((a, n) => { const [x, z, f] = L[n]; a.rotation.x += (x - a.rotation.x) * k; a.rotation.z += (z - a.rotation.z) * k; a.fore.rotation.x += (f - a.fore.rotation.x) * k; }); };
  const envelope = (w, h, color = WHITE) => { const s = Math.min(.03, h / 3), k = new Kit().box(w, h, .05, color, 0, -h / 2, 0, s); k.add(new BoxGeometry(w * .58, .035, .02), '#c4cce2', -w * .22, h * .12, .035, 0, 0, -.6).add(new BoxGeometry(w * .58, .035, .02), '#c4cce2', w * .22, h * .12, .035, 0, 0, .6); return k.mesh(mat); };
  const tickMark = (color = WHITE) => new Kit().add(new BoxGeometry(.09, .22, .05), color, -.12, -.05, 0, 0, 0, .78).add(new BoxGeometry(.09, .44, .05), color, .08, .03, 0, 0, 0, -.7).mesh(mat);

  const bays = JOBS.map((j, i) => {
    const g = new Group(); g.position.x = X0(i); scene.add(g); const r = robot(i); r.R.position.set(0, 0, -.7); g.add(r.R);
    const p = pool(j.c, 7.6, .62); p.rotation.x = -Math.PI / 2; p.position.y = .012; g.add(p);
    const beam = new Mesh(new CylinderGeometry(.5, 2.5, 8, 40, 1, true), new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { c: { value: plain(j.g).color }, a: { value: .1 } }, vertexShader: 'varying float y;varying vec3 n,e;void main(){y=uv.y;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: SS + 'uniform vec3 c;uniform float a;varying float y;varying vec3 n,e;void main(){gl_FragColor=vec4(c,a*ss(0.,.35,y)*ss(1.,.45,y)*pow(abs(dot(n,e)),1.6));}' })); beam.position.y = 4; g.add(beam);
    return { g, r, p, beam, i, rise: 0 };
  });

  // ---------- 1 follow-ups: folds a message, throws it, a tick comes back ----------
  { const b = bays[0]; const k = new Kit().box(3, .14, 1.3, DESK2, 0, .98, .75, .06).box(.14, .98, 1, DESK, -1.3, 0, .75, .04).box(.14, .98, 1, DESK, 1.3, 0, .75, .04); for (let n = 0; n < 6; n++) k.box(.62, .035, .44, n % 2 ? PAPER : WHITE, -1.05, 1.12 + n * .04, .8, .01, n * .13); b.g.add(k.mesh(mat));
    const pg = new BufferGeometry(); pg.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, .5, -.34, .06, -.36, 0, 0, -.3, 0, 0, .5, 0, 0, -.3, .34, .06, -.36, 0, 0, .5, 0, 0, -.3, 0, -.17, -.32]), 3)); pg.computeVertexNormals();
    const planes = Array.from({ length: 5 }, () => { const m = new Mesh(pg, plain(WHITE, { side: DoubleSide, emissive: '#8a94c0', emissiveIntensity: .35 })); m.castShadow = true; m.scale.setScalar(1.25); b.g.add(m); return m; });
    const phone = new Group(), sc = new Kit().box(.95, 1.7, .12, INK, 0, 0, 0, .1).box(.8, 1.44, .04, '#24366f', 0, .13, .06, .06).mesh(mat); phone.add(sc); phone.position.set(1.65, 2.75, -1.35); phone.rotation.y = -.35; b.g.add(phone);
    const pops = [0, 1, 2].map(n => { const q = new Group(); q.add(new Kit().box(.62, .32, .05, JOBS[0].c, 0, -.16, 0, .09).mesh(mat)); const t = tickMark(); t.position.z = .05; t.scale.setScalar(.5); q.add(t); q.position.set(0, .42 + n * .42, .13); phone.add(q); return q; });
    const from = new Vector3(.75, 2.1, .4), to = new Vector3(1.65, 3.6, -1.2), P = new Vector3(), P2 = new Vector3();
    const path = (q, o) => { o.lerpVectors(from, to, q); o.x += Math.sin(q * Math.PI) * -2.6 * (q < .5 ? 1 : 1); o.y += Math.sin(q * Math.PI) * 1.7; o.z += Math.sin(q * Math.PI) * 2.2; return o; };
    b.step = (dt, t, k) => { const c = (t % 1.9) / 1.9, wind = smooth(0, .3, c) * (1 - smooth(.38, .5, c)); pose(b.r, [-.75 + Math.sin(t * 5) * .08, -.18, -1.1], [-.9 - wind * 1.5, .22, -1.2 - wind * .5], k); b.r.R.rotation.y = -.12 + wind * .3; b.r.head.rotation.set(-.1 - wind * .15, .3 - c * .25, 0);
      planes.forEach((m, n) => { const q = ((t / 1.9 - .42) / 2 + n / 2) % 1; if (n > 1) { m.visible = false; return; } m.visible = t > 1.2 && q > 0 && q < .98; path(clamp(q), P); path(clamp(q + .02), P2); m.position.copy(P); m.lookAt(b.g.localToWorld(P2)); m.rotateZ(Math.sin(q * 9) * .5); });
      phone.position.y = 2.75 + Math.sin(t * 1.4) * .09; phone.rotation.z = Math.sin(t * 1.1) * .04; pops.forEach((q, n) => { const w = (t / 1.9 + 3 - n) % 4; q.scale.setScalar(Math.max(.001, back(clamp(w / .25)) * (1 - smooth(3.6, 3.95, w)))); }); }; }

  // ---------- 2 tenders: reads a page at a time, light bar scans, finds go orange ----------
  { const b = bays[1]; const k = new Kit().box(3.4, .14, 1.4, DESK2, 0, .98, .75, .06).box(.14, .98, 1.1, DESK, -1.5, 0, .75, .04).box(.14, .98, 1.1, DESK, 1.5, 0, .75, .04); b.g.add(k.mesh(mat));
    const pile = (x, n) => { const q = new Kit(); for (let i = 0; i < n; i++) q.box(.95, .05, .7, i % 3 ? WHITE : PAPER, 0, i * .055, 0, .01, Math.sin(i * 2.3) * .07); const m = q.mesh(mat); m.position.set(x, 1.12, .75); b.g.add(m); return m; }; const L = pile(-1.12, 22), R = pile(1.12, 22);
    const page = () => { const q = new Kit().box(1.15, 1.5, .03, WHITE, 0, -.75, 0, .02).box(.62, .1, .02, INK, -.16, .5, .02, .01); for (let i = 0; i < 6; i++) q.box(i % 3 === 2 ? .5 : .84, .055, .02, '#b9c3dd', i % 3 === 2 ? -.17 : 0, .3 - i * .15, .02, .01); return q.mesh(mat); }; const pages = [page(), page(), page()]; b.g.add(...pages);
    const mark = new Mesh(new BoxGeometry(.9, .13, .02), new MeshBasicMaterial({ color: '#ffb02e', transparent: true, opacity: .75 })), scan = new Mesh(new BoxGeometry(1.4, .05, .06), new MeshBasicMaterial({ color: '#8fe0ff' })), sg = pool('#8fe0ff', 1.9, .7); b.g.add(mark, scan, sg);
    const mid = new Vector3(0, 2.02, 1.05);
    b.step = (dt, t, k) => { const T = 2.1, c = t % T / T; pages.forEach((m, n) => { const q = ((t / T + n) % 3); if (q < 1) { const e = smooth(0, .24, q), o = smooth(.8, 1, q); m.visible = true; m.position.set(mix(mix(-1.12, 0, e), 1.12, o), mix(2.3, mid.y, e) - o * 0 + Math.sin((q < .3 ? e : o) * Math.PI) * .5, mix(.75, mid.z, e) - o * .3); m.rotation.set(mix(-1.45, -.16, e) - o * 1.3, 0, Math.sin(e * Math.PI) * -.5 + Math.sin(o * Math.PI) * -.5); } else m.visible = false; });
      const s = smooth(.26, .74, c), v = c > .24 && c < .78; scan.visible = sg.visible = v; scan.position.set(0, mid.y + .74 - s * 1.45, 1.18); sg.position.copy(scan.position); const hit = mid.y + .3 - (Math.floor(t / T) % 4) * .15 - .02; mark.visible = c > .24 && c < .8 && scan.position.y < hit; mark.position.set(0, hit + .05, 1.13);
      L.scale.y = .55 + .45 * (1 - (t / 24) % 1); R.scale.y = .25 + .75 * ((t / 24) % 1); const f = c < .24 ? 1 : 0, o = c > .78 ? 1 : 0;
      pose(b.r, [-1.05 - f * .1, -.35 + f * -.4, -.75], [-1.05 - o * .1, .35 + o * .4, -.75], k); b.r.head.rotation.set(.2 - s * -.12, Math.sin(t * 3) * .08 - f * .3 + o * .35, 0); }; }

  // ---------- 3 inbox: mail runs along a belt, each letter is flicked to its own tray ----------
  { const b = bays[2], cols = ['#ef5330', '#4f8df0', '#25b97a']; const k = new Kit().box(5, .3, .95, '#111a3d', 0, .92, .75, .14).box(4.9, .05, .8, '#4a5ba0', 0, 1.2, .75, .02).box(.16, .92, .6, DESK, -1.8, 0, .75, .04).box(.16, .92, .6, DESK, 1.8, 0, .75, .04); cols.forEach((c, n) => { const x = -1.35 + n * 1.35; k.box(1.05, .1, .75, c, x, .06, 2.35, .04).box(1.05, .5, .08, c, x, .06, 2.72, .03).box(1.05, .5, .08, c, x, .06, 1.98, .03).box(.08, .5, .8, c, x - .5, .06, 2.35, .03).box(.08, .5, .8, c, x + .5, .06, 2.35, .03); }); b.g.add(k.mesh(mat));
    const ribs = Array.from({ length: 12 }, () => { const m = new Mesh(new BoxGeometry(.06, .02, .78), new MeshBasicMaterial({ color: '#7f92dc' })); b.g.add(m); return m; });
    const mail = Array.from({ length: 7 }, (_, n) => { const m = envelope(.78, .52), c = n % 3; const s = new Mesh(new CylinderGeometry(.11, .11, .03, 20), new MeshBasicMaterial({ color: cols[c] })); s.rotation.x = Math.PI / 2; s.position.set(0, -.02, .05); m.add(s); b.g.add(m); return { m, c }; });
    const fl = cols.map((c, n) => { const q = pool(c, 2.6, .9); q.rotation.x = -Math.PI / 2; q.position.set(-1.35 + n * 1.35, .62, 2.35); b.g.add(q); return q; }); let flick = 0, side = 0;
    b.step = (dt, t, k) => { ribs.forEach((m, n) => m.position.set(-2.4 + ((t * .95 + n * .4) % 4.8), 1.26, .75)); fl.forEach(q => q.material.uniforms.a.value *= Math.exp(-dt * 4)); flick = Math.max(0, flick - dt * 2.6);
      mail.forEach(({ m, c }, n) => { const x = -2.6 + ((t * .95 + n * 1.2) % 8.4), go = -1.35 + c * 1.35, over = x - go; if (over < 0) { m.visible = x < 2.6; m.position.set(x, 1.32, .75); m.rotation.set(-Math.PI / 2, 0, Math.sin(n * 5) * .16); m.scale.setScalar(clamp((x + 2.6) * 3, .001, 1)); m.done = false; } else { const q = clamp(over / .62); if (q < 1) { m.visible = true; m.position.set(go, 1.32 + Math.sin(q * Math.PI) * 1.15 - q * .95, .75 + q * 1.6); m.rotation.set(-Math.PI / 2 + q * Math.PI * 2, 0, q * .3); if (q < .15) { flick = 1; side = c; } } else { if (!m.done) { m.done = true; fl[c].material.uniforms.a.value = 1.1; } m.visible = over < 1.1; } } });
      const s = Math.sin(flick * Math.PI), l = side === 0 || (side === 1 && Math.floor(t) % 2); pose(b.r, [-.95 - (l ? s * .8 : 0), -.3 - (side === 0 ? .35 : 0), -.6], [-.95 - (l ? 0 : s * .8), .3 + (side === 2 ? .35 : 0), -.6], Math.min(1, k * 1.6)); b.r.head.rotation.set(.24, mix(b.r.head.rotation.y, (side - 1) * .5, k), 0); }; }

  // ---------- 4 Monday report: the chart builds, the line climbs, done ----------
  { const b = bays[3]; const board = new Kit().box(3.5, 2.5, .14, WHITE, 0, 0, 0, .14).box(3.24, 2.24, .04, '#101a42', 0, .13, .06, .08).box(.9, .1, .03, '#7deab8', -1.05, 2.1, .1, .02).box(.55, .07, .03, '#5165a8', -1.22, 1.93, .1, .02).mesh(mat); board.position.set(.75, 1.45, -1.55); board.rotation.y = -.12; b.r.R.position.set(-1.45, 0, .1); b.g.add(board);
    const legs = new Kit().box(.12, 1.5, .12, DESK2, -.4, 0, -1.6, .03).box(.12, 1.5, .12, DESK2, 1.9, 0, -1.6, .03); b.g.add(legs.mesh(mat));
    const hs = [.5, .75, .62, 1.0, 1.2, 1.5], bars = hs.map((h, n) => { const g = new BoxGeometry(.32, 1, .2); g.translate(0, .5, 0); const m = new Mesh(g, plain(n === 5 ? '#ef5330' : n % 2 ? '#25b97a' : '#4f8df0', { emissive: n === 5 ? '#ef5330' : '#1c4a8c', emissiveIntensity: .45 })); m.position.set(-1.25 + n * .5, .22, .2); m.castShadow = true; board.add(m); return m; });
    const dots = hs.map((h, n) => { const m = new Mesh(new SphereGeometry(.08, 14, 10), new MeshBasicMaterial({ color: '#ffd166' })); board.add(m); return m; }), links = hs.slice(1).map(() => { const g = new BoxGeometry(1, .045, .045); g.translate(.5, 0, 0); const m = new Mesh(g, new MeshBasicMaterial({ color: '#ffd166' })); board.add(m); return m; });
    const seal = new Group(); seal.add(new Mesh(new CylinderGeometry(.5, .5, .12, 36).rotateX(Math.PI / 2), plain('#25b97a', { emissive: '#25b97a', emissiveIntensity: .4 }))); const tk = tickMark(); tk.scale.setScalar(1.3); tk.position.z = .1; seal.add(tk); seal.position.set(1.55, 2.4, .35); board.add(seal);
    b.step = (dt, t, k) => { const c = t % 7.5, out = 1 - smooth(6.9, 7.4, c); const H = hs.map((h, n) => Math.max(.02, h * back(clamp((c - .3 - n * .42) / .6)) * out)); bars.forEach((m, n) => m.scale.y = H[n]);
      dots.forEach((m, n) => { m.position.set(-1.25 + n * .5, .42 + H[n], .3); m.scale.setScalar(Math.max(.001, back(clamp((c - .8 - n * .42) / .3)) * out)); }); links.forEach((m, n) => { const a = dots[n].position, e = dots[n + 1].position, q = clamp((c - 1.1 - n * .42) / .3) * out; m.position.copy(a); m.rotation.z = Math.atan2(e.y - a.y, e.x - a.x); m.scale.x = Math.max(.001, Math.hypot(e.x - a.x, e.y - a.y) * q); });
      seal.scale.setScalar(Math.max(.001, back(clamp((c - 3.6) / .5)) * out)); seal.rotation.z = Math.sin(t * 3) * .1; const n = clamp((c - .3) / 2.7), cheer = smooth(3.5, 3.8, c) * (1 - smooth(5.2, 5.6, c));
      pose(b.r, [-.4 - cheer * 2.3 + Math.sin(t * 9) * .2 * cheer, -.2, -.5], [-1.25 - n * .35 - cheer * 1, .55 + n * .3, -.35 + Math.sin(t * 9) * .2 * cheer], k); b.r.R.rotation.y = mix(.5, .1, cheer); b.r.R.position.y = Math.abs(Math.sin(t * 7)) * .22 * cheer; b.r.head.rotation.set(-.08, .35 - cheer * .4, Math.sin(t * 7) * .1 * cheer); }; }

  // a line of light joins the desks: work passes between them
  const N = small ? 60 : 140, dp = new Float32Array(N * 3), dg = new BufferGeometry(); for (let i = 0; i < N; i++) { dp[i * 3] = (Math.random() - .5) * 34; dp[i * 3 + 1] = Math.random() * 8; dp[i * 3 + 2] = -7 + Math.random() * 11; } dg.setAttribute('position', new BufferAttribute(dp, 3));
  const dust = new Points(dg, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { t: { value: 0 } }, vertexShader: SS + 'uniform float t;varying float a;void main(){vec3 p=position;p.y=mod(p.y+t*.22,8.);p.x+=sin(t*.4+p.z*3.)*.4;a=ss(0.,1.5,p.y)*ss(8.,5.,p.y)*(.5+.5*sin(t*2.+p.x*4.));vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=95./-m.z;}', fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(1.,.72,.5,a*.8*pow(max(0.,1.-2.*length(gl_PointCoord-.5)),2.));}' })); dust.frustumCulled = false; scene.add(dust);

  // ---------- camera ----------
  let cur = small ? 1 : 0, hold = 0, user = 0, spin = 0, spinTo = 0, drag = null, sEl;
  const now = { x: 0, y: 1.6, d: 40, a: .7, e: .5 }; const A = new Vector3();
  function go(i, by) { cur = i; hold = 0; spinTo = 0; if (by) user = 14; chips.forEach(c => c.setAttribute('aria-pressed', String(+c.dataset.job === i))); tag.classList.remove('on'); if (i) { tag.textContent = chips[i - 1].dataset.say; setTimeout(() => cur === i && tag.classList.add('on'), 700); } opts.onJob && opts.onJob(i, by); sEl && sEl.redraw(); }
  function step(dt, t) {
    hold += dt; user = Math.max(0, user - dt); if (dt && !drag && !user && hold > (cur ? 5.6 : 5)) go(cur >= 4 ? (small ? 1 : 0) : cur + 1);
    dust.material.uniforms.t.value = t; const k = dt ? 1 - Math.exp(-dt * 9) : 1;
    bays.forEach(b => { const q = back(clamp((t - .25 - b.i * .22) / .8)), on = cur === b.i + 1; b.g.scale.setScalar(Math.max(q, .001)); b.step(dt, t + b.i * .7, k); const f = on ? 1 : cur ? .35 : .7; b.beam.material.uniforms.a.value += (f * .34 - b.beam.material.uniforms.a.value) * k * .3; b.p.material.uniforms.a.value += (f * .9 - b.p.material.uniforms.a.value) * k * .3;
      const bl = ((t + b.i * 1.3) % 3.7) < .13 ? .1 : 1; b.r.eyes.forEach(e => e.scale.y = bl); b.r.halo.quaternion.copy(cam.quaternion); b.r.halo.material.uniforms.a.value = .5 + .4 * Math.sin(t * 4 + b.i); b.r.torso.scale.y = 1 + Math.sin(t * 2.4 + b.i) * .012; b.r.head.position.y = 1.86 + Math.sin(t * 2.4 + b.i) * .03; });
  }
  function view(dt, t, W, H) {
    const k = dt ? 1 - Math.exp(-dt * 2) : 1, asp = W / H, wide = clamp(2 / asp, 1, 2.6), near = clamp(1 / asp, 1, 1.42), v = cur ? { x: X0(cur - 1) + (cur === 1 ? .35 : cur === 4 ? -.05 : 0), y: 1.95, d: 13.4 * near, a: cur % 2 ? .3 : -.28, e: .2 } : { x: 0, y: 1.75, d: 25 * wide, a: 0, e: .22 };
    for (const n in now) now[n] += (v[n] - now[n]) * k; spin += (spinTo - spin) * (dt ? 1 - Math.exp(-dt * 7) : 1); const a = now.a + spin + Math.sin(t * .33) * (cur ? .1 : .13);
    cam.position.set(now.x + Math.sin(a) * Math.cos(now.e) * now.d, now.y + Math.sin(now.e) * now.d, Math.cos(a) * Math.cos(now.e) * now.d); cam.lookAt(now.x, now.y, 0);
    if (cur) { A.set(X0(cur - 1) + (cur === 4 ? -1.45 : 0), 3.75, -.6).project(cam); const hw = tag.offsetWidth / 2 + 12; tag.style.transform = `translate(${clamp((A.x * .5 + .5) * W, hw, W - hw).toFixed(1)}px,${Math.max(tag.offsetHeight + 12, (-A.y * .5 + .5) * H).toFixed(1)}px) translate(-50%,-100%)`; }
  }
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, s: spinTo, m: 0 }; });
  addEventListener('pointermove', e => { if (!drag) return; const d = e.clientX - drag.x; drag.m = Math.max(drag.m, Math.abs(d)); if (drag.m > 5) { spinTo = clamp(drag.s - d / stage.clientWidth * 2.6, -1.1, 1.1); user = 8; sEl.redraw(); } }, { passive: true });
  addEventListener('pointercancel', () => { drag = null; });
  addEventListener('pointerup', e => { if (!drag) return; const m = drag.m; drag = null; if (m > 5 || e.target !== canvas) return; const r = canvas.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width * 2 - 1; let b = 0, bd = .22; bays.forEach(q => { A.set(X0(q.i), 1.6, 0).project(cam); const d = Math.abs(A.x - nx); if (d < bd) { bd = d; b = q.i + 1; } }); go(b && b !== cur ? b : small ? cur : 0, true); });
  chips.forEach(c => c.addEventListener('click', () => { const j = +c.dataset.job; go(j === cur && user && !small ? 0 : j, true); }));
  if (small) go(1);
  sEl = live(stage, canvas, cam, scene, { still: opts.still, small, shadows: true, step, view, settle: 4 });
  return { ...sEl, go };
}
