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

- Every page sits in the same straight-cut mountains, light or dark. Units move from blue to purple. Yellow is only for finished things and right answers.
- Dot stands at the student's current stop, on the game's summit, and on the finish screen.
- Square stop with a number = lecture. Diamond stop = game. Outline only = locked.
- Titles use Barlow Condensed and everything else uses Barlow, a typeface drawn from California highway signs.
- Long Shot is its own place: a long valley at dusk, the same in light and dark mode. Points are distance. Each answer moves the goat on from where it stopped and leaves a flag, and a perfect round reaches the summit.

## Credits

- Barlow and Barlow Condensed: SIL Open Font License (license file is in `fonts/`).
- Icons and Dot the mascot: drawn for this project.
- Curriculum and slide titles: our team document.
- AI use: Claude Code helped research, write the code and draft the Long Shot prompts. The team still needs to review the answers.

## Version 2 (the current site)

The team picked version 2. Version 1 is kept in the `v1` folder.

What we read, and what it changed:

- Duolingo's art team on [building characters](https://blog.duolingo.com/building-character/) and [shape language](https://blog.duolingo.com/shape-language-duolingos-art-style/): simple construction, a unique silhouette, big eyes, quirk. Our mascot is now a mountain goat, because it belongs in this world. It leaps along the trail and naps when a quiz question is missed. In Long Shot it is a tiny shadow crossing a valley: points are distance, and it carries on from where the last answer left it.
- [Bai, Hew and Huang (2020)](https://www.sciencedirect.com/science/article/abs/pii/S1747938X19302908), 30 studies with 3,202 students: students like gamification for enthusiasm, feedback, recognition and goals. They dislike it when it adds nothing useful or causes anxiety. So the page opens on one next step, finished lessons light up, and there is no streak.
- r/duolingo: [a post with about 2,000 upvotes](https://www.reddit.com/r/duolingo/comments/1xyj9eg/can_we_please_opt_out/) asks for a "self-respecting adult mode", and [a survey of 17 learners](https://www.reddit.com/r/duolingo/comments/1ylat39/do_you_ever_do_a_duolingo_lesson_just_to_save/) found 12 motivated by streaks but only 1 who said a streak shows what they learned. So nothing pops up after a lesson, and Finds keeps every answer a student has landed.
- r/gamification: [a player who would rather collect discoveries than XP](https://www.reddit.com/r/gamification/comments/1yirlvg/how_can_i_make_learning_about_real_life_as/). This is where Finds came from.

The goats and the ledge are original drawings, written as code with AI help.

## Practice page

- Learners on r/duolingo keep complaining that the lesson bar [is misleading](https://www.reddit.com/r/duolingo/comments/1tgd4m5/when_did_the_progress_bar_become_so_misleading/) and [should be linear](https://www.reddit.com/r/duolingo/comments/1x0r44h/why_cant_the_progress_bar_just_show_actual_linear/). Ours is a mountain range with one equal peak per question. A right answer lights its peak and a miss stays dark.
- Quiz questions follow [this guide to multiple choice](https://thelearningcurve.net/guides/writing-multiple-choice-questions): a small situation, two wrong answers people really believe, and an explanation every time.

## Avoiding the generated look

We checked the site against what people say gives AI-built sites away: [a count of the giveaways across Reddit](https://github.com/JCarterJohnson/vibecoded-design-tells), [r/webdev](https://reddit.com/r/webdev/comments/1qqq3hz/what_thing_make_you_feel_sure_a_site_is_100_ai) and [this post on X](https://x.com/ireverents/status/2117044584765084081). We removed purple-to-blue fades, glows, pill buttons, large rounded corners, soft floating cards, icon-and-number stats, paired hero buttons and oversized gaps.

What replaced them comes from real trail maps and signs: flat colours and straight cuts, Barlow (a typeface drawn from highway signs), ski-run markers (square for a lecture, diamond for a game), and switchbacks between stops. Blue and purple stay because the team brief asks for them.
