import { db, type AttemptRow, type CardRow, type SessionRow, type TopicLevel } from "./index";
import { getContent } from "@/lib/content";
import { buildDailySession } from "@/lib/daily/build-session";
import { endOfDay, nowOn, type Day } from "@/lib/date";
import { schedule, type ScheduledCard } from "@/lib/srs";
import type { Grade } from "ts-fsrs";

export interface Settings {
  startDay: Day | null;
  topicLevels: Record<string, TopicLevel>;
}

export const DEFAULT_SETTINGS: Settings = { startDay: null, topicLevels: {} };

export async function getSettings(): Promise<Settings> {
  const rows = await db.settings.toArray();
  const out: Settings = { ...DEFAULT_SETTINGS, topicLevels: {} };
  for (const r of rows) (out as unknown as Record<string, unknown>)[r.key] = r.value;
  return out;
}

export async function setSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
  await db.settings.put({ key, value });
}

/** Devolve a sessão do dia, criando-a (uma única vez) se ainda não existir. */
export async function ensureSession(day: Day): Promise<SessionRow> {
  return db.transaction("rw", db.sessions, db.cards, db.settings, db.attempts, async () => {
    const existing = await db.sessions.get(day);
    if (existing) return existing;

    const settings = await getSettings();
    let startDay = settings.startDay;
    if (!startDay) {
      startDay = day;
      await db.settings.put({ key: "startDay", value: day });
    }
    const cards = await db.cards.toArray();
    const attempts = await db.attempts.orderBy("id").toArray();
    const attempted = [...new Set(attempts.map((a) => a.itemId))];
    const content = getContent();
    const topicOf = (id: string) => {
      const it = content.itemById.get(id);
      return it ? (it.type === "term" ? it.term.topic : it.exercise.topic) : undefined;
    };
    const progressWeek = Math.max(0, ...attempted.map((id) => content.topicBySlug.get(topicOf(id) ?? "")?.week ?? 0));
    const recentTopic = attempts.length ? topicOf(attempts[attempts.length - 1].itemId) : undefined;
    const due = cards
      .filter((c) => c.due.getTime() <= endOfDay(day).getTime())
      .sort((a, b) => a.due.getTime() - b.due.getTime())
      .map((c) => c.itemId);

    const entries = buildDailySession({
      day,
      startDay,
      content,
      progressWeek,
      recentTopic,
      seenIds: new Set([...cards.map((c) => c.itemId), ...attempted]),
      dueIds: due,
      topicLevels: settings.topicLevels,
    });
    const row: SessionRow = { day, entries, createdAt: new Date() };
    await db.sessions.put(row);
    return row;
  });
}

export interface RecordInput {
  itemId: string;
  day: Day;
  rating: Grade;
  correct: boolean;
  answer?: string;
  durationSec?: number;
  /** false = só regista (aulas): não cria nem reagenda card. */
  schedule?: boolean;
}

/** Grava a tentativa e reagenda o card (FSRS + regras do dia: no mesmo dia conta a pior resposta). */
export async function recordAttempt({ schedule: doSchedule = true, ...input }: RecordInput): Promise<ScheduledCard | null> {
  const now = nowOn(input.day);
  return db.transaction("rw", db.attempts, db.cards, async () => {
    const attempt: AttemptRow = { ...input, createdAt: now };
    await db.attempts.add(attempt);
    if (!doSchedule) return null;
    const next = schedule(await db.cards.get(input.itemId), input.rating, now, input.day);
    await db.cards.put({ ...next, itemId: input.itemId });
    return next;
  });
}

const isLesson = (itemId: string) => {
  const it = getContent().itemById.get(itemId);
  return it?.type === "exercise" && it.exercise.kind === "lesson";
};

/**
 * Recalcula todos os cards a partir do histórico de tentativas, com as regras atuais.
 * Usado na migração para as regras novas e depois de importar um backup.
 */
export async function rebuildCards() {
  await db.transaction("rw", db.attempts, db.cards, async () => {
    const attempts = await db.attempts.orderBy("id").toArray();
    const cards = new Map<string, CardRow>();
    for (const a of attempts) {
      if (isLesson(a.itemId) || !getContent().itemById.has(a.itemId)) continue;
      const next = schedule(cards.get(a.itemId), a.rating as Grade, new Date(a.createdAt), a.day);
      cards.set(a.itemId, { ...next, itemId: a.itemId });
    }
    await db.cards.clear();
    await db.cards.bulkPut([...cards.values()]);
  });
}

/** Migração única para as regras novas de agendamento (corre ao abrir a app). */
export async function migrateScheduling() {
  if (await db.settings.get("srsV2")) return;
  await rebuildCards();
  await db.settings.put({ key: "srsV2", value: true });
}

/** Acrescenta mais um exercício novo à sessão de hoje ("Quero mais"). */
export async function addExtraToSession(day: Day, itemId: string) {
  await db.transaction("rw", db.sessions, async () => {
    const s = await db.sessions.get(day);
    if (!s || s.entries.some((e) => e.itemId === itemId)) return;
    await db.sessions.put({ ...s, entries: [...s.entries, { itemId, section: "learn" }] });
  });
}

/** Recomeça a trilha: a semana 1 passa a ser hoje e a sessão de hoje é refeita. O histórico fica. */
export async function restartTrack(day: Day) {
  await db.transaction("rw", db.settings, db.sessions, async () => {
    await db.settings.put({ key: "startDay", value: day });
    await db.sessions.delete(day);
  });
}

// ---------- Backup ----------

export interface Backup {
  app: "gringa-prep";
  version: 1;
  exportedAt: string;
  cards: unknown[];
  attempts: unknown[];
  sessions: unknown[];
  settings: unknown[];
  jobs?: unknown[];
  mocks?: unknown[];
  workshop?: unknown[];
}

export async function exportBackup(): Promise<Backup> {
  const [cards, attempts, sessions, settings, jobs, mocks, workshop] = await Promise.all([
    db.cards.toArray(),
    db.attempts.toArray(),
    db.sessions.toArray(),
    db.settings.toArray(),
    db.jobs.toArray(),
    db.mocks.toArray(),
    db.workshop.toArray(),
  ]);
  return { app: "gringa-prep", version: 1, exportedAt: new Date().toISOString(), cards, attempts, sessions, settings, jobs, mocks, workshop };
}

const reviveDates = <T extends Record<string, unknown>>(row: T, keys: string[]): T => {
  const out: Record<string, unknown> = { ...row };
  for (const k of keys) if (typeof out[k] === "string") out[k] = new Date(out[k] as string);
  return out as T;
};

export async function importBackup(data: unknown) {
  const b = data as Partial<Backup>;
  if (b?.app !== "gringa-prep" || b.version !== 1) throw new Error("Invalid backup file. · Ficheiro de backup inválido.");
  await db.transaction("rw", [db.cards, db.attempts, db.sessions, db.settings, db.jobs, db.mocks, db.workshop], async () => {
    await Promise.all([db.cards.clear(), db.attempts.clear(), db.sessions.clear(), db.settings.clear(), db.jobs.clear(), db.mocks.clear(), db.workshop.clear()]);
    await db.cards.bulkPut((b.cards ?? []).map((r) => reviveDates(r as Record<string, unknown>, ["due", "last_review"])) as never);
    await db.attempts.bulkPut((b.attempts ?? []).map((r) => reviveDates(r as Record<string, unknown>, ["createdAt"])) as never);
    await db.sessions.bulkPut((b.sessions ?? []).map((r) => reviveDates(r as Record<string, unknown>, ["createdAt"])) as never);
    await db.settings.bulkPut((b.settings ?? []) as never);
    await db.jobs.bulkPut((b.jobs ?? []).map((r) => reviveDates(r as Record<string, unknown>, ["createdAt"])) as never);
    await db.mocks.bulkPut((b.mocks ?? []).map((r) => reviveDates(r as Record<string, unknown>, ["startedAt", "finishedAt"])) as never);
    await db.workshop.bulkPut((b.workshop ?? []).map((r) => reviveDates(r as Record<string, unknown>, ["completedAt"])) as never);
  });
  await rebuildCards();
}

export async function resetAll() {
  await Promise.all([db.cards.clear(), db.attempts.clear(), db.sessions.clear(), db.settings.clear(), db.jobs.clear(), db.mocks.clear(), db.workshop.clear()]);
}
