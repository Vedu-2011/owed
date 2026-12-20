"use client";
// "Show me a random find": swaps in one real Confirmed match with its proof. The first card is the same on the
// server and in the browser (no flash); a new card is picked only when someone presses the button.
import Link from "next/link";
import { useState } from "react";
import { Shuffle } from "lucide-react";
import { KindIcon } from "@/components/home/KindIcon";
import { kindGroupOf, type FindCard } from "@/lib/ui/home-data";
import { HOME_STRINGS } from "@/lib/ui/home-strings";
import { formatDollars } from "@/lib/ui/money";
import type { Lang } from "@/lib/ui/strings";
import { plainWhy } from "@/lib/ui/why-words";

interface RandomFindProps { pool: readonly FindCard[]; orgBase: string; lang: Lang }

export function RandomFind({ pool, orgBase, lang }: RandomFindProps) {
  const h = HOME_STRINGS[lang];
  const [index, setIndex] = useState(0);
  const [pressed, setPressed] = useState(false);
  if (pool.length === 0) return null;
  const card = pool[index];

  function next() {
    let i = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && i === index) i = (i + 1) % pool.length;
    setIndex(i);
    setPressed(true);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-2xl">{h.findCardTitle}</h3>
        <button
          type="button" onClick={next}
          className="inline-flex min-h-12 items-center gap-2 rounded-md bg-money px-5 transition-[background-color,transform] active:translate-y-px text-lg font-semibold text-white hover:bg-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <Shuffle aria-hidden="true" className="size-5" />
          {pressed ? h.findButtonNext : h.findButtonFirst}
        </button>
      </div>
      <div
        aria-live="polite" data-testid="random-find" data-ein={card.ein}
        className="check-face security-paper grid gap-5 rounded-md p-5 sm:grid-cols-[1fr_auto] sm:p-7"
      >
        <div className="min-w-0 space-y-2">
          <p className="flex items-center gap-2 text-base text-quiet">
            <KindIcon group={kindGroupOf(card.kind)} />
            <span>{h.kinds[kindGroupOf(card.kind)]}, <span lang="en">{card.city}</span></span>
          </p>
          <p className="text-xl font-semibold leading-snug sm:text-2xl" lang="en">{card.name}</p>
          <p className="text-base text-quiet">{h.findWhat(card.type, card.holder)}</p>
        </div>
        <p className="w-fit self-start bg-white/85 px-3 py-1 font-mono text-4xl font-semibold text-money shadow-[inset_0_0_0_2px_var(--color-ink)] sm:justify-self-end sm:text-5xl">{formatDollars(card.amount)}</p>
        <div className="space-y-2 rounded-sm bg-green-tint/80 p-4 sm:col-span-2">
          <p className="font-semibold text-green-ink">{h.findWhy}</p>
          <ul className="space-y-1 text-base text-green-ink">
            {card.why.map((w) => plainWhy(w, lang)).map((w) => (
              <li key={w.text} className="flex gap-2"><span aria-hidden="true">✓</span><span lang={w.lang}>{w.text}</span></li>
            ))}
          </ul>
        </div>
        <Link
          href={`${orgBase}/${card.ein}`}
          className="inline-flex min-h-12 items-center text-lg font-semibold text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus sm:col-span-2"
        >
          {h.seeProofFor(card.name)}
        </Link>
      </div>
    </div>
  );
}
