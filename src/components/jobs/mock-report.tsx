"use client";

import Link from "next/link";
import { useMemo } from "react";
import { getContent } from "@/lib/content";
import type { Lang } from "@/lib/content/schema";
import type { MockResultRow } from "@/lib/db";
import type { MockPlan } from "@/lib/jobs/mock";
import { buildReport } from "@/lib/jobs/report";
import { Md } from "@/components/md";
import { Label } from "@/components/ui";
import { useTr } from "@/lib/use-ui-lang";

const pct = (x: number | null) => (x === null ? "—" : `${Math.round(x * 100)}%`);
const tone = (x: number | null) => (x === null ? "text-faint" : x >= 0.75 ? "text-success" : x >= 0.5 ? "text-accent" : "text-danger");

/** Relatório de uma entrevista simulada: nota por fase, o que faltou, dicas e o que rever. */
export function MockReport({ plan, results, lang, previous }: { plan: MockPlan; results: MockResultRow[]; lang: Lang; previous?: number | null }) {
  const tr = useTr();
  const r = useMemo(() => buildReport(plan, results, getContent(), lang), [plan, results, lang]);
  const delta = r.score !== null && previous != null ? Math.round((r.score - previous) * 100) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className={`font-serif text-6xl tabular-nums ${tone(r.score)}`}>{pct(r.score)}</span>
        <span className="text-sm text-muted">
          {results.length} {tr("answer(s)", "resposta(s)")}
          {delta !== null && (
            <span className={delta >= 0 ? "text-success" : "text-danger"}>
              {" "}
              · {delta >= 0 ? "+" : ""}
              {delta} {tr("pts vs. the previous one", "pts vs. a anterior")}
            </span>
          )}
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {r.stages.map((s) => (
          <div key={s.id} className="rounded-xl border border-border bg-surface-2/40 px-4 py-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate text-sm">{s.title}</span>
              <span className={`font-mono text-sm tabular-nums ${tone(s.score)}`}>{pct(s.score)}</span>
            </div>
            <div className="mt-1 font-mono text-[11px] text-faint">
              {s.answered}/{s.total} {tr("answered", "respondidas")}{s.overTime > 0 && <span className="text-accent"> · {s.overTime} {tr("over time", "fora do tempo")}</span>}
            </div>
          </div>
        ))}
      </div>

      {r.tips.length > 0 && (
        <div className="space-y-2">
          <Label>{tr("what to improve overall", "o que melhorar no geral")}</Label>
          <ul className="space-y-1.5">
            {r.tips.map((t) => (
              <li key={t.text} className="flex gap-2 text-sm leading-relaxed">
                <span className="text-accent">→</span>
                <Md className="text-sm">{t.text}</Md>
                {t.count > 1 && <span className="shrink-0 font-mono text-[11px] text-faint">{t.count}×</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {r.missed.length > 0 && (
        <div className="space-y-2">
          <Label>{tr("points missing from your answers", "pontos que faltaram nas respostas")}</Label>
          <ul className="space-y-3">
            {r.missed.map((m) => (
              <li key={m.itemId} className="text-sm">
                <Link href={`/exercise/${m.itemId}`} className="font-medium hover:text-accent">
                  {m.title} →
                </Link>
                <ul className="mt-1 space-y-0.5">
                  {m.points.map((p) => (
                    <li key={p} className="flex gap-2 text-muted">
                      <span className="text-danger">✗</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      )}

      {r.weakest.length > 0 && (
        <div className="space-y-2">
          <Label>{tr("review before the interview", "rever antes da entrevista")}</Label>
          <ul className="flex flex-wrap gap-2">
            {r.weakest.map((w) => (
              <li key={w.itemId}>
                <Link href={`/exercise/${w.itemId}`} className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-sm hover:border-accent">
                  {w.title}
                  <span className={`font-mono text-[11px] ${tone(w.score)}`}>{pct(w.score)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
