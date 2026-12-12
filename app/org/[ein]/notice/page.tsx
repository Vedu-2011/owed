import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NoticeView } from "@/components/org/NoticeView";
import { readIndex, readOrg } from "@/lib/ui/data";

export async function generateStaticParams() {
  return readIndex().orgs.map((o) => ({ ein: o.ein }));
}

export async function generateMetadata({ params }: PageProps<"/org/[ein]/notice">): Promise<Metadata> {
  const { ein } = await params;
  const r = readOrg(ein);
  return { title: r ? `Notice for ${r.org.name}` : "Not found", robots: { index: false } };
}

export default async function NoticePage({ params }: PageProps<"/org/[ein]/notice">) {
  const { ein } = await params;
  if (!readOrg(ein)) notFound();
  return <NoticeView ein={ein} lang="en" />;
}
