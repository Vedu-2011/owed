import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="pt-5">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-5">
        <Link href="/" className="rounded text-2xl font-bold tracking-tight text-emerald-900 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-emerald-700">
          Owed
        </Link>
      </div>
    </header>
  );
}
