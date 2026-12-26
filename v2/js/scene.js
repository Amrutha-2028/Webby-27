/* The Long Shot view: a ridge at dusk. Its slope is a probability curve, so the
   high ground on the left is what everyone says and the far right is the long tail.
   Each answer is a light thrown from the summit, and its trail stays in the sky. */

// Horizon colours for each unit, blue to purple: [high sky, low sky, horizon]
const DUSK = [
  ["#152a72", "#3a6cc9", "#a5d0ff"], ["#1d2674", "#4c5fd0", "#b3c0ff"], ["#281f74", "#6a55cf", "#ccb8ff"],
  ["#331c70", "#8050c8", "#dfb4fb"], ["#3f1a68", "#9a4dbd", "#f2b3ee"]
];
const GROUND = "#0e0b2b", LIGHT = "255, 222, 133";

function makeScene(canvas, unit) {
  const ctx = canvas.getContext("2d"), still = document.createElement("canvas");
  const trails = []; // { x: 0..1 across the view, glow: 0..1 }
  let w = 0, h = 0, frame = 0;

  // Same "random" sky every time.
  const noise = seed => { const v = Math.sin(seed * 127.1) * 43758.5453; return v - Math.floor(v); };
  const slope = x => {
    const bump = x < .1 ? Math.exp(-(((x - .1) / .13) ** 2)) : 1 / (1 + ((x - .1) / .17) ** 2);
    const rough = Math.sin(x * w / 29) * .003 + Math.sin(x * w / 12 + 2) * .0016;
    return h * (.91 - .34 * bump + rough);
  };
  const point = x => [x * w, slope(x)];

  function paintStill() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    for (const c of [canvas, still]) { c.width = w * dpr; c.height = h * dpr; }
    const c = still.getContext("2d");
    c.scale(dpr, dpr);
    const [high, low, horizon] = DUSK[unit];
    const sky = c.createLinearGradient(0, 0, 0, h * .88);
    [[0, "#0c0a2c"], [.36, high], [.7, low], [1, horizon]].forEach(s => sky.addColorStop(...s));
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    for (let i = 0; i < w / 9; i++) {
      const y = noise(i + 9) ** 1.6 * h * .5;
      c.fillStyle = `rgba(255,255,255,${(.12 + noise(i + 77) * .55) * (1 - y / (h * .55))})`;
      c.beginPath(); c.arc(noise(i + 1) * w, y, .5 + noise(i + 33) * .8, 0, 7); c.fill();
    }
    // Far ridges, hazier with distance.
    [[.7, .045, 2.1, .2], [.755, .04, 3.3, .38], [.81, .035, 4.7, .6]].forEach(([base, tall, freq, dark], n) => {
      c.beginPath(); c.moveTo(0, h);
      for (let x = 0; x <= w + 4; x += 4) {
        const t = x / w * freq + n * 5.3;
        c.lineTo(x, h * (base - tall * (Math.sin(t * 2.2) * .6 + Math.sin(t * 5.1) * .28 + Math.sin(t * 13) * .08)));
      }
      c.lineTo(w, h); c.closePath();
      c.globalAlpha = dark; c.fillStyle = high; c.fill(); c.globalAlpha = 1;
      const mist = c.createLinearGradient(0, h * base, 0, h * (base + .13));
      mist.addColorStop(0, "transparent"); mist.addColorStop(1, horizon + "3d");
      c.fillStyle = mist; c.fill();
    });
    // The curve itself.
    c.beginPath(); c.moveTo(0, slope(0));
    for (let x = 2; x <= w + 2; x += 2) c.lineTo(x, slope(x / w));
    c.strokeStyle = horizon + "99"; c.lineWidth = 1.5; c.stroke();
    c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fillStyle = GROUND; c.fill();
  }

  function trail(t, upTo = 1) {
    const [x0, y0] = point(.1), [x1, y1] = point(t.x), cx = x0 + (x1 - x0) * .45, cy = Math.min(y0, y1) - h * (.05 + .13 * t.x);
    const at = k => [(1 - k) ** 2 * x0 + 2 * k * (1 - k) * cx + k * k * x1, (1 - k) ** 2 * y0 + 2 * k * (1 - k) * cy + k * k * y1];
    ctx.lineCap = "butt";
    const steps = 70, last = Math.max(1, Math.round(steps * upTo));
    for (const [width, strength] of [[9, .07], [4, .16], [1.6, .95]]) {
      ctx.lineWidth = width;
      for (let i = 0; i < last; i++) {
        ctx.strokeStyle = `rgba(${LIGHT}, ${strength * t.glow * (.12 + .88 * (i / last) ** 1.5)})`;
        ctx.beginPath(); ctx.moveTo(...at(i / steps)); ctx.lineTo(...at((i + 1.04) / steps)); ctx.stroke();
      }
    }
    const [x, y] = at(last / steps), r = upTo < 1 ? 24 : 34;
    const halo = ctx.createRadialGradient(x, y, 0, x, y, r);
    [[0, 1, "255,250,232"], [.07, .9, LIGHT], [.16, .42, LIGHT], [.35, .16, LIGHT], [.65, .04, LIGHT], [1, 0, LIGHT]].forEach(([at, a, c]) => halo.addColorStop(at, `rgba(${c},${a * t.glow})`));
    ctx.fillStyle = halo; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function draw(flying, upTo) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(still, 0, 0);
    ctx.scale(canvas.width / w, canvas.height / h);
    trails.forEach(t => trail(t, t === flying ? upTo : 1));
  }

  function size() {
    if (!canvas.clientWidth) return;
    w = canvas.clientWidth; h = canvas.clientHeight; paintStill(); draw();
  }
  const watch = new ResizeObserver(size);
  watch.observe(canvas); size();

  return {
    point,
    // Throw a light to x (0..1). Calls back when it lands.
    launch(x, landed) {
      cancelAnimationFrame(frame);
      trails.forEach(t => (t.glow = .35));
      const t = { x, glow: 1 }; trails.push(t);
      if (calm()) { draw(); return landed(); }
      const begin = performance.now(), length = 700 + x * 900;
      const tick = now => {
        const k = Math.min(1, Math.max(0, (now - begin) / length));
        draw(t, 1 - (1 - k) ** 2.2);
        if (k < 1) frame = requestAnimationFrame(tick); else landed();
      };
      frame = requestAnimationFrame(tick);
    },
    dim() { trails.forEach(t => (t.glow = .3)); draw(); },
    showAll() { trails.forEach(t => (t.glow = .95)); draw(); },
    clear() { trails.length = 0; draw(); },
    stop() { cancelAnimationFrame(frame); watch.disconnect(); }
  };
}
