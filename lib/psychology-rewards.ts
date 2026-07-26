// The core motivational engine. Instead of theming rewards around an
// interest (movies, space, etc.), this references what the person actually
// said they struggle with — procrastination, self-doubt, giving up early —
// and calls back to it directly when they do something that pushes against
// it. Tiered by level, same as before. Every template phrase uses a
// gerund-style struggle ("procrastinating", "doubting yourself") so it
// slots into any sentence without a grammar mismatch.

export const STRUGGLE_OPTIONS: { id: string; label: string }[] = [
  { id: "procrastinating", label: "Procrastinating" },
  { id: "giving up too easily", label: "Giving up too easily" },
  { id: "doubting yourself", label: "Doubting yourself" },
  { id: "getting distracted easily", label: "Getting distracted easily" },
  { id: "being too hard on yourself", label: "Being too hard on yourself" },
  {
    id: "losing motivation halfway through",
    label: "Losing motivation halfway through",
  },
  { id: "comparing yourself to others", label: "Comparing yourself to others" },
  { id: "avoiding the hard things", label: "Avoiding the hard things" },
];

type Tier = 1 | 2 | 3 | 4;

export function tierForLevel(level: number): Tier {
  if (level <= 3) return 1;
  if (level <= 7) return 2;
  if (level <= 12) return 3;
  return 4;
}

// {struggle} gets replaced with whatever the person picked or typed.
const CALLBACK_TEMPLATES: Record<Tier, string[]> = {
  1: [
    "There was a time {struggle} felt like it was winning. Not today.",
    "This is what it looks like to put {struggle} down, even just for one day.",
    "Small proof, but real proof: {struggle} didn't get the final word today.",
  ],
  2: [
    "You've spent a long time {struggle}. Today wasn't one of those days.",
    "The version of you that kept {struggle} wouldn't believe how today went.",
    "This is what it looks like when {struggle} stops being the loudest voice in the room.",
  ],
  3: [
    "There was a version of you that thought {struggle} was just who you were. You're actively disproving that.",
    "Someone who spent this long {struggle} doesn't end up here by accident. You built this day.",
    "This is the kind of day that used to feel impossible back when {struggle} was running things.",
  ],
  4: [
    "This is the evidence. Not a promise, not a plan — proof that {struggle} doesn't get to define you anymore.",
    "You just did something the version of you who struggled with {struggle} genuinely didn't think was possible.",
  ],
};

// Generic fallback if the person didn't add any struggles during onboarding.
const CALLBACK_GENERIC: Record<Tier, string[]> = {
  1: [
    "You showed up for yourself today. That's the whole game, one day at a time.",
  ],
  2: [
    "That's real consistency. Days like this compound faster than they feel like they do.",
  ],
  3: [
    "This is what it looks like when discipline stops being a struggle and starts being who you are.",
  ],
  4: ["This is a genuinely different level of showing up. Don't undersell it."],
};

const CLOSING_LINES: Record<Tier, string[]> = {
  1: [
    "Keep going — this is exactly how it starts.",
    "One day like this becomes a pattern. Let's find out.",
  ],
  2: [
    "This is what consistency looks like from the inside. Don't stop now.",
    "You're not the same person who started this. Keep proving it.",
  ],
  3: [
    "You're not who you were. Go prove it again tomorrow.",
    "This is your evidence. No one can take today away from you.",
  ],
  4: [
    "This is the version of you that was always possible. Stay here.",
    "Nobody hands you a day like this. You took it.",
  ],
};

const RECOVERY_TEMPLATES = [
  "Today, {struggle} won a round. That doesn't erase the days you've already beaten it.",
  "This is exactly the kind of day {struggle} wants to be the whole story. It isn't.",
  "Off day, honestly logged. That's still more than {struggle} usually allows.",
];

const RECOVERY_GENERIC = [
  "Today didn't go to plan, and that's fine — the only streak that matters is showing up again tomorrow.",
  "Rough one. Every real comeback has a day like this in it somewhere.",
  "Not your best day. It doesn't erase the ones before it.",
];

function pickOne<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function fillTemplate(template: string, struggle: string): string {
  return template.replace(/\{struggle\}/g, struggle);
}

export function pickPsychReward(
  struggles: string[],
  level: number,
): { message: string; closingLine: string } {
  const tier = tierForLevel(level);
  const closingLine = pickOne(CLOSING_LINES[tier]);

  if (!struggles || struggles.length === 0) {
    return { message: pickOne(CALLBACK_GENERIC[tier]), closingLine };
  }

  const struggle = pickOne(struggles);
  const template = pickOne(CALLBACK_TEMPLATES[tier]);
  return { message: fillTemplate(template, struggle), closingLine };
}

export function pickPsychRecovery(struggles: string[]): { message: string } {
  if (!struggles || struggles.length === 0) {
    return { message: pickOne(RECOVERY_GENERIC) };
  }
  const struggle = pickOne(struggles);
  const template = pickOne(RECOVERY_TEMPLATES);
  return { message: fillTemplate(template, struggle) };
}

// Short, ephemeral nudges shown the moment a single logged block matches
// the ideal timetable — the "even one block done right" moment, separate
// from the end-of-day reward.
const BLOCK_NUDGES = [
  "That block, exactly as planned. Nice.",
  "One more block landed in the right column.",
  "That's one piece of today going exactly right.",
  "Small win. Still a real one.",
  "Right on script for that block.",
];

export function pickBlockNudge(): string {
  return pickOne(BLOCK_NUDGES);
}
