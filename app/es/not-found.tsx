import Link from "next/link";

export default function NotFoundEs() {
  return (
    <div lang="es" className="space-y-4">
      <h1 className="text-3xl font-bold">No encontramos esa página</h1>
      <p className="text-lg">Puede que el grupo todavía no esté en nuestra lista.</p>
      <Link href="/es" className="text-lg text-money underline underline-offset-4">Volver y buscar</Link>
    </div>
  );
}
