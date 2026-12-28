/* Finds: every answer the student has landed in Long Shot, kept by lesson. */

function renderFinds(root) {
  const count = Progress.findCount(), played = LESSONS.filter(l => ROUNDS[l.number - 1].some((_, q) => Progress.found(l.number, q).length));
  const next = Progress.current();
  root.innerHTML = `<div class="finds">
    <header class="finds-top u${next ? next.lesson.unit + 1 : 5}">${bigWord("FINDS")}${landArt(6)}<div class="finds-say">
      <h1 tabindex="-1">${count ? `${count} ${count === 1 ? "answer" : "answers"} found` : "No finds yet"}</h1>
      <p>${count ? "Everything you’ve landed in Long Shot. The glowing ones are answers few people think of." : "Every answer you land in Long Shot is kept here."}</p>
      <a class="btn" href="#plan">Back to the plan</a></div><span class="finds-goat">${goatArt(count ? "wow" : "nap")}</span></header>
    ${played.map(l => `<section class="find-set"><h2>${l.title}</h2><p>Lesson ${l.number}</p>${ROUNDS[l.number - 1].map((p, q) => {
      const got = Progress.found(l.number, q), size = p.a.flat().length;
      const tier = name => p.a.findIndex(g => g.some(e => e.split("|")[0] === name));
      return `<div class="find-row"><h3>${p.ask}</h3><span class="tally">${got.length} of ${size}</span><p>${got.length ? got.map(n => `<span class="${tier(n) > 2 ? "rare" : ""}">${n}</span>`).join("") : "Nothing yet"}</p></div>`;
    }).join("")}<a href="#lesson-${l.number}-game">Look for more</a></section>`).join("")}
  </div>`;
}
