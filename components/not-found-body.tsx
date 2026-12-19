"use client";
// Made-up URLs (like /es/abc) fall through to the root not-found page, which can't see the path on the server.
// This picks Spanish words for /es paths so a Spanish reader never lands on an English dead end.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { langForPath } from "@/components/html-lang";

const WORDS = {
  en: { h1: "We couldn\u2019t find that page", body: "The group may not be in our list yet.", link: "Go back and search", href: "/" },
  es: { h1: "No encontramos esa página", body: "Puede que el grupo todavía no esté en nuestra lista.", link: "Volver y buscar", href: "/es" },
} as const;

export function NotFoundBody() {
  const lang = langForPath(usePathname() ?? "/");
  const w = WORDS[lang];
  return (
    <div lang={lang} className="space-y-4">
      <h1 className="text-3xl font-bold">{w.h1}</h1>
      <p className="text-lg">{w.body}</p>
      <Link href={w.href} className="text-lg text-money underline underline-offset-4">{w.link}</Link>
    </div>
  );
}
