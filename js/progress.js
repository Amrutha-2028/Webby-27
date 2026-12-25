/* What the student has finished. Saved in this browser only.
   Other pages (map, badges, dashboard) can use Progress.points() and Progress.lessonDone(n). */

const LESSONS = UNITS.flatMap((unit, u) => unit.lessons.map(lesson => ({ ...lesson, unit: u })));
LESSONS.forEach((l, i) => (l.number = i + 1));

// The path in order: lecture 1, game 1, lecture 2, game 2 ...
const STOPS = LESSONS.flatMap(l => [{ kind: "lecture", lesson: l }, { kind: "game", lesson: l }]);
STOPS.forEach((s, i) => { s.index = i; s.id = `lesson-${s.lesson.number}-${s.kind}`; });

const LECTURE_POINTS = 20;

const Progress = {
  KEY: "portal-progress-v1",
  data: { lectures: {}, games: {}, openAll: false }, // games holds the best score out of 400
  load() { try { Object.assign(this.data, JSON.parse(localStorage.getItem(this.KEY)) || {}); } catch (e) {} },
  save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); } catch (e) {} },
  done(stop) { return stop.kind === "lecture" ? !!this.data.lectures[stop.lesson.number] : this.data.games[stop.lesson.number] !== undefined; },
  best(n) { return this.data.games[n]; },
  lessonDone(n) { return !!this.data.lectures[n] && this.data.games[n] !== undefined; },
  current() { return STOPS.find(s => !this.done(s)); },
  open(stop) { return this.data.openAll || this.done(stop) || stop === this.current(); },
  points() { return Object.keys(this.data.lectures).length * LECTURE_POINTS + Object.values(this.data.games).reduce((a, b) => a + gamePoints(b), 0); },
  finishLecture(n) { this.data.lectures[n] = true; this.save(); },
  finishGame(n, score) { this.data.games[n] = Math.max(score, this.data.games[n] || 0); this.save(); },
  reset() { this.data = { lectures: {}, games: {}, openAll: false }; this.save(); }
};
const gamePoints = score => Math.round(score / 10);
Progress.load();
