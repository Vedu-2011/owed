import type { Metadata } from "next";
import { ExplorePage, type ExploreSearchParams } from "@/components/explore/ExplorePage";
import { EXPLORE_ES } from "@/components/explore/strings";

// The view and sort come from the address (?view=&sort=), so this page is built per visit, with the table in the first HTML (no JavaScript needed).
export const instant = false;

export const metadata: Metadata = { title: EXPLORE_ES.title, description: EXPLORE_ES.description };

export default function ExploreRouteEs({ searchParams }: { searchParams: ExploreSearchParams }) {
  return <ExplorePage searchParams={searchParams} t={EXPLORE_ES} lang="es" />;
}
