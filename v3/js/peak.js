/* The live 3D goat on its peak, at the top of the lesson plan. If 3D isn't available the
   picture in img/peak.webp stays, and everything else works the same. */

const Peak = (() => {
  let r, scene, cam, goat, rise, frame = 0, box = null, hop = 0, seen = true, mx = 0, my = 0, ty = -.4, tx = 0;
  function build() {
    const T = THREE; r = new T.WebGLRenderer({ alpha: true, antialias: true });
    scene = new T.Scene(); cam = new T.PerspectiveCamera(36, 1, .1, 60); cam.position.z = 12.6; Models.light(r, scene);
    rise = new T.Group(); goat = Models.goat(); goat.rotation.y = .62; rise.add(goat, Models.crag()); rise.position.y = -.35;
    const tilt = new T.Group(); tilt.rotation.x = .1; tilt.add(rise); scene.add(tilt);
  }
  function size() { const w = r.domElement.clientWidth; if (w) { r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(w, w, false); } }
  function draw(now) {
    if (!box) return; if (!seen) { frame = 0; return; }
    const { head, body } = goat.userData, t = now / 1000, k = hop ? Math.min(1, (now - hop) / 620) : 1; if (k === 1) hop = 0;
    if (!calm()) { // it breathes, looks at the pointer, and jumps when you click it
      ty += (-.5 + mx * .75 - ty) * .08; tx += (my * .3 - tx) * .08;
      head.rotation.set(tx + Math.sin(t * 1.1) * .02, ty, Math.sin(t * .7) * .03); body.scale.y = 1 + Math.sin(t * 1.8) * .012;
      goat.position.y = Math.sin(k * Math.PI) * .95; goat.rotation.x = Math.sin(k * Math.PI * 2) * -.12;
      rise.rotation.y = mx * .1 + scrollY * .0005;
    } else head.rotation.y = -.4;
    r.render(scene, cam); if (calm()) return; frame = requestAnimationFrame(draw);
  }
  const look = e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; };
  return {
    show(el) {
      if (!window.THREE || !window.WebGLRenderingContext) return;
      try { if (!r) build(); } catch (e) { r = null; return; }
      box = el; el.append(r.domElement); size(); el.classList.add("live");
      const jump = () => { if (!hop) hop = performance.now(); }, watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !frame && box) frame = requestAnimationFrame(draw); });
      watch.observe(el); el.addEventListener("click", jump);
      const off = [on(window, "pointermove", look), on(window, "resize", () => { size(); if (calm()) draw(0); })];
      cancelAnimationFrame(frame); frame = requestAnimationFrame(draw);
      onLeave(() => { cancelAnimationFrame(frame); frame = 0; watch.disconnect(); el.removeEventListener("click", jump); off.forEach(f => f()); box = null; });
    }
  };
})();
