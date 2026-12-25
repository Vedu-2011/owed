import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrgView } from "@/components/org/OrgView";
import { readAllOkOrgs, readOkOrg } from "@/lib/ui/ok-data";

export async function generateStaticParams() {
  return readAllOkOrgs().map((r) => ({ ein: r.org.ein }));
}

export async function generateMetadata({ params }: PageProps<"/ok/org/[ein]">): Promise<Metadata> {
  const { ein } = await params;
  const r = readOkOrg(ein);
  return {
    title: r ? `${r.org.name}: money Oklahoma is holding` : "Not found",
    description: "What the State of Oklahoma's unclaimed property list shows for this charity, and where to claim for free.",
  };
}

export default async function OkOrgPage({ params }: PageProps<"/ok/org/[ein]">) {
  const { ein } = await params;
  if (!readOkOrg(ein)) notFound();
  return <OrgView ein={ein} lang="en" state="ok" />;
}
