/* Drawings: icons, ridges and stars. All original. The goat is in js/goat.js. */

const svgIcon = (body, extra = "") => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" ${extra}>${body}</svg>`;

const ICON = {
  lecture: svgIcon('<rect x="3" y="4" width="18" height="12.5" rx="2.5"/><path d="M12 16.5V21M8 21h8"/><path d="M10.3 7.8v5l4-2.5z" fill="currentColor"/>'),
  game: svgIcon('<path d="M3 20h18"/><path d="M3.5 15.5C7 3 14 3.500 18 12.500"/><path d="m13.800 11.500 4.600 1.900 1.700-4.700"/>'),
  lock: svgIcon('<rect x="5" y="11" width="14" height="9.500" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  sun: svgIcon('<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>'),
  moon: svgIcon('<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>'),
  arrow: svgIcon('<path d="M4 12h16M13.500 5.500 20 12l-6.500 6.500"/>'),
  check: svgIcon('<path d="m5 12.500 4.500 4.500L19 7"/>'),
  close: svgIcon('<path d="M6 6l12 12M18 6 6 18"/>'),
  finds: svgIcon('<path d="M5 4.500A1.500 1.500 0 0 1 6.500 3H19v18H6.500A1.500 1.500 0 0 1 5 19.500zM5 17.500h14M9.500 7.500h5.500"/>'),
  bulb: svgIcon('<path d="M9 17.500h6M10 21h4"/><path d="M8.500 14.500a6 6 0 1 1 7 0c-.6.500-.8 1.200-.8 3h-5.400c0-1.800-.2-2.500-.8-3z"/>'),
  badge: svgIcon('<circle cx="12" cy="9" r="6"/><path d="M8.500 14 7 21l5-2.500 5 2.500-1.500-7"/>'),
  star: svgIcon('<path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z" fill="currentColor"/>')
};

// Ridges and stars behind a unit. Different for each seed, the same on every visit.
function landArt(seed) {
  const chance = n => { const v = Math.sin((n + seed * 31) * 127.1) * 43758.5453; return v - Math.floor(v); };
  const ridge = (base, tall, turns, shift) => {
    let d = "M0 230";
    for (let x = 0; x <= 1440; x += 12) {
      const t = x / 1440 * turns + shift + seed * 1.900;
      d += `L${x} ${(base - tall * (Math.sin(t * 2.200) * .6 + Math.sin(t * 5.100) * .28 + Math.sin(t * 13) * .07)).toFixed(1)}`;
    }
    return d + "L1440 230Z";
  };
  const stars = [...Array(70)].map((_, i) => `<circle cx="${(chance(i) * 1440).toFixed(0)}" cy="${(chance(i + 200) ** 1.500 * 400).toFixed(0)}" r="${(.6 + chance(i + 400) * .8).toFixed(1)}" opacity="${(.15 + chance(i + 600) * .5).toFixed(2)}"/>`).join("");
  return `<svg class="stars" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${stars}</svg>
    <svg class="land" viewBox="0 0 1440 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="${ridge(62, 34, 3, 0)}" opacity=".3"/><path d="${ridge(105, 32, 4, 2)}" opacity=".45"/><path d="${ridge(150, 28, 5, 4)}" opacity=".65"/><path class="near" d="${ridge(198, 24, 4, 6)}"/></svg>`;
}
