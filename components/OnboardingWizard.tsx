"use client";

import { useMemo, useState } from "react";
import { INTEREST_OPTIONS, Interest } from "@/lib/rewards-data";
import { generateDraftTimetable, DraftBlock } from "@/lib/timetable-generator";
import { saveOnboarding } from "@/lib/actions/onboarding";

type ActivityDraft = {
  name: string;
  category: string;
  minutesPerDay: number;
  preferred: "morning" | "afternoon" | "evening" | "any";
};

const CATEGORY_OPTIONS = [
  "study",
  "work",
  "exercise",
  "hobby",
  "chores",
  "social",
  "rest",
];
const TOTAL_STEPS = 5;

export default function OnboardingWizard() {
  const [step, setStep] = useState(1);
  const [interests, setInterests] = useState<string[]>([]);
  const [customTheme, setCustomTheme] = useState("");
  const [idealDayText, setIdealDayText] = useState("");
  const [usualDayText, setUsualDayText] = useState("");
  const [wakeTime, setWakeTime] = useState("07:00");
  const [sleepTime, setSleepTime] = useState("23:00");
  const [activities, setActivities] = useState<ActivityDraft[]>([
    {
      name: "Deep work / study",
      category: "study",
      minutesPerDay: 120,
      preferred: "morning",
    },
  ]);
  const [draft, setDraft] = useState<DraftBlock[]>([]);
  const [saving, setSaving] = useState(false);

  function toggleInterest(id: Interest) {
    setInterests((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  }

  function addCustomTheme() {
    const value = customTheme.trim();
    if (!value) return;
    if (interests.includes(value)) {
      setCustomTheme("");
      return;
    }
    setInterests((prev) => [...prev, value]);
    setCustomTheme("");
  }

  function removeInterest(id: string) {
    setInterests((prev) => prev.filter((i) => i !== id));
  }

  function updateActivity(idx: number, patch: Partial<ActivityDraft>) {
    setActivities((prev) =>
      prev.map((a, i) => (i === idx ? { ...a, ...patch } : a)),
    );
  }

  function addActivity() {
    setActivities((prev) => [
      ...prev,
      { name: "", category: "study", minutesPerDay: 60, preferred: "any" },
    ]);
  }

  function removeActivity(idx: number) {
    setActivities((prev) => prev.filter((_, i) => i !== idx));
  }

  function generatePreview() {
    const cleanActivities = activities.filter((a) => a.name.trim().length > 0);
    const generated = generateDraftTimetable({
      wakeTime,
      sleepTime,
      activities: cleanActivities,
    });
    setDraft(generated);
    setStep(5);
  }

  function updateDraftBlock(idx: number, patch: Partial<DraftBlock>) {
    setDraft((prev) =>
      prev.map((b, i) => (i === idx ? { ...b, ...patch } : b)),
    );
  }

  function removeDraftBlock(idx: number) {
    setDraft((prev) => prev.filter((_, i) => i !== idx));
  }

  async function finish() {
    setSaving(true);
    try {
      await saveOnboarding({
        interests,
        idealDayText,
        usualDayText,
        blocks: draft,
      });
    } finally {
      setSaving(false);
    }
  }

  const canGoStep2 = interests.length > 0;
  const canGeneratePreview = useMemo(
    () => activities.some((a) => a.name.trim().length > 0),
    [activities],
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="mb-8">
        <p className="font-data text-xs tracking-[0.3em] text-amber mb-2">
          SETUP — STEP {step} OF {TOTAL_STEPS}
        </p>
        <div className="h-1 bg-panel-2 rounded-full overflow-hidden">
          <div
            className="h-full bg-amber transition-all duration-300"
            style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          />
        </div>
      </div>

      {step === 1 && (
        <div>
          <h1 className="text-2xl font-semibold mb-2">
            What do you want your rewards themed around?
          </h1>
          <p className="text-muted text-sm mb-6">
            Pick a few. Good days get framed as progress toward these — small
            wins early, bigger ones as you level up.
          </p>
          <div className="grid grid-cols-2 gap-3 mb-4">
            {INTEREST_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => toggleInterest(opt.id)}
                className={`text-left px-4 py-3 rounded-lg border text-sm transition ${
                  interests.includes(opt.id)
                    ? "border-amber bg-amber/10 text-amber"
                    : "border-border bg-panel text-text hover:border-muted"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="mb-3">
            <span className="block text-xs text-muted mb-2">
              Don&apos;t see yours? Add your own theme.
            </span>
            <div className="flex gap-2">
              <input
                value={customTheme}
                onChange={(e) => setCustomTheme(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomTheme();
                  }
                }}
                placeholder="e.g. chess, cooking, F1, entrepreneurship"
                className="flex-1 bg-panel border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-amber"
              />
              <button
                onClick={addCustomTheme}
                className="border border-border rounded-lg px-4 py-2 text-sm text-text hover:border-amber"
              >
                Add
              </button>
            </div>
          </div>

          {interests.filter((i) => !INTEREST_OPTIONS.some((o) => o.id === i))
            .length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {interests
                .filter((i) => !INTEREST_OPTIONS.some((o) => o.id === i))
                .map((custom) => (
                  <span
                    key={custom}
                    className="inline-flex items-center gap-2 bg-amber/10 border border-amber text-amber rounded-full px-3 py-1 text-xs"
                  >
                    {custom}
                    <button
                      onClick={() => removeInterest(custom)}
                      className="hover:opacity-70"
                    >
                      ✕
                    </button>
                  </span>
                ))}
            </div>
          )}

          {interests.filter((i) => !INTEREST_OPTIONS.some((o) => o.id === i))
            .length === 0 && <div className="mb-8" />}

          <button
            disabled={!canGoStep2}
            onClick={() => setStep(2)}
            className="bg-amber text-[#12141a] font-medium rounded-lg px-5 py-3 text-sm disabled:opacity-40"
          >
            Continue
          </button>
        </div>
      )}

      {step === 2 && (
        <div>
          <h1 className="text-2xl font-semibold mb-2">
            Tell us about your day
          </h1>
          <p className="text-muted text-sm mb-6">
            In your own words — this just helps us draft a starter timetable
            that actually fits you, not a generic template.
          </p>
          <div className="space-y-5 mb-8">
            <label className="block">
              <span className="block text-sm font-medium mb-1.5">
                What do you want your day to look like?
              </span>
              <span className="block text-xs text-muted mb-2">
                Your ideal version — what you&apos;d spend time on if you were
                disciplined about it.
              </span>
              <textarea
                value={idealDayText}
                onChange={(e) => setIdealDayText(e.target.value)}
                placeholder="e.g. I want mornings for focused study, a proper workout most days, and time to read before bed instead of scrolling."
                rows={4}
                className="w-full bg-panel border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-amber resize-none"
              />
            </label>
            <label className="block">
              <span className="block text-sm font-medium mb-1.5">
                What does your day usually look like right now?
              </span>
              <span className="block text-xs text-muted mb-2">
                Be honest — this is what we&apos;re trying to close the gap
                from, not a test.
              </span>
              <textarea
                value={usualDayText}
                onChange={(e) => setUsualDayText(e.target.value)}
                placeholder="e.g. I wake up late, scroll for an hour, and my study sessions get pushed to late night and rushed."
                rows={4}
                className="w-full bg-panel border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-amber resize-none"
              />
            </label>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setStep(1)}
              className="border border-border rounded-lg px-5 py-3 text-sm text-muted hover:text-text"
            >
              Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="bg-amber text-[#12141a] font-medium rounded-lg px-5 py-3 text-sm"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <h1 className="text-2xl font-semibold mb-2">
            When does your day start and end?
          </h1>
          <p className="text-muted text-sm mb-6">
            Roughly when do you wake up and wind down?
          </p>
          <div className="flex gap-4 mb-8">
            <label className="flex-1">
              <span className="block text-xs text-muted mb-1">Wake time</span>
              <input
                type="time"
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                className="w-full bg-panel border border-border rounded-lg px-3 py-2 text-sm font-data"
              />
            </label>
            <label className="flex-1">
              <span className="block text-xs text-muted mb-1">Sleep time</span>
              <input
                type="time"
                value={sleepTime}
                onChange={(e) => setSleepTime(e.target.value)}
                className="w-full bg-panel border border-border rounded-lg px-3 py-2 text-sm font-data"
              />
            </label>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setStep(2)}
              className="border border-border rounded-lg px-5 py-3 text-sm text-muted hover:text-text"
            >
              Back
            </button>
            <button
              onClick={() => setStep(4)}
              className="bg-amber text-[#12141a] font-medium rounded-lg px-5 py-3 text-sm"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div>
          <h1 className="text-2xl font-semibold mb-2">
            What activities fill your day?
          </h1>
          <p className="text-muted text-sm mb-6">
            List what you want to spend time on. We&apos;ll draft a starter
            timetable — you can edit everything after.
          </p>
          <div className="space-y-3 mb-4">
            {activities.map((a, idx) => (
              <div
                key={idx}
                className="bg-panel border border-border rounded-lg p-3 flex flex-wrap gap-2 items-center"
              >
                <input
                  placeholder="e.g. CAT quant practice"
                  value={a.name}
                  onChange={(e) =>
                    updateActivity(idx, { name: e.target.value })
                  }
                  className="flex-1 min-w-[140px] bg-panel-2 border border-border rounded px-2 py-1.5 text-sm"
                />
                <select
                  value={a.category}
                  onChange={(e) =>
                    updateActivity(idx, { category: e.target.value })
                  }
                  className="bg-panel-2 border border-border rounded px-2 py-1.5 text-sm"
                >
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={15}
                  step={15}
                  value={a.minutesPerDay}
                  onChange={(e) =>
                    updateActivity(idx, {
                      minutesPerDay: Number(e.target.value),
                    })
                  }
                  className="w-20 bg-panel-2 border border-border rounded px-2 py-1.5 text-sm font-data"
                />
                <span className="text-xs text-muted">min/day</span>
                <select
                  value={a.preferred}
                  onChange={(e) =>
                    updateActivity(idx, {
                      preferred: e.target.value as ActivityDraft["preferred"],
                    })
                  }
                  className="bg-panel-2 border border-border rounded px-2 py-1.5 text-sm"
                >
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                  <option value="any">Any time</option>
                </select>
                <button
                  onClick={() => removeActivity(idx)}
                  className="text-red text-xs px-2 hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <button
            onClick={addActivity}
            className="text-amber text-sm mb-8 hover:underline"
          >
            + Add another activity
          </button>
          <div className="flex gap-3">
            <button
              onClick={() => setStep(3)}
              className="border border-border rounded-lg px-5 py-3 text-sm text-muted hover:text-text"
            >
              Back
            </button>
            <button
              disabled={!canGeneratePreview}
              onClick={generatePreview}
              className="bg-amber text-[#12141a] font-medium rounded-lg px-5 py-3 text-sm disabled:opacity-40"
            >
              Generate my starter timetable
            </button>
          </div>
        </div>
      )}

      {step === 5 && (
        <div>
          <h1 className="text-2xl font-semibold mb-2">
            Here&apos;s a draft — edit anything
          </h1>
          <p className="text-muted text-sm mb-6">
            This is your ideal timetable. Nothing is locked in — adjust times,
            rename blocks, or remove ones you don&apos;t want. You can keep
            editing this anytime later too.
          </p>
          <div className="space-y-2 mb-8">
            {draft.map((b, idx) => (
              <div
                key={idx}
                className="bg-panel border border-border rounded-lg p-3 flex flex-wrap gap-2 items-center"
              >
                <input
                  type="time"
                  value={b.start_time}
                  onChange={(e) =>
                    updateDraftBlock(idx, { start_time: e.target.value })
                  }
                  className="bg-panel-2 border border-border rounded px-2 py-1.5 text-sm font-data"
                />
                <span className="text-muted text-xs">–</span>
                <input
                  type="time"
                  value={b.end_time}
                  onChange={(e) =>
                    updateDraftBlock(idx, { end_time: e.target.value })
                  }
                  className="bg-panel-2 border border-border rounded px-2 py-1.5 text-sm font-data"
                />
                <input
                  value={b.activity}
                  onChange={(e) =>
                    updateDraftBlock(idx, { activity: e.target.value })
                  }
                  className="flex-1 min-w-[140px] bg-panel-2 border border-border rounded px-2 py-1.5 text-sm"
                />
                <button
                  onClick={() => removeDraftBlock(idx)}
                  className="text-red text-xs px-2 hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setStep(4)}
              className="border border-border rounded-lg px-5 py-3 text-sm text-muted hover:text-text"
            >
              Back
            </button>
            <button
              onClick={finish}
              disabled={saving}
              className="bg-amber text-[#12141a] font-medium rounded-lg px-5 py-3 text-sm disabled:opacity-50"
            >
              {saving ? "Saving…" : "Looks good — start tracking"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
