"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  type Answer,
  type LabelEntry,
  type LabelsFile,
  type Pair,
  countAnswered,
  nextPairIndex,
} from "./store";
import { LABEL_KEY_HEADER } from "./key";

const API = "/label/api";

const CHOICES: ReadonlyArray<{ answer: Answer; key: string; text: string; tone: string }> = [
  { answer: "same", key: "1", text: "Same group", tone: "bg-emerald-700 hover:bg-emerald-800 text-white" },
  { answer: "different", key: "2", text: "Different", tone: "bg-rose-700 hover:bg-rose-800 text-white" },
  { answer: "cant_tell", key: "3", text: "Can't tell", tone: "bg-amber-400 hover:bg-amber-500 text-amber-950" },
];

const ANSWER_WORDS: Record<Answer, string> = {
  same: "Same group",
  different: "Different",
  cant_tell: "Can't tell",
};

/** What a screen reader hears when a new pair appears (the cards change without moving focus). */
function describePair(pair: Pair | undefined): string {
  if (!pair) return "All pairs are done.";
  const side = (name: string, city: string | null, zip: string | null) =>
    `${name}, ${city ?? "no city"}, ${zip ?? "no ZIP"}`;
  return `Next pair. State's list: ${side(pair.owner.name, pair.owner.city, pair.owner.zip)}. IRS list: ${side(
    pair.org.name,
    pair.org.city,
    pair.org.zip,
  )}${pair.org.sortName ? `, also listed as ${pair.org.sortName}` : ""}.`;
}

type Loaded = { madeUp: boolean; pairSet: string; pairs: Pair[]; labels: LabelEntry[] };

class StaleScreen extends Error {}

async function callApi(labelKey: string, method: "GET" | "POST" | "DELETE", body?: unknown) {
  const response = await fetch(API, {
    method,
    headers: { [LABEL_KEY_HEADER]: labelKey, ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const message = typeof data.error === "string" ? data.error : "Could not reach the label tool.";
    throw response.status === 409 ? new StaleScreen(message) : new Error(message);
  }
  return data;
}

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className={value ? "text-base sm:text-xl text-slate-900 break-words" : "text-base text-slate-400 italic"}>
        {value ?? "not in the file"}
      </dd>
    </div>
  );
}

function RecordCard({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-3 sm:p-6 shadow-sm" aria-label={heading}>
      <h2 className="mb-3 text-sm font-bold text-slate-700 sm:text-base">{heading}</h2>
      <dl className="space-y-3">{children}</dl>
    </section>
  );
}

interface LabelToolProps {
  labelKey: string;
  phoneUrls?: string[];
}

export function LabelTool({ labelKey, phoneUrls = [] }: LabelToolProps) {
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const busyRef = useRef(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      setData((await callApi(labelKey, "GET")) as unknown as Loaded);
    } catch (problem) {
      setError((problem as Error).message);
    }
  }, [labelKey]);

  useEffect(() => {
    let alive = true;
    callApi(labelKey, "GET")
      .then((loaded) => {
        if (alive) setData(loaded as unknown as Loaded);
      })
      .catch((problem: unknown) => {
        if (alive) setError(problem instanceof Error ? problem.message : "Could not load the pairs.");
      });
    return () => {
      alive = false;
    };
  }, [labelKey]);

  const labels: LabelsFile = { version: 1, pairSet: data?.pairSet ?? null, labels: data?.labels ?? [] };
  const pairs = useMemo(() => data?.pairs ?? [], [data?.pairs]);
  const index = data ? nextPairIndex(pairs, labels) : -1;
  const pair = index >= 0 ? pairs[index] : null;
  const answered = countAnswered(pairs, labels);
  const last = labels.labels.at(-1) ?? null;

  const run = useCallback(async (task: () => Promise<Record<string, unknown>>, done: (labels: LabelEntry[]) => string) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    setStatus("");
    try {
      const result = await task();
      const nextLabels = result.labels as LabelEntry[];
      setData((current) => (current ? { ...current, labels: nextLabels } : current));
      setStatus(done(nextLabels));
    } catch (problem) {
      setError((problem as Error).message);
      // Another screen saved first (or the pairs file changed): show the real state, change nothing.
      if (problem instanceof StaleScreen) {
        try {
          setData((await callApi(labelKey, "GET")) as unknown as Loaded);
        } catch (reload) {
          setError((reload as Error).message);
        }
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [labelKey]);

  const answer = useCallback(
    (choice: Answer) => {
      if (!pair) return;
      void run(
        () => callApi(labelKey, "POST", { id: pair.id, answer: choice, pairSet: data?.pairSet }),
        (saved) =>
          `Saved "${ANSWER_WORDS[choice]}". ${saved.length} of ${pairs.length} done. ${describePair(
            pairs[nextPairIndex(pairs, { version: 1, pairSet: null, labels: saved })],
          )}`,
      );
    },
    [pair, pairs, run, labelKey, data?.pairSet],
  );

  const undo = useCallback(() => {
    if (!last) return;
    void run(
      () => callApi(labelKey, "DELETE", { expectId: last.id, expectAt: last.at }),
      () => `Undid "${ANSWER_WORDS[last.answer]}". ${describePair(pairs.find((item) => item.id === last.id))}`,
    );
  }, [last, pairs, run, labelKey]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      // Holding a key down must not answer (or undo) more than one pair.
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      const choice = CHOICES.find((item) => item.key === event.key);
      if (choice) {
        event.preventDefault();
        answer(choice.answer);
      } else if (event.key === "u" || event.key === "U" || event.key === "Backspace") {
        event.preventDefault();
        undo();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answer, undo]);

  return (
    <div className="min-h-dvh bg-slate-100">
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col gap-4 px-3 py-4 sm:px-6 sm:py-8">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-xl font-bold text-slate-900 sm:text-3xl">Are these the same group?</h1>
        {data && (
          <p className="text-base font-semibold text-slate-700 sm:text-lg" data-testid="progress-text">
            {pair ? `${answered + 1} of ${pairs.length}` : `${answered} of ${pairs.length}`}
          </p>
        )}
      </header>

      {data && (
        <div
          role="progressbar"
          aria-label="Pairs answered"
          aria-valuemin={0}
          aria-valuemax={pairs.length}
          aria-valuenow={answered}
          className="h-3 overflow-hidden rounded-full bg-slate-200"
        >
          <div className="h-full rounded-full bg-sky-600 transition-[width]" style={{ width: `${(answered / Math.max(pairs.length, 1)) * 100}%` }} />
        </div>
      )}

      {data?.madeUp && (
        <p className="rounded-xl bg-amber-100 px-4 py-2 text-sm text-amber-950">
          Practice pairs — every name here is made up.
        </p>
      )}

      {error && (
        <div role="alert" className="rounded-xl bg-rose-100 px-4 py-3 text-rose-950">
          <p>{error}</p>
          <button type="button" onClick={() => void load()} className="mt-2 rounded-lg bg-rose-700 px-4 py-2 font-semibold text-white">
            Try again
          </button>
        </div>
      )}

      {!data && !error && <p className="text-slate-600">Loading pairs…</p>}

      {pair && (
        <>
          <div className="grid grid-cols-2 gap-2 sm:gap-4" data-testid="pair" data-pair-id={pair.id}>
            <RecordCard heading="State's unclaimed money list">
              <Field label="Owner name" value={pair.owner.name} />
              <Field label="City" value={pair.owner.city} />
              <Field label="ZIP" value={pair.owner.zip} />
            </RecordCard>
            <RecordCard heading="IRS charity list">
              <Field label="Name" value={pair.org.name} />
              {pair.org.sortName && <Field label="Also listed as" value={pair.org.sortName} />}
              <Field label="City" value={pair.org.city} />
              <Field label="ZIP" value={pair.org.zip} />
            </RecordCard>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {CHOICES.map((choice) => (
              <button
                key={choice.answer}
                type="button"
                aria-disabled={busy}
                onClick={() => answer(choice.answer)}
                aria-keyshortcuts={choice.key}
                className={`min-h-16 rounded-2xl px-4 py-4 text-xl font-bold shadow-sm transition-colors focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-sky-700 aria-disabled:opacity-60 ${choice.tone}`}
              >
                {choice.text} <span className="ml-1 text-lg font-semibold">({choice.key})</span>
              </button>
            ))}
          </div>
        </>
      )}

      {data && !pair && (
        <section className="rounded-2xl bg-emerald-100 p-6 text-emerald-950">
          <h2 className="text-2xl font-bold">All {pairs.length} pairs done. Thank you!</h2>
          <p className="mt-1">Every answer is saved. You can close this page.</p>
        </section>
      )}

      {data && (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={undo}
            aria-disabled={busy || !last}
            aria-keyshortcuts="U Backspace"
            className="rounded-xl bg-white px-5 py-3 text-lg font-semibold text-slate-800 shadow-sm hover:bg-slate-50 focus-visible:outline-4 focus-visible:outline-sky-700 aria-disabled:opacity-50"
          >
            Undo (U)
          </button>
          {last && <p className="text-slate-600">Last answer: {ANSWER_WORDS[last.answer]}</p>}
        </div>
      )}

      <p role="status" aria-live="polite" className="min-h-6 text-slate-700" data-testid="status">
        {status}
      </p>

      <footer className="mt-auto space-y-2 text-sm text-slate-600">
        <p>Keys: 1 = same · 2 = different · 3 = can&apos;t tell · U = undo. Each answer is saved right away; close any time and you&apos;ll pick up where you stopped.</p>
        {phoneUrls.length > 0 && (
          <p>
            On your phone (same Wi-Fi): <span className="font-mono">{phoneUrls.join("  or  ")}</span>
          </p>
        )}
        <p>This page only works on this computer. It never goes online.</p>
        <p className="font-semibold">Owed is not the State. Claiming is free on the State Controller&apos;s site. Never pay anyone to claim.</p>
      </footer>
    </main>
    </div>
  );
}
