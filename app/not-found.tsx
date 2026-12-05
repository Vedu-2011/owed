import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">We couldn&apos;t find that page</h1>
      <p className="text-lg">The group may not be in our list yet.</p>
      <Link href="/" className="text-lg text-emerald-800 underline underline-offset-4">Go back and search</Link>
    </div>
  );
}
