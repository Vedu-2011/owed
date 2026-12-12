import { HomeView } from "@/components/home/HomeView";
import { readAllOrgs } from "@/lib/ui/data";
import { homeMetadata } from "@/lib/ui/home-meta";

export function generateMetadata() {
  return homeMetadata(readAllOrgs(), "en");
}

export default function Home({ searchParams }: PageProps<"/">) {
  return <HomeView searchParams={searchParams} lang="en" />;
}
