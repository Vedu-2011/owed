import type { Metadata, Viewport } from "next";
import { Public_Sans, Source_Serif_4 } from "next/font/google";
import { readOkIndex } from "@/lib/ui/ok-data";
import { SpanishNote } from "@/components/spanish-note";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { HTML_LANG_SCRIPT, HtmlLang } from "@/components/html-lang";
import { SkipLink } from "@/components/skip-link";
import { DATA_SOURCE, readIndex } from "@/lib/ui/data";
import "./globals.css";

const sans = Public_Sans({ variable: "--font-public-sans", subsets: ["latin"] });
const serif = Source_Serif_4({ variable: "--font-source-serif", subsets: ["latin"], weight: ["600"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://owed-ashen.vercel.app"),
  title: { default: "Owed — money the State is holding for California nonprofits", template: "%s · Owed" },
  description: "Find money the State of California is holding for your nonprofit, from health and faith groups to PTAs, and claim it for free.",
};

export const viewport: Viewport = { themeColor: "#FBF8F2" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  const index = readIndex();
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${serif.variable} h-full antialiased`}>
      <head>
        {/* Sets lang="es" on /es pages before paint (see components/html-lang.tsx). */}
        <script dangerouslySetInnerHTML={{ __html: HTML_LANG_SCRIPT }} />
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
