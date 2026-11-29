"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useDeferredValue, useEffect, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import type { Lang } from "@/lib/content/schema";
import { getWorkshop } from "@/lib/workshop";
import { completeStep, resetProject } from "@/lib/workshop/actions";
import { renderPreview } from "@/lib/workshop/dom-runner";
import { PROJECT_BONUS, stepXp, workshopStats } from "@/lib/workshop/progress";
import { runStep, type WorkshopRunResult } from "@/lib/workshop/run";
import { TRACK_INFO, seedOf, type WorkshopProject } from "@/lib/workshop/schema";
import { ReelPlayer } from "@/components/player/reel-player";
import { LangToggle } from "@/components/player/item-player";
import { sqlTestName } from "@/lib/workshop/run";
import { useTr, useUiLang } from "@/lib/use-ui-lang";
import { useContentLang } from "@/lib/use-content-lang";
import { useHotkeys } from "@/lib/use-hotkeys";
import { pop } from "@/lib/use-enter";
import { Md } from "@/components/md";
import { Button, Kbd, Label } from "@/components/ui";

const CodeEditor = dynamic(() => import("@/components/player/code-editor"), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-xl bg-code-bg" />,
});

const draftKey = (p: string, i: number) => `ws:${p}/${i}`;
const seenKey = (p: string, i: number) => `ws-seen:${p}/${i}`;

const VIDEO_LABELS = {
  en: { watch: "Watch the step video", read: "Skip to the code", seen: "Video done", next: "Now write it yourself — the tests will tell you if it's right.", done: "Let's code", text: "Go to the code" },
  pt: { watch: "Ver o vídeo do passo", read: "Saltar para o código", seen: "Vídeo visto", next: "Agora escreve tu — os testes dizem-te se está certo.", done: "Vamos programar", text: "Ir para o código" },
};

/* ───────────── previews ───────────── */

function HtmlPreview({ code }: { code: string }) {
  const deferred = useDeferredValue(code);
  return <iframe title="Preview" sandbox="" srcDoc={deferred} className="h-80 w-full rounded-xl border border-border bg-white" />;
}

function ReactPreview({ code }: { code: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [err, setErr] = useState<{ code: string; msg: string } | null>(null);
  useEffect(() => {
    let cleanup = () => {};
    const t = setTimeout(() => {
      if (!host.current) return;
      const el = document.createElement("div");
      host.current.replaceChildren(el);
      cleanup = renderPreview(code, el, (msg) => setErr({ code, msg }));
    }, 450);
    return () => {
      clearTimeout(t);
      cleanup();
    };
  }, [code]);
  return (
    <div className="space-y-2">
      <div ref={host} className="workshop-preview min-h-40 rounded-xl border border-border bg-white p-4 text-[15px] text-neutral-900" />
      {err?.code === code && <p className="font-mono text-xs text-danger">{err.msg}</p>}
    </div>
  );
}

function SqlTable({ table }: { table: NonNullable<WorkshopRunResult["table"]> }) {
  const tr = useTr();
  if (!table.columns.length) return <p className="font-mono text-xs text-faint">{tr("(no rows to show)", "(sem linhas para mostrar)")}</p>;
  return (
    <div className="max-h-72 overflow-auto rounded-xl border border-border">
      <table className="w-full text-left font-mono text-xs">
        <thead className="sticky top-0 bg-surface-2">
          <tr>
            {table.columns.map((c, i) => (
              <th key={i} className="px-3 py-2 font-medium text-muted">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r, i) => (
            <tr key={i} className="border-t border-border">
              {(r as unknown[]).map((v, j) => (
                <td key={j} className="px-3 py-1.5">
                  {v === null ? <span className="text-faint">NULL</span> : v instanceof Date ? v.toISOString().slice(0, 10) : String(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ───────────── um passo ───────────── */

function StepView({
  project,
  index,
  lang,
  alreadyDone,
  onNext,
  onPass,
  onLangChange,
}: {
  project: WorkshopProject;
  index: number;
  lang: Lang;
  alreadyDone: boolean;
  onNext: () => void;
  /** Chamado ao passar, antes de gravar — o pai fixa o passo atual. */
  onPass: () => void;
  /** EN | PT para este passo (vídeo, instruções, testes, dicas). */
  onLangChange: (lang: Lang) => void;
}) {
  const tr = useTr();
  const ui = useUiLang();
  const step = project.steps[index];
  const seed = seedOf(project, index);
  // O vídeo abre primeiro na primeira visita ao passo; depois fica no botão "ver o vídeo".
  const [watching, setWatching] = useState(() => typeof window !== "undefined" && !alreadyDone && !localStorage.getItem(seenKey(project.id, index)));
  const closeVideo = () => {
    localStorage.setItem(seenKey(project.id, index), "1");
    setWatching(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const [code, setCode] = useState(() => (typeof window === "undefined" ? seed : (localStorage.getItem(draftKey(project.id, index)) ?? seed)));
  const [result, setResult] = useState<WorkshopRunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [runs, setRuns] = useState(0);
  const [hints, setHints] = useState(0);
  const [gained, setGained] = useState<number | null>(null);
  const banner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (code !== seed) localStorage.setItem(draftKey(project.id, index), code);
  }, [code, seed, project.id, index]);

  const passed = !!result?.ok;
  const run = async () => {
    if (running) return;
    setRunning(true);
    const r = await runStep(project, index, code, ui);
    const n = runs + 1;
    setRuns(n);
    setResult(r);
    setRunning(false);
    if (r.ok) {
      onPass();
      // O teu código (que passou) é o ponto de partida do passo seguinte, como no freeCodeCamp com o teu próprio código.
      if (index + 1 < project.steps.length && !localStorage.getItem(draftKey(project.id, index + 1))) localStorage.setItem(draftKey(project.id, index + 1), code);
      setGained(alreadyDone ? 0 : stepXp({ runs: n, hints }));
      await completeStep({ projectId: project.id, step: index, runs: n, hints });
      requestAnimationFrame(() => pop(banner.current));
    }
  };
  useHotkeys({ "mod+enter": !watching && (() => void run()), enter: !watching && passed && onNext, t: () => onLangChange(lang === "en" ? "pt" : "en") });

  const instructions = lang === "pt" ? step.pt.instructions : step.instructions;
  const testNames = step.tests.length ? step.tests.map((t, i) => (lang === "pt" ? step.pt.tests[i]?.name : t.name) ?? t.name) : [sqlTestName(!!step.check, ui)];
  const hintList = lang === "pt" ? step.pt.hints : step.hints;
  const language = TRACK_INFO[project.track].language;
  const hasApp = project.track === "react" && /export\s+function\s+App\b/.test(code);
  const failedRuns = result && !result.ok ? runs : 0;

  if (watching)
    return (
      <div className="mx-auto max-w-xl space-y-3">
        <ReelPlayer
          scenes={step.video}
          title={`${tr("Step", "Passo")} ${index + 1} · ${lang === "pt" ? project.pt.title : project.title}`}
          lang={lang}
          labels={VIDEO_LABELS}
          onLangChange={onLangChange}
          onFinish={closeVideo}
          onReadText={closeVideo}
        />
        <p className="text-center font-mono text-[11px] text-faint">
          ← → {tr("scenes", "cenas")} · {tr("space pause", "espaço pausa")} · M {tr("sound", "som")}
        </p>
      </div>
    );

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <button onClick={() => setWatching(true)} className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 font-mono text-[11px] text-muted transition-colors hover:border-accent hover:text-fg">
            ▶ {tr("watch this step's video", "ver o vídeo deste passo")}
          </button>
          <LangToggle lang={lang} onChange={onLangChange} />
        </div>
        <Md className="text-[15px] leading-relaxed">{instructions}</Md>

        <div className="space-y-2">
          <Label>{tr("tests", "testes")}</Label>
          <ul className="space-y-1.5">
            {testNames.map((name, i) => {
              const r = result?.results[i];
              return (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className={`mt-0.5 shrink-0 font-mono ${!r ? "text-faint" : r.passed ? "text-success" : "text-danger"}`}>{!r ? "○" : r.passed ? "✓" : "✗"}</span>
                  <span className="min-w-0">
                    <span className={r?.passed ? "text-muted" : ""}>{name}</span>
                    {r && !r.passed && r.error && <span className="block break-words font-mono text-[11px] text-danger">{r.error}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
          {result?.fatal && <p className="break-words rounded-lg bg-danger-soft px-3 py-2 font-mono text-xs text-danger">{result.fatal}</p>}
        </div>

        {hintList.length > 0 && (
          <div className="space-y-2">
            {hintList.slice(0, hints).map((h, i) => (
              <div key={i} className="flex gap-2 rounded-lg border border-border bg-surface-2/50 px-3 py-2 text-sm">
                <span>💡</span>
                <Md className="text-sm">{h}</Md>
              </div>
            ))}
            {hints < hintList.length && !passed && (
              <button onClick={() => setHints((h) => h + 1)} className="font-mono text-[11px] text-muted hover:text-fg">
                💡 {tr("show a hint", "ver dica")} ({hintList.length - hints}) · {tr("costs the XP bonus", "tira o bónus de XP")}
              </button>
            )}
          </div>
        )}
        {failedRuns >= 3 && !passed && (
          <button
            onClick={() => {
              setHints((h) => h + 1);
              setCode(step.solution);
            }}
            className="block font-mono text-[11px] text-muted hover:text-fg"
          >
            {tr("show a possible solution (no bonus)", "ver uma solução possível (sem bónus)")}
          </button>
        )}
      </div>

      <div className="space-y-4">
        <CodeEditor value={code} onChange={setCode} onRun={() => void run()} language={language} />
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={() => void run()} disabled={running}>
            {running ? tr("Checking…", "A verificar…") : tr("Check", "Verificar")} <Kbd>⌘↵</Kbd>
          </Button>
          <Button variant="ghost" onClick={() => setCode(seed)} title={tr("Back to the code this step started with", "Volta ao código do início deste passo")}>
            {tr("Reset step", "Repor passo")}
          </Button>
          {runs > 0 && <span className="font-mono text-[11px] text-faint">{runs} {tr("attempt(s)", "tentativa(s)")}</span>}
        </div>

        {passed && (
          <div ref={banner} className="flex flex-wrap items-center gap-4 rounded-2xl border border-success/40 bg-success-soft px-5 py-4">
            <div>
              <div className="font-medium text-success">{tr("Step complete!", "Passo concluído!")}</div>
              <div className="font-mono text-[11px] text-muted">
                {gained ? `+${gained} XP${runs === 1 ? tr(" · first try 🔥", " · à primeira 🔥") : ""}${hints === 0 ? tr(" · no hints", " · sem dicas") : ""}` : tr("you had already done this step", "já tinhas feito este passo")}
              </div>
            </div>
            <Button variant="primary" className="ml-auto" onClick={onNext}>
              {index + 1 < project.steps.length ? tr("Next step", "Próximo passo") : tr("Finish project", "Terminar projeto")} <Kbd>↵</Kbd>
            </Button>
          </div>
        )}

        {project.track === "html" && (
          <div className="space-y-2">
            <Label>{tr("live preview", "preview ao vivo")}</Label>
            <HtmlPreview code={code} />
          </div>
        )}
        {project.track === "react" &&
          (hasApp ? (
            <div className="space-y-2">
              <Label>{tr("live preview", "preview ao vivo")}</Label>
              <ReactPreview code={code} />
            </div>
          ) : (
            <p className="text-xs text-faint">{tr("No exported `App` to show yet — the tests run when you hit Check.", "Ainda não há um `App` exportado para mostrar — os testes correm ao carregar em Verificar.")}</p>
          ))}
        {(project.track === "js" || project.track === "interview" || project.track === "next") && result && (
          <div className="space-y-2">
            <Label>{tr("console", "consola")}</Label>
            <pre className="max-h-48 overflow-auto rounded-xl bg-code-bg p-3 font-mono text-xs text-code-fg">{result.logs.length ? result.logs.join("\n") : tr("(nothing — use console.log to see values here)", "(nada — usa console.log para ver valores aqui)")}</pre>
          </div>
        )}
        {project.track === "sql" && result?.table && (
          <div className="space-y-2">
            <Label>{tr("result", "resultado")}</Label>
            <SqlTable table={result.table} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ───────────── projeto ───────────── */

export function WorkshopPlayer({ id }: { id: string }) {
  const globalLang = useContentLang();
  // EN | PT escolhido dentro da Oficina; mantém-se ao passar de passo.
  const [langOverride, setLangOverride] = useState<Lang | null>(null);
  const lang = langOverride ?? globalLang;
  const tr = useTr();
  const projects = getWorkshop();
  const project = projects.find((p) => p.id === id)!;
  const rows = useLiveQuery(() => db.workshop.toArray(), []);
  const [current, setCurrent] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!rows) return <div className="h-64 animate-pulse rounded-2xl bg-surface-2/60" />;
  const stats = workshopStats(rows, projects);
  const done = stats.doneSteps.get(id) ?? new Set<number>();
  const index = current ?? stats.nextStep(id);
  const reachable = (i: number) => i === 0 || done.has(i) || done.has(i - 1);
  const inTrack = projects.filter((p) => p.track === project.track);
  const nextProject = inTrack[inTrack.findIndex((p) => p.id === id) + 1];
  const title = lang === "pt" ? project.pt.title : project.title;

  const goNext = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (index + 1 < project.steps.length) setCurrent(index + 1);
    else setFinished(true);
  };

  return (
    <div className="relative left-1/2 w-[min(72rem,calc(100vw-2.5rem))] -translate-x-1/2 space-y-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
        <Link href="/workshop" className="hover:text-fg">
          ← {tr("workshop", "oficina")}
        </Link>
        <span className="text-faint">
          · {TRACK_INFO[project.track].icon} {TRACK_INFO[project.track].label}
        </span>
        <span className="ml-auto tabular-nums text-accent">
          {tr(...stats.level.name)} · {stats.xp} XP
        </span>
      </div>

      <header className="space-y-3">
        <h1 className="font-serif text-4xl tracking-tight">
          <span aria-hidden>{project.icon}</span> {title}
        </h1>
        <div className="flex flex-wrap items-center gap-1.5">
          {project.steps.map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setFinished(false);
                setCurrent(i);
              }}
              disabled={!reachable(i)}
              aria-current={i === index && !finished ? "step" : undefined}
              title={`${tr("Step", "Passo")} ${i + 1}`}
              className={`grid size-7 place-items-center rounded-full border font-mono text-[11px] transition-colors disabled:opacity-40 ${
                i === index && !finished ? "border-accent bg-accent text-bg" : done.has(i) ? "border-success/50 bg-success-soft text-success" : "border-border text-muted hover:border-border-strong"
              }`}
            >
              {done.has(i) && !(i === index && !finished) ? "✓" : i + 1}
            </button>
          ))}
          <span className="ml-2 font-mono text-[11px] text-faint">
            {tr("step", "passo")} {index + 1} {tr("of", "de")} {project.steps.length}
          </span>
        </div>
      </header>

      {finished && stats.isProjectDone(id) ? (
        <div className="space-y-5 rounded-2xl border border-accent/50 bg-accent-soft/40 p-8 text-center">
          <div className="text-6xl">{project.icon}</div>
          <h2 className="font-serif text-4xl">{tr("Project complete!", "Projeto concluído!")}</h2>
          <p className="text-muted">
            +{PROJECT_BONUS} {tr("bonus XP", "XP de bónus")} · {tr("level", "nível")} <span className="text-fg">{tr(...stats.level.name)}</span> · {stats.xp} XP
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {nextProject ? (
              <Link href={`/workshop/${nextProject.id}`} className="rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg hover:opacity-90">
                {tr("Next project", "Próximo projeto")}: {lang === "pt" ? nextProject.pt.title : nextProject.title} →
              </Link>
            ) : null}
            <Link href="/workshop" className="rounded-full border border-border bg-surface px-5 py-2.5 text-sm hover:border-border-strong">
              {tr("See the map and badges", "Ver o mapa e as medalhas")}
            </Link>
          </div>
        </div>
      ) : (
        <StepView key={`${id}/${index}`} project={project} index={index} lang={lang} alreadyDone={done.has(index)} onNext={goNext} onPass={() => setCurrent(index)} onLangChange={setLangOverride} />
      )}

      {done.size > 0 && (
        <div className="pt-6 font-mono text-[11px] text-faint">
          {confirmReset ? (
            <span className="flex items-center gap-3">
              {tr("Delete this project's progress (and its XP)?", "Apagar o progresso deste projeto (e o XP dele)?")}
              <button
                className="text-danger"
                onClick={() => {
                  void resetProject(id, project.steps.length);
                  setConfirmReset(false);
                  setFinished(false);
                  setCurrent(0);
                }}
              >
                {tr("yes, restart", "sim, recomeçar")}
              </button>
              <button onClick={() => setConfirmReset(false)} className="hover:text-fg">
                {tr("no", "não")}
              </button>
            </span>
          ) : (
            <button onClick={() => setConfirmReset(true)} className="hover:text-fg">
              {tr("restart the project", "recomeçar o projeto")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
