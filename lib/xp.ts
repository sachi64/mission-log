// Core RL-flavoured loop: compare ideal vs actual blocks for a day,
// turn the match into XP (never negative), and derive level/streak.

export type Block = {
  start_time: string; // "HH:MM:SS" or "HH:MM"
  end_time: string;
  activity: string;
  category: string;
};

function toMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function overlapMinutes(a: Block, b: Block): number {
  const start = Math.max(toMinutes(a.start_time), toMinutes(b.start_time));
  const end = Math.min(toMinutes(a.end_time), toMinutes(b.end_time));
  return Math.max(0, end - start);
}

function sameActivity(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

/**
 * Whether a single actual block overlaps in time with an ideal block of
 * the same activity — used for instant "nice, that block landed right"
 * feedback the moment it's logged, separate from the end-of-day tally.
 */
export function blockMatchesIdeal(actual: Block, ideal: Block[]): boolean {
  return ideal.some(
    (idealBlock) =>
      sameActivity(idealBlock.activity, actual.activity) &&
      overlapMinutes(idealBlock, actual) > 0,
  );
}

/**
 * Match % for a day = (minutes where actual overlaps an ideal block AND
 * the activity matches) / (total ideal minutes planned for that day).
 * If no ideal blocks exist for the day, match is 0 (nothing to compare against)
 * rather than penalizing — the UI should prompt the user to build a timetable instead.
 */
export function computeMatchPercent(ideal: Block[], actual: Block[]): number {
  const idealMinutes = ideal.reduce(
    (sum, b) => sum + (toMinutes(b.end_time) - toMinutes(b.start_time)),
    0,
  );
  if (idealMinutes <= 0) return 0;

  let matchedMinutes = 0;
  for (const idealBlock of ideal) {
    for (const actualBlock of actual) {
      if (sameActivity(idealBlock.activity, actualBlock.activity)) {
        matchedMinutes += overlapMinutes(idealBlock, actualBlock);
      }
    }
  }
  // cap at 100 in case of overlapping duplicate logs
  return Math.min(100, Math.round((matchedMinutes / idealMinutes) * 100));
}

/**
 * XP for a day. Never negative — a bad day just earns little.
 * Base XP scales with match %, with a small flat "you showed up and logged it" floor,
 * then streak gives a multiplier bonus so consistency compounds.
 */
export function computeDayXP(
  matchPercent: number,
  currentStreak: number,
): number {
  const SHOW_UP_XP = 5; // logging at all, even a bad day, is worth something
  const scaledXP = Math.round((matchPercent / 100) * 45); // up to 45xp for a perfect day
  const streakBonus = Math.min(30, currentStreak * 2); // streak compounds, capped
  const base = SHOW_UP_XP + scaledXP;
  const withStreak = matchPercent > 0 ? base + streakBonus : base;
  return Math.max(SHOW_UP_XP, withStreak);
}

/**
 * Level curve: each level needs progressively more XP.
 * Level N requires N * 100 cumulative XP roughly, using a smooth increasing threshold.
 */
export function levelFromXP(totalXP: number): {
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
} {
  let level = 1;
  let remaining = totalXP;
  let threshold = 100;
  while (remaining >= threshold) {
    remaining -= threshold;
    level += 1;
    threshold = 100 + level * 25; // each level needs a bit more
  }
  return { level, xpIntoLevel: remaining, xpForNextLevel: threshold };
}

export function nextStreak(
  lastLogDate: string | null,
  today: string,
  matchPercent: number,
  prevStreak: number,
): number {
  if (matchPercent <= 0) return 0;
  if (!lastLogDate) return 1;

  const prev = new Date(lastLogDate);
  const cur = new Date(today);
  const diffDays = Math.round(
    (cur.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays === 1) return prevStreak + 1;
  if (diffDays === 0) return prevStreak; // same day re-log, don't double count
  return 1; // streak broken, restart
}
