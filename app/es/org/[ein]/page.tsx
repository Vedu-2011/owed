import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrgView } from "@/components/org/OrgView";
import { readIndex, readOrg } from "@/lib/ui/data";

export async function generateStaticParams() {
  return readIndex().orgs.map((o) => ({ ein: o.ein }));
}

export async function generateMetadata({ params }: PageProps<"/es/org/[ein]">): Promise<Metadata> {
  const { ein } = await params;
  const r = readOrg(ein);
  return { title: r ? `${r.org.name}: dinero que guarda el Estado` : "No encontrado" };
}

export default async function OrgPageEs({ params }: PageProps<"/es/org/[ein]">) {
  const { ein } = await params;
  if (!readOrg(ein)) notFound();
  return <OrgView ein={ein} lang="es" />;
}
