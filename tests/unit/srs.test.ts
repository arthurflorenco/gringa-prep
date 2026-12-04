import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { rebuildCards, recordAttempt, resetAll } from "@/lib/db/actions";
import { nowOn, type Day } from "@/lib/date";
import { previewDays, Rating, RELEARN_MAX_DAYS, schedule, type ScheduledCard } from "@/lib/srs";
import { getContent } from "@/lib/content";
import type { Grade } from "ts-fsrs";

const DAY = 86_400_000;
const daysUntil = (c: ScheduledCard, day: Day) => Math.round((c.due.getTime() - at(day).getTime()) / DAY);
// Hora fixa: nowOn(hoje) devolve a hora real ao milissegundo e tornava a comparação instável.
const at = (day: Day) => new Date(`${day}T12:00:00`);
const run = (steps: [Day, Grade][]) => steps.reduce<ScheduledCard | undefined>((c, [day, g]) => schedule(c, g, at(day), day), undefined)!;

describe("schedule — same day counts the worst answer", () => {
  it("wrong then right on the same day still comes back tomorrow", () => {
    const c = run([["2026-12-01", Rating.Again], ["2026-12-01", Rating.Good]]);
    expect(daysUntil(c, "2026-12-01")).toBe(1);
    expect(c.lastRating).toBe(Rating.Again);
  });

  it("right then wrong on the same day counts as wrong", () => {
    const c = run([["2026-12-01", Rating.Good], ["2026-12-01", Rating.Again]]);
    expect(daysUntil(c, "2026-12-01")).toBe(1);
  });

  it("repeating the same day equals one answer with the worst grade", () => {
    const once = run([["2026-12-01", Rating.Hard]]);
    const many = run([["2026-12-01", Rating.Easy], ["2026-12-01", Rating.Hard], ["2026-12-01", Rating.Good]]);
    expect(many.due.getTime()).toBe(once.due.getTime());
    expect(many.stability).toBe(once.stability);
  });
});

describe("schedule — relearning after a mistake", () => {
  it("the first right answer after a wrong day comes back in at most 2 days", () => {
    const c = run([["2026-12-01", Rating.Again], ["2026-12-02", Rating.Easy]]);
    expect(daysUntil(c, "2026-12-02")).toBeLessThanOrEqual(RELEARN_MAX_DAYS);
  });

  it("then the interval grows again", () => {
    const c = run([["2026-12-01", Rating.Again], ["2026-12-02", Rating.Good], ["2026-12-04", Rating.Good]]);
    expect(daysUntil(c, "2026-12-04")).toBeGreaterThan(RELEARN_MAX_DAYS);
  });

  it("previewDays matches what gets scheduled", () => {
    const prev = run([["2026-12-01", Rating.Again]]);
    expect(previewDays(prev, Rating.Good, nowOn("2026-12-01"), "2026-12-01")).toBe(1);
  });
});

describe("recordAttempt + rebuildCards", () => {
  beforeEach(async () => {
    await resetAll();
  });
  const item = getContent().exercises.find((e) => e.kind === "quiz")!.id;

  it("stores a same-day retry as a failure", async () => {
    await recordAttempt({ itemId: item, day: "2026-12-01", rating: Rating.Again, correct: false });
    await recordAttempt({ itemId: item, day: "2026-12-01", rating: Rating.Good, correct: true });
    const card = (await db.cards.get(item))!;
    expect(card.lastRating).toBe(Rating.Again);
    expect(daysUntil(card, "2026-12-01")).toBe(1);
    expect(await db.attempts.count()).toBe(2);
  });

  it("rebuilding from history gives the same cards", async () => {
    await recordAttempt({ itemId: item, day: "2026-12-01", rating: Rating.Again, correct: false });
    await recordAttempt({ itemId: item, day: "2026-12-01", rating: Rating.Good, correct: true });
    await recordAttempt({ itemId: item, day: "2026-12-02", rating: Rating.Good, correct: true });
    const live = (await db.cards.get(item))!;
    await rebuildCards();
    const rebuilt = (await db.cards.get(item))!;
    expect(rebuilt.due.getTime()).toBe(live.due.getTime());
    expect(rebuilt.lastRating).toBe(live.lastRating);
  });
});
