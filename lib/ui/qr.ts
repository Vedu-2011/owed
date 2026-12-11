// A QR code as one SVG path (no image file, no innerHTML). Built on the server from the `qrcode` package.
import QRCode from "qrcode";

export interface QrShape {
  /** Width and height in modules, quiet zone included. */
  size: number;
  /** One path that draws every dark module as a 1×1 square. */
  d: string;
}

const QUIET = 4; // modules of white space around the code, as the QR standard asks

export function qrShape(text: string): QrShape {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = modules.size;
  const parts: string[] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (modules.get(y, x)) parts.push(`M${x + QUIET} ${y + QUIET}h1v1h-1z`);
    }
  }
  return { size: n + QUIET * 2, d: parts.join("") };
}
