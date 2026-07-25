"use client";

import { useState, useTransition } from "react";
import { addIdealBlock, updateIdealBlock, deleteIdealBlock } from "@/lib/actions/timetable";

type Block = {
  id: string;
  start_time: string;
  end_time: string;
  activity: string;
  category: string;
};

const CATEGORY_OPTIONS = ["study", "work", "exercise", "hobby", "chores", "social", "rest", "routine", "general"];

function timeShort(t: string) {
  return t.slice(0, 5);
}

export default function TimetableEditor({ initialBlocks }: { initialBlocks: Block[] }) {
  const [blocks, setBlocks] = useState(initialBlocks);
  const [isPending, startTransition] = useTransition();
  const [newBlock, setNewBlock] = useState({ start_time: "09:00", end_time: "10:00", activity: "", category: "study" });

  const sorted = [...blocks].sort((a, b) => a.start_time.localeCompare(b.start_time));

  function handleAdd() {
    if (!newBlock.activity.trim()) return;
    startTransition(async () => {
      await addIdealBlock(newBlock);
      setBlocks((prev) => [
        ...prev,
        { id: crypto.randomUUID(), ...newBlock },
      ]);
      setNewBlock({ start_time: "09:00", end_time: "10:00", activity: "", category: "study" });
    });
  }

  function handleUpdate(id: string, patch: Partial<Block>) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    startTransition(async () => {
      await updateIdealBlock(id, patch);
    });
  }

  function handleDelete(id: string) {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
    startTransition(async () => {
      await deleteIdealBlock(id);
    });
  }

  return (
    <div>
      <div className="space-y-2 mb-6">
        {sorted.length === 0 && (
          <p className="text-muted text-sm border border-dashed border-border rounded-lg p-6 text-center">
            No blocks yet — add your first one below.
          </p>
        )}
        {sorted.map((b) => (
          <div key={b.id} className="bg-panel border border-border rounded-lg p-3 flex flex-wrap gap-2 items-center">
            <input
              type="time"
              value={timeShort(b.start_time)}
              onChange={(e) => handleUpdate(b.id, { start_time: e.target.value })}
              className="bg-panel-2 border border-border rounded px-2 py-1.5 text-sm font-data"
            />
            <span className="text-muted text-xs">–</span>
            <input
              type="time"
              value={timeShort(b.end_time)}
              onChange={(e) => handleUpdate(b.id, { end_time: e.target.value })}
              className="bg-panel-2 border border-border rounded px-2 py-1.5 text-sm font-data"
            />
            <input
              value={b.activity}
              onChange={(e) => handleUpdate(b.id, { activity: e.target.value })}
              className="flex-1 min-w-[140px] bg-panel-2 border border-border rounded px-2 py-1.5 text-sm"
            />
            <select
              value={b.category}
              onChange={(e) => handleUpdate(b.id, { category: e.target.value })}
              className="bg-panel-2 border border-border rounded px-2 py-1.5 text-sm"
            >
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <button onClick={() => handleDelete(b.id)} className="text-red text-xs px-2 hover:underline">
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="bg-panel-2 border border-dashed border-border rounded-lg p-3 flex flex-wrap gap-2 items-center">
        <input
          type="time"
          value={newBlock.start_time}
          onChange={(e) => setNewBlock((p) => ({ ...p, start_time: e.target.value }))}
          className="bg-panel border border-border rounded px-2 py-1.5 text-sm font-data"
        />
        <span className="text-muted text-xs">–</span>
        <input
          type="time"
          value={newBlock.end_time}
          onChange={(e) => setNewBlock((p) => ({ ...p, end_time: e.target.value }))}
          className="bg-panel border border-border rounded px-2 py-1.5 text-sm font-data"
        />
        <input
          placeholder="Activity name"
          value={newBlock.activity}
          onChange={(e) => setNewBlock((p) => ({ ...p, activity: e.target.value }))}
          className="flex-1 min-w-[140px] bg-panel border border-border rounded px-2 py-1.5 text-sm"
        />
        <select
          value={newBlock.category}
          onChange={(e) => setNewBlock((p) => ({ ...p, category: e.target.value }))}
          className="bg-panel border border-border rounded px-2 py-1.5 text-sm"
        >
          {CATEGORY_OPTIONS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button
          onClick={handleAdd}
          disabled={isPending}
          className="bg-amber text-[#12141a] font-medium rounded-lg px-4 py-1.5 text-sm disabled:opacity-50"
        >
          Add block
        </button>
      </div>
    </div>
  );
}
