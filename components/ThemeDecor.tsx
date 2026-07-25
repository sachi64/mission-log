"use client";

// Fills the empty side margins on wide screens with icons that match the
// user's chosen reward theme (rocket + star for space, clapperboard + film
// strip for movies, etc.) instead of leaving them bare. Purely decorative —
// pointer-events disabled, hidden below lg so it never crowds mobile.
// Syncs live with document.documentElement's data-theme so it updates
// during onboarding preview the same way the color palette and cursor do.

import { useEffect, useState } from "react";
import type { PresetInterest } from "@/lib/rewards-data";

function Icon({ theme }: { theme: string }) {
  const stroke = "var(--panel)";
  switch (theme as PresetInterest) {
    case "movies":
      return (
        <svg viewBox="0 0 56 56" width="52" height="52">
          <polygon
            points="6,20 14,8 22,20"
            fill="var(--teal)"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <polygon
            points="22,20 30,8 38,20"
            fill="var(--teal)"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <polygon
            points="38,20 46,8 50,20"
            fill="var(--teal)"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <rect
            x="6"
            y="20"
            width="44"
            height="24"
            rx="3"
            fill="var(--amber)"
            stroke={stroke}
            strokeWidth="1.5"
          />
        </svg>
      );
    case "books":
      return (
        <svg viewBox="0 0 56 56" width="52" height="52">
          <path
            d="M8 12 Q20 6 26 12 L26 46 Q20 40 8 46 Z"
            fill="var(--amber)"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <path
            d="M48 12 Q36 6 30 12 L30 46 Q36 40 48 46 Z"
            fill="var(--amber)"
            stroke={stroke}
            strokeWidth="1.5"
          />
        </svg>
      );
    case "politics":
      return (
        <svg viewBox="0 0 56 56" width="52" height="52">
          <line
            x1="14"
            y1="6"
            x2="14"
            y2="50"
            stroke="var(--panel-2)"
            strokeWidth="3"
          />
          <path
            d="M14 8 L46 16 L14 24 Z"
            fill="var(--amber)"
            stroke={stroke}
            strokeWidth="1.5"
          />
        </svg>
      );
    case "music":
      return (
        <svg viewBox="0 0 56 56" width="52" height="52">
          <circle
            cx="16"
            cy="40"
            r="8"
            fill="var(--amber)"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <circle
            cx="38"
            cy="34"
            r="8"
            fill="var(--teal)"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <rect x="22" y="8" width="4" height="34" fill="var(--panel-2)" />
          <rect x="44" y="6" width="4" height="30" fill="var(--panel-2)" />
          <path
            d="M22 8 C34 10 40 16 44 6"
            fill="none"
            stroke="var(--panel-2)"
            strokeWidth="3"
          />
        </svg>
      );
    case "sports":
      return (
        <svg viewBox="0 0 56 56" width="52" height="52">
          <path
            d="M16 8 H40 V20 Q40 32 28 32 Q16 32 16 20 Z"
            fill="var(--amber)"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <rect
            x="24"
            y="32"
            width="8"
            height="10"
            fill="var(--amber)"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <rect
            x="18"
            y="42"
            width="20"
            height="6"
            rx="2"
            fill="var(--amber)"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <path
            d="M16 10 C8 10 8 22 16 22"
            fill="none"
            stroke={stroke}
            strokeWidth="2"
          />
          <path
            d="M40 10 C48 10 48 22 40 22"
            fill="none"
            stroke={stroke}
            strokeWidth="2"
          />
        </svg>
      );
    case "tech":
      return (
        <svg viewBox="0 0 56 56" width="52" height="52">
          <rect
            x="12"
            y="12"
            width="32"
            height="32"
            rx="4"
            fill="var(--amber)"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <circle cx="28" cy="28" r="6" fill="var(--panel)" />
          {[16, 28, 40].map((x) => (
            <line
              key={`t${x}`}
              x1={x}
              y1="2"
              x2={x}
              y2="12"
              stroke={stroke}
              strokeWidth="2"
            />
          ))}
          {[16, 28, 40].map((x) => (
            <line
              key={`b${x}`}
              x1={x}
              y1="44"
              x2={x}
              y2="54"
              stroke={stroke}
              strokeWidth="2"
            />
          ))}
        </svg>
      );
    case "art":
      return (
        <svg viewBox="0 0 56 56" width="52" height="52">
          <path
            d="M38 8 L48 18 L26 40 L16 30 Z"
            fill="var(--teal)"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <path
            d="M16 30 L8 48 L26 40 Z"
            fill="var(--amber)"
            stroke={stroke}
            strokeWidth="1.5"
          />
        </svg>
      );
    default:
      // space
      return (
        <svg viewBox="0 0 56 56" width="52" height="52">
          <path
            d="M28 4 C36 12 38 24 34 36 L22 36 C18 24 20 12 28 4 Z"
            fill="var(--amber)"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <circle cx="28" cy="18" r="4" fill="var(--panel)" />
          <path
            d="M22 36 L16 48 L22 44 Z"
            fill="var(--amber)"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <path
            d="M34 36 L40 48 L34 44 Z"
            fill="var(--amber)"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <path d="M24 38 L28 52 L32 38 Z" fill="var(--teal)" />
        </svg>
      );
  }
}

function StarAccent() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18">
      <path
        d="M12 2 L14 9 L21 9 L15.5 13.5 L17.5 21 L12 16.5 L6.5 21 L8.5 13.5 L3 9 L10 9 Z"
        fill="var(--teal)"
        opacity="0.8"
      />
    </svg>
  );
}

export default function ThemeDecor({ initialTheme }: { initialTheme: string }) {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    const el = document.documentElement;
    const observer = new MutationObserver(() => {
      setTheme(el.dataset.theme ?? initialTheme);
    });
    observer.observe(el, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, [initialTheme]);

  return (
    <div
      className="hidden lg:block pointer-events-none fixed inset-0 -z-10"
      aria-hidden="true"
    >
      <div className="mascot-idle absolute left-10 top-24 opacity-20">
        <Icon theme={theme} />
      </div>
      <div className="mascot-thinking absolute left-16 bottom-32 opacity-15">
        <StarAccent />
      </div>
      <div className="mascot-happy absolute right-10 top-1/3 opacity-20">
        <Icon theme={theme} />
      </div>
      <div className="mascot-idle absolute right-20 bottom-20 opacity-15">
        <StarAccent />
      </div>
    </div>
  );
}
