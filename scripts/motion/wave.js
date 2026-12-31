// The big wave behind "Ready to put AI to work": a laptop rides a breaking barrel at sunset.
import {
  Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, ShaderMaterial, PlaneGeometry, CircleGeometry, SphereGeometry, CapsuleGeometry,
  BufferGeometry, BufferAttribute, Points, Vector3, Matrix4, Quaternion, DirectionalLight, HemisphereLight, DoubleSide
} from 'three';
import { Kit, clamp, mix, smooth, live } from './stage.js';

// One wave shape, written twice: GLSL draws it, JS sits the rider on it.
// a: angle up the wall. The wall is a slice of a circle that closes over behind the rider (z < 0) and eases to a shoulder in front.
const SS = 'float ss(float a,float b,float v){float k=clamp((v-a)/(b-a),0.,1.);return k*k*(3.-2.*k);}';
const GL = `
uniform float t;${SS}
float big(float z){return mix(.42,1.,ss(15.,1.,z))*(1.-.25*ss(-16.,-46.,z))*(1.+.05*sin(z*.35+t*1.1));}
float top(float z){return mix(1.05,3.75,ss(12.,-9.,z))+.1*sin(z*.7-t*1.7);}
vec3 shape(vec2 q){
  float z=q.y,R=4.6*big(z),m=top(z),u=q.x;
  if(u<0.)return vec3(-u*52.,.16*sin(-u*34.+t*1.6+z*.22)*ss(0.,-.06,u)+.1*sin(z*.6-t*2.+u*20.),z);
  if(u<1.){float a=u*m;return vec3(-R*sin(a)*1.08,R*(1.-cos(a)),z);}
  float k=u-1.;float a=m*(1.-min(k*1.35,1.));float o=R+.32+k*2.2;
  vec3 s=vec3(-o*sin(max(a,0.))*1.08,R-o*cos(a),z);
  vec3 far=vec3(-R*1.2-k*46.,R*1.7*exp(-k*4.),z);
  return mix(s,far,ss(.22,.62,k));
}`;
const V = `${GL}
varying vec3 vN,vP;varying vec2 vQ;varying float vM;
void main(){vec2 q=position.xy;vec3 p=shape(q),a=shape(q+vec2(.004,0.)),b=shape(q+vec2(0.,.06));vN=normalize(cross(b-p,a-p));vP=p;vQ=q;vM=top(q.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const F = `${SS}
uniform float t,run;uniform vec3 sun;varying vec3 vN,vP;varying vec2 vQ;varying float vM;
float h(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
void main(){
  vec3 N=normalize(vN),E=normalize(cameraPosition-vP);if(dot(N,E)<0.)N=-N;
  float z=vP.z+run,u=vQ.x,wall=clamp(u,0.,1.)*vM/3.75;
  float str=fbm(vec2(u*15.-t*.5,z*.16)),fine=fbm(vec2(u*44.-t*1.3,z*.34));
  vec3 deep=vec3(.012,.025,.11),mid=vec3(.02,.1,.32),thin=vec3(.07,.42,.68);
  vec3 c=mix(deep,mid,ss(0.,.42,wall+str*.16));
  c=mix(c,thin,ss(.36,.85,wall+(fine-.5)*.22));
  float fr=pow(1.-max(dot(N,E),0.),3.);
  c=mix(c,vec3(.95,.36,.2),fr*.34);
  vec3 R=reflect(-E,N);float gl=pow(max(dot(R,sun),0.),50.);c+=vec3(1.,.72,.42)*gl*1.4;
  if(u<0.){float far=ss(4.,46.,length(vP.xz-vec2(0.,4.)));float path=ss(.6,1.,n(vec2(vP.x*1.6,z*.9+t))+.35*n(vec2(vP.x*5.,z*3.)));c+=vec3(1.,.5,.25)*path*.5*(1.-far*.4);c=mix(c,vec3(.93,.36,.2),far*.82);}
  float lines=ss(.64,.7,str)*ss(.03,.2,wall)*.2+ss(.6,.66,fine)*ss(.1,.4,wall)*.28;
  float lip=ss(.86,.99,clamp(u,0.,1.)+(fbm(vec2(z*.9,t*1.4))-.5)*.16)*ss(11.,3.,vP.z)*step(u,1.);
  float foot=exp(-pow((u-.015)*26.,2.))*ss(.36,.6,fbm(vec2(z*.8,t*.9+u*30.)))*ss(9.,0.,vP.z);
  float brk=ss(-11.,-20.,vP.z+fbm(vec2(u*9.,z*.3-t))*7.)*step(-.2,u)*step(u,1.);
  float foam=clamp(lines+lip+foot+brk,0.,1.);
  if(u>1.)foam=max(foam,ss(.5,0.,u-1.)*.75*ss(8.,0.,vP.z));
  c=mix(c,mix(vec3(.98,.78,.66),vec3(1.,.97,.93),.5+.5*N.y),foam);
  float haze=ss(26.,64.,-vP.z);c=mix(c,vec3(.95,.42,.25),haze);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;
const big = (z, t) => mix(.42, 1, smooth(15, 1, z)) * (1 - .25 * smooth(-16, -46, z)) * (1 + .05 * Math.sin(z * .35 + t * 1.1));

export function mount(stage, opts = {}) {
  const small = innerWidth < 768, canvas = stage.querySelector('canvas'), host = stage.closest('section') || stage;
  const scene = new Scene(), cam = new PerspectiveCamera(38, 1, .1, 220);
  scene.add(new HemisphereLight('#ffd9b8', '#23407c', 2)); const key = new DirectionalLight('#ffe0bd', 3); key.position.set(9, 9, 12); scene.add(key);
  const rim = new DirectionalLight('#ff8a55', 2.4); rim.position.set(4, 5, -14); scene.add(rim);

  // sun
  const sunAt = new Vector3(-74, 17, -62), U = { t: { value: 0 }, run: { value: 0 }, sun: { value: sunAt.clone().normalize() } };
  const glow = new Mesh(new PlaneGeometry(108, 108), new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: SS + 'uniform float t;varying vec2 v;void main(){float r=length(v),a=atan(v.y,v.x);float d=ss(.235,.228,r);float ray=.5+.5*sin(a*14.+t*.25);float g=exp(-r*3.6)*(.75+.25*ray)*ss(1.,.5,r);gl_FragColor=vec4(mix(vec3(1.,.78,.42),vec3(1.,.95,.78),d),max(d,g));}' }));
  glow.position.copy(sunAt); scene.add(glow);

  // water
  const nu = small ? 150 : 230, nz = small ? 110 : 170, pos = [], idx = [];
  const us = []; for (let i = 0; i <= nu; i++) { const k = i / nu; us.push(k < .3 ? -Math.pow(1 - k / .3, 1.7) : k < .78 ? (k - .3) / .48 : 1 + Math.pow((k - .78) / .22, 1.25)); }
  for (let j = 0; j <= nz; j++) { const z = 19 - Math.pow(j / nz, 1.5) * 92; for (const u of us) pos.push(u, z, 0); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const wg = new BufferGeometry(); wg.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); wg.setIndex(idx);
  const water = new Mesh(wg, new ShaderMaterial({ uniforms: U, vertexShader: V, fragmentShader: F, side: DoubleSide })); water.frustumCulled = false; scene.add(water);

  // rider: a laptop with arms and legs on a yellow board
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: .42 }), rider = new Group(), body = new Group(), INK = '#0b1226';
  const board = new Mesh(new SphereGeometry(1, 32, 16), new MeshStandardMaterial({ color: '#ffc94d', roughness: .3 })); board.scale.set(.42, .07, 1.75); board.position.y = .06; rider.add(board);
  const stripe = new Mesh(new SphereGeometry(1, 24, 12), new MeshStandardMaterial({ color: '#ef5330', roughness: .3 })); stripe.scale.set(.09, .075, 1.6); stripe.position.y = .066; rider.add(stripe);
  const k = new Kit(); k.box(1.5, 1.06, .13, '#1b2750', 0, .62, 0, .12); k.box(1.56, .16, .5, '#ffffff', 0, .5, .1, .06);
  body.add(k.mesh(mat));
  const face = new Mesh(new Kit().box(1.3, .82, .04, '#ffffff', 0, .74, .06, .08).parts[0], new MeshStandardMaterial({ vertexColors: true, roughness: .4, emissive: '#bfe0ff', emissiveIntensity: .45 })); body.add(face);
  const inkM = new MeshBasicMaterial({ color: INK }), eye = new CircleGeometry(.085, 24), eyes = [-.24, .24].map(x => { const e = new Mesh(eye, inkM); e.position.set(x, 1.28, .11); body.add(e); return e; });
  const mouth = new Mesh(new CircleGeometry(.17, 24, Math.PI, Math.PI), new MeshBasicMaterial({ color: '#e84425' })); mouth.position.set(0, 1.1, .11); body.add(mouth);
  const limb = (len, r, color) => { const g = new CapsuleGeometry(r, len, 6, 12); g.translate(0, -len / 2, 0); return new Mesh(g, new MeshStandardMaterial({ color, roughness: .5 })); };
  const arms = [-1, 1].map(s => { const a = limb(.52, .075, '#ffffff'); a.position.set(s * .76, 1.02, 0); body.add(a); return a; });
  const legs = [-1, 1].map(s => { const a = limb(.36, .085, INK); a.position.set(s * .3, .52, .05 + s * .28); body.add(a); return a; });
  rider.add(body); rider.scale.setScalar(1.28); scene.add(rider);

  // spray
  const N = small ? 260 : 620, sp = new Float32Array(N * 3), sl = new Float32Array(N), ss = new Float32Array(N), vel = Array.from({ length: N }, () => new Vector3());
  const sg = new BufferGeometry(); sg.setAttribute('position', new BufferAttribute(sp, 3)); sg.setAttribute('life', new BufferAttribute(sl, 1)); sg.setAttribute('size', new BufferAttribute(ss, 1));
  const spray = new Points(sg, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { px: { value: 1 } }, vertexShader: 'attribute float life,size;uniform float px;varying float l;void main(){l=life;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*size*(.5+life*.5)/-m.z;}', fragmentShader: SS + 'varying float l;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.97,.93,ss(.5,.32,d)*min(l*1.8,1.));}' }));
  spray.frustumCulled = false; scene.add(spray);
  // gulls
  const gulls = [0, 1, 2, 3].map(i => { const g = new Group(), m = new MeshBasicMaterial({ color: '#5a1a16', side: DoubleSide }), w = [-1, 1].map(s => { const p = new Mesh(new PlaneGeometry(1.1, .22), m); p.geometry.translate(s * .55, 0, 0); g.add(p); return p; }); scene.add(g); return { g, w, i }; });

  let a = .95, z = 0, ta = .95, tz = 0, steer = 0, trick = 0, tricks = 0, next = 5, pa = a, ptr = null, head = 0;
  const X = new Vector3(), Y = new Vector3(), Z = new Vector3(), M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), D = new Vector3();
  const at = (a, z, t, out) => { const R = 4.6 * big(z, t); return out.set(-R * Math.sin(a) * 1.08, R * (1 - Math.cos(a)), z); };
  host.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); ptr = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; steer = 2.6; }, { passive: true });
  host.addEventListener('pointerdown', e => { if (!e.target.closest('a,button') && !trick) next = 0; }, { passive: true });
  let sc = 0;
  function step(dt, t) {
    U.t.value = t; U.run.value -= dt * 13; steer = Math.max(0, steer - dt);
    if (steer && ptr) { ta = clamp(1.75 - ptr[1] * 1.45, .3, 1.5); tz = clamp((ptr[0] - .5) * 9, -4, 4); } else { ta = .92 + Math.sin(t * .85) * .44; tz = Math.sin(t * .47) * 2.3; }
    const q = 1 - Math.exp(-dt * 2.6); a += (ta - a) * q; z += (tz - z) * q;
    const da = dt ? (a - pa) / dt : 0; pa = a; head += (clamp(da * 1.1, -.9, .9) - head) * (1 - Math.exp(-dt * 6));
    next -= dt; if (next <= 0 && !trick) { trick = .001; tricks++; next = 6.5; } let air = 0, spin = 0; if (trick) { trick += dt / 1.35; if (trick >= 1) trick = 0; else { air = Math.sin(trick * Math.PI); spin = smooth(.08, .92, trick) * Math.PI * 2; } }
    at(a, z, t, P); Y.set(Math.sin(a), Math.cos(a), 0).lerp(D.set(.25, 1, 0), .42 + air * .5).normalize();
    P.addScaledVector(Y, .1 + Math.sin(t * 7) * .03); P.x += air * 1.6; P.y += air * 2.5;
    Z.set(-Math.cos(a) * head, Math.sin(a) * head, 1).normalize(); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); M.makeBasis(X, Y, Z); Q.setFromRotationMatrix(M);
    rider.position.copy(P); rider.quaternion.copy(Q); rider.rotateY(spin * (tricks % 2 ? 1 : -1)); rider.rotateX(-air * .35);
    body.rotation.z = -head * .5 + Math.sin(t * 2.3) * .06; body.position.y = Math.sin(t * 5) * .03 - Math.abs(head) * .06;
    arms.forEach((m, i) => { const s = i ? 1 : -1; m.rotation.z = s * (1.25 + Math.sin(t * 3 + i * 2) * .3 + air * .9); m.rotation.x = Math.sin(t * 2.1 + i) * .3; });
    legs.forEach((m, i) => { m.rotation.x = (i ? -.5 : .5) * (1 + air * .6); });
    const bl = (t % 3.4) < .12 ? .12 : 1; eyes.forEach(e => e.scale.y = bl); mouth.scale.setScalar(1 + air * .5);
    // spray: tail of the board, then the falling lip
    let make = dt * (small ? 150 : 330) * (1 - air * .85), lip = dt * (small ? 90 : 230);
    for (let n = 0; n < (make + lip) + Math.random() - .5; n++) {
      const i = sc = (sc + 1) % N, tail = n < make;
      if (tail) { D.copy(rider.position).addScaledVector(Z, -1.5).addScaledVector(Y, -.05); vel[i].set((.8 + Math.random() * 3) * Math.sin(a) + 1, 1.5 + Math.random() * 3.6, -5 - Math.random() * 6); ss[i] = 90 + Math.random() * 260; }
      else { const zz = 5 - Math.random() * 24, m = mix(1.05, 3.75, smooth(12, -9, zz)); at(m, zz, t, D); vel[i].set((Math.random() - .1) * 2.4, Math.random() * 2.6 - .4, -6); ss[i] = 80 + Math.random() * 300; }
      sp[i * 3] = D.x + (Math.random() - .5) * .3; sp[i * 3 + 1] = D.y; sp[i * 3 + 2] = D.z; sl[i] = .7 + Math.random() * .5;
    }
    for (let i = 0; i < N; i++) { if (sl[i] <= 0) { ss[i] = 0; continue; } sl[i] -= dt * .95; vel[i].y -= dt * 8; sp[i * 3] += vel[i].x * dt; sp[i * 3 + 1] += vel[i].y * dt; sp[i * 3 + 2] += vel[i].z * dt; }
    for (const n of ['position', 'life', 'size']) sg.attributes[n].needsUpdate = true;
    gulls.forEach(({ g, w, i }) => { const s = t * .16 + i * 1.7; g.position.set(16 + Math.sin(s) * 13 + i * 2, 10 + i * 1.3 + Math.sin(s * 2.3), -30 + Math.cos(s) * 10); g.rotation.y = s; g.scale.setScalar(.9 + i * .12); w.forEach((m, n) => m.rotation.z = (n ? 1 : -1) * Math.sin(t * 7 + i * 2) * .5); });
  }
  const look = new Vector3(-1, 2.4, -1); let shake = 0;
  function view(dt, t, W, H) {
    const tall = clamp((W / H - .55) / 1.1), d = mix(23, 19.5, tall); spray.material.uniforms.px.value = H / 900 * (devicePixelRatio > 1 ? 1.5 : 1) * 1.15;
    look.lerp(D.set(mix(rider.position.x * .75, rider.position.x * .4 + .6, tall), 2.2 + rider.position.y * .22, z * .5 - 1), dt ? 1 - Math.exp(-dt * 2.4) : 1);
    const s = Math.sin(t * .3) * .13 + .54; cam.position.set(look.x + Math.sin(s) * d, 2.5 + Math.sin(t * .42) * .5, look.z + Math.cos(s) * d); cam.lookAt(look); cam.rotateZ(Math.sin(t * .5) * .018 - head * .02);
    // the words sit on the sky, so slide the whole picture down
    cam.setViewOffset(W, H, 0, -H * mix(.33, .3, tall), W, H);
  }
  const s = live(stage, canvas, cam, scene, { still: opts.still, small, step, view, settle: 3 });
  return { ...s, trick: () => { next = 0; } };
}
