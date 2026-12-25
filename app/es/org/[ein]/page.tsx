import type { Metadata } from "next";
import { doubtOf } from "@/lib/check/doubt";
import { OrgView } from "@/components/org/OrgView";
import { readIndex, readOrg } from "@/lib/ui/data";
import { missingPage } from "@/lib/ui/missing";

export async function generateStaticParams() {
  return readIndex().orgs.map((o) => ({ ein: o.ein }));
}

export async function generateMetadata({ params }: PageProps<"/es/org/[ein]">): Promise<Metadata> {
  const { ein } = await params;
  const r = readOrg(ein);
  return { title: !r ? "No encontrado" : doubtOf(ein) ? `${r.org.name}: pregunte al Estado por esta coincidencia` : `${r.org.name}: dinero que guarda el Estado` };
}

export default async function OrgPageEs({ params }: PageProps<"/es/org/[ein]">) {
  const { ein } = await params;
  if (!readOrg(ein)) return missingPage();
  return <OrgView ein={ein} lang="es" />;
}
