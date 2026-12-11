import { DATA_SOURCE } from "@/lib/ui/data";

/** Shown while the site runs on made-up data, so nobody mistakes it for real money. */
export function SampleNote() {
  if (DATA_SOURCE !== "sample") return null;
  return (
    <p className="rounded-xl bg-amber-tint px-4 py-3 text-base text-amber-ink">
      <strong>Practice data.</strong> Every group on this page is made up so we can test the site. Real results come soon.
    </p>
  );
}
