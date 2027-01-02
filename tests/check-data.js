// Run with: node tests/check-data.js   Finds mistakes after editing the data files.
const fs = require("fs"), path = require("path");
const read = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const { UNITS, ROUNDS, PRACTICE, match } = new Function(read("data/curriculum.js") + read("data/longshot.js") + read("data/practice.js") + read("js/match.js") + "return {UNITS,ROUNDS,PRACTICE,match:matchAnswer}")();
const problems = [], lessons = UNITS.flatMap(u => u.lessons);
if (lessons.length !== ROUNDS.length) problems.push("Every lesson needs one Long Shot round");
if (lessons.length !== PRACTICE.length) problems.push("Every lesson needs an activity and a quiz");
PRACTICE.forEach((p, i) => {
  const at = `Practice, lesson ${i + 1}`;
  if (p.piles.length !== 2 || p.sort.length !== 6 || p.quiz.length !== 5) problems.push(`${at}: needs 2 piles, 6 cards and 5 questions`);
  p.sort.forEach(c => (c.length === 3 && (c[1] === 0 || c[1] === 1)) || problems.push(`${at}: check the card "${c[0]}"`));
  p.quiz.forEach(q => {
    const ok = q.all ? q.all.some(a => a[1]) && q.all.some(a => !a[1]) : q.spot ? q.bad >= 0 && q.bad < q.spot.length : q.wrong && new Set([q.right, ...q.wrong]).size === 3;
    if (!q.q || !q.why || !ok) problems.push(`${at}: check the question "${q.q}"`);
  });
});
lessons.forEach(l => l.video && [l.video, l.video.replace(".mp4", ".jpg")].forEach(f => fs.existsSync(path.join(__dirname, "..", f)) || problems.push(`${l.title}: ${f} is missing`)));
lessons.forEach(l => l.slides.length === 10 || problems.push(`${l.title}: ${l.slides.length} slides, expected 10`));
ROUNDS.flat().forEach(p => {
  if (p.a.length !== 5) problems.push(`${p.ask}: needs 5 groups`);
  p.a.forEach((group, tier) => group.forEach(entry => entry.split("|").forEach(word => {
    const hit = match(p, word);
    if (!hit || hit.name !== entry.split("|")[0]) problems.push(`${p.ask}: "${word}" matched ${hit ? hit.name : "nothing"}`);
  })));
});
console.log(problems.length ? problems.join("\n") : `OK: ${lessons.length} lessons, ${ROUNDS.flat().length} prompts, ${ROUNDS.flat().flatMap(p => p.a.flat()).length} answers`);
process.exit(problems.length ? 1 : 0);
