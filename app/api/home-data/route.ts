// The search rows and "Money near you" rows for the home page, as one static JSON file.
// They used to be inlined into the home HTML twice (static shell + streamed part); one cached JSON keeps the page light.
// With cacheComponents on, a GET that reads no request data is prerendered at build time.
import { NextResponse } from "next/server";
import { readPlaces } from "@/components/place/data";
import { readAllOrgs } from "@/lib/ui/data";
import { homeData } from "@/lib/ui/home-rows";

export function GET() {
  return NextResponse.json(homeData(readAllOrgs(), readPlaces().places));
}
