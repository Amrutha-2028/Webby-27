/* Everything the lesson plan shows. Edit text here; no other file needs to change.

   To add finished slides to a lesson:
     1. Save them as slides/lesson-1/01.png, 02.png ... 10.png
     2. Set that lesson's  slidesReady: true
   To add a video: save it as videos/lesson-8.mp4, with a still from it as videos/lesson-8.jpg,
   and set that lesson's  video: "videos/lesson-8.mp4"  */

const SITE = { name: "MindWire" }; // working title from the team's name list

const UNITS = [
  {
    title: "AI Basics & Pattern Learning",
    badge: "Pattern Spotter",
    blurb: "Find out what AI is really doing when it makes a guess, and how it learned to make it.",
    lessons: [
      {
        title: "What AI Actually Does (and Doesn’t)",
        learn: "Tell rules from learning, and spot hype before you believe it.",
        slides: ["What AI Actually Does (and Doesn’t)", "Where Have You Met AI Today?", "Rules vs. Learning", "Sort It: Rule or Learned?", "Narrow AI: One Job at a Time", "Predictive vs. Generative AI", "Pattern Matching Is Not Human Thinking", "AI Doing Real Good", "Spot the Hype", "Exit Ticket"],
        slidesReady: false, video: "videos/lesson-1.mp4"
      },
      {
        title: "Training on Examples",
        learn: "See how examples, labels and a neural network turn into a prediction.",
        slides: ["Training on Examples", "Learning From Examples", "Data, Features and Labels", "Predict the Mystery Fruit", "Inside a Neural Network", "Build Your Own Image Classifier", "Break Your Model", "Why Did It Fail?", "Go Deeper: Three Ways to Learn", "Go Deeper: Is Accuracy Enough?"],
        slidesReady: false, video: "videos/lesson-2.mp4"
      }
    ]
  },
  {
    title: "Data, Feeds & Everyday Influence",
    badge: "Data Detective",
    blurb: "Look at where the data comes from, who it leaves out, and how your feed uses yours.",
    lessons: [
      {
        title: "Data Quality and Hidden Bias",
        learn: "Audit a dataset and ask who is missing from it.",
        slides: ["Data Quality and Hidden Bias", "Garbage In, Garbage Out", "Who Is Missing?", "Labels Are Human Choices", "When Bias Hits Real Life", "Audit the Dataset", "Lopsided vs. Balanced", "Charts Can Reveal Bias", "The 3-Question Fairness Check", "You Be the Auditor"],
        slidesReady: false, video: "videos/lesson-3.mp4"
      },
      {
        title: "Recommendation Feeds & Echo Chambers",
        learn: "Work out why you saw that post, and how to widen what you see.",
        slides: ["Recommendation Feeds & Echo Chambers", "Why Did I See That?", "Signals You Send", "Predict, Show, Learn, Repeat", "Feed Simulator: Round 1", "Feed Simulator: Round 2", "Echo Chambers", "Compare Two Profiles", "Take Back Some Control", "Exit Ticket"],
        slidesReady: false, video: "videos/lesson-4.mp4"
      }
    ]
  },
  {
    title: "Prompting, Text & Creative Media",
    badge: "Prompt Builder",
    blurb: "Ask for what you need, check what comes back, and give credit for what you make.",
    lessons: [
      {
        title: "Writing Better Prompts & Checking Facts",
        learn: "Build a prompt with a goal, context, format and limits, then verify the answer.",
        slides: ["Writing Better Prompts & Checking Facts", "What Is a Prompt?", "Vague vs. Structured", "Four Parts of a Strong Prompt", "Prompt Builder", "Follow Up and Refine", "Why Models Make Things Up", "Verify Before You Trust", "Find the Error", "Exit Ticket"],
        slidesReady: false, video: "videos/lesson-5.mp4"
      },
      {
        title: "AI in Writing, Art, Music & Video",
        learn: "See how generative tools remix patterns, and label your work honestly.",
        slides: ["AI in Writing, Art, Music & Video", "Meet Generative AI", "Remixing Patterns", "Spot the Pattern", "Sound and Video", "Idea Generator", "Who Owns It?", "Originality and Respect", "Label and Credit", "Create and Disclose"],
        slidesReady: false, video: "videos/lesson-6.mp4"
      }
    ]
  },
  {
    title: "Privacy, Trust & Real-World Risks",
    badge: "Firewall Builder",
    blurb: "Keep your details to yourself and question the clip, the claim and the compliment.",
    lessons: [
      {
        title: "Privacy, Accounts & Digital Footprints",
        learn: "Know what a prompt gives away, and strip it out before you send.",
        slides: ["Privacy, Accounts & Digital Footprints", "Your Digital Footprint", "What Happens to a Prompt?", "Accounts and Permissions", "The Trade-off", "Practice Privacy Page", "Clean This Prompt", "Never-Share List", "If You Already Shared It", "Exit Ticket"],
        slidesReady: false, video: "videos/lesson-7.mp4"
      },
      {
        title: "Deepfakes, Misinformation & Sycophancy",
        learn: "Read laterally, and push back when a chatbot only agrees with you.",
        slides: ["Deepfakes, Misinformation & Sycophancy", "What Is Synthetic Media?", "How False Things Spread", "Real or Altered?", "Read Laterally", "Never Make or Share These", "The Agreeable Chatbot", "Spot the Flattery", "Pushback Questions", "Exit Ticket"],
        slidesReady: false, video: ""
      }
    ]
  },
  {
    title: "Smart Study Habits & Mini-Projects",
    badge: "Locked In",
    blurb: "Use AI to learn more instead of skipping the learning, then build something small.",
    lessons: [
      {
        title: "Study Helper vs. Shortcut",
        learn: "Ask for hints instead of answers, and write a clear disclosure note.",
        slides: ["Study Helper vs. Shortcut", "Helper or Shortcut?", "Why Effort Matters", "Sort These Uses", "Notes to Quiz", "Analogy and Outline", "Ask for Hints, Not Answers", "Know the Rules", "Write Your Disclosure Note", "My Study Contract"],
        slidesReady: false, video: ""
      },
      {
        title: "Build & Review a Mini AI Workflow",
        learn: "Build one small helper, test it hard, fix it and explain it.",
        slides: ["Build & Review a Mini AI Workflow", "Your Mission", "Pick a Project", "Plan It", "Build a Prompt Workflow", "Or Build a Classifier", "Test It Hard", "Fix and Retest", "Human-in-the-Loop Checklist", "Share and Reflect"],
        slidesReady: false, video: ""
      }
    ]
  }
];
