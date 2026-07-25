import { createClient } from "@/lib/supabase/server";
import NavBar from "@/components/NavBar";
import DailyLog from "@/components/DailyLog";

export default async function LogPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const today = new Date().toISOString().slice(0, 10);

  const [{ data: ideal }, { data: actual }] = await Promise.all([
    supabase.from("ideal_blocks").select("start_time,end_time,activity,category").eq("user_id", user!.id),
    supabase
      .from("actual_blocks")
      .select("id,start_time,end_time,activity,category")
      .eq("user_id", user!.id)
      .eq("log_date", today),
  ]);

  return (
    <main className="min-h-screen">
      <NavBar active="log" />
      <div className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-semibold mb-1">Today — {today}</h1>
        <p className="text-muted text-sm mb-8">
          Log what you actually did. When you&apos;re done for the day, finalize it to see your match and claim your reward.
        </p>
        <DailyLog logDate={today} idealBlocks={ideal ?? []} initialActualBlocks={actual ?? []} />
      </div>
    </main>
  );
}
