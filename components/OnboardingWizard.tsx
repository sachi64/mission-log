"use client";

import { useEffect, useState } from "react";
import { INTEREST_OPTIONS, Interest, deriveUiTheme } from "@/lib/rewards-data";
import { STRUGGLE_OPTIONS } from "@/lib/psychology-rewards";
import { generateGenericTemplate, DraftBlock } from "@/lib/timetable-generator";
import { saveOnboarding } from "@/lib/actions/onboarding";
import Mascot from "@/components/Mascot";

const TOTAL_STEPS = 5;

export default function OnboardingWizard() {
  const [step, setStep] = useState(1);
  const [interests, setInterests] = useState<string[]>([]);
  const [customTheme, setCustomTheme] = useState("");
  const [struggles, setStruggles] = useState<string[]>([]);
  const [customStruggle, setCustomStruggle] = useState("");
  const [idealDayText, setIdealDayText] = useState("");
  const [usualDayText, setUsualDayText] = useState("");
  const [wakeTime, setWakeTime] = useState("07:00");
  const [sleepTime, setSleepTime] = useState("23:00");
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

  useEffect(() => {
    document.documentElement.dataset.theme = deriveUiTheme(interests);
  }, [interests]);

  function toggleStruggle(id: string) {
    setStruggles((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  }

  function addCustomStruggle() {
    const value = customStruggle.trim();
    if (!value) return;
    if (struggles.includes(value)) {
      setCustomStruggle("");
      return;
    }
    setStruggles((prev) => [...prev, value]);
    setCustomStruggle("");
  }

  function removeStruggle(id: string) {
    setStruggles((prev) => prev.filter((s) => s !== id));
  }

  function generatePreview() {
    setDraft(generateGenericTemplate(wakeTime, sleepTime));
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

  function addDraftBlock() {
    const last = draft[draft.length - 1];
    const start = last ? last.end_time : wakeTime;
    setDraft((prev) => [
      ...prev,
      { start_time: start, end_time: start, activity: "", category: "general" },
    ]);
  }

  async function finish() {
    setSaving(true);
    try {
      await saveOnboarding({
        interests,
        struggles,
        idealDayText,
        usualDayText,
        blocks: draft,
      });
    } finally {
      setSaving(false);
    }
  }

  const canGoStep2 = interests.length > 0;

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

      <Mascot
        message={
          step === 1
            ? "Hey, I'm Orbit! Pick what should style the app — this is just the look, not the point."
            : step === 2
              ? "This part actually matters. What do you feel like gets in your own way?"
              : step === 3
                ? "No judgment here — tell me what you want, and what's actually happening right now."
                : step === 4
                  ? "Just roughly — when do you wake up and wind down? I'll sketch a starting skeleton for you to personalize."
                  : "Here's a rough skeleton — rename the blocks to your real activities and adjust times. Make it yours."
        }
        mood={
          step === 5 ? "happy" : step === 2 || step === 3 ? "thinking" : "idle"
        }
      />

      {step === 1 && (
        <div>
          <h1 className="text-2xl font-semibold mb-2">
            What should style the app?
          </h1>
          <p className="text-muted text-sm mb-6">
            Just the look and feel — colors, icons, the little touches. Pick a
            few.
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
              Don&apos;t see yours? Add your own.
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
            What do you feel like you struggle with?
          </h1>
          <p className="text-muted text-sm mb-6">
            Be honest. Every time you do something that actually pushes against
            this, that&apos;s what your rewards will speak to directly.
          </p>
          <div className="grid grid-cols-1 gap-2 mb-4">
            {STRUGGLE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => toggleStruggle(opt.id)}
                className={`text-left px-4 py-3 rounded-lg border text-sm transition ${
                  struggles.includes(opt.id)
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
              Something else? Say it in your own words.
            </span>
            <div className="flex gap-2">
              <input
                value={customStruggle}
                onChange={(e) => setCustomStruggle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomStruggle();
                  }
                }}
                placeholder="e.g. overthinking everything, staying consistent, following through"
                className="flex-1 bg-panel border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-amber"
              />
              <button
                onClick={addCustomStruggle}
                className="border border-border rounded-lg px-4 py-2 text-sm text-text hover:border-amber"
              >
                Add
              </button>
            </div>
          </div>

          {struggles.filter((s) => !STRUGGLE_OPTIONS.some((o) => o.id === s))
            .length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {struggles
                .filter((s) => !STRUGGLE_OPTIONS.some((o) => o.id === s))
                .map((custom) => (
                  <span
                    key={custom}
                    className="inline-flex items-center gap-2 bg-amber/10 border border-amber text-amber rounded-full px-3 py-1 text-xs"
                  >
                    {custom}
                    <button
                      onClick={() => removeStruggle(custom)}
                      className="hover:opacity-70"
                    >
                      ✕
                    </button>
                  </span>
                ))}
            </div>
          )}

          {struggles.filter((s) => !STRUGGLE_OPTIONS.some((o) => o.id === s))
            .length === 0 && <div className="mb-8" />}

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
            Tell us about your day
          </h1>
          <p className="text-muted text-sm mb-6">
            In your own words — this is what actually shapes your timetable
            next.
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
            When does your day start and end?
          </h1>
          <p className="text-muted text-sm mb-6">
            Roughly when do you wake up and wind down? We&apos;ll sketch a
            starting skeleton — you fill in the real activities on the next
            screen.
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
              onClick={() => setStep(3)}
              className="border border-border rounded-lg px-5 py-3 text-sm text-muted hover:text-text"
            >
              Back
            </button>
            <button
              onClick={generatePreview}
              className="bg-amber text-[#12141a] font-medium rounded-lg px-5 py-3 text-sm"
            >
              Generate my starter timetable
            </button>
          </div>
        </div>
      )}

      {step === 5 && (
        <div>
          <h1 className="text-2xl font-semibold mb-2">Make this yours</h1>
          <p className="text-muted text-sm mb-6">
            This is just a rough skeleton. Rename each block to what you
            actually want to spend that time on, adjust the times, remove what
            you don&apos;t need, and add anything missing.
          </p>
          <div className="space-y-2 mb-4">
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
                  placeholder="What do you actually want to do here?"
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
          <button
            onClick={addDraftBlock}
            className="text-amber text-sm mb-8 hover:underline"
          >
            + Add another block
          </button>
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
