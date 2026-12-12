"use client";
import { useState } from "react";
import { UI_STRINGS, type Lang } from "@/lib/ui/strings";

type State = "idle" | "sending" | "thanks" | "error";

export function NotUsButton({ ein, lang = "en" }: { ein: string; lang?: Lang }) {
  const t = UI_STRINGS[lang];
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");

  async function send() {
    setState("sending");
    try {
      const res = await fetch("/api/not-us", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ein }) });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) { setMessage(lang === "es" ? t.notUsFail : (data.error ?? t.notUsFail)); setState("error"); return; }
      setState("thanks");
    } catch {
      setMessage(t.notUsNet); setState("error");
    }
  }

  return (
    <div className="space-y-2" id="not-us">
      <button
        type="button" onClick={send} disabled={state === "sending" || state === "thanks"}
        className="min-h-12 rounded-xl bg-gray-tint px-6 text-lg font-semibold text-gray-ink hover:bg-field disabled:opacity-70"
      >
        {t.notUsButton}
      </button>
      <p role="status" aria-live="polite" className="text-base text-quiet">
        {state === "thanks" && t.notUsThanks}
        {state === "error" && message}
      </p>
    </div>
  );
}
