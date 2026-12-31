/* What follows the slides: six cards to sort, five quiz questions, then the finish screen.
   The questions are in data/practice.js. */

function renderPractice(root, lesson, earned) {
  const set = PRACTICE[lesson.number - 1], game = STOPS.find(s => s.kind === "game" && s.lesson === lesson);
  // Every step becomes { kind, ask, options: [{ text, good }], why }.
  const steps = [
    ...set.sort.map(c => ({ kind: "sort", ask: c[0], options: set.piles.map((text, i) => ({ text, good: i === c[1] })), why: c[2] })),
    ...set.quiz.map(q => q.all ? { kind: "all", ask: q.q, options: shuffle(q.all).map(([text, good]) => ({ text, good })), why: q.why }
      : q.spot ? { kind: "spot", ask: q.q, options: q.spot.map((text, i) => ({ text, good: i === q.bad })), why: q.why }
      : { kind: "one", ask: q.q, options: shuffle([q.right, ...q.wrong]).map(text => ({ text, good: text === q.right })), why: q.why })];
  const cards = set.sort.length, results = [];
  let at = 0, right = 0, sorted = 0;
  root.innerHTML = `<div class="player practice u${lesson.unit + 1}">
    ${landArt(lesson.number)}
    <div class="player-top">
      <a class="icon" href="#plan" aria-label="Leave practice">${ICON.close}</a>
      ${rangeArt(steps.length, cards)}
      <button type="button" class="plain" id="skip-part"></button>
    </div>
    <div class="drill" id="drill"></div>
    <div class="drill-goat" id="drill-goat" aria-hidden="true">${goatArt()}</div>
  </div>`;
  const $ = s => root.querySelector(s), buttons = () => [...root.querySelectorAll(".choice")];

  // Each step is one peak, all the same width, so the bar never pretends you are further along than you are.
  function drawRange() {
    root.querySelectorAll(".range g").forEach((g, i) => (g.setAttribute("class", i < results.length ? results[i] : i === at ? "here" : "")));
    $(".range").setAttribute("aria-valuenow", at);
    $(".range").setAttribute("aria-valuetext", at < cards ? `Card ${at + 1} of ${cards}` : `Question ${at - cards + 1} of ${set.quiz.length}`);
  }

  function show() {
    const s = steps[at], quiz = s.kind !== "sort";
    drawRange();
    $("#skip-part").textContent = quiz ? "Skip the quiz" : "Skip to the quiz";
    $("#drill-goat").innerHTML = goatArt();
    $("#drill").className = `drill ${s.kind}`;
    $("#drill").innerHTML = `<p>${quiz ? `Question ${at - cards + 1} of ${set.quiz.length}` : set.ask}</p>
      <h1 tabindex="-1">${s.ask}</h1>
      <div class="choices">${s.options.map(o => `<button type="button" class="choice"${s.kind === "all" ? ' aria-pressed="false"' : ""}>${o.text}</button>`).join("")}</div>
      <div class="why" id="why" role="status">${s.kind === "all" ? '<button type="button" class="btn" id="check" disabled>Check</button>' : ""}</div>`;
    buttons().forEach(b => b.addEventListener("click", () => {
      if (s.kind !== "all") return answer([b]);
      b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
      $("#check").disabled = !picked().length;
    }));
    if (s.kind === "all") $("#check").addEventListener("click", () => answer(picked()));
    $("h1").focus({ preventScroll: true });
  }
  const picked = () => buttons().filter(b => b.getAttribute("aria-pressed") === "true");

  function answer(chosen) {
    const s = steps[at], good = buttons().every((b, i) => s.options[i].good === chosen.includes(b));
    if (good) s.kind === "sort" ? sorted++ : right++;
    results[at] = good ? "lit" : "missed";
    buttons().forEach((b, i) => {
      b.disabled = true;
      if (s.options[i].good) { b.classList.add("right"); b.insertAdjacentHTML("beforeend", s.kind === "all" && !chosen.includes(b) ? "<small>You missed this</small>" : s.kind === "spot" ? "" : ICON.check); }
      else if (chosen.includes(b)) { b.classList.add("wrong"); b.insertAdjacentHTML("beforeend", ICON.close); }
    });
    drawRange();
    $("#drill-goat").innerHTML = goatArt(good ? "glad" : "nap");
    if (good) jumpForJoy($("#drill-goat"));
    $("#why").innerHTML = `<p><strong>${good ? "Right." : "Not quite."}</strong> ${s.why}</p><button type="button" class="btn" id="more">${at + 1 === steps.length ? "See how you did" : at + 1 === cards ? "Start the quiz" : "Next"}</button>`;
    $("#more").addEventListener("click", () => go(at + 1));
    $("#more").focus({ preventScroll: true });
    const box = $("#more").getBoundingClientRect();
    if (box.bottom > innerHeight) scrollBy({ top: box.bottom - innerHeight + 24, behavior: calm() ? "auto" : "smooth" });
  }

  function go(to) {
    while (results.length < Math.min(to, steps.length)) results.push("missed"); // skipped cards stay dark
    at = to; at < steps.length ? show() : finish(); scrollTo(0, 0);
  }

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

  $("#skip-part").addEventListener("click", () => at < cards ? go(cards) : finish(true));
  onLeave(on(document, "keydown", e => { // left and right arrows sort a card
    const side = { ArrowLeft: 0, ArrowRight: 1 }[e.key], b = steps[at] && steps[at].kind === "sort" && buttons()[side];
    if (b && !b.disabled) { e.preventDefault(); answer([b]); }
  }));
  show();
}

// The progress bar: a mountain range that climbs from the first card to the last question.
function rangeArt(count, cards) {
  const wide = 100 / count, peak = i => {
    const x = i * wide, tall = 15 + 21 * i / (count - 1) + [0, 4, -3, 2, -2][i % 5], top = x + wide * [.42, .6, .5, .36, .55][i % 5], y = 40 - tall;
    return `<g><path d="M${x} 40 ${top} ${y} ${x + wide} 40Z"/><path class="shade" d="M${top} ${y} ${x + wide} 40H${top - wide * .12}L${top + wide * .07} ${40 - tall * .45}Z"/></g>`;
  };
  return `<svg class="range" viewBox="0 0 100 40" preserveAspectRatio="none" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="${count}">${[...Array(count)].map((_, i) => peak(i)).join("")}</svg>`;
}

// Two hops, the second one higher with a kick, and shards of light at the top of it.
function jumpForJoy(box) {
  if (calm()) return;
  const goat = box.querySelector(".goat"), up = "cubic-bezier(.2, .7, .4, 1)", down = "cubic-bezier(.6, 0, .8, .3)";
  goat.style.transformOrigin = "50% 92%";
  goat.animate([
    { transform: "none", easing: "ease-out" },
    { transform: "scale(1.08, .86)", offset: .1, easing: up },
    { transform: "translateY(-26%) rotate(-5deg)", offset: .26, easing: down },
    { transform: "scale(1.1, .84)", offset: .42, easing: up },
    { transform: "translateY(-58%) rotate(13deg) scale(.97, 1.05)", offset: .64, easing: down },
    { transform: "scale(1.09, .88)", offset: .88, easing: "ease-out" },
    { transform: "none" }], { duration: 1050 });
  for (let i = 0; i < 16; i++) {
    const shard = document.createElement("i"), turn = -200 + i * 220 / 15 + (i % 3) * 5, far = 74 + (i * 37 % 50);
    box.append(shard);
    shard.style.height = `${10 + (i * 7 % 13)}px`;
    shard.animate([
      { opacity: 0, transform: `rotate(${turn + 90}deg) translateY(-34px) scaleY(.3)` },
      { opacity: 1, transform: `rotate(${turn + 90}deg) translateY(${-far * .75}px)`, offset: .35 },
      { opacity: 0, transform: `rotate(${turn + 90}deg) translateY(${-far}px) scaleY(.2)` }],
      { duration: 620, delay: 560 + (i % 4) * 25, easing: "ease-out", fill: "both" }).onfinish = () => shard.remove();
  }
}

function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
