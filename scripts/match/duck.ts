import { spawn } from "node:child_process";
import { createInterface } from "node:readline";

export function sqlText(value: string): string {
  return "'" + value.replaceAll("'", "''") + "'";
}

export async function* duckRows<Row>(query: string, database = ":memory:"): AsyncGenerator<Row> {
  const child = spawn("duckdb", [
    "-batch", "-bail", "-no-init", "-no-agent", "-jsonlines", database,
  ], { stdio: ["pipe", "pipe", "ignore"] });
  const completion = new Promise<boolean>((resolve) => {
    child.once("error", () => resolve(false));
    child.once("close", (code) => resolve(code === 0));
  });
  child.stdin.on("error", () => {});
  child.stdin.end(query);
  const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
  try {
    for await (const line of lines) {
      if (line) yield JSON.parse(line) as Row;
    }
    if (!(await completion)) throw new Error("DuckDB query failed.");
  } finally {
    lines.close();
    if (child.exitCode === null) child.kill();
  }
}

export async function runDuck(query: string, database?: string): Promise<void> {
  for await (const _row of duckRows(query, database)) {
    // Setup and export statements do not require a result.
  }
}
