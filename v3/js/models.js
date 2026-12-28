/* Every 3D object, built from plain shapes in code. Original artwork, no downloaded models.
   js/peak.js shows the goat and its peak live. The pictures in img/ are renders of these. */

const Models = (() => {
  const T = THREE, C = { coat: "#ffffff", shade: "#cdbfff", horn: "#7d5cff", hoof: "#2a1f7a", nose: "#d9b8ff", dark: "#17113f", blue: "#2f6bff", sky: "#9fc4ff", pink: "#ff8fd8", rock: "#6a78ff" };
  const mat = (color, more) => new T.MeshPhysicalMaterial({ color, roughness: .42, clearcoat: .7, clearcoatRoughness: .25, shadowSide: T.DoubleSide, ...more });
  const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = mesh(new T.SphereGeometry(r, 40, 28), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
  const vec = p => new T.Vector3(...p);
  const tube = (pts, r, m) => { const o = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(vec)), 60, r, 18), m); return o; };
  function rod(a, b, r, m) { const A = vec(a), d = vec(b).sub(A), o = mesh(new T.CylinderGeometry(r, r, d.length(), 24), m); o.position.copy(A).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return o; }
  const noise = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  function plate(w, h, r, depth, bevel = .08) { // a rounded slab
    const s = new T.Shape(); w /= 2; h /= 2;
    s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
    return new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 20 });
  }

  // The goat faces +z and its hooves stand on y = 0. Moods: idle, glad, wow, nap.
  function goat(mood = "idle") {
    const g = new T.Group(), body = new T.Group(), head = new T.Group(), nap = mood === "nap", glad = mood === "glad", wow = mood === "wow";
    const wool = mat(C.coat, { roughness: .85, clearcoat: 0 }), under = mat(C.shade, { roughness: .85, clearcoat: 0 }), skin = mat(C.coat, { roughness: .55 }), dark = mat(C.dark, { roughness: .12 });
    body.add(ball(.8, wool, 0, 0, -.1, 1, .92, 1.3)); // wool: puffs spread evenly over the body
    for (let i = 0; i < 74; i++) {
      const y = 1 - 2 * (i + .5) / 74, a = i * 2.39996, r = Math.sqrt(1 - y * y), low = y < -.3;
      body.add(ball(.21 + noise(i + 3) * .09, low ? under : wool, .8 * r * Math.cos(a), .74 * y, -.1 + 1.06 * r * Math.sin(a)));
    }
    body.add(ball(.22, wool, 0, .42, -1.22, .8, .8, 1.3)); // tail
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz]) => { // legs
      if (nap) { body.add(ball(.2, skin, sx * .42, -.68, sz > 0 ? 1.0 : .55, 1, .75, 1.6), ball(.17, mat(C.hoof), sx * .42, -.7, sz > 0 ? 1.32 : .85, 1, .75, 1)); return; }
      const leg = new T.Group(); leg.add(mesh(new T.CylinderGeometry(.19, .15, .75, 28), skin, 0, -.36, 0), mesh(new T.CylinderGeometry(.165, .21, .24, 28), mat(C.hoof), 0, -.8, 0));
      leg.position.set(sx * .43, -.5, sz * .58 - .08); if (glad) leg.rotation.set(-sz * .85, 0, sx * .3); body.add(leg);
    });
    body.position.y = nap ? .82 : 1.42; g.add(body);

    head.add(ball(.62, skin, 0, .1, 0, .98, 1.02, .9), ball(.42, mat(C.nose, { roughness: .55 }), 0, -.24, .38, 1.05, .78, .85));
    head.add(ball(.12, dark, 0, -.1, .72, 1.35, .8, .7));
    if (wow) head.add(ball(.12, dark, 0, -.36, .69, .9, 1.1, .5)); else [-1, 1].forEach(s => { const a = mesh(new T.TorusGeometry(.085, .02, 12, 24, Math.PI), dark, s * .085, -.315, .715); a.rotation.set(.1, s * .22, Math.PI); head.add(a); });
    [-1, 1].forEach(s => {
      if (nap || glad) { const k = glad ? .1 : -.08; const a = mesh(new T.TorusGeometry(.12, .028, 12, 28, Math.PI), dark, s * .27, .17, .53); a.rotation.set(-.1, s * .4, glad ? 0 : Math.PI); a.scale.y = Math.abs(k) * 9; head.add(a); }
      else { const r = wow ? .155 : .125; head.add(ball(r, dark, s * .27, .18, .5, .95, 1.15, .6), ball(r * .32, new T.MeshBasicMaterial({ color: "#fff" }), s * .27 + .045, .25, .5 + r * .58)); }
      const ear = ball(.3, under, s * .8, .16, -.02, 1.15, .42, .55); ear.rotation.z = s * -.32; head.add(ear);
      const horn = new T.Group(), hm = mat(C.horn), N = 30; // ringed horns, thinner toward the tip
      const path = new T.CatmullRomCurve3([[s * .24, .55, .02], [s * .36, .98, -.05], [s * .62, 1.3, -.32], [s * .92, 1.3, -.68]].map(vec));
      for (let i = 0; i < N; i++) { const t = i / (N - 1), p = path.getPoint(t); horn.add(ball((.19 - .135 * t) * (i % 3 ? 1 : 1.13), hm, p.x, p.y, p.z)); } head.add(horn);
    });
    [[0, .64, .22, .24], [-.2, .62, .16, .19], [.2, .62, .16, .19], [0, .72, 0, .22], [.1, .54, .36, .15], [-.1, .54, .36, .15]].forEach(([x, y, z, r]) => head.add(ball(r, wool, x, y, z)));
    const beard = mesh(new T.ConeGeometry(.15, .42, 24), wool, 0, -.72, .34); beard.rotation.x = Math.PI + .12; head.add(beard);
    head.position.set(0, nap ? 1.2 : 2.3, 1.05); if (nap) head.rotation.set(.18, 0, .16); head.scale.setScalar(1.12); g.add(head);
    g.userData = { head, body }; return g;
  }

  // A cut rock with a flat top at y = 0.
  function crag() {
    const g = new T.Group(), rock = mat(C.rock, { flatShading: true, roughness: .75, clearcoat: 0 });
    const shape = (top, low, tall, m, x, y, z, seed) => {
      const geo = new T.CylinderGeometry(top, low, tall, 9, 4).toNonIndexed(), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = Math.round(a * 50) * 3 + Math.round(b * 50) * 7 + Math.round(c * 50) * 13 + seed, flat = b > tall / 2 - .01 ? .25 : 1; p.setXYZ(i, a + (noise(k) - .5) * .55 * flat, b + (flat < 1 ? 0 : (noise(k + 1) - .5) * .4), c + (noise(k + 2) - .5) * .55 * flat); }
      geo.computeVertexNormals(); return mesh(geo, m, x, y, z);
    };
    g.add(shape(1.75, 2.5, 2.6, rock, 0, -1.32, 0, 1), shape(1.1, 2.1, 3, rock, 2.1, -2.9, .5, 9), shape(1.2, 2.2, 3, rock, -2.2, -2.6, .2, 14), shape(2.6, 5, 4, rock, 0, -4.8, .2, 40)); return g;
  }
  function boulder() { const geo = new T.IcosahedronGeometry(1, 1).toNonIndexed(), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = new T.Vector3().fromBufferAttribute(p, i), k = 1 + (noise(Math.round(v.x * 40) + Math.round(v.y * 40) * 5 + Math.round(v.z * 40) * 11) - .5) * .32; p.setXYZ(i, v.x * k, v.y * k, v.z * k); } geo.computeVertexNormals(); const g = new T.Group(); g.add(mesh(geo, mat(C.rock, { flatShading: true, roughness: .75, clearcoat: 0 }))); return g; }
  function cloud() { const g = new T.Group(), m = mat("#ffffff", { roughness: .9, clearcoat: 0 }); [[-1.5, -.2, 0, .55], [-.85, .1, .1, .8], [0, .4, 0, 1], [.9, .15, .1, .78], [1.6, -.18, 0, .52], [-.4, -.25, .4, .65], [.5, -.25, .4, .65]].forEach(([x, y, z, r]) => g.add(ball(r, m, x, y, z))); return g; }

  // One object for each unit
  function network() { const g = new T.Group(), A = [[-1.5, 1.1, .2], [-1.6, -.05, -.3], [-1.35, -1.2, .3]], B = [[.05, .62, -.2], [.15, -.68, .35]], O = [1.6, -.05, 0], w = mat("#e9e4ff"); A.forEach(a => B.forEach(b => g.add(rod(a, b, .065, w)))); B.forEach(b => g.add(rod(b, O, .09, w))); A.forEach((p, i) => g.add(ball(.42, mat([C.sky, C.coat, C.pink][i]), ...p))); B.forEach((p, i) => g.add(ball(.5, mat([C.horn, C.sky][i]), ...p))); g.add(ball(.72, mat(C.coat), ...O)); return g; }
  function feed() { // a phone with posts flying out of it
    const g = new T.Group(); g.add(mesh(plate(1.7, 3.1, .32, .16), mat(C.dark), 0, 0, -.2), mesh(plate(1.5, 2.86, .22, .02, .02), mat(C.sky), 0, 0, .06));
    [[-.25, .95, .55, C.coat, C.pink, .12], [.38, .02, 1.05, C.coat, C.horn, -.1], [-.18, -.95, 1.5, C.coat, C.blue, .14]].forEach(([x, y, z, c, k, r]) => { const p = new T.Group(); p.add(mesh(plate(1.75, .74, .16, .08, .05), mat(c)), ball(.2, mat(k), -.56, 0, .14, 1, 1, .5), mesh(plate(.85, .07, .03, .02, .03), mat(C.shade), .25, .14, .12), mesh(plate(.6, .07, .03, .02, .03), mat(C.shade), .13, -.12, .12)); p.position.set(x, y, z); p.rotation.z = r; g.add(p); }); return g;
  }
  function remix() { // a chat bubble and a paintbrush
    const g = new T.Group(); g.add(mesh(plate(3, 1.9, .5, .3, .12), mat(C.coat), 0, .3, -.4)); const tail = mesh(new T.ConeGeometry(.4, .9, 4), mat(C.coat), -.9, -.95, -.22); tail.rotation.z = Math.PI + .35; g.add(tail);
    [[-.85, C.blue], [0, C.horn], [.85, C.pink]].forEach(([x, c]) => g.add(ball(.25, mat(c), x, .3, .06))); const b = new T.Group(); b.add(mesh(new T.CylinderGeometry(.11, .17, 1.9, 32), mat(C.blue), 0, .95, 0), mesh(new T.CylinderGeometry(.19, .17, .4, 32), mat("#e6e0ff", { metalness: .7, roughness: .2 }), 0, -.18, 0), ball(.24, mat(C.pink), 0, -.62, 0, 1, 1.75, 1)); b.position.set(1.15, -.35, .95); b.rotation.z = -.62; g.add(b); return g;
  }
  function lock() { const g = new T.Group(); g.add(mesh(plate(2.3, 1.85, .4, .7, .14), mat(C.coat), 0, -.55, -.35)); const s = mesh(new T.TorusGeometry(.72, .19, 28, 60, Math.PI), mat("#e6e0ff", { metalness: .7, roughness: .2 }), 0, .72, 0); g.add(s, rod([-.72, .35, 0], [-.72, .73, 0], .19, s.material), rod([.72, .35, 0], [.72, .73, 0], .19, s.material)); g.add(ball(.27, mat(C.dark), 0, -.4, .47, 1, 1, .35), mesh(plate(.18, .55, .08, .06, .03), mat(C.dark), 0, -.8, .46)); [[-1.55, .7, .5, .22, C.pink], [1.6, -.2, .6, .28, C.sky], [1.35, 1.2, -.2, .16, C.pink]].forEach(([x, y, z, r, c]) => g.add(ball(r, mat(c), x, y, z))); return g; }
  function blocks() { const g = new T.Group(), cube = (c, x, y, z, r, s = 1.1) => { const m = mesh(plate(s, s, .14, s - .2, .1), mat(c)); const h = new T.Group(); m.position.z = -(s - .2) / 2; h.add(m); h.position.set(x, y, z); h.rotation.y = r; g.add(h); }; cube(C.blue, -.85, -.85, 0, .35); cube(C.coat, .68, -.85, .1, -.2); cube(C.horn, -.1, .47, 0, .12); const c = mesh(new T.ConeGeometry(.62, 1.15, 48), mat(C.pink), -.08, 1.78, 0); g.add(c, ball(.42, mat(C.sky), 1.75, -1.05, .75)); return g; }

  // Lights: a warm key from the upper left, a cool fill, and a pink rim from behind.
  function light(renderer, scene) {
    renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1.2; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const room = new T.Scene(); room.background = new T.Color("#3c3a86");
    [["#fff6e6", 6, -4, 6, 3, 5, 3], ["#ffffff", 4, 5, 2, 5, 1.4, 6], ["#7f9bff", 5, -7, -1, -2, 2, 6], ["#ff8fe0", 5, 6, -2, -4, 3, 4]].forEach(([c, k, x, y, z, a, b]) => { const m = new T.Mesh(new T.PlaneGeometry(a, b), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); });
    scene.environment = new T.PMREMGenerator(renderer).fromScene(room, .03).texture; scene.environmentIntensity = .6;
    const key = new T.DirectionalLight("#fff3e2", 3); key.position.set(-3.5, 6, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.normalBias = .03; Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
    const rim = new T.DirectionalLight("#ff7ad9", 2.6), cool = new T.DirectionalLight("#6f8dff", 2.2); rim.position.set(6, 2, -4); cool.position.set(-6, 1, -3); scene.add(key, rim, cool);
  }
  return { goat, crag, boulder, cloud, network, feed, remix, lock, blocks, light };
})();
