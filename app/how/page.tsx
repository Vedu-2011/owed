import type { Metadata } from "next";

import { HowMatcher } from "@/components/how/HowMatcher";

export const metadata: Metadata = {
  title: "How a computer matches names",
  description: "Type two group names and watch a computer tidy them, compare them and decide if they are the same group.",
};

export default function HowPage() {
  return (
    <div className="flex flex-col gap-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">How does a computer know two names are the same group?</h1>
          <p className="text-lg text-slate-700">
            The State&apos;s list and the IRS list often write the same group in different ways: “PTA” or “Parent Teacher
            Association”, with or without “Inc.”, sometimes with a typo. Owed follows the same steps every time, and you can
            watch each one below.
          </p>
        </header>
        <HowMatcher />
        <div className="space-y-2 text-[15px] text-[#55605A]">
          <p>
            The computer is careful on purpose. It only says “Confirmed” when the tidied names match exactly, the town matches,
            and the ZIP code or street matches too. This page has no box for a street, so here it goes by the ZIP code. Only Confirmed money counts in Owed&apos;s total.
          </p>
        </div>
    </div>
  );
}
