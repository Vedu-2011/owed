// Runs finding 4 from the published files and writes public-data/live/research/holders.json.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { analyzeHolders, HOLDER_RESAMPLES, HOLDER_SEED, HOLDER_SUPPRESS_BELOW, ONE_PROPERTY_ABOVE, type HolderResults } from "./holders";
import { nameOk, readConfirmedProps } from "./holders-load";

export type HoldersOut = HolderResults & {
  version: 1;
  title: string;
  dataDates: { controllerFile: string; irsFile: string };
  disclosure: string;
  reproduce: { command: string; seed: number; bootstrapResamples: number; suppressBelow: number; oneProperty: number; unit: string };
};

export function runHolders(root: string): HoldersOut {
  const stats = JSON.parse(readFileSync(join(root, "public-data/live/stats.json"), "utf8")) as { fileDate: string; irsDate: string };
  const insights = JSON.parse(readFileSync(join(root, "public-data/live/insights.json"), "utf8")) as { byPropertyType: { code: string; label: string }[] };
  const labels = new Map(insights.byPropertyType.map((t) => [t.code, t.label]));
  const props = readConfirmedProps(join(root, "public-data/live/orgs"), labels);
  const results = analyzeHolders(props, nameOk);
  const out: HoldersOut = {
    version: 1,
    title: "Which companies hold the Confirmed nonprofit money at the State?",
    dataDates: { controllerFile: stats.fileDate, irsFile: stats.irsDate },
    disclosure:
      "Aggregates only. Holder names are companies, copied from the State Controller's file; a name that could look like a person is withheld (null). No organization, address or person appears here. Kinds of holder and kinds of property with 1 to 4 organizations are hidden (null); single-holder rows are not hidden (they carry a company name and counts, no organization). For learning and checking only. Not financial or legal advice.",
    reproduce: {
      command: "npx tsx analysis/holders.ts",
      seed: HOLDER_SEED,
      bootstrapResamples: HOLDER_RESAMPLES,
      suppressBelow: HOLDER_SUPPRESS_BELOW,
      oneProperty: ONE_PROPERTY_ABOVE,
      unit: "Resampling unit = one organization with all its Confirmed properties.",
    },
    ...results,
  };
  mkdirSync(join(root, "public-data/live/research"), { recursive: true });
  writeFileSync(join(root, "public-data/live/research/holders.json"), JSON.stringify(out, null, 2) + "\n");
  return out;
}
