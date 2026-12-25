/* Long Shot. Type any right answer; the less common it is, the farther Dot flies.
   The bars are drawn like the odds a language model gives its next word:
   a few very likely choices on the left and a long tail of unlikely ones. */

const BARS = 44, SECONDS = 30;
const barHeight = i => 7 + 88 * Math.exp(-i / 9);

function renderGame(root, lesson) {
  const round = ROUNDS[lesson.number - 1], shots = [];
  let timed = true, clock = 0, left = SECONDS, live = null;
  const stop = () => { clearInterval(clock); clock = 0; };
  onLeave(stop);

  const field = () => `<div class="field" id="field" aria-hidden="true">
      <div class="bars">${[...Array(BARS)].map((_, i) => `<i style="height:${barHeight(i)}%" class="${shots.some(s => s.bar === i) ? "lit" : ""}"></i>`).join("")}</div>
      <span class="flyer" id="flyer">${dotArt()}</span></div>
      <div class="axis" aria-hidden="true"><span>Everyone says it</span><span>Long shot</span></div>`;
  const shell = body => `<div class="arena u${lesson.unit + 1}"><div class="player-top"><a class="icon" href="#plan" aria-label="Leave game">${ICON.close}</a>
      <p class="game-name">Long Shot<span>Lesson ${lesson.number}</span></p><p class="score" id="score">${total()}</p></div>${body}</div>`;
  const total = () => shots.reduce((a, s) => a + s.score, 0);

  function intro() {
    root.innerHTML = shell(`${field()}<div class="ask"><h1 tabindex="-1">Say something nobody else would</h1>
      <p>You get ${round.length} prompts. Any right answer scores. A common one earns 20 points and a rare one earns 100.</p>
      <form id="go"><label class="check"><input type="checkbox" id="timed" checked> Give me ${SECONDS} seconds for each prompt</label><button class="btn">Start round</button></form></div>`);
    place(0);
    root.querySelector("#go").addEventListener("submit", e => { e.preventDefault(); timed = root.querySelector("#timed").checked; prompt(); });
  }

  function prompt() {
    live = round[shots.length]; left = SECONDS;
    root.innerHTML = shell(`${field()}<div class="ask"><p class="step">Prompt ${shots.length + 1} of ${round.length}</p>
      <h1 tabindex="-1" id="q">${live.ask}</h1>
      <form id="answer"><input id="guess" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60" aria-labelledby="q" aria-describedby="hint"><button class="btn">Launch</button></form>
      <p class="hint" id="hint" role="status">Wrong guesses are free, so keep trying.</p>
      <div class="under">${timed ? `<div class="fuse" aria-hidden="true"><i id="fuse"></i></div><p id="left">${left} seconds</p>` : ""}<button type="button" class="plain" id="skip">Skip this one</button></div></div>`);
    place(0);
    const input = root.querySelector("#guess"), hint = root.querySelector("#hint");
    input.focus({ preventScroll: true });
    root.querySelector("#answer").addEventListener("submit", e => {
      e.preventDefault();
      const typed = input.value.trim();
      if (!typed) { hint.textContent = "Type an answer first."; return; }
      const hit = matchAnswer(live, typed);
      if (hit) return land(hit);
      hint.textContent = `“${typed}” isn’t on our list. Try another.`;
      input.select();
      if (!calm()) input.animate([{ translate: "0" }, { translate: "-7px" }, { translate: "6px" }, { translate: "0" }], 220);
    });
    root.querySelector("#skip").addEventListener("click", () => land(null));
    if (timed) clock = setInterval(() => {
      left--;
      root.querySelector("#left").textContent = `${left} second${left === 1 ? "" : "s"}`;
      root.querySelector("#fuse").style.width = `${left / SECONDS * 100}%`;
      if (left === 10) say("10 seconds left");
      if (left <= 0) land(null);
    }, 1000);
  }

  function land(hit) {
    stop();
    const score = hit ? TIERS[hit.tier] : 0, n = shots.length;
    const shot = { ask: live.ask, name: hit && hit.name, tier: hit ? hit.tier : -1, score, bar: hit ? Math.min(BARS - 1, Math.round(score / 100 * (BARS - 5)) + n % 4) : -1 };
    const said = !hit ? "No answer this time" : ["Lots of people say that", "A solid pick", "Not many say that", "Rare answer", "That’s a long shot"][hit.tier];
    shots.push(shot);
    root.innerHTML = shell(`${field()}<div class="ask"><h1 tabindex="-1">${said}</h1>
      <p>${hit ? `<strong>${hit.name}</strong> scores ${score} points.` : "Here is what would have scored."}</p>
      <button type="button" class="btn" id="on">${shots.length < round.length ? "Next prompt" : "See my round"}</button></div>
      <div class="board"><h2>${live.ask}</h2><div class="tiers">${live.a.map((group, t) => `<div class="tier ${shot.tier === t ? "mine" : ""}"><h3>${TIERS[t]} points</h3><ul>${group.map(e => e.split("|")[0]).map(w => `<li class="${hit && hit.name === w ? "you" : ""}">${w}</li>`).join("")}</ul></div>`).join("")}</div>
      <p class="fine">We estimated how common each answer is. It is not based on player data.</p></div>`);
    root.querySelector("#on").addEventListener("click", () => shots.length < round.length ? prompt() : finish());
    root.querySelector("h1").focus({ preventScroll: true });
    if (hit) fly(shot.bar, hit.tier); else place(0, "sleepy");
    scrollTo(0, 0);
  }

  function finish() {
    const score = total(), old = Progress.best(lesson.number), next = STOPS[STOPS.findIndex(s => s.kind === "game" && s.lesson.number === lesson.number) + 1];
    Progress.finishGame(lesson.number, score); drawBar();
    root.innerHTML = shell(`${field()}<div class="ask"><h1 tabindex="-1">${score} out of ${round.length * 100}</h1>
      <p>${old === undefined ? `Lesson ${lesson.number} is lit. You earned ${gamePoints(score)} points.` : score > old ? `That beats your best of ${old}.` : `Your best is still ${old}.`}</p>
      <div class="row">${next && Progress.open(next) ? `<a class="btn" href="#${next.id}">Go to lesson ${next.lesson.number}</a>` : `<a class="btn" href="#plan">Back to the plan</a>`}<button type="button" class="btn quiet" id="again">Play again</button></div></div>
      <ol class="recap">${shots.map(s => `<li><span>${s.ask}</span><strong>${s.name || "Skipped"}</strong><b class="t${s.tier}">${s.score}</b></li>`).join("")}</ol>`);
    root.querySelector("#again").addEventListener("click", () => { shots.length = 0; prompt(); });
    place(Math.max(0, ...shots.map(s => s.bar)), score >= 240 ? "wow" : "happy");
    root.querySelector("h1").focus({ preventScroll: true });
    scrollTo(0, 0);
  }

  function spot(bar) {
    const f = root.querySelector("#field"), w = f.clientWidth, h = f.clientHeight, size = root.querySelector("#flyer").offsetWidth;
    return [Math.min(w - size, Math.max(0, (bar + .5) * w / BARS - size / 2)), -h * barHeight(bar) / 100];
  }
  function place(bar, mood = "happy") {
    const flyer = root.querySelector("#flyer"), [x, y] = spot(bar);
    flyer.innerHTML = dotArt(mood); flyer.style.transform = `translate(${x}px,${y}px)`;
    flyer.dataset.bar = bar;
  }
  function fly(bar, tier) {
    const [x0, y0] = spot(0), [x1, y1] = spot(bar), lit = root.querySelectorAll(".bars i")[bar];
    place(bar, tier >= 3 ? "wow" : "happy");
    if (calm()) return;
    lit.classList.remove("lit");
    const lift = 50 + tier * 12, frames = [...Array(25)].map((_, i) => {
      const t = i / 24;
      return { transform: `translate(${x0 + (x1 - x0) * t}px,${y0 + (y1 - y0) * t - lift * 4 * t * (1 - t) * .5}px) rotate(${t * 360}deg)` };
    });
    root.querySelector("#flyer").animate(frames, { duration: 600 + tier * 180, easing: "cubic-bezier(.3,.1,.6,1)" }).onfinish = () => lit.classList.add("lit");
  }
  onLeave(on(window, "resize", () => { const f = root.querySelector("#flyer"); if (f) { const [x, y] = spot(+f.dataset.bar); f.style.transform = `translate(${x}px,${y}px)`; } }));
  intro();
}
