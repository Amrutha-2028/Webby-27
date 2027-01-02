# AI learning portal: lesson plan and Long Shot

The lesson plan page for our TSA Webmaster 2027 project: 5 units, 10 lessons. Each lesson has a lecture, a sorting activity, a quiz and a round of Long Shot, our rare-answer game.

Open `index.html` in a browser. There is nothing to install.

## Change things

| To change | Edit |
| --- | --- |
| Site name, unit and lesson text, slide titles | `data/curriculum.js` |
| Game prompts, answers and points | `data/longshot.js` |
| Colours and sizes | top of `css/style.css` |
| Activity cards and quiz questions | `data/practice.js` |
| The goat | `js/goat.js` |
| Badge names | `data/curriculum.js` (`badge` in each unit) |
| Icons and hills | `js/art.js` |

After editing a data file, run `node tests/check-data.js` to catch mistakes.

**Add slides:** save them as `slides/lesson-1/01.png` to `10.png`, then set `slidesReady: true` for that lesson in `data/curriculum.js`.

**Add a video:** save it as `videos/lesson-8.mp4`, with a still from it as `videos/lesson-8.jpg`, and set `video: "videos/lesson-8.mp4"` for that lesson. Lessons 1 to 7 have videos. Their source is in `video`.

**See every lesson while testing:** use "Unlock every lesson" at the bottom of the plan.

## Connect other pages

Load `data/curriculum.js` and `js/progress.js`, then use:

- `Progress.points()`: total points
- `Progress.lessonDone(3)`: true when lesson 3's lecture and game are both finished
- `Progress.best(3)`: best Long Shot score for lesson 3, out of 400

A finished lecture is worth 20 points, each right quiz answer 5, and each card sorted right 2. A game is worth its best score divided by 10, so up to 40. Progress is saved in the student's browser.

## Not built yet

Real slides, the videos for lessons 8 to 10, and the leaderboard. The quiz questions and activity cards are examples based on the slide notes, so check them against the final slides.

Sources, images and AI use are listed in `docs/references.md`. `docs/design-notes.md` explains what we took from each one.

## Version 1

The first design is kept in `v1` for reference. It is not used by the site.
