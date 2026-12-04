import { SKILLS, jobPacks } from "@content/jobs";
import type { Content } from "@/lib/content";
import { jobPackSchema, type JobPack, type Skill } from "./schema";

/** Nome da skill no idioma da interface. */
export const skillLabel = (id: string, lang: "en" | "pt") => {
  const sk = SKILLS.find((x) => x.id === id);
  return sk ? (lang === "pt" ? sk.labelPt : sk.label) : id;
};

export const skillById = new Map<string, Skill>(SKILLS.map((s) => [s.id, s]));

/** Valida os pacotes contra o conteúdo (ids de itens, skills, temas). Devolve a lista de erros. */
export function checkJobPacks(content: Content, raw = jobPacks): { packs: JobPack[]; errors: string[] } {
  const errors: string[] = [];
  const packs: JobPack[] = [];
  for (const s of SKILLS)
    for (const t of s.topics) if (!content.topicBySlug.has(t)) errors.push(`skill "${s.id}": unknown topic "${t}"`);
  const ids = new Set<string>();
  for (const p of raw) {
    const r = jobPackSchema.safeParse(p);
    if (!r.success) {
      errors.push(`job "${p.id}": ${r.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
      continue;
    }
    const pack = r.data;
    if (ids.has(pack.id)) errors.push(`duplicate job "${pack.id}"`);
    ids.add(pack.id);
    for (const s of pack.skills) if (!skillById.has(s)) errors.push(`job "${pack.id}": unknown skill "${s}"`);
    const seen = new Set<string>();
    for (const st of pack.stages)
      for (const id of st.items) {
        const item = content.itemById.get(id);
        if (!item || item.type !== "exercise" || item.exercise.kind === "lesson") errors.push(`job "${pack.id}" stage "${st.id}": unknown exercise "${id}"`);
        if (seen.has(id)) errors.push(`job "${pack.id}": "${id}" appears twice`);
        seen.add(id);
      }
    if (pack.pt.questionsToAsk.length !== pack.questionsToAsk.length) errors.push(`job "${pack.id}": pt.questionsToAsk length differs`);
    if (pack.pt.tips.length !== pack.tips.length) errors.push(`job "${pack.id}": pt.tips length differs`);
    for (const t of pack.focusTopics ?? []) if (!content.topicBySlug.has(t)) errors.push(`job "${pack.id}": unknown focus topic "${t}"`);
    if (!!pack.status !== !!pack.pt.status || (pack.status && pack.pt.status!.steps.length !== pack.status.steps.length))
      errors.push(`job "${pack.id}": pt.status must mirror status`);
    packs.push(pack);
  }
  return { packs, errors };
}

let cached: JobPack[] | undefined;
export function getJobPacks(content: Content): JobPack[] {
  if (cached) return cached;
  const { packs, errors } = checkJobPacks(content);
  if (errors.length) throw new Error(`Invalid job packs:\n- ${errors.join("\n- ")}`);
  return (cached = packs);
}
