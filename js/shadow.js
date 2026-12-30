/* The goat in Long Shot: a tiny black shadow, seen from the side, drawn on the canvas. */

// Angles are in radians from straight down, positive toward the head. Each leg is [thigh, shin]: two back legs, then two front.
const POSES = {
  stand: { legs: [[-.07, .33], [-.3, .1], [.21, .11], [-.04, -.14]], neck: 0 },
  graze: { legs: [[-.07, .33], [-.3, .1], [.27, .17], [.02, -.08]], neck: -1.5 }
};
const mix = (a, b, k) => a + (b - a) * k;
const mixPose = (a, b, k) => ({ legs: a.legs.map((l, i) => l.map((v, j) => mix(v, b.legs[i][j], k))), neck: mix(a.neck, b.neck, k), lift: mix(a.lift || 0, b.lift || 0, k), rock: mix(a.rock || 0, b.rock || 0, k) });

// One moment of a gallop: gather, push off, hang in the air, reach, land. stride counts strides, so 2.5 is halfway through the third.
function gallop(stride) {
  const leg = (offset, fold) => {
    const p = (((stride + offset) % 1) + 1) % 1, thigh = .06 + 1.02 * Math.cos(p * 2 * Math.PI);
    return [thigh, thigh - (p > .5 ? Math.sin((p - .5) * 2 * Math.PI) * fold : 0)]; // the knee folds as the leg swings forward
  };
  const turn = stride * 2 * Math.PI;
  return { legs: [leg(0, 1.5), leg(.1, 1.5), leg(.46, 1.7), leg(.56, 1.7)], neck: .16 * Math.sin(turn), lift: .3 * (1 - Math.cos(turn)) / 2, rock: .15 * Math.sin(turn + .8) };
}

// One moment of a jump, from push-off (0) to landing (1).
const LEAP = [
  { legs: [[-.95, -1.1], [-.75, -.95], [1.15, -.7], [.95, -.9]], neck: .18, rock: -.42 },
  { legs: [[-1.05, -1.5], [-.85, -1.3], [1.2, .55], [1, .3]], neck: 0, rock: -.05 },
  { legs: [[.35, -.75], [.55, -.5], [.6, .45], [.35, .2]], neck: -.12, rock: .3 }
];
const leap = k => k < .5 ? mixPose(LEAP[0], LEAP[1], k * 2) : mixPose(LEAP[1], LEAP[2], k * 2 - 1);

// (x, y) is the ground under the goat and size is its height at the shoulder, both in pixels.
function drawShadowGoat(c, x, y, size, pose, tilt = 0) {
  const bone = .37, hip = [-.52, -.7], shoulder = [.4, -.7];
  const leg = (from, [thigh, shin]) => { const knee = [from[0] + Math.sin(thigh) * bone, from[1] + Math.cos(thigh) * bone]; return [from, knee, [knee[0] + Math.sin(shin) * bone, knee[1] + Math.cos(shin) * bone]]; };
  const legs = pose.legs.map((l, i) => leg(i < 2 ? hip : shoulder, l));
  const lowest = Math.max(...legs.map(l => l[2][1])); // the lowest hoof touches the ground
  c.save(); c.translate(x, y); c.rotate(tilt + (pose.rock || 0)); c.scale(size, size); c.translate(0, -lowest - (pose.lift || 0));
  c.fillStyle = c.strokeStyle = "#05030f"; c.lineCap = c.lineJoin = "round";
  // A limb that gets thinner: circles run along the line.
  const limb = (pts, r0, r1) => { const n = 26; for (let i = 0; i <= n; i++) { const t = i / n * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(t)), k = t - j; c.beginPath(); c.arc(mix(pts[j][0], pts[j + 1][0], k), mix(pts[j][1], pts[j + 1][1], k), mix(r0, r1, i / n), 0, 7); c.fill(); } };
  const curve = (a, b, d, r0, r1) => limb([...Array(9)].map((_, i) => { const t = i / 8; return [0, 1].map(q => (1 - t) ** 2 * a[q] + 2 * t * (1 - t) * b[q] + t * t * d[q]); }), r0, r1);
  legs.forEach(l => limb(l, .125, .05));
  c.beginPath(); c.moveTo(-.74, -.92); c.bezierCurveTo(-.5, -1.12, .2, -1.02, .52, -1.12); c.bezierCurveTo(.76, -.98, .68, -.62, .42, -.56); c.bezierCurveTo(.1, -.5, -.3, -.6, -.5, -.58); c.bezierCurveTo(-.78, -.58, -.84, -.78, -.74, -.92); c.fill();
  curve([-.7, -.93], [-.88, -.98], [-.92, -1.14], .07, .025); // tail
  c.translate(.5, -.92); c.rotate(-pose.neck); // neck and head turn together
  limb([[0, 0], [.27, -.42]], .22, .135);
  limb([[.27, -.47], [.6, -.31]], .135, .07); // head
  curve([.5, -.27], [.5, -.12], [.42, -.02], .055, .012); // beard
  curve([.2, -.52], [.04, -.56], [-.03, -.47], .05, .02); // ear
  curve([.27, -.56], [.2, -1.0], [-.2, -1.02], .065, .015); curve([.33, -.56], [.33, -1.06], [-.06, -1.14], .06, .014); // horns
  c.restore();
}
