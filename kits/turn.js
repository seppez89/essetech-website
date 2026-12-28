// The kit on a sales page: turns itself, and follows a drag. The still stays put if 3D can't start.
const el = document.querySelector('.turn'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (el) (async () => {
  try {
    await document.fonts.load('40px Anton');
    const { THREE, studio, kit } = await import('/kits/vendor/kits3d.js');
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); r.setClearColor(0, 0); r.setPixelRatio(Math.min(devicePixelRatio, 2));
    const { scene, cam } = studio(r), k = kit(el.dataset.kit); scene.add(k); el.append(r.domElement);
    const size = () => { const w = el.clientWidth * 1.6, h = el.clientHeight;  // wider than the still, so a turning kit is never cut off
      r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); draw(); };
    const draw = () => r.render(scene, cam); const rest = -.3; let drag = 0, vel = 0, down = null, seen = true, raf = 0, t0 = performance.now();
    const spin = calm ? 0 : -Math.PI * 1.5;                       // arrives with a turn, then settles
    const frame = now => { raf = 0; const t = (now - t0) / 1000, e = 1 - Math.pow(1 - Math.min(t / 1.7, 1), 4);
      if (down === null) { drag += vel; vel *= .94; if (Math.abs(vel) < .002) drag += (Math.round(drag / (Math.PI * 2)) * Math.PI * 2 - drag) * .03; }
      k.rotation.y = rest + drag + (calm ? 0 : spin * (1 - e) + Math.sin(Math.max(0, t - 1.2) * .7) * .3); k.position.y = calm ? 0 : Math.sin(t * 1.1) * .045; draw(); run(); };
    const run = () => { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(frame); };
    el.addEventListener('pointerdown', e => { down = e.clientX; vel = 0; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (down === null) return; vel = (e.clientX - down) * .009; drag += vel; down = e.clientX; });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => down = null);
    new IntersectionObserver(([x]) => { seen = x.isIntersecting; run(); }).observe(el); document.addEventListener('visibilitychange', run);
    new ResizeObserver(size).observe(el); size(); el.classList.add('live'); t0 = performance.now(); run();
  } catch (e) { console.warn('3D view off, showing the still picture', e); }
})();
