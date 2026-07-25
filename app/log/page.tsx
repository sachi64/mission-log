import { createClient } from "@/lib/supabase/server";
import NavBar from "@/components/NavBar";
import DailyLog from "@/components/DailyLog";
import Mascot from "@/components/Mascot";

export default async function LogPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const today = new Date().toISOString().slice(0, 10);

  const [{ data: ideal }, { data: actual }] = await Promise.all([
    supabase
      .from("ideal_blocks")
      .select("start_time,end_time,activity,category")
      .eq("user_id", user!.id),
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
        <Mascot
          message={
            !ideal || ideal.length === 0
              ? "You haven't built your ideal timetable yet — head to that tab first so I have something to compare against."
              : !actual || actual.length === 0
                ? "Nothing logged yet today. Add what you've actually done so far, whenever you're ready."
                : "Looking good — keep adding blocks as your day goes, then finalize when you're done."
          }
          mood={!ideal || ideal.length === 0 ? "thinking" : "idle"}
        />
        <h1 className="text-2xl font-semibold mb-1">Today — {today}</h1>
        <p className="text-muted text-sm mb-8">
          Log what you actually did. When you&apos;re done for the day, finalize
          it to see your match and claim your reward.
        </p>
        <DailyLog
          logDate={today}
          idealBlocks={ideal ?? []}
          initialActualBlocks={actual ?? []}
        />
      </div>
    </main>
  );
}
