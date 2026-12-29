/* The goat. Drawn by hand from a few plain shapes so it reads at any size.
   Moods: idle, glad, wow, nap. Its colours are the --coat, --horn, --hoof and --nose
   variables in css/style.css. Original artwork. */

function goatArt(mood = "idle") {
  const nap = mood === "nap", glad = mood === "glad", wow = mood === "wow";
  // One leg: a tapered post with a hoof. The far pair is drawn darker, behind the coat.
  const leg = (x, y, turn, far) => `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="M-9-14H9L7 25H-7Z" fill="var(--${far ? "coat-2" : "coat"})"/><path d="M-7 23H7L8.500 33.500a2 2 0 0 1-2 2.500H-6.500a2 2 0 0 1-2-2.500Z" fill="var(--hoof)"/></g>`;
  const legs = nap ? ["", ""] : glad
    ? [leg(66, 141, 38, 1) + leg(134, 139, -42, 1), leg(54, 143, 52) + leg(146, 136, -58)]
    : [leg(75, 150, 0, 1) + leg(131, 150, 0, 1), leg(59, 152, 0) + leg(116, 152, 0)];
  const eye = x => nap ? `<path d="M${x - 9} 80q9 7 18 0" class="g-line"/>`
    : glad ? `<path d="M${x - 9} 82q9-11 18 0" class="g-line"/>`
    : `<g class="g-eye"><ellipse cx="${x}" cy="78" rx="${wow ? 10.5 : 8.5}" ry="${wow ? 12.5 : 10}" fill="#17113f"/><circle cx="${x + 3}" cy="${wow ? 73 : 74}" r="${wow ? 3.6 : 3}" fill="#fff"/></g>`;
  const horn = (d, ring) => `<path d="${d}" fill="var(--horn)"/><path d="${ring}" stroke="var(--horn-2)" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return `<svg class="goat ${mood}" viewBox="14 -10 198 198" aria-hidden="true">
    <g class="g-all"${nap ? ' transform="translate(0 22)"' : ""}>
    ${legs[0]}
    <path class="g-tail" d="M42 96C30 94 24 84 27 74c9 0 20 7 24 17Z" fill="var(--coat)"/>
    ${legs[1]}
    <path d="M38 112C36 90 54 80 78 80h52c22 0 34 14 34 34v26c0 9-11 11-15 3-3 12-17 13-21 2-4 12-20 12-24 0-4 12-20 12-24 0-4 11-19 10-22-2-5 7-19 5-19-6Z" fill="var(--coat)"/>
    <path d="M39 124c4 9 16 9 20 1 4 11 18 11 22 0 4 11 20 11 24 0 4 11 19 11 23 0 4 9 17 9 21 0 4 6 11 6 15 0v15c0 9-11 11-15 3-3 12-17 13-21 2-4 12-20 12-24 0-4 12-20 12-24 0-4 11-19 10-22-2-5 7-19 5-19-6Z" fill="var(--coat-2)"/>
    <clipPath id="goat-coat"><path d="M38 112C36 90 54 80 78 80h52c22 0 34 14 34 34v32H38Z"/></clipPath><ellipse cx="128" cy="98" rx="46" ry="44" fill="var(--coat-2)" clip-path="url(#goat-coat)"/>
    <g class="g-head" transform="translate(138 104) scale(1.14) translate(-138 -104)">
      ${horn("M118 52C112 30 92 18 70 24c-4 1-4 5 0 6 16 3 27 14 29 30Z", "M101 45l10-7M92 35l7-9")}
      ${horn("M151 48C149 25 132 9 108 10c-4 0-5 4-1 6 15 6 23 18 23 34Z", "M132 38l12-7M124 25l9-9")}
      <path class="g-ear" d="M107 68C94 60 80 62 72 72c7 11 22 14 35 9Z" fill="var(--coat-2)"/>
      <path class="g-ear r" d="M168 64c11-9 22-9 29-2-4 11-16 17-29 15Z" fill="var(--coat-2)"/>
      <path d="M130 118c0 14 4 22 12 27 7-6 11-14 11-27Z" fill="var(--coat)"/>
      <path d="M102 74c0-20 14-32 35-32s35 11 35 31c0 12-3 20-6 30-3 14-12 22-27 22s-25-8-29-21c-4-11-8-18-8-30Z" fill="var(--coat)"/>
      <path d="M124 44c3-9 11-13 18-9 6-4 13 0 13 7 0 9-8 16-16 15-9 0-16-5-15-13Z" fill="var(--coat)"/>
      <path d="M116 106c0-10 10-15 24-15s23 5 23 14c0 12-9 20-23 20s-24-8-24-19Z" fill="var(--nose)"/>
      <path d="M133 100h15c2 0 3 2 2 4l-6 6a5 5 0 0 1-7 0l-6-6c-1-2 0-4 2-4Z" fill="#2a2068"/>
      ${wow ? '<ellipse cx="140.500" cy="118" rx="5.500" ry="5" fill="#2a2068"/>' : '<path d="M140.500 110v4M130 113q5 6 10.500 1 5.500 5 10.500-1" class="g-line thin"/>'}
      ${eye(121)}${eye(154)}
    </g></g></svg>`;
}

// Its eyes follow the pointer a little.
addEventListener("pointermove", e => {
  if (e.pointerType === "touch" || calm()) return;
  document.querySelectorAll(".goat").forEach(g => {
    const box = g.getBoundingClientRect(), dx = e.clientX - box.x - box.width * .65, dy = e.clientY - box.y - box.height * .45, far = Math.hypot(dx, dy) || 1;
    const pull = Math.min(1, far / 160);
    g.querySelectorAll(".g-eye").forEach(eye => (eye.style.translate = `${dx / far * 3.500 * pull}px ${dy / far * 3 * pull}px`));
  });
}, { passive: true });

// The ledge the goat stands on at the top of the lesson plan.
const cragArt = `<svg class="crag" viewBox="0 0 640 420" aria-hidden="true"><defs><linearGradient id="crag" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" stop-color="var(--crag)"/><stop offset=".92" stop-color="var(--ground)"/></linearGradient></defs>
  <path d="M0 420 62 352 104 340 150 262 196 236 214 150 238 96 262 84H452L486 104 498 164 540 214 552 282 604 330 640 420Z" fill="url(#crag)"/>
  <path d="M262 84H452L486 104 420 122 372 112 318 130 238 96ZM196 236l52-30 24 34-40 52-82-30ZM498 164l42 50-46 20-26-32Z" fill="var(--crag-lit)"/></svg>`;

// Ten stars, one for each lesson. Together they draw a goat.
const STARS = [[24, 84], [58, 62], [50, 172], [84, 118], [166, 118], [186, 174], [196, 96], [262, 92], [238, 52], [176, 12]];
function starsArt(lit) {
  const line = (a, b, on) => `<path d="M${STARS[a]}L${STARS[b]}" class="${on ? "on" : ""}"/>`, all = lit.every(Boolean);
  return `<svg class="sky-goat" viewBox="0 0 290 190" aria-hidden="true">${STARS.slice(1).map((_, i) => line(i, i + 1, lit[i] && lit[i + 1])).join("")}${line(8, 1, all)}
    ${STARS.map(([x, y], i) => `${lit[i] ? `<circle cx="${x}" cy="${y}" r="11" class="halo"/>` : ""}<circle cx="${x}" cy="${y}" r="${lit[i] ? 4.500 : 2.800}" class="${lit[i] ? "on" : ""}"/>`).join("")}</svg>`;
}
