export const scoreBands = [25, 50, 68, 80, 100, Infinity];

export function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x100000000;
  };
}

export type SamplePair = { ownerRow: number; ein: string; nameScore: number; rank: number };

const capacity = 300;

export function pairReservoir(seed: number) {
  const random = seededRandom(seed);
  const bands: SamplePair[][] = scoreBands.map(() => []);
  return {
    bands,
    add(ownerRow: number, ein: string, nameScore: number) {
      const rank = random();
      const band = bands[scoreBands.findIndex((limit) => nameScore < limit)];
      if (band.length === capacity && rank >= band.at(-1)!.rank) return;
      band.push({ ownerRow, ein, nameScore, rank });
      band.sort((left, right) => left.rank - right.rank);
      if (band.length > capacity) band.pop();
    },
  };
}

// Keep labels free of contact fields, including apparent contacts embedded in names.
export function safeLabelField(value: string | null): boolean {
  return value === null || !/@|\b(?:c\s*\/\s*o|care of|attn|attention)\b|(?:\d[(). +\-]*){10}/iu.test(value);
}
