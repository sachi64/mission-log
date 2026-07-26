"use client";

import { useEffect, useState, useTransition } from "react";
import {
  addActualBlock,
  deleteActualBlock,
  finalizeDay,
} from "@/lib/actions/log";
import { blockMatchesIdeal } from "@/lib/xp";
import { pickBlockNudge } from "@/lib/psychology-rewards";
import RewardModal from "@/components/RewardModal";

type Block = {
  id: string;
  start_time: string;
  end_time: string;
  activity: string;
  category: string;
};

type IdealBlock = {
  start_time: string;
  end_time: string;
  activity: string;
  category: string;
};

function timeShort(t: string) {
  return t.slice(0, 5);
}

export default function DailyLog({
  logDate,
  idealBlocks,
  initialActualBlocks,
}: {
  logDate: string;
  idealBlocks: IdealBlock[];
  initialActualBlocks: Block[];
}) {
  const [actualBlocks, setActualBlocks] = useState(initialActualBlocks);
  const [isPending, startTransition] = useTransition();
  const [newBlock, setNewBlock] = useState({
    start_time: "09:00",
    end_time: "10:00",
    activity: "",
    category: "study",
  });
  const [result, setResult] = useState<Awaited<
    ReturnType<typeof finalizeDay>
  > | null>(null);
  const [finalizing, setFinalizing] = useState(false);
  const [nudge, setNudge] = useState<string | null>(null);

  const sortedActual = [...actualBlocks].sort((a, b) =>
    a.start_time.localeCompare(b.start_time),
  );
  const sortedIdeal = [...idealBlocks].sort((a, b) =>
    a.start_time.localeCompare(b.start_time),
  );

  useEffect(() => {
    if (!nudge) return;
    const t = setTimeout(() => setNudge(null), 4000);
    return () => clearTimeout(t);
  }, [nudge]);

  function handleAdd() {
    if (!newBlock.activity.trim()) return;
    const payload = { log_date: logDate, ...newBlock };

    if (blockMatchesIdeal(newBlock, idealBlocks)) {
      setNudge(pickBlockNudge());
    }

    startTransition(async () => {
      await addActualBlock(payload);
      setActualBlocks((prev) => [
        ...prev,
        { id: crypto.randomUUID(), ...newBlock },
      ]);
      setNewBlock({
        start_time: "09:00",
        end_time: "10:00",
        activity: "",
        category: "study",
      });
    });
  }

  function handleDelete(id: string) {
    setActualBlocks((prev) => prev.filter((b) => b.id !== id));
    startTransition(async () => {
      await deleteActualBlock(id);
    });
  }

  async function handleFinalize() {
    setFinalizing(true);
    try {
      const res = await finalizeDay(logDate);
      setResult(res);
    } finally {
      setFinalizing(false);
    }
  }

  return (
    <div>
      {nudge && (
        <div className="bubble-pop bg-amber/10 border border-amber text-amber rounded-lg px-4 py-2.5 text-sm mb-4">
          {nudge}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div>
          <p className="text-xs text-muted mb-2 uppercase tracking-wide">
            Ideal timetable (reference)
          </p>
          <div className="space-y-1.5">
            {sortedIdeal.length === 0 && (
              <p className="text-muted text-sm">
                No ideal blocks set yet — build one in the timetable tab.
              </p>
            )}
            {sortedIdeal.map((b, i) => (
              <div
                key={i}
                className="text-sm bg-panel-2 border border-border rounded-md px-3 py-2 flex justify-between"
              >
                <span className="font-data text-xs text-muted">
                  {timeShort(b.start_time)}–{timeShort(b.end_time)}
                </span>
                <span>{b.activity}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs text-muted mb-2 uppercase tracking-wide">
            What you actually did
          </p>
          <div className="space-y-1.5 mb-3">
            {sortedActual.length === 0 && (
              <p className="text-muted text-sm">
                Nothing logged yet for today.
              </p>
            )}
            {sortedActual.map((b) => (
              <div
                key={b.id}
                className="text-sm bg-panel border border-border rounded-md px-3 py-2 flex justify-between items-center"
              >
                <span className="font-data text-xs text-muted">
                  {timeShort(b.start_time)}–{timeShort(b.end_time)}
                </span>
                <span className="flex-1 px-2">{b.activity}</span>
                <button
                  onClick={() => handleDelete(b.id)}
                  className="text-red text-xs hover:underline"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="bg-panel-2 border border-dashed border-border rounded-lg p-3 flex flex-wrap gap-2 items-center">
            <input
              type="time"
              value={newBlock.start_time}
              onChange={(e) =>
                setNewBlock((p) => ({ ...p, start_time: e.target.value }))
              }
              className="bg-panel border border-border rounded px-2 py-1.5 text-sm font-data"
            />
            <span className="text-muted text-xs">–</span>
            <input
              type="time"
              value={newBlock.end_time}
              onChange={(e) =>
                setNewBlock((p) => ({ ...p, end_time: e.target.value }))
              }
              className="bg-panel border border-border rounded px-2 py-1.5 text-sm font-data"
            />
            <input
              placeholder="What did you do?"
              value={newBlock.activity}
              onChange={(e) =>
                setNewBlock((p) => ({ ...p, activity: e.target.value }))
              }
              className="flex-1 min-w-[120px] bg-panel border border-border rounded px-2 py-1.5 text-sm"
            />
            <button
              onClick={handleAdd}
              disabled={isPending}
              className="bg-teal text-[#12141a] font-medium rounded-lg px-3 py-1.5 text-sm disabled:opacity-50"
            >
              Add
            </button>
          </div>
        </div>
      </div>

      <button
        onClick={handleFinalize}
        disabled={finalizing || actualBlocks.length === 0}
        className="bg-amber text-[#12141a] font-medium rounded-lg px-5 py-3 text-sm disabled:opacity-40"
      >
        {finalizing ? "Calculating…" : "Finish today & claim reward"}
      </button>

      {result && (
        <RewardModal result={result} onClose={() => setResult(null)} />
      )}
    </div>
  );
}
