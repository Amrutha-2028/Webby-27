# AI learning portal: lesson plan and Long Shot

The lesson plan page for our TSA Webmaster 2027 project: 5 units, 10 lessons. Each lesson has a lecture and a round of Long Shot, our rare-answer game.

Open `index.html` in a browser. There is nothing to install.

## Change things

| To change | Edit |
| --- | --- |
| Site name, unit and lesson text, slide titles | `data/curriculum.js` |
| Game prompts, answers and points | `data/longshot.js` |
| Colours and sizes | top of `css/style.css` |
| Dot the mascot and the icons | `js/art.js` |

After editing a data file, run `node tests/check-data.js` to catch mistakes.

**Add slides:** save them as `slides/lesson-1/01.png` to `10.png`, then set `slidesReady: true` for that lesson in `data/curriculum.js`.

**Add a video:** put the file in the project and set `video: "videos/lesson-1.mp4"` for that lesson.

**See every lesson while testing:** use "Unlock every lesson" at the bottom of the plan.

## Connect other pages

Load `data/curriculum.js` and `js/progress.js`, then use:

- `Progress.points()`: total points
- `Progress.lessonDone(3)`: true when lesson 3's lecture and game are both finished
- `Progress.best(3)`: best Long Shot score for lesson 3, out of 400

A finished lecture is worth 20 points. A game is worth its best score divided by 10, so up to 40. Progress is saved in the student's browser.

## Not built yet

Real slides and videos, the per-lesson activity and quiz, badges and the leaderboard.

See `docs/design-notes.md` for the research and sources.

## Three versions

| Version | Open | Look |
| --- | --- | --- |
| 1 | `index.html` | Dot the mascot |
| 2 | `v2/index.html` | The mountain goat, drawn flat |
| 3 | `v3/index.html` | The same goat in 3D, giant words and one bold color per unit |

They share nothing, so if you edit `data/`, edit it in all of them until the team picks one.

In version 3, the giant word behind each unit is in `SCENES` at the top of `v3/js/plan.js`, the unit colors are at the top of `v3/css/style.css`, and every 3D object is in `v3/js/models.js`. After changing a 3D object, run `python3 tools/render-v3.py` to remake the pictures in `v3/img`.
