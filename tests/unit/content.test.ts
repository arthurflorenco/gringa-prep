import { beforeAll, describe, expect, it } from "vitest";
import { loadPyodide } from "pyodide";
import { getContent } from "@/lib/content";
import type { CodeTest } from "@/lib/content/schema";
import { runTests } from "@/lib/runner/harness";
import { runPython, type Py } from "@/lib/python/engine";

const content = getContent();
const codeExercises = content.exercises.filter((e) => e.kind === "code");

// Exercícios em Python correm no Pyodide (carregado uma vez); os outros no harness de JS.
let py: Py | null = null;
beforeAll(async () => {
  if (codeExercises.some((e) => e.kind === "code" && e.language === "python")) py = (await loadPyodide()) as unknown as Py;
}, 60_000);
const run = async (ex: (typeof codeExercises)[number], source: string) =>
  ex.kind === "code" && ex.language === "python" ? runPython(py!, source, ex.tests as CodeTest[]) : runTests(source, ex.tests);

describe("content", () => {
  it("is valid and has at least one item of each kind", () => {
    const kinds = new Set(content.exercises.map((e) => e.kind));
    expect([...kinds].sort()).toEqual(["behavioral", "code", "concept", "lesson", "quiz", "review", "sql"]);
    expect(content.terms.length).toBeGreaterThan(0);
  });

  it.each(codeExercises.map((e) => [e.id, e] as const))("solution of %s passes all tests", async (_id, ex) => {
    const r = await run(ex, ex.solution);
    expect(r.fatal).toBeUndefined();
    expect(r.results.filter((t) => !t.passed)).toEqual([]);
  });

  it.each(codeExercises.map((e) => [e.id, e] as const))("starter of %s does not pass", async (_id, ex) => {
    const r = await run(ex, ex.starter);
    expect(r.ok).toBe(false);
  });
});

describe("code review fixes", () => {
  it("every issue has a fix that differs from the original line", async () => {
    const { getContent } = await import("@/lib/content");
    for (const e of getContent().exercises) {
      if (e.kind !== "review") continue;
      const lines = e.code.split("\n");
      for (const i of e.issues) {
        expect(i.fix, `${e.id} line ${i.line}`).toBeDefined();
        expect(i.fix).not.toBe(lines[i.line - 1]);
      }
    }
  });
});
