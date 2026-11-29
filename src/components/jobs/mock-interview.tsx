"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { getContent } from "@/lib/content";
import { localize } from "@/lib/content/localize";
import type { Lang } from "@/lib/content/schema";
import { db, type MockResultRow } from "@/lib/db";
import { recordAttempt } from "@/lib/db/actions";
import type { Day } from "@/lib/date";
import { gradeWritten } from "@/lib/grading/written";
import { addMockResult, finishMock, startMock } from "@/lib/jobs/actions";
import { askText, interviewerLine, type MockPlan, type MockStagePlan } from "@/lib/jobs/mock";
import { buildReport, scoreFromRating } from "@/lib/jobs/report";
import { useJob } from "@/lib/jobs/use-job";
import { speak, stopNarration } from "@/lib/narrator";
import { timingFor } from "@/lib/reel-audio";
import { useContentLang } from "@/lib/use-content-lang";
import { useToday } from "@/lib/use-today";
import { ItemPlayer } from "@/components/player/item-player";
import type { DoneResult } from "@/components/player/types";
import { SpeakAlong } from "@/components/speak-along";
import { Button, Kbd, Label, Pill } from "@/components/ui";
import { useHotkeys } from "@/lib/use-hotkeys";
import { MockReport } from "./mock-report";
import { useTr } from "@/lib/use-ui-lang";

/** O entrevistador lê a pergunta (clip Kokoro; sem clip, a voz do browser). */
function Interviewer({ line, lang }: { line: string; lang: Lang }) {
  const tr = useTr();
  const [speaking, setSpeaking] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);

  const play = () => {
    audio.current?.pause();
    stopNarration();
    const { src } = timingFor(lang, line);
    if (!src) {
      speak(line, lang, 1, { onEnd: () => setSpeaking(false) });
      return;
    }
    const el = new Audio(src);
    el.onplay = () => setSpeaking(true);
    el.onended = el.onpause = () => setSpeaking(false);
    audio.current = el;
    void el.play().catch(() => setSpeaking(false));
  };

  useEffect(() => {
    // Pequena pausa, como numa conversa; toca sozinho ao abrir a pergunta.
    const t = setTimeout(play, 350);
    return () => {
      clearTimeout(t);
      audio.current?.pause();
      stopNarration();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line, lang]);

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-border bg-surface-2/50 p-4">
      <button
        onClick={play}
        className={`grid size-10 shrink-0 place-items-center rounded-full border text-lg transition-colors ${speaking ? "animate-pulse border-accent bg-accent-soft" : "border-border hover:border-border-strong"}`}
        title={tr("Listen again", "Ouvir de novo")}
        aria-label={tr("Play the question again", "Ouvir a pergunta de novo")}
      >
        🎧
      </button>
      <div className="space-y-1">
        <Label>{tr("interviewer", "entrevistador")}{lang === "en" ? tr(" · in English", " · em inglês") : tr(" · in Portuguese", " · em português")}</Label>
        <p className="text-[17px] leading-relaxed">{line}</p>
      </div>
    </div>
  );
}

/** Tempo da pergunta: conta para cima e fica vermelho depois do tempo sugerido. */
function Clock({ startedAt, limitSec }: { startedAt: number; limitSec: number }) {
  const tr = useTr();
  const [now, setNow] = useState(startedAt);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.floor((now - startedAt) / 1000));
  const over = s > limitSec;
  const fmt = (x: number) => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, "0")}`;
  return (
    <span className={`rounded-full border px-3 py-1 font-mono text-xs tabular-nums ${over ? "border-danger text-danger" : "border-border text-muted"}`} title={tr("Suggested time to answer", "Tempo sugerido para responder")}>
      ⏱ {fmt(s)} / {fmt(limitSec)}
    </span>
  );
}

/** Grava a tua resposta falada (só em memória) para ouvires logo a seguir. */
function Recorder() {
  const tr = useTr();
  const [state, setState] = useState<"idle" | "recording">("idle");
  const [take, setTake] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<MediaRecorder | null>(null);

  useEffect(
    () => () => {
      rec.current?.stream.getTracks().forEach((t) => t.stop());
    },
    [],
  );
  useEffect(() => () => void (take && URL.revokeObjectURL(take)), [take]);

  const toggle = async () => {
    if (state === "recording") return rec.current?.stop();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setTake(URL.createObjectURL(new Blob(chunks, { type: r.mimeType })));
        setState("idle");
      };
      rec.current = r;
      r.start();
      setState("recording");
      setError(null);
    } catch {
      setError(tr("No microphone access — check the browser permission.", "Sem acesso ao microfone — verifica a permissão do navegador."));
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        onClick={() => void toggle()}
        className={`rounded-full px-4 py-1.5 font-mono text-xs transition-colors ${state === "recording" ? "animate-pulse bg-danger text-bg" : "border border-border text-muted hover:border-border-strong hover:text-fg"}`}
      >
        {state === "recording" ? tr("■ stop recording", "■ parar gravação") : tr("🎙 answer out loud", "🎙 responder em voz alta")}
      </button>
      {take && state === "idle" && <audio src={take} controls className="h-8" />}
      {error && <span className="text-xs text-danger">{error}</span>}
    </div>
  );
}

function Question({
  itemId,
  stage,
  day,
  badge,
  onAnswer,
}: {
  itemId: string;
  stage: MockStagePlan;
  day: Day;
  badge: string;
  onAnswer: (r: DoneResult, durationSec: number) => void;
}) {
  const tr = useTr();
  const [startedAt] = useState(() => Date.now());
  const item = getContent().itemById.get(itemId);
  if (item?.type !== "exercise") return null;
  const oral = item.exercise.kind === "concept" || item.exercise.kind === "behavioral";
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Clock startedAt={startedAt} limitSec={stage.timePerQuestionSec} />
        {oral && <span className="text-xs text-faint">{tr("Answer out loud, then write the key points to be graded.", "Responde em voz alta e depois escreve os pontos-chave para a correção.")}</span>}
      </div>
      <Interviewer line={interviewerLine(item.exercise, stage.lang)} lang={stage.lang} />
      {oral && <Recorder />}
      <ItemPlayer item={item} day={day} badge={badge} initialLang={stage.lang} onDone={(r) => onAnswer(r, Math.round((Date.now() - startedAt) / 1000))} />
    </div>
  );
}

type Phase = { kind: "intro"; stage: number } | { kind: "question"; stage: number; index: number } | { kind: "end" };

function scoreOf(itemId: string, r: DoneResult, lang: Lang): number {
  const it = getContent().itemById.get(itemId);
  if (it?.type === "exercise" && (it.exercise.kind === "concept" || it.exercise.kind === "behavioral") && r.answer) {
    const ex = localize(it.exercise, lang);
    return gradeWritten({ answer: r.answer, rubric: ex.rubric, rubricKeys: it.exercise.rubricKeys ?? [], kind: it.exercise.kind, lang }).score;
  }
  return scoreFromRating(r.rating);
}

/** Entrevista simulada por fases: abertura de cada fase → perguntas com voz, tempo e gravação → relatório. */
export function MockInterview() {
  const tr = useTr();
  const id = useSearchParams().get("id");
  const job = useJob(id);
  const day = useToday();
  const lang = useContentLang();
  const [phase, setPhase] = useState<Phase>({ kind: "intro", stage: 0 });
  const [mockId, setMockId] = useState<number | null>(null);
  const [results, setResults] = useState<MockResultRow[]>([]);
  const previous = useLiveQuery(async () => {
    if (!id) return null;
    const done = (await db.mocks.where("jobId").equals(id).toArray()).filter((m) => m.finishedAt && m.id !== mockId);
    return done.at(-1) ?? null;
  }, [id, mockId]);

  if (job === undefined || !day) return <div className="h-64 animate-pulse rounded-2xl bg-surface-2/60" />;
  if (job === null)
    return (
      <Link href="/jobs" className="text-accent">
        ← {tr("this job doesn't exist — back to jobs", "esta vaga não existe — voltar às vagas")}
      </Link>
    );

  const plan: MockPlan = job.plan;
  const stages = plan.stages;
  const total = stages.reduce((n, s) => n + s.items.length, 0);
  const answeredBefore = (stage: number, index: number) => stages.slice(0, stage).reduce((n, s) => n + s.items.length, 0) + index;
  const position = phase.kind === "question" ? answeredBefore(phase.stage, phase.index) : phase.kind === "intro" ? answeredBefore(phase.stage, 0) : total;

  const advance = (from: Phase) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (from.kind === "question") {
      const st = stages[from.stage];
      if (from.index + 1 < st.items.length) return setPhase({ kind: "question", stage: from.stage, index: from.index + 1 });
      return from.stage + 1 < stages.length ? setPhase({ kind: "intro", stage: from.stage + 1 }) : void end();
    }
  };

  const begin = async (stage: number) => {
    if (mockId === null) setMockId(await startMock(job.id));
    if (stages[stage].items.length) setPhase({ kind: "question", stage, index: 0 });
    else if (stage + 1 < stages.length) setPhase({ kind: "intro", stage: stage + 1 });
    else void end();
  };

  const end = async () => {
    if (mockId !== null) await finishMock(mockId);
    setPhase({ kind: "end" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const answer = async (stage: MockStagePlan, itemId: string, r: DoneResult, durationSec: number) => {
    const row: MockResultRow = { itemId, stage: stage.id, rating: r.rating, correct: r.correct, score: scoreOf(itemId, r, stage.lang), durationSec, answer: r.answer };
    setResults((rs) => [...rs.filter((x) => x.itemId !== itemId), row]);
    await recordAttempt({ itemId, day, rating: r.rating, correct: r.correct, answer: r.answer, durationSec });
    if (mockId !== null) await addMockResult(mockId, row);
    advance(phase);
  };

  const prevScore = previous ? buildReport(plan, previous.results, getContent(), lang).score : null;

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
          <Link href={`/jobs/job?id=${job.id}`} className="hover:text-fg">
            ← {job.company}
          </Link>
          <span className="text-faint">· {tr("mock interview", "entrevista simulada")}</span>
          {phase.kind !== "end" && (
            <>
              <button onClick={() => phase.kind === "question" && advance(phase)} className="ml-auto text-faint hover:text-fg" disabled={phase.kind !== "question"}>
                {phase.kind === "question" ? tr("skip question →", "saltar pergunta →") : ""}
              </button>
              <button onClick={() => void end()} className="text-faint hover:text-danger">
                {tr("finish now", "terminar agora")}
              </button>
            </>
          )}
        </div>
        <div className="flex gap-1">
          {stages.map((s, i) => {
            const cur = phase.kind === "end" ? stages.length : phase.stage;
            return <div key={s.id} className={`h-1 flex-1 rounded-full ${i < cur ? "bg-success" : i === cur ? "bg-accent" : "bg-surface-2"}`} />;
          })}
        </div>
        <div className="font-mono text-[11px] text-faint">
          {position}/{total} {tr("questions", "perguntas")}
        </div>
      </div>

      {phase.kind === "intro" && <StageIntro stage={stages[phase.stage]} n={phase.stage + 1} of={stages.length} lang={lang} plan={plan} onStart={() => void begin(phase.stage)} />}

      {phase.kind === "question" && (
        <Question
          key={stages[phase.stage].items[phase.index]}
          itemId={stages[phase.stage].items[phase.index]}
          stage={stages[phase.stage]}
          day={day}
          badge={`${stages[phase.stage].text[lang].title} · ${phase.index + 1}/${stages[phase.stage].items.length}`}
          onAnswer={(r, sec) => void answer(stages[phase.stage], stages[phase.stage].items[phase.index], r, sec)}
        />
      )}

      {phase.kind === "end" && (
        <div className="space-y-8">
          <header className="space-y-2">
            <Label>{tr("interview finished", "entrevista terminada")}</Label>
            <h1 className="font-serif text-5xl tracking-tight">{tr("How it went", "Como correu")}</h1>
          </header>
          {results.length ? (
            <MockReport plan={plan} results={results} lang={lang} previous={prevScore} />
          ) : (
            <p className="text-muted">{tr("You didn't answer any question — try again when you have a few minutes.", "Não respondeste a nenhuma pergunta — tenta de novo quando tiveres uns minutos.")}</p>
          )}
          <div className="flex flex-wrap gap-3">
            <Link href={`/jobs/job?id=${job.id}`} className="inline-flex items-center rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg hover:opacity-90">
              {tr("See the job prep", "Ver a preparação da vaga")}
            </Link>
            <Button
              onClick={() => {
                setResults([]);
                setMockId(null);
                setPhase({ kind: "intro", stage: 0 });
              }}
            >
              {tr("Repeat the interview", "Repetir a entrevista")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function StageIntro({ stage, n, of, lang, plan, onStart }: { stage: MockStagePlan; n: number; of: number; lang: Lang; plan: MockPlan; onStart: () => void }) {
  const tr = useTr();
  useHotkeys({ enter: stage.kind !== "ask" && onStart });
  const last = n === of;
  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone="accent">
            {tr("stage", "fase")} {n}/{of}
          </Pill>
          <Pill>{stage.lang === "en" ? tr("in English", "em inglês") : tr("in Portuguese", "em português")}</Pill>
          {stage.items.length > 0 && (
            <Pill>
              {stage.items.length} {tr("questions", "perguntas")} · ~{Math.round((stage.items.length * stage.timePerQuestionSec) / 60)} min
            </Pill>
          )}
        </div>
        <h1 className="font-serif text-5xl tracking-tight">{stage.text[lang].title}</h1>
        <p className="max-w-xl text-lg text-muted">{stage.text[lang].intro}</p>
      </header>

      {stage.kind === "ask" ? (
        <>
          {lang === "pt" && (
            <ul className="space-y-1 text-sm text-muted">
              {plan.questionsToAsk.pt.map((q) => (
                <li key={q}>· {q}</li>
              ))}
            </ul>
          )}
          <SpeakAlong text={askText(plan.questionsToAsk.en)} label={tr("pick 2–3, listen and say them out loud", "escolhe 2–3, ouve e diz em voz alta")} />
          <Button variant="primary" onClick={onStart}>
            {last ? tr("Finish and see the report", "Terminar e ver o relatório") : tr("Continue", "Continuar")}
          </Button>
        </>
      ) : (
        <div className="flex items-center gap-3">
          <Button variant="primary" onClick={onStart}>
            {tr("Start", "Começar")} <Kbd>↵</Kbd>
          </Button>
          <span className="text-xs text-faint">{tr("The interviewer reads each question out loud. Answer as if it were real.", "O entrevistador lê cada pergunta em voz alta. Responde como se fosse a sério.")}</span>
        </div>
      )}
    </div>
  );
}
