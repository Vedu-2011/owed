// The label tool is LOCAL ONLY. Real pairs may hold real names, so it must never run in production.
// `next build` / `next start` and every Vercel deploy set NODE_ENV=production → the tool is off.
export function isLabelToolEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.NODE_ENV === "production") return false;
  if (env.VERCEL || env.VERCEL_ENV) return false;
  return true;
}
