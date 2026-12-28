/* Depth effects shared by every page: words stretched to fill a box, and things
   that move at different speeds as you scroll. */

// Finds the letter width (50 to 150) that fills the box, then stretches whatever is left.
function fitWord(box) {
  const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return;
  const s = box.firstElementChild, size = H / .72;
  s.style.transform = "none"; s.style.fontSize = size + "px";
  const wide = v => { s.style.fontStretch = v + "%"; return s.offsetWidth; };
  let lo = 50, hi = 150;
  if (wide(50) < W) { for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; wide(m) > W ? (hi = m) : (lo = m); } wide(lo); }
  s.style.transform = `translateY(${-size * .14}px) scaleX(${W / s.offsetWidth})`;
}
const bigWord = (text, extra = "") => `<div class="word ${extra}" aria-hidden="true"><span>${text}</span></div>`;
const fitWords = () => document.querySelectorAll(".word").forEach(fitWord);
addEventListener("resize", fitWords);
document.fonts?.load("900 100px Anybody").then(fitWords);

// data-speed: 1 moves with the page, less feels far away, more feels close.
function moveLayers() {
  if (calm()) return;
  const mid = innerHeight / 2;
  document.querySelectorAll("[data-speed]").forEach(e => {
    const box = e.parentElement.getBoundingClientRect(); if (box.bottom < -300 || box.top > innerHeight + 300) return;
    const from = e.hasAttribute("data-top") ? box.top : box.top + box.height / 2 - mid;
    e.style.translate = `0 ${(from * (e.dataset.speed - 1)).toFixed(1)}px`;
  });
  document.querySelectorAll(".swap").forEach(e => { const b = e.getBoundingClientRect(); e.style.setProperty("--cut", Math.max(0, Math.min(1, (innerHeight * .62 - b.top) / (innerHeight * .55)))); });
}
let layerFrame = 0;
const askLayers = () => { layerFrame ||= requestAnimationFrame(() => { layerFrame = 0; moveLayers(); }); };
addEventListener("scroll", askLayers, { passive: true }); addEventListener("resize", askLayers);
