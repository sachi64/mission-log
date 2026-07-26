"use client";

import { MascotFigure } from "@/components/Mascot";

type RewardResult = {
  matchPercent: number;
  xpEarned: number;
  totalXP: number;
  level: number;
  streak: number;
  reward: { message: string; closingLine: string; leveledUp: boolean };
};

export default function RewardModal({
  result,
  onClose,
}: {
  result: RewardResult;
  onClose: () => void;
}) {
  const good = result.matchPercent >= 40;
  const mood = result.reward.leveledUp ? "celebrating" : good ? "happy" : "sad";

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center px-4 z-50">
      <div className="bg-panel border border-border rounded-xl max-w-md w-full p-6 relative">
        <div className="flex justify-center mb-2">
          <MascotFigure mood={mood} size={72} />
        </div>

        <p className="font-data text-xs tracking-[0.3em] text-amber mb-3 text-center">
          {result.reward.leveledUp
            ? "LEVEL UP"
            : good
              ? "MISSION LOG"
              : "DAY LOGGED"}
        </p>

        {result.reward.leveledUp && (
          <p className="text-2xl font-semibold text-amber mb-2 text-center">
            Level {result.level}
          </p>
        )}

        <p className="text-lg leading-snug mb-3">{result.reward.message}</p>

        {result.reward.closingLine && (
          <p className="text-sm font-medium text-amber leading-snug mb-4">
            {result.reward.closingLine}
          </p>
        )}

        <div className="grid grid-cols-3 gap-2 mb-5 font-data text-center">
          <div className="bg-panel-2 rounded-lg py-2">
            <p className="text-lg text-teal">{result.matchPercent}%</p>
            <p className="text-[10px] text-muted">match</p>
          </div>
          <div className="bg-panel-2 rounded-lg py-2">
            <p className="text-lg text-amber">+{result.xpEarned}</p>
            <p className="text-[10px] text-muted">xp</p>
          </div>
          <div className="bg-panel-2 rounded-lg py-2">
            <p className="text-lg">{result.streak}🔥</p>
            <p className="text-[10px] text-muted">streak</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-amber text-[#12141a] font-medium rounded-lg px-4 py-2.5 text-sm"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
