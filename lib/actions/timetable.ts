"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function addIdealBlock(params: {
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

  const { error } = await supabase.from("ideal_blocks").insert({
    user_id: user.id,
    day_of_week: null,
    ...params,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/timetable");
}

export async function updateIdealBlock(
  id: string,
  params: Partial<{ start_time: string; end_time: string; activity: string; category: string }>
) {
  const supabase = await createClient();
  const { error } = await supabase.from("ideal_blocks").update(params).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/timetable");
}

export async function deleteIdealBlock(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("ideal_blocks").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/timetable");
}
