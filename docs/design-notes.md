# Design notes

## What we learned and what we did with it

| Source | Idea | In our page |
| --- | --- | --- |
| [Duolingo: the learning path](https://blog.duolingo.com/new-duolingo-home-screen-design/) | One guided path, small units | One path, one "you are here" stop |
| [Duolingo: core tabs redesign](https://blog.duolingo.com/core-tabs-redesign/) | Few text styles, consistent headers, space instead of boxes | Two fonts, matching unit headers, no boxes around content |
| [Tim Gabe on YouTube: 500+ gamified apps](https://www.youtube.com/watch?v=LXX_qOA5D8E) | People like to finish what they started. Reward skill, not just showing up. Too many game features backfires | Unlit wires and "2 of 4 lit"; game points depend on the answer; no streaks |
| [@apbuiltit on Instagram](https://www.instagram.com/reel/Dg0tyH9TI6_) | Drop emojis, pill badges and gradient buttons; commit to one look; use the accent rarely | One mountain world across every page, and yellow only means "lit" |
| [@charles.unemployed on Instagram](https://www.instagram.com/reel/DfxOhZmyLXz) | Icon weight should match text weight; use lighter surfaces for depth in dark mode | Bold icons; lighter panels in dark mode |
| [@gaku on X](https://x.com/gaku/status/2135724759036141837) | Write the design rules down first | The rules below |
| [r/UI_Design](https://www.reddit.com/r/UI_Design/comments/1xifkp9/what_is_it_about_aidesigned_interfaces_that_makes/) | AI-made pages feel busy and wordy | Short text, one job per screen |
| [Krillion](https://krillion.io/) | Any right answer scores; rarer scores more | Same kind of rule, with our own name, prompts, art and scoring |

## Rules

- Every page sits in the same mountains: dawn mist in light mode, dusk in dark mode. Units move from blue to purple. Yellow is only for finished things.
- Dot stands at the student's current stop, on the game's summit, and on the finish screen.
- Round stop = lecture. Square stop = game.
- Titles use Gabarito. Everything else uses Atkinson Hyperlegible Next, made for easy reading.
- Long Shot is its own place: a ridge at dusk, the same in light and dark mode. The slope is shaped like the odds a language model gives its next word: a few likely choices, then a long tail. Each answer is a light thrown along it, like a long-exposure photo. Dot throws them from the summit.

## Credits

- Gabarito and Atkinson Hyperlegible Next: SIL Open Font License (license files are in `fonts/`).
- Icons and Dot the mascot: drawn for this project.
- Curriculum and slide titles: our team document.
- AI use: Claude Code helped research, write the code and draft the Long Shot prompts. The team still needs to review the answers.

## Version 2 (the `v2` folder)

Version 1 stays at the top of the repo so the team can compare. Version 2 has its own copy of every file.

What we read, and what it changed:

- Duolingo's art team on [building characters](https://blog.duolingo.com/building-character/) and [shape language](https://blog.duolingo.com/shape-language-duolingos-art-style/): simple construction, a unique silhouette, big eyes, quirk. Our mascot is now a mountain goat, because it belongs in this world. It hops along the trail, headbutts answers across the valley and naps when a prompt is missed.
- [Bai, Hew and Huang (2020)](https://www.sciencedirect.com/science/article/abs/pii/S1747938X19302908), 30 studies with 3,202 students: students like gamification for enthusiasm, feedback, recognition and goals. They dislike it when it adds nothing useful or causes anxiety. So the page opens on one next step, each lesson lights a star, and there is no streak.
- r/duolingo: [a post with about 2,000 upvotes](https://www.reddit.com/r/duolingo/comments/1xyj9eg/can_we_please_opt_out/) asks for a "self-respecting adult mode", and [a survey of 17 learners](https://www.reddit.com/r/duolingo/comments/1ylat39/do_you_ever_do_a_duolingo_lesson_just_to_save/) found 12 motivated by streaks but only 1 who said a streak shows what they learned. So nothing pops up after a lesson, and Finds keeps every answer a student has landed.
- r/gamification: [a player who would rather collect discoveries than XP](https://www.reddit.com/r/gamification/comments/1yirlvg/how_can_i_make_learning_about_real_life_as/). This is where Finds came from.

The goat, the ledge and the constellation are original drawings, written as code with AI help.

## Version 3 (the `v3` folder)

The plan, game, text and answers are the same as version 2. The look follows six techniques from an Instagram reel by @zeeuiux and @designwithbr (December 2026). We used the techniques, not their artwork.

| Technique | In our page |
| --- | --- |
| Color blocking | Each unit is one flat color, blue to magenta. The mountains are cut from the next unit's color |
| Oversized type | A giant word fills each screen. In unit 4, "REAL" is wiped over by "FAKE" as you scroll |
| Depth layering | The goat stands in front of the site name, between its two halves |
| 3D render | The goat, its peak and one object per unit are modeled in code (`v3/js/models.js`) |
| Scroll parallax | Clouds and boulders pass at different speeds |
| Cinematic lighting | A warm key light, a cool fill and a pink rim light |

In Long Shot the goat is a black shadow in the scene. It jumps from the summit for each answer, and the jump gets longer, higher and slower as answers get rarer. Only the longest jumps cross the moon.

Kept from version 2: the mountains, round and square stops, yellow only for finished things, no streaks and no pop-ups. Motion stops for anyone who has reduced motion turned on, and a picture replaces the live 3D where it isn't supported.

Credits: [three.js](https://threejs.org/) r188 (MIT License), and the Anybody font (SIL Open Font License). License files are next to them. AI use: Claude built version 3, including the 3D models, from the team's direction.
