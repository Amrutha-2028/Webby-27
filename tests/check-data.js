// Run with: node tests/check-data.js (or add a folder: node tests/check-data.js v3)   Finds mistakes after editing the data files.
const fs = require("fs"), path = require("path");
const read = f => fs.readFileSync(path.join(__dirname, "..", process.argv[2] || "", f), "utf8");
const { UNITS, ROUNDS, match } = new Function(read("data/curriculum.js") + read("data/longshot.js") + read("js/match.js") + "return {UNITS,ROUNDS,match:matchAnswer}")();
const problems = [], lessons = UNITS.flatMap(u => u.lessons);
if (lessons.length !== ROUNDS.length) problems.push("Every lesson needs one Long Shot round");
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
