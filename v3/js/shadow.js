/* The goat in Long Shot: a black shadow, seen from the side, drawn on the canvas.
   Each pose is a set of joint angles, so it can move smoothly from one to the next. */

// Angles are in radians from straight down, positive toward the head. [thigh, shin] for each pair of legs.
const POSES = {
  stand: { front: [.06, -.04], back: [-.2, .2], neck: 0 },
  crouch: { front: [.75, -.75], back: [.85, -1.05], neck: -.35 },
  push: { front: [1.05, .1], back: [-1.05, -.75], neck: .22 },
  tuck: { front: [1.25, -.55], back: [-.5, -1.45], neck: .1 },
  reach: { front: [.95, .75], back: [-1.1, -1.25], neck: -.15 },
  graze: { front: [.12, .02], back: [-.2, .2], neck: -1.5 }
};
const mix = (a, b, k) => a + (b - a) * k;
const mixPose = (a, b, k) => ({ front: a.front.map((v, i) => mix(v, b.front[i], k)), back: a.back.map((v, i) => mix(v, b.back[i], k)), neck: mix(a.neck, b.neck, k) });

// (x, y) is the ground under the goat and size is its height at the shoulder, both in pixels.
function drawShadowGoat(c, x, y, size, pose, tilt = 0) {
  const bone = .37, hip = [-.52, -.7], shoulder = [.4, -.7];
  const leg = (from, [thigh, shin], swing) => { const knee = [from[0] + Math.sin(thigh + swing) * bone, from[1] + Math.cos(thigh + swing) * bone]; return [from, knee, [knee[0] + Math.sin(shin + swing) * bone, knee[1] + Math.cos(shin + swing) * bone]]; };
  const legs = [leg(hip, pose.back, .13), leg(hip, pose.back, -.1), leg(shoulder, pose.front, .15), leg(shoulder, pose.front, -.1)];
  const lowest = Math.max(...legs.map(l => l[2][1])); // the lowest hoof touches the ground
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(size, size); c.translate(0, -lowest);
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
