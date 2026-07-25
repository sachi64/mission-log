"use client";

// A small animated companion, "Orbit" — pure inline SVG + CSS keyframes,
// no image assets or animation libraries. Reused anywhere in the app that
// wants a guiding voice: onboarding steps, reward moments, empty states.
// Eyes track the cursor for a bit of life; respects reduced-motion.

import { useEffect, useRef, useState } from "react";

export type MascotMood = "idle" | "happy" | "thinking" | "celebrating" | "sad";

const ANIMATION_CLASS: Record<MascotMood, string> = {
  idle: "mascot-idle",
  happy: "mascot-happy",
  thinking: "mascot-thinking",
  celebrating: "mascot-celebrating",
  sad: "mascot-sad",
};

function MouthPath({ mood }: { mood: MascotMood }) {
  switch (mood) {
    case "happy":
      return (
        <path
          d="M20 34 Q28 42 36 34"
          stroke="#12141a"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
      );
    case "celebrating":
      return (
        <path
          d="M18 32 Q28 46 38 32"
          stroke="#12141a"
          strokeWidth="2.2"
          fill="#12141a"
          fillOpacity="0.9"
          strokeLinecap="round"
        />
      );
    case "thinking":
      return (
        <path
          d="M22 35 Q28 33 34 35"
          stroke="#12141a"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
      );
    case "sad":
      return (
        <path
          d="M20 37 Q28 31 36 37"
          stroke="#12141a"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
      );
    default:
      return (
        <path
          d="M21 33 Q28 39 35 33"
          stroke="#12141a"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
      );
  }
}

export function MascotFigure({
  mood = "idle",
  size = 64,
  interactive = true,
}: {
  mood?: MascotMood;
  size?: number;
  interactive?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [gaze, setGaze] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!interactive) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    function handleMove(e: MouseEvent) {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = wrapRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const reach = 2.2; // max pupil travel, in svg units
        setGaze({ x: (dx / dist) * reach, y: (dy / dist) * reach });
      });
    }
    window.addEventListener("mousemove", handleMove);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [interactive]);

  return (
    <div
      ref={wrapRef}
      className={ANIMATION_CLASS[mood]}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 56 60"
        width={size}
        height={size}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* antenna */}
        <line
          x1="28"
          y1="4"
          x2="28"
          y2="12"
          stroke="var(--amber)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="28" cy="4" r="3" fill="var(--amber)" />

        {/* body / head — one rounded shape */}
        <rect
          x="4"
          y="12"
          width="48"
          height="42"
          rx="18"
          fill="var(--panel-2)"
          stroke="var(--border)"
          strokeWidth="1.5"
        />

        {/* visor */}
        <rect x="11" y="22" width="34" height="20" rx="10" fill="#e8e9ed" />

        {/* eyes — the group shifts slightly toward the cursor */}
        <g
          className="mascot-eye-group"
          style={{ transform: `translate(${gaze.x}px, ${gaze.y}px)` }}
        >
          <circle
            className="mascot-eye"
            cx="21"
            cy="32"
            r="3.4"
            fill="var(--amber)"
          />
          <circle
            className="mascot-eye"
            cx="35"
            cy="32"
            r="3.4"
            fill="var(--amber)"
          />
        </g>

        {/* mouth, drawn over the visor bottom edge */}
        <MouthPath mood={mood} />

        {/* cheek accent */}
        {mood === "celebrating" && (
          <>
            <circle cx="12" cy="36" r="2" fill="var(--teal)" opacity="0.8" />
            <circle cx="44" cy="36" r="2" fill="var(--teal)" opacity="0.8" />
          </>
        )}
      </svg>
    </div>
  );
}

export default function Mascot({
  message,
  mood = "idle",
  size = 56,
  align = "left",
}: {
  message: string;
  mood?: MascotMood;
  size?: number;
  align?: "left" | "right";
}) {
  return (
    <div
      className={`flex items-start gap-3 mb-6 ${align === "right" ? "flex-row-reverse text-right" : ""}`}
    >
      <MascotFigure mood={mood} size={size} />
      <div
        key={message}
        className={`bubble-pop relative bg-panel border border-border rounded-2xl px-4 py-2.5 text-sm max-w-xs ${
          align === "right" ? "rounded-tr-sm" : "rounded-tl-sm"
        }`}
      >
        {message}
      </div>
    </div>
  );
}
