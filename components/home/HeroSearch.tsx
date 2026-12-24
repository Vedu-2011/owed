"use client";
// The search box in the hero. Results show as you type (MiniSearch, in the browser).
// The same form also sends ?q=, and the server page then holds the list (it needs JavaScript to be put in place).
import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import type { ActionData } from "@/lib/check/action";
import { actionStrings } from "@/lib/ui/action-strings";
import { kindGroupOf, type GroupRow } from "@/lib/ui/home-data";
import { EARLY_DONE_EVENT } from "@/lib/ui/early-typing";
import { HOME_STRINGS } from "@/lib/ui/home-strings";
import { formatDollars } from "@/lib/ui/money";
import { closeNames, searchOrgs } from "@/lib/ui/search";
import type { Lang } from "@/lib/ui/strings";

const SHOWN = 8;
import { STATE_SEARCH_URL as STATE_SEARCH } from "@/lib/ui/sourced";
import { TRY_SAMPLE_EVENT, type TrySample } from "@/lib/ui/try-sample";
import { useHomeData } from "@/lib/ui/use-home-data";
import { ActionPicker } from "./ActionPicker";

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
  /** Shown under the box until someone searches: a still of one real result. */
  sample?: ReactNode;
}

export function HeroSearch({ rows: givenRows, defaultQuery, lang, orgBase, action, label, placeholder, button, sample }: HeroSearchProps) {
  // Rows come from the server only for a ?q= link; otherwise they load from /api/home-data after the page shows.
  const rows = useHomeData(givenRows, hasRows, pickRows);
  const h = HOME_STRINGS[lang];
  const a = actionStrings(lang);
  const [query, setQuery] = useState(defaultQuery);
  const [typed, setTyped] = useState(false);
  // The group the visitor picked (a tap, or Enter on an exact name). A single result shows its card on its own.
  const [picked, setPicked] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  // The "try it" button names its group, so its card can open before the list of groups has loaded.
  const [sampleEin, setSampleEin] = useState<string | null>(null);
  // Counts the tries, so a second click loads the card again (after a failed load), moves focus and is read out again.
  const [tries, setTries] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const ids = { input: useId(), hint: useId(), list: useId() };
  const [ready, setReady] = useState(false);

  // Text typed before the page finished loading lives only in the input box; pick it up once React is running.
  // (The event first lets the early-typing script hand over anything typed into the loading shell's box, then switches it off.)
  useEffect(() => {
    window.dispatchEvent(new Event(EARLY_DONE_EVENT));
    const early = inputRef.current?.value ?? "";
    if (early && early !== defaultQuery) { setQuery(early.slice(0, 100)); setTyped(true); }
    setReady(true);
  }, [defaultQuery]);

  useEffect(() => {
    const onTry = (e: Event) => {
      const { ein, name } = (e as CustomEvent<TrySample>).detail;
      e.preventDefault(); // tells the button that the search box took it
      if (inputRef.current) inputRef.current.value = name;
      setQuery(name); setTyped(false); setAnnounce(""); setSampleEin(ein); setPicked(ein); setTries((n) => n + 1);
      // On a phone the panel sits under the button: bring it up so the result is what you see. On a wide screen the
      // panel is beside the button, so the page stays still unless the result would be off the screen.
      const panel = panelRef.current;
      const low = window.matchMedia("(min-width: 1024px)").matches ? 0.6 : 0.3;
      if (panel && panel.getBoundingClientRect().top > window.innerHeight * low) panel.scrollIntoView({ block: "start" });
    };
    window.addEventListener(TRY_SAMPLE_EVENT, onTry);
    return () => window.removeEventListener(TRY_SAMPLE_EVENT, onTry);
  }, []);
  const found = query.trim() ? searchOrgs(rows, query) : [];
  const shown = found.slice(0, SHOWN);
  const close = query.trim() && found.length === 0 ? closeNames(rows, query) : [];
  // The card needs the browser to load its facts, so before the page is running the plain list shows (it links to the group page, which has the card).
  const trying = picked !== null && picked === sampleEin;
  const activeEin = !ready ? null : picked && (trying || found.some((g) => g.ein === picked)) ? picked : found.length === 1 ? found[0].ein : null;
  const manyResults = found.length > 1;

  const links = () => Array.from(listRef.current?.querySelectorAll<HTMLAnchorElement>("a[data-result]") ?? []);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    if (!query.trim()) { e.preventDefault(); return; }
    if (found.length === 0) return; // let the server page say "no group" too
    e.preventDefault();
    const top = found[0];
    const exact = top.name.toLowerCase() === query.trim().toLowerCase();
    if (found.length === 1 || exact) setPicked(top.ein);
    else links()[0]?.focus();
  }

  function onInputKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" && shown.length > 0) { e.preventDefault(); links()[0]?.focus(); }
    if (e.key === "Escape") { setQuery(""); setPicked(null); setAnnounce(""); if (inputRef.current) inputRef.current.value = ""; }
  }

  function onData(d: ActionData | null) {
    if (d?.state === "confirmed") setAnnounce(a.announce(d.name, formatDollars(d.confirmedCents / 100, { cents: true })));
  }

  function onPick(e: MouseEvent<HTMLAnchorElement>, ein: string) {
    // A plain tap shows the card here; a new-tab or modified click still opens the group page.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setPicked(ein);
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
    <div ref={panelRef} className="fx-panel">
      <form action={action} method="get" role="search" onSubmit={onSubmit} className="space-y-2" data-ready={ready && rows.length > 0 ? "true" : undefined}>
        <label htmlFor={ids.input} className="block text-lg font-semibold text-ink">{label}</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            ref={inputRef} id={ids.input} name="q" type="search" defaultValue={defaultQuery} maxLength={100} autoComplete="off" spellCheck={false}
            placeholder={placeholder} aria-describedby={ids.hint} aria-controls={shown.length && !activeEin ? ids.list : undefined}
            onChange={(e) => { setQuery(e.target.value.slice(0, 100)); setTyped(true); setPicked(null); setAnnounce(""); }}
            onKeyDown={onInputKey}
            className="min-h-14 flex-1 rounded-xl bg-white px-4 text-lg text-ink shadow-[inset_0_0_0_2px_var(--color-money)] placeholder:text-quiet focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
          />
          <button
            type="submit"
            className="min-h-14 rounded-xl bg-money px-7 text-lg font-semibold text-white hover:bg-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {button}
          </button>
        </div>
        <p id={ids.hint} className="sr-only">{h.findHint}</p>
      </form>

      <p aria-live="polite" className="sr-only">{announce || (typed && query.trim() && rows.length > 0 ? (found.length ? h.resultsCount(found.length) : h.noResults(query.trim())) : "")}</p>

      {query.trim() && rows.length === 0 && !trying ? <p className="text-[15px] text-quiet" data-testid="search-loading">{h.findLoading}</p> : null}

      {!query.trim() ? sample : null}

      {query.trim() && (rows.length > 0 || trying) ? (
        <div className="rounded-xl bg-white p-2 text-ink" data-testid="search-results">
          {activeEin ? (
            <div data-testid="search-action">
              {picked && manyResults ? (
                <button type="button" onClick={() => { const was = picked; setPicked(null); setAnnounce(""); requestAnimationFrame(() => (links().find((l) => l.getAttribute("href")?.endsWith(`/${was}`)) ?? links()[0])?.focus()); }} data-testid="action-back"
                  className="inline-flex min-h-12 items-center rounded-lg px-3 font-semibold text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-focus">
                  ← {a.back}
                </button>
              ) : null}
              <ActionPicker key={`${activeEin}-${trying ? tries : 0}`} ein={activeEin} lang={lang} groupHref={`${orgBase}/${activeEin}`} focusOnShow={picked !== null} onData={onData} />
            </div>
          ) : found.length > 0 ? (
            <>
              <p className="px-3 pt-2 pb-1 text-[15px] text-quiet">{h.resultsCount(found.length)}</p>
              <ul id={ids.list} ref={listRef} onKeyDown={onListKey} className="space-y-1">
                {shown.map((g) => (
                  <li key={g.ein}>
                    <Link
                      href={`${orgBase}/${g.ein}`} data-result onClick={(e) => onPick(e, g.ein)}
                      className="grid min-h-12 grid-cols-[1fr_auto] items-center gap-x-4 rounded-xl px-3 py-2.5 hover:bg-green-tint focus-visible:bg-green-tint focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-focus"
                    >
                      <span className="min-w-0">
                        <span className="block break-words text-lg font-semibold" lang="en">{g.name}</span>
                        <span className="block break-words text-[15px] text-quiet">
                          <span lang="en">{g.city}</span>, {h.kinds[kindGroupOf(g.kind)]}
                        </span>
                      </span>
                      <span className="text-right">
                        {g.dollars > 0 ? (
                          <>
                            <span className="block font-heading text-xl tabular-nums text-money">{formatDollars(g.dollars)}</span>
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
