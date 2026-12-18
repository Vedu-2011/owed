import type { Metadata } from "next";
import { PacketView } from "@/components/check/PacketView";
import { PACKET_EN } from "@/lib/check/words-center";

export const metadata: Metadata = { title: PACKET_EN.title, description: PACKET_EN.description };

export default function PacketPage({ searchParams }: PageProps<"/check/packet">) {
  return <PacketView searchParams={searchParams} lang="en" />;
}
