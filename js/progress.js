/* What the student has finished. Saved in this browser only.
   Other pages (map, badges, dashboard) can use Progress.points() and Progress.lessonDone(n). */

const LESSONS = UNITS.flatMap((unit, u) => unit.lessons.map(lesson => ({ ...lesson, unit: u })));
LESSONS.forEach((l, i) => (l.number = i + 1));

// The path in order: lecture 1, game 1, lecture 2, game 2 ...
const STOPS = LESSONS.flatMap(l => [{ kind: "lecture", lesson: l }, { kind: "game", lesson: l }]);
STOPS.forEach((s, i) => { s.index = i; s.id = `lesson-${s.lesson.number}-${s.kind}`; });

const LECTURE_POINTS = 20, QUIZ_POINTS = 5; // per lecture, per right quiz answer

const Progress = {
  KEY: "portal-progress-v2",
  data: { lectures: {}, games: {}, finds: {}, quizzes: {}, openAll: false }, // games: best score out of 400. quizzes: best number right. finds: answers landed, by "lesson-prompt"
  justDone: null, // the stop finished last, so the goat can walk on from it
  load() { try { Object.assign(this.data, JSON.parse(localStorage.getItem(this.KEY)) || {}); } catch (e) {} },
  save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); } catch (e) {} },
  done(stop) { return stop.kind === "lecture" ? !!this.data.lectures[stop.lesson.number] : this.data.games[stop.lesson.number] !== undefined; },
  best(n) { return this.data.games[n]; },
  lessonDone(n) { return !!this.data.lectures[n] && this.data.games[n] !== undefined; },
  current() { return STOPS.find(s => !this.done(s)); },
  open(stop) { return this.data.openAll || this.done(stop) || stop === this.current(); },
  points() { return Object.keys(this.data.lectures).length * LECTURE_POINTS + Object.values(this.data.quizzes).reduce((a, b) => a + b * QUIZ_POINTS, 0) + Object.values(this.data.games).reduce((a, b) => a + gamePoints(b), 0); },
  finishLecture(n) { this.walk("lecture", n); this.data.lectures[n] = true; this.save(); },
  // Saves the best quiz result and returns the points it added.
  finishQuiz(n, right) { const old = this.data.quizzes[n] || 0; this.data.quizzes[n] = Math.max(old, right); this.save(); return Math.max(0, right - old) * QUIZ_POINTS; },
  finishGame(n, score) { this.walk("game", n); this.data.games[n] = Math.max(score, this.data.games[n] || 0); this.save(); },
  walk(kind, n) { const stop = STOPS.find(s => s.kind === kind && s.lesson.number === n); if (!this.done(stop)) this.justDone = stop; },
  found(n, q) { return this.data.finds[`${n}-${q}`] || []; },
  // Keeps an answer. Returns true the first time it is found.
  find(n, q, name) { const list = this.found(n, q); if (list.includes(name)) return false; this.data.finds[`${n}-${q}`] = [...list, name]; this.save(); return true; },
  findCount() { return Object.values(this.data.finds).reduce((a, l) => a + l.length, 0); },
  reset() { this.data = { lectures: {}, games: {}, finds: {}, quizzes: {}, openAll: false }; this.save(); }
};
const gamePoints = score => Math.round(score / 10);
Progress.load();

// Activity points and unit badges
const SORT_POINTS = 2;
Progress.finishSort = function (n, right) {
  const sorts = (this.data.sorts = this.data.sorts || {}), old = sorts[n] || 0;
  sorts[n] = Math.max(old, right); this.save();
  return Math.max(0, right - old) * SORT_POINTS;
};
Progress.unitDone = function (u) { return LESSONS.filter(l => l.unit === u).every(l => this.lessonDone(l.number)); };
const oldPoints = Progress.points;
Progress.points = function () { return oldPoints.call(this) + Object.values(this.data.sorts || {}).reduce((a, b) => a + b * SORT_POINTS, 0); };
