import { db, type JobRow, type MockResultRow } from "@/lib/db";
import { analyzeJob } from "./match";
import { safeUrl } from "@/lib/safe-url";

/** Guarda uma vaga colada pelo utilizador e devolve o id (`job-…`). */
export async function createJob(input: { company: string; role: string; url?: string; text: string }): Promise<string> {
  const id = `job-${Date.now().toString(36)}`;
  const row: JobRow = {
    id,
    company: input.company.trim() || "Empresa",
    role: input.role.trim() || "Developer",
    url: safeUrl(input.url),
    text: input.text.trim(),
    skills: analyzeJob(input.text).skills.map((s) => s.skill.id),
    createdAt: new Date(),
  };
  await db.jobs.add(row);
  return id;
}

/** Apaga a vaga e as simulações dela (as tentativas ficam no histórico de estudo). */
export async function deleteJob(id: string) {
  await db.transaction("rw", db.jobs, db.mocks, async () => {
    await db.jobs.delete(id);
    await db.mocks.where("jobId").equals(id).delete();
  });
}

export async function startMock(jobId: string): Promise<number> {
  return (await db.mocks.add({ jobId, startedAt: new Date(), results: [] })) as number;
}

export async function addMockResult(mockId: number, result: MockResultRow) {
  await db.mocks
    .where("id")
    .equals(mockId)
    .modify((m) => {
      m.results = [...m.results.filter((r) => r.itemId !== result.itemId), result];
    });
}

export async function finishMock(mockId: number) {
  await db.mocks.update(mockId, { finishedAt: new Date() });
}
