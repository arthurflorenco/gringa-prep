import { db } from "@/lib/db";

/** Marca um passo como feito. Só a primeira conclusão conta (XP e medalhas não se repetem). */
export async function completeStep(input: { projectId: string; step: number; runs: number; hints: number }) {
  const key = `${input.projectId}/${input.step}`;
  await db.transaction("rw", db.workshop, async () => {
    if (await db.workshop.get(key)) return;
    await db.workshop.put({ key, ...input, completedAt: new Date() });
  });
}

/** Recomeça um projeto: apaga os passos feitos e os rascunhos (o XP desses passos sai). */
export async function resetProject(projectId: string, steps: number) {
  await db.workshop.where("projectId").equals(projectId).delete();
  for (let i = 0; i < steps; i++) {
    localStorage.removeItem(`ws:${projectId}/${i}`);
    localStorage.removeItem(`ws-seen:${projectId}/${i}`);
  }
}
