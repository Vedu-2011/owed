// /research/download/<file>: hands out the research files. Only names listed in lib/ui/research.ts DOWNLOADS
// can be served, so no path from the address bar ever reaches the disk.
import { readFileSync } from "node:fs";
import { downloadPath } from "@/lib/ui/research";

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const hit = downloadPath(file);
  if (!hit) {
    return new Response("That file is not here yet. Go back to the Research page to see what you can download.", {
      status: 404, headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
  return new Response(readFileSync(hit.path), {
    headers: {
      "content-type": hit.type,
      "content-disposition": `attachment; filename="${file}"`,
      "cache-control": "public, max-age=0, s-maxage=3600",
      "x-content-type-options": "nosniff",
    },
  });
}
