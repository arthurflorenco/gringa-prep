import { describe, expect, it } from "vitest";
import { getContent } from "@/lib/content";
import { checkJobPacks, getJobPacks } from "@/lib/jobs";
import { analyzeJob, topicsForSkills } from "@/lib/jobs/match";
import { buildGenericPlan, interviewerLine, planFromPack } from "@/lib/jobs/mock";
import { buildReport } from "@/lib/jobs/report";

const content = getContent();
const PRIME_LIKE = `Prime IT is hiring a Junior/Mid Software Developer.
Requirements: knowledge of PostgreSQL, CI/CD pipelines (GitHub Actions), Kubernetes and Docker.
Experience with REST APIs and automated tests. English level B2-C1. Conhecimentos de Inglês.`;

describe("analyzeJob", () => {
  it("detects the stack, level and English from a description", () => {
    const a = analyzeJob(PRIME_LIKE);
    const ids = a.skills.map((s) => s.skill.id);
    for (const id of ["postgres", "cicd", "kubernetes", "docker", "english", "api", "testing"]) expect(ids).toContain(id);
    expect(ids).not.toContain("python");
    expect(a.levels).toEqual(["junior", "mid"]);
    expect(a.english).toBe("B2–C1");
  });

  it("works with a Portuguese description", () => {
    const ids = analyzeJob("Procuramos programador júnior com experiência em bases de dados relacionais, contentores e integração contínua.").skills.map((s) => s.skill.id);
    expect(ids).toEqual(expect.arrayContaining(["sql", "docker", "cicd"]));
  });

  it("interleaves topics so every requested skill gets covered", () => {
    const topics = topicsForSkills(["cicd", "api", "postgres", "kubernetes"]);
    expect(topics.slice(0, 4)).toEqual(["ci-cd", "rest-http", "postgres-advanced", "kubernetes"]);
    expect(new Set(topics).size).toBe(topics.length);
  });
});

describe("job packs", () => {
  it("are valid and reference existing exercises", () => {
    expect(checkJobPacks(content).errors).toEqual([]);
  });

  it("Prime IT prepares the client meeting: Python, Kedro, Postgres, CI/CD, Kubernetes, in English", () => {
    const pack = getJobPacks(content).find((p) => p.id === "prime-it")!;
    const plan = planFromPack(pack);
    expect(plan.stages.map((s) => s.kind)).toEqual(["english", "technical", "technical", "practice", "ask"]);
    const topics = new Set(plan.stages.flatMap((s) => s.items).map((id) => content.itemById.get(id)).map((i) => (i?.type === "exercise" ? i.exercise.topic : "")));
    for (const t of ["python-basics", "python-backend", "data-pipelines", "postgres-advanced", "ci-cd", "kubernetes", "docker"]) expect(topics).toContain(t);
    expect(plan.stages.every((s) => s.lang === "en")).toBe(true);
    expect(pack.status?.steps.map((s) => s.state)).toEqual(["done", "current", "next"]);
  });

  it("GBT Solutions prepares the HR screening in Portuguese, then Java, Angular and testing", () => {
    const pack = getJobPacks(content).find((p) => p.id === "gbt-solutions")!;
    const plan = planFromPack(pack);
    expect(plan.stages.map((s) => s.kind)).toEqual(["hr", "english", "technical", "practice", "ask"]);
    expect(plan.stages[0].lang).toBe("pt");
    const topics = new Set(plan.stages.flatMap((s) => s.items).map((id) => content.itemById.get(id)).map((i) => (i?.type === "exercise" ? i.exercise.topic : "")));
    for (const t of ["pitch", "java-basics", "angular", "testing"]) expect(topics).toContain(t);
    expect(pack.status?.steps.map((s) => s.state)).toEqual(["done", "current", "next", "next"]);
    const ids = analyzeJob("Full Stack Engineer: +7 years Java, +7 years Angular, Jest, Spectator, Cypress. English mandatory.").skills.map((s) => s.skill.id);
    expect(ids).toEqual(expect.arrayContaining(["java", "angular", "testing", "english"]));
  });
});

describe("buildGenericPlan", () => {
  const skills = analyzeJob(PRIME_LIKE).skills.map((s) => s.skill.id);

  it("is deterministic, has 5 stages and no repeated items", () => {
    const a = buildGenericPlan("job-1", skills, content);
    expect(buildGenericPlan("job-1", skills, content)).toEqual(a);
    expect(a.stages.map((s) => s.kind)).toEqual(["hr", "english", "technical", "practice", "ask"]);
    const items = a.stages.flatMap((s) => s.items);
    expect(new Set(items).size).toBe(items.length);
    for (const id of items) expect(content.itemById.has(id)).toBe(true);
    expect(a.stages[2].items.length).toBe(8);
  });

  it("asks SQL in the practice stage when the job needs databases", () => {
    const practice = buildGenericPlan("job-1", skills, content).stages[3].items.map((id) => content.itemById.get(id));
    expect(practice.map((i) => (i?.type === "exercise" ? i.exercise.kind : ""))).toEqual(["sql", "review"]);
  });

  it("falls back to a default technical stage when nothing technical is detected", () => {
    const plan = buildGenericPlan("job-2", [], content);
    expect(plan.stages[2].items.length).toBeGreaterThan(0);
  });
});

describe("interviewerLine", () => {
  it("speaks the question without labels or markdown", () => {
    const ex = content.itemById.get("docker-explain");
    if (ex?.type !== "exercise") throw new Error("missing");
    const line = interviewerLine(ex.exercise, "en");
    expect(line).toMatch(/^What is Docker/);
    expect(line).not.toMatch(/\*|Interview classic|\|/);
  });
});

describe("buildReport", () => {
  it("scores per stage, lists missed rubric points and the weakest questions", () => {
    const pack = getJobPacks(content).find((p) => p.id === "prime-it")!;
    const plan = planFromPack(pack);
    const r = buildReport(
      plan,
      [
        { itemId: "py-rest-api-explain", stage: "technical", rating: 1, correct: false, score: 0.25, durationSec: 400, answer: "I would use FastAPI because it is fast and popular with many developers." },
        { itemId: "sqlp-top-per-category", stage: "practice", rating: 3, correct: true, score: 0.75, durationSec: 300 },
      ],
      content,
      "pt",
    );
    expect(r.score).toBe(0.5);
    const tech = r.stages.find((s) => s.id === "technical")!;
    expect(tech).toMatchObject({ answered: 1, score: 0.25, overTime: 1 });
    expect(r.missed[0].itemId).toBe("py-rest-api-explain");
    expect(r.missed[0].points.length).toBeGreaterThan(0);
    expect(r.weakest.map((w) => w.itemId)).toEqual(["py-rest-api-explain"]);
  });
});
