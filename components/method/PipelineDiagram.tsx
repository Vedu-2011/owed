// The pipeline picture: one SVG, two layouts. "wide" is 1920x1080 (desktop /method and the video still, see
// scripts/pipeline-stats/export-picture.tsx); "tall" is for phones. No borders: tinted fills and a soft shadow only.
// Text is drawn line by line (the strings keep every line short), so nothing wraps differently on different machines.
import type { PipelineStrings, Stage, StageKey } from "./pipeline-strings";

const INK = "#1C2420";
const MUTED = "#55605A";
const GREEN = "#0E5A3A";
const PAPER = "#FBF8F2";
const TONE: Partial<Record<StageKey, { fill: string; ink: string; muted: string }>> = {
  confirmed: { fill: "#DDEFE4", ink: "#0B4A30", muted: "#0B4A30" },
  likely: { fill: "#FBEFD3", ink: "#6B4200", muted: "#6B4200" },
  cantTell: { fill: "#ECEAE4", ink: "#45484A", muted: "#45484A" },
  published: { fill: GREEN, ink: "#FFFFFF", muted: "#E4F2EA" },
};
const WHITE = { fill: "#FFFFFF", ink: INK, muted: MUTED };

interface Box { key: StageKey; x: number; y: number; w: number; h: number }
interface Arrow { x1: number; y1: number; x2: number; y2: number }
interface Size { label: number; value: number; detail: number; labelStep: number; detailStep: number; pad: number; top: number }

const WIDE_SIZE: Size = { label: 30, value: 50, detail: 25, labelStep: 36, detailStep: 31, pad: 26, top: 44 };
const TALL_SIZE: Size = { label: 17, value: 26, detail: 15, labelStep: 22, detailStep: 20, pad: 16, top: 26 };

function StageBox({ box, stage, size, shadow, oneLine }: { box: Box; stage: Stage; size: Size; shadow: string; oneLine?: boolean }) {
  const tone = TONE[box.key] ?? WHITE;
  const label = oneLine ? [stage.label.join(" ")] : stage.label;
  const x = box.x + size.pad;
  let y = box.y + size.top;
  const labelYs = label.map((_, i) => y + i * size.labelStep);
  y = labelYs[labelYs.length - 1];
  const valueY = stage.value ? y + size.value * 1.15 : null;
  const detailStart = (valueY ?? y) + size.detail * 1.35;
  return (
    <g>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={size.pad} fill={tone.fill} filter={`url(#${shadow}-soft)`} />
      {label.map((line, i) => (
        <text key={line} x={x} y={labelYs[i]} fontSize={size.label} fontWeight={600} fill={tone.ink}>{line}</text>
      ))}
      {stage.value && valueY ? (
        <text x={x} y={valueY} fontSize={size.value} fontWeight={700} fill={box.key === "published" ? "#FFFFFF" : (TONE[box.key]?.ink ?? GREEN)}>
          {stage.value}
        </text>
      ) : null}
      {stage.detail.map((line, i) => (
        <text key={line} x={x} y={detailStart + i * size.detailStep} fontSize={size.detail} fill={tone.muted}>{line}</text>
      ))}
    </g>
  );
}

/** A tier: name on the left and the count on the right of the top line, the note on its own line below. */
function TierBox({ box, stage, size }: { box: Box; stage: Stage; size: Size }) {
  const tone = TONE[box.key] ?? WHITE;
  const top = box.y + box.h * 0.44;
  const bottom = box.y + box.h * 0.82;
  return (
    <g>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={size.pad} fill={tone.fill} />
      <text x={box.x + size.pad} y={top} fontSize={size.label} fontWeight={700} fill={tone.ink}>{stage.label[0]}</text>
      {stage.value ? (
        <text x={box.x + box.w - size.pad} y={top + size.value * 0.08} fontSize={size.value} fontWeight={700} fill={tone.ink} textAnchor="end">
          {stage.value}
        </text>
      ) : null}
      <text x={box.x + size.pad} y={bottom} fontSize={size.detail} fill={tone.muted}>{stage.detail[0]}</text>
    </g>
  );
}

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <marker id={`${id}-head`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill={GREEN} />
      </marker>
      <filter id={`${id}-soft`} x="-10%" y="-10%" width="120%" height="130%">
        <feDropShadow dx="0" dy="3" stdDeviation="6" floodColor="#1C2420" floodOpacity="0.08" />
      </filter>
    </defs>
  );
}

function Arrows({ id, arrows, width }: { id: string; arrows: readonly Arrow[]; width: number }) {
  return (
    <g stroke={GREEN} strokeWidth={width} strokeLinecap="round" fill="none">
      {arrows.map((a) => (
        <line key={`${a.x1}-${a.y1}-${a.x2}-${a.y2}`} {...a} markerEnd={`url(#${id}-head)`} />
      ))}
    </g>
  );
}

const W = 417;
const COL = [50, 517, 984, 1451];
const ROW1 = 385;
const ROW1_H = 230;
const ROW2 = 710;
const TIER = { y: 675, h: 92, gap: 12 };

function Wide({ t, font }: { t: PipelineStrings; font: string }) {
  const s = t.stages;
  const box = (key: StageKey, x: number, y: number, w = W, h = ROW1_H): Box => ({ key, x, y, w, h });
  const row1: Box[] = [box("state", COL[0], ROW1), box("groups", COL[1], ROW1), box("blocking", COL[2], ROW1), box("pairs", COL[3], ROW1)];
  const row2: Box[] = [box("rules", COL[3], ROW2), box("privacy", COL[1], ROW2), box("published", COL[0], ROW2)];
  const tiers: Box[] = (["confirmed", "likely", "cantTell"] as const).map((key, i) => box(key, COL[2], TIER.y + i * (TIER.h + TIER.gap), W, TIER.h));
  const irs = box("irs", COL[2], 175, COL[3] + W - COL[2], 150);
  const mid1 = ROW1 + ROW1_H / 2;
  const mid2 = ROW2 + ROW1_H / 2;
  const arrows: Arrow[] = [
    { x1: COL[0] + W + 6, y1: mid1, x2: COL[1] - 8, y2: mid1 },
    { x1: COL[1] + W + 6, y1: mid1, x2: COL[2] - 8, y2: mid1 },
    { x1: COL[2] + W + 6, y1: mid1, x2: COL[3] - 8, y2: mid1 },
    { x1: COL[2] + W / 2, y1: 325 + 6, x2: COL[2] + W / 2, y2: ROW1 - 8 },
    { x1: COL[3] + W / 2, y1: ROW1 + ROW1_H + 6, x2: COL[3] + W / 2, y2: ROW2 - 8 },
    { x1: COL[3] - 6, y1: mid2, x2: COL[2] + W + 8, y2: mid2 },
    { x1: COL[2] - 6, y1: TIER.y + TIER.h / 2, x2: COL[1] + W + 8, y2: TIER.y + TIER.h / 2 },
    { x1: COL[2] - 6, y1: mid2, x2: COL[1] + W + 8, y2: mid2 },
    { x1: COL[1] - 6, y1: mid2, x2: COL[0] + W + 8, y2: mid2 },
  ];
  return (
    <svg viewBox="0 0 1920 1080" width="1920" height="1080" xmlns="http://www.w3.org/2000/svg" fontFamily={font} className="h-auto w-full" aria-hidden="true">
      <Defs id="owed-wide" />
      <rect width="1920" height="1080" fill={PAPER} />
      <text x={COL[0]} y={95} fontSize={44} fontWeight={700} fill={INK}>{t.title}</text>
      {t.subtitle ? <text x={COL[0]} y={145} fontSize={27} fill={MUTED}>{t.subtitle}</text> : null}
      {[...row1, ...row2].map((b) => <StageBox key={b.key} box={b} stage={s[b.key]} size={WIDE_SIZE} shadow="owed-wide" />)}
      <StageBox box={irs} stage={s.irs} size={WIDE_SIZE} shadow="owed-wide" oneLine />
      {tiers.map((b) => <TierBox key={b.key} box={b} stage={s[b.key]} size={{ ...WIDE_SIZE, value: 40 }} />)}
      <Arrows id="owed-wide" arrows={arrows} width={5} />
      {t.strip.map((line, i) => (
        <g key={line}>
          <rect x={COL[i]} y={1000} width={W} height={58} rx={29} fill="#DDEFE4" />
          <text x={COL[i] + W / 2} y={1038} fontSize={24} fontWeight={600} fill="#0B4A30" textAnchor="middle">{line}</text>
        </g>
      ))}
    </svg>
  );
}

const TALL_W = 360;
const TX = 16;
const TW = TALL_W - 2 * TX;
const GAP = 30;
const TIER_H = 62;

function tallHeight(stage: Stage): number {
  const z = TALL_SIZE;
  return z.top + (stage.label.length - 1) * z.labelStep + (stage.value ? z.value * 1.15 : 0) + stage.detail.length * z.detailStep + 14;
}

function Tall({ t, font }: { t: PipelineStrings; font: string }) {
  const s = t.stages;
  const boxes: Box[] = [];
  const tiers: Box[] = [];
  const arrows: Arrow[] = [];
  let y = 8;
  const order: (StageKey | "tiers")[] = ["state", "groups", "irs", "blocking", "pairs", "rules", "tiers", "privacy", "published"];
  for (const key of order) {
    if (y > 8) arrows.push({ x1: TALL_W / 2, y1: y - GAP + 4, x2: TALL_W / 2, y2: y - 6 });
    if (key === "tiers") {
      for (const k of ["confirmed", "likely", "cantTell"] as const) {
        tiers.push({ key: k, x: TX, y, w: TW, h: TIER_H });
        y += TIER_H + 8;
      }
      y += GAP - 8;
      continue;
    }
    const h = tallHeight(s[key]);
    boxes.push({ key, x: TX, y, w: TW, h });
    y += h + GAP;
  }
  const height = Math.ceil(y - GAP + 12);
  return (
    <svg viewBox={`0 0 ${TALL_W} ${height}`} xmlns="http://www.w3.org/2000/svg" fontFamily={font} className="h-auto w-full" aria-hidden="true">
      <Defs id="owed-tall" />
      {boxes.map((b) => <StageBox key={b.key} box={b} stage={s[b.key]} size={TALL_SIZE} shadow="owed-tall" />)}
      {tiers.map((b) => <TierBox key={b.key} box={b} stage={s[b.key]} size={{ ...TALL_SIZE, value: 22 }} />)}
      <Arrows id="owed-tall" arrows={arrows} width={3} />
    </svg>
  );
}

export function PipelineDiagram({ t, layout, font = "inherit" }: { t: PipelineStrings; layout: "wide" | "tall"; font?: string }) {
  return layout === "wide" ? <Wide t={t} font={font} /> : <Tall t={t} font={font} />;
}
