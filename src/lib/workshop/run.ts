import { runInWorker } from "@/lib/runner/run-in-worker";
import { runSql } from "@/lib/sql/run-sql";
import type { QueryResult } from "@/lib/sql/compare";
import { runHtmlStep, runReactStep, type StepRunResult } from "./dom-runner";
import type { WorkshopProject } from "./schema";
import type { Lang } from "@/lib/content/schema";

export interface WorkshopRunResult extends StepRunResult {
  /** SQL: tabela devolvida. */
  table?: QueryResult;
}

/** Corre o passo `i` com o código do utilizador, na sandbox certa para a trilha. */
export async function runStep(project: WorkshopProject, i: number, code: string, ui: Lang = "en"): Promise<WorkshopRunResult> {
  const st = project.steps[i];
  if (project.track === "html") return runHtmlStep(code, st.tests);
  if (project.track === "react") return runReactStep(code, st.tests);
  if (project.track === "js" || project.track === "interview" || project.track === "next") {
    const r = await runInWorker(code, st.tests.map((t) => ({ ...t, hidden: false })));
    return { ok: r.ok, fatal: r.fatal, logs: r.logs, results: r.results.map(({ name, passed, error }) => ({ name, passed, error })) };
  }
  const r = await runSql({ dataset: project.dataset ?? "empty", sql: code, solution: st.solution, ordered: st.ordered, mode: "script", check: st.check });
  if (r.error) return { ok: false, results: [], fatal: r.error, logs: [] };
  const ok = !!r.check?.ok;
  const reason = st.check ? structureDiff(r.result, r.expected, ui) : ui === "pt" ? r.check?.reasonPt : r.check?.reason;
  return { ok, results: [{ name: sqlTestName(!!st.check, ui), passed: ok, error: ok ? undefined : reason }], logs: [], table: st.check ? undefined : r.result };
}

/** Diferença legível entre a estrutura obtida e a esperada (linhas das queries de verificação). */
export const sqlTestName = (structural: boolean, ui: Lang) =>
  structural ? (ui === "pt" ? "A base ficou como pedido" : "The database matches the spec") : ui === "pt" ? "Resultado igual ao esperado" : "Result matches the expected one";

function structureDiff(got: QueryResult | undefined, want: QueryResult | undefined, ui: Lang): string {
  const pt = ui === "pt";
  const key = (row: unknown[]) => row.map((v) => String(v)).join(" ");
  const g = new Set((got?.rows ?? []).map((r) => key(r as unknown[])));
  const w = new Set((want?.rows ?? []).map((r) => key(r as unknown[])));
  const missing = [...w].filter((x) => !g.has(x));
  const extra = [...g].filter((x) => !w.has(x));
  if (!missing.length && !extra.length) return pt ? "A base ainda não está como pedido — confere nomes, tipos e constraints." : "The database isn't as requested yet — check names, types and constraints.";
  const fmt = (xs: string[]) => xs.slice(0, 4).map((x) => x.replace(/:NO$/, " · NOT NULL").replace(/:YES$/, pt ? " · aceita NULL" : " · nullable").replace(/:/g, " · ")).join("; ");
  return [missing.length ? `${pt ? "Falta" : "Missing"}: ${fmt(missing)}` : "", extra.length ? `${pt ? "Tens a mais / diferente" : "Extra / different"}: ${fmt(extra)}` : ""].filter(Boolean).join(" — ");
}
