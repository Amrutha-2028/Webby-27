/* The lesson plan: five valleys, each with four stops on a trail of light. */

// The giant word and 3D object behind each unit. Two words means the second wipes over the first.
const SCENES = [["GUESS"], ["FEED"], ["REMIX"], ["REAL", "FAKE"], ["BUILD"]];

const ROW = 168, TOP = 172, SIDE = 92; // spacing of the path in pixels

// The trail inside one unit. It also comes in over the last ridge and leaves behind the next one.
function wire(count, isLit, first, last) {
  const x = i => 280 + (i % 2 ? SIDE : -SIDE), y = i => TOP + i * ROW;
  const curve = i => `M${x(i)} ${y(i)}C${x(i)} ${y(i) + ROW * .62} ${x(i + 1)} ${y(i + 1) - ROW * .62} ${x(i + 1)} ${y(i + 1)}`;
  const part = (d, lit) => (lit ? `<path d="${d}" class="haze"/>` : "") + `<path d="${d}" class="${lit ? "lit" : ""}"/>`;
  let out = first ? "" : part(`M${x(0)} 0V${y(0)}`, isLit(-1));
  for (let i = 0; i < count; i++) if (i < count - 1 || !last) out += part(curve(i), isLit(i));
  if (!last) out += part(`M${x(count)} ${y(count)}V${y(count - 1) + 84 + 401}`, isLit(count - 1));
  return `<svg class="wire" viewBox="0 0 560 ${TOP + ROW * count}" aria-hidden="true">${out}</svg>`;
}

function renderPlan(root) {
  const now = Progress.current();
  root.innerHTML = startHTML(now) + UNITS.map((unit, u) => {
    const stops = STOPS.filter(s => s.lesson.unit === u);
    const lit = stops.filter(s => Progress.done(s)).length;
    return `<section class="unit u${u + 1}" aria-labelledby="unit-${u + 1}">
      ${SCENES[u][1] ? `<div class="swap">${bigWord(SCENES[u][0])}<div class="cover">${bigWord(SCENES[u][1])}</div><i class="beam"></i></div>` : bigWord(SCENES[u][0])}
      <img class="cloud far" data-speed=".8" src="img/cloud.webp" alt="">
      ${landArt(u + 1)}
      <img class="prop" data-speed=".9" src="img/unit-${u + 1}.webp" alt="">
      <div class="unit-in">
        <div class="about">
          <p class="unit-no">Unit ${u + 1}</p>
          <h2 id="unit-${u + 1}">${unit.title}</h2>
          <p class="blurb">${unit.blurb}</p>
          <p class="meter"><span class="pips">${stops.map(s => `<i class="${Progress.done(s) ? "on" : ""}"></i>`).join("")}</span>${lit} of ${stops.length} lit</p>
        </div>
        <ol class="path" style="height:${TOP + ROW * (stops.length - 1) + 84}px">
          ${wire(stops.length, i => { const s = STOPS[stops[0].index + i]; return !!s && Progress.done(s); }, u === 0, u === UNITS.length - 1)}
          ${stops.map((s, i) => stopHTML(s, i, now)).join("")}
        </ol>
      </div>
      <img class="${u % 2 ? "cloud" : "boulder"} close" data-speed="1.5" src="img/${u % 2 ? "cloud" : "boulder"}.webp" alt="">
    </section>`;
  }).join("") + `<footer class="foot">
      <p>Your progress is saved in this browser.</p>
      <button type="button" class="plain" id="open-all">${Progress.data.openAll ? "Lock lessons again" : "Unlock every lesson"}</button>
      <button type="button" class="plain" id="reset">Start over</button>
    </footer>`;

  walkOn(root, now); Peak.show(root.querySelector("#peak"));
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

// The top of the page: the goat, and the one thing to do next.
function startHTML(now) {
  const lit = LESSONS.map(l => Progress.lessonDone(l.number)), count = lit.filter(Boolean).length, l = now && now.lesson;
  const words = !now ? ["All ten lessons", "You made it to the top", "Every star is lit. Go back for the answers you haven’t found yet.", "#finds", "See your finds"]
    : now.kind === "lecture" ? [`Lesson ${l.number}`, l.title, l.learn, `#${now.id}`, "Start the lecture"]
    : [`Lesson ${l.number}`, "Now play Long Shot", `4 prompts on ${l.title}. The answers fewer people think of go farther.`, `#${now.id}`, "Play"];
  // The goat stands between the two halves of the name: at the second capital letter, or the middle.
  const full = SITE.name.replace(/\s/g, ""), cut = full.slice(1).search(/[A-Z]/) + 1 || Math.ceil(full.length / 2);
  const halves = [full.slice(0, cut).toUpperCase(), full.slice(cut).toUpperCase()];
  return `<section class="start u${(l ? l.unit : 4) + 1}">
    ${bigWord(halves[0], "name one")}${bigWord(halves[1], "name two")}
    <img class="cloud a" data-speed=".75" data-top src="img/cloud.webp" alt=""><img class="cloud b" data-speed=".85" data-top src="img/cloud.webp" alt="">
    ${landArt(9)}
    <div class="peak" id="peak" data-speed=".94" data-top><img src="img/peak.webp" width="1100" height="1100" alt=""></div>
    <img class="cloud c" data-speed="1.35" data-top src="img/cloud.webp" alt=""><img class="boulder d" data-speed="1.7" data-top src="img/boulder.webp" alt="">
    <div class="start-in">
      <div class="next"><p>${words[0]}</p><h1>${words[1]}</h1><p>${words[2]}</p><a class="btn" href="${words[3]}">${words[4]}</a></div>
      <figure class="lights">${starsArt(lit)}<figcaption>${count === 0 ? "Each lesson lights a star" : `${count} of 10 stars lit`}</figcaption></figure>
    </div>
  </section>`;
}

// After a stop is finished, the goat hops along to the next one.
function walkOn(root, now) {
  const from = Progress.justDone, goat = root.querySelector(".perch");
  if (!from || !goat || calm() || from.index !== now.index - 1) return;
  const a = root.querySelector(`[data-stop="${from.index}"]`).getBoundingClientRect(), b = root.querySelector(`[data-stop="${now.index}"]`).getBoundingClientRect();
  const dx = a.x - b.x, dy = a.y - b.y, hops = 4, frames = [];
  for (let i = 0; i <= hops * 6; i++) {
    const t = i / (hops * 6), hop = Math.abs(Math.sin(t * hops * Math.PI));
    frames.push({ transform: `translate(${dx * (1 - t)}px, ${dy * (1 - t) - hop * 26}px) scaleX(${dx > 0 ? -1 : 1}) rotate(${(hop - .5) * -7}deg)` });
  }
  frames.push({ transform: "none" });
  goat.animate(frames, { duration: 1500, delay: 350, fill: "backwards", easing: "linear" });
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
      aria-label="${title}, ${note}, ${state === "done" ? "finished" : state === "open" ? "ready to start" : "locked"}">${open ? ICON[s.kind] : ICON.lock}</button>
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
  const what = s.kind === "lecture" ? `${l.learn} 10 slides.` : "4 prompts about this lesson. Any right answer scores, and the ones fewer people think of score more.";
  const card = document.createElement("div");
  card.className = "card " + (open ? "" : "shut");
  card.innerHTML = `<h3>${s.kind === "lecture" ? l.title : `Long Shot, round ${l.number}`}</h3>
    <p>${open ? what : `Finish ${Progress.current().kind === "lecture" ? `the lesson ${Progress.current().lesson.number} lecture` : `the lesson ${Progress.current().lesson.number} game`} ${before === Progress.current() ? "to open this" : "first, then keep going to reach this"}.`}</p>
    ${open ? `<a class="btn" href="#${s.id}">${s.kind === "lecture" ? (done ? "Watch again" : `Start lecture for ${LECTURE_POINTS} points`) : (done ? "Play again" : "Play for up to 40 points")}</a>` : ""}`;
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
