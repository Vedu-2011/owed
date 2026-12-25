import type { Metadata, Viewport } from "next";
import { readOkIndex } from "@/lib/ui/ok-data";
import { SpanishNote } from "@/components/spanish-note";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { HTML_LANG_SCRIPT, HtmlLang } from "@/components/html-lang";
import { SkipLink } from "@/components/skip-link";
import { INTRO_WAIT_SCRIPT } from "@/lib/motion/intro-wait";
import { EARLY_TYPING_SCRIPT } from "@/lib/ui/early-typing";
import { DATA_SOURCE, readIndex } from "@/lib/ui/data";
import { display, sans, serif } from "./fonts";
import "./globals.css";
import "./home.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://owed-ashen.vercel.app"),
  // "./" means "this page's own path", so every page gets its full address without the search words after "?".
  alternates: { canonical: "./" },
  title: { default: "Owed — money the State is holding for California nonprofits", template: "%s · Owed" },
  description: "Find money the State of California is holding for your nonprofit, from health and faith groups to PTAs, and claim it for free.",
};

export const viewport: Viewport = { themeColor: "#FBF8F2" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  const index = readIndex();
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${serif.variable} ${display.variable} h-full antialiased`}>
      <head>
        {/* Sets lang="es" on /es pages before paint (see components/html-lang.tsx). */}
        <script dangerouslySetInnerHTML={{ __html: HTML_LANG_SCRIPT }} />
        {/* Home page, wide screens, motion allowed: hold the hero pieces until the load timeline shows them (lib/motion/intro-wait.ts). */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_WAIT_SCRIPT }} />
        {/* Keeps text typed into the home search before the page has finished loading (lib/ui/early-typing.ts). */}
        <script dangerouslySetInnerHTML={{ __html: EARLY_TYPING_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col bg-paper font-sans text-ink">
        <HtmlLang />
        <SkipLink />
        <SiteHeader />
        <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-6 md:px-8"><SpanishNote />{children}</main>
        <SiteFooter fileDate={index.fileDate} irsDate={index.irsDate ?? null} sample={DATA_SOURCE === "sample"} okFileDate={readOkIndex().fileDate} />
      </body>
    </html>
  );
}
