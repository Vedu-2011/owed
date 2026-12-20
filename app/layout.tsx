import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans_Condensed } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { HTML_LANG_SCRIPT, HtmlLang } from "@/components/html-lang";
import { SkipLink } from "@/components/skip-link";
import { MOTION_HEAD_SCRIPT, MotionProvider } from "@/components/motion/MotionProvider";
import { DATA_SOURCE, readIndex } from "@/lib/ui/data";
import "./globals.css";

// The assigned pair for Owed (DESIGN-GUIDE section 6): condensed check print + mono amounts.
const sans = IBM_Plex_Sans_Condensed({ variable: "--font-plex-condensed", subsets: ["latin", "latin-ext"], weight: ["400", "600", "700"] });
const mono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  title: { default: "Owed — money the State is holding for California nonprofits", template: "%s · Owed" },
  description: "Find money the State of California is holding for your nonprofit, from health and faith groups to PTAs, and claim it for free.",
};

export const viewport: Viewport = { themeColor: "#0B5A3A" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  const index = readIndex();
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable} h-full antialiased`}>
      <head>
        {/* Sets lang="es" on /es pages before paint (see components/html-lang.tsx). */}
        <script dangerouslySetInnerHTML={{ __html: HTML_LANG_SCRIPT }} />
        {/* Hides text that will be revealed, only when motion is allowed (see components/motion/MotionProvider.tsx). */}
        <script dangerouslySetInnerHTML={{ __html: MOTION_HEAD_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col bg-paper font-sans text-ink">
        <HtmlLang />
        <SkipLink />
        <MotionProvider>
          <div aria-hidden="true" className="edge-glow" />
          <div aria-hidden="true" className="grain" />
          <SiteHeader />
          <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-6 md:px-8 lg:pt-28">{children}</main>
          <SiteFooter fileDate={index.fileDate} irsDate={index.irsDate ?? null} sample={DATA_SOURCE === "sample"} />
        </MotionProvider>
      </body>
    </html>
  );
}
