// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { buildWorkshop, getWorkshop } from "@/lib/workshop";
import { cssValue, parseCss } from "@/lib/workshop/css";
import { runHtmlStep, runReactStep } from "@/lib/workshop/dom-runner";
import { seedOf, type WorkshopProject } from "@/lib/workshop/schema";
import { runTests } from "@/lib/runner/harness";
import { checkScript } from "@/lib/sql/engine";

/** Corre um passo como a app: devolve true se todos os testes passam. */
async function passes(p: WorkshopProject, i: number, code: string): Promise<{ ok: boolean; detail: string }> {
  const st = p.steps[i];
  if (p.track === "sql") {
    const r = await checkScript(p.dataset!, code, st.solution, st.ordered, st.check);
    return { ok: !!r.check?.ok, detail: r.error ?? r.check?.reason ?? "" };
  }
  const r =
    p.track === "html"
      ? await runHtmlStep(code, st.tests)
      : p.track === "react"
        ? await runReactStep(code, st.tests)
        : await runTests(code, st.tests.map((t) => ({ ...t, hidden: false })));
  const fails = r.results.filter((x) => !x.passed).map((x) => `${x.name}: ${x.error}`);
  return { ok: r.ok, detail: r.fatal ?? fails.join(" | ") };
}

describe("css parser", () => {
  it("reads declarations, selector lists and media queries", () => {
    const rules = parseCss("/* c */ body, .a > b { color: red; } .g { display: grid } @media (max-width: 600px) { .g { display: block; } }");
    expect(cssValue(rules, ".a>b", "color")).toBe("red");
    expect(cssValue(rules, "body", "color")).toBe("red");
    expect(cssValue(rules, ".g", "display")).toBe("grid");
    expect(cssValue(rules, ".g", "display", "(max-width:600px)")).toBe("block");
  });
});

describe("workshop content", () => {
  it("is valid", () => expect(buildWorkshop().errors).toEqual([]));

  const cases = getWorkshop().flatMap((p) => p.steps.map((_, i) => [`${p.id} #${i + 1}`, p, i] as const));
  it.each(cases)("%s: solution passes, previous code fails", async (_name, p, i) => {
    const sol = await passes(p, i, p.steps[i].solution);
    expect(sol.detail, "solution").toBe("");
    expect(sol.ok).toBe(true);
    const seed = await passes(p, i, seedOf(p, i));
    expect(seed.ok, "starting code must fail").toBe(false);
  }, 30000);
});

describe("workshop game layer", () => {
  const projects = getWorkshop();
  const first = projects.find((p) => p.track === "html")!;
  const second = projects.filter((p) => p.track === "html")[1];
  const row = (projectId: string, step: number, runs = 1, hints = 0, t = step) => ({ key: `${projectId}/${step}`, projectId, step, runs, hints, completedAt: new Date(2026, 0, 1, 0, t) });

  it("gives XP per step with first-try and no-hint bonuses", async () => {
    const { workshopStats, stepXp } = await import("@/lib/workshop/progress");
    expect(stepXp({ runs: 1, hints: 0 })).toBe(20);
    expect(stepXp({ runs: 3, hints: 1 })).toBe(10);
    const s = workshopStats([row(first.id, 0), row(first.id, 1, 2, 1)], projects);
    expect(s.xp).toBe(30);
    expect(s.nextStep(first.id)).toBe(2);
  });

  it("unlocks the next project only after finishing the previous one, with a bonus", async () => {
    const { workshopStats, PROJECT_BONUS } = await import("@/lib/workshop/progress");
    expect(workshopStats([], projects).isUnlocked(second.id)).toBe(false);
    const all = first.steps.map((_, i) => row(first.id, i));
    const s = workshopStats(all, projects);
    expect(s.isProjectDone(first.id)).toBe(true);
    expect(s.isUnlocked(second.id)).toBe(true);
    expect(s.xp).toBe(first.steps.length * 20 + PROJECT_BONUS);
    expect(s.badges.find((b) => b.id === "first-project")?.earned).toBe(true);
    expect(s.badges.find((b) => b.id === "combo-5")?.earned).toBe(first.steps.length >= 5);
  });
});
