"use server";

import { createClient } from "@/lib/supabase/server";
import {
  computeMatchPercent,
  computeDayXP,
  levelFromXP,
  nextStreak,
} from "@/lib/xp";
import {
  pickPsychReward,
  pickPsychRecovery,
  tierForLevel,
} from "@/lib/psychology-rewards";
import { revalidatePath } from "next/cache";

export async function addActualBlock(params: {
  log_date: string;
  start_time: string;
  end_time: string;
  activity: string;
  category: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("actual_blocks").insert({
    user_id: user.id,
    ...params,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/log");
}

export async function deleteActualBlock(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("actual_blocks").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/log");
}

/**
 * Recomputes match % + XP for a given date, updates day_summaries and user_stats,
 * and returns a reward (or recovery message) to show in the UI.
 * Safe to call repeatedly for the same day — it recalculates from scratch each time.
 */
export async function finalizeDay(log_date: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const [
    { data: ideal },
    { data: actual },
    { data: stats },
    { data: profile },
  ] = await Promise.all([
    supabase
      .from("ideal_blocks")
      .select("start_time,end_time,activity,category")
      .eq("user_id", user.id),
    supabase
      .from("actual_blocks")
      .select("start_time,end_time,activity,category")
      .eq("user_id", user.id)
      .eq("log_date", log_date),
    supabase.from("user_stats").select("*").eq("user_id", user.id).single(),
    supabase.from("profiles").select("struggles").eq("id", user.id).single(),
  ]);

  const matchPercent = computeMatchPercent(ideal ?? [], actual ?? []);
  const prevStreak = stats?.current_streak ?? 0;
  const streak = nextStreak(
    stats?.last_log_date ?? null,
    log_date,
    matchPercent,
    prevStreak,
  );
  const xpEarned = computeDayXP(matchPercent, streak);

  const prevTotalXP = stats?.total_xp ?? 0;
  const newTotalXP = prevTotalXP + xpEarned;
  const { level } = levelFromXP(newTotalXP);
  const prevLevel = stats ? levelFromXP(prevTotalXP).level : 1;

  await supabase.from("day_summaries").upsert({
    user_id: user.id,
    log_date,
    match_percent: matchPercent,
    xp_earned: xpEarned,
  });

  await supabase.from("user_stats").upsert({
    user_id: user.id,
    total_xp: newTotalXP,
    level,
    current_streak: streak,
    longest_streak: Math.max(streak, stats?.longest_streak ?? 0),
    last_log_date: log_date,
    updated_at: new Date().toISOString(),
  });

  const struggles = profile?.struggles ?? [];
  const leveledUp = level > prevLevel;

  const reward =
    matchPercent >= 40
      ? { ...pickPsychReward(struggles, level), leveledUp }
      : {
          message: pickPsychRecovery(struggles).message,
          closingLine: "",
          leveledUp: false,
        };

  if (matchPercent >= 40) {
    await supabase.from("reward_log").insert({
      user_id: user.id,
      level,
      tier: tierForLevel(level),
      interest: "psych", // kept for schema compatibility with the old interest-based column
      message: reward.message,
      fact: reward.closingLine || null,
    });
  }

  revalidatePath("/dashboard");
  revalidatePath("/log");

  return { matchPercent, xpEarned, totalXP: newTotalXP, level, streak, reward };
}
