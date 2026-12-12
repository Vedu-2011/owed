// Makes a tiny made-up controller_orgs.parquet for tests (made-up names only) using the duckdb CLI.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export function makeParquet(file: string, rows: [id: string | null, name: string, amount: string | null][]): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const q = (v: string | null) => (v === null ? "NULL" : `'${v.replaceAll("'", "''")}'`);
  const values = rows.map(([id, name, amount]) => `(${q(id)}, ${q(name)}, ${amount === null ? "NULL" : `${amount}::DECIMAL(24,2)`})`).join(", ");
  const sql = `COPY (SELECT * FROM (VALUES ${values}) t(id, "ownerName", amount)) TO '${file.replaceAll("'", "''")}' (FORMAT PARQUET);`;
  execFileSync("duckdb", ["-batch", "-bail", "-no-init", "-no-agent", ":memory:"], { input: sql, stdio: ["pipe", "ignore", "inherit"] });
}
