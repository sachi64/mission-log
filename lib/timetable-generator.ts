// Builds a reasonable example daily timetable from a free-text list of
// activities + rough wake/sleep times the user gives during onboarding.
// This is a boilerplate the user is expected to edit — it just gets them
// past the blank-page problem.

export type DraftBlock = {
  start_time: string;
  end_time: string;
  activity: string;
  category: string;
};

type GenInput = {
  wakeTime: string; // "07:00"
  sleepTime: string; // "23:00"
  activities: { name: string; category: string; minutesPerDay: number; preferred: "morning" | "afternoon" | "evening" | "any" }[];
};

function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = h * 60 + m + minutes;
  const wrapped = ((total % (24 * 60)) + 24 * 60) % (24 * 60);
  const hh = Math.floor(wrapped / 60).toString().padStart(2, "0");
  const mm = (wrapped % 60).toString().padStart(2, "0");
  return `${hh}:${mm}`;
}

function minutesBetween(a: string, b: string): number {
  const [ah, am] = a.split(":").map(Number);
  const [bh, bm] = b.split(":").map(Number);
  return bh * 60 + bm - (ah * 60 + am);
}

export function generateDraftTimetable(input: GenInput): DraftBlock[] {
  const blocks: DraftBlock[] = [];
  let cursor = input.wakeTime;
  const dayEnd = input.sleepTime;
  const totalAvailable = minutesBetween(input.wakeTime, input.sleepTime);

  // fixed anchors
  blocks.push({ start_time: cursor, end_time: addMinutes(cursor, 30), activity: "Morning routine", category: "routine" });
  cursor = addMinutes(cursor, 30);

  // sort: morning-preferred activities first, then any, then afternoon, then evening
  const order = { morning: 0, any: 1, afternoon: 2, evening: 3 };
  const sorted = [...input.activities].sort((a, b) => order[a.preferred] - order[b.preferred]);

  // scale requested minutes down proportionally if they don't fit the day
  const requestedTotal = sorted.reduce((s, a) => s + a.minutesPerDay, 0);
  const reserveForBreaksAndMeals = 150; // lunch, dinner, small breaks
  const budget = Math.max(60, totalAvailable - reserveForBreaksAndMeals - 30);
  const scale = requestedTotal > budget ? budget / requestedTotal : 1;

  let mealsInserted = 0;
  for (const act of sorted) {
    const minutes = Math.max(30, Math.round((act.minutesPerDay * scale) / 15) * 15);
    const end = addMinutes(cursor, minutes);
    if (minutesBetween(cursor, dayEnd) < 30) break; // out of room

    blocks.push({ start_time: cursor, end_time: end, activity: act.name, category: act.category });
    cursor = end;

    // insert a lunch/dinner break roughly at the midpoint of the day
    const elapsedFromWake = minutesBetween(input.wakeTime, cursor);
    if (mealsInserted === 0 && elapsedFromWake > totalAvailable * 0.35) {
      const mealEnd = addMinutes(cursor, 45);
      blocks.push({ start_time: cursor, end_time: mealEnd, activity: "Lunch break", category: "routine" });
      cursor = mealEnd;
      mealsInserted = 1;
    } else if (mealsInserted === 1 && elapsedFromWake > totalAvailable * 0.75) {
      const mealEnd = addMinutes(cursor, 45);
      blocks.push({ start_time: cursor, end_time: mealEnd, activity: "Dinner break", category: "routine" });
      cursor = mealEnd;
      mealsInserted = 2;
    } else {
      const breakEnd = addMinutes(cursor, 10);
      blocks.push({ start_time: cursor, end_time: breakEnd, activity: "Short break", category: "rest" });
      cursor = breakEnd;
    }
  }

  if (minutesBetween(cursor, dayEnd) > 15) {
    blocks.push({ start_time: cursor, end_time: dayEnd, activity: "Wind down", category: "rest" });
  }

  return blocks;
}
