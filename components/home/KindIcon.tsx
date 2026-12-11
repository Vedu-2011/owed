// A small picture for each kind of group. Always shown next to the kind's words, never alone.
import { Apple, Church, HandHeart, HeartPulse, School, Users, type LucideIcon } from "lucide-react";
import type { KindGroup } from "@/lib/ui/home-data";

const ICONS: Record<KindGroup, LucideIcon> = {
  schools: School, food: Apple, health: HeartPulse, youth: Users, faith: Church, other: HandHeart,
};

export function KindIcon({ group, className = "size-5" }: { group: KindGroup; className?: string }) {
  const Icon = ICONS[group];
  return <Icon aria-hidden="true" className={className} strokeWidth={1.75} />;
}
