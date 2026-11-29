import { checkScript, runAndCheck } from "./engine";
import type { DatasetName } from "@content/sql/datasets";

type Msg =
  | { id: number; mode?: "query"; dataset: DatasetName; sql: string; solution: string; ordered: boolean }
  | { id: number; mode: "script"; dataset: DatasetName; sql: string; solution: string; ordered: boolean; check?: string };

/** Worker do SQL: mantém as bases PGlite em memória entre execuções. */
self.onmessage = async (e: MessageEvent<Msg>) => {
  const m = e.data;
  try {
    const out = m.mode === "script" ? await checkScript(m.dataset, m.sql, m.solution, m.ordered, m.check) : await runAndCheck(m.dataset, m.sql, m.solution, m.ordered);
    self.postMessage({ id: m.id, ...out });
  } catch (err) {
    self.postMessage({ id: m.id, error: err instanceof Error ? err.message : String(err) });
  }
};
