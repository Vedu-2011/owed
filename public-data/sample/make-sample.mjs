// Makes the made-up sample files. Run: node public-data/sample/make-sample.mjs public-data/sample
import fs from "node:fs";
const out = process.argv[2];
const FILE_DATE = "2026-12-03";
const C = { anchor: true, notAPerson: true, orgListed: true };
const L = { anchor: false, notAPerson: true, orgListed: true };
let n = 0;
const prop = (ownerName, city, zip, amount, type, holder, reportedOn, claimState = "none") =>
  ({ id: `SAMPLE-${String(++n).padStart(4, "0")}`, ownerName, ownerStreet: null, ownerCity: city, ownerZip: zip,
     amount, type, holder, reportedOn, claimState });
const orgs = [
  [{ ein: "FIC-001", name: "Moon Moth PTA", altName: null, street: "14 Lantern Way", city: "Juniper Hollow", zip: "00001", county: "Fable County", kind: "pta" },
    [[prop("The Moon Moth Parent Teacher Association", "Juniper Hollow", "00001", 1840.22, "Uncashed check", "Made-Up Savings Bank", "2024-06-30"), "confirmed", 100, 100, ["Same name once \"The\" and \"PTA\" are tidied", "Same ZIP code (00001)", "Same city"]],
     [prop("Moon Moth PTA", "Juniper Hollow", "00001", 312.0, "Refund", "Pretend Power Company", "2023-03-15"), "confirmed", 100, 100, ["Exactly the same name", "Same ZIP code (00001)", "Same city"]]]],
  [{ ein: "FIC-002", name: "Copper Comet Foundation Incorporated", altName: null, street: "3 Comet Court", city: "Larkspur Vale", zip: "00002", county: "Fable County", kind: "other" },
    [[prop("Copper Comet Foundation, Inc.", "Larkspur Vale", "00002", 5200.0, "Vendor payment", "Sample Insurance Co", "2022-11-01"), "confirmed", 100, 100, ["Same name once \"Inc.\" is tidied", "Same ZIP code (00002)", "Same city"]]]],
  [{ ein: "FIC-003", name: "Hearth and Hush Association", altName: null, street: "88 Hush Road", city: "Moss Lantern", zip: "00003", county: "Pretend County", kind: "health" },
    [[prop("Hearth & Hush Association", "Moss Lantern", "00003", 760.48, "Uncashed check", "Imaginary Payroll Services", "2025-01-20"), "confirmed", 100, 100, ["Same name once \"&\" becomes \"and\"", "Same ZIP code (00003)", "Same city"]]]],
  [{ ein: "FIC-004", name: "Tumbleglass Elementary School Parent Teacher Association", altName: null, street: "200 Glass Street", city: "Bramble Ferry", zip: "00004", county: "Pretend County", kind: "pta" },
    [[prop("Tumbleglass Elementary School PTA", "Bramble Ferry", "00004", 2415.9, "Refund", "Pretend Power Company", "2024-09-12"), "confirmed", 100, 100, ["Same name once \"PTA\" is spelled out", "Same ZIP code (00004)", "Same city"]],
     [prop("Tumbleglass Elementary School PTA", "Bramble Ferry", "00004", null, "Shares of stock", "Made-Up Savings Bank", "2021-05-05"), "confirmed", 100, 100, ["Same name once \"PTA\" is spelled out", "Same ZIP code (00004)", "Same city", "This one is shares, not cash, so it has no dollar amount"]]]],
  [{ ein: "FIC-005", name: "Winding Kite Youth Center", altName: null, street: "5 Kite Hill", city: "Silver Thicket", zip: "00005", county: "Fable County", kind: "youth" },
    [[prop("Winding Kite Youth Center", "Silver Thicket", "00005", 930.0, "Uncashed check", "Sample Insurance Co", "2025-07-01", "pending"), "confirmed", 100, 100, ["Exactly the same name", "Same ZIP code (00005)", "Same city"]]]],
  [{ ein: "FIC-009", name: "Amber Acorn PTSA", altName: null, street: "9 Acorn Lane", city: "Saffron Glen", zip: "00009", county: "Pretend County", kind: "pta" },
    [[prop("Amber Acorn Parent Teacher Student Association", "Saffron Glen", "00009", 1505.1, "Refund", "Pretend Power Company", "2024-02-02"), "confirmed", 100, 100, ["Same name once \"PTSA\" is spelled out", "Same ZIP code (00009)", "Same city"]]]],
  [{ ein: "FIC-041", name: "Acorn Lantern Society", altName: null, street: "41 Lantern Way", city: "Moss Lantern", zip: "00001", county: "Pretend County", kind: "faith" },
    [[prop("The Acorn Lantern Society", "Moss Lantern", "00001", 640.0, "Uncashed check", "Made-Up Savings Bank", "2023-08-19"), "confirmed", 100, 100, ["Same name once \"The\" is tidied", "Same ZIP code (00001)", "Same city"]]]],
  [{ ein: "FIC-012", name: "Thimble Fox Childrens Workshp", altName: null, street: "12 Fox Row", city: "Acorn Reach", zip: "00012", county: "Fable County", kind: "youth" },
    [[prop("Thimble Fox Childrens Workshop", "Acorn Reach", null, 1120.0, "Vendor payment", "Imaginary Payroll Services", "2024-04-10"), "likely", 96.6, 30, ["Names are almost the same (one has a typo)", "Same city", "No ZIP code to compare, so we can't be sure"]]]],
  [{ ein: "FIC-013", name: "Lanternberry Community Gardens", altName: null, street: "13 Berry Path", city: "Moss Lantern", zip: "00013", county: "Pretend County", kind: "food" },
    [[prop("Lanternberry Community Garden", "Moss Lantern", null, 455.75, "Refund", "Pretend Power Company", "2025-03-03"), "likely", 92.3, 30, ["Names are almost the same (\"Garden\" vs \"Gardens\")", "Same city", "No ZIP code to compare, so we can't be sure"]]]],
  [{ ein: "FIC-014", name: "Starling Spoons Food Circle", altName: null, street: "14 Spoon Street", city: "Juniper Hollow", zip: "00014", county: "Fable County", kind: "food" },
    [[prop("Starling Spoon Food Circle", "Juniper Hollow", null, 680.0, "Uncashed check", "Sample Insurance Co", "2023-12-12"), "likely", 93.1, 30, ["Names are almost the same (\"Spoon\" vs \"Spoons\")", "Same city", "No ZIP code to compare, so we can't be sure"]]]],
  [{ ein: "FIC-028", name: "Velvet Whistle Foundation", altName: null, street: "28 Whistle Way", city: "Juniper Hollow", zip: "00028", county: "Fable County", kind: "other" },
    [[prop("The Velvet Whistle", "Juniper Hollow", "00028", 3000.0, "Vendor payment", "Made-Up Savings Bank", "2022-02-14"), "cant_tell", 72.4, 100, ["Same ZIP code (00028)", "The state's record has no \"Foundation\" — that word can mean a different group", "Check it yourself on the State Controller's site"]]]],
  [{ ein: "FIC-029", name: "Moon-Pebble Pantry", altName: null, street: "29 Pebble Road", city: "Saffron Glen", zip: "00029", county: "Pretend County", kind: "food" },
    [[prop("Hearthglow Helpers DBA Moon-Pebble Pantry", "Saffron Glen", "00029", 210.0, "Refund", "Imaginary Payroll Services", "2024-10-31"), "cant_tell", 58.0, 100, ["Same ZIP code (00029)", "The state's record names a second group (\"DBA\"), so it may belong to them", "Check it yourself on the State Controller's site"]]]],
];
const round2 = (x) => Math.round(x * 100) / 100;
const index = { source: "sample", fileDate: FILE_DATE, orgs: [] };
for (const [org, rows] of orgs) {
  const properties = rows.map((r) => r[0]);
  const matches = rows.map(([p, tier, nameScore, addressScore, why]) =>
    ({ ein: org.ein, propertyId: p.id, tier, nameScore, addressScore, why, aiUsed: false, checks: tier === "confirmed" ? C : L }));
  const sum = (t) => round2(rows.filter((r) => r[1] === t).reduce((s, r) => s + (r[0].amount ?? 0), 0));
  const res = { org, properties, matches, totalConfirmed: sum("confirmed"), totalLikely: sum("likely"), fileDate: FILE_DATE };
  fs.writeFileSync(`${out}/orgs/${org.ein}.json`, JSON.stringify(res, null, 2) + "\n");
  index.orgs.push({ ein: org.ein, name: org.name, city: org.city, county: org.county, kind: org.kind });
}
fs.writeFileSync(`${out}/index.json`, JSON.stringify(index, null, 2) + "\n");
