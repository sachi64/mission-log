import { createClient } from "@/lib/supabase/server";
import NavBar from "@/components/NavBar";
import TimetableEditor from "@/components/TimetableEditor";

export default async function TimetablePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: blocks } = await supabase
    .from("ideal_blocks")
    .select("id,start_time,end_time,activity,category")
    .eq("user_id", user!.id)
    .order("start_time");

  return (
    <main className="min-h-screen">
      <NavBar active="timetable" />
      <div className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-semibold mb-1">Your ideal timetable</h1>
        <p className="text-muted text-sm mb-8">
          This is the template your actual days get compared against. Edit it anytime — it applies every day unless you build day-specific versions later.
        </p>
        <TimetableEditor initialBlocks={blocks ?? []} />
      </div>
    </main>
  );
}
