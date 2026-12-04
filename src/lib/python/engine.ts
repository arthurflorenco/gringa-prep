import type { CodeTest } from "@/lib/content/schema";
import type { RunResult } from "@/lib/runner/harness";

/**
 * Corre exercícios de Python (Pyodide) — usado no worker do browser e nos testes em node.
 * O código do aluno corre num namespace novo; cada teste é código Python com `assert`
 * (ou `eq(atual, esperado)`) que corre a seguir, no mesmo namespace. `print` vai para `logs`.
 */
export interface Py {
  runPython(code: string): unknown;
  globals: { get(name: string): unknown };
}

export const HARNESS = String.raw`
import sys, io, json, traceback

def __gp_fmt(e, filename):
    if isinstance(e, SyntaxError):
        return f"SyntaxError: {e.msg} (line {e.lineno})"
    line = None
    for fr in traceback.extract_tb(e.__traceback__):
        if fr.filename == filename:
            line = fr.lineno
    where = f" (line {line})" if line else ""
    return f"{type(e).__name__}: {e}{where}"

def __gp_run(source, tests_json):
    tests = json.loads(tests_json)
    out = io.StringIO()
    def eq(actual, expected):
        if actual != expected:
            raise AssertionError(f"Expected {expected!r}, received {actual!r}")
    ns = {"__name__": "__main__", "eq": eq}
    old = sys.stdout
    sys.stdout = out
    results, fatal = [], None
    try:
        try:
            exec(compile(source, "solution.py", "exec"), ns)
        except BaseException as e:
            fatal = __gp_fmt(e, "solution.py")
        if fatal is None:
            for t in tests:
                err = None
                try:
                    exec(compile(t["code"], "test.py", "exec"), ns)
                except AssertionError as e:
                    err = str(e) or "Assertion failed"
                except BaseException as e:
                    err = __gp_fmt(e, "solution.py")
                results.append({"name": t["name"], "passed": err is None, "hidden": t["hidden"], "error": err})
    finally:
        sys.stdout = old
    logs = [l for l in out.getvalue().split("\n") if l][-50:]
    ok = fatal is None and all(r["passed"] for r in results)
    return json.dumps({"ok": ok, "results": results, "logs": logs, "fatal": fatal})
`;

/** Testes no formato que o harness recebe (JSON). */
export const testsJson = (tests: CodeTest[]) => JSON.stringify(tests.map((t) => ({ name: t.name, code: t.code, hidden: !!t.hidden })));

/** Converte o JSON devolvido por `__gp_run` num RunResult. */
export function parseRun(raw: string, durationMs: number): RunResult {
  const r = JSON.parse(raw) as Omit<RunResult, "durationMs"> & { fatal: string | null; results: { error: string | null }[] };
  return {
    ok: r.ok,
    logs: r.logs,
    fatal: r.fatal ?? undefined,
    results: r.results.map((t) => ({ ...t, error: t.error ?? undefined })) as RunResult["results"],
    durationMs,
  };
}

const ready = new WeakSet<Py>();

/** Corre diretamente numa instância do Pyodide (testes em node). No browser corre no worker estático. */
export function runPython(py: Py, source: string, tests: CodeTest[]): RunResult {
  const started = Date.now();
  if (!ready.has(py)) {
    py.runPython(HARNESS);
    ready.add(py);
  }
  const fn = py.globals.get("__gp_run") as ((s: string, t: string) => string) & { destroy?: () => void };
  const raw = fn(source, testsJson(tests));
  fn.destroy?.();
  return parseRun(raw, Date.now() - started);
}
