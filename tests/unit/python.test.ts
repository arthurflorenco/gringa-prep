import { beforeAll, describe, expect, it } from "vitest";
import { loadPyodide } from "pyodide";
import { runPython, type Py } from "@/lib/python/engine";

const t = (name: string, code: string, hidden = false) => ({ name, code, hidden });
let py: Py;
beforeAll(async () => {
  py = (await loadPyodide()) as unknown as Py;
}, 60_000);

describe("runPython (Pyodide harness)", () => {
  it("passes when the asserts hold and captures print()", () => {
    const r = runPython(py, "def add(a, b):\n    print('adding', a, b)\n    return a + b\n", [t("adds", "eq(add(2, 3), 5)")]);
    expect(r.ok).toBe(true);
    expect(r.results).toEqual([{ name: "adds", passed: true, hidden: false, error: undefined }]);
    expect(r.logs).toEqual(["adding 2 3"]);
  });

  it("reports eq() mismatches and exceptions per test", () => {
    const r = runPython(py, "def half(n):\n    return n // 2\n", [t("eq", "eq(half(5), 2.5)"), t("boom", "half(None)"), t("ok", "assert half(4) == 2")]);
    expect(r.ok).toBe(false);
    expect(r.results[0].error).toBe("Expected 2.5, received 2");
    expect(r.results[1].error).toMatch(/^TypeError: .*\(line 2\)$/);
    expect(r.results[2].passed).toBe(true);
  });

  it("turns a syntax error into a fatal error with the line", () => {
    const r = runPython(py, "def broken(:\n    pass\n", [t("x", "assert True")]);
    expect(r.ok).toBe(false);
    expect(r.fatal).toMatch(/^SyntaxError: .*\(line 1\)$/);
    expect(r.results).toEqual([]);
  });

  it("each run starts from a clean namespace", () => {
    runPython(py, "leak = 1\n", []);
    const r = runPython(py, "", [t("no leak", "assert 'leak' not in globals()")]);
    expect(r.ok).toBe(true);
  });
});
