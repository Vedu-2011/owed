import { HomeView } from "@/components/home/HomeView";

export default function Home({ searchParams }: PageProps<"/">) {
  return <HomeView searchParams={searchParams} lang="en" />;
}
