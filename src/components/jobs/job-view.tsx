"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { getContent } from "@/lib/content";
import { libraryOrder } from "@/lib/content/library-order";
import { db } from "@/lib/db";
import { skillById, skillLabel } from "@/lib/jobs";
import { useUiLang } from "@/lib/use-ui-lang";
import { safeUrl } from "@/lib/safe-url";
import { topicName } from "@/lib/content/localize";
import { analyzeJob, topicsForSkills } from "@/lib/jobs/match";
import { askText } from "@/lib/jobs/mock";
import { buildReport } from "@/lib/jobs/report";
import { useJob } from "@/lib/jobs/use-job";
import { useContentLang } from "@/lib/use-content-lang";
import { useProgress } from "@/lib/use-progress";
import { useToday } from "@/lib/use-today";
import { Md } from "@/components/md";
import { SpeakAlong } from "@/components/speak-along";
import { Label, Pill } from "@/components/ui";
import { MockReport } from "./mock-report";
import { useTr } from "@/lib/use-ui-lang";

const fmtDate = (d: Date, ui: string) => d.toLocaleDateString(ui === "pt" ? "pt-PT" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** Página de uma vaga: o que pedem, o que te falta estudar, as fases da entrevista e as simulações feitas. */
export function JobView() {
  const tr = useTr();
  const id = useSearchParams().get("id");
  const job = useJob(id);
  const lang = useContentLang();
  const ui = useUiLang();
  const day = useToday();
  const progress = useProgress(day);
  const mocks = useLiveQuery(async () => (id ? (await db.mocks.where("jobId").equals(id).toArray()).filter((m) => m.finishedAt).reverse() : []), [id]);
  const [open, setOpen] = useState<number | null>(null);
  const [allTopics, setAllTopics] = useState(false);

  const content = getContent();
  const order = useMemo(() => libraryOrder(content), [content]);
  const analysis = useMemo(() => (job?.row ? analyzeJob(job.row.text) : null), [job]);

  if (job === undefined) return <div className="h-64 animate-pulse rounded-2xl bg-surface-2/60" />;
  if (job === null)
    return (
      <div className="space-y-4">
        <p className="text-muted">{tr("This job doesn't exist (or was deleted).", "Esta vaga não existe (ou foi apagada).")}</p>
        <Link href="/jobs" className="text-accent">
          ← {tr("back to jobs", "voltar às vagas")}
        </Link>
      </div>
    );

  const pack = job.pack;
  // Só temas com exercícios; os primeiros são os principais de cada skill pedida.
  // Um pacote pode pôr à frente os temas que mais contam para aquela entrevista (`focusTopics`).
  const topics = [...new Set([...(pack?.focusTopics ?? []), ...topicsForSkills(job.skills)])].filter((t) => order.some((e) => e.topic === t));
  const TOPIC_LIMIT = 8;
  const shownTopics = allTopics ? topics : topics.slice(0, TOPIC_LIMIT);
  const uncovered = job.skills.map((s) => skillById.get(s)).filter((s) => s && s.topics.length === 0);
  const totalQuestions = job.plan.stages.reduce((n, s) => n + s.items.length, 0);
  const totalMin = Math.round(job.plan.stages.reduce((n, s) => n + s.items.length * s.timePerQuestionSec, 0) / 60);
  const questions = job.plan.questionsToAsk[lang];
  const enQuestions = job.plan.questionsToAsk.en;
  const scores = (mocks ?? []).map((m) => buildReport(job.plan, m.results, content, lang).score);

  return (
    <div className="space-y-12">
      <div className="font-mono text-xs text-muted">
        <Link href="/jobs" className="hover:text-fg">
          ← {tr("jobs", "vagas")}
        </Link>
      </div>

      <header className="space-y-4">
        <Label>{pack ? tr("tailored prep", "preparação à medida") : tr("pasted job", "vaga colada")}</Label>
        <h1 className="font-serif text-5xl tracking-tight">{job.company}</h1>
        <p className="text-lg text-muted">{pack ? (lang === "pt" ? pack.pt.role : pack.role) : job.role}</p>
        <div className="flex flex-wrap gap-1.5">
          {job.skills.map((s) => (
            <Pill key={s} tone={skillById.get(s)?.topics.length ? "accent" : "neutral"}>
              {skillLabel(s, ui)}
            </Pill>
          ))}
          {analysis?.levels.map((l) => (
            <Pill key={l} tone="success">
              {l}
            </Pill>
          ))}
          {analysis?.english && <Pill tone="success">{tr("English", "inglês")} {analysis.english}</Pill>}
        </div>
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <Link
            href={`/jobs/interview?id=${job.id}`}
            className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-90"
          >
            {tr("Start mock interview →", "Iniciar entrevista simulada →")}
          </Link>
          <span className="font-mono text-[11px] text-faint">
            {job.plan.stages.length} {tr("stages", "fases")} · {totalQuestions} {tr("questions", "perguntas")} · ~{totalMin} min
          </span>
        </div>
      </header>

      {pack?.status && (
        <section className="space-y-4 rounded-2xl border border-accent/40 bg-accent-soft/40 p-5">
          <Label>{tr("where you are now", "onde estás agora")}</Label>
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-2 text-sm">
            {pack.status.steps.map((st, i) => (
              <li key={i} className="flex items-center gap-2">
                {i > 0 && <span className="text-faint">→</span>}
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${
                    st.state === "done" ? "bg-success-soft text-success" : st.state === "current" ? "bg-fg text-bg" : "border border-border text-muted"
                  }`}
                >
                  {st.state === "done" ? "✓" : st.state === "current" ? "●" : "○"} {lang === "pt" ? pack.pt.status!.steps[i] : st.label}
                </span>
              </li>
            ))}
          </ol>
          <Md className="text-[15px]">{lang === "pt" ? pack.pt.status!.now : pack.status.now}</Md>
        </section>
      )}

      {pack ? (
        <section className="space-y-3">
          <Label>{tr("about the role", "sobre a vaga")}</Label>
          <Md className="text-[15px]">{lang === "pt" ? pack.pt.about : pack.about}</Md>
        </section>
      ) : (
        job.row && (
          <details className="rounded-xl border border-border bg-surface-2/40 p-4">
            <summary className="cursor-pointer list-none font-mono text-[11px] uppercase tracking-[0.12em] text-faint">{tr("pasted description", "descrição colada")}</summary>
            <p className="mt-3 whitespace-pre-line text-sm text-muted">{job.row.text}</p>
            {safeUrl(job.row.url) && (
              <a href={safeUrl(job.row.url)} target="_blank" rel="noreferrer noopener" className="mt-3 inline-block font-mono text-[11px] text-accent">
                {tr("open the job ↗", "abrir a vaga ↗")}
              </a>
            )}
          </details>
        )
      )}

      {mocks && mocks.length > 0 && (
        <section className="space-y-3">
          <Label>{tr("your mock interviews", "as tuas simulações")}</Label>
          <ul className="space-y-2">
            {mocks.map((m, i) => (
              <li key={m.id} className="rounded-2xl border border-border bg-surface">
                <button onClick={() => setOpen(open === m.id ? null : (m.id ?? null))} className="flex w-full items-center gap-3 px-5 py-3 text-left">
                  <span className="font-mono text-[11px] text-faint">{fmtDate(m.startedAt, ui)}</span>
                  <span className="text-sm text-muted">{m.results.length} {tr("answers", "respostas")}</span>
                  <span className="ml-auto font-mono text-sm tabular-nums">{scores[i] === null ? "—" : `${Math.round((scores[i] ?? 0) * 100)}%`}</span>
                  <span className="text-faint">{open === m.id ? "▴" : "▾"}</span>
                </button>
                {open === m.id && (
                  <div className="border-t border-border p-5">
                    <MockReport plan={job.plan} results={m.results} lang={lang} previous={scores[i + 1]} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex items-baseline gap-3 border-b border-border pb-2">
          <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-faint">{tr("What to study for this job", "O que estudar para esta vaga")}</h2>
        </div>
        <ul className="space-y-2">
          {shownTopics.map((slug) => {
            const topic = content.topicBySlug.get(slug)!;
            const items = order.filter((e) => e.topic === slug);
            const done = items.filter((e) => progress?.get(e.id)?.status === "done").length;
            const next = items.find((e) => progress?.get(e.id)?.status !== "done");
            const ratio = items.length ? done / items.length : 0;
            return (
              <li key={slug} className="flex items-center gap-4 rounded-xl border border-border bg-surface px-4 py-3">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-baseline gap-2">
                    <span className="truncate text-sm font-medium">{topicName(topic, ui)}</span>
                    {topic.interviewWeight === 3 && <span className="font-mono text-[10px] text-accent">{tr("asked a lot", "muito cobrado")}</span>}
                  </div>
                  <div className="h-1 overflow-hidden rounded-full bg-surface-2">
                    <div className={`h-full rounded-full ${ratio >= 0.8 ? "bg-success" : "bg-accent"}`} style={{ width: `${ratio * 100}%` }} />
                  </div>
                </div>
                <span className={`font-mono text-[11px] tabular-nums ${ratio >= 0.8 ? "text-success" : "text-faint"}`}>
                  {done}/{items.length}
                </span>
                {next ? (
                  <Link href={`/exercise/${next.id}`} className="shrink-0 font-mono text-[11px] text-accent hover:underline">
                    {tr("study →", "estudar →")}
                  </Link>
                ) : (
                  <span className="shrink-0 font-mono text-[11px] text-success">✓</span>
                )}
              </li>
            );
          })}
        </ul>
        {topics.length > TOPIC_LIMIT && (
          <button onClick={() => setAllTopics((v) => !v)} className="font-mono text-[11px] text-muted hover:text-fg">
            {allTopics ? tr("show only the main ones", "mostrar só os principais") : `${tr("see all", "ver todos os")} ${topics.length} ${tr("topics", "temas")}`}
          </button>
        )}
        {uncovered.length > 0 && (
          <p className="text-sm text-muted">
            {tr("The app has no content yet for:", "A app ainda não tem conteúdo para:")} <span className="text-fg">{uncovered.map((s) => skillLabel(s!.id, ui)).join(", ")}</span> — {tr("study it separately (or ask for a job pack).", "estuda à parte (ou pede-me um pacote).")}
          </p>
        )}
      </section>

      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-faint">{tr("How the interview will go", "Como vai ser a entrevista")}</h2>
        </div>
        <ol className="space-y-3">
          {job.plan.stages.map((s, i) => (
            <li key={s.id} className="flex gap-4">
              <span className="grid size-7 shrink-0 place-items-center rounded-full border border-border font-mono text-xs text-muted">{i + 1}</span>
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-medium">{s.text[lang].title}</span>
                  <span className="font-mono text-[11px] text-faint">
                    {s.lang === "en" ? "EN" : "PT"}
                    {s.items.length > 0 && ` · ${s.items.length} ${tr("questions", "perguntas")} · ${Math.round(s.timePerQuestionSec / 60)} ${tr("min each", "min cada")}`}
                  </span>
                </div>
                <p className="text-sm text-muted">{s.text[lang].intro}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {pack && (
        <section className="space-y-3">
          <Label>{tr("tips for this job", "dicas para esta vaga")}</Label>
          <ul className="space-y-1.5">
            {(lang === "pt" ? pack.pt.tips : pack.tips).map((tip) => (
              <li key={tip} className="flex gap-2 text-sm leading-relaxed">
                <span className="text-accent">→</span>
                {tip}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-3">
        <Label>{tr("questions to ask at the end", "perguntas para fazeres no fim")}</Label>
        {lang === "pt" && (
          <ul className="space-y-1 text-sm text-muted">
            {questions.map((q) => (
              <li key={q}>· {q}</li>
            ))}
          </ul>
        )}
        <SpeakAlong text={askText(enQuestions)} label={tr("listen and repeat", "em inglês — ouve e repete")} />
      </section>
    </div>
  );
}
