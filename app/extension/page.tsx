import type { Metadata } from "next";
import { EXT_EN } from "@/components/extension/content";
import { ExtensionPage } from "@/components/extension/ExtensionPage";

export const metadata: Metadata = { title: EXT_EN.title, description: EXT_EN.description };

export default function Extension() {
  return <ExtensionPage />;
}
