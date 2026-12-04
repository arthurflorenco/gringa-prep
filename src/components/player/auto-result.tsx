"use client";

import { useMemo } from "react";
import type { Grade } from "ts-fsrs";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { nowOn, type Day } from "@/lib/date";
import { previewDays, Rating } from "@/lib/srs";
import { useT } from "@/lib/i18n/ui";
import { Button, Kbd } from "@/components/ui";
import { useHotkeys } from "@/lib/use-hotkeys";
import { useTr } from "@/lib/use-ui-lang";

const fmt = (d: number, pt: boolean) =>
  d < 30 ? `${d} ${pt ? (d === 1 ? "dia" : "dias") : d === 1 ? "day" : "days"}` : d < 365 ? `${Math.round(d / 30)} ${pt ? "meses" : "months"}` : `${Math.round(d / 365)} ${pt ? "anos" : "years"}`;

/** Resultado da correção automática: nota calculada, quando volta, e Continuar (↵). */
export function AutoResult({
  itemId,
  day,
  rating,
  onContinue,
  onRetry,
  label,
}: {
  itemId: string;
  day: Day;
  rating: Grade;
  onContinue: () => void;
  /** "Refazer exercício" (R): grava esta tentativa e recomeça; no mesmo dia continua a contar a pior resposta. */
  onRetry?: () => void;
  label?: string;
}) {
  const tr = useTr();
  const card = useLiveQuery(() => db.cards.get(itemId), [itemId]);
  // Mesmas regras do agendamento real (no mesmo dia conta a pior resposta; depois de um erro volta em ≤ 2 dias).
  const days = useMemo(() => previewDays(card, rating, nowOn(day), day), [card, day, rating]);
  const t = useT();
  useHotkeys({ enter: onContinue, r: onRetry });
  const tone = rating === Rating.Again ? "text-danger" : rating === Rating.Hard ? "text-accent" : "text-success";
  return (
    <div data-enter className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-border bg-surface px-4 py-3">
      <div className="text-sm">
        <span className="text-muted">{label ?? tr("Auto-graded", "Avaliação automática")}: </span>
        <span className={`font-medium ${tone}`}>{t.ratings[rating]}</span>
        <span className="font-mono text-[11px] text-faint"> · {tr("back in", "volta em")} {fmt(days, tr("en", "pt") === "pt")}</span>
      </div>
      {onRetry && (
        <Button variant="ghost" className="ml-auto" onClick={onRetry} title={tr("Saves this attempt and starts the exercise again", "Grava esta tentativa e recomeça o exercício")}>
          ↻ {tr("Redo exercise", "Refazer exercício")} <Kbd>R</Kbd>
        </Button>
      )}
      <Button variant="primary" className={onRetry ? "" : "ml-auto"} onClick={onContinue}>
        {t.actions.continue} <Kbd>↵</Kbd>
      </Button>
    </div>
  );
}
