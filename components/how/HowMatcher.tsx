"use client";

import { useDeferredValue, useId, useState } from "react";

import { HOW_EXAMPLES } from "./examples";
import { type HowRecord, type HowTier, MAX_NAME_LENGTH, TIER_WORDS, type TidySide, walkThrough } from "./walkthrough";

// Tier chips from docs/design/PLAN.md: the word + a shape, never color alone.
const TIER_STYLE: Record<HowTier, { chip: string; icon: string }> = {
  confirmed: { chip: "bg-[#DDEFE4] text-[#0B4A30]", icon: "✓" },
  likely: { chip: "bg-[#FBEFD3] text-[#6B4200]", icon: "≈" },
  cant_tell: { chip: "bg-[#ECEAE4] text-[#45484A]", icon: "?" },
};

const percent = (value: number) => `${Math.round(value * 100)}%`;
const oneDecimal = (value: number) => (Math.round(value * 10) / 10).toFixed(1);
const MAX_LENGTH: Record<keyof HowRecord, number> = { name: MAX_NAME_LENGTH, city: 80, zip: 12 };

interface RecordBoxProps {
  title: string;
  hint: string;
  value: HowRecord;
  onChange: (next: HowRecord) => void;
}

function RecordBox({ title, hint, value, onChange }: RecordBoxProps) {
  const id = useId();
  const field = (key: keyof HowRecord, label: string, extra: string) => (
    <div className={extra}>
      <label htmlFor={`${id}-${key}`} className="block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <input
        id={`${id}-${key}`}
        value={value[key]}
        onChange={(event) => onChange({ ...value, [key]: event.target.value })}
        autoComplete="off"
        maxLength={MAX_LENGTH[key]}
        spellCheck={false}
        inputMode={key === "zip" ? "numeric" : "text"}
        className="mt-1 min-h-12 w-full rounded-xl bg-[#F1EEE6] px-3 py-3 text-lg text-[#1C2420] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#1C2420]"
      />
    </div>
  );
  return (
    <fieldset className="rounded-2xl bg-white p-4 shadow-sm sm:p-5">
      <legend className="sr-only">{title}</legend>
      <p aria-hidden="true" className="text-base font-bold text-slate-900">{title}</p>
      <p className="mb-3 text-sm text-slate-600">{hint}</p>
      <div className="grid grid-cols-3 gap-3">
        {field("name", "Group name", "col-span-3")}
        {field("city", "Town", "col-span-2")}
        {field("zip", "ZIP code", "col-span-1")}
      </div>
    </fieldset>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="rounded-2xl bg-white p-4 shadow-sm sm:p-5">
      <h3 className="flex items-center gap-3 text-lg font-bold text-slate-900">
        <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#DDEFE4] text-[#0B4A30]">
          {n}
        </span>
        <span>
          <span className="sr-only">Step {n}: </span>
          {title}
        </span>
      </h3>
      <div className="mt-3 space-y-2 text-base text-slate-800">{children}</div>
    </li>
  );
}

function Chip({ word, tone }: { word: string; tone: "shared" | "only" }) {
  const style = tone === "shared" ? "bg-[#DDEFE4] text-[#0B4A30]" : "bg-[#ECEAE4] text-[#45484A]";
  return <span className={`inline-block rounded-full px-3 py-1 font-mono text-sm ${style}`}>{word}</span>;
}

function TidyRow({ side, label }: { side: TidySide; label: string }) {
  return (
    <p>
      <span className="font-semibold">{label}:</span> “{side.original || "(empty)"}” →{" "}
      <span className="rounded bg-[#F1EEE6] px-2 py-0.5 font-mono">{side.tidied || "(empty)"}</span>
    </p>
  );
}

function ShortForms({ side, label }: { side: TidySide; label: string }) {
  if (!side.expansions.length && !side.setAside) return <p>{label}: nothing to change.</p>;
  return (
    <p>
      <span className="font-semibold">{label}:</span>{" "}
      {side.expansions.map(({ short, long }) => (
        <span key={short} className="mr-2">
          <span className="font-mono">{short}</span> → <span className="font-mono">{long}</span>
        </span>
      ))}
      {side.setAside && (
        <span>
          (set aside <span className="font-mono">{side.setAside}</span>, because endings like “Inc.” don&apos;t tell groups apart)
        </span>
      )}
    </p>
  );
}

export function HowMatcher() {
  const [left, setLeft] = useState<HowRecord>(HOW_EXAMPLES[0].left);
  const [right, setRight] = useState<HowRecord>(HOW_EXAMPLES[0].right);
  const shown = walkThrough(useDeferredValue(left), useDeferredValue(right));
  const tier = TIER_WORDS[shown.tier];

  const { place } = shown;
  const missingFor = (present: [boolean, boolean]) =>
    !present[0] && !present[1] ? null : !present[0] ? "A" : !present[1] ? "B" : null;
  const townLine = place.sameCity
    ? "Same town ✓"
    : place.cityConflict
      ? "Different towns ✗"
      : missingFor(place.cities)
        ? `The town is missing for ${missingFor(place.cities)}.`
        : "No towns to compare.";
  const badZip = place.zips.findIndex((zip) => zip === "not_five_digits");
  const zipLine = place.sameZip
    ? "Same ZIP code ✓"
    : place.zipConflict
      ? "Different ZIP codes ✗"
      : badZip >= 0
        ? `The ZIP code for ${badZip === 0 ? "A" : "B"} isn't a 5-digit ZIP, so it can't be used.`
        : missingFor([place.zips[0] === "ok", place.zips[1] === "ok"])
          ? `The ZIP code is missing for ${missingFor([place.zips[0] === "ok", place.zips[1] === "ok"])}.`
          : "No ZIP codes to compare.";

  return (
    <div className="space-y-6">
      <section aria-labelledby="try-heading" className="space-y-3">
        <h2 id="try-heading" className="text-xl font-bold text-slate-900">Try it: type two names</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Load an example">
          {HOW_EXAMPLES.map((example) => (
            <button
              key={example.label}
              type="button"
              onClick={() => {
                setLeft(example.left);
                setRight(example.right);
              }}
              className="min-h-12 rounded-full bg-white px-4 py-2 font-semibold text-[#0E5A3A] shadow-sm hover:bg-[#F1EEE6] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]"
            >
              Example: {example.label}
            </button>
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <RecordBox title="Name A" hint="How the State's list wrote it" value={left} onChange={setLeft} />
          <RecordBox title="Name B" hint="How the IRS charity list wrote it" value={right} onChange={setRight} />
        </div>
        <p className="text-sm text-slate-600">All examples are made up. Nothing you type is saved or sent anywhere.</p>
      </section>

      <section aria-labelledby="steps-heading">
        <h2 id="steps-heading" className="mb-3 text-xl font-bold text-slate-900">What the computer does</h2>
        <ol className="space-y-3">
          <Step n={1} title="Tidy up">
            <p>Make everything lowercase, take out dots and commas, turn “&amp;” into “and”, and drop a “The” at the start.</p>
            <TidyRow side={shown.left} label="A" />
            <TidyRow side={shown.right} label="B" />
          </Step>

          <Step n={2} title="Spell out short forms">
            <p>Only a short, checked list: PTA, PTSA, PTO, Assn, Fndn, Ctr, Elem.</p>
            <ShortForms side={shown.left} label="A" />
            <ShortForms side={shown.right} label="B" />
          </Step>

          <Step n={3} title="Count the same words">
            {shown.words.shared.length ? (
              <ul className="flex flex-wrap gap-2" aria-label="Words in both names">
                {shown.words.shared.map((word) => (
                  <li key={`s-${word}`}>
                    <Chip word={word} tone="shared" />
                  </li>
                ))}
              </ul>
            ) : (
              <p>No words in common.</p>
            )}
            {(shown.words.onlyLeft.length > 0 || shown.words.onlyRight.length > 0) && (
              <p className="text-slate-700">
                Only in A: {shown.words.onlyLeft.join(", ") || "none"} · Only in B: {shown.words.onlyRight.join(", ") || "none"}
              </p>
            )}
            <p>
              <strong>{shown.words.shared.length} of {shown.words.union}</strong> different words match ={" "}
              <strong>{percent(shown.words.similarity)}</strong>.
            </p>
          </Step>

          <Step n={4} title="Count letter changes">
            <p>
              How many letters must you add, remove or swap to turn A into B?{" "}
              <strong>{shown.letters.changes}</strong> {shown.letters.changes === 1 ? "change" : "changes"} out of{" "}
              {shown.letters.longest} letters and spaces, so they are <strong>{percent(shown.letters.similarity)}</strong> alike.
            </p>
          </Step>

          <Step n={5} title="Make one score">
            {shown.exactName ? (
              <p>After tidying, the names are exactly the same, so the score is <strong>100</strong>.</p>
            ) : (
              <>
                <p>Words count for 60 points and letters for 40 points:</p>
                <ul className="list-disc space-y-1 pl-6">
                  <li>
                    words: {oneDecimal(shown.words.similarity * 100)}% of 60 = {oneDecimal(60 * shown.words.similarity)}
                  </li>
                  <li>
                    letters: {oneDecimal(shown.letters.similarity * 100)}% of 40 = {oneDecimal(40 * shown.letters.similarity)}
                  </li>
                </ul>
                <p>
                  Add them up: <strong>{shown.nameScore}</strong> out of 100. (All numbers are rounded, so the parts
                  can be 0.1 off.)
                </p>
              </>
            )}
            <div className="relative h-4 rounded-full bg-slate-200" aria-hidden="true">
              <div className="h-full rounded-full bg-[#0E5A3A]" style={{ width: `${shown.nameScore}%` }} />
              <div className="absolute inset-y-[-4px] left-[80%] w-1 rounded bg-slate-900" />
            </div>
            <p className="text-sm text-slate-700">The black line is 80: a name needs at least 80 to be “Likely”.</p>
          </Step>

          <Step n={6} title="Check the town and ZIP code">
            <p>{townLine}</p>
            <p>{zipLine}</p>
          </Step>

          <Step n={7} title="Decide">
            <p className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xl font-semibold ${TIER_STYLE[shown.tier].chip}`}>
              <span aria-hidden="true">{TIER_STYLE[shown.tier].icon}</span>
              <span data-testid="tier">{tier.title}</span>
            </p>
            <p>{tier.meaning}</p>
            <ul className="list-disc space-y-1 pl-6">
              {shown.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
            <p className="text-sm text-slate-700">
              Here the computer compares just these two names. With the real lists it also checks that no other group
              is just as close before it picks one.
            </p>
          </Step>
        </ol>
      </section>

      <p role="status" aria-live="polite" className="sr-only">
        Decision: {tier.title}. {shown.reasons.join(" ")}
      </p>
    </div>
  );
}
