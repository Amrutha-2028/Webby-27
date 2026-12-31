/* Drawings: icons and hills. All original. The goat is in js/goat.js. */

const svgIcon = (body, extra = "") => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square" stroke-linejoin="miter" ${extra}>${body}</svg>`;

const ICON = {
  lecture: svgIcon('<rect x="3" y="4" width="18" height="12.5" rx="2.5"/><path d="M12 16.5V21M8 21h8"/><path d="M10.3 7.8v5l4-2.5z" fill="currentColor"/>'),
  game: svgIcon('<path d="M3 20h18"/><path d="M3.5 15.5C7 3 14 3.500 18 12.500"/><path d="m13.800 11.500 4.600 1.900 1.700-4.700"/>'),
  sun: svgIcon('<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>'),
  moon: svgIcon('<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>'),
  arrow: svgIcon('<path d="M4 12h16M13.500 5.500 20 12l-6.500 6.500"/>'),
  check: svgIcon('<path d="m5 12.500 4.500 4.500L19 7"/>'),
  close: svgIcon('<path d="M6 6l12 12M18 6 6 18"/>'),
  badge: svgIcon('<circle cx="12" cy="9" r="6"/><path d="M8.500 14 7 21l5-2.500 5 2.500-1.500-7"/>')
};

// Three rows of straight-cut hills, with the far side of each peak shaded. Different for each seed, the same on every visit.
function landArt(seed) {
  const chance = n => { const v = Math.sin((n + seed * 31) * 127.1) * 43758.5453; return v - Math.floor(v); };
  const hills = (row, foot, tall, step) => {
    let x = -60 - chance(row) * step, n = row * 50, line = `M${x} 170`, shade = "";
    while (x < 1460) {
      const low = [x, foot + chance(n) * tall * .3], peak = [x + step * (.35 + chance(n + 1) * .4), foot - tall * (.35 + chance(n + 2) * .65)];
      const end = [peak[0] + step * (.4 + chance(n + 3) * .5), foot + chance(n + 7) * tall * .3];
      line += `L${low.map(Math.round)}L${peak.map(Math.round)}`;
      shade += `M${peak.map(Math.round)}L${end.map(Math.round)}V170H${Math.round(peak[0] - step * .1)}L${Math.round(peak[0] + step * .07)} ${Math.round(peak[1] + tall * .5)}Z`;
      line += `L${end.map(Math.round)}`; x = end[0]; n += 7;
    }
    return [line + "V170Z", shade];
  };
  const [a, aShade] = hills(1, 92, 78, 190), [b, bShade] = hills(2, 122, 58, 150), [c] = hills(3, 158, 26, 230);
  return `<svg class="land" viewBox="0 0 1440 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path class="r1" d="${a}"/><path class="shade" d="${aShade}"/><path class="r2" d="${b}"/><path class="shade" d="${bShade}"/><path class="near" d="${c}"/></svg>`;
}
