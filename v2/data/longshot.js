/* Long Shot questions: one round per lesson, in lesson order.
   Each prompt has five groups of answers. The first group is what most people
   would say (20 points); the last is the long shot (100 points).
   "main name|other spelling|another spelling" all count as the same answer.
   The groups are our own estimate of how common each answer is.            */

const TIERS = [20, 40, 60, 80, 100];

const ROUNDS = [
  // Lesson 1
  [
    { ask: "Name an app or feature that learned from examples", a: [
      ["spam filter|spam|junk mail filter", "face unlock|face id|facial recognition", "voice assistant|siri|alexa|google assistant", "chatbot|chatgpt|claude|gemini|copilot|chat gpt"],
      ["video recommendations|recommendations|tiktok|youtube|netflix|instagram|for you page|feed", "autocorrect|autocomplete|predictive text", "translation app|google translate|translate|translation|translator"],
      ["song recommendations|spotify|music recommendations", "image generator|ai art|midjourney|dall e", "photo search|photo grouping|google photos", "self-driving car|self driving|tesla autopilot|autopilot|waymo", "live captions|captions|speech to text|dictation|transcription"],
      ["fraud detection|fraud alert|credit card fraud", "arrival time estimate|eta|traffic prediction|google maps|map", "grammar checker|grammarly", "ad targeting|targeted ads|ads", "game bot|alphago"],
      ["handwriting recognition|check deposit|handwriting", "background blur|noise cancellation|noise removal", "plant or bird identifier|plant identifier|bird identifier|merlin|plant app", "medical scan reader|medical scan|cancer detection", "protein folding|alphafold"] ] },
    { ask: "Name something that follows fixed rules, with no learning", a: [
      ["calculator", "alarm clock|alarm", "timer|kitchen timer"],
      ["vending machine", "traffic light|stoplight", "microwave", "clock|watch"],
      ["light switch|lamp", "thermostat", "elevator", "washing machine|dishwasher|dryer", "remote control|tv remote"],
      ["password check|login|password", "spreadsheet formula|spreadsheet|excel", "automatic door", "parking meter", "stopwatch", "toaster"],
      ["barcode scanner", "tax formula|tax calculator", "sprinkler timer|sprinkler", "metronome", "combination lock|lock", "smoke detector|smoke alarm", "turnstile"] ] },
    { ask: "Name a game where a computer has beaten a top human", a: [
      ["chess", "go|alphago"],
      ["checkers|draughts", "Jeopardy!|jeopardy"],
      ["poker|texas holdem", "StarCraft|starcraft 2|starcraft ii"],
      ["Dota 2|dota", "Othello|reversi", "Scrabble", "backgammon"],
      ["shogi|japanese chess", "Gran Turismo", "Arimaa", "Connect Four|connect 4", "xiangqi|chinese chess"] ] },
    { ask: "Name a job where AI can help but a person must check", a: [
      ["doctor|nurse|radiologist|surgeon", "teacher|tutor|professor", "lawyer|attorney"],
      ["driver|truck driver|taxi driver", "writer|journalist|reporter|author|editor", "programmer|coder|software engineer|developer"],
      ["pilot", "artist|designer|graphic designer", "banker|loan officer", "translator|interpreter", "police officer|police|detective", "engineer"],
      ["judge", "pharmacist", "farmer", "accountant", "recruiter|hiring manager|hr", "scientist|researcher", "therapist|counselor"],
      ["archaeologist|historian", "air traffic controller", "weather forecaster|meteorologist|weatherman", "librarian", "veterinarian|vet", "chemist", "insurance adjuster|insurance agent", "architect", "security guard"] ] }
  ],
  // Lesson 2
  [
    { ask: "Name a word for something inside a neural network", a: [
      ["node|neuron", "layer"],
      ["weight", "hidden layer", "input layer|input", "output layer|output"],
      ["bias", "connection|edge|link", "parameter"],
      ["activation function|activation|relu|sigmoid|softmax", "matrix|matrices", "number|math"],
      ["embedding", "attention head|attention|transformer", "filter|kernel|convolution", "gradient|backpropagation", "dropout", "tensor", "logit"] ] },
    { ask: "Name a way training data can go wrong", a: [
      ["too few examples|not enough data|too small|not enough|small dataset|too little", "wrong labels|mislabeled|bad labels|incorrect labels", "biased data|bias|biased"],
      ["lopsided groups|unbalanced|imbalanced|lopsided|uneven", "missing values|missing data|incomplete|missing", "low quality|blurry|bad quality|noisy|noise"],
      ["duplicates|repeated|duplicate", "out of date|outdated|old data|old", "typos|errors|mistakes|typo", "irrelevant data|irrelevant"],
      ["accidental clues|same background|background", "outliers|outlier", "fake data|false data|made up", "wrong format|inconsistent"],
      ["data leakage|leakage|test data in training", "poisoned data|poisoning|sabotage|hacked", "wrong units|units", "world changed|drift", "stolen data|copyright|no permission", "unrepresentative sample|sampling"] ] },
    { ask: "Name a kind of data a model can train on", a: [
      ["pictures|images|photos|image|photo", "text|words|books|writing|articles"],
      ["audio|sound|music|speech|voice", "video|movies", "numbers|spreadsheet|table"],
      ["code|computer code", "weather records|weather|temperature", "medical scans|x ray|xray|mri|medical records", "faces"],
      ["location|gps|map", "clicks|likes|watch history|browsing history", "handwriting", "sensor readings|sensor", "prices|stock prices|sales"],
      ["DNA|genome|protein", "satellite images|satellite", "game moves|chess games", "heartbeats|ecg|heart rate|brain waves|eeg", "lidar|radar", "earthquake readings|seismic", "molecules|chemicals"] ] },
    { ask: "Name a programming language", a: [
      ["Python", "Java", "JavaScript|java script|js"],
      ["C++|cpp|c plus plus", "C", "C#|c sharp", "Scratch"],
      ["Swift", "Ruby", "PHP", "SQL", "TypeScript|ts", "Go|golang", "Rust", "Kotlin", "R"],
      ["Julia", "Lua", "Perl", "MATLAB", "Dart", "Scala", "Haskell", "assembly", "BASIC|visual basic", "Bash|shell"],
      ["COBOL", "Fortran", "Prolog", "Lisp|scheme|racket", "Ada", "Erlang", "Elixir", "Clojure", "OCaml", "Zig", "Smalltalk", "Pascal", "APL", "Logo", "Objective-C|objective c"] ] }
  ],
  // Lesson 3
  [
    { ask: "Name a group an online-only survey could miss", a: [
      ["people without internet|no internet|no wifi|offline", "older people|elderly|seniors|grandparents|old people"],
      ["rural communities|rural|countryside|farmers", "low-income families|poor|low income|poverty", "people without a computer|no phone|no computer|no device"],
      ["young children|kids|children|babies|toddlers", "people with disabilities|disabled|blind|deaf", "people who speak another language|non english|immigrants|other languages"],
      ["people without housing|homeless|unhoused", "people in prison|prisoners|inmates|prison", "busy workers|busy people|night shift", "people who can't read|illiterate"],
      ["sailors|military|deployed soldiers|soldiers|navy", "hospital patients|patients|sick people", "refugees", "Amish communities|amish|monks|nuns", "nomads|travelers|remote tribes|tribes", "people on a digital detox|people who avoid tech"] ] },
    { ask: "Name something a voice assistant might mishear", a: [
      ["an accent|accent", "a name|name", "mumbling|mumble"],
      ["background noise|noise|loud room", "whispering|whisper", "fast talking|talking fast|speed", "slang", "a small child|kids|child|baby"],
      ["another language|spanish|foreign language", "words that sound alike|homophones|homophone|rhymes", "a stutter|stutter|lisp|speech impediment"],
      ["singing|song", "place names|street names|city", "science or medical terms|medical|jargon|big words", "numbers|phone number", "acronyms|abbreviations"],
      ["a cough|cough|sneeze|hiccup", "sarcasm|joke", "the TV|tv|radio", "a full mouth|mouth full|eating", "a dialect|dialect", "two people at once|two people|multiple people", "a pet|dog|parrot"] ] },
    { ask: "Name a kind of chart or graph", a: [
      ["bar chart|bar graph|bar", "pie chart|pie graph|pie", "line graph|line chart|line"],
      ["scatter plot|scatter", "histogram", "pictograph|pictogram"],
      ["box plot|box and whisker|box", "dot plot|dot", "stem-and-leaf plot|stem and leaf", "area chart|area", "bubble chart|bubble"],
      ["heat map|heatmap", "tree map|treemap", "radar chart|radar|spider chart", "donut chart|doughnut|donut", "Gantt chart|gantt", "flow chart|flowchart", "Venn diagram|venn"],
      ["violin plot|violin", "Sankey diagram|sankey", "candlestick chart|candlestick", "waterfall chart|waterfall", "funnel chart|funnel", "sunburst", "choropleth map|choropleth", "network graph|network", "ridgeline plot|ridgeline"] ] },
    { ask: "Name something to check before trusting a dataset", a: [
      ["the source|source|where it came from", "the date|date|how old|age", "the size|size|how many|amount"],
      ["who made it|author|creator", "the labels|label|labels", "missing values|missing data|missing|blanks", "accuracy|errors|mistakes"],
      ["who is represented|balance|representation|diversity|bias", "duplicates|duplicate", "outliers|outlier"],
      ["how it was collected|method|collection", "permission|license|copyright", "consent|privacy|personal information", "units|unit"],
      ["who paid for it|funding|sponsor", "documentation|datasheet|readme", "who labeled it|labelers", "the error rate|error rate", "past uses|who else used it|reviews", "file format|format", "sampling method|sampling"] ] }
  ],
  // Lesson 4
  [
    { ask: "Name a signal a feed uses to learn about you", a: [
      ["likes|like|hearts", "clicks|click|taps", "watch time|views|how long you watch|time spent"],
      ["shares|share|reposts", "comments|comment", "follows|follow|subscriptions|who you follow", "searches|search|search history"],
      ["skips|skip|scrolling past", "saves|save|bookmarks|favorites", "replays|rewatch|replay", "location"],
      ["pauses while scrolling|pause|scroll speed", "time of day|time", "device type|device|phone", "not interested taps|not interested|hide|dislike|block", "age|gender"],
      ["profile visits|profile", "contacts|friends list|friends", "sound on or off|sound|volume|mute", "screenshots|screenshot", "language", "purchases|shopping", "downloads|download", "direct messages|links sent|dms"] ] },
    { ask: "Name an app or site with a recommendation feed", a: [
      ["TikTok|tik tok", "YouTube|youtube shorts", "Instagram|insta|reels"],
      ["Netflix", "Spotify", "Snapchat|snap", "X|twitter", "Facebook"],
      ["Amazon", "Pinterest", "Reddit", "Twitch"],
      ["Hulu|disney plus|disney|max|hbo", "LinkedIn", "Apple Music|soundcloud|pandora", "Google News|news|apple news", "Steam", "Roblox", "Threads", "Tumblr"],
      ["Goodreads", "Etsy|ebay|depop|shein", "Letterboxd", "Bluesky", "Substack|medium", "Yelp|tripadvisor", "DoorDash|uber eats", "Quora", "Wattpad", "Airbnb", "Strava"] ] },
    { ask: "Name a way to step outside an echo chamber", a: [
      ["follow different people|follow new people|new people", "search for other views|search|look it up|research", "talk to people|talk to someone|conversation"],
      ["read the news|news|newspaper", "take a break|log off|less screen time|delete the app|go outside", "tap not interested|not interested"],
      ["clear your history|clear history|reset", "read a book|book|library", "ask a teacher or parent|ask a teacher|ask a parent|parents", "use a new account|new account|incognito"],
      ["listen to a podcast|podcast", "join a club|club|volunteer", "travel", "read news from another country|international news|foreign news", "compare feeds with a friend|swap phones|compare"],
      ["turn off personalization|turn off autoplay|personalization", "switch to newest first|chronological", "join a debate|debate", "watch a documentary|documentary", "visit a museum|museum", "learn a language|language", "go to a town meeting|town hall|community event"] ] },
    { ask: "Name a data structure", a: [
      ["array|list"],
      ["stack", "queue", "dictionary|hash map|hash table|map|hashmap|hashtable"],
      ["tree|binary tree|binary search tree|bst", "linked list|linkedlist", "graph", "set"],
      ["heap|priority queue", "tuple", "matrix|2d array", "string", "struct|object|record", "table"],
      ["trie|prefix tree", "bloom filter", "deque|double ended queue", "red-black tree|red black tree|avl tree|avl", "B-tree|b tree", "skip list", "ring buffer|circular buffer", "adjacency list|adjacency matrix", "segment tree", "union-find|disjoint set|union find"] ] }
  ],
  // Lesson 5
  [
    { ask: "Name something you can add to make a prompt better", a: [
      ["context|background", "details|detail|specifics|be specific", "a goal|goal|task|purpose"],
      ["an example|example", "a length|length|word count|word limit", "a format|format|bullet points|table", "the audience|audience|grade level|age"],
      ["a tone|tone|style", "a role|role|persona|act as", "limits|constraints|rules|limit"],
      ["step by step|steps|step", "a request for sources|sources|citations", "what you already know|what i know|prior knowledge", "what to avoid|avoid|do not"],
      ["a request for questions|ask me questions|clarifying questions|questions", "a rubric|rubric", "your own notes|notes", "a language|language", "a deadline|deadline|time", "what success looks like|success criteria", "a counterargument|other side", "your first draft|draft"] ] },
    { ask: "Name a kind of claim you should always verify", a: [
      ["dates|date", "numbers|statistics|stats|percentages|data", "names|name|people"],
      ["quotes|quote", "sources|citations|links|source", "historical facts|history"],
      ["health advice|medical|health|medicine", "math answers|math|calculations", "news|current events|breaking news", "science facts|science"],
      ["legal advice|legal|law|laws", "book titles|book|author", "prices|price|cost", "code", "places|locations|geography|distances"],
      ["court cases|court case", "medicine doses|dosage|dose", "phone numbers|addresses|phone number|address", "translations|translation", "study results|studies|study|research", "word origins|definitions|definition", "records|world record", "recipes|cooking temperature|allergy"] ] },
    { ask: "Name somewhere you can check a fact", a: [
      ["a textbook|textbook|book", "a teacher|teacher", "Wikipedia", "a search engine|google|search|internet"],
      ["a library|library|librarian", "a news site|news|newspaper", "an encyclopedia|encyclopedia|britannica", "a dictionary|dictionary"],
      ["a journal|google scholar|journal|scientific paper|study", "a government site|government|.gov|gov", "an expert|expert|professor|doctor|scientist"],
      ["a fact-checking site|snopes|politifact|fact checker|fact check", "a museum|museum", "a primary source|primary source|original source", "an almanac|almanac", "a university site|university|.edu|edu"],
      ["census data|census", "NASA|noaa|cdc|who|usgs", "a research database|jstor|database|pubmed", "an archive|archive|archives|internet archive", "an atlas|atlas|map", "court records|court record", "an interview|interview|eyewitness"] ] },
    { ask: "Name a chatbot or AI assistant, past or present", a: [
      ["ChatGPT|chat gpt|gpt", "Siri", "Alexa"],
      ["Gemini|bard", "Claude", "Copilot|bing chat", "Google Assistant|google home"],
      ["Grok", "Cortana", "Perplexity", "Meta AI|meta", "DeepSeek|deep seek", "Bixby", "My AI|snapchat ai"],
      ["Character.AI|character ai", "Llama", "Le Chat|mistral", "Cleverbot", "Qwen", "Poe", "Khanmigo", "Kimi", "Pi"],
      ["ELIZA", "SmarterChild|smarter child", "Tay", "PARRY", "A.L.I.C.E.|alice", "Jabberwacky", "Watson|ibm watson", "Clippy", "Replika", "Dr. Sbaitso|dr sbaitso"] ] }
  ],
  // Lesson 6
  [
    { ask: "Name something generative AI can make", a: [
      ["pictures|images|art|image|photo|drawing", "text|essays|essay|writing", "music|songs|song", "video|movies|movie"],
      ["code|programs", "poems|poem|poetry", "voices|voice|speech", "stories|story|book"],
      ["logos|logo", "3D models|3d model", "recipes|recipe", "memes|meme", "slides|presentation|slideshow", "games|game"],
      ["sound effects|sound effect", "scripts|script|dialogue", "quizzes|quiz|flashcards", "websites|website|app", "subtitles|captions|translation", "animations|animation|cartoon", "jokes|joke"],
      ["protein designs|protein|drug|medicine", "floor plans|floor plan|building", "fonts|font", "practice data|synthetic data|fake data", "textures|wallpaper|pattern", "sheet music", "maps|map", "game levels|level", "tattoo designs|tattoo", "molecules|molecule|materials"] ] },
    { ask: "Name a clue that a picture might be AI-made", a: [
      ["hands|fingers|hand|finger", "garbled text|text|lettering|words|letters", "eyes|face|faces"],
      ["shadows|lighting|shadow|light", "the background|background", "skin that is too smooth|skin|too smooth|too perfect", "teeth|smile"],
      ["reflections|reflection|mirror", "hair", "extra limbs|limbs|arms|legs|extra arms", "repeated patterns|pattern|repetition", "jewelry|earrings"],
      ["no source|source|who posted it", "objects melting together|melting|merging|blending", "strange perspective|perspective|proportions|size", "clothing details|clothes|clothing|buttons", "too much symmetry|symmetry|symmetrical"],
      ["a label or watermark|watermark|label", "metadata|content credentials", "a clock face|clock|watch", "glasses|glasses frames", "impossible buildings|stairs|architecture|windows", "wrong plants or animals|plants|animals", "no other photos of it|reverse image search"] ] },
    { ask: "Name something to credit or disclose in a project", a: [
      ["AI tools|ai|chatgpt|ai use", "images|pictures|photos|image", "quotes|quote", "sources|source|facts"],
      ["music|song", "websites|website", "books|articles|book|article", "video clips|video|videos"],
      ["ideas|idea", "teammates|partner|group members|friends", "borrowed code|code", "data|statistics|dataset", "fonts|font"],
      ["templates|template", "icons|icon|logo|clip art", "translations|translation", "interviews|interview", "editing help|grammar help|editing|grammarly", "charts|graph|diagram"],
      ["your prompts|prompts|prompt", "sound effects|sound effect", "voice actors|voice|cloned voice", "open-source libraries|library|open source|software", "3D models|3d model", "maps|map", "lyrics", "funding|sponsor"] ] },
    { ask: "Name a file extension", a: [
      ["pdf", "jpg|jpeg", "png", "mp3", "mp4", "docx|doc"],
      ["gif", "txt", "zip", "pptx|ppt", "csv", "xlsx|xls"],
      ["html|htm", "wav", "mov", "svg", "py", "exe", "css", "js"],
      ["json", "xml", "webp", "psd", "java", "heic", "md", "avi", "epub", "cpp|c", "apk", "dmg"],
      ["flac", "stl", "obj", "ogg", "tiff|tif", "iso", "dll", "bmp", "mid|midi", "woff|woff2", "tar|gz", "sqlite|db", "yaml|yml", "ttf|otf", "ipynb", "log", "bat", "rtf"] ] }
  ],
  // Lesson 7
  [
    { ask: "Name something you should never type into a public chatbot", a: [
      ["your password|password|passwords", "your address|address|where i live|home address", "your Social Security number|social security|ssn", "your phone number|phone number"],
      ["credit card details|credit card|bank|bank account|card number", "your full name|name|full name", "your birthday|birthday|date of birth", "your email|email", "your school|school"],
      ["health information|medical|health", "someone else's secrets|secret|friend secret|gossip|other people", "your location|location", "private photos|photo|photos|picture"],
      ["your grades|grades", "your student ID|student id|id number", "passport or license|passport|driver license|license", "family problems|family", "a PIN or security code|pin|code|security code|verification code"],
      ["company or team secrets|company|confidential|work documents", "an API key|api key|token", "insurance details|insurance", "your license plate|license plate", "Wi-Fi password|wifi password|alarm code|wifi", "your username|username", "your daily routine|schedule|vacation dates|travel plans", "fingerprints|fingerprint|biometrics"] ] },
    { ask: "Name a permission a phone app can ask for", a: [
      ["camera", "location|gps", "microphone|mic"],
      ["photos|photo|gallery", "contacts", "notifications|notification"],
      ["Bluetooth", "calendar", "files|storage"],
      ["health data|health", "motion|fitness|physical activity|steps", "tracking across apps|tracking|track", "text messages|sms|messages", "phone calls|call|phone", "reminders|reminder", "local network|network|wifi"],
      ["NFC", "screen recording", "accessibility", "background refresh|background activity|run in background", "display over other apps|overlay", "face or fingerprint unlock|face id|fingerprint|biometrics", "smart home|homekit|home", "clipboard|paste", "speech recognition", "body sensors|sensor|heart rate", "alarms|alarm"] ] },
    { ask: "Name a way to make an account safer", a: [
      ["a strong password|strong password|long password|password", "two-factor login|2fa|two factor|two factor authentication|mfa|two step verification"],
      ["keep your password secret|dont share password|do not share password", "change your password|change password", "a different password for each account|different password|unique password", "make it private|private|private account"],
      ["a password manager|password manager", "log out|sign out|logout", "update your apps|update|updates", "ignore strange links|dont click links|avoid phishing"],
      ["a passkey|passkey", "fingerprint or face unlock|fingerprint|face id|biometrics", "a security key|security key|yubikey", "a recovery email|recovery email|recovery phone", "login alerts|alert|login notification", "review app permissions|permissions|check permissions"],
      ["delete old accounts|delete account|old accounts", "check for breaches|have i been pwned|breach", "an authenticator app|authenticator", "save backup codes|backup codes", "avoid public Wi-Fi|public wifi|vpn", "made-up security answers|security questions", "check logged-in devices|devices|active sessions", "disconnect linked apps|linked apps|third party apps"] ] },
    { ask: "Name a cyberattack or online scam", a: [
      ["phishing", "a virus|virus", "malware"],
      ["ransomware", "a Trojan|trojan|trojan horse", "password guessing|brute force|password cracking", "identity theft", "a worm|worm", "spam"],
      ["DDoS|dos|denial of service", "spyware", "catfishing|romance scam", "a fake giveaway|giveaway|gift card scam|lottery scam", "a fake store|fake website"],
      ["SQL injection", "smishing|text scam", "a keylogger|keylogger", "adware", "man in the middle", "a botnet|botnet", "social engineering|impersonation", "vishing|phone scam"],
      ["a zero-day|zero day", "cross-site scripting|xss", "credential stuffing", "SIM swapping|sim swap", "prompt injection", "a rootkit|rootkit", "quishing|qr code scam", "typosquatting", "an evil twin|evil twin", "whaling", "a deepfake scam|deepfake", "a supply chain attack|supply chain", "a logic bomb|logic bomb"] ] }
  ],
  // Lesson 8
  [
    { ask: "Name something that can be faked with AI", a: [
      ["a photo|photo|picture|image", "a video|video", "a voice|voice", "a face|face"],
      ["a news story|news|article", "a review|review", "a phone call|phone call|call", "a celebrity|celebrity|person"],
      ["homework|essay", "a social media profile|social media|profile|account|bot", "a screenshot|screenshot|text message", "a song|song|music"],
      ["an ID or document|id|document|passport", "an email|email", "a receipt|receipt|invoice", "a signature|signature", "art|painting", "a website|website"],
      ["a medical scan|x ray|xray|medical", "a live video call|video call|zoom", "handwriting", "court evidence|evidence|security footage", "a podcast|podcast|interview", "a research paper|research|study", "a historical photo|historical", "a fingerprint|fingerprint", "a satellite image|satellite|map", "a job applicant|resume"] ] },
    { ask: "Name a clue that a video might be altered", a: [
      ["lips out of sync|lips|mouth|lip sync", "the eyes|eyes|blinking", "the voice|voice|audio|sound"],
      ["lighting|shadows|shadow", "blur|blurry|glitch|glitches|pixels", "hands|fingers", "edges of the face|face|edges|expression"],
      ["the background|background", "hair", "teeth", "stiff movement|movement|motion|jerky", "skin|skin tone"],
      ["reflections|reflection", "no original source|source|account", "strange captions|captions|text", "no breathing|breathing", "jewelry|earrings|glasses"],
      ["ears|ear", "metadata", "an AI label|label|watermark", "side view of the head|head turn|profile|neck", "clothes that change|clothes|clothing", "sudden cuts|cuts|edits", "objects that vanish|objects|disappear", "wrong weather or place|weather|location", "out of character|character"] ] },
    { ask: "Name something to check before sharing a post", a: [
      ["the source|source|where it came from", "the date|date", "if it is true|true|facts|accuracy|fact", "who posted it|author|poster|account"],
      ["other news sites|news|other sources", "the comments|comment|comments", "the photo|photo|picture|image", "the link|link", "the full article|article|headline|read it"],
      ["a reverse image search|reverse image search", "the account's history|account age|profile|history", "whether it is a joke|satire|joke", "evidence|proof"],
      ["the original video|original|original clip", "the location|location", "who benefits|motive|bias|agenda", "a fact-checking site|fact checker|snopes|fact check", "the quotes|quote|quotes"],
      ["permission from people in it|permission|consent|privacy", "the web address|url|spelling", "who paid for it|sponsor|ad|funding", "how it makes you feel|feelings|emotion|anger", "the missing context|context", "who it could hurt|harm|hurt", "whether it is AI-made|ai label|ai"] ] },
    { ask: "Name a famous person in computing", a: [
      ["Bill Gates", "Steve Jobs", "Elon Musk", "Mark Zuckerberg|zuckerberg", "Alan Turing|turing"],
      ["Ada Lovelace|lovelace", "Sam Altman|altman", "Grace Hopper|hopper", "Jeff Bezos|bezos"],
      ["Tim Berners-Lee|berners lee", "Linus Torvalds|torvalds", "Steve Wozniak|wozniak", "Charles Babbage|babbage", "Katherine Johnson", "Larry Page", "Sergey Brin"],
      ["Geoffrey Hinton|hinton", "Fei-Fei Li|fei fei li", "Tim Cook", "Margaret Hamilton", "Jensen Huang", "Satya Nadella|nadella", "Demis Hassabis|hassabis", "John von Neumann|von neumann", "Guido van Rossum|van rossum"],
      ["Dennis Ritchie|ritchie", "Ken Thompson", "Donald Knuth|knuth", "Edsger Dijkstra|dijkstra", "Claude Shannon|shannon", "Hedy Lamarr|lamarr", "Barbara Liskov|liskov", "Vint Cerf|cerf", "John McCarthy", "Radia Perlman|perlman", "James Gosling|gosling", "Marvin Minsky|minsky", "Yann LeCun|lecun", "Yoshua Bengio|bengio", "Dorothy Vaughan", "Annie Easley|easley", "Konrad Zuse|zuse", "Joy Buolamwini|buolamwini", "Karen Spärck Jones|sparck jones"] ] }
  ],
  // Lesson 9
  [
    { ask: "Name a way AI can help you study without doing it for you", a: [
      ["quiz you|quiz|quizzes|test me", "explain a topic|explain|explanation", "make flashcards|flashcards|flashcard"],
      ["give practice problems|practice problems|practice", "brainstorm|ideas|brainstorming", "make an outline|outline", "summarize your notes|summarize|summary"],
      ["plan a schedule|schedule|study plan|plan", "give an analogy|analogy", "check your work|check|feedback", "give a hint|hint|hints"],
      ["make up a memory trick|mnemonic", "language practice|conversation practice|translate", "argue the other side|debate", "give examples|example", "simplify a reading|simplify"],
      ["let you teach it|teach it|teach back", "find gaps in what you know|gaps|weak spots", "practice an interview|interview", "read aloud|text to speech", "build a timeline|timeline", "turn a rubric into a checklist|rubric|checklist", "play a historical figure|role play", "sort your notes|organize notes|organize"] ] },
    { ask: "Name a shortcut that skips the learning", a: [
      ["having AI write your essay|write my essay|write essay|essay", "copying answers|copy|copying|cheating", "having AI do your homework|do my homework|homework|answers"],
      ["using AI on a test|test|quiz|exam", "having AI solve the math|math|solve", "swapping words to hide copying|paraphrase|plagiarism|reword"],
      ["reading only a summary|summary|sparknotes|not reading", "having AI write your code|code|coding", "having AI write the lab report|lab report", "having AI write a discussion post|discussion post"],
      ["having AI do your translation|translate|translation|language homework", "inventing sources|fake sources|fake citations", "having AI make your slides|slides|presentation", "having AI write your speech|speech"],
      ["having AI write a personal statement|personal statement|college essay", "faking a reading log|journal|reading log|reflection", "inventing lab data|fake data|lab data", "having AI do a peer review|peer review", "handing in AI art as yours|art|drawing", "skipping the notes|notes"] ] },
    { ask: "Name a way to remember something better", a: [
      ["flashcards|flashcard", "take notes|notes|write it down", "repeat it|repetition|practice|review", "quiz yourself|quiz|test yourself"],
      ["get enough sleep|sleep", "read it aloud|read aloud|say it out loud", "spread it over days|spacing|spaced repetition", "teach someone|teach|explain it"],
      ["an acronym or mnemonic|mnemonic|acronym", "make a song or rhyme|song|rhyme", "draw it|draw|diagram|picture", "a study group|study group|study with friends"],
      ["a mind map|mind map|concept map", "take a practice test|practice test", "group it into chunks|chunking|chunk", "write by hand|handwriting", "exercise", "put the phone away|no distractions|focus"],
      ["a memory palace|memory palace|method of loci", "mix up topics|interleaving|mix subjects", "turn it into a story|story", "compare it to something you know|analogy|connect it", "study in a new place|change location|new place", "use color|color code|highlight", "guess before you learn|pretest", "act it out|act|gesture"] ] },
    { ask: "Name a word you might see in Python code", a: [
      ["print", "if", "for", "def", "else"],
      ["while", "return", "import", "input", "elif", "range", "True", "False", "int"],
      ["class", "len", "str|string", "list", "and", "or", "not", "in", "break", "float"],
      ["try", "except", "with", "from", "append", "continue", "pass", "lambda", "None", "dict", "self", "open", "sum", "max", "min"],
      ["yield", "finally", "global", "nonlocal", "async", "await", "raise", "assert", "del", "enumerate", "zip", "match", "isinstance", "super", "is", "as", "bool", "set", "tuple", "sorted", "map", "filter"] ] }
  ],
  // Lesson 10
  [
    { ask: "Name a step in building a project", a: [
      ["plan it|plan|planning", "test it|test|testing", "build it|build|code|make it|create"],
      ["design it|design", "fix bugs|fix|debug|debugging", "share it|share|present|presentation", "research", "brainstorm|idea|ideas"],
      ["get feedback|feedback", "make a prototype|prototype", "collect data|data|gather materials", "sketch it|sketch|draw|wireframe"],
      ["test again|retest", "write instructions|document|documentation", "watch someone use it|user testing|user test", "train the model|train", "define the problem|problem|goal", "launch it|launch|deploy|publish", "set a deadline|deadline|schedule"],
      ["try edge cases|edge cases|edge case", "save versions|version control|git|commit|backup", "keep it updated|maintain|maintenance|update", "look back on it|reflect|reflection", "review the code|code review|peer review", "credit sources|credit|citations", "list what could go wrong|risk", "decide what to leave out|scope", "split up the work|assign roles|roles"] ] },
    { ask: "Name an odd test that could fool a photo classifier", a: [
      ["bad lighting|dark|lighting|too bright", "a blurry photo|blurry|blur", "turn it upside down|upside down|rotate|sideways|turn"],
      ["cover half of it|cover|covered|half hidden|hidden", "change the background|background|different background", "show nothing|empty|nothing|blank", "show two things at once|two objects|both|two"],
      ["hold it far away|far|far away", "hold it too close|close|zoom|close up", "a different color|color|wrong color", "a drawing of it|drawing|cartoon|sketch", "something it never saw|new object|random object|different object"],
      ["a toy version|toy|fake", "a mirror|mirror|reflection", "a photo of a photo|screen|photo of a photo", "a shadow|shadow|shadows", "a broken one|broken|cut in half|squished", "glare|flash"],
      ["something see-through|transparent|clear|glass", "camouflage|same color as background", "a black-and-white photo|black and white|filter", "a costume|costume|disguise", "a sticker on it|sticker", "make it wet|wet|water|dirty", "a tiny one|tiny|giant|miniature", "keep it moving|moving|motion|spin", "write the wrong word on it|label|wrong word"] ] },
    { ask: "Name a decision a person should make, not AI", a: [
      ["grades|grading", "medical treatment|surgery|medical|health", "a court verdict|court|jail|guilty|prison|verdict", "using weapons|war|weapons|military"],
      ["who gets hired|hiring|hire|job|firing", "college admissions|college|admissions", "how to vote|voting|vote|president|election", "who gets a loan|loan|money", "friends and relationships|friends|relationship|marriage|dating"],
      ["what the law says|laws|law", "how to raise a child|parenting|raising kids|children", "your career|career", "school punishments|punishment|suspension|discipline", "religious beliefs|religion|faith", "right and wrong|morals|ethics"],
      ["adoption", "end-of-life care|end of life|life support", "calling an emergency|emergency|evacuation", "what you believe|beliefs|opinion", "what art means|art", "arresting someone|arrest"],
      ["who gets an organ|organ transplant|transplant|organ", "an apology|apology|apologize|forgiveness", "naming a baby|baby name|name", "parole", "closing a school|school closing", "a pet's care|pet", "what to teach|curriculum", "a jury pick|jury", "how to grieve|funeral|eulogy", "a treaty|treaty|peace"] ] },
    { ask: "Name a bug or error a programmer might hit", a: [
      ["syntax error|syntax", "a typo|typo|spelling|misspelled", "infinite loop|endless loop"],
      ["missing semicolon|semicolon", "a crash|crash", "logic error|logic", "missing bracket|bracket|parenthesis|missing parenthesis", "runtime error|runtime"],
      ["index out of range|index error|out of bounds|index", "divide by zero|division by zero|zero division", "undefined variable|name error|undefined", "type error|wrong type", "indentation error|indentation|indent", "file not found"],
      ["null pointer|null|null reference|none type", "stack overflow|recursion", "off-by-one error|off by one", "memory leak", "key error|missing key", "404|404 error|page not found|broken link", "compile error|compiler error"],
      ["race condition", "deadlock", "segmentation fault|segfault|seg fault", "merge conflict", "rounding error|floating point", "integer overflow|overflow", "a timeout|timeout|time out", "permission denied|permission", "missing dependency|dependency|module not found|import error", "time zone bug|time zone|timezone", "bad characters|unicode|encoding", "CORS error|cors"] ] }
  ]
];
