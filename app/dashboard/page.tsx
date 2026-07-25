import { createClient } from "@/lib/supabase/server";
import NavBar from "@/components/NavBar";
import Mascot from "@/components/Mascot";
import { levelFromXP } from "@/lib/xp";
import Link from "next/link";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: stats }, { data: recentDays }, { data: recentRewards }] =
    await Promise.all([
      supabase.from("user_stats").select("*").eq("user_id", user!.id).single(),
      supabase
        .from("day_summaries")
        .select("log_date,match_percent,xp_earned")
        .eq("user_id", user!.id)
        .order("log_date", { ascending: false })
        .limit(14),
      supabase
        .from("reward_log")
        .select("message,fact,level,shown_at")
        .eq("user_id", user!.id)
        .order("shown_at", { ascending: false })
        .limit(5),
    ]);

  const totalXP = stats?.total_xp ?? 0;
  const { level, xpIntoLevel, xpForNextLevel } = levelFromXP(totalXP);
  const progressPct = Math.round((xpIntoLevel / xpForNextLevel) * 100);
  const streak = stats?.current_streak ?? 0;

  const greeting =
    streak >= 5
      ? `${streak}-day streak — you're properly in the zone. Keep it going.`
      : streak > 0
        ? `${streak}-day streak going. Let's keep it alive today.`
        : recentDays && recentDays.length > 0
          ? "Fresh start today — yesterday doesn't decide today."
          : "Let's log your first day and get this moving.";

  return (
    <main className="min-h-screen">
      <NavBar active="dashboard" />
      <div className="max-w-3xl mx-auto px-4 py-10">
        <Mascot
          message={greeting}
          mood={streak >= 5 ? "celebrating" : streak > 0 ? "happy" : "idle"}
        />
        <h1 className="text-2xl font-semibold mb-8">Mission status</h1>

        <div className="grid sm:grid-cols-3 gap-4 mb-10">
          <div className="bg-panel border border-border rounded-xl p-5">
            <p className="text-xs text-muted uppercase tracking-wide mb-1">
              Level
            </p>
            <p className="text-3xl font-display text-amber">{level}</p>
            <div className="h-1.5 bg-panel-2 rounded-full overflow-hidden mt-3">
              <div
                className="h-full bg-amber"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-[11px] text-muted mt-1 font-data">
              {xpIntoLevel}/{xpForNextLevel} xp to next
            </p>
          </div>
          <div className="bg-panel border border-border rounded-xl p-5">
            <p className="text-xs text-muted uppercase tracking-wide mb-1">
              Total XP
            </p>
            <p className="text-3xl font-display text-teal">{totalXP}</p>
          </div>
          <div className="bg-panel border border-border rounded-xl p-5">
            <p className="text-xs text-muted uppercase tracking-wide mb-1">
              Streak
            </p>
            <p className="text-3xl font-display">
              {stats?.current_streak ?? 0}🔥
            </p>
            <p className="text-[11px] text-muted mt-1 font-data">
              best: {stats?.longest_streak ?? 0}
            </p>
          </div>
        </div>

        {(!recentDays || recentDays.length === 0) && (
          <div className="bg-panel-2 border border-dashed border-border rounded-xl p-6 text-center mb-10">
            <p className="text-sm text-muted mb-3">No days logged yet.</p>
            <Link href="/log" className="text-amber text-sm hover:underline">
              Log today →
            </Link>
          </div>
        )}

        {recentDays && recentDays.length > 0 && (
          <div className="mb-10">
            <p className="text-xs text-muted uppercase tracking-wide mb-3">
              Last 14 days
            </p>
            <div className="space-y-1.5">
              {recentDays.map((d) => (
                <div
                  key={d.log_date}
                  className="flex items-center gap-3 text-sm"
                >
                  <span className="font-data text-xs text-muted w-24">
                    {d.log_date}
                  </span>
                  <div className="flex-1 h-2 bg-panel-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${d.match_percent >= 40 ? "bg-teal" : "bg-red"}`}
                      style={{ width: `${d.match_percent}%` }}
                    />
                  </div>
                  <span className="font-data text-xs w-10 text-right">
                    {d.match_percent}%
                  </span>
                  <span className="font-data text-xs text-amber w-14 text-right">
                    +{d.xp_earned}xp
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {recentRewards && recentRewards.length > 0 && (
          <div>
            <p className="text-xs text-muted uppercase tracking-wide mb-3">
              Recent rewards
            </p>
            <div className="space-y-2">
              {recentRewards.map((r, i) => (
                <div
                  key={i}
                  className="bg-panel border border-border rounded-lg p-3"
                >
                  <p className="text-sm">{r.message}</p>
                  {r.fact && (
                    <p className="text-xs text-muted mt-1">{r.fact}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
