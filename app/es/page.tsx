import { HomeView } from "@/components/home/HomeView";
import { readAllOrgs } from "@/lib/ui/data";
import { homeMetadata } from "@/lib/ui/home-meta";

export function generateMetadata() {
  return homeMetadata(readAllOrgs(), "es");
}

export default function HomeEs({ searchParams }: PageProps<"/es">) {
  return <HomeView searchParams={searchParams} lang="es" />;
}
