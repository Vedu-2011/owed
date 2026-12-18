import type { Metadata } from "next";
import { PacketView } from "@/components/check/PacketView";
import { PACKET_ES } from "@/lib/check/words-center";

export const metadata: Metadata = { title: PACKET_ES.title, description: PACKET_ES.description };

export default function PacketPageEs({ searchParams }: PageProps<"/es/check/packet">) {
  return <PacketView searchParams={searchParams} lang="es" />;
}
