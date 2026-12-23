import fs from "node:fs";
import path from "node:path";
import { formatDate } from "@/lib/ui/money";
import { EXT_EN, type ExtensionWords } from "./content";

const FOCUS = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";
const SHOT = "w-full rounded-2xl shadow-[0_1px_2px_rgb(28_36_32/0.06),0_4px_16px_rgb(28_36_32/0.1)]";

/** The totals the extension ships with, read from the generated file so the page can never disagree with it. */
function bundled(): { fileDate: string; count: number; total: number } {
  const src = fs.readFileSync(path.join(process.cwd(), "extension/data.js"), "utf8");
  const json = src.replace(/^[\s\S]*?globalThis\.OWED_DATA = /, "").replace(/;\s*$/, "");
  const d = JSON.parse(json) as { fileDate: string; count: number; total: number };
  return { fileDate: d.fileDate, count: d.count, total: d.total };
}

export function ExtensionPage({ t = EXT_EN, lang = "en" }: { t?: ExtensionWords; lang?: "en" | "es" }) {
  const d = bundled();
  const dollars = new Intl.NumberFormat(lang === "es" ? "es-US" : "en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(d.total);
  const groups = new Intl.NumberFormat(lang === "es" ? "es-US" : "en-US").format(d.count);
  return (
    <div lang={lang} className="mx-auto flex w-full max-w-3xl flex-col gap-10 text-[17px] leading-relaxed xl:max-w-4xl">
      <header className="flex flex-col gap-4">
        <h1 className="font-heading text-[30px] font-semibold leading-tight sm:text-4xl xl:text-5xl">{t.h1}</h1>
        <p className="max-w-prose text-lg">{t.intro}</p>
        <div className="flex flex-col gap-1">
          <a
            href="/owed-extension.zip"
            download
            data-testid="extension-download"
            className={`flex min-h-12 w-full items-center justify-center rounded-xl bg-money px-6 py-3 text-center text-lg font-semibold text-white hover:bg-money-dark sm:w-auto sm:self-start ${FOCUS}`}
          >
            {t.download}
          </a>
          <p className="text-quiet">{t.downloadHint}</p>
        </div>
      </header>

      <section aria-labelledby="ext-see" className="flex flex-col gap-6">
        <h2 id="ext-see" className="text-2xl font-semibold sm:text-3xl">{t.seeHeading}</h2>
        <figure className="flex flex-col gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/extension/ext-1.webp" alt={t.shot1Alt} width={1100} height={760} className={SHOT} />
          <figcaption className="text-quiet">{t.shot1Caption}</figcaption>
        </figure>
        <figure className="flex flex-col gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/extension/ext-2.webp" alt={t.shot2Alt} width={1100} height={430} loading="lazy" decoding="async" className={SHOT} />
          <figcaption className="text-quiet">{t.shot2Caption}</figcaption>
        </figure>
      </section>

      <section aria-labelledby="ext-install" className="flex flex-col gap-4">
        <h2 id="ext-install" className="text-2xl font-semibold sm:text-3xl">{t.installHeading}</h2>
        <ol className="flex flex-col gap-3">
          {t.steps.map((s, i) => (
            <li key={s} className="flex gap-4 rounded-2xl bg-white p-4 shadow-[0_1px_2px_rgb(28_36_32/0.06),0_4px_16px_rgb(28_36_32/0.06)]">
              <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-green-tint text-lg font-bold text-green-ink">{i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
        <p className="rounded-xl bg-gray-tint p-4 text-gray-ink">{t.notStore}</p>
      </section>

      <section aria-labelledby="ext-privacy" className="flex flex-col gap-3">
        <h2 id="ext-privacy" className="text-2xl font-semibold sm:text-3xl">{t.privacyHeading}</h2>
        <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-money">
          {t.privacy.map((p) => <li key={p}>{p}</li>)}
        </ul>
        <p className="text-quiet" data-testid="extension-data-line">{t.dataLine(formatDate(d.fileDate, lang), groups, dollars)}</p>
      </section>

      <section aria-labelledby="ext-limits" className="flex flex-col gap-3">
        <h2 id="ext-limits" className="text-2xl font-semibold sm:text-3xl">{t.limitsHeading}</h2>
        <ul className="flex flex-col gap-3">
          {t.limits.map((l) => <li key={l} className="rounded-xl bg-amber-tint p-4 text-amber-ink">{l}</li>)}
        </ul>
      </section>
    </div>
  );
}
