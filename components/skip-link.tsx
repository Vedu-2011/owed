"use client";
import { usePathname } from "next/navigation";
import { UI_STRINGS } from "@/lib/ui/strings";

export function SkipLink() {
  const t = UI_STRINGS[usePathname().startsWith("/es") ? "es" : "en"];
  return (
    <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
      {t.skip}
    </a>
  );
}
