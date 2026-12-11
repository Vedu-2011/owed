import type { Metadata } from "next";
import { HomeView } from "@/components/home/HomeView";

export const metadata: Metadata = {
  title: { absolute: "Owed — dinero que California guarda para organizaciones benéficas y PTA" },
  description: "Encuentre el dinero que el Estado de California guarda para su organización benéfica, PTA o club, y reclámelo gratis.",
};

export default function HomeEs({ searchParams }: PageProps<"/es">) {
  return <HomeView searchParams={searchParams} lang="es" />;
}
