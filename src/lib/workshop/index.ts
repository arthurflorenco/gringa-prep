import { workshopProjects } from "@content/workshop";
import { splitSql } from "@/lib/sql/engine";
import { checkScenes } from "@/lib/content/check-scenes";
import { TRACKS, workshopProjectSchema, type Track, type WorkshopProject } from "./schema";

/** Valida os projetos (schema, nº de nomes PT, SQL sem SELECT final precisa de `check`). */
export function buildWorkshop(raw = workshopProjects): { projects: WorkshopProject[]; errors: string[] } {
  const errors: string[] = [];
  const projects: WorkshopProject[] = [];
  const ids = new Set<string>();
  for (const p of raw) {
    const r = workshopProjectSchema.safeParse(p);
    if (!r.success) {
      errors.push(`workshop "${p.id}": ${r.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
      continue;
    }
    const proj = r.data;
    if (ids.has(proj.id)) errors.push(`duplicate workshop project "${proj.id}"`);
    ids.add(proj.id);
    if (proj.track === "sql" && !proj.dataset) errors.push(`workshop "${proj.id}": SQL projects need a dataset`);
    proj.steps.forEach((st, i) => {
      const at = `workshop "${proj.id}" step ${i + 1}`;
      errors.push(...checkScenes(st.video, `${at} video`));
      if (st.pt.tests.length !== st.tests.length) errors.push(`${at}: pt.tests has ${st.pt.tests.length}, en has ${st.tests.length}`);
      if (st.pt.hints.length !== st.hints.length) errors.push(`${at}: pt.hints has ${st.pt.hints.length}, en has ${st.hints.length}`);
      if (proj.track !== "sql" && st.tests.length === 0) errors.push(`${at}: needs tests`);
      if (proj.track === "sql" && !st.check && !/^\s*(select|with)\b/i.test(splitSql(st.solution).at(-1) ?? "")) errors.push(`${at}: last statement isn't a SELECT, add a check query`);
    });
    projects.push(proj);
  }
  return { projects, errors };
}

let cached: WorkshopProject[] | undefined;
export function getWorkshop(): WorkshopProject[] {
  if (cached) return cached;
  const { projects, errors } = buildWorkshop();
  if (errors.length) throw new Error(`Invalid workshop:\n- ${errors.join("\n- ")}`);
  return (cached = projects);
}

export const projectsOf = (track: Track) => getWorkshop().filter((p) => p.track === track);
export const projectById = (id: string) => getWorkshop().find((p) => p.id === id);
export { TRACKS };
