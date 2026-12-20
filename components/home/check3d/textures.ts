// Draws the two faces of the floating check onto canvases (used as three.js textures).
// Front: the check face with the real total. Back: the endorsement side with the Owed wordmark (no number on it,
// so the static fallback image can never go stale).
export interface CheckFaceText {
  issuer: string;
  payTo: string;
  amount: string;
  micr: string;
  payee: string;
}

export const TEX_W = 1024;
export const TEX_H = 460;
const RADIUS = 34;
const PAPER = "#F7F8F2";
const MONEY = "#0B5A3A";
const INK = "#0F1E17";
const QUIET = "#46574E";
const STAMP = "#B3261E";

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
  // The security-paper weave.
  ctx.strokeStyle = "rgba(11,90,58,0.07)";
  ctx.lineWidth = 1.2;
  for (let x = -TEX_H; x < TEX_W + TEX_H; x += 11) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + TEX_H, TEX_H); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + TEX_H, 0); ctx.lineTo(x, TEX_H); ctx.stroke();
  }
  // A soft guilloche rosette, like the seal printed on real checks.
  ctx.strokeStyle = "rgba(11,90,58,0.10)";
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    ctx.ellipse(TEX_W - 190, TEX_H / 2, 150, 60, (i * Math.PI) / 18, 0, Math.PI * 2);
    ctx.stroke();
  }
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
  const mono = fontOf("--font-plex-mono", "monospace");
  roundedClip(ctx);
  paper(ctx);
  ctx.fillStyle = MONEY;
  ctx.font = `600 26px ${mono}`;
  ctx.fillText(t.issuer.toUpperCase(), 56, 74);
  // Amount box.
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillRect(56, 120, 640, 132);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.strokeRect(56, 120, 640, 132);
  ctx.fillStyle = MONEY;
  ctx.font = `600 96px ${mono}`;
  ctx.fillText(t.amount, 84, 220, 590);
  // Payee line: the label, then the words written on the line.
  ctx.fillStyle = QUIET;
  ctx.font = `500 22px ${mono}`;
  ctx.fillText(t.payTo.toUpperCase(), 56, 300);
  ctx.fillStyle = INK;
  ctx.font = `700 40px ${sans}`;
  ctx.fillText(t.payee, 56, 345, 900);
  ctx.fillRect(56, 358, 900, 4);
  // MICR line.
  ctx.fillStyle = "rgba(15,30,23,0.7)";
  ctx.font = `400 30px ${mono}`;
  ctx.fillText(t.micr, 56, 410, 900);
  return c;
}

export function drawBack(): HTMLCanvasElement {
  const [c, ctx] = canvas();
  const sans = fontOf("--font-plex-condensed", "'Arial Narrow', sans-serif");
  roundedClip(ctx);
  paper(ctx);
  ctx.fillStyle = MONEY;
  ctx.font = `700 150px ${sans}`;
  ctx.fillText("OWED", 64, 270);
  // The endorsement lines on the back of a check.
  ctx.fillStyle = "rgba(15,30,23,0.55)";
  for (let i = 0; i < 3; i++) ctx.fillRect(560, 150 + i * 64, 380, 3);
  ctx.strokeStyle = STAMP;
  ctx.lineWidth = 5;
  ctx.save();
  ctx.translate(560, 360);
  ctx.rotate(-0.06);
  ctx.strokeRect(0, -40, 300, 64);
  ctx.restore();
  return c;
}
