"use client";

import { useMemo } from "react";
import type { Grade } from "ts-fsrs";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { nowOn, type Day } from "@/lib/date";
import { previewIntervals, Rating } from "@/lib/srs";
import { useT } from "@/lib/i18n/ui";
import { Button, Kbd } from "@/components/ui";
import { useHotkeys } from "@/lib/use-hotkeys";
import { useTr } from "@/lib/use-ui-lang";

const fmt = (d: number, pt: boolean) =>
  d < 30 ? `${d} ${pt ? (d === 1 ? "dia" : "dias") : d === 1 ? "day" : "days"}` : d < 365 ? `${Math.round(d / 30)} ${pt ? "meses" : "months"}` : `${Math.round(d / 365)} ${pt ? "anos" : "years"}`;

/** Resultado da correção automática: nota calculada, quando volta, e Continuar (↵). */
export function AutoResult({ itemId, day, rating, onContinue, label }: { itemId: string; day: Day; rating: Grade; onContinue: () => void; label?: string }) {
  const tr = useTr();
  const card = useLiveQuery(() => db.cards.get(itemId), [itemId]);
  const days = useMemo(() => previewIntervals(card, nowOn(day))[rating], [card, day, rating]);
  const t = useT();
  useHotkeys({ enter: onContinue });
  const tone = rating === Rating.Again ? "text-danger" : rating === Rating.Hard ? "text-accent" : "text-success";
  return (
    <div data-enter className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-border bg-surface px-4 py-3">
      <div className="text-sm">
        <span className="text-muted">{label ?? tr("Auto-graded", "Avaliação automática")}: </span>
        <span className={`font-medium ${tone}`}>{t.ratings[rating]}</span>
        <span className="font-mono text-[11px] text-faint"> · {tr("back in", "volta em")} {fmt(days, tr("en", "pt") === "pt")}</span>
      </div>
      <Button variant="primary" className="ml-auto" onClick={onContinue}>
        {t.actions.continue} <Kbd>↵</Kbd>
      </Button>
    </div>
  );
}
