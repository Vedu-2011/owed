import localFont from "next/font/local";

// Latin letters only (that covers English and Spanish): the Latin files Google Fonts serves, license in fonts/OFL.txt.
// Any other letter uses the fonts already on the device. Next.js reads these calls while it builds, so each range is written out.
// Each "… Fallback" is the device font shown while a file loads, sized to match it in app/fonts/fallback.css.
export const sans = localFont({
  src: "./fonts/public-sans-latin.woff2",
  weight: "100 900",
  variable: "--font-public-sans",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["Public Sans Fallback"],
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD" }],
});
export const serif = localFont({
  src: "./fonts/source-serif-4-latin-600.woff2",
  weight: "600",
  variable: "--font-source-serif",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["Source Serif Fallback"],
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD" }],
});
// The one display face: the huge home headline and the name in the header capsule.
export const display = localFont({
  src: "./fonts/ibm-plex-sans-condensed-latin-700.woff2",
  weight: "700",
  variable: "--font-plex-condensed",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["IBM Plex Sans Condensed Fallback"],
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD" }],
});
