// First scroll: broken office tech tumbles in the air, a shockwave hits, and it all snaps into place. Then it breaks again.
import {
  Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, ShaderMaterial, InstancedMesh, CanvasTexture, SRGBColorSpace, Color, Vector3, Quaternion, Euler, Matrix4,
  PlaneGeometry, SphereGeometry, CylinderGeometry, BoxGeometry, CircleGeometry, CapsuleGeometry, TorusGeometry, DirectionalLight, HemisphereLight, PointLight, AdditiveBlending, DoubleSide
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Kit, back, clamp, ease, mix, smooth, live } from './stage.js';

const RED = '#ff3b2a', GREEN = '#2fd98c', INK = '#0b1226', WHITE = '#ffffff';
const CARDS = [ // broken, sorted, colour of the sorted card
  ['Email is down', 'Email back up', '#1f8f63'], ['Update failed', 'All patched', '#ef5330'], ['No backup', 'Backups verified', '#2c4fa8'], ['Who has access?', 'MFA on for everyone', '#22315f'], ['4,812 unread', 'Inbox sorted', '#f0a020'],
  ['Wi-Fi dropped', 'Wi-Fi solid', '#2c4fa8'], ['Printer offline', 'Printer ready', '#22315f'], ['Quote not sent', 'Quote followed up', '#ef5330'], ['Password again?', 'Signed in', '#1f8f63'], ['Report late', 'Report ready', '#2c4fa8']
];
function card(text, bg, bad) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 400; const x = c.getContext('2d'), t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  t.paint = () => {
    x.fillStyle = bad ? '#5c0d10' : bg; x.fillRect(0, 0, 640, 400); const g = x.createLinearGradient(0, 0, 640, 400); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); x.fillStyle = g; x.fillRect(0, 0, 640, 400);
    x.fillStyle = bad ? RED : WHITE; x.beginPath(); x.arc(84, 92, 44, 0, 7); x.fill(); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = bad ? WHITE : bg; x.lineWidth = 13; x.beginPath(); if (bad) { x.moveTo(84, 68); x.lineTo(84, 96); x.moveTo(84, 117); x.lineTo(84, 117.5); } else { x.moveTo(63, 93); x.lineTo(78, 108); x.lineTo(106, 77); } x.stroke();
    x.fillStyle = WHITE; let s = 74; do { x.font = `700 ${s}px "Space Grotesk",Inter,Arial,sans-serif`; s -= 2; } while (x.measureText(text).width > 556); x.fillText(text, 40, 226);
    for (let i = 0; i < 2; i++) { x.fillStyle = 'rgba(255,255,255,.26)'; x.beginPath(); x.roundRect(42, 276 + i * 42, 540 - i * 170, 20, 10); x.fill(); if (!bad) { x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.roundRect(42, 276 + i * 42, 540 - i * 170, 20, 10); x.fill(); } }
    t.needsUpdate = true;
  }; t.paint(); return t;
}

export function mount(stage, opts = {}) {
  const small = innerWidth < 768, canvas = stage.querySelector('canvas'), host = stage.closest('section');
  const scene = new Scene(), cam = new PerspectiveCamera(34, 1, .5, 120), root = new Group(); scene.add(root);
  const hemi = new HemisphereLight('#c3d0ff', '#40202c', 1.5); scene.add(hemi);
  const key = new DirectionalLight('#fff0dd', 2.7); key.position.set(-6, 11, 10); scene.add(key);
  const rim = new DirectionalLight('#ff6a3c', 3); rim.position.set(7, 5, -9); scene.add(rim);
  const heart = new PointLight(RED, 60, 26, 1.8); heart.position.set(0, 3, 1.5); scene.add(heart);
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: .42 }), led = new MeshBasicMaterial({ color: RED }), things = [];
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // where: place when sorted. far: how wide it is thrown.
  function thing(o, x, y, z, ry = 0, rx = 0, far = 1) {
    const i = things.length, a = i * 2.39996 + .6, r = (3.1 + rnd() * 4.6) * far, spin = new Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize();
    root.add(o); const T = { o, home: new Vector3(x, y, z), hq: new Quaternion().setFromEuler(new Euler(rx, ry, 0)), mess: new Vector3(Math.cos(a) * r * 1.3, 3.1 + (rnd() - .5) * 6.6, Math.sin(a) * r * .62 + .4), spin, w: .25 + rnd() * .55, ph: rnd() * 9, lag: 0, from: new Vector3(), fq: new Quaternion() };
    T.lag = clamp(T.home.length() / 11) * .55 + rnd() * .12; things.push(T); return T;
  }

  // ---------- the wall of cards ----------
  const VS = 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const texes = [], cards = CARDS.map(([bad, good, c], i) => {
    const A = card(bad, c, true), B = card(good, c, false); texes.push(A, B); const g = new Group();
    g.add(new Mesh(new RoundedBoxGeometry(2.74, 1.76, .14, 3, .07), new MeshStandardMaterial({ color: '#141d42', roughness: .35 })));
    const m = new ShaderMaterial({ uniforms: { a: { value: A }, b: { value: B }, k: { value: 0 }, t: { value: 0 }, n: { value: i } }, vertexShader: VS, fragmentShader: `uniform sampler2D a,b;uniform float k,t,n;varying vec2 v;
      void main(){vec2 u=v;float j=(1.-k)*step(.82,fract(sin(floor(t*9.)+n*7.)*43.7));u.x+=j*.09*sin(floor(u.y*13.)*9.+t*40.);vec4 A=texture2D(a,u);A.r+=j*.25;float e=clamp((k*1.4-(u.x*.7+u.y*.3))*5.,0.,1.);vec4 c=mix(A,texture2D(b,v),e);c.rgb+=vec3(1.,.8,.5)*(e*(1.-e)*3.);c.rgb*=mix(.72+.28*sin(t*5.+n),1.08,k);vec2 q=abs(v-.5)*vec2(2.6,1.62)-vec2(1.3,.81)+.09;if(length(max(q,0.))>.09)discard;gl_FragColor=vec4(c.rgb,1.);
      #include <colorspace_fragment>
      }` });
    const f = new Mesh(new PlaneGeometry(2.6, 1.62), m); f.position.z = .078; g.add(f); const row = i / 5 | 0, an = ((i % 5) - 2) * .4;
    const T = thing(g, Math.sin(an) * 7.7, 2.5 + row * 2.0, 4 - Math.cos(an) * 7.7, -an, row ? .1 : 0, 1.12); T.m = m; return T;
  });

  // ---------- two server racks, a unit at a time ----------
  const unit = new Kit().box(1.7, .46, 1.3, '#26346f', 0, -.23, 0, .06).box(1.56, .3, .04, INK, 0, -.15, .65, .04); for (let i = 0; i < 4; i++) unit.box(.2, .05, .03, '#6f86d6', .05 + i * .19, -.03, .68, .01);
  const um = unit.mesh(mat); um.castShadow = false;
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const g = new Group(); g.add(um.clone()); for (let n = 0; n < 3; n++) { const d = new Mesh(new SphereGeometry(.05, 10, 8), led); d.position.set(-.62 + n * .17, 0, .68); g.add(d); } thing(g, s * 4.55, .3 + i * .5, 1.5, -s * .42); }

  // ---------- desk things ----------
  const printer = new Kit().box(1.5, .75, 1.05, WHITE, 0, -.38, 0, .14).box(1.1, .1, .6, INK, 0, .33, -.05, .03).box(.85, .04, .7, '#fff3dc', 0, -.12, .75, .01).box(1, .12, .06, INK, 0, -.16, .52, .02).mesh(mat);
  const router = new Kit().box(1.2, .24, .8, '#f2f5ff', 0, -.12, 0, .09).add(new CylinderGeometry(.04, .05, .95, 10), INK, -.45, .5, -.3).add(new CylinderGeometry(.04, .05, .95, 10), INK, .45, .5, -.3).mesh(mat);
  const mug = new Kit().add(new CylinderGeometry(.27, .24, .56, 28), '#ef5330', 0, 0, 0).add(new CylinderGeometry(.23, .23, .02, 24), '#3a1c12', 0, .28, 0).add(new TorusGeometry(.15, .045, 10, 20), '#ef5330', .31, 0, 0).mesh(mat);
  const phone = new Kit().box(.62, 1.2, .1, INK, 0, -.6, 0, .09).box(.52, 1.02, .02, '#4f8df0', 0, -.5, .05, .03).mesh(mat);
  const keys = new Kit().box(2, .12, .72, WHITE, 0, -.06, 0, .05); for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) keys.box(.17, .06, .15, (r * 9 + c) % 7 ? '#c9d3ee' : '#ef5330', -.84 + c * .21, .05, -.2 + r * .2, .02);
  thing(printer, -2.75, .5, 2.75, .45); thing(router, 2.75, .2, 2.75, -.4); thing(mug, 1.55, .35, 3.3, -.3); thing(phone, -1.45, .62, 3.15, .25, -.22); thing(keys.mesh(mat), 0, .12, 3.3, 0);
  // mail
  for (let i = 0; i < 10; i++) { const g = new Kit().box(.9, .6, .05, WHITE, 0, -.3, 0, .03).add(new BoxGeometry(.54, .035, .02), '#b9c3dd', -.2, .06, .035, 0, 0, -.62).add(new BoxGeometry(.54, .035, .02), '#b9c3dd', .2, .06, .035, 0, 0, .62).add(new CylinderGeometry(.09, .09, .03, 18), '#ef5330', 0, -.05, .04, 0, Math.PI / 2).mesh(mat); const T = thing(g, 0, 0, 0, 0, 0, .95); T.mail = i; T.lag = .35 + i * .03; }

  // ---------- the laptop with a face ----------
  const pal = new Group(), pk = new Kit().box(2.5, 1.7, .18, '#1b2750', 0, .24, 0, .16).box(2.6, .2, 1.1, WHITE, 0, .02, .5, .08); pal.add(pk.mesh(mat));
  pal.add(new Mesh(new RoundedBoxGeometry(2.24, 1.42, .05, 3, .02), new MeshStandardMaterial({ color: '#e4f0ff', emissive: '#bfe0ff', emissiveIntensity: .55, roughness: .4 })).translateY(1.11).translateZ(.09));
  const ink = new MeshBasicMaterial({ color: INK }), sad = new Group(), glad = new Group(), put = (g, geo, m, x, y, r = 0) => { const q = new Mesh(geo, m); q.position.set(x, y, .13); q.rotation.z = r; g.add(q); return q; };
  for (const x of [-.45, .45]) { for (const r of [.78, -.78]) put(sad, new PlaneGeometry(.34, .075), ink, x, 1.28, r); }
  put(sad, new TorusGeometry(.2, .036, 8, 20, Math.PI), ink, 0, .72); const eyes = [-.45, .45].map(x => put(glad, new CircleGeometry(.14, 28), ink, x, 1.28)); put(glad, new CircleGeometry(.3, 28, Math.PI, Math.PI), new MeshBasicMaterial({ color: '#e84425' }), 0, 1.0); pal.add(sad, glad);
  const arms = [-1, 1].map(s => { const g = new CapsuleGeometry(.1, .72, 6, 12); g.translate(0, .42, 0); const a = new Mesh(g, new MeshStandardMaterial({ color: WHITE, roughness: .5 })); a.position.set(s * 1.28, .85, .05); pal.add(a); return a; });
  const P = thing(pal, 0, .16, 1.15, 0, 0, .1); P.mess.set(.2, 2.6, 2.4); P.lag = 0; P.w = .5;

  // ---------- a swarm that becomes a ring ----------
  const BN = small ? 90 : 190, bits = new InstancedMesh(new RoundedBoxGeometry(.13, .13, .13, 1, .03), new MeshBasicMaterial({ color: WHITE }), BN), bd = Array.from({ length: BN }, (_, i) => ({ a: rnd() * 6.283, r: 4 + rnd() * 8, y: rnd() * 8 - .6, s: .4 + rnd() * 1.1, w: (rnd() - .5) * .5, i })); bits.frustumCulled = false; root.add(bits);
  const cBad = new Color(RED), cA = new Color('#ff8a62'), cB = new Color('#7fb0ff'), cc = new Color();

  // ---------- floor of light, shockwave ----------
  const U = { t: { value: 0 }, k: { value: 0 }, w: { value: 9 } };
  const floor = new Mesh(new PlaneGeometry(60, 60), new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: U, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float t,k,w;varying vec2 p;
    void main(){float r=length(p);vec2 g=abs(fract(p*.62)-.5)/(fwidth(p*.62)+.0001);float ln=1.-min(min(.5/max(g.x,.001),.5/max(g.y,.001)),1.);vec2 q=abs(fract(p*.62-.5)-.5)/(fwidth(p*.62)*1.3+.0001);float grid=1.-min(min(q.x,q.y),1.);
    float ring=exp(-pow((r-w*26.)*.62,2.))*clamp(1.4-w*1.25,0.,1.);float beat=exp(-pow((r-mod(t*3.4,16.))*1.1,2.))*k*.5;vec3 c=mix(vec3(1.,.16,.1),mix(vec3(.25,.5,1.),vec3(1.,.42,.22),exp(-r*.2)),k);
    float f=clamp(1.-r/21.,0.,1.);f*=f;float a=f*(grid*(.34+ring*3.+beat*1.5)+exp(-r*.34)*(.34+.1*(1.-k)*sin(t*8.))+ring*.8);gl_FragColor=vec4(c+ring*.6,a);}` })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.02; scene.add(floor);
  const dome = new Mesh(new SphereGeometry(1, 48, 28), new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: U, vertexShader: 'varying vec3 n,e;void main(){n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float w;varying vec3 n,e;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(e))),3.);gl_FragColor=vec4(1.,.62,.36,f*pow(clamp(1.-w*1.1,0.,1.),1.4)*.95);}' })); dome.position.y = 1.4; scene.add(dome);
  const flash = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending, uniforms: { a: { value: 0 } }, vertexShader: VS, fragmentShader: 'uniform float a;varying vec2 v;void main(){float r=length(v-.5)*2.;gl_FragColor=vec4(1.,.72,.45,a*pow(max(0.,1.-r),2.4));}' })); flash.scale.setScalar(26); flash.position.set(0, 2, 2); scene.add(flash);

  // ---------- story ----------
  let mode = 'mess', clock = 0, hit = 9, K = 0, held = 0, mx = 0, my = 0, px = 0, py = 0, jolt = 0;
  const set = m => { mode = m; clock = 0; hit = 0; jolt = 1; things.forEach(T => { T.from.copy(T.o.position); T.fq.copy(T.o.quaternion); }); bd.forEach(b => { b.k0 = b.k || 0; }); opts.onState && opts.onState(m === 'sorted'); };
  const flip = () => { set(mode === 'mess' ? 'sorted' : 'mess'); held = mode === 'mess' ? 5 : 11; };
  const V = new Vector3(), Q = new Quaternion(), Q2 = new Quaternion(), M = new Matrix4(), S = new Vector3(), E = new Euler();
  const messAt = (T, t, v) => v.set(T.mess.x + Math.sin(t * T.w + T.ph) * .5, T.mess.y + Math.sin(t * T.w * 1.3 + T.ph * 2) * .45, T.mess.z + Math.cos(t * T.w * .8 + T.ph) * .4);
  function step(dt, t) {
    clock += dt; hit += dt; held = Math.max(0, held - dt); jolt *= Math.exp(-dt * 5);
    if (dt && !held && clock > (mode === 'mess' ? 3.3 : 8.5)) set(mode === 'mess' ? 'sorted' : 'mess');
    const good = mode === 'sorted'; K += ((good ? 1 : 0) - K) * (dt ? 1 - Math.exp(-dt * 5) : 1); U.t.value = t; U.k.value = K; U.w.value = hit / 1.15;
    dome.scale.setScalar(.01 + ease(clamp(hit / 1.05)) * 10.5); dome.visible = hit < 1.1; flash.material.uniforms.a.value = Math.exp(-hit * 5.5) * .85 * (good ? 1 : .55);
    heart.color.lerpColors(cBad, cA, K); heart.intensity = mix(70 + Math.sin(t * 7) * 24, 46, K) + Math.exp(-hit * 4) * 260; led.color.lerpColors(cBad, cc.set(GREEN), K); if (!good) led.color.multiplyScalar(.45 + .55 * (Math.sin(t * 11) > 0 ? 1 : 0));
    things.forEach((T, i) => {
      if (T.mail !== undefined) { const a = T.mail / 10 * Math.PI * 2 + t * .5; T.home.set(Math.sin(a) * 3.05, 2.72 + Math.sin(a * 2 + t) * .14, 1.15 + Math.cos(a) * 2.1); T.hq.setFromEuler(E.set(0, a, 0)); }
      Q.setFromAxisAngle(T.spin, t * T.w * 1.5 + T.ph); if (T === P) Q.setFromEuler(E.set(Math.sin(t * 1.1) * .3, Math.sin(t * .8) * .6, Math.sin(t * 1.4) * .45));
      if (good) { const q = clamp((clock - T.lag * .8) / .85), e = back(q); T.o.position.lerpVectors(T.from, T.home, e); T.o.position.y += Math.sin(clamp(q) * Math.PI) * .8; T.o.quaternion.slerpQuaternions(T.fq, T.hq, ease(q)); if (T.m) T.m.uniforms.k.value = clamp((clock - T.lag * .8 - .45) / .6); if (q >= 1 && T.m) T.o.position.y += Math.sin(t * 1.3 + i) * .05; }
      else { const q = ease(clamp(clock / 1.1)); messAt(T, t, V); T.o.position.lerpVectors(T.from, V, q); T.o.quaternion.slerpQuaternions(T.fq, Q, q); if (T.m) T.m.uniforms.k.value = Math.max(0, T.m.uniforms.k.value - dt * 5); }
      if (T.m) T.m.uniforms.t.value = t;
    });
    sad.visible = K < .5; glad.visible = !sad.visible; const bl = (t % 3.3) < .13 ? .12 : 1; eyes.forEach(e => e.scale.y = bl); arms.forEach((a, n) => { const s = n ? -1 : 1; a.rotation.z = s * mix(2.2 + Math.sin(t * 9 + n * 2) * .5, .55 + Math.sin(t * 6) * .28 * (clock < 3.5 ? 1 : .35), K); }); if (good && clock > .9 && clock < 3.4) pal.position.y += Math.abs(Math.sin((clock - .9) * 6)) * .34 * (1 - smooth(2.4, 3.4, clock));
    bd.forEach((b, i) => { const q = good ? ease(clamp((clock - .1 - (i % 20) * .02) / 1.2)) : 0; b.k = good ? mix(b.k0 || 0, 1, q) : mix(b.k0 || 0, 0, ease(clamp(clock / 1.1))); const a1 = b.a + t * b.w, a2 = i / BN * Math.PI * 2 + t * .28; V.set(mix(Math.cos(a1) * b.r, Math.cos(a2) * 8.1, b.k), mix(b.y + Math.sin(t * .7 + b.a * 5) * .5, 3.3 + Math.sin(a2 + .6) * 2.5 + (i % 3 - 1) * .13, b.k), mix(Math.sin(a1) * b.r * .7, Math.sin(a2) * 6 - .8, b.k)); Q2.setFromEuler(E.set(t * b.s, t * b.s * .8 + i, 0)); S.setScalar(b.s * mix(1, .8, b.k)); M.compose(V, Q2, S); bits.setMatrixAt(i, M); cc.lerpColors(cBad, i % 2 ? cA : cB, b.k); bits.setColorAt(i, cc); }); bits.instanceMatrix.needsUpdate = true; bits.instanceColor.needsUpdate = true;
  }
  if (!small) host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; }, { passive: true });
  canvas.addEventListener('click', flip);
  function view(dt, t, W, H) {
    const k = dt ? 1 - Math.exp(-dt * 3) : 1; px += (mx - px) * k; py += (my - py) * k; const asp = W / H, wide = clamp(1.5 / asp, 1, 1.75), push = good() ? smooth(0, 7, clock) * 1.5 : 0;
    const d = (20.2 - push) * wide, a = Math.sin(t * .27) * .16 + px * .55; cam.position.set(Math.sin(a) * d, 4.3 - py * 3 + Math.sin(t * .4) * .25, Math.cos(a) * d); if (jolt > .02) { cam.position.x += Math.sin(t * 71) * jolt * .22; cam.position.y += Math.cos(t * 83) * jolt * .22; } cam.lookAt(0, 2.75, 0);
    flash.quaternion.copy(cam.quaternion); small ? cam.setViewOffset(W, H, 0, -H * .1, W, H) : cam.setViewOffset(W, H, -W * (W > 1023 ? .155 : 0), -H * .1, W, H);
  }
  const good = () => mode === 'sorted';
  const L = live(stage, canvas, cam, scene, { still: opts.still, small, step, view, settle: 6 });
  document.fonts && document.fonts.load('700 60px "Space Grotesk"').then(() => { texes.forEach(t => t.paint()); L.redraw(); }).catch(() => {});
  return { ...L, flip: () => { flip(); if (L.isStill()) { for (let i = 0; i < 60; i++) step(.05, 9 + i * .05); L.redraw(); } }, sorted: good };
}
