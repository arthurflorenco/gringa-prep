import type { WorkshopStepRow } from "@/lib/db";
import { TRACKS, TRACK_INFO, type Track, type WorkshopProject } from "./schema";

/**
 * Camada de jogo da Oficina (pura): XP, nível, desbloqueios e medalhas a partir dos passos feitos.
 * XP por passo: 10 + 5 se passou à primeira + 5 se não usou dicas. Projeto completo: +50.
 */

export const stepXp = (row: Pick<WorkshopStepRow, "runs" | "hints">) => 10 + (row.runs <= 1 ? 5 : 0) + (row.hints === 0 ? 5 : 0);
export const PROJECT_BONUS = 50;

export const LEVELS = [
  { xp: 0, name: ["Curious", "Curioso"] },
  { xp: 100, name: ["Apprentice", "Aprendiz"] },
  { xp: 300, name: ["Intern", "Estagiário"] },
  { xp: 600, name: ["Junior", "Júnior"] },
  { xp: 1000, name: ["Junior+", "Júnior+"] },
  { xp: 1500, name: ["Mid-level", "Mid"] },
] as const;

export interface Badge {
  id: string;
  icon: string;
  /** [EN, PT] */
  title: [string, string];
  hint: [string, string];
  earned: boolean;
}

export interface WorkshopStats {
  xp: number;
  level: { index: number; name: readonly [string, string]; from: number; to: number | null };
  doneSteps: Map<string, Set<number>>;
  stepsDone: number;
  stepsTotal: number;
  /** Maior sequência de passos seguidos feitos à primeira. */
  bestCombo: number;
  isProjectDone: (id: string) => boolean;
  isUnlocked: (id: string) => boolean;
  /** Primeiro passo por fazer (0-based) — ou o último, se o projeto está feito. */
  nextStep: (id: string) => number;
  badges: Badge[];
}

export function workshopStats(rows: WorkshopStepRow[], projects: WorkshopProject[]): WorkshopStats {
  const byId = new Map(projects.map((p) => [p.id, p]));
  const doneSteps = new Map<string, Set<number>>();
  let xp = 0;
  for (const r of rows) {
    const p = byId.get(r.projectId);
    if (!p || r.step >= p.steps.length) continue;
    const set = doneSteps.get(r.projectId) ?? new Set<number>();
    if (!set.has(r.step)) xp += stepXp(r);
    set.add(r.step);
    doneSteps.set(r.projectId, set);
  }
  const isProjectDone = (id: string) => (doneSteps.get(id)?.size ?? 0) === (byId.get(id)?.steps.length ?? -1);
  for (const p of projects) if (isProjectDone(p.id)) xp += PROJECT_BONUS;

  const isUnlocked = (id: string) => {
    const p = byId.get(id);
    if (!p) return false;
    const inTrack = projects.filter((x) => x.track === p.track);
    const i = inTrack.findIndex((x) => x.id === id);
    return i === 0 || isProjectDone(inTrack[i - 1].id) || (doneSteps.get(id)?.size ?? 0) > 0;
  };
  const nextStep = (id: string) => {
    const p = byId.get(id);
    if (!p) return 0;
    const done = doneSteps.get(id) ?? new Set();
    const i = p.steps.findIndex((_, k) => !done.has(k));
    return i < 0 ? p.steps.length - 1 : i;
  };

  const li = LEVELS.reduce((best, l, i) => (xp >= l.xp ? i : best), 0);
  const level = { index: li, name: LEVELS[li].name, from: LEVELS[li].xp, to: LEVELS[li + 1]?.xp ?? null };

  const sorted = [...rows].sort((a, b) => +a.completedAt - +b.completedAt);
  let combo = 0;
  let bestCombo = 0;
  for (const r of sorted) {
    combo = r.runs <= 1 ? combo + 1 : 0;
    bestCombo = Math.max(bestCombo, combo);
  }

  const stepsTotal = projects.reduce((n, p) => n + p.steps.length, 0);
  const stepsDone = [...doneSteps.values()].reduce((n, s) => n + s.size, 0);
  const noHintProject = projects.some((p) => isProjectDone(p.id) && rows.filter((r) => r.projectId === p.id).every((r) => r.hints === 0));
  const tracksDone = (t: Track) => projects.filter((p) => p.track === t).every((p) => isProjectDone(p.id));

  const badges: Badge[] = [
    { id: "first-step", icon: "👣", title: ["First step", "Primeiro passo"], hint: ["Finish a step", "Conclui um passo"], earned: stepsDone > 0 },
    { id: "first-project", icon: "🏁", title: ["First project", "Primeiro projeto"], hint: ["Finish a project", "Termina um projeto"], earned: projects.some((p) => isProjectDone(p.id)) },
    { id: "combo-5", icon: "🔥", title: ["On fire", "Em chamas"], hint: ["5 steps in a row on the first try", "5 passos seguidos à primeira"], earned: bestCombo >= 5 },
    { id: "no-hints", icon: "🧠", title: ["No hints", "Sem dicas"], hint: ["Finish a project without opening hints", "Termina um projeto sem abrir dicas"], earned: noHintProject },
    ...TRACKS.map((t): Badge => ({
      id: `track-${t}`,
      icon: TRACK_INFO[t].icon,
      title: [`${TRACK_INFO[t].label} certificate`, `Certificado ${TRACK_INFO[t].label}`],
      hint: [`Finish every ${TRACK_INFO[t].label} project`, `Termina todos os projetos de ${TRACK_INFO[t].label}`],
      earned: tracksDone(t),
    })),
    { id: "full-stack", icon: "🏆", title: ["Full-stack", "Full-stack"], hint: ["Finish every track", "Termina todas as trilhas"], earned: TRACKS.every(tracksDone) },
  ];


  return { xp, level, doneSteps, stepsDone, stepsTotal, bestCombo, isProjectDone, isUnlocked, nextStep, badges };
}
