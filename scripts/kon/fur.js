// Shell fur: the same shape drawn many times, each layer a little further out, with strands cut from noise.
import { InstancedBufferGeometry, ShaderMaterial, CustomBlending, OneFactor, OneMinusSrcAlphaFactor, AddEquation, Vector3, Color, Mesh, BufferAttribute } from 'three';

export const KEY = new Vector3(-.45, .75, .62).normalize();
export const shared = { uT: { value: 0 }, uKey: { value: KEY } };

const vert = `
attribute vec3 tint; attribute float fl; attribute vec3 comb;
uniform float uN, uLen, uT; uniform vec3 uForce;
varying vec3 vB, vN, vW, vV, vC; varying float vH, vL;
void main(){
  float h = float(gl_InstanceID) / (uN - 1.0);
  float L = uLen * fl, k = h * h;
  vec3 sway = vec3(sin(uT*1.3 + position.y*3.1), sin(uT*1.1 + position.x*2.7)*.5, cos(uT*.9 + position.x*3.3)) * .05;
  vec3 p = position + normal * L * h + (comb + uForce + sway) * L * k;
  vB = position; vN = normal; vC = tint; vH = h; vL = fl;
  vec4 w = modelMatrix * vec4(p, 1.0);
  vW = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const frag = `
precision highp float;
uniform float uD, uN, uRim, uThick, uClump; uniform vec3 uKey;
varying vec3 vB, vN, vW, vV, vC; varying float vH, vL;
vec3 h33(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
const mat3 R = mat3(.36,.48,-.8, -.8,.6,0., .48,.64,.6); // tilt the lattice so no face lines up with it
void main(){
  vec3 n = R * normalize(vN), q = R * vB * uD; q += sin(q.yzx * .83) * .34;
  // clumps: strands lean towards the middle of a bigger cell as they grow
  vec3 cq = q / 5.5, cc = floor(cq), cr = h33(cc + 7.0), cf = cq - cc - .5 + (cr - .5) * .5;
  cf -= n * dot(cf, n);
  q += cf * 5.5 * vH * vH * uClump;
  vec3 c = floor(q), r = h33(c), f = q - c - .5 + (r - .5) * .55;
  f -= n * dot(f, n);
  float d = length(f), reach = mix(.45, 1.0, r.x) * mix(.72, 1.0, cr.y);
  float w = uThick * sqrt(max(0.0, 1.0 - vH / reach)), fw = fwidth(d) + .02;
  float a = vH < .001 ? 1.0 : 1.0 - smoothstep(w - fw, w + fw * .6, d);
  a *= step(vH, reach);
  if (a < .04) discard;
  vec3 N = normalize(vW + (r - .5) * .55 + (cr - .5) * .5), V = normalize(vV);
  float dif = clamp(dot(N, uKey) * .62 + .44, 0.0, 1.0), sky = N.y * .5 + .5;
  float ao = mix(.42, 1.0, pow(vH, .62)), fr = pow(1.0 - clamp(dot(normalize(vW), V), 0.0, 1.0), 2.4);
  vec3 col = vC * (.86 + r.y * .26) * mix(.94, 1.06, cr.z);
  vec3 deep = vC * mix(vec3(.62, .36, .30), vec3(.93, .74, .60), smoothstep(.35, .95, vC.b)); // shade stays warm, never grey
  col = mix(deep * mix(.55, .92, smoothstep(.35, .95, vC.b)), col, ao);
  float li = dif * .95 + sky * .2 + .16;
  col *= mix(mix(vec3(.86, .62, .58), vec3(.95, .82, .74), smoothstep(.35, .95, vC.b)), vec3(1.10, 1.05, .99), clamp(li * 1.05 - .1, 0.0, 1.0)) * mix(.52, 1.08, li);
  col += vC * pow(clamp(dot(N, normalize(uKey + V)), 0.0, 1.0), 14.0) * .22 * vH;
  col += (vC * .55 + .25) * fr * vH * uRim;
  gl_FragColor = vec4(min(col, 1.0) * a, a);
}`;

// geo needs: tint (colour), fl (fur length 0..n) and comb (which way the fur lies)
export function furry(geo, { len = .2, shells = 40, density = 34, rim = .5, thick = .46, clump = .5, order = 1 } = {}) {
  const g = new InstancedBufferGeometry();
  g.index = geo.index; for (const k of ['position', 'normal', 'tint', 'fl', 'comb']) g.setAttribute(k, geo.attributes[k]);
  g.instanceCount = shells;
  const m = new ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, transparent: true, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    uniforms: { uN: { value: shells }, uLen: { value: len }, uD: { value: density }, uRim: { value: rim }, uThick: { value: thick }, uClump: { value: clump }, uForce: { value: new Vector3(0, -.35, 0) }, uT: shared.uT, uKey: shared.uKey }
  });
  const o = new Mesh(g, m); o.frustumCulled = false; o.renderOrder = order;
  o.shells = n => { g.instanceCount = n; m.uniforms.uN.value = n; };
  return o;
}

// Fill in colour, length and lie of the fur from a function of position.
export function groom(geo, fn) {
  const p = geo.attributes.position, n = p.count, t = new Float32Array(n * 3), l = new Float32Array(n), c = new Float32Array(n * 3), v = new Vector3(), nv = new Vector3(), col = new Color(), flow = new Vector3();
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(p, i); nv.fromBufferAttribute(geo.attributes.normal, i); flow.set(0, -.2, 0);
    l[i] = fn(v, nv, col, flow) ?? 1;
    flow.addScaledVector(nv, -flow.dot(nv));
    t.set([col.r, col.g, col.b], i * 3); c.set([flow.x, flow.y, flow.z], i * 3);
  }
  geo.setAttribute('tint', new BufferAttribute(t, 3)); geo.setAttribute('fl', new BufferAttribute(l, 1)); geo.setAttribute('comb', new BufferAttribute(c, 3));
  return geo;
}

// Smooth plastic, enamel or brass under one big soft studio light.
export function solid(color, { gloss = .5, metal = 0, side = 0 } = {}) {
  return new ShaderMaterial({
    side, uniforms: { uC: { value: new Color().setStyle(color, 'srgb-linear') }, uG: { value: gloss }, uM: { value: metal }, uKey: shared.uKey },
    vertexShader: `varying vec3 vN, vV; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vN = normalize(mat3(modelMatrix)*normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `precision highp float; varying vec3 vN, vV; uniform vec3 uC, uKey; uniform float uG, uM;
void main(){ vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), V = normalize(vV), R = reflect(-V, N);
float dif = clamp(dot(N,uKey)*.6+.45, 0.0, 1.0), fr = pow(1.0 - max(dot(N,V),0.0), 4.0);
float box = smoothstep(.80,.93, dot(R, normalize(vec3(-.5,.72,.5)))), horizon = smoothstep(-.25,.75,R.y);
vec3 c = uC * (dif + .22 + N.y*.1);
vec3 m = uC * (.35 + horizon * 1.15 + box * .9);
c = mix(c, m, uM) + (box * .85 + horizon * .13) * uG * mix(vec3(1.0), uC, uM) + fr * uG * .35;
gl_FragColor = vec4(min(c, 1.0), 1.0); }`
  });
}
export const srgb = (c, s) => c.setStyle(s, 'srgb-linear'); // keep the picked colour as is: the shaders work in display colour
