import { SKILLS } from "@content/jobs";
import type { Skill } from "./schema";

export interface DetectedSkill {
  skill: Skill;
  /** Nº de menções na descrição. */
  hits: number;
}

export interface JobAnalysis {
  skills: DetectedSkill[];
  /** Níveis mencionados (junior, mid, senior). */
  levels: ("junior" | "mid" | "senior")[];
  /** Nível de inglês pedido, se houver (ex.: "B2–C1"). */
  english: string | null;
}

const fold = (s: string) => s.toLowerCase();

/** Lê uma descrição de vaga (EN ou PT) e devolve as skills pedidas, da mais para a menos mencionada. Pura. */
export function analyzeJob(text: string, catalog: Skill[] = SKILLS): JobAnalysis {
  const t = fold(text);
  const skills = catalog
    .map((skill, order) => {
      const hits = skill.patterns.reduce((n, p) => n + (t.match(new RegExp(p, "gi"))?.length ?? 0), 0);
      return { skill, hits, order };
    })
    .filter((d) => d.hits > 0)
    .sort((a, b) => b.hits - a.hits || a.order - b.order)
    .map(({ skill, hits }) => ({ skill, hits }));

  const levels: JobAnalysis["levels"] = [];
  if (/\b(junior|júnior|jr\.?|entry[- ]level|trainee|graduate)\b/i.test(text)) levels.push("junior");
  if (/\b(mid|mid-level|pleno|intermediate|interm[ée]dio|regular)\b/i.test(text)) levels.push("mid");
  if (/\b(senior|sénior|sênior|sr\.?|lead)\b/i.test(text)) levels.push("senior");

  const cefr = [...new Set((text.match(/\b[ABC][12]\b/g) ?? []).map((x) => x.toUpperCase()))].sort();
  const english = cefr.length ? cefr.join("–") : null;
  return { skills, levels, english };
}

/**
 * Temas a estudar para um conjunto de skills, sem repetidos. Intercala: o tema principal de cada
 * skill primeiro, depois o segundo de cada uma… — assim nenhuma skill pedida fica de fora.
 */
export function topicsForSkills(skillIds: string[], catalog: Skill[] = SKILLS): string[] {
  const lists = skillIds.map((id) => catalog.find((s) => s.id === id)?.topics ?? []);
  const out: string[] = [];
  for (let i = 0; lists.some((l) => l.length > i); i++) for (const l of lists) if (l[i] && !out.includes(l[i])) out.push(l[i]);
  return out;
}
