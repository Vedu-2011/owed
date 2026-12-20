"use client";
// The search box in the hero. Results show as you type (MiniSearch, in the browser).
// Without JavaScript the same form sends ?q= and the server renders the same list.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { kindGroupOf, type GroupRow } from "@/lib/ui/home-data";
import { HOME_STRINGS } from "@/lib/ui/home-strings";
import { formatDollars } from "@/lib/ui/money";
import { closeNames, searchOrgs } from "@/lib/ui/search";
import type { Lang } from "@/lib/ui/strings";

const SHOWN = 8;
import { STATE_SEARCH_URL as STATE_SEARCH } from "@/lib/ui/sourced";
import { useHomeData } from "@/lib/ui/use-home-data";

const hasRows = (r: readonly GroupRow[]) => r.length > 0;
const pickRows = (d: { rows: GroupRow[] }) => d.rows;

interface HeroSearchProps {
  rows: readonly GroupRow[];
  defaultQuery: string;
  lang: Lang;
  orgBase: string;
  action: string;
  label: string;
  placeholder: string;
  button: string;
  /** Printed on the check's payee line, for looks only (the real label is `label`). */
  payTo?: string;
}

export function HeroSearch({ rows: givenRows, defaultQuery, lang, orgBase, action, label, placeholder, button, payTo }: HeroSearchProps) {
  const router = useRouter();
  // Rows come from the server only for a ?q= link; otherwise they load from /api/home-data after the page shows.
  const rows = useHomeData(givenRows, hasRows, pickRows);
  const h = HOME_STRINGS[lang];
  const [query, setQuery] = useState(defaultQuery);
  const [typed, setTyped] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const ids = { input: useId(), hint: useId(), list: useId() };
  const [ready, setReady] = useState(false);

  // Text typed before the page finished loading lives only in the input box; pick it up once React is running.
  useEffect(() => {
    const early = inputRef.current?.value ?? "";
    if (early && early !== defaultQuery) { setQuery(early.slice(0, 100)); setTyped(true); }
    setReady(true);
  }, [defaultQuery]);
  const found = query.trim() ? searchOrgs(rows, query) : [];
  const shown = found.slice(0, SHOWN);
  const close = query.trim() && found.length === 0 ? closeNames(rows, query) : [];

  const links = () => Array.from(listRef.current?.querySelectorAll<HTMLAnchorElement>("a[data-result]") ?? []);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    if (!query.trim()) { e.preventDefault(); return; }
    if (found.length === 0) return; // let the server page say "no group" too
    e.preventDefault();
    const top = found[0];
    const exact = top.name.toLowerCase() === query.trim().toLowerCase();
    if (found.length === 1 || exact) router.push(`${orgBase}/${top.ein}`);
    else links()[0]?.focus();
  }

  function onInputKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" && shown.length > 0) { e.preventDefault(); links()[0]?.focus(); }
    if (e.key === "Escape") { setQuery(""); }
  }

  function onListKey(e: KeyboardEvent<HTMLUListElement>) {
    const all = links();
    const i = all.indexOf(document.activeElement as HTMLAnchorElement);
    if (i < 0) return;
    if (e.key === "ArrowDown") { e.preventDefault(); all[Math.min(i + 1, all.length - 1)]?.focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); if (i === 0) inputRef.current?.focus(); else all[i - 1]?.focus(); }
    if (e.key === "Escape") { e.preventDefault(); inputRef.current?.focus(); }
  }

  return (
    <div className="space-y-3">
      <form action={action} method="get" role="search" onSubmit={onSubmit} className="space-y-2" data-ready={ready && rows.length > 0 ? "true" : undefined}>
        <label htmlFor={ids.input} className="block text-xl font-bold text-ink sm:text-2xl">{label}</label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          {payTo ? (
            <span aria-hidden="true" className="hidden w-24 shrink-0 pb-2 font-mono text-[12px] uppercase leading-tight tracking-[0.12em] text-quiet md:block">{payTo}</span>
          ) : null}
          <input
            ref={inputRef} id={ids.input} name="q" type="search" value={query} autoComplete="off" spellCheck={false}
            placeholder={placeholder} aria-describedby={ids.hint} aria-controls={shown.length ? ids.list : undefined}
            onChange={(e) => { setQuery(e.target.value.slice(0, 100)); setTyped(true); }}
            onKeyDown={onInputKey}
            className="min-h-16 min-w-0 flex-1 rounded-none bg-white/85 px-4 text-xl text-ink sm:min-h-[4.5rem] sm:text-2xl shadow-[inset_0_-3px_0_var(--color-ink)] transition-shadow placeholder:text-quiet hover:bg-white focus-visible:bg-white focus-visible:shadow-[inset_0_-3px_0_var(--color-money)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
          />
          <button
            type="submit"
            data-magnetic className="min-h-16 rounded-md bg-money px-10 text-xl font-bold text-paper shadow-[0_14px_30px_-12px_rgb(6_61_39/.6)] transition-[background-color,transform] duration-150 hover:bg-money-dark active:scale-[0.97] sm:min-h-[4.5rem] sm:text-2xl focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {button}
          </button>
        </div>
        <p id={ids.hint} className={`text-base text-quiet ${payTo ? "md:pl-[7.5rem]" : ""}`}>{h.findHint}</p>
      </form>

      <p aria-live="polite" className="sr-only">{typed && query.trim() && rows.length > 0 ? (found.length ? h.resultsCount(found.length) : h.noResults(query.trim())) : ""}</p>

      {query.trim() && rows.length === 0 ? <p className="text-base text-quiet" data-testid="search-loading">{h.findLoading}</p> : null}

      {query.trim() && rows.length > 0 ? (
        <div className="rounded-md bg-white p-2 text-ink shadow-[0_12px_36px_-8px_rgb(6_61_39/.35)]" data-testid="search-results">
          {found.length > 0 ? (
            <>
              <p className="px-3 pt-2 pb-1 text-[15px] text-quiet">{h.resultsCount(found.length)}</p>
              <ul id={ids.list} ref={listRef} onKeyDown={onListKey} className="space-y-1">
                {shown.map((g) => (
                  <li key={g.ein}>
                    <Link
                      href={`${orgBase}/${g.ein}`} data-result
                      className="grid min-h-12 grid-cols-[1fr_auto] items-center gap-x-4 rounded-xl px-3 py-2.5 hover:bg-green-tint focus-visible:bg-green-tint focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-focus"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-lg font-semibold" lang="en">{g.name}</span>
                        <span className="block truncate text-[15px] text-quiet">
                          <span lang="en">{g.city}</span>, {h.kinds[kindGroupOf(g.kind)]}
                        </span>
                      </span>
                      <span className="text-right">
                        {g.dollars > 0 ? (
                          <>
                            <span className="block font-mono text-xl tabular-nums text-money">{formatDollars(g.dollars)}</span>
                            <span className="block text-[15px] text-quiet">{h.confirmedShort}</span>
                          </>
                        ) : (
                          <span className="block text-[15px] text-quiet">{h.noConfirmedYet}</span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              {shown.some((g) => g.dollars <= 0) ? (
                <p className="px-3 pt-2 pb-2 text-[15px] text-quiet" data-testid="likely-help">
                  {h.likelyHelp}{" "}
                  <Link href={h.claimHref} className="font-semibold text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-focus">{h.likelyHelpLink}</Link>
                </p>
              ) : null}
            </>
          ) : (
            <div className="space-y-2 p-3" data-testid="no-results">
              <p className="text-lg font-semibold">{h.noResults(query.trim())}</p>
              <p className="text-base font-semibold" data-testid="no-match-title">{h.noMatchTitle}</p>
              <p className="text-base text-quiet">{h.noResultsHelp}</p>
              {close.length > 0 ? (
                <div data-testid="close-names">
                  <p className="text-base text-quiet">{h.closeNamesTitle}</p>
                  <ul>
                    {close.map((g) => (
                      <li key={g.ein}>
                        <Link href={`${orgBase}/${g.ein}`} className="inline-flex min-h-12 items-center text-lg font-semibold text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-focus" lang="en">{g.name}, {g.city}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <a href={STATE_SEARCH} className="inline-flex min-h-12 items-center rounded-lg font-semibold text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-focus">
                {h.stateSearch}
              </a>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
