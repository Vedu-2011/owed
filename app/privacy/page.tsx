import type { Metadata } from "next";
import { PrivacyPage } from "@/components/privacy/PrivacyPage";
import { PRIVACY_EN } from "@/components/privacy/content";

export const metadata: Metadata = { title: PRIVACY_EN.title, description: PRIVACY_EN.description };

export default function Privacy() {
  return <PrivacyPage />;
}
