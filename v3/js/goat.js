/* The goat. A picture for each mood: idle, glad, wow, nap.
   They are renders of the 3D model in js/models.js (see tools/render-v3.py). */

const goatArt = (mood = "idle") => `<img class="goat ${mood}" src="img/goat-${mood}.webp" width="640" height="640" alt="">`;

// Ten stars, one for each lesson. Together they draw a goat.
const STARS = [[24, 84], [58, 62], [50, 172], [84, 118], [166, 118], [186, 174], [196, 96], [262, 92], [238, 52], [176, 12]];
function starsArt(lit) {
  const line = (a, b, on) => `<path d="M${STARS[a]}L${STARS[b]}" class="${on ? "on" : ""}"/>`, all = lit.every(Boolean);
  return `<svg class="sky-goat" viewBox="0 0 290 190" aria-hidden="true">${STARS.slice(1).map((_, i) => line(i, i + 1, lit[i] && lit[i + 1])).join("")}${line(8, 1, all)}
    ${STARS.map(([x, y], i) => `${lit[i] ? `<circle cx="${x}" cy="${y}" r="11" class="halo"/>` : ""}<circle cx="${x}" cy="${y}" r="${lit[i] ? 4.500 : 2.800}" class="${lit[i] ? "on" : ""}"/>`).join("")}</svg>`;
}
