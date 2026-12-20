// Draws the two faces of the floating check onto canvases (used as three.js textures).
// Front: who pays, the real total over its amount line, and who it is for. Back: the Owed wordmark (no number on it,
// so the static fallback image can never go stale).
export interface CheckFaceText {
  issuer: string;
  amount: string;
  payee: string;
}

export const TEX_W = 1024;
export const TEX_H = 460;
const RADIUS = 34;
const PAPER = "#F7F8F2";
const MONEY = "#0B5A3A";
const INK = "#0F1E17";
const QUIET = "#46574E";

function fontOf(varName: string, fallback: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

function roundedClip(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.roundRect(0, 0, TEX_W, TEX_H, RADIUS);
  ctx.clip();
}

function paper(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  // One soft mint light in the far corner, the same glow that sits behind the object on the page.
  const glow = ctx.createRadialGradient(TEX_W - 120, TEX_H - 40, 10, TEX_W - 120, TEX_H - 40, 520);
  glow.addColorStop(0, "rgba(67,209,143,0.22)");
  glow.addColorStop(1, "rgba(67,209,143,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, TEX_W, TEX_H);
}

function canvas(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = TEX_W;
  c.height = TEX_H;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("2D canvas not available");
  return [c, ctx];
}

export function drawFront(t: CheckFaceText): HTMLCanvasElement {
  const [c, ctx] = canvas();
  const sans = fontOf("--font-plex-condensed", "'Arial Narrow', sans-serif");
  roundedClip(ctx);
  paper(ctx);
  ctx.fillStyle = QUIET;
  ctx.font = `600 26px ${sans}`;
  ctx.fillText(t.issuer, 64, 84);
  // The total, then the one motif: the amount line under it.
  ctx.fillStyle = MONEY;
  ctx.font = `700 150px ${sans}`;
  ctx.fillText(t.amount, 58, 250, 900);
  ctx.fillStyle = INK;
  ctx.fillRect(64, 276, Math.min(900, ctx.measureText(t.amount).width), 8);
  ctx.fillStyle = INK;
  ctx.font = `600 40px ${sans}`;
  ctx.fillText(t.payee, 64, 372, 900);
  return c;
}

export function drawBack(): HTMLCanvasElement {
  const [c, ctx] = canvas();
  const sans = fontOf("--font-plex-condensed", "'Arial Narrow', sans-serif");
  roundedClip(ctx);
  paper(ctx);
  ctx.fillStyle = MONEY;
  ctx.font = `700 170px ${sans}`;
  ctx.fillText("Owed", 64, 290);
  return c;
}
