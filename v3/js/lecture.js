/* The lecture player. Shows a placeholder until the real slides are added (see data/curriculum.js). */

function renderLecture(root, lesson) {
  const total = lesson.slides.length, game = STOPS.find(s => s.kind === "game" && s.lesson === lesson);
  let at = 0, mode = "slides";
  root.innerHTML = `<div class="player u${lesson.unit + 1}">
    ${landArt(lesson.number)}
    <div class="player-top">
      <a class="icon" href="#plan" aria-label="Close lecture">${ICON.close}</a>
      <div class="ticks" aria-hidden="true">${lesson.slides.map(() => "<i></i>").join("")}</div>
      <div class="switch" role="group" aria-label="View as"><button type="button" data-mode="slides">Slides</button><button type="button" data-mode="video">Video</button></div>
    </div>
    <h1 class="sr" tabindex="-1">Lesson ${lesson.number} lecture: ${lesson.title}</h1>
    <div class="stage" id="stage"></div>
    <div class="player-nav"><button type="button" class="btn quiet" id="back">Back</button><p id="count"></p><button type="button" class="btn" id="next">Next</button></div>
  </div>`;
  const $ = s => root.querySelector(s);

  function draw() {
    root.querySelectorAll(".ticks i").forEach((t, i) => (t.className = i <= at ? "on" : ""));
    root.querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === mode));
    const file = `slides/lesson-${lesson.number}/${String(at + 1).padStart(2, "0")}.png`;
    $("#stage").innerHTML = mode === "video"
      ? lesson.video ? `<video controls src="${lesson.video}"></video>` : `<div class="blank"><h2>${lesson.title}</h2><p>The lesson video goes here.</p></div>`
      : lesson.slidesReady ? `<img src="${file}" alt="Slide ${at + 1}: ${lesson.slides[at]}">`
      : `<div class="blank">${at === 0 ? `<img class="blank-prop" src="img/unit-${lesson.unit + 1}.webp" alt="">` : ""}<h2>${lesson.slides[at]}</h2><p>Slide ${at + 1} goes here.</p></div>`;
    $("#count").textContent = mode === "video" ? "Video" : `${at + 1} of ${total}`;
    $("#back").disabled = mode === "slides" && at === 0;
    $("#next").textContent = mode === "video" || at === total - 1 ? "Finish lecture" : "Next";
  }
  function step(by) {
    if (mode === "video") { if (by > 0) finish(); else { mode = "slides"; draw(); } return; }
    if (at + by >= total) return finish();
    at = Math.max(0, at + by); draw(); say(`Slide ${at + 1} of ${total}: ${lesson.slides[at]}`);
  }
  function finish() {
    const first = !Progress.done({ kind: "lecture", lesson });
    Progress.finishLecture(lesson.number); drawBar();
    root.innerHTML = `<div class="result u${lesson.unit + 1}">
      ${landArt(lesson.number)}
      <span class="cheer">${goatArt("glad")}</span>
      <h1 tabindex="-1">Lesson ${lesson.number} lecture is lit</h1>
      <p>${first ? `You earned ${LECTURE_POINTS} points. ` : ""}Next, see how much of it you can pull from memory.</p>
      <div class="row"><a class="btn" href="#${game.id}">Play Long Shot</a><a class="btn quiet" href="#plan">Back to the plan</a></div></div>`;
    root.querySelector("h1").focus();
  }
  $("#back").addEventListener("click", () => step(-1));
  $("#next").addEventListener("click", () => step(1));
  root.querySelectorAll("[data-mode]").forEach(b => b.addEventListener("click", () => { mode = b.dataset.mode; draw(); }));
  onLeave(on(document, "keydown", e => {
    if (!$("#stage") || e.target.closest("video")) return;
    if (e.key === "ArrowRight" && mode === "slides" && at < total - 1) step(1);
    if (e.key === "ArrowLeft" && mode === "slides") step(-1);
  }));
  draw();
}
