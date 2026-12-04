import { z } from "zod";

/*
 * Vagas: um "pacote" é uma entrevista simulada escrita à mão para uma vaga concreta (ex.: Prime IT).
 * As perguntas são exercícios normais do conteúdo (aparecem também na biblioteca) — o pacote só
 * os referencia por id e organiza em fases, como uma entrevista real.
 */

export const STAGE_KINDS = ["hr", "english", "technical", "practice", "ask"] as const;
export type StageKind = (typeof STAGE_KINDS)[number];

const s = z.string().min(1);

export const jobStageSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  kind: z.enum(STAGE_KINDS),
  /** Língua em que o entrevistador fala nesta fase. */
  lang: z.enum(["en", "pt"]),
  title: s,
  intro: s,
  /** Tempo sugerido por pergunta (s). */
  timePerQuestionSec: z.number().int().min(30).max(900),
  items: z.array(s).default([]),
  pt: z.object({ title: s, intro: s }),
});
export type JobStage = z.infer<typeof jobStageSchema>;

/** Onde estás no processo real (ex.: triagem ✓ → técnica com o cliente → contratação). */
const statusSchema = z.object({
  steps: z.array(z.object({ label: s, state: z.enum(["done", "current", "next"]) })).min(2),
  /** Markdown: o que fazer agora. */
  now: s,
});

export const jobPackSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  company: s,
  role: s,
  level: s,
  /** Uma frase: o que a vaga pede. */
  summary: s,
  /** Markdown: o que se sabe da vaga e do processo. Sem inventar factos sobre a empresa. */
  about: s,
  /** ids de content/jobs/skills.ts */
  skills: z.array(s).min(1),
  stages: z.array(jobStageSchema).min(2),
  /** Perguntas para fazer no fim (EN — com áudio de pronúncia). */
  questionsToAsk: z.array(s).min(3),
  tips: z.array(s).min(2),
  status: statusSchema.optional(),
  /** Temas mostrados primeiro em "O que estudar" (pela ordem de prioridade). */
  focusTopics: z.array(s).optional(),
  pt: z.object({
    role: s,
    summary: s,
    about: s,
    questionsToAsk: z.array(s),
    tips: z.array(s),
    status: z.object({ steps: z.array(s), now: s }).optional(),
  }),
});
export type JobPack = z.infer<typeof jobPackSchema>;
export type JobPackInput = z.input<typeof jobPackSchema>;

export interface Skill {
  id: string;
  /** Inglês (principal). */
  label: string;
  labelPt: string;
  /** Expressões (regex, sem flags; a busca ignora maiúsculas) que indicam a skill numa descrição de vaga. */
  patterns: string[];
  /** Temas do conteúdo que preparam esta skill, do mais para o menos importante. */
  topics: string[];
}
