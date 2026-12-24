// Turns look-alike letters into plain ones before the letter is read, and notices text this reader can't read at all.
// "Ｓｅｎｄ", "ⓢⓔⓝⓓ", a Cyrillic "а" inside "bаnk" and marks nobody can see are old tricks for getting past word lists.

export interface Folded {
  text: string;
  /** Where each letter of `text` sits in the original. One extra entry at the end: the original's length. */
  at: readonly number[];
  /** Part of the letter is in an alphabet I can't read (I read English and Spanish). */
  foreign: boolean;
}

/** Marks that take no room on the screen: soft hyphen, zero-width letters, direction marks. */
const UNSEEN = /[\u00ad\u034f\u061c\u180e\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]|\p{Variation_Selector}/u;
/** Text that is shown right to left on purpose, so it reads differently from how it is stored. */
const TURNED = /[\u202d\u202e]/;
const SAME = new Map<string, string>(Object.entries({
  а: "a", А: "A", В: "B", в: "b", е: "e", Е: "E", ё: "e", к: "k", К: "K", М: "M", м: "m", Н: "H", о: "o", О: "O", р: "p", Р: "P", с: "c", С: "C",
  Т: "T", т: "t", у: "y", У: "Y", х: "x", Х: "X", і: "i", І: "I", ї: "i", ј: "j", Ј: "J", ѕ: "s", Ѕ: "S", ԁ: "d", ԛ: "q", ԝ: "w", һ: "h", ѵ: "v", ӏ: "l", г: "r", п: "n",
  Α: "A", Β: "B", Ε: "E", Ζ: "Z", Η: "H", Ι: "I", Κ: "K", Μ: "M", Ν: "N", Ο: "O", Ρ: "P", Τ: "T", Υ: "Y", Χ: "X",
  α: "a", ε: "e", η: "n", ι: "i", κ: "k", ν: "v", ο: "o", ρ: "p", τ: "t", υ: "u", χ: "x", ω: "w", ı: "i", ɑ: "a", ɡ: "g", ɩ: "i", ʏ: "y",
  ᴀ: "a", ʙ: "b", ᴄ: "c", ᴅ: "d", ᴇ: "e", ꜰ: "f", ɢ: "g", ʜ: "h", ɪ: "i", ᴊ: "j", ᴋ: "k", ʟ: "l", ᴍ: "m", ɴ: "n", ᴏ: "o", ᴘ: "p", ʀ: "r", ꜱ: "s",
  ᴛ: "t", ᴜ: "u", ᴠ: "v", ᴡ: "w", ᴢ: "z",
}));
/** A letter English or Spanish mail may use, accents and all. */
const KNOWN = /[a-z\u00aa\u00ba\u00c0-\u024f\u1e00-\u1eff]/i;
/** More foreign letters than this and the reader asks. A short name in another alphabet is fine. */
const FEW = 3;
/** "b a n k" or "p-a-y": a word taken apart so that word lists miss it. */
const SPACED = /(?<![A-Za-z])(?:[A-Za-z][ .\-_*]{1,2}){3,}[A-Za-z](?![A-Za-z])/;

/** One character as a plain letter, or itself. */
function plain(c: string): string {
  const cp = c.codePointAt(0) ?? 0;
  if (cp < 0x250) return c === "\u0131" ? "i" : c; // ordinary English and Spanish letters, "½" and "²" stay as they are
  // White letters on a dark circle or square: Unicode gives these no plain form.
  if ((cp >= 0x1f150 && cp <= 0x1f169) || (cp >= 0x1f170 && cp <= 0x1f189)) return String.fromCharCode(65 + ((cp - 0x1f150) % 32));
  const k = c.normalize("NFKC");
  if (/^(?:\([a-z]\)|f[fil]{1,2}|st)$/i.test(k)) return k.replace(/[()]/g, ""); // "⒮" and the joined "ﬁ"
  if (k.length !== 1) return c;
  return /[A-Za-z]/.test(k) || (cp >= 0xff00 && /[\x20-\x7e]/.test(k)) || (cp >= 0x1d7ce && /\d/.test(k)) ? k : c;
}

export function fold(raw: string): Folded {
  const chars: string[] = [];
  const at: number[] = [];
  let i = 0;
  for (const c of raw) {
    const last = chars.length - 1;
    if (/\p{M}/u.test(c) && !UNSEEN.test(c)) {
      // "u" + accent is "ú"; a mark that makes no letter I know ("S̲") is dropped.
      const joined = last < 0 ? "" : (chars[last] + c).normalize("NFC");
      if (joined.length === 1) chars[last] = joined;
    } else if (!UNSEEN.test(c)) {
      const p0 = plain(c);
      for (const p of /^[a-z]{2,}$/i.test(p0) ? p0 : [p0]) {
        chars.push(p);
        at.push(i);
      }
    }
    i += c.length;
  }

  let odd = 0;
  let mixed = false;
  for (let a = 0; a < chars.length; a++) {
    if (!/\p{L}/u.test(chars[a])) continue;
    let b = a;
    while (b < chars.length && /\p{L}/u.test(chars[b])) b++;
    const word = chars.slice(a, b);
    const other = word.filter((c) => !KNOWN.test(c));
    if (other.length > 0) {
      if (word.every((c) => KNOWN.test(c) || SAME.has(c))) {
        for (let k = a; k < b; k++) chars[k] = SAME.get(chars[k]) ?? chars[k];
      } else {
        odd += other.length;
        mixed ||= other.length < word.length;
      }
    }
    a = b;
  }

  // One entry per code unit, so a place in `text` always leads back to a place in the letter.
  const map: number[] = [];
  chars.forEach((c, k) => { for (let u = 0; u < c.length; u++) map.push(at[k]); });
  map.push(raw.length);
  const text = chars.join("");
  return { text, at: map, foreign: odd > FEW || mixed || TURNED.test(raw) || SPACED.test(text) };
}

const SWAPS: Readonly<Record<string, string>> = { "@": "a", "0": "o", "1": "i", "3": "e", "5": "s", "$": "s", "!": "i" };
/** The same text, letter for letter, for finding phrases: no accents ("pásswórd") and no "p@ssw0rd". Same length, so places match. */
export function bare(text: string): string {
  return text
    .replace(/[\u00c0-\u024f\u1e00-\u1eff]/g, (c) => { const b = c.normalize("NFD")[0]; return /[A-Za-z]/.test(b) ? b : c; })
    .replace(/(?<=[A-Za-z])[@0135$!](?=[A-Za-z@0135$!]*[A-Za-z])/g, (c) => SWAPS[c]);
}
