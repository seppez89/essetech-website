// Kon, the fox conductor from Level Up Japanese, as a furry 3D character.
import { Group, Mesh, SphereGeometry, LatheGeometry, CylinderGeometry, TorusGeometry, ExtrudeGeometry, PlaneGeometry, Shape, Vector2, Vector3, ShaderMaterial, Color, DoubleSide } from 'three';
import { furry, groom, solid, srgb, shared } from './fur.js';

const ORANGE = '#f4701f', DEEP = '#dd4f12', CREAM = '#fff0da', FLAME = '#ffc22e', BROWN = '#4a2a20', NAVY = '#24365f', GOLD = '#f0b43c';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const A = new Color(), B = new Color();
const blob = (d, x, y, z, s) => { const k = Math.hypot(x, y, z); return Math.exp(-((d.x - x / k) ** 2 + (d.y - y / k) ** 2 + (d.z - z / k) ** 2) / (s * s)); };
export const EYE = { x: .43, y: .06, z: .87, r: .31 };

function headGeo(seg) {
  const g = new SphereGeometry(1, seg, Math.round(seg * .7)), p = g.attributes.position, d = new Vector3();
  const dirs = [];
  for (let i = 0; i < p.count; i++) {
    d.fromBufferAttribute(p, i).normalize(); dirs.push(d.clone()); const ax = new Vector3(Math.abs(d.x), d.y, d.z);
    let r = 1 + .15 * blob(ax, .8, -.34, .42, .5) + .25 * blob(ax, 0, -.3, 1, .36) - .07 * blob(ax, EYE.x, EYE.y, .9, .28) - .05 * blob(ax, 0, 1, 0, .5);
    p.setXYZ(i, d.x * r * 1.12, d.y * r * 1.0, d.z * r);
  }
  g.computeVertexNormals();
  // close the seam where the sphere meets itself
  const n = g.attributes.normal, w = seg + 1;
  for (let y = 0; y * w < p.count; y++) { const a = y * w, b = a + seg; const v = new Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  let i = 0;
  return groom(g, (v, nv, col, flow) => {
    const q = dirs[i++], x = Math.abs(q.x), y = q.y, z = q.z;
    const edge = x < .32 ? mix(-.13, -.09, x / .32) : mix(-.09, .1, sm(.32, .95, x)), wob = Math.sin(q.x * 31) * .012 + Math.sin(q.x * 17 + 1) * .014;
    const cream = sm(edge + .05 + wob, edge - .05 + wob, y) * sm(-.3, .05, z);
    srgb(col, ORANGE); col.lerp(srgb(A, DEEP), sm(.2, -.7, z) * .8 + sm(.5, 1, y) * .35);
    col.lerp(srgb(B, CREAM), cream);
    const ty = (y - .5) / .2, flame = z > 0 ? sm(1, .55, Math.hypot(q.x / (.115 * (1 - .55 * clamp(ty, -1, 1))), ty)) : 0;
    col.lerp(srgb(A, FLAME), flame);
    // fur lies outwards from the nose, and down the cheeks
    flow.set(q.x * 1.25, (y + .12) * .7 - .32, -.3 * z);
    const eye = Math.hypot(x - EYE.x, y - EYE.y * 1.02, (z - .9) * .6), ew = sm(.2, .46, eye);
    const muz = blob({ x, y, z }, 0, -.27, 1, .33);
    if (flame > .1) flow.set(q.x * 2, 1.1, .7);
    return (.14 + .86 * ew) * (1 - .84 * Math.min(1, muz * 1.25)) * (1 + .55 * blob({ x, y, z }, .85, -.35, .3, .42)) * (1 + flame * .55) * (z < -.2 ? .8 : 1) * (1 - .75 * sm(.74, .86, y + Math.max(0, z) * .0) * (1 - flame));
  });
}

function earGeo(seg) {
  const g = new SphereGeometry(1, seg, seg), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = (y + 1) / 2, w = Math.pow(1 - t, .62) * 1.25 * sm(0, .12, t) + .03;
    const k = Math.hypot(x, z) || 1, front = z > 0 ? 1 - .8 * (1 - Math.abs(x / k)) : 1;
    p.setXYZ(i, x / k * w * .42, y * .62 + .3, z / k * w * .2 * front);
  }
  g.computeVertexNormals();
  return groom(g, (v, n, col, flow) => {
    const t = (v.y + .32) / 1.24, inner = sm(.35, .8, n.z) * sm(.95, .6, t) * sm(.36, .16, Math.abs(v.x) / (1.15 - t));
    srgb(col, ORANGE); col.lerp(srgb(A, BROWN), sm(.6, .74, t + Math.sin(v.x * 40) * .015)); col.lerp(srgb(B, CREAM), inner);
    flow.set(v.x * 1.5, .9, n.z > 0 ? .1 : -.1);
    return mix(.62, .5, t) + inner * .55;
  });
}

function eye(side) {
  const m = new ShaderMaterial({
    uniforms: { uGaze: { value: new Vector2() }, uBlink: { value: 0 }, uHappy: { value: 0 }, uSide: { value: side }, uKey: shared.uKey },
    vertexShader: `varying vec3 vP, vN, vV; void main(){ vP = normalize(position); vec4 w = modelMatrix*vec4(position,1.0); vN = normalize(mat3(modelMatrix)*normal); vV = cameraPosition-w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `precision highp float; varying vec3 vP, vN, vV; uniform vec2 uGaze; uniform float uBlink, uHappy, uSide; uniform vec3 uKey;
float n1(vec2 p){ return fract(sin(dot(floor(p), vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec3 P = normalize(vP), N = normalize(vN), V = normalize(vV);
  vec2 g = uGaze; vec3 G = normalize(vec3(g.x, g.y, 1.0));
  float ang = acos(clamp(dot(P, G), -1.0, 1.0)), aa = fwidth(ang) + .004;
  vec3 col = mix(vec3(1.0,.985,.96), vec3(.80,.80,.86), smoothstep(.2, 1.25, length(P.xy - vec2(0.,-.15)) ));
  float up = dot(normalize(P - G*dot(P,G) + 1e-4), vec3(0.,1.,0.));
  vec3 iris = mix(vec3(.86,.45,.13), vec3(.36,.14,.05), smoothstep(-.9,.8,up)); iris *= .85 + .3*n1(vec2(atan(P.y-G.y,P.x-G.x)*22., 1.));
  col = mix(col, vec3(.13,.05,.03), 1.0 - smoothstep(.93-aa, .93+aa, ang));
  col = mix(col, iris, 1.0 - smoothstep(.87-aa*2., .87+aa, ang));
  col = mix(col, vec3(.045,.02,.02), 1.0 - smoothstep(.60-aa*2., .60+aa, ang));
  col *= .80 + .26*clamp(dot(N,uKey)*.6+.5, 0., 1.);
  col *= mix(.72, 1.0, smoothstep(.92, .30, P.y));           // soft shade under the brow
  // catchlights stay with the lamp, not the eye
  vec2 s = P.xy - vec2(-.24,.34); float c1 = smoothstep(.215,.185, length(s*vec2(1.,.88)));
  float c2 = smoothstep(.095,.07, length(P.xy - vec2(.27,-.24)));
  col = mix(col, vec3(1.), max(c1, c2*.85)); col += pow(1.-max(dot(N,V),0.),3.)*.18;
  // lids: orange from above, cream from below. Laughing pushes the lower lid up into an arc.
  float arc = (1.0 - P.x*P.x*1.25), laz = smoothstep(0.,1.,uBlink);
  float top = mix(.80 + .16*arc, -.66 - .1*arc, laz); top = mix(top, .40*arc - .06, uHappy);
  float low = mix(-1.3 + uBlink*.1, .40*arc - .215, uHappy);
  float ae = fwidth(P.y)+.006, lu = smoothstep(top-ae, top+ae, P.y), ll = 1.0-smoothstep(low-ae, low+ae, P.y);
  float tx = .9 + .16*n1(vec2(P.x*60., P.y*7.)), sh = .72+.34*clamp(dot(N,uKey)*.6+.5,0.,1.);
  vec3 ink = vec3(.16,.06,.04);
  col = mix(col, ink, uHappy);
  float lineU = 1.0 - smoothstep(.04, .07, abs(P.y-top));
  vec3 lid = mix(vec3(.97,.46,.14), vec3(1.,.90,.78), smoothstep(-.30,-.52,P.y+.05*n1(vec2(P.x*40.,1.)))); 
  col = mix(col, lid*tx*sh, lu); col = mix(col, lid*tx*sh, ll*uHappy);
  col = mix(col, ink, lineU);
  gl_FragColor = vec4(col, 1.0);
}` });
  const o = new Mesh(new SphereGeometry(EYE.r, 48, 36), m); o.scale.set(1, 1.1, .8); return o;
}

function mouth() {
  const g = new PlaneGeometry(.92, .74, 30, 24), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -x * x * .78 - (y - .16) ** 2 * .62); }
  const m = new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uOpen: { value: 0 }, uKey: shared.uKey },
    vertexShader: `varying vec2 vQ; void main(){ vQ = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `precision highp float; varying vec2 vQ; uniform float uOpen;
float seg(vec2 p, vec2 a, vec2 b){ vec2 q=p-a, d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
void main(){
  vec2 q = vQ; float x = abs(q.x), o = uOpen, aa = fwidth(q.y)*1.3 + .002;
  // upper lip: a soft w under the nose
  float lip = .16 - .085*sin(clamp(x/.27,0.,1.)*3.14159)*1. + .055*smoothstep(.16,.31,x);
  float ends = smoothstep(.315+aa,.315-aa,x);
  float line = (1.-smoothstep(.0135,.0135+aa, abs(q.y-lip)))*ends;
  float stem = 1.-smoothstep(.012,.012+aa, seg(q, vec2(0.,.16), vec2(0.,.235)));
  float R = .285, depth = .40*o;
  float lower = lip - depth*sqrt(max(0., 1.-(x/R)*(x/R)));
  float inside = smoothstep(-aa,aa, lip-q.y)*smoothstep(-aa,aa, q.y-lower)*smoothstep(R+aa,R-aa,x)*step(.02,o);
  vec3 col = mix(vec3(.34,.05,.07), vec3(.55,.10,.11), smoothstep(lower, lip, q.y));
  vec2 t = (q - vec2(0., lower + depth*.10))/vec2(.19, max(depth*.46,.001));
  float tg = 1.-smoothstep(.93,1.03, length(t)); col = mix(col, vec3(.97,.45,.43)*(1.-.18*smoothstep(.06,0.,x)), tg);
  float fang = 0.; vec2 f = vec2(x-.168, lip - q.y); fang = smoothstep(aa,-aa, abs(f.x) - .034*(1.-f.y/.085))*step(0.,f.y); col = mix(col, vec3(1.,.99,.95), fang);
  float rim = (1.-smoothstep(.011,.011+aa, abs(q.y-lower)))*smoothstep(R+aa,R-aa,x)*step(.02,o);
  float ink = max(max(line, stem), rim), a = max(ink, inside);
  col = mix(col, vec3(.20,.08,.06), ink);
  gl_FragColor = vec4(col*a, a);
}` });
  m.premultipliedAlpha = true; m.blending = 5; m.blendSrc = 201; m.blendDst = 205; // one, one minus source alpha
  const o = new Mesh(g, m); o.renderOrder = 6; return o;
}

function cap(seg, n) {
  const g = new Group();
  const prof = [[.001, .47], [.3, .475], [.56, .44], [.72, .36], [.765, .27], [.72, .18], [.6, .12], [.575, .02]].map(a => new Vector2(a[0], a[1])).reverse();
  const crown = new LatheGeometry(prof, seg); crown.scale(1, 1, .96); crown.computeVertexNormals();
  const cp = crown.attributes.position; for (let i = 0; i < cp.count; i++) cp.setY(i, cp.getY(i) + cp.getZ(i) * .16 * sm(.05, .4, cp.getY(i)));
  crown.computeVertexNormals();
  g.add(furry(groom(crown, (v, nv, c) => { srgb(c, NAVY); return 1; }), { len: .03, shells: Math.max(8, Math.round(n * .25)), density: 62, rim: .55, thick: .5, clump: .1, order: 4 }));
  const band = new Mesh(new CylinderGeometry(.585, .6, .17, seg, 1, true), solid('#1a2848', { gloss: .25 })); band.position.y = .05; band.scale.z = .96; g.add(band);
  for (const y of [.115, -.02]) { const t = new Mesh(new TorusGeometry(.594, .0165, 10, seg), solid(GOLD, { metal: .9, gloss: .6 })); t.rotation.x = Math.PI / 2; t.scale.y = .96; t.position.y = y; g.add(t); }
  // peak
  const pk = new SphereGeometry(1, 40, 14, 0, Math.PI, 0, Math.PI / 2), p = pk.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x), s = Math.sin(a), rr = mix(.5, .58 + .5 * Math.pow(Math.max(0, s), .8), r); p.setXYZ(i, Math.cos(a) * rr * 1.02, -.03 - .3 * r * r * (.3 + .7 * s) + (y < 0 ? -.02 : 0), Math.sin(a) * rr); }
  pk.computeVertexNormals(); g.add(new Mesh(pk, solid('#0c0d12', { gloss: .62, side: DoubleSide })));
  // badge
  const shield = k => { const s = new Shape(); s.moveTo(0, .15 * k); s.quadraticCurveTo(.07 * k, .115 * k, .125 * k, .115 * k); s.lineTo(.125 * k, 0); s.quadraticCurveTo(.115 * k, -.1 * k, 0, -.155 * k); s.quadraticCurveTo(-.115 * k, -.1 * k, -.125 * k, 0); s.lineTo(-.125 * k, .115 * k); s.quadraticCurveTo(-.07 * k, .115 * k, 0, .15 * k); return s; };
  const ex = (k, d, c, o) => new Mesh(new ExtrudeGeometry(shield(k), { depth: d, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 3, curveSegments: 10 }), solid(c, o));
  const bd = new Group(); bd.add(ex(1.12, .03, GOLD, { metal: .9, gloss: .7 })); const red = ex(.84, .03, '#dc2a25', { gloss: .9 }); red.position.z = .03; bd.add(red);
  bd.position.set(0, .235, .775); bd.rotation.x = -.1; bd.scale.setScalar(1.15); g.add(bd);
  return g;
}

export function makeFox({ shells = 48, seg = 128 } = {}) {
  const root = new Group(), head = new Group(), furs = [];
  const add = (f, to = head) => { furs.push(f); to.add(f); return f; };
  const hair = add(furry(headGeo(seg), { len: .3, shells, density: 30, rim: .55, thick: .5, clump: .55, order: 3 }));
  const ears = [-1, 1].map(s => { const e = new Group(), f = furry(earGeo(Math.round(seg * .4)), { len: .2, shells: Math.round(shells * .7), density: 32, rim: .5, clump: .4, order: 2 }); furs.push(f); e.add(f); e.position.set(s * .69, .66, -.06); e.rotation.set(-.08, s * .22, -s * .42); head.add(e); return e; });
  const eyes = [-1, 1].map(s => { const e = eye(s); e.position.set(s * EYE.x * 1.06, EYE.y, EYE.z); e.rotation.y = s * .26; head.add(e); return e; });
  const ng = new SphereGeometry(1, 32, 24), np = ng.attributes.position; for (let i = 0; i < np.count; i++) { const y = np.getY(i); np.setX(i, np.getX(i) * (1 + y * .28)); } ng.computeVertexNormals();
  const nose = new Mesh(ng, solid('#2b1512', { gloss: .9 })); nose.scale.set(.118, .082, .085); nose.position.set(0, -.125, 1.262); head.add(nose);
  const mo = mouth(); mo.position.set(0, -.405, 1.305); mo.rotation.x = .2; head.add(mo);
  const hat = cap(56, shells); hat.position.set(0, .95, .1); hat.rotation.x = -.05; hat.scale.setScalar(1.0); head.add(hat);
  hat.children.forEach(c => c.shells && furs.push(c));
  root.add(head);
  // chest ruff and jacket
  const body = new Group(); root.add(body);
  const jg = new SphereGeometry(1, 72, 48); jg.scale(1.12, 1.25, .78);
  add(furry(groom(jg, (v, n, c) => { srgb(c, NAVY); return 1; }), { len: .035, shells: Math.max(8, Math.round(shells * .25)), density: 56, thick: .5, clump: .1, rim: .6, order: 1 }), body).position.set(0, -2.02, -.18);
  const rg = new SphereGeometry(1, 72, 48); rg.scale(.66, .5, .4);
  add(furry(groom(rg, (v, n, c, fl) => { srgb(c, CREAM); fl.set(v.x * 1.4, -1.5, .1); return 1; }), { len: .3, shells: Math.round(shells * .8), density: 30, clump: .7, order: 2 }), body).position.set(0, -1.14, .36);
  [-1.72, -2.05].forEach(y => { const b = new Mesh(new SphereGeometry(.06, 20, 14), solid(GOLD, { metal: .9, gloss: .7 })); b.scale.z = .6; b.position.set(0, y, .64); body.add(b); });

  const pose = { yaw: 0, pitch: 0, roll: 0, gx: 0, gy: 0, blink: 0, happy: 0, open: 0, earL: 0, earR: 0 }, force = new Vector3(), last = { yaw: 0, pitch: 0, roll: 0, y: 0 }, vel = new Vector3();
  function apply(dt = 0) {
    head.rotation.set(pose.pitch, pose.yaw, pose.roll); body.rotation.set(0, pose.yaw * .25, pose.roll * .3);
    eyes.forEach(e => { const u = e.material.uniforms; u.uGaze.value.set(pose.gx - Math.sign(e.position.x) * .2, pose.gy); const sh = Math.max(pose.happy, pose.blink * .8); e.scale.set(1 - .1 * sh, 1.1 - .14 * sh, .8 - .12 * sh); e.position.z = EYE.z - .05 * sh; u.uBlink.value = pose.blink; u.uHappy.value = pose.happy; });
    mo.material.uniforms.uOpen.value = pose.open;
    ears[0].rotation.z = .42 + pose.earL; ears[1].rotation.z = -.42 - pose.earR;
    if (dt > 0) { // fur trails behind quick moves
      const k = 1 / Math.max(dt, .008), y = root.position.y / (root.scale.y || 1);
      vel.set(-(pose.yaw - last.yaw) * k * .55 + (pose.roll - last.roll) * k * .4, -(y - last.y) * k * .16 + (pose.pitch - last.pitch) * k * .3, 0);
      vel.clampLength(0, 1.5); force.lerp(vel, 1 - Math.exp(-dt * 9)); Object.assign(last, { yaw: pose.yaw, pitch: pose.pitch, roll: pose.roll, y });
    }
    furs.forEach(f => f.material.uniforms.uForce.value.set(force.x, -.34 + force.y, 0));
  }
  apply();
  return { root, head, pose, apply, shells: n => furs.forEach(f => f.shells && f.shells(Math.max(6, Math.round(f.base * n / shells)))), furs: furs.map(f => (f.base = f.material.uniforms.uN.value, f)) };
}
