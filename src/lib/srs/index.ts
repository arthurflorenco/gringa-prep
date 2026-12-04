import { createEmptyCard, fsrs, Rating, type Card, type Grade } from "ts-fsrs";

export { Rating };
export type { Card };

/** Granularidade em dias: sem "passos curtos" de minutos — errou, volta amanhã. */
const scheduler = fsrs({ enable_short_term: false, enable_fuzz: false, request_retention: 0.9 });

export function newCard(now: Date): Card {
  return createEmptyCard(now);
}

export function review(card: Card, rating: Grade, now: Date): Card {
  return scheduler.next(card, now, rating).card;
}

/* ───────────── Regras de agendamento da app (por cima do FSRS) ───────────── */

const DAY_MS = 86_400_000;
/** Depois de um erro, o primeiro acerto volta no máximo em 2 dias (para confirmar). */
export const RELEARN_MAX_DAYS = 2;

/** Estado guardado por item: o card FSRS + o necessário para as regras do dia. */
export interface ScheduledCard extends Card {
  /** Pior avaliação do último dia em que foi visto (é a que conta). */
  lastRating?: number;
  /** Dia (`YYYY-MM-DD`) dessa revisão. */
  dayOf?: string;
  /** O card antes da primeira revisão desse dia — para recalcular com a pior resposta. */
  dayBase?: Card;
  /** A avaliação que contava antes desse dia (para saber se vinha de um erro). */
  prevRating?: number;
}

/** Só os campos do FSRS (sem os nossos nem o itemId). */
function fsrsCard(c: ScheduledCard): Card {
  const { due, stability, difficulty, elapsed_days, scheduled_days, learning_steps, reps, lapses, state, last_review } = c as Card;
  return { due, stability, difficulty, elapsed_days, scheduled_days, learning_steps, reps, lapses, state, last_review } as Card;
}

/**
 * Agenda uma resposta com as regras da app:
 * 1. No mesmo dia conta a **pior** resposta: refazer e acertar depois de errar não apaga o erro
 *    (recalcula-se a partir do card de antes desse dia com a pior avaliação do dia).
 * 2. O primeiro acerto num dia a seguir a um erro volta no máximo em `RELEARN_MAX_DAYS` dias.
 * Errar (Again) volta amanhã (o scheduler não tem passos de minutos).
 */
export function schedule(prev: ScheduledCard | undefined, rating: Grade, now: Date, day: string): ScheduledCard {
  const sameDay = !!prev?.dayBase && prev.dayOf === day;
  const base: Card = sameDay ? prev!.dayBase! : prev ? fsrsCard(prev) : newCard(now);
  const prevRating = sameDay ? prev!.prevRating : prev?.lastRating;
  const worst = (sameDay ? Math.min(prev!.lastRating ?? rating, rating) : rating) as Grade;
  let next = review(base, worst, now);
  if (prevRating === Rating.Again && worst !== Rating.Again) {
    const cap = new Date(now.getTime() + RELEARN_MAX_DAYS * DAY_MS);
    if (next.due.getTime() > cap.getTime()) next = { ...next, due: cap, scheduled_days: RELEARN_MAX_DAYS };
  }
  return { ...next, lastRating: worst, dayOf: day, dayBase: base, prevRating };
}

/** Em quantos dias volta, se responder `rating` agora (com as regras da app). */
export function previewDays(prev: ScheduledCard | undefined, rating: Grade, now: Date, day: string): number {
  return Math.max(1, Math.round((schedule(prev, rating, now, day).due.getTime() - now.getTime()) / DAY_MS));
}
