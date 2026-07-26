"use server";

import { createClient } from "@/lib/supabase/server";
import { DraftBlock } from "@/lib/timetable-generator";
import { redirect } from "next/navigation";

export async function saveOnboarding(params: {
  interests: string[];
  struggles: string[];
  idealDayText: string;
  usualDayText: string;
  blocks: DraftBlock[];
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      interests: params.interests,
      struggles: params.struggles,
      ideal_day_text: params.idealDayText,
      usual_day_text: params.usualDayText,
      onboarded: true,
    })
    .eq("id", user.id);
  if (profileError) throw new Error(profileError.message);

  if (params.blocks.length > 0) {
    const rows = params.blocks.map((b) => ({
      user_id: user.id,
      day_of_week: null, // applies every day; user can customize per-day later
      start_time: b.start_time,
      end_time: b.end_time,
      activity: b.activity,
      category: b.category,
    }));
    const { error: blocksError } = await supabase
      .from("ideal_blocks")
      .insert(rows);
    if (blocksError) throw new Error(blocksError.message);
  }

  redirect("/dashboard");
}
