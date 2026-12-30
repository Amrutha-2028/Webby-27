/* The activity and quiz that follow each lecture, in lesson order.

   sort: two piles, then six cards as [text, pile (0 = left, 1 = right), why].
   quiz: five questions of three kinds.
     { q, right, wrong: [two answers], why }         pick one
     { q, all: [[text, true or false], ...], why }   pick every true one
     { q, spot: [parts of a passage], bad, why }     tap the part with the problem (bad counts from 0)

   Write wrong answers that a student could really believe, about as long as the right one.
   The page shuffles the answers, except in passages.
   Example content based on the team's slide notes. Replace it when the final questions are ready. */

const PRACTICE = [
  { ask: "Did a person write the rule, or did it learn from examples?", piles: ["Rules", "Learned"], sort: [
      ["A thermostat that turns on below 68°", 0, "Someone typed in 68. Nothing was learned."],
      ["A thermostat that works out when you’re usually home", 1, "It found your pattern in past days."],
      ["An email filter that blocks anyone on your block list", 0, "You wrote the list. It just checks names."],
      ["An email filter that catches scams it has never seen", 1, "It learned what scams tend to look like."],
      ["A game enemy that always charges when you’re close", 0, "It can look smart, but a person scripted it."],
      ["A keyboard that guesses your next word", 1, "The guess comes from patterns in lots of writing."]],
    quiz: [
      { q: "ELIZA, a 1960s chatbot, turned “I am sad” into “Why are you sad?” Some users felt understood. What does that show?", right: "People can sense understanding that isn’t there", wrong: ["Simple rules are enough to understand feelings", "It had learned from many real conversations"], why: "ELIZA followed text rules and learned nothing. The feeling came from the people using it." },
      { q: "A weather app says there’s a 70% chance of rain. An art app draws a rainy street. What’s the real difference?", right: "One forecasts, the other makes something new", wrong: ["One uses data, the other uses imagination", "One is AI, the other is a drawing program"], why: "Predictive and generative AI both rely on patterns in data. They differ in what comes out." },
      { q: "A chess AI beats every human alive. Which conclusion holds up?", right: "It’s very strong at chess and nothing else", wrong: ["It’s close to human-level general intelligence", "It would learn checkers faster than you would"], why: "Narrow AI can be superhuman at one task. Skill doesn’t carry over the way yours might." },
      { q: "Pick every claim you should question.", all: [["“Our AI is 100% accurate”", true], ["“The chatbot felt bad about its mistake”", true], ["“It found 9 of 10 tumors in a test on 500 scans”", false], ["“It understands you better than your friends do”", true]], why: "A good claim says what was tested and how often it was right. The others promise perfection or feelings." },
      { q: "Tap the part of this ad that gives AI too much credit.", spot: ["Our app was trained on two million bird photos.", "It suggests the most likely species.", "It knows what a bird is, just like you do.", "Experts review the unclear ones."], bad: 2, why: "It matches patterns in photos. That isn’t knowing what a bird is." }] },

  { ask: "You’re training a pencil or marker classifier. Does this help or hurt?", piles: ["Hurts", "Helps"], sort: [
      ["Adding 200 more photos of the same pencil", 0, "More isn’t better if nothing new is in them."],
      ["Adding 20 photos of different pencils", 1, "Fewer photos, but far more variety."],
      ["Testing on the photos you trained with", 0, "It has seen the answers, so the score means little."],
      ["Including blurry and half-hidden markers", 1, "Real photos are messy, so practice should be too."],
      ["Taking all marker photos at night, all pencils by day", 0, "It could learn light and dark instead."],
      ["Setting some photos aside before training", 1, "Unseen photos give you an honest test."]],
    quiz: [
      { q: "Your model scores 99% on its training photos and 60% on new ones. What happened?", right: "It overfit, memorizing instead of learning", wrong: ["It underfit, so it needs longer training", "The new photos must be labeled wrong"], why: "A big gap between training and new photos is the classic sign of overfitting. More training often widens it." },
      { q: "Every marker photo was taken on a blue table. You show it a pencil on that table. What will it most likely say?", right: "Marker, because it learned the table", wrong: ["Pencil, because the shape is different", "Neither, because the photo is confusing"], why: "Models use whatever clue works in training, even one you never meant to give." },
      { q: "A model flags 8 emails as spam. 5 really are, and it missed 2 others. What is its precision?", right: "5 out of 8", wrong: ["5 out of 7", "6 out of 8"], why: "Precision looks at what it flagged: 5 of 8. Recall looks at all the real spam: 5 of 7." },
      { q: "Pick everything that changes while a neural network trains.", all: [["How strongly one node’s signal counts", true], ["The labels on the examples", false], ["Its guesses on the same photo", true], ["The number of layers you chose", false]], why: "Training adjusts weights, and that changes its guesses. You set the labels and layers beforehand." },
      { q: "Tap the step that ruins this experiment.", spot: ["I collected 50 pencils and 50 markers.", "I trained the model on all 100.", "I tested it on 10 of those same photos.", "I wrote down each guess."], bad: 2, why: "Testing on photos it already saw can’t tell you how it handles new ones." }] },

  { ask: "Is this data fair to everyone it will be used on?", piles: ["Leaves people out", "Covers well"], sort: [
      ["10,000 heart patients, nearly all men, to train a tool for everyone", 0, "A huge dataset can still miss half the people."],
      ["300 patients matched to the age and sex of the whole town", 1, "Smaller, but it looks like the people it’s for."],
      ["Asking about bus service through an app", 0, "Riders without smartphones never get asked."],
      ["Asking about bus service at stops, at every hour", 1, "It reaches the people who actually ride."],
      ["Equal boys and girls, all from one private school", 0, "Balanced one way, lopsided in another."],
      ["Voice clips from every region the app will serve", 1, "The speakers match the people who will use it."]],
    quiz: [
      { q: "A model gets 19 of 20 cats right and 9 of 20 dogs. The team reports “70% accurate.” What’s the problem?", right: "The average hides that dogs do badly", wrong: ["The math is wrong, since it should be higher", "70% is too low for any model to be useful"], why: "28 of 40 is 70%, so the math is fine. One number just can’t show who gets the errors." },
      { q: "A hiring tool never sees gender, but it still ranks women lower. How could that happen?", right: "Other details, like clubs, hint at gender", wrong: ["It must be reading gender from a hidden file", "It can’t, so the ranking must be fair"], why: "If past hiring was unfair, clues linked to gender can carry the bias. Removing one column isn’t enough." },
      { q: "Two people label the same comment. One says “rude,” the other says “joking.” What should the team do?", right: "Write clearer rules and compare more labels", wrong: ["Keep the label from whoever answered first", "Let the model decide which label is right"], why: "The model learns whatever the labels say, so people need to settle what “rude” means first." },
      { q: "Pick every question in the 3-question fairness check.", all: [["Who is represented?", true], ["Who gets the errors?", true], ["Who paid for the data?", false], ["Who checked the output?", true]], why: "Who paid can matter too, but the three checks are about people, errors and review." },
      { q: "A school plans to use AI to suggest honors students. Tap the riskiest part of the plan.", spot: ["Teachers will see every suggestion.", "The AI learns from who was picked in the past.", "Families can ask for a review.", "Results are checked for each group."], bad: 1, why: "If past picks were unfair, the AI learns to repeat them. The other steps help catch that." }] },

  { ask: "What will this do to your feed?", piles: ["Narrows it", "Widens it"], sort: [
      ["Hate-watching a video to the end", 0, "The feed counts the minutes, not your mood."],
      ["Searching for the other side of an argument", 1, "You’re asking for something it wouldn’t have guessed."],
      ["Arguing in the comments of a post you disagree with", 0, "Commenting is a strong signal to show you more."],
      ["Clearing your watch history", 1, "It has less to go on, so it has to try more things."],
      ["Following five accounts that all agree", 0, "Five sources, but only one view."],
      ["Tapping “Not interested” on your most repeated topic", 1, "It makes room for something else."]],
    quiz: [
      { q: "In the feed simulator, a like adds 2 and a skip takes away 1. You like 2 game clips and skip 3 more. What’s the score for games?", right: "1", wrong: ["4", "-1"], why: "2 likes make 4, and 3 skips take away 3. That leaves 1, so games still rank above a topic at 0." },
      { q: "You never like anything, but your feed still fills with skateboarding. What’s the best explanation?", right: "You pause on those videos longer", wrong: ["The app is listening to your microphone", "Skateboarding is popular with everyone"], why: "Watch time and replays are signals too. You can teach a feed without tapping anything." },
      { q: "A friend says, “Algorithms alone cause echo chambers.” What’s the fairest reply?", right: "They can add to it, but our choices matter too", wrong: ["Right, people would mix evenly without them", "Wrong, feeds have no effect on what we see"], why: "Research disagrees on how big the algorithm’s part is. Friends and choices shape feeds as well." },
      { q: "Pick every signal a video feed can use.", all: [["Replaying a clip", true], ["Skipping after one second", true], ["What you thought about it", false], ["What you searched for", true]], why: "It only sees what you do. It has to guess what you think, and it can guess wrong." },
      { q: "Tap the part that isn’t true.", spot: ["A feed ranks far more posts than you could see.", "It uses your reactions as new data.", "It’s built to show what’s best for you.", "Your next feed depends on this one."], bad: 2, why: "Most feeds try to hold your attention. Sometimes that matches what’s good for you, and sometimes it doesn’t." }] },

  { ask: "Would this prompt get you something useful the first time?", piles: ["Too vague", "Ready to send"], sort: [
      ["“Write something really good and detailed about World War II, please”", 0, "It’s polite and long, but good for whom, and about what?"],
      ["“List 3 causes of World War I for a 10th grade quiz”", 1, "It’s short, but it has a topic, a level and a length."],
      ["“You are a genius. Explain math.”", 0, "Flattery adds nothing. Which math?"],
      ["“I mix up mitosis and meiosis. Compare them in a table.”", 1, "It gives your problem and the format you want."],
      ["“Make my essay better”", 0, "Better could mean shorter, clearer or funnier."],
      ["“Point out two unclear sentences. Don’t rewrite them.”", 1, "It sets one task and one limit."]],
    quiz: [
      { q: "A chatbot gives you a quote, an author and a page number. What does that prove?", right: "Nothing until you find it in the book", wrong: ["It’s real, since it named the exact page", "It’s real if the author actually exists"], why: "Models can invent details that look exact. Real authors get fake quotes too." },
      { q: "You ask, “Are you sure?” and the chatbot changes its answer. What have you learned?", right: "Only that it changed its answer", wrong: ["The first answer was wrong", "The second answer was checked"], why: "It may switch just because you pushed. Check an outside source either way." },
      { q: "Your first prompt gave a decent answer that was too long. What’s the best next move?", right: "Ask for the same thing in 5 bullets", wrong: ["Start over with a completely new prompt", "Change the topic, tone and length at once"], why: "Change one thing at a time. You keep what worked and can see what made the difference." },
      { q: "“Explain photosynthesis to a 9th grader. Don’t use chemical formulas.” Pick every part this prompt has.", all: [["A goal", true], ["Context about the reader", true], ["A format, such as length or shape", false], ["A limit", true]], why: "It never says how long or in what shape. Adding “in 5 bullets” would complete it." },
      { q: "Tap the claim in this AI answer that is false.", spot: ["The Moon is about 384,000 km away.", "It pulls on the oceans, causing much of the tides.", "Its far side is always dark.", "It shines by reflecting sunlight."], bad: 2, why: "The far side gets sunlight too. We just never see it from Earth. One false line can hide among true ones." }] },

  { ask: "Is this an honest way to use AI?", piles: ["Not honest", "Honest"], sort: [
      ["Rewording an AI essay and handing it in as yours", 0, "New words, but the thinking still isn’t yours."],
      ["Using an AI title and saying so in a note", 1, "It’s a small use, and it’s disclosed."],
      ["Posting an AI photo of a real flood with no label", 0, "People could take it as news."],
      ["Making a voice clone of a friend who said yes", 1, "It’s their voice, and they agreed. Tell listeners too."],
      ["Writing “made by me” because you wrote the prompt", 0, "A prompt alone isn’t making the picture."],
      ["Listing the AI tool and what you changed", 1, "Now people can see both parts."]],
    quiz: [
      { q: "You type one prompt and get a stunning picture. In the U.S., can you usually copyright it?", right: "No, a prompt alone usually isn’t enough", wrong: ["Yes, because the prompt was your idea", "No, the AI company always owns it"], why: "Copyright needs human authorship. What you add yourself, like real editing, may be protected." },
      { q: "An AI image has perfect hands, clear text and correct shadows. What can you conclude?", right: "You still can’t tell from looks alone", wrong: ["It’s a real photo, since AI gets hands wrong", "It’s AI, since real photos are never perfect"], why: "Visual clues are fading as tools improve. Check where the image came from." },
      { q: "Which credit note tells a teacher the most?", right: "“AI suggested 5 topics. I picked one and wrote it.”", wrong: ["“Some AI tools may have been used in this work.”", "“Made with help from a popular AI chatbot app.”"], why: "A useful note says what the tool did and what you did." },
      { q: "Pick everything that needs someone’s permission.", all: [["Cloning a singer’s voice", true], ["Putting a classmate’s face in a video", true], ["Making a jingle in a general pop style", false], ["Using a living artist’s painting in your ad", true]], why: "Voices, faces and finished works belong to people. A broad style doesn’t, though copying one artist’s look can still be unfair." },
      { q: "Tap the sentence that gets generative AI wrong.", spot: ["It learns patterns from a huge set of works.", "Many image tools start from noise.", "It looks up a stored picture and edits it.", "Output can sometimes closely copy training work."], bad: 2, why: "It builds new output from learned patterns. It isn’t a search through saved pictures, even though near-copies can happen." }] },

  { ask: "Is this safe to type into a public chatbot?", piles: ["Keep it out", "Fine to share"], sort: [
      ["“I’m the only junior on the Maple High fencing team”", 0, "No name, but it points to exactly one person."],
      ["“I’m in high school and new to fencing”", 1, "That could be thousands of people."],
      ["A screenshot of a group chat, to ask what they meant", 0, "Those are other people’s words and names."],
      ["“How do I reply kindly when a friend cancels?”", 1, "Same help, and nobody is exposed."],
      ["Your lab report with your name and ID in the header", 0, "The report may be fine. The header isn’t."],
      ["Your lab report with the header removed", 1, "Check the file for names, then it’s fine."]],
    quiz: [
      { q: "You delete a chat with personal details in it. What’s true now?", right: "Copies may still exist on their servers", wrong: ["It’s gone, since deleting removes all data", "It’s safe, since only you could see it"], why: "Services can keep data for a while, and people may already have reviewed it. Leaving it out is safer." },
      { q: "A photo filter app asks for your camera, your photos and your contacts. What should you do?", right: "Allow the first two and refuse contacts", wrong: ["Allow all three, or the filters may break", "Refuse all three, since any access is unsafe"], why: "Ask what each feature really needs. Filters need pictures, not your friends’ phone numbers." },
      { q: "You turn off “use my chats for training.” What does that do?", right: "Affects new chats, maybe not old ones", wrong: ["Erases what it already learned from you", "Stops the company from storing your chats"], why: "Training and storage are often separate settings, and turning one off may not undo the past." },
      { q: "Pick everything that leaves a passive footprint.", all: [["Your phone sharing its location", true], ["Posting a comment", false], ["A site logging which device you use", true], ["An app timing how long you scroll", true]], why: "You typed the comment on purpose, so that’s active. The rest is collected without you typing it." },
      { q: "Tap the part that gives away the most.", spot: ["Help me plan my study week.", "I have three tests.", "I’m Jordan from Maple High, and my locker code is 4417.", "I study best in the morning."], bad: 2, why: "It gives a name, a school and a code at once. The plan works just as well without them." }] },

  { ask: "Is this a good check, or does it help the fake?", piles: ["Helps the fake", "Good check"], sort: [
      ["Sharing it with “not sure if this is real?”", 0, "People still see it, and many skip the question."],
      ["Searching for the same event on two news sites", 1, "If it happened, others should have it."],
      ["Trusting it because three friends posted it", 0, "They may all have copied one source."],
      ["Finding the full video a clip was cut from", 1, "The cut may have changed the meaning."],
      ["Zooming in and finding nothing strange", 0, "Good fakes can pass a close look."],
      ["Looking up who runs the account", 1, "Who is behind it tells you more than how it looks."]],
    quiz: [
      { q: "A video of a mayor looks flawless. Her office says it’s fake, and no news site has it. What’s the best call?", right: "Treat it as fake unless better evidence appears", wrong: ["Treat it as real, since you can’t find a flaw", "Share both sides so that people can decide"], why: "Evidence from outside the video beats how it looks. Sharing “both sides” still spreads it." },
      { q: "You tell a chatbot your essay is perfect, and it agrees. How do you get a more honest review?", right: "Ask for the three weakest points", wrong: ["Ask it to rate the essay out of 10", "Tell it that you really worked hard"], why: "Asking for weaknesses gives it something to look for. A score can still be flattery." },
      { q: "Your aunt shares a fake cure because she believes it. What is that?", right: "Misinformation, since she means no harm", wrong: ["Disinformation, since the claim is false", "Neither, since she believes it’s true"], why: "Both kinds are false. The difference is intent. Whoever made it up may have been spreading disinformation." },
      { q: "Pick every reply that sounds sycophantic.", all: [["“Great plan! You clearly know best.”", true], ["“Cramming is risky. Spread it over 3 days.”", false], ["“You’re right, I was wrong,” with no new evidence", true], ["“I see it differently, and here’s why.”", false]], why: "Sycophancy is agreeing to please you. Watch for praise or sudden agreement without a reason." },
      { q: "Tap the step where this student goes wrong.", spot: ["I saw a shocking clip.", "I opened a new tab to check it.", "The comments all said it was real, so I believed it.", "I looked for the original."], bad: 2, why: "Comments can come from fooled people or fake accounts. They aren’t a separate source." }] },

  { ask: "Will you learn from this, or skip the learning?", piles: ["Shortcut", "Helper"], sort: [
      ["Reading an AI summary twice before the test", 0, "It feels smooth, but you never had to remember anything."],
      ["Writing your own summary, then asking what you missed", 1, "You did the remembering first."],
      ["Asking for the answer, then making sure you get it", 0, "Following a solution is easier than finding one."],
      ["Asking for a similar problem to try yourself", 1, "You get practice, and the work stays yours."],
      ["Letting AI outline your essay before you’ve had an idea", 0, "Deciding what to say was the assignment."],
      ["Asking AI to argue against your outline", 1, "Your ideas come first, then they get tested."]],
    quiz: [
      { q: "Two students study for an hour. Ana rereads clear AI notes. Ben quizzes himself and gets a lot wrong. Who likely remembers more next week?", right: "Ben, because recalling strengthens memory", wrong: ["Ana, because she saw fewer mistakes", "Neither, because the time was the same"], why: "Pulling answers from memory works, even when it feels worse. Easy reading can fool you." },
      { q: "You’re stuck on 3x + 5 = 20. Which prompt keeps the learning with you?", right: "“What should I undo first, and why?”", wrong: ["“Show each step so I can follow it.”", "“Solve it, then explain your answer.”"], why: "The other two hand you the whole solution. A question about the first step leaves the rest to you." },
      { q: "Your history teacher allows AI for brainstorming. Your English teacher hasn’t said. What do you do in English?", right: "Ask before you use it", wrong: ["Use it for brainstorming only", "Use it, then disclose it"], why: "Rules differ by class. A note afterward doesn’t make up for breaking a rule you could have asked about." },
      { q: "Pick everything a good disclosure note needs.", all: [["What the tool did", true], ["How you checked it", true], ["Which part is your own", true], ["Why the tool is popular", false]], why: "The reader needs to know what was AI, what was checked and what was you." },
      { q: "Tap the moment this stops being study help.", spot: ["I tried the problem first.", "I asked for one hint.", "I asked it to write the rest so I could finish.", "I checked my answer in the book."], bad: 2, why: "The first hint kept the work with you. “Write the rest” handed it over." }] },

  { ask: "Your team built a study-card maker. Whose job is this?", piles: ["The tool", "A person"], sort: [
      ["Turning a page of notes into 10 draft cards", 0, "It’s fast at drafts, and you’ll check them."],
      ["Deciding if a card is fair to put on a test", 1, "That depends on what the class was taught."],
      ["Rewording a card three different ways", 0, "Cheap to try, and easy for you to judge."],
      ["Noticing that a card says something the notes don’t", 1, "The tool may not spot its own invention."],
      ["Sorting 200 cards by topic", 0, "It’s repetitive work, and mistakes are easy to fix."],
      ["Answering when a student says a card is wrong", 1, "Someone has to take responsibility."]],
    quiz: [
      { q: "Your card maker passes all 10 tests. All 10 used the same page of notes. What do you know?", right: "It works on that page, maybe not on others", wrong: ["It works, since 10 out of 10 is a perfect score", "Nothing, since tests can’t show if it works"], why: "Ten tests of the same thing are close to one test. Try messy, short and missing notes too." },
      { q: "You changed the prompt and the examples, and the score went from 6 to 9. Which change helped?", right: "You can’t tell, because you changed two things", wrong: ["The prompt, since it controls the output", "Both, since the score went up by three"], why: "One may have helped while the other hurt. Change one thing, then run the same tests." },
      { q: "Which prompt makes invented facts least likely?", right: "“Use only these notes. Say if something’s missing.”", wrong: ["“Use these notes and make the cards interesting.”", "“Be accurate, and please don’t make mistakes.”"], why: "It limits the source and gives the tool a way out. Asking it not to make mistakes doesn’t tell it how." },
      { q: "Pick every good edge case for a recycling photo sorter.", all: [["A crushed can in dim light", true], ["A clean bottle like the training photos", false], ["A cup made of paper and plastic", true], ["A photo with two items in it", true]], why: "Edge cases are odd or unclear. A photo just like the training set only shows what you already know." },
      { q: "Tap the step where the human left the loop.", spot: ["The tool wrote 20 cards.", "Sam read 5, and they looked fine.", "All 20 were posted without reading the rest.", "Sam listed the tool in the credits."], bad: 2, why: "Fifteen cards went out unchecked. A sample can guide you, but Sam approved cards nobody had read." }] }
];
