import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="pt-5">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 md:px-8">
        <Link href="/" className="rounded text-2xl font-bold tracking-tight text-money focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus">
          Owed
        </Link>
      </div>
    </header>
  );
}
