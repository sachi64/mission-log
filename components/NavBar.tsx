import Link from "next/link";
import { signOut } from "@/lib/actions/auth";

export default function NavBar({ active }: { active: "dashboard" | "timetable" | "log" }) {
  const links = [
    { href: "/dashboard", label: "Dashboard", key: "dashboard" },
    { href: "/timetable", label: "Ideal timetable", key: "timetable" },
    { href: "/log", label: "Today's log", key: "log" },
  ] as const;

  return (
    <nav className="border-b border-border">
      <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
        <p className="font-data text-xs tracking-[0.3em] text-amber">MISSION LOG</p>
        <div className="flex items-center gap-1">
          {links.map((l) => (
            <Link
              key={l.key}
              href={l.href}
              className={`px-3 py-1.5 rounded-md text-sm transition ${
                active === l.key ? "bg-panel-2 text-text" : "text-muted hover:text-text"
              }`}
            >
              {l.label}
            </Link>
          ))}
          <form action={signOut}>
            <button className="px-3 py-1.5 rounded-md text-sm text-muted hover:text-red transition">
              Sign out
            </button>
          </form>
        </div>
      </div>
    </nav>
  );
}
