"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { getWorkshop } from "@/lib/workshop";
import { workshopStats } from "@/lib/workshop/progress";
import { TRACKS, TRACK_INFO } from "@/lib/workshop/schema";
import { useContentLang } from "@/lib/use-content-lang";
import { Label } from "@/components/ui";
import { useTr } from "@/lib/use-ui-lang";

/** Oficina: mapa das trilhas com projetos que se desbloqueiam em sequência, XP, nível e medalhas. */
export function WorkshopMap() {
  const tr = useTr();
  const lang = useContentLang();
  const projects = getWorkshop();
  const rows = useLiveQuery(() => db.workshop.toArray(), []);
  if (!rows) return <div className="h-64 animate-pulse rounded-2xl bg-surface-2/60" />;
  const stats = workshopStats(rows, projects);
  const { level } = stats;
  const pct = level.to ? ((stats.xp - level.from) / (level.to - level.from)) * 100 : 100;

  return (
    <div className="space-y-12">
      <header className="space-y-5">
        <Label>{tr("learn by doing · one step at a time", "aprende fazendo · um passo de cada vez")}</Label>
        <h1 className="font-serif text-5xl tracking-tight">{tr("Workshop", "Oficina")}</h1>
        <p className="max-w-xl text-muted">
          {tr("Real projects split into small steps: watch a short video, change the code, hit Check and the tests tell you if it's right. Each step starts from the previous one.", "Projetos reais divididos em passos pequenos: vês um vídeo curto, mudas o código, carregas em Verificar e os testes dizem-te se está certo. Cada passo parte do código do anterior.")}
        </p>
        <div className="space-y-2 rounded-2xl border border-border bg-surface p-5">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-serif text-3xl">{tr(...level.name)}</span>
            <span className="font-mono text-sm tabular-nums text-accent">{stats.xp} XP</span>
            <span className="ml-auto font-mono text-[11px] text-faint">
              {stats.stepsDone}/{stats.stepsTotal} {tr("steps", "passos")}{stats.bestCombo > 1 && ` · ${tr("best streak", "melhor sequência")} ${stats.bestCombo} 🔥`}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-accent transition-[width] duration-700" style={{ width: `${pct}%` }} />
          </div>
          <div className="font-mono text-[11px] text-faint">{level.to ? `${level.to - stats.xp} ${tr("XP to the next level", "XP para o próximo nível")}` : tr("max level", "nível máximo")}</div>
        </div>
      </header>

      {TRACKS.map((track) => {
        const info = TRACK_INFO[track];
        const list = projects.filter((p) => p.track === track);
        return (
          <section key={track} className="space-y-4">
            <div className="flex items-baseline gap-3 border-b border-border pb-2">
              <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-faint">
                {info.icon} {info.label}
              </h2>
              <span className="text-xs text-faint">{tr(...info.blurb)}</span>
            </div>
            <ol className="relative space-y-3 pl-8">
              <span className="absolute bottom-6 left-[11px] top-6 w-px bg-border" aria-hidden />
              {list.map((p) => {
                const done = stats.doneSteps.get(p.id)?.size ?? 0;
                const complete = stats.isProjectDone(p.id);
                const unlocked = stats.isUnlocked(p.id);
                const title = lang === "pt" ? p.pt.title : p.title;
                const desc = lang === "pt" ? p.pt.description : p.description;
                const node = (
                  <span
                    className={`absolute -left-8 top-5 grid size-6 place-items-center rounded-full border text-[11px] ${
                      complete ? "border-success bg-success text-bg" : unlocked ? "border-accent bg-accent-soft text-accent" : "border-border bg-surface-2 text-faint"
                    }`}
                  >
                    {complete ? "✓" : unlocked ? "•" : "🔒"}
                  </span>
                );
                const body = (
                  <>
                    <div className="flex items-start gap-3">
                      <span className="text-2xl" aria-hidden>
                        {p.icon}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="font-medium">{title}</div>
                        <p className="text-sm text-muted">{desc}</p>
                      </div>
                      <span className={`shrink-0 font-mono text-[11px] tabular-nums ${complete ? "text-success" : "text-faint"}`}>
                        {done}/{p.steps.length}
                      </span>
                    </div>
                    <div className="mt-3 flex gap-1">
                      {p.steps.map((_, i) => (
                        <span key={i} className={`h-1 flex-1 rounded-full ${stats.doneSteps.get(p.id)?.has(i) ? "bg-success" : "bg-surface-2"}`} />
                      ))}
                    </div>
                  </>
                );
                return (
                  <li key={p.id} className="relative">
                    {node}
                    {unlocked ? (
                      <Link
                        href={`/workshop/${p.id}`}
                        className={`block rounded-2xl border bg-surface p-4 transition-colors hover:border-accent ${complete ? "border-success/40" : "border-border"}`}
                      >
                        {body}
                        {!complete && <div className="mt-3 font-mono text-[11px] text-accent">{done ? tr("continue →", "continuar →") : tr("start →", "começar →")}</div>}
                      </Link>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-border p-4 opacity-60" title={tr("Finish the previous project to unlock", "Termina o projeto anterior para desbloquear")}>
                        {body}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}

      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-faint">{tr("Badges", "Medalhas")}</h2>
        </div>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {stats.badges.map((b) => (
            <li key={b.id} className={`flex items-center gap-3 rounded-xl border p-3 ${b.earned ? "border-accent/50 bg-accent-soft/40" : "border-border opacity-50"}`} title={tr(...b.hint)}>
              <span className={`text-2xl ${b.earned ? "" : "grayscale"}`}>{b.icon}</span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{tr(...b.title)}</span>
                <span className="block truncate text-[11px] text-faint">{tr(...b.hint)}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
