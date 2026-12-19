import type { Metadata } from "next";
import { PacketView } from "@/components/check/PacketView";
import { PACKET_EN } from "@/lib/check/words-center";

export const metadata: Metadata = { title: PACKET_EN.title, description: PACKET_EN.description };

// The packet must be in the first HTML so it shows (and prints) without JavaScript; block on the address bar like /check.
export const instant = false;

export default function PacketPage({ searchParams }: PageProps<"/check/packet">) {
  return <PacketView searchParams={searchParams} lang="en" />;
}
