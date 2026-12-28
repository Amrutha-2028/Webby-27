/* Page switching, the top bar and dark mode. */

const main = document.getElementById("main"), root = document.documentElement;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const say = text => (document.getElementById("live").textContent = text);

// Clean-up jobs to run when leaving a view (timers, listeners).
let leaving = [];
const onLeave = job => leaving.push(job);
const on = (target, type, fn) => { target.addEventListener(type, fn); return () => target.removeEventListener(type, fn); };

function drawBar() {
  const lit = LESSONS.filter(l => Progress.lessonDone(l.number)).length;
  document.getElementById("brand").textContent = SITE.name;
  document.getElementById("lit").innerHTML = `${ICON.bulb}<b>${lit}</b><span class="long">of ${LESSONS.length} lessons lit</span><span class="short">/${LESSONS.length}</span>`;
  document.getElementById("finds").innerHTML = `${ICON.finds}<b>${Progress.findCount()}</b><span class="long">finds</span>`;
  document.getElementById("points").innerHTML = `${ICON.star}<b>${Progress.points()}</b><span class="long">points</span>`;
}

const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
function drawTheme() {
  const b = document.getElementById("theme");
  b.innerHTML = isDark() ? ICON.sun : ICON.moon;
  b.setAttribute("aria-label", isDark() ? "Use light mode" : "Use dark mode");
}
document.getElementById("theme").addEventListener("click", () => {
  root.dataset.theme = isDark() ? "light" : "dark";
  try { localStorage.setItem("portal-theme", root.dataset.theme); } catch (e) {}
  drawTheme();
});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", drawTheme);

let started = false;
function route(move = true) {
  leaving.forEach(job => job()); leaving = [];
  const stop = STOPS.find(s => "#" + s.id === location.hash);
  const allowed = stop && Progress.open(stop);
  document.body.classList.toggle("focus", !!allowed);
  document.title = allowed ? `${stop.kind === "lecture" ? "Lecture" : "Long Shot"}: ${stop.lesson.title}` : "Lesson plan";
  drawBar();
  const finds = location.hash === "#finds";
  if (finds) { document.title = "Finds"; renderFinds(main); scrollTo(0, 0); }
  else if (allowed) {
    (stop.kind === "lecture" ? renderLecture : renderGame)(main, stop.lesson);
    scrollTo(0, 0);
  } else {
    renderPlan(main);
    const here = main.querySelector(".stop.now");
    if (move) here && Progress.justDone ? here.scrollIntoView({ block: "center" }) : scrollTo(0, 0);
    Progress.justDone = null;
  }
  fitWords(); moveLayers();
  if (started && move) (allowed || finds ? main.querySelector("h1") : main).focus({ preventScroll: true });
  started = true;
}
addEventListener("hashchange", () => { if (location.hash !== "#main") route(); });
drawTheme();
route();
