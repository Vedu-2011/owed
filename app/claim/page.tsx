import type { Metadata } from "next";
import { ClaimGuide } from "@/components/claim/ClaimGuide";
import { CLAIM_EN } from "@/components/claim/content";

export const metadata: Metadata = { title: CLAIM_EN.title, description: CLAIM_EN.description };

export default function ClaimPage() {
  return <ClaimGuide />;
}
