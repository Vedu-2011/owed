import { notFound } from "next/navigation";
import { connection } from "next/server";

/**
 * "Not found" for an address like /org/<name> when I have no such group or place. Waiting for the connection first
 * means the answer is made for this one request.
 */
export async function missingPage(): Promise<never> {
  await connection();
  notFound();
}

/** The same for a picture address: a plain 404, made for this one request. */
export async function missingFile(): Promise<Response> {
  await connection();
  return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
}
