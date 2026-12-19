# ARCHITECTURE-GF — Owed pipeline (Global FinTech version)

How the public files become the numbers on the site. Plain code end to end; no AI runs in the matcher, the money math,
the offer checker or the site. The older build plan is in [ARCHITECTURE.md](ARCHITECTURE.md); what is new for Global
FinTech is listed in [gf/DISCLOSURE.md](gf/DISCLOSURE.md).

```mermaid
flowchart TD
  A["State Controller file<br/>(unclaimed property, $500 and up)"] --> L["Load<br/>pipeline/load/controller.ts"]
  B["IRS exempt-organizations list<br/>(eo_ca.csv)"] --> O["Load nonprofits<br/>pipeline/orgs/"]
  L -->|"organization names only;<br/>person rows dropped, never saved"| P1[("controller_orgs.parquet<br/>outside the repo")]
  O --> P2[("irs_ca_orgs.parquet<br/>outside the repo")]
  P1 --> K["Block<br/>short list of partners per name"]
  P2 --> K
  K --> S["Score name + address<br/>engine/ (rules in MATCHING-SPEC.md)"]
  S --> T{"Tier"}
  T -->|Confirmed| C["Counted in every total"]
  T -->|Likely| LK["Shown, never added in"]
  T -->|"Can't tell"| X["Not shown"]
  C --> PV["Privacy pass<br/>holds back names that look like a person"]
  LK --> PV
  PV --> PUB["Publish<br/>JSON per group, town, county<br/>checked with Zod, money in cents"]
  PUB --> D[("public-data/live/<br/>index, insights, research, download")]
  D --> W["Next.js site<br/>English + Spanish, static pages"]
  D --> R["Research download pack<br/>CC BY 4.0, REPRODUCE + VALIDATION"]
  D --> DOC["README, Devpost, paper<br/>filled from the data by code"]
  V["Validation<br/>blind AI labels (not a person),<br/>recall estimate, sensitivity"] -.-> D
```

## The parts

| Step | Where | What it guarantees |
|---|---|---|
| Load | `pipeline/load/` | Only organization rows survive; raw files stay in `DATA_DIR`, outside the repo. |
| Block + score | `scripts/match/`, `engine/` | Same input gives the same output; a run key hashes the code and the inputs. |
| Tier | `engine/` | Only Confirmed is added into any total. |
| Privacy pass | `pipeline/audit/` | No private person, email or phone number is published (`npm run audit`). |
| Publish | `public-data/live/` | Every file is checked against a Zod schema in `lib/schema/`. |
| Site | `app/`, `components/` | Static pages; every money page says Owed is not the State and is not advice. |
| Docs | `docs/readme/`, `docs/gf/fill.ts` | README and Devpost numbers are filled from the data; tests fail if they drift. |

Reproduce: [public-data/live/download/REPRODUCE.md](../public-data/live/download/REPRODUCE.md).
