/* The Long Shot view: one long valley at dusk, seen from the side, with a summit at the far end.
   Points are distance. The goat (js/shadow.js) starts at 0, moves on by whatever each answer scores,
   stays there for the next prompt, and stands on the summit if the round is perfect. */

// Colours for each unit, blue to purple: [sky, far mountains, nearer mountains, nearest hills]
const DUSK = [
  ["#14286b", "#1d3a8c", "#2a52ab", "#3b6dcb"], ["#1b226e", "#2a3390", "#3c49b0", "#5464d0"], ["#261c6e", "#372a8e", "#4d3dae", "#6955cc"],
  ["#30196a", "#452688", "#5e38a6", "#7d50c4"], ["#3b1762", "#54237e", "#70349a", "#924bb8"]
];
const GROUND = "#0e0b2b", YELLOW = "#ffd15c", STEP = 20; // STEP: points between two landing spots

function makeScene(canvas, unit, top, best) { // top: the most points a round can give. best: the student's best round so far, if any
  const c = canvas.getContext("2d"), flags = []; // flags: { at: points, name }
  let w = 0, h = 0, unitWide = 0, size = 0, frame = 0;
  let goat = { at: 0, up: 0, tilt: 0, pose: POSES.stand }, far = 0; // far: 0 close up, 1 the whole trail in view

  // The same "random" valley every time.
  const noise = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  const last = top / STEP;
  // Height of each landing spot, as a share of the view: a valley floor that climbs to the summit.
  const spot = i => i < 0 ? .04 - i * .07 : i > last ? .27 - (i - last) * .08 : .035 + .03 * noise(i + 3) + .2 * (i / last) ** 2.3;
  const hurdle = i => i >= 0 && i < last ? (i % 4 === 3 ? "rock" : i % 2 ? "gap" : "") : ""; // what lies between spot i and the next
  const px = at => at * unitWide;

  // The trail as straight cuts: [x in pixels, height in pixels]
  let line = [];
  function build() {
    line = [];
    for (let i = -5; i <= last + 5; i++) {
      const x = px(i * STEP), y = spot(i) * h, next = spot(i + 1) * h, mid = px((i + .5) * STEP), flat = unitWide * 3;
      line.push([x - flat, y], [x + flat, y]);
      if (hurdle(i) === "gap") line.push([mid - size * 1.25, y + (next - y) * .2], [mid - size * .35, y - size * 3.4], [mid + size * .4, y - size * 3], [mid + size * 1.25, next - (next - y) * .2]);
      else line.push([mid, (y + next) / 2 + (noise(i + 40) - .5) * h * .012]);
    }
  }
  const ground = x => {
    let i = 1; while (i < line.length - 1 && line[i][0] < x) i++;
    const [a, b] = [line[i - 1], line[i]];
    return mix(a[1], b[1], Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))));
  };

  // Where things land on screen. Pulled back, the whole trail fits between the margins.
  const small = () => (w - 90) / px(top);
  const zoom = () => mix(1, small(), far);
  const camera = () => mix(px(goat.at) - w * (w < 700 ? .3 : .34), -45 / small(), far);
  const toX = x => (x - camera()) * zoom();
  const toY = up => h * .8 - up * mix(1, Math.max(small(), .62), far);

  function shape(points, colour) {
    c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = colour; c.fill();
  }

  // A row of mountains that slides by more slowly the farther away it is.
  function mountains(row, foot, tall, wide, slide, colour) {
    const shift = camera() * slide * (1 - far * .5) + 4000, first = Math.floor(shift / wide) - 1;
    for (let n = first; n * wide < shift + w + wide; n++) {
      const r = k => noise(n * 7 + row * 91 + k), x = n * wide - shift + r(1) * wide * .3, y = h * foot, high = h * tall * (.55 + r(2) * .45), side = wide * (.75 + r(3) * .35);
      shape([[x - side, y + 2], [x, y - high], [x + side, y + 2]], colour);
      shape([[x, y - high], [x + side, y + 2], [x - side * .16, y + 2], [x + side * .1, y - high * .45]], "#0e0b2b2b");
    }
    c.fillStyle = colour; c.fillRect(0, h * foot, w, h);
  }

  function text(words, x, y, colour, font = "600 16px Barlow", align = "center") { c.font = font; c.textAlign = align; c.fillStyle = colour; c.fillText(words, x, y); }

  function sign(at, words, colour) { // a wooden post beside the trail
    const x = toX(px(at)), y = toY(ground(px(at))), tall = size * 1.5;
    if (x < -80 || x > w + 80) return;
    c.fillStyle = colour; c.fillRect(x - 1.5, y - tall, 3, tall + 3);
    c.font = "600 19px 'Barlow Condensed'"; const wide = c.measureText(words).width + 14;
    c.fillRect(x - wide / 2, y - tall - 12, wide, 25); text(words, x, y - tall + 7, GROUND, c.font);
  }

  function flag(f, i) {
    const x = toX(px(f.at)) + (far < .5 ? size * 1.35 : 0), y = toY(ground(px(f.at))), tall = size * mix(1.9, 1.5 + (i % 2) * 1.2, far);
    if (x < -200 || x > w + 200) return;
    c.fillStyle = YELLOW; c.fillRect(x - 1.5, y - tall, 3, tall + 2);
    shape([[x, y - tall], [x + size * .8, y - tall + size * .3], [x, y - tall + size * .6]], YELLOW);
    if (far < .5 || w >= 700) text(f.name, Math.min(x, w - 14 - c.measureText(f.name).width / 2), y - tall - 9, "#fff");
  }

  // The whole trail in small along the bottom, lit as far as the goat has got.
  function map() {
    const left = Math.max(20, (w - 1080) / 2), wide = w - left * 2, base = h - 34, x = at => left + at / top * wide, y = at => base - spot(at / STEP) * 110;
    const run = (from, to) => { c.beginPath(); c.moveTo(x(from), y(from)); for (let a = Math.ceil((from + 1) / STEP) * STEP; a < to; a += STEP) c.lineTo(x(a), y(a)); c.lineTo(x(to), y(to)); c.stroke(); };
    c.globalAlpha = 1 - far; c.lineJoin = "miter"; c.lineCap = "butt";
    c.strokeStyle = "#ffffff66"; c.lineWidth = 2; run(0, top);
    if (goat.at > 0) { c.strokeStyle = YELLOW; c.lineWidth = 4; run(0, goat.at); }
    flags.forEach(f => { c.fillStyle = YELLOW; c.fillRect(x(f.at) - 1, y(f.at) - 11, 2, 11); shape([[x(f.at), y(f.at) - 12], [x(f.at) + 8, y(f.at) - 8.500], [x(f.at), y(f.at) - 5]], YELLOW); });
    shape([[x(goat.at) - 6, y(goat.at)], [x(goat.at), y(goat.at) - 6], [x(goat.at) + 6, y(goat.at)], [x(goat.at), y(goat.at) + 6]], "#fff");
    const plain = "15px Barlow";
    text("Start", left, h - 12, "#d5cff3", plain, "left"); text(`Summit, ${top}`, w - left, h - 12, "#d5cff3", plain, "right");
    if (best && best < top * .82 && best > top * .12) { c.fillStyle = "#d5cff3"; c.fillRect(x(best) - 1, y(best), 2, h - 26 - y(best)); text(`Your best, ${best}`, x(best), h - 12, "#d5cff3", plain); }
    c.globalAlpha = 1;
  }

  function draw() {
    const dpr = Math.min(devicePixelRatio || 1, 2), [sky, a, b, d] = DUSK[unit];
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    c.fillStyle = "#ffffff70";
    for (let i = 0; i < 26; i++) c.fillRect(Math.round(noise(i + 1) * w), Math.round(noise(i + 50) * h * .42), 2, 2);
    mountains(1, .66, .27, 330, .08, a); mountains(2, .74, .19, 250, .2, b); mountains(3, .8, .1, 190, .42, d);
    if (far < .5) for (let s = 100; s < top; s += 100) sign(s - 5, s, "#d5cff3");
    const peak = toX(px(top)) + size * 2.1 * zoom(), y = toY(ground(px(top) + (far < .5 ? size : 0))); // the summit flag
    if (peak < w + 60) { c.fillStyle = "#fff"; c.fillRect(peak - 2, y - size * 3, 4, size * 3 + 30); shape([[peak, y - size * 3], [peak + size * 1.3, y - size * 2.6], [peak, y - size * 2.2]], "#fff"); }
    flags.forEach(flag);
    shape([[-5, h], ...line.map(([x, up]) => [toX(x), toY(up)]).filter(([x]) => x > -500 && x < w + 500), [w + 500, h]], GROUND);
    for (let i = 0; i < last; i++) if (hurdle(i) === "rock") { // boulders
      const x = toX(px((i + .5) * STEP)), g = toY(ground(px((i + .5) * STEP))) + 3, r = size * zoom();
      if (x > -99 && x < w + 99) shape([[x - r * .95, g], [x - r * .7, g - r * .6], [x - r * .1, g - r * .95], [x + r * .5, g - r * .7], [x + r * .9, g]], GROUND);
    }
    const s = mix(size, Math.max(size * .6, 15), far), x = px(goat.at);
    drawShadowGoat(c, toX(x), toY(ground(x) * (goat.up ? 0 : 1) + goat.up) + 1, s, goat.pose, goat.tilt);
    map();
  }

  function fit() {
    if (!canvas.clientWidth) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * dpr; canvas.height = h * dpr;
    size = Math.max(23, Math.min(33, w * .026)); unitWide = size * .34; build(); draw();
  }
  const watch = new ResizeObserver(fit);
  watch.observe(canvas); fit();
  document.fonts.ready.then(draw);

  // Every hurdle between two spots is a jump. With none on the way, there is one jump in the middle.
  function jumps(from, to) {
    const list = [];
    for (let i = from / STEP; i < to / STEP; i++) if (hurdle(i)) list.push(px((i + .5) * STEP));
    if (!list.length) list.push(px((from + to) / 2));
    return list.map(mid => ({ a: mid - size * 2.3, b: mid + size * 2.3 }));
  }

  return {
    // Go on from where the goat stands to `to` points. moving is called along the way with the points so far.
    launch(to, name, moving) {
      cancelAnimationFrame(frame);
      const from = goat.at, end = () => { goat = { at: to, up: 0, tilt: 0, pose: POSES.stand }; flags.push({ at: to, name }); draw(); moving(to); };
      if (calm()) return end();
      const a = px(from), b = px(to), leaps = jumps(from, to), begin = performance.now(), length = 420 + (b - a) / size * 62, ramp = Math.min(.3, 260 / length);
      const tick = now => {
        const t = Math.max(0, (now - begin) / length);
        if (t >= 1) return end();
        const k = (t < ramp ? t * t / (2 * ramp) : t > 1 - ramp ? 1 - ramp - (1 - t) ** 2 / (2 * ramp) : t - ramp / 2) / (1 - ramp); // speed up, run, slow down
        const x = mix(a, b, k), over = leaps.find(j => x > j.a && x < j.b), effort = Math.min(1, t * 9, (1 - t) * 9);
        if (over) {
          const p = (x - over.a) / (over.b - over.a), low = ground(over.a), high = ground(over.b);
          goat = { at: x / unitWide, up: mix(low, high, p) + 4 * p * (1 - p) * (size * 1.25 + Math.abs(high - low) * .25), tilt: 0, pose: leap(p) };
        } else {
          const g = size * .6, near = Math.min(...leaps.map(j => Math.min(Math.abs(x - j.a), Math.abs(x - j.b)))) / (size * .7);
          const run = mixPose(POSES.stand, gallop((x - a) / (size * 4.2)), effort), after = leaps.some(j => x >= j.b && x < j.b + size * .7);
          goat = { at: x / unitWide, up: 0, tilt: -Math.atan2(ground(x + g) - ground(x - g), g * 2) * .7, pose: near < 1 ? mixPose(leap(after ? 1 : 0), run, near) : run };
        }
        draw(); moving(Math.round(goat.at)); frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    },
    rest(pose = "stand") { cancelAnimationFrame(frame); goat = { ...goat, up: 0, tilt: 0, pose: POSES[pose] }; draw(); },
    // Pull back until the whole trail is in view.
    overview() {
      cancelAnimationFrame(frame);
      if (calm()) { far = 1; return draw(); }
      const begin = performance.now(), tick = now => { const t = Math.min(1, Math.max(0, (now - begin) / 1100)); far = t * t * (3 - 2 * t); draw(); if (t < 1) frame = requestAnimationFrame(tick); };
      frame = requestAnimationFrame(tick);
    },
    restart(score) { cancelAnimationFrame(frame); best = score; flags.length = far = 0; goat = { at: 0, up: 0, tilt: 0, pose: POSES.stand }; draw(); },
    stop() { cancelAnimationFrame(frame); watch.disconnect(); }
  };
}
