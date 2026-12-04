"use client";

import { Fragment, useState } from "react";
import type { Lang, StudyItem } from "@/lib/content/schema";
import type { Day } from "@/lib/date";
import { getContent } from "@/lib/content";
import { localize } from "@/lib/content/localize";
import { useT } from "@/lib/i18n/ui";
import { useUiLang } from "@/lib/use-ui-lang";
import { topicName } from "@/lib/content/localize";
import { Pill } from "@/components/ui";
import { useEnter } from "@/lib/use-enter";
import { useContentLang } from "@/lib/use-content-lang";
import { useHotkeys } from "@/lib/use-hotkeys";
import { CodePlayer } from "./code-player";
import { LessonPlayer } from "./lesson-player";
import { QuizPlayer } from "./quiz-player";
import { ReviewPlayer } from "./review-player";
import { SqlPlayer } from "./sql-player";
import { TermPlayer } from "./term-player";
import { WrittenPlayer } from "./written-player";
import type { DoneResult } from "./types";
import { useTr } from "@/lib/use-ui-lang";

export function LangToggle({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  const tr = useTr();
  return (
    <div className="ml-auto flex rounded-full border border-border p-0.5 font-mono text-[11px]" role="group" aria-label="Idioma">
      {(["en", "pt"] as const).map((l) => (
        <button
          key={l}
          onClick={() => onChange(l)}
          aria-pressed={lang === l}
          title={tr("Switch language (T)", "Trocar idioma (T)")}
          className={`rounded-full px-2.5 py-0.5 uppercase transition-colors ${lang === l ? "bg-fg text-bg" : "text-muted hover:text-fg"}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

export function ItemPlayer({
  item,
  day,
  onDone,
  onRetry,
  badge,
  initialLang,
}: {
  item: StudyItem;
  day: Day;
  onDone: (r: DoneResult) => void;
  /** Grava a tentativa sem avançar; o player recomeça do zero (botão "Refazer exercício"). */
  onRetry?: (r: DoneResult) => Promise<void> | void;
  badge?: string;
  /** Idioma em que o item abre (ex.: fase da entrevista em PT); o toggle continua a funcionar. */
  initialLang?: Lang;
}) {
  const globalLang = useContentLang();
  const [override, setOverride] = useState<Lang | null>(initialLang ?? null);
  const lang = override ?? globalLang;
  const t = useT();
  const uiLang = useUiLang();
  const ref = useEnter<HTMLDivElement>([item.id]);

  useHotkeys({ t: () => setOverride(lang === "en" ? "pt" : "en") });

  const topicSlug = item.type === "term" ? item.term.topic : item.exercise.topic;
  const topic = getContent().topicBySlug.get(topicSlug);
  const [run, setRun] = useState(0);
  const retry = onRetry
    ? async (r: DoneResult) => {
        await onRetry(r);
        setRun((n) => n + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    : undefined;
  const common = { itemId: item.id, day, onDone, onRetry: retry, lang, onLangChange: setOverride };
  const ex = item.type === "exercise" ? localize(item.exercise, lang) : null;

  return (
    <div ref={ref} key={item.id} className="space-y-6">
      <div data-enter className="flex flex-wrap items-center gap-2">
        {badge && <Pill tone="accent">{badge}</Pill>}
        <Pill>{item.type === "term" ? t.kinds.term : t.kinds[item.exercise.kind]}</Pill>
        {topic && <span className="font-mono text-[11px] text-faint">{topicName(topic, uiLang)}</span>}
        {ex && <span className="font-mono text-[11px] text-faint">· ~{ex.estimatedMin} min</span>}
        <LangToggle lang={lang} onChange={setOverride} />
      </div>
      {ex && (
        <h1 data-enter className="font-serif text-4xl leading-tight tracking-tight">
          {ex.title}
        </h1>
      )}
      <Fragment key={run}>
      {item.type === "term" ? (
        <TermPlayer data={item.term} {...common} />
      ) : ex!.kind === "lesson" ? (
        <LessonPlayer data={ex as Extract<typeof ex, { kind: "lesson" }>} {...common} />
      ) : ex!.kind === "quiz" ? (
        <QuizPlayer data={ex as Extract<typeof ex, { kind: "quiz" }>} {...common} />
      ) : ex!.kind === "review" ? (
        <ReviewPlayer data={ex as Extract<typeof ex, { kind: "review" }>} {...common} />
      ) : ex!.kind === "sql" ? (
        <SqlPlayer data={ex as Extract<typeof ex, { kind: "sql" }>} {...common} />
      ) : ex!.kind === "code" ? (
        <CodePlayer data={ex as Extract<typeof ex, { kind: "code" }>} {...common} />
      ) : (
        <WrittenPlayer data={ex as Extract<typeof ex, { kind: "concept" | "behavioral" }>} {...common} />
      )}
      </Fragment>
    </div>
  );
}
