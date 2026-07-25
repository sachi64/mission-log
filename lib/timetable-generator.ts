// Builds a generic starter skeleton from just wake/sleep times — no
// separate activity list needed. The user already described what they
// want in free text during onboarding; this template exists purely to
// avoid a blank page, and they're expected to rename blocks to their
// real activities directly in the editable preview step.

export type DraftBlock = {
  start_time: string;
  end_time: string;
  activity: string;
  category: string;
};

function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = h * 60 + m + minutes;
  const wrapped = ((total % (24 * 60)) + 24 * 60) % (24 * 60);
  const hh = Math.floor(wrapped / 60)
    .toString()
    .padStart(2, "0");
  const mm = (wrapped % 60).toString().padStart(2, "0");
  return `${hh}:${mm}`;
}

function minutesBetween(a: string, b: string): number {
  const [ah, am] = a.split(":").map(Number);
  const [bh, bm] = b.split(":").map(Number);
  return bh * 60 + bm - (ah * 60 + am);
}

export function generateGenericTemplate(
  wakeTime: string,
  sleepTime: string,
): DraftBlock[] {
  const total = Math.max(240, minutesBetween(wakeTime, sleepTime)); // guard against odd input
  const blocks: DraftBlock[] = [];
  let cursor = wakeTime;

  function add(minutes: number, activity: string, category: string) {
    if (minutesBetween(cursor, sleepTime) < 15) return;
    const capped = Math.min(
      minutes,
      Math.max(15, minutesBetween(cursor, sleepTime) - 15),
    );
    const end = addMinutes(cursor, capped);
    blocks.push({ start_time: cursor, end_time: end, activity, category });
    cursor = end;
  }

  add(30, "Morning routine", "routine");
  add(Math.max(45, Math.round(total * 0.18)), "Focus block", "study");
  add(10, "Short break", "rest");
  add(Math.max(45, Math.round(total * 0.15)), "Focus block", "study");
  add(45, "Lunch break", "routine");
  add(Math.max(30, Math.round(total * 0.12)), "Focus block", "study");
  add(45, "Exercise / movement", "exercise");
  add(Math.max(30, Math.round(total * 0.1)), "Free time / hobby", "hobby");
  add(45, "Dinner break", "routine");

  if (minutesBetween(cursor, sleepTime) > 15) {
    blocks.push({
      start_time: cursor,
      end_time: sleepTime,
      activity: "Wind down",
      category: "rest",
    });
  }

  return blocks;
}
