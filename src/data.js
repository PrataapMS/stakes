// Static game data: slots, copy tables, badge and sticker definitions.
// Nothing here reads or writes state; it is safe to import from anywhere.

export const SLOTS = [
  ["11:00", "what am I avoiding by doing what I am doing right now?"],
  ["13:30", "if someone filmed my last two hours, what would they say I want?"],
  ["15:15", "am I walking toward the good ending or the bad one?"],
  ["17:00", "what am I pretending does not matter?"],
  ["19:30", "what did I do today to protect my old identity rather than because I wanted to?"],
  ["21:00", "when did I feel most alive today, and when most dead?"],
];
export const TITLES = [
  "NPC",
  "side character",
  "noticer",
  "locked in",
  "main character",
  "aura farmer",
  "lore keeper",
  "final boss",
  "mythic",
];
export const EXC = [
  ["m", "what dull dissatisfaction have I learned to live with?"],
  ["m", "which three complaints have I repeated most this past year?"],
  [
    "m",
    "for each complaint: judging only by my behaviour, what would an observer say I actually want?",
  ],
  ["m", "what truth about my life would I hate to admit to someone I respect?"],
  [
    "m",
    "if nothing changes for five years, describe an ordinary Tuesday. where am I, what am I doing, how do I feel?",
  ],
  ["m", "same, ten years out. what did I miss, and who stopped expecting more from me?"],
  ["m", "at the end of my life, what did playing it safe cost me?"],
  [
    "m",
    "who already lives the future I fear, or the one I want? how do I feel about becoming them?",
  ],
  ["m", "which identity would I have to give up, and what would that cost me socially?"],
  ["m", "what is the most embarrassing reason I have not changed yet?"],
  ["m", "what am I protecting with my current behaviour, and what is the protection costing me?"],
  [
    "m",
    "ignoring practicality: what life do I want three years from now, in the same detail as the Tuesday?",
  ],
  [
    "m",
    'what would I have to believe about myself for that life to feel normal? start with "I am the type of person who…"',
  ],
  ["m", "what is one thing I would do this week if I were already that person?"],
  ["e", "looking back over today, what feels most true about why I have been stuck?"],
  ["e", "name the enemy: the inner pattern or belief that has been running things."],
  ["e", "one sentence: what I refuse to let my life become."],
  ["e", "one sentence: what I am building toward."],
  ["e", "one year out: what concrete result would prove I broke the old pattern?"],
  ["e", "one month out: what has to be true for that one-year result to stay possible?"],
];
export const CARDS = [
  "the person you want to be does not renegotiate the plan every morning.",
  "boredom is the toll on the road you chose. pay it and keep driving.",
  "a started project is a promise. a shipped one is proof.",
  "you do not need more ideas. you need fewer exits.",
  "the old you is comfortable because it had years of practice.",
  "watch what you do at 9 pm. that is what you actually want.",
  "discomfort today is cheaper than regret in ten years.",
  "shipping something small beats planning something perfect.",
  "every lever you pull is a vote for who you are becoming.",
  "safety has a price. you pay it slowly, so it feels free.",
  "clarity comes from motion, not from thinking about motion.",
  "finish the boss before you go looking for the next one.",
];
export const SIDE = [
  "tell one real person your boss fight, out loud",
  "do main quest #1 before 11:00",
  "move one distracting app off your home screen for 24h",
  "20 minutes of deep work with your phone in another room",
  "write the first ugly line of the thing you are avoiding",
  "archive one dead project folder. let it go.",
  "answer the 15:15 check honestly, even if the answer is the bad ending",
  "walk 15 minutes with no headphones and think about the good ending",
  "ship something tiny today, even one commit",
  "read your bad ending out loud once",
  "spend 10 minutes on the boss step you keep skipping",
  "ask someone for feedback on what you are building",
  "zero new ideas today. lock anything shiny in idea jail",
  "tell someone you appreciate them. no reason needed",
];
export const ACH = [
  ["first", "first blood", "tick your first main quest"],
  ["close1", "day one", "close your first day"],
  ["exc", "excavator", "finish the excavation"],
  ["s7", "week of fire", "7-day streak"],
  ["s14", "unbothered", "14-day streak"],
  ["s30", "rewired", "30-day streak"],
  ["p3", "flawless ×3", "3 perfect days"],
  ["p10", "flawless ×10", "10 perfect days"],
  ["honest", "honest era", "admit a bad-ending day 3 times and keep going"],
  ["park5", "self-control arc", "lock up 5 ideas"],
  ["boss", "boss slain", "defeat your one-month boss"],
  ["ping50", "awake", "answer 50 reality checks"],
  ["loot10", "collector", "open 10 chests"],
  ["side5", "side quest enjoyer", "finish 5 side quests"],
  ["letter", "time traveller", "write a letter to future you"],
  ["stk12", "full set", "collect all 12 stickers"],
  ["crit", "critical", "land a critical hit on the boss"],
  ["pet", "bestie", "pat your pet 20 times"],
  ["h1", "checked in", "tick your first habit"],
  ["s3", "warming up", "3-day streak"],
  ["s100", "triple digits", "100-day streak"],
  ["s365", "a whole year", "365-day streak"],
  ["pweek", "perfect week", "7 perfect habit days in a row"],
  ["comeback", "comeback", "climb out of comeback mode"],
  ["slay1", "boss slayer", "defeat a monthly boss"],
  ["slay3", "boss slayer ×3", "defeat 3 monthly bosses"],
  ["slay12", "boss slayer ×12", "defeat 12 monthly bosses"],
  ["held", "held the line", "survive 10 urges"],
  ["early", "early bird", "check in your wake-up habit 20 times"],
  ["night", "night shift", "10 check-ins after 23:00"],
  ["plan100", "planner pro", "finish 100 tasks"],
];
export const STK = [
  ["star", "#ffd23f", "c"],
  ["heart", "#ff4fa3", "c"],
  ["bolt", "#4d7cff", "c"],
  ["leaf", "#3ddc97", "c"],
  ["moon", "#b49cff", "c"],
  ["cloud", "#9fd8ff", "c"],
  ["flame", "#ff7a2f", "r"],
  ["eye", "#c6ff3d", "r"],
  ["ghost", "#ffffff", "r"],
  ["rocket", "#ff4fa3", "e"],
  ["crown", "#ffd23f", "e"],
  ["gem", "#4dffe1", "l"],
];
export const RAR = { c: "common", r: "rare", e: "epic", l: "legendary" };

export const SHAPES = [
  '<path d="M12 2l2.9 6.3 6.9.6-5.2 4.6 1.6 6.8L12 16.8 5.8 20.3l1.6-6.8L2.2 8.9l6.9-.6z"/>',
  '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/>',
  '<circle cx="12" cy="12" r="8"/>',
  '<rect x="5" y="5" width="14" height="14" rx="3"/>',
];

export const LINES = {
  thriving: [
    "we are SO locked in rn",
    "{n} is proud of you. like actually.",
    "main character behaviour detected",
    "the good ending is loading…",
  ],
  good: [
    "okay okay we're cooking",
    "one more quest and I do a little dance",
    "this is the arc. keep going.",
    "lowkey impressed ngl",
  ],
  meh: [
    "hi. we doing anything today or…",
    "I believe in you but also please press a button",
    "tiny step? for me? (pls)",
    "the bad ending is waiting for us to do nothing",
  ],
  sad: [
    "I waited for you yesterday :(",
    "it's okay. we restart. together?",
    "missed you. the boss didn't.",
    "one quest and I feel better, promise",
  ],
  sleepy: [
    "day's closed. go sleep, legend",
    "zzz… proud of you… zzz",
    "tomorrow's quests are ready. rest now.",
  ],
  ghost: [
    "is this… the bad ending?",
    "I'm fading a little. come back?",
    "we were building something. remember?",
  ],
};

export const TAUNTS = [
  '"you\'ll start a new idea before you finish me."',
  '"lol. tomorrow, right?"',
  '"I\'ve beaten you before."',
  '"ten half-built apps can\'t be wrong."',
  '"go on, scroll a bit first."',
];
export const HURT = [
  '"okay that one hurt."',
  '"wait. you\'re actually doing this?"',
  '"…lucky hit."',
  '"I don\'t like this arc."',
];

export const FACES = [
  ["M8 16q4-4 8 0", "awful"],
  ["M8 15.5q4-2 8 0", "meh"],
  ["M8 15h8", "okay"],
  ["M8 14.5q4 2.5 8 0", "good"],
  ["M7.5 14q4.5 5 9 0z", "amazing"],
];
