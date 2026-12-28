/* Long Shot. Type any right answer; the less common it is, the farther its light travels.
   The view behind it is drawn in js/scene.js. */

const SECONDS = 30;

function renderGame(root, lesson) {
  const round = ROUNDS[lesson.number - 1], shots = [];
  let added = 0, timed = true, clock = 0, left = SECONDS, live = null;
  root.innerHTML = `<div class="arena">
    <div class="view">
      <canvas id="view" aria-hidden="true"></canvas>
      <div id="burst" aria-hidden="true"></div>
      <div class="arena-top"><a class="icon" href="#plan" aria-label="Leave game">${ICON.close}</a><p class="game-name">Long Shot</p><p class="score"><span class="sr">Score </span><span id="score">0</span></p></div>
      <span class="thrower" id="thrower" aria-hidden="true"></span>
      <div class="ask" id="ask"></div>
      <div id="names" aria-hidden="true"></div>
      <p class="ends" aria-hidden="true"><span>Common</span><span>Rare</span></p>
    </div>
    <div class="below" id="below"></div>
  </div>`;
  const $ = s => root.querySelector(s), ask = $("#ask"), below = $("#below");
  const scene = makeScene($("#view"), lesson.unit);
  const total = () => shots.reduce((a, s) => a + s.score, 0);
  const stopClock = () => clearInterval(clock);
  onLeave(() => { stopClock(); scene.stop(); });

  // The goat stands on the summit and headbutts each light across the valley.
  function goat(mood = "idle") {
    const [x, y] = scene.point(.1), t = $("#thrower");
    t.style.left = `${x}px`; t.style.top = `${y}px`; t.innerHTML = goatArt(mood); t.dataset.mood = mood;
  }

  function show(html, under = "") {
    ask.innerHTML = html; below.innerHTML = under; $("#names").innerHTML = ""; $("#burst").innerHTML = "";
    scrollTo(0, 0);
    ask.querySelector("h1").focus({ preventScroll: true });
  }

  function intro() {
    show(`<h1 tabindex="-1">Think past the first answer</h1>
      <p>${round.length} prompts. Any right answer scores, and the ones fewer people think of go farther.</p>
      <form id="go"><button class="btn">Begin</button><label class="check"><input type="checkbox" id="timed" checked>${SECONDS} seconds per prompt</label></form>`);
    $("#go").addEventListener("submit", e => { e.preventDefault(); timed = $("#timed").checked; prompt(); });
  }

  function prompt() {
    live = round[shots.length]; left = SECONDS; goat();
    scene.dim();
    show(`<p class="step">${shots.length + 1} of ${round.length}</p>
      <h1 tabindex="-1" id="q">${live.ask}</h1>
      <form id="answer"><input id="guess" type="text" placeholder="Type an answer" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60" aria-labelledby="q" aria-describedby="hint">
        <button aria-label="Submit answer">${ICON.arrow}</button><i class="line"><i id="fuse"></i></i></form>
      <p class="hint" id="hint" role="status"></p>
      <p class="under">${timed ? `<span id="left">${left}s</span>` : ""}<button type="button" class="plain" id="skip">Skip</button></p>`);
    const input = $("#guess"), hint = $("#hint");
    input.focus({ preventScroll: true });
    $("#answer").addEventListener("submit", e => {
      e.preventDefault();
      const typed = input.value.trim();
      if (!typed) { hint.textContent = "Type an answer first."; return; }
      const hit = matchAnswer(live, typed);
      if (hit) return land(hit);
      hint.textContent = `“${typed}” isn’t on our list. Try another.`;
      input.select();
    });
    $("#skip").addEventListener("click", () => land(null));
    if (timed) clock = setInterval(() => {
      left--;
      $("#left").textContent = `${left}s`;
      $("#fuse").style.transform = `scaleX(${left / SECONDS})`;
      if (left === 10) say("10 seconds left");
      if (left <= 0) land(null);
    }, 1000);
  }

  function land(hit) {
    stopClock();
    const score = hit ? TIERS[hit.tier] : 0, n = shots.length, fresh = hit && Progress.find(lesson.number, n, hit.name);
    if (fresh) added++;
    shots.push({ ask: live.ask, name: hit && hit.name, score, x: .16 + score / 100 * .72 + (n % 4) * .018 });
    const said = !hit ? "" : ["Most people say that one.", "A solid pick.", "Not many people say that.", "Rare answer.", "That’s a long shot."][hit.tier];
    show(`<h1 tabindex="-1" class="${hit ? "said" : ""}">${hit ? hit.name : "No answer this time"}</h1>
      <p>${hit ? `${said} ${score} points${fresh ? ", and a new find" : ""}.` : "Scroll down for answers that would have scored."}</p>
      <button type="button" class="btn" id="on">${n + 1 < round.length ? "Next prompt" : "See your round"}</button>`,
      `<h2>${live.ask}</h2><dl class="rows">${live.a.map((group, t) => `<div><dt>${TIERS[t]}</dt><dd>${group.map(e => e.split("|")[0]).map(w => `<span class="${hit && hit.name === w ? "you" : ""}">${w}</span>`).join("")}</dd></div>`).reverse().join("")}</dl>
      <p class="fine">Points are our estimate of how common each answer is, not player data.</p>`);
    $("#on").addEventListener("click", () => shots.length < round.length ? prompt() : finish());
    goat(hit ? "idle" : "nap");
    $("#burst").innerHTML = bigWord(hit ? "+" + score : "MISS"); fitWords();
    if (!hit) return;
    const go = () => ask.isConnected && scene.launch(shots[n].x, () => { $("#score").textContent = total(); goat(hit.tier > 2 ? "wow" : "idle"); });
    if (calm()) return go();
    const thrower = $("#thrower");
    thrower.classList.add("butt");
    setTimeout(() => thrower.classList.remove("butt"), 520);
    setTimeout(go, 250);
  }

  function finish() {
    const score = total(), old = Progress.best(lesson.number), next = STOPS[STOPS.findIndex(s => s.kind === "game" && s.lesson.number === lesson.number) + 1];
    Progress.finishGame(lesson.number, score); drawBar();
    $("#score").textContent = score;
    show(`<h1 tabindex="-1">${score} <small>out of ${round.length * 100}</small></h1>
      <p>${old === undefined ? `Lesson ${lesson.number} is lit. You earned ${gamePoints(score)} points.` : score > old ? `That beats your best of ${old}.` : `Your best is still ${old}.`}${added ? ` <a href="#finds">${added} new ${added === 1 ? "find" : "finds"}</a>.` : ""}</p>
      <div class="row">${next && Progress.open(next) ? `<a class="btn" href="#${next.id}">Go to lesson ${next.lesson.number}</a>` : `<a class="btn" href="#plan">Back to the plan</a>`}<button type="button" class="btn quiet" id="again">Play again</button></div>`,
      `<h2>Your round</h2><dl class="rows">${shots.map(s => `<div><dt>${s.score}</dt><dd><strong>${s.name || "Skipped"}</strong><em>${s.ask}</em></dd></div>`).join("")}</dl>`);
    $("#again").addEventListener("click", () => { shots.length = added = 0; scene.clear(); $("#score").textContent = 0; prompt(); });
    $("#burst").innerHTML = bigWord(score); fitWords();
    scene.showAll(); labels(); goat(score >= 240 ? "glad" : "idle");
  }

  // Name each light on the final picture, stacking names that would overlap.
  function labels() {
    const wide = $("#view").clientWidth; let lastX = -999, rise = 0;
    $("#names").innerHTML = shots.filter(s => s.score).sort((a, b) => a.x - b.x).map(s => {
      const [x, y] = scene.point(s.x);
      rise = x - lastX < 170 ? rise + 24 : 0; lastX = x;
      return `<span style="right:${wide - x - 14}px;top:${y + 16 + rise}px">${s.name}</span>`;
    }).join("");
  }
  onLeave(on(window, "resize", () => { goat($("#thrower").dataset.mood); if ($("#names").innerHTML) labels(); }));
  goat();
  intro();
}
