import type { Metadata } from "next";

import { HowMatcher } from "@/components/how/HowMatcher";

export const metadata: Metadata = {
  title: "How a computer matches names · Owed",
  description: "Type two group names and watch a computer tidy them, compare them and decide if they are the same group.",
};

export default function HowPage() {
  return (
    <div className="min-h-dvh bg-slate-100">
      <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">How does a computer know two names are the same group?</h1>
          <p className="text-lg text-slate-700">
            The State&apos;s list and the IRS list often write the same group in different ways: “PTA” or “Parent Teacher
            Association”, with or without “Inc.”, sometimes with a typo. Owed follows the same steps every time, and you can
            watch each one below.
          </p>
        </header>
        <HowMatcher />
        <footer className="space-y-2 text-sm text-slate-700">
          <p>
            The computer is careful on purpose. It only says “Confirmed” when the tidied names match exactly AND the ZIP code
            matches. Only Confirmed money counts in Owed&apos;s total.
          </p>
          <p className="font-semibold">Owed is not the State. Claiming is free on the State Controller&apos;s site. Never pay anyone to claim.</p>
        </footer>
      </main>
    </div>
  );
}
