"use server";

import { createClient } from "@/lib/supabase/server";
import { DraftBlock } from "@/lib/timetable-generator";
import { redirect } from "next/navigation";

export async function saveOnboarding(params: {
  interests: string[];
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
      ideal_day_text: params.idealDayText,
      usual_day_text: params.usualDayText,
      onboarded: true,
    })
    .eq("id", user.id);