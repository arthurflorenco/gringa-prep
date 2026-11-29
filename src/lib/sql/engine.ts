import { PGlite } from "@electric-sql/pglite";
import { DATASETS, type DatasetName } from "@content/sql/datasets";
import { compareResults, type QueryResult, type SqlCheck } from "./compare";

/** Uma base PGlite por dataset (criada uma vez). Cada query corre numa transação desfeita no fim. */
const dbs = new Map<DatasetName, Promise<PGlite>>();

export function getDb(dataset: DatasetName): Promise<PGlite> {
  let p = dbs.get(dataset);
  if (!p) {
    p = (async () => {
      const db = new PGlite();
      if (DATASETS[dataset].sql) await db.exec(DATASETS[dataset].sql);
      return db;
    })();
    dbs.set(dataset, p);
  }
  return p;
}

export async function runQuery(db: PGlite, sql: string): Promise<QueryResult> {
  await db.exec("BEGIN");
  try {
    const r = await db.query<unknown[]>(sql.trim().replace(/;\s*$/, ""), [], { rowMode: "array" });
    return { columns: r.fields.map((f) => f.name), rows: r.rows };
  } finally {
    await db.exec("ROLLBACK");
  }
}

export interface SqlRunResult {
  result?: QueryResult;
  /** Só no modo script: o resultado da solução (para mostrar diferenças). */
  expected?: QueryResult;
  error?: string;
  check?: SqlCheck;
}

export async function runAndCheck(dataset: DatasetName, sql: string, solution: string, ordered: boolean): Promise<SqlRunResult> {
  const db = await getDb(dataset);
  let result: QueryResult;
  try {
    result = await runQuery(db, sql);
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
  const expected = await runQuery(db, solution);
  return { result, check: compareResults(result, expected, ordered) };
}

/** Divide um script em instruções (por `;` fora de strings, identificadores entre aspas e comentários). */
export function splitSql(script: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quote: string | null = null;
  for (let i = 0; i < script.length; i++) {
    const ch = script[i];
    if (quote) {
      cur += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "-" && script[i + 1] === "-") {
      const nl = script.indexOf("\n", i);
      i = nl < 0 ? script.length : nl;
      cur += "\n";
      continue;
    }
    if (ch === "'" || ch === '"') quote = ch;
    if (ch === ";") {
      if (cur.trim()) out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/**
 * Corre um script inteiro numa transação desfeita no fim e devolve o resultado de `check`
 * (se dado) ou da última instrução. Usado pelos projetos SQL da Oficina (CREATE, INSERT, SELECT…).
 */
export async function runScript(db: PGlite, script: string, check?: string): Promise<QueryResult> {
  const stmts = splitSql(script);
  const last = check ? null : stmts.pop();
  await db.exec("BEGIN");
  try {
    for (const st of stmts) await db.exec(st);
    const q = check ?? last;
    if (!q) return { columns: [], rows: [] };
    const r = await db.query<unknown[]>(q, [], { rowMode: "array" });
    return { columns: r.fields.map((f) => f.name), rows: r.rows };
  } finally {
    await db.exec("ROLLBACK");
  }
}

export async function checkScript(dataset: DatasetName, script: string, solution: string, ordered: boolean, check?: string): Promise<SqlRunResult> {
  const db = await getDb(dataset);
  let result: QueryResult;
  try {
    result = await runScript(db, script, check);
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
  const expected = await runScript(db, solution, check);
  return { result, expected, check: compareResults(result, expected, ordered) };
}
