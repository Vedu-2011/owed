import type { Metadata } from "next";
import { ClaimGuide } from "@/components/claim/ClaimGuide";
import { CLAIM_ES } from "@/components/claim/es";

export const metadata: Metadata = { title: CLAIM_ES.title, description: CLAIM_ES.description };

export default function ClaimPageEs() {
  return <ClaimGuide t={CLAIM_ES} lang="es" />;
}
