import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { doubtOf } from "@/lib/check/doubt";
import { OrgView } from "@/components/org/OrgView";
import { readIndex, readOrg } from "@/lib/ui/data";

export async function generateStaticParams() {
  return readIndex().orgs.map((o) => ({ ein: o.ein }));
}

export async function generateMetadata({ params }: PageProps<"/org/[ein]">): Promise<Metadata> {
  const { ein } = await params;
  const r = readOrg(ein);
  return { title: !r ? "Not found" : doubtOf(ein) ? `${r.org.name}: check this match with the State` : `${r.org.name}: money the State is holding` };
}

export default async function OrgPage({ params }: PageProps<"/org/[ein]">) {
  const { ein } = await params;
  if (!readOrg(ein)) notFound();
  return <OrgView ein={ein} lang="en" />;
}
