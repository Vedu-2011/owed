"use client";
import { useState } from "react";

type State = "idle" | "sending" | "thanks" | "error";

export function NotUsButton({ ein }: { ein: string }) {
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");

  async function send() {
    setState("sending");
    try {
      const res = await fetch("/api/not-us", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ein }) });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) { setMessage(data.error ?? "Something went wrong. Please try again."); setState("error"); return; }
      setState("thanks");
    } catch {
      setMessage("We could not reach the site. Please try again."); setState("error");
    }
  }

  return (
    <div className="space-y-2" id="not-us">
      <button
        type="button" onClick={send} disabled={state === "sending" || state === "thanks"}
        className="min-h-12 rounded-xl bg-gray-tint px-6 text-lg font-semibold text-gray-ink hover:bg-field disabled:opacity-70"
      >
        This isn&apos;t my group
      </button>
      <p role="status" aria-live="polite" className="text-base text-quiet">
        {state === "thanks" && "Thank you. We counted it. We do not save who you are."}
        {state === "error" && message}
      </p>
    </div>
  );
}
