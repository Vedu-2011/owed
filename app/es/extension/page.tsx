import type { Metadata } from "next";
import { EXT_ES } from "@/components/extension/content";
import { ExtensionPage } from "@/components/extension/ExtensionPage";

export const metadata: Metadata = { title: EXT_ES.title, description: EXT_ES.description };

export default function ExtensionEs() {
  return <ExtensionPage t={EXT_ES} lang="es" />;
}
