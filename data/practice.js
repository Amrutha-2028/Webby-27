/* The activity and quiz that follow each lecture, in lesson order.
   sort: two piles, then cards as [text, pile (0 = left, 1 = right), why].
   quiz: [question, right answer, wrong answer, wrong answer, why]. The page shuffles the answers.
   Example content based on the team's slide notes. Replace it when the final questions are ready. */

const PRACTICE = [
  { ask: "Did a person write the rules, or did it learn from examples?", piles: ["Rules", "Learned"], sort: [
      ["Calculator", 0, "It follows exact math steps."],
      ["Spam filter", 1, "It learned from mail marked as spam."],
      ["Alarm clock", 0, "It rings at the time you set."],
      ["Photo face grouping", 1, "It learned what makes faces look alike."],
      ["Vending machine", 0, "Press B4, get B4."],
      ["Song recommendations", 1, "They come from patterns in what people play."]],
    quiz: [
      ["What does generative AI do?", "Makes new text, images, audio or code", "Only sorts things into groups", "Follows rules a person wrote", "Predictive AI labels or forecasts. Generative AI makes something new."],
      ["A chatbot sounds completely sure. What does that tell you?", "Nothing about whether it is right", "It checked its facts", "It understands the topic", "It predicts likely text, so it can sound sure and be wrong."],
      ["What is narrow AI?", "AI built for particular kinds of tasks", "AI that thinks like a person", "AI with a small file size", "A system that plays Go cannot drive a car."],
      ["Which question cuts through hype best?", "What happens when it is wrong?", "How new is it?", "How many people downloaded it?", "Ask what it does, who tested it and what happens when it fails."]] },
  { ask: "You’re training a pencil or marker classifier. Does this help or hurt?", piles: ["Hurts", "Helps"], sort: [
      ["50 pencil photos and 5 marker photos", 0, "Lopsided sets make it guess the bigger group."],
      ["Photos in different lighting", 1, "Variety helps it handle new photos."],
      ["Every marker sits on a blue table", 0, "It may learn the table, not the marker."],
      ["Pencils turned at different angles", 1, "Now angle won’t fool it."],
      ["Some markers labeled as pencils", 0, "It learns from the labels, even wrong ones."],
      ["Testing with photos it has never seen", 1, "That shows whether it really learned."]],
    quiz: [
      ["In training data, what is a label?", "The right answer for an example", "The name of the model", "A measurement such as length", "Features are what gets measured. The label is the answer."],
      ["What changes inside a neural network during training?", "The weights", "The number of screens", "The labels", "Weights set how strongly one node’s signal counts."],
      ["Your pencil or marker model sees a banana. What does it do?", "Picks pencil or marker anyway", "Says banana", "Turns itself off", "With only two classes, it has to choose one."],
      ["What is overfitting?", "Memorizing the examples, then failing on new ones", "Training with too much variety", "Using too few layers", "It’s like memorizing the practice test."]] },
  { ask: "Would this data treat everyone fairly, or leave someone out?", piles: ["Leaves out", "Covers well"], sort: [
      ["An online-only survey about internet access", 0, "People without internet can’t answer."],
      ["Voice clips from many accents and ages", 1, "More kinds of speakers are represented."],
      ["90 cat photos and 10 dog photos", 0, "Dogs will probably get more errors."],
      ["Height data from every grade in the school", 1, "No grade is missing."],
      ["Hiring data that only includes past picks", 0, "It repeats whatever was unfair before."],
      ["50 cat photos and 50 dog photos", 1, "Equal counts are a good start, though not a guarantee."]],
    quiz: [
      ["A model scores 95% on cats and 45% on dogs. What does the 70% overall score do?", "Hides how badly dogs do", "Proves the model is fair", "Shows cats are harder", "Always check the score for each group."],
      ["Who decides what counts as a “rude” comment in training data?", "The people who label it", "The computer", "Nobody, it’s a fact", "Labels are human choices, and people disagree."],
      ["What did the 2018 Gender Shades study find?", "Face tools made far more errors on darker-skinned women", "Face tools worked equally for everyone", "Face tools could not find faces", "Errors were much lower for lighter-skinned men."],
      ["Which is part of the fairness check?", "Who gets the errors?", "Who made the logo?", "How fast is it?", "Also ask who is represented and who checked the output."]] },
  { ask: "Will this narrow your feed or widen it?", piles: ["Narrows", "Widens"], sort: [
      ["Liking only game clips", 0, "The feed gives you more of the same."],
      ["Searching for another viewpoint", 1, "You chose something the feed didn’t."],
      ["Rewatching the same kind of video", 0, "Replays count as interest."],
      ["Following a source outside your usual topics", 1, "That adds a new signal."],
      ["Watching something you dislike to the end", 0, "Watch time can still count as interest."],
      ["Tapping “Not interested” on repeats", 1, "It makes room for something else."]],
    quiz: [
      ["What is a feedback loop in a feed?", "Your reactions shape what you see next", "A video that repeats", "Comments under a post", "It predicts, shows, learns and repeats."],
      ["Which of these can a feed use as a signal?", "How long you watch", "What you’re thinking", "Only your likes", "Clicks, skips, searches and replays count too."],
      ["What do most feeds try to predict?", "What will hold your attention", "What is true", "What is good for you", "Holding attention isn’t the same as being good for you."],
      ["What is an echo chamber?", "Seeing mostly views like your own", "A feed with no ads", "A loud video", "One view can start to look like everyone’s view."]] },
  { ask: "Is this prompt vague or strong?", piles: ["Vague", "Strong"], sort: [
      ["“Tell me about volcanoes.”", 0, "No goal, reader or length."],
      ["“Explain eruptions to a 9th grader in 5 bullets.”", 1, "It gives the reader and the format."],
      ["“Help with history.”", 0, "Which history, and help how?"],
      ["“Quiz me on fractions, one question at a time.”", 1, "The goal and the format are clear."],
      ["“Make it better.”", 0, "Better in what way?"],
      ["“Give 3 poster ideas for a chess club. No clip art.”", 1, "It has a goal, context and a limit."]],
    quiz: [
      ["What is an AI hallucination?", "A made-up detail that sounds real", "A picture of a dream", "A slow answer", "Models generate likely-sounding text, not checked facts."],
      ["A chatbot cites a source. What should you do?", "Open it and confirm it says that", "Trust it, since it has a source", "Ask the chatbot if it’s sure", "Lawyers were fined in 2023 for filing fake cases from a chatbot."],
      ["What are the four parts of a strong prompt?", "Goal, context, format, limits", "Hello, question, please, thanks", "Who, what, when, where", "Say what you need, who it’s for, its shape and what to avoid."],
      ["Which claim is false?", "The Moon makes its own light", "The Moon is about 384,000 km away", "The Moon causes much of Earth’s tides", "The Moon reflects sunlight."]] },
  { ask: "Is this honest use of AI, or not?", piles: ["Not honest", "Honest"], sort: [
      ["“I used AI to brainstorm titles. I wrote the story.”", 1, "It says what the tool did and what you did."],
      ["Handing in an AI essay as your own", 0, "That passes off its work as yours."],
      ["Labeling a poster “AI-assisted”", 1, "People know how it was made."],
      ["Cloning a singer’s voice without asking", 0, "A real person’s voice needs permission."],
      ["Changing an AI idea and noting the tool", 1, "You added your work and gave credit."],
      ["Selling a copy of a famous character as original", 0, "The character belongs to someone else."]],
    quiz: [
      ["How do generative tools make something new?", "By combining patterns learned from existing work", "By asking an artist", "By searching for one picture", "Sometimes the output can closely copy training material."],
      ["In the U.S., what does copyright require?", "A human author", "A long prompt", "A paid account", "A prompt alone generally isn’t enough."],
      ["What belongs in a good credit note?", "The tool, what it did and what you changed", "Only the date", "Nothing, if it looks good", "Then follow your class rules."],
      ["When can you clone a real person’s voice?", "When they give permission", "When it’s funny", "When it’s short", "The same goes for their face."]] },
  { ask: "Is this safe to type into a public chatbot?", piles: ["Keep private", "Fine to share"], sort: [
      ["Your password", 0, "Never. Change it if you already did."],
      ["“Plan a busy study week”", 1, "Nothing here points to you."],
      ["A friend’s photo", 0, "It’s theirs, and they didn’t agree."],
      ["“Explain photosynthesis”", 1, "It’s a general question."],
      ["Your full name and school", 0, "Together they can identify you."],
      ["Notes you wrote about the water cycle", 1, "They hold no personal details."]],
    quiz: [
      ["What usually happens to a prompt you send?", "It goes to a company’s servers", "It stays on your device", "It disappears right away", "It may be stored, reviewed or used for training."],
      ["A flashlight app wants your contacts. What should you ask?", "Does this feature really need it?", "How bright is it?", "Is it popular?", "If the feature doesn’t need it, say no."],
      ["What is a passive footprint?", "Data collected without you typing it", "Posts you wrote", "A deleted account", "Device and usage data are examples."],
      ["You shared a password with a chatbot. What comes first?", "Change it everywhere you used it", "Wait and see", "Ask the chatbot to forget it", "Copies can remain even after you delete the chat."]] },
  { ask: "Is this a good way to react, or does it help the fake?", piles: ["Helps the fake", "Good check"], sort: [
      ["Sharing it fast because it made you angry", 0, "Strong feelings are how fakes spread."],
      ["Opening new tabs to see who else reports it", 1, "That’s reading laterally."],
      ["Asking “what evidence supports this?”", 1, "It makes the claim do the work."],
      ["Trusting it because it looks real", 0, "Good fakes may show no clues."],
      ["Tracing the clip to its original", 1, "The full version may tell another story."],
      ["Forwarding it with “is this real?”", 0, "It still spreads the clip."]],
    quiz: [
      ["What is sycophancy in a chatbot?", "Telling you what you want to hear", "Speaking many languages", "Refusing to answer", "It may praise weak work or give in when you push back."],
      ["How is disinformation different from misinformation?", "It’s shared to mislead on purpose", "It’s always a video", "It’s always harmless", "Misinformation is false too, but not on purpose."],
      ["Which is a pushback question?", "What’s the strongest counterargument?", "You agree with me, right?", "Can you make it longer?", "Then check outside the chatbot."],
      ["Someone sends a humiliating fake of a classmate. What do you do?", "Don’t forward it, and tell a trusted adult", "Send it to one friend", "Reply with a joke", "Fakes like this cause real harm and can be illegal."]] },
  { ask: "Is AI your study helper here, or a shortcut?", piles: ["Shortcut", "Helper"], sort: [
      ["“Make a quiz from my notes”", 1, "You still do the remembering."],
      ["“Write my essay”", 0, "It does the thinking you were meant to practice."],
      ["“Where did my math step go wrong?”", 1, "You tried first, and you’ll fix it."],
      ["“Answer my take-home test”", 0, "That’s the test’s job for you."],
      ["“Give me one hint”", 1, "A hint leaves the work with you."],
      ["“Summarize the book so I can skip it”", 0, "You’d miss the learning."]],
    quiz: [
      ["What’s the best test of whether AI helped you learn?", "You could now do it without the tool", "You finished faster", "The answer looks good", "If you can’t do it alone, it was a shortcut."],
      ["Why quiz yourself instead of rereading?", "Pulling answers from memory strengthens it", "It’s quicker", "Rereading is against the rules", "Smooth reading can feel like learning when it isn’t."],
      ["You’re not sure AI is allowed on an assignment. What do you do?", "Ask before using it", "Use it and say nothing", "Use it only a little", "Rules differ by class and assignment."],
      ["For 3x + 5 = 20, which reply is a hint?", "Try undoing the + 5 first", "x = 5", "3x = 15, so x = 5", "A hint starts you off and leaves the solving to you."]] },
  { ask: "In your workflow, whose job is this?", piles: ["The tool", "A person"], sort: [
      ["Drafting 5 questions from your notes", 0, "It’s quick at first drafts."],
      ["Checking each answer against the notes", 1, "Someone has to catch mistakes."],
      ["Sorting 200 photos into two classes", 0, "Repeating a task is what it’s for."],
      ["Deciding who could be harmed by a mistake", 1, "That takes human judgment."],
      ["Suggesting ways to reword a sentence", 0, "You still choose which to keep."],
      ["Approving the final version", 1, "A person stays in charge."]],
    quiz: [
      ["What does “human in the loop” mean?", "A person checks and decides", "A person types every word", "Two people share a computer", "Human judgment stays in charge."],
      ["A test fails. How should you fix it?", "Change one thing, then run the same tests", "Change everything at once", "Delete the test", "With one change, you know what worked."],
      ["Which is a good edge case for a study-card helper?", "Notes with a missing section", "The notes you built it with", "No notes and no test", "Odd inputs show where it breaks."],
      ["What should you plan before building?", "What goes in and what comes out", "The color of the button", "How to skip testing", "Also plan who it’s for and what could go wrong."]] }
];
