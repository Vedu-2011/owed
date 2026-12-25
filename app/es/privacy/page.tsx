import type { Metadata } from "next";
import { PrivacyPage } from "@/components/privacy/PrivacyPage";
import { PRIVACY_ES } from "@/components/privacy/content";

export const metadata: Metadata = { title: PRIVACY_ES.title, description: PRIVACY_ES.description };

export default function PrivacyEs() {
  return <PrivacyPage t={PRIVACY_ES} lang="es" />;
}
