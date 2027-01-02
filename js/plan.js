/* The lesson plan: five valleys, each with four stops on a trail. */

const ROW = 118, TOP = 118, SIDE = 92; // spacing of the path in pixels

// The trail inside one unit. It also comes in over the last ridge and leaves behind the next one.
function wire(count, isLit, first, last) {
  const x = i => 280 + (i % 2 ? SIDE : -SIDE), y = i => TOP + i * ROW;
  const leg = i => `M${x(i)} ${y(i)}V${y(i) + 38}L${x(i + 1)} ${y(i + 1) - 38}V${y(i + 1)}`; // a switchback
  const part = (d, lit) => `<path d="${d}" class="${lit ? "lit" : ""}"/>`;
  let out = first ? "" : part(`M${x(0)} 0V${y(0)}`, isLit(-1));
  for (let i = 0; i < count; i++) if (i < count - 1 || !last) out += part(leg(i), isLit(i));
  if (!last) out += part(`M${x(count)} ${y(count)}V${y(count - 1) + 60 + 121}`, isLit(count - 1));
  return `<svg class="wire" viewBox="0 0 560 ${TOP + ROW * count}" aria-hidden="true">${out}</svg>`;
}

function renderPlan(root) {
  const now = Progress.current();
  root.innerHTML = startHTML(now) + UNITS.map((unit, u) => {
    const stops = STOPS.filter(s => s.lesson.unit === u);
    const lit = stops.filter(s => Progress.done(s)).length;
    return `<section class="unit u${u + 1}" aria-labelledby="unit-${u + 1}">
      ${landArt(u + 1)}
      <div class="unit-in">
        <div class="about">
          <h2 id="unit-${u + 1}"><span>Unit ${u + 1}</span> ${unit.title}</h2>
          <p class="blurb">${unit.blurb}</p>
          <p class="meter">${lit} of ${stops.length} done</p>
          <p class="badge ${Progress.unitDone(u) ? "got" : ""}">${ICON.badge}${unit.badge}${Progress.unitDone(u) ? "" : " (locked)"}</p>
        </div>
        <ol class="path" style="height:${TOP + ROW * (stops.length - 1) + 60}px">
          ${wire(stops.length, i => { const s = STOPS[stops[0].index + i]; return !!s && Progress.done(s); }, u === 0, u === UNITS.length - 1)}
          ${stops.map((s, i) => stopHTML(s, i, now)).join("")}
        </ol>
      </div>
    </section>`;
  }).join("") + `<footer class="foot">
      <p>Your progress is saved in this browser.</p>
      <button type="button" class="plain" id="open-all">${Progress.data.openAll ? "Lock lessons again" : "Unlock every lesson"}</button>
      <button type="button" class="plain" id="reset">Start over</button>
    </footer>`;

  if (now) root.insertAdjacentHTML("beforeend", `<button type="button" class="btn back-to" id="back-to" data-find hidden>${ICON.arrow}Back to lesson ${now.lesson.number}</button>`);
  if (now) guide(root);
  walkOn(root, now);
  root.querySelectorAll(".node").forEach(b => b.addEventListener("click", () => toggleCard(root, b)));
  root.querySelector("#open-all").addEventListener("click", () => {
    Progress.data.openAll = !Progress.data.openAll; Progress.save(); const y = scrollY; route(false); scrollTo(0, y);
  });
  const reset = root.querySelector("#reset");
  reset.addEventListener("click", () => {
    if (!reset.dataset.sure) { reset.dataset.sure = 1; reset.textContent = "Erase my points and start over?"; return; }
    Progress.reset(); route();
  });
}

// The buttons that scroll to the current lesson. One floats at the bottom while that lesson is off screen.
function guide(root) {
  const here = root.querySelector(".stop.now"), node = here.querySelector(".node"), tag = root.querySelector("#back-to"), seen = new Set();
  root.querySelectorAll("[data-find]").forEach(b => b.addEventListener("click", () => {
    here.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" });
    node.focus({ preventScroll: true });
  }));
  const watch = new IntersectionObserver(entries => {
    entries.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
    tag.hidden = seen.size > 0;
    tag.classList.toggle("up", node.getBoundingClientRect().top < 0);
  }, { rootMargin: "-64px 0px 0px" });
  watch.observe(node); watch.observe(root.querySelector(".next .row"));
  onLeave(() => watch.disconnect());
}

// The top of the page: the goat, and the one thing to do next.
function startHTML(now) {
  const l = now && now.lesson;
  const words = !now ? ["All ten lessons", "You made it to the top", "Every lesson is lit. Go back for the answers you haven’t found yet.", "#finds", "See your finds"]
    : now.kind === "lecture" ? [`Currently on lesson ${l.number}`, l.title, l.learn, `#${now.id}`, "Start the lecture"]
    : [`Currently on lesson ${l.number}`, "Now play Long Shot", `4 prompts on ${l.title}. Rarer answers take the goat farther.`, `#${now.id}`, "Play"];
  return `<section class="start u${(l ? l.unit : 4) + 1}">
    ${landArt(9)}
    <div class="start-in">
      <div class="next"><p>${words[0]}</p><h1>${words[1]}</h1><p>${words[2]}</p><div class="row"><a class="btn" href="${words[3]}">${words[4]}</a>${now ? `<button type="button" class="btn quiet" data-find>See it on the trail</button>` : ""}</div></div>
      <div class="peak">${cragArt}<span class="hero-goat">${goatArt(now ? "idle" : "glad")}</span></div>
    </div>
  </section>`;
}

// After a stop is finished, the goat leaps to the next one: crouch, one clean arc, land, turn to face the lesson.
// A new unit is farther away, so it takes a few leaps of the same size.
function walkOn(root, now) {
  const from = Progress.justDone, goat = root.querySelector(".perch");
  if (!from || !goat || calm() || from.index !== now.index - 1) return;
  const a = root.querySelector(`[data-stop="${from.index}"]`).getBoundingClientRect(), b = root.querySelector(`[data-stop="${now.index}"]`).getBoundingClientRect();
  const dx = a.x - b.x, dy = a.y - b.y, leaps = Math.max(1, Math.round(Math.hypot(dx, dy) / 240)), face = dx > 0 ? -1 : 1;
  const crouch = 190, air = 560, land = 190, turn = face < 0 ? 170 : 0, wait = 450;
  const total = leaps * (crouch + air) + land + turn, high = Math.abs(dy) / leaps * .25 + 46, frames = [];
  const pose = (ms, x, y, wide, tall, tilt, side = face) => frames.push({ offset: Math.min(1, ms / total), transform: `translate(${x}px, ${y}px) scale(${side * wide}, ${tall}) rotate(${tilt}deg)` });
  pose(0, dx, dy, 1, 1, 0);
  for (let n = 0; n < leaps; n++) {
    const start = n * (crouch + air), at = k => 1 - (n + k) / leaps;
    pose(start + crouch * .6, dx * at(0), dy * at(0), 1.08, .84, 0);
    for (let i = 0; i <= 24; i++) {
      const k = i / 24, stretch = Math.sin(k * Math.PI);
      pose(start + crouch + air * k, dx * at(k), dy * at(k) - 4 * high * k * (1 - k), 1 - .04 * stretch, 1 + .06 * stretch, -11 * Math.cos(k * Math.PI) * Math.min(1, k * 6, (1 - k) * 6));
    }
  }
  pose(total - turn - land * .6, 0, 0, 1.09, .82, 0);
  pose(total - turn, 0, 0, 1, 1, 0);
  if (turn) pose(total, 0, 0, 1, 1, 0, 1);
  goat.animate(frames, { duration: total, delay: wait, fill: "backwards" });
  // Its legs stretch out while it is in the air.
  const wear = (mood, ms) => setTimeout(() => goat.isConnected && (goat.innerHTML = goatArt(mood)), wait + ms);
  for (let n = 0; n < leaps; n++) { wear("glad", n * (crouch + air) + crouch); wear("idle", (n + 1) * (crouch + air)); }
}

function stopHTML(s, i, now) {
  const done = Progress.done(s), open = Progress.open(s), l = s.lesson;
  const state = done ? "done" : open ? "open" : "locked";
  const best = Progress.best(l.number);
  const title = s.kind === "lecture" ? l.title : "Long Shot";
  const note = s.kind === "lecture" ? `Lesson ${l.number} lecture` : best !== undefined ? `Best score ${best} of 400` : `Lesson ${l.number} game`;
  return `<li class="stop ${i % 2 ? "right" : "left"} ${s === now ? "now" : ""}" style="top:${TOP + i * ROW}px">
    ${s === now ? `<span class="perch">${goatArt()}</span>` : ""}
    <button type="button" class="node ${s.kind} ${state}" data-stop="${s.index}" aria-expanded="false"
      aria-label="${title}, ${note}, ${state === "done" ? "finished" : state === "open" ? "ready to start" : "locked"}">${s.kind === "lecture" ? l.number : ICON.game}</button>
    <p class="tag" aria-hidden="true"><strong>${title}</strong><span>${note}</span></p>
  </li>`;
}

function closeCard(root) {
  root.querySelector(".card")?.remove();
  root.querySelector('.node[aria-expanded="true"]')?.setAttribute("aria-expanded", "false");
  root.querySelector(".unit.top")?.classList.remove("top");
}

function toggleCard(root, button) {
  const wasOpen = button.getAttribute("aria-expanded") === "true";
  closeCard(root);
  if (wasOpen) return;
  const s = STOPS[button.dataset.stop], l = s.lesson, done = Progress.done(s), open = Progress.open(s);
  const before = STOPS[s.index - 1];
  const what = s.kind === "lecture" ? `${l.learn} ${l.video ? "A video, 10" : "10"} slides, a quick activity and a quiz.` : "4 prompts about this lesson. Any right answer scores, and the ones fewer people think of score more.";
  const card = document.createElement("div");
  card.className = "card " + (open ? "" : "shut");
  card.innerHTML = `<h3>${s.kind === "lecture" ? l.title : `Long Shot, round ${l.number}`}</h3>
    <p>${open ? what : `Finish ${Progress.current().kind === "lecture" ? `the lesson ${Progress.current().lesson.number} lecture` : `the lesson ${Progress.current().lesson.number} game`} ${before === Progress.current() ? "to open this" : "first, then keep going to reach this"}.`}</p>
    ${open ? `<a class="btn" href="#${s.id}">${s.kind === "lecture" ? (done ? "Go through it again" : `Start for up to ${LECTURE_POINTS + PRACTICE[s.lesson.number - 1].quiz.length * QUIZ_POINTS + PRACTICE[s.lesson.number - 1].sort.length * SORT_POINTS} points`) : (done ? "Play again" : "Play for up to 40 points")}</a>` : ""}`;
  button.closest(".stop").append(card);
  button.closest(".unit").classList.add("top");
  button.setAttribute("aria-expanded", "true");
  const box = card.getBoundingClientRect();
  if (box.bottom > innerHeight - 16) scrollBy({ top: box.bottom - innerHeight + 32, behavior: calm() ? "auto" : "smooth" });
}

document.addEventListener("keydown", e => {
  const open = document.querySelector('.node[aria-expanded="true"]');
  if (e.key === "Escape" && open) { closeCard(document.getElementById("main")); open.focus(); }
});
document.addEventListener("click", e => {
  if (!e.target.closest(".stop")) closeCard(document.getElementById("main"));
});
