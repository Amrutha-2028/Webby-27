/* Decides whether what a student typed counts as one of a prompt's answers. */

function cleanAnswer(text) {
  return text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f'’!]/g, "").replace(/^\./, "")
    .replace(/[^a-z0-9+#]+/g, " ").trim().split(" ")
    .filter((w, i, all) => all.length === 1 || !["a", "an", "the", "my", "your"].includes(w))
    .map(w => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w)).join(" ");
}

// Number of single-letter typos between two words.
function typoCount(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}

// Returns { name, tier } or null. Exact match first, then a phrase inside a longer answer, then small typos.
function matchAnswer(prompt, typed) {
  const guess = cleanAnswer(typed);
  if (!guess) return null;
  const all = prompt.a.flatMap((group, tier) => group.flatMap(entry => {
    const words = entry.split("|");
    return words.map(w => ({ name: words[0], tier, key: cleanAnswer(w) }));
  }));
  const exact = all.find(x => x.key === guess);
  if (exact) return exact;
  const inside = all.filter(x => x.key.length >= 4 && ` ${guess} `.includes(` ${x.key} `)).sort((a, b) => b.key.length - a.key.length)[0];
  if (inside) return inside;
  if (guess.length < 5) return null;
  const close = all.map(x => ({ ...x, d: typoCount(guess, x.key) })).sort((a, b) => a.d - b.d)[0];
  return close.d <= (guess.length >= 9 ? 2 : 1) && close.key.length >= 5 ? close : null;
}
