import { exploreCsvResponse } from "@/components/explore/csv-route";

export function GET(request: Request): Response {
  return exploreCsvResponse(request, "es");
}
