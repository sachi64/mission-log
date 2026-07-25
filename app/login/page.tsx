"use client";

import { useState } from "react";
import { sendMagicLink } from "@/lib/actions/auth";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    const { error } = await sendMagicLink(email);
    if (error) {
      setError(error);
      setStatus("error");
    } else {
      setStatus("sent");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="font-data text-xs tracking-[0.3em] text-amber mb-2">MISSION LOG</p>
          <h1 className="text-2xl font-semibold">Sign in to start your run</h1>
          <p className="text-muted text-sm mt-2">
            No password — we&apos;ll email you a one-time link.
          </p>
        </div>

        {status === "sent" ? (
          <div className="bg-panel border border-border rounded-lg p-5 text-sm text-center">
            <p className="text-teal font-medium mb-1">Link sent.</p>
            <p className="text-muted">Check {email} and click the link to continue.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-panel border border-border rounded-lg px-4 py-3 text-sm outline-none focus:border-amber"
            />
            <button
              type="submit"
              disabled={status === "sending"}
              className="w-full bg-amber text-[#12141a] font-medium rounded-lg px-4 py-3 text-sm hover:opacity-90 disabled:opacity-50 transition"
            >
              {status === "sending" ? "Sending…" : "Send magic link"}
            </button>
            {status === "error" && (
              <p className="text-red text-sm text-center">{error}</p>
            )}
          </form>
        )}
      </div>
    </main>
  );
}
