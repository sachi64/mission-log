// Tiered, interest-themed reward messages + facts.
// Tier scales with level: 1 (lvl 1-3), 2 (lvl 4-7), 3 (lvl 8-12), 4 (lvl 13+)
// v1 uses this pre-written pool — swap `pickReward` for a live model call later
// without touching anything that calls it.

export type PresetInterest =
  | "space"
  | "movies"
  | "books"
  | "politics"
  | "music"
  | "sports"
  | "tech"
  | "art";

// A user can also type their own theme, so anywhere a reward is picked,
// the interest is just a free string — it may or may not be one of the presets.
export type Interest = PresetInterest | (string & {});

export const INTEREST_OPTIONS: { id: PresetInterest; label: string }[] = [
  { id: "space", label: "Space & astronomy" },
  { id: "movies", label: "Movies" },
  { id: "books", label: "Books & reading" },
  { id: "politics", label: "Politics & leadership" },
  { id: "music", label: "Music" },
  { id: "sports", label: "Sports" },
  { id: "tech", label: "Tech & science" },
  { id: "art", label: "Art & design" },
];

const PRESET_IDS = new Set(INTEREST_OPTIONS.map((o) => o.id));

function isPresetInterest(interest: string): interest is PresetInterest {
  return PRESET_IDS.has(interest as PresetInterest);
}

// The app's whole color palette follows whichever preset theme the user
// picked first (custom typed-in themes don't have a palette, so they're
// skipped when choosing what styles the UI — they still work for rewards).
export function deriveUiTheme(
  interests: string[] | null | undefined,
): PresetInterest {
  const found = (interests ?? []).find(isPresetInterest);
  return found ?? "space";
}

type RewardEntry = { message: string; fact: string };

// Generic templates for any custom theme the user types in — {theme} gets
// replaced with whatever they entered (e.g. "chess", "baking", "F1").
const GENERIC_TEMPLATES: Record<1 | 2 | 3 | 4, string[]> = {
  1: [
    "Solid work today — that's a real step forward in {theme}.",
    "Good consistency today. Small, steady progress is exactly how people get good at {theme}.",
  ],
  2: [
    "That's a strong day. You're starting to look like someone serious about {theme}.",
    "Nice momentum — days like this compound fast when it comes to {theme}.",
  ],
  3: [
    "That's genuinely impressive work. People who take {theme} seriously have days exactly like this.",
    "You're operating at a different level today. This is what mastery of {theme} looks like in progress.",
  ],
  4: [
    "That's a landmark day. This is the kind of work that defines someone's whole relationship with {theme}.",
  ],
};

const POOL: Record<PresetInterest, Record<1 | 2 | 3 | 4, RewardEntry[]>> = {
  space: {
    1: [
      {
        message:
          "Ignition sequence started. That's one step closer to your first mission.",
        fact: "A day on Venus is longer than its year — it rotates slower than it orbits the Sun.",
      },
      {
        message:
          "Cleared for launch prep. Small burns like this add up to orbit.",
        fact: "Space is completely silent — there's no medium for sound to travel through.",
      },
    ],
    2: [
      {
        message:
          "You just cleared atmospheric exit. Mission control is impressed.",
        fact: "The footprints on the Moon will likely last millions of years — there's no wind to erode them.",
      },
      {
        message:
          "Orbit achieved. You're not just flying anymore, you're in control of the trajectory.",
        fact: "One day on the Moon (sunrise to sunrise) lasts about 29.5 Earth days.",
      },
    ],
    3: [
      {
        message:
          "You just docked with the station. Commanders are made of days exactly like this one.",
        fact: "The ISS travels around Earth roughly every 90 minutes — 16 sunrises a day.",
      },
      {
        message:
          "Deep space trajectory locked in. Very few make it this far without drifting off course.",
        fact: "Voyager 1, launched in 1977, is now the most distant human-made object from Earth.",
      },
    ],
    4: [
      {
        message:
          "Flag planted. You just became the astronaut this whole mission was training for.",
        fact: "Neil Armstrong's heart rate peaked at 150 bpm during the lunar landing — nerves are part of mastery, not the opposite of it.",
      },
    ],
  },
  movies: {
    1: [
      {
        message: "That's a scene worth keeping in the final cut. Good take.",
        fact: "The Wilhelm Scream sound effect has been used in over 400 films since 1951.",
      },
      {
        message: "Nice continuity today — no dropped threads.",
        fact: '"Casablanca" was written and rewritten during filming; the ending wasn\'t decided until near the last day of shooting.',
      },
    ],
    2: [
      {
        message:
          "That's award-consideration material. Directors don't get consistency like this by accident.",
        fact: "Stanley Kubrick was known for filming over 100 takes of a single scene to get it right.",
      },
      {
        message:
          "You just delivered your best performance yet, and it wasn't even the finale.",
        fact: '"The Godfather" was almost cancelled multiple times during production over budget disputes.',
      },
    ],
    3: [
      {
        message:
          "That's festival-premiere quality work. People are starting to notice your name in the credits.",
        fact: "Only a handful of films in history have won all five major Academy Awards (Picture, Director, Actor, Actress, Screenplay).",
      },
      {
        message: "This is the kind of day that gets a montage in the biopic.",
        fact: "Alfred Hitchcock never won a competitive Best Director Oscar, despite being one of the most influential directors ever.",
      },
    ],
    4: [
      {
        message:
          "Lifetime achievement territory. This wasn't a good day — it was a career-defining one.",
        fact: "It took Pixar's Toy Story team over four years to complete a film that's now considered one of the most influential in animation history.",
      },
    ],
  },
  books: {
    1: [
      {
        message: "Chapter closed, and cleanly. Your story is moving forward.",
        fact: "The world's oldest known library, at Ashurbanipal's palace in Nineveh, dates back to the 7th century BCE.",
      },
      {
        message:
          "Good page count today — the plot is thickening in your favor.",
        fact: "Agatha Christie is the best-selling novelist of all time, with over 2 billion copies sold.",
      },
    ],
    2: [
      {
        message: "That's a plot twist your future self will thank you for.",
        fact: "Tolkien invented entire languages — Elvish included full grammar — before writing Lord of the Rings.",
      },
      {
        message:
          "You just wrote yourself a stronger character arc than most protagonists get.",
        fact: '"War and Peace" has over 580 characters, and Tolstoy kept track of them all by hand.',
      },
    ],
    3: [
      {
        message:
          "That's bestseller-list consistency. Publishers would sign you off this streak alone.",
        fact: "Shakespeare invented or popularized over 1,700 words still in common English use today.",
      },
      {
        message: "You just wrote a chapter people will dog-ear.",
        fact: "The Gutenberg press (1440s) made books affordable for the first time in history — literacy exploded within a century.",
      },
    ],
    4: [
      {
        message:
          "That's the kind of day that gets its own epilogue. You're the author of this arc now.",
        fact: 'Dostoevsky wrote "The Gambler" in 26 days, dictating it to a stenographer, to meet a punishing deadline — pressure and mastery aren\'t opposites.',
      },
    ],
  },
  politics: {
    1: [
      {
        message:
          "Good session today. That's how coalitions get built — one committed day at a time.",
        fact: "The youngest elected head of state in modern history was in their 20s — age has never been the deciding factor.",
      },
      {
        message:
          "You held the floor today. That's a skill most people never build.",
        fact: "Ancient Athenian democracy required citizens to physically show up and speak to vote on laws.",
      },
    ],
    2: [
      {
        message:
          "That's a policy win. You're starting to look like someone people would vote for.",
        fact: "Franklin D. Roosevelt is the only U.S. president elected four times — before term limits were introduced.",
      },
      {
        message:
          "Your approval rating just went up. This is what steady leadership looks like.",
        fact: "New Zealand was the first self-governing country to grant women the right to vote, in 1893.",
      },
    ],
    3: [
      {
        message:
          "That's cabinet-level performance. People are starting to ask who's running things.",
        fact: "Angela Merkel, a trained physicist, led Germany for 16 years — technical thinking and leadership aren't separate skills.",
      },
      {
        message:
          "You just won the debate that mattered. Momentum is officially yours.",
        fact: "The UN was founded by 51 countries in 1945; it now has 193 member states.",
      },
    ],
    4: [
      {
        message:
          "You may be the president now. Your work is genuinely presidential today.",
        fact: "Nelson Mandela spent 27 years in prison before becoming president — the résumé rarely predicts the outcome.",
      },
    ],
  },
  music: {
    1: [
      {
        message:
          "That's a clean take. The rhythm section of your day is locking in.",
        fact: "The world's first known song with lyrics, the Hurrian Hymn, is over 3,400 years old.",
      },
      {
        message: "Good groove today — you stayed on tempo with yourself.",
        fact: "Beethoven composed most of his 9th Symphony after he had gone almost completely deaf.",
      },
    ],
    2: [
      {
        message:
          "That's a hook people would remember. You're building something catchy here.",
        fact: "Mozart composed his first symphony at age 8.",
      },
      {
        message:
          "Studio-quality session today. That's a track worth mastering.",
        fact: "The loudest instrument in an orchestra, without amplification, is typically the trombone or timpani.",
      },
    ],
    3: [
      {
        message:
          "That's headline-slot energy. The crowd would be on their feet for a day like this.",
        fact: "The Beatles never learned to read sheet music formally, yet wrote some of the most analyzed harmonies in pop history.",
      },
      {
        message:
          "That's a chart-topping day. You just outsold your own expectations.",
        fact: "A single Stradivarius violin can be worth over $10 million, prized for tone that's never been fully replicated.",
      },
    ],
    4: [
      {
        message:
          "That's a Hall of Fame day. This is the kind of work legacies are built from.",
        fact: "Miles Davis reinvented his musical style roughly once a decade, staying essential for over 40 years.",
      },
    ],
  },
  sports: {
    1: [
      {
        message: "Solid rep today. Good form beats a rushed personal best.",
        fact: "The marathon distance (26.2 miles) was standardized only in 1908, based on a specific London course.",
      },
      {
        message: "That's a clean set. You showed up for yourself today.",
        fact: "A resting human heart beats around 60-100 times a minute; elite endurance athletes' can rest below 40.",
      },
    ],
    2: [
      {
        message:
          "That's personal-best territory. You just beat yesterday's version of you.",
        fact: "Usain Bolt's top recorded speed was over 27 mph — nearly the length of a football field in 5 seconds.",
      },
      {
        message:
          "That's playoff-level intensity for a regular day. Keep that up.",
        fact: "Michael Jordan was cut from his high school varsity basketball team before becoming one of the greatest ever.",
      },
    ],
    3: [
      {
        message:
          "That's championship-run consistency. Teams are built on days exactly like this.",
        fact: "Serena Williams won her first Grand Slam singles title as a teenager and stayed dominant for over two decades.",
      },
      {
        message:
          "MVP-caliber day. You just outworked the version of you from last week.",
        fact: "The fastest human 100m sprint splits are faster than a cheetah's opening acceleration over the same distance.",
      },
    ],
    4: [
      {
        message:
          "That's Hall of Fame form. This is a career-highlight kind of day.",
        fact: "Eliud Kipchoge ran a marathon in under two hours in a special event — a barrier once thought physiologically impossible.",
      },
    ],
  },
  tech: {
    1: [
      {
        message:
          "Clean commit today. Small, working changes are how real systems get built.",
        fact: "The first computer bug was literally a moth found stuck in a Harvard Mark II relay in 1947.",
      },
      {
        message:
          "That's a passing test suite. Boring and reliable is the goal.",
        fact: "The QWERTY keyboard layout was designed in the 1870s partly to reduce mechanical typewriter jams, not for typing speed.",
      },
    ],
    2: [
      {
        message:
          "That's a shipped feature. Users are about to benefit from today.",
        fact: "The first 1GB hard drive (1980) weighed over 500 pounds and cost about $40,000.",
      },
      {
        message:
          "That's a solid architecture decision. Future-you will thank present-you.",
        fact: "The @ symbol in email addresses was chosen in 1971 simply because it was an unused key on the keyboard.",
      },
    ],
    3: [
      {
        message:
          "That's launch-day quality work. Production is lucky to have this in it.",
        fact: "The Apollo 11 guidance computer had less processing power than a modern calculator.",
      },
      {
        message:
          "You just shipped something people will build on top of. That's real leverage.",
        fact: "Linux, which now powers most of the internet's servers, started as a personal hobby project in 1991.",
      },
    ],
    4: [
      {
        message:
          "That's a system people will study for years. This is a career milestone.",
        fact: "The original Google search algorithm was built by two PhD students working out of a garage in 1998.",
      },
    ],
  },
  art: {
    1: [
      {
        message: "That's a clean study. Good fundamentals, no shortcuts today.",
        fact: "Leonardo da Vinci filled over 7,000 pages of notebooks, most never published in his lifetime.",
      },
      {
        message:
          "Good composition sense today. The eye is starting to trust itself.",
        fact: "Vincent van Gogh sold only one painting during his entire lifetime.",
      },
    ],
    2: [
      {
        message: "That's gallery-wall quality. This piece earned its frame.",
        fact: "The Mona Lisa is painted on a poplar wood panel, not canvas.",
      },
      {
        message:
          "You just found your own style in that piece. That's rarer than skill alone.",
        fact: "Picasso's total output is estimated at nearly 50,000 works across painting, sculpture, and ceramics.",
      },
    ],
    3: [
      {
        message:
          "That's exhibition-worthy work. Curators would take a second look at this.",
        fact: "The pigment ultramarine was once more expensive than gold, made from crushed lapis lazuli.",
      },
      {
        message:
          "That's a signature piece. You're developing a body of work now, not just practicing.",
        fact: "Michelangelo reportedly painted the Sistine Chapel ceiling standing up, not lying down as commonly believed.",
      },
    ],
    4: [
      {
        message:
          "That's retrospective-worthy work. This is the kind of day a whole career gets built around.",
        fact: "Georgia O'Keeffe was still producing major work into her 90s, decades after she 'arrived.'",
      },
    ],
  },
};

const RECOVERY_MESSAGES = [
  "Today didn't go to plan, and that's fine — the streak that matters is showing up again tomorrow.",
  "Off day noted. Every comeback story has one of these in it.",
  "That's a rough one, but you still logged it honestly. That's the actual hard part.",
  "Not your best day. It doesn't erase the ones before it.",
];

export function tierForLevel(level: number): 1 | 2 | 3 | 4 {
  if (level <= 3) return 1;
  if (level <= 7) return 2;
  if (level <= 12) return 3;
  return 4;
}

export function pickReward(interest: Interest, level: number): RewardEntry {
  const tier = tierForLevel(level);

  if (isPresetInterest(interest)) {
    const options = POOL[interest][tier];
    return options[Math.floor(Math.random() * options.length)];
  }

  // custom user-typed theme — no hand-written pool, so use a generic
  // template with their theme name filled in, and skip the fun fact
  const templates = GENERIC_TEMPLATES[tier];
  const message = templates[
    Math.floor(Math.random() * templates.length)
  ].replace(/\{theme\}/g, interest);
  return { message, fact: "" };
}

export function pickRecoveryMessage(): string {
  return RECOVERY_MESSAGES[
    Math.floor(Math.random() * RECOVERY_MESSAGES.length)
  ];
}
