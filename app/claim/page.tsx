import type { Metadata } from "next";
import { ClaimGuide } from "@/components/claim/ClaimGuide";

export const metadata: Metadata = {
  title: "How to claim your group's money — Owed",
  description:
    "Three free steps to claim money the State of California is holding for your charity, PTA or club.",
};

export default function ClaimPage() {
  return <ClaimGuide />;
}
