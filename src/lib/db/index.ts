import Dexie, { type EntityTable } from "dexie";
import type { ScheduledCard } from "@/lib/srs";
import type { Day } from "@/lib/date";

export type Section = "lesson" | "review" | "terms" | "learn" | "practice" | "speak";
export type TopicLevel = "weak" | "medium" | "strong";

/** Card FSRS de um item + o estado das regras do dia (ver `schedule` em `src/lib/srs`). */
export interface CardRow extends ScheduledCard {
  itemId: string;
}

export interface AttemptRow {
  id?: number;
  itemId: string;
  day: Day;
  createdAt: Date;
  /** 1 Errei · 2 Difícil · 3 Bom · 4 Fácil */
  rating: number;
  correct: boolean;
  answer?: string;
  durationSec?: number;
}

export interface SessionEntry {
  itemId: string;
  section: Section;
}

export interface SessionRow {
  day: Day;
  entries: SessionEntry[];
  createdAt: Date;
}

export interface SettingRow {
  key: string;
  value: unknown;
}

/** Vaga colada pelo utilizador (as vagas com pacote vêm do conteúdo e não ficam aqui). */
export interface JobRow {
  id: string;
  company: string;
  role: string;
  url?: string;
  text: string;
  /** ids de skills detetadas quando a vaga foi criada. */
  skills: string[];
  createdAt: Date;
}

export interface MockResultRow {
  itemId: string;
  stage: string;
  rating: number;
  correct: boolean;
  /** 0–1 */
  score: number;
  durationSec: number;
  answer?: string;
}

/** Uma entrevista simulada (de uma vaga do utilizador ou de um pacote). */
export interface MockRow {
  id?: number;
  jobId: string;
  startedAt: Date;
  finishedAt?: Date;
  results: MockResultRow[];
}

/** Passo da Oficina concluído (a primeira vez conta para o XP). */
export interface WorkshopStepRow {
  /** `${projectId}/${step}` */
  key: string;
  projectId: string;
  /** 0-based */
  step: number;
  completedAt: Date;
  /** Execuções até passar (1 = à primeira). */
  runs: number;
  hints: number;
}

export class PrepDB extends Dexie {
  cards!: EntityTable<CardRow, "itemId">;
  attempts!: EntityTable<AttemptRow, "id">;
  sessions!: EntityTable<SessionRow, "day">;
  settings!: EntityTable<SettingRow, "key">;
  jobs!: EntityTable<JobRow, "id">;
  mocks!: EntityTable<MockRow, "id">;
  workshop!: EntityTable<WorkshopStepRow, "key">;

  constructor(name = "gringa-prep") {
    super(name);
    this.version(1).stores({
      cards: "itemId, due",
      attempts: "++id, itemId, day",
      sessions: "day",
      settings: "key",
    });
    this.version(2).stores({ jobs: "id, createdAt", mocks: "++id, jobId" });
    this.version(3).stores({ workshop: "key, projectId, completedAt" });
  }
}

export const db = new PrepDB();
