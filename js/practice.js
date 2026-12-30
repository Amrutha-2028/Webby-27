/* What follows the slides: six cards to sort, four quiz questions, then the finish screen.
   The questions are in data/practice.js. */

function renderPractice(root, lesson, earned) {
  const set = PRACTICE[lesson.number - 1], game = STOPS.find(s => s.kind === "game" && s.lesson === lesson);
  const steps = [...set.sort.map(c => ({ kind: "sort", ask: c[0], choices: set.piles, right: set.piles[c[1]], why: c[2] })),
    ...set.quiz.map(q => ({ kind: "quiz", ask: q[0], choices: shuffle(q.slice(1, 4)), right: q[1], why: q[4] }))];
  let at = 0, sorted = 0, right = 0;
  root.innerHTML = `<div class="player practice u${lesson.unit + 1}">
    ${landArt(lesson.number)}
    <div class="player-top">
      <a class="icon" href="#plan" aria-label="Leave practice">${ICON.close}</a>
      <div class="ticks" aria-hidden="true">${steps.map(() => "<i></i>").join("")}</div>
      <button type="button" class="plain" id="skip-part"></button>
    </div>
    <div class="drill" id="drill"></div>
    <span class="drill-goat" id="drill-goat" aria-hidden="true">${goatArt()}</span>
  </div>`;
  const $ = s => root.querySelector(s);

  function show() {
    const s = steps[at], quiz = s.kind === "quiz", n = quiz ? at - set.sort.length : at;
    root.querySelectorAll(".ticks i").forEach((t, i) => (t.className = i <= at ? "on" : ""));
    $("#skip-part").textContent = quiz ? "Skip the quiz" : "Skip to the quiz";
    $("#drill-goat").innerHTML = goatArt();
    $("#drill").innerHTML = `<p>${quiz ? `Quiz, question ${n + 1} of ${set.quiz.length}` : set.ask}</p>
      <h1 tabindex="-1" class="${quiz ? "" : "card-word"}">${s.ask}</h1>
      <div class="choices ${s.kind}">${s.choices.map(c => `<button type="button" class="choice">${c}</button>`).join("")}</div>
      <div class="why" id="why" role="status"></div>`;
    root.querySelectorAll(".choice").forEach(b => b.addEventListener("click", () => answer(b)));
    $("h1").focus({ preventScroll: true });
  }

  function answer(button) {
    const s = steps[at], good = button.textContent === s.right;
    if (good) s.kind === "quiz" ? right++ : sorted++;
    root.querySelectorAll(".choice").forEach(b => {
      b.disabled = true;
      if (b.textContent === s.right) { b.classList.add("right"); b.insertAdjacentHTML("beforeend", ICON.check); }
      else if (b === button) { b.classList.add("wrong"); b.insertAdjacentHTML("beforeend", ICON.close); }
    });
    $("#drill-goat").innerHTML = goatArt(good ? "glad" : "nap");
    $("#why").innerHTML = `<p><strong>${good ? "Right." : "Not quite."}</strong> ${s.why}</p><button type="button" class="btn" id="more">${at + 1 === steps.length ? "See how you did" : at + 1 === set.sort.length ? "Start the quiz" : "Next"}</button>`;
    $("#more").addEventListener("click", () => go(at + 1));
    $("#more").focus({ preventScroll: true });
    const box = $("#more").getBoundingClientRect();
    if (box.bottom > innerHeight) scrollBy({ top: box.bottom - innerHeight + 24, behavior: calm() ? "auto" : "smooth" });
  }

  function go(to) { at = to; at < steps.length ? show() : finish(); scrollTo(0, 0); }

  function finish(skipped) {
    earned += Progress.finishSort(lesson.number, sorted);
    earned += Progress.finishQuiz(lesson.number, right); drawBar();
    root.innerHTML = `<div class="result u${lesson.unit + 1}">
      ${landArt(lesson.number)}
      <span class="cheer">${goatArt("glad")}</span>
      <h1 tabindex="-1">Lesson ${lesson.number} lecture is lit</h1>
      <p>${skipped ? "" : `${right} of ${set.quiz.length} on the quiz. `}${earned ? `You earned ${earned} points. ` : ""}Next, see how much of it you can pull from memory.</p>
      <div class="row"><a class="btn" href="#${game.id}">Play Long Shot</a><a class="btn quiet" href="#plan">Back to the plan</a></div></div>`;
    root.querySelector("h1").focus();
  }

  $("#skip-part").addEventListener("click", () => at < set.sort.length ? go(set.sort.length) : finish(true));
  onLeave(on(document, "keydown", e => { // left and right arrows sort a card
    const side = { ArrowLeft: 0, ArrowRight: 1 }[e.key], b = root.querySelectorAll(".choices.sort .choice")[side];
    if (b && !b.disabled) { e.preventDefault(); answer(b); }
  }));
  show();
}

function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
