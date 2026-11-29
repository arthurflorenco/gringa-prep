"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { getContent } from "@/lib/content";
import { db } from "@/lib/db";
import { getJobPacks, skillLabel } from "@/lib/jobs";
import { useUiLang } from "@/lib/use-ui-lang";
import { createJob, deleteJob } from "@/lib/jobs/actions";
import { analyzeJob } from "@/lib/jobs/match";
import { useContentLang } from "@/lib/use-content-lang";
import { Button, Kbd, Label, Pill } from "@/components/ui";
import { useHotkeys } from "@/lib/use-hotkeys";
import { useTr } from "@/lib/use-ui-lang";

const input =
  "w-full rounded-xl border border-border bg-surface-2/50 px-4 py-2.5 outline-none transition-colors placeholder:text-faint focus:border-border-strong focus:bg-surface";

/** Aba Vagas: pacotes prontos (feitos à mão) + vagas coladas pelo utilizador. */
export function JobsView() {
  const tr = useTr();
  const router = useRouter();
  const lang = useContentLang();
  const ui = useUiLang();
  const packs = getJobPacks(getContent());
  const jobs = useLiveQuery(() => db.jobs.orderBy("createdAt").reverse().toArray(), []);
  const mocks = useLiveQuery(() => db.mocks.toArray(), []);

  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const preview = useMemo(() => (text.trim().length > 20 ? analyzeJob(text) : null), [text]);

  const submit = async () => {
    if (!text.trim()) return;
    const id = await createJob({ company, role, url, text });
    router.push(`/jobs/job?id=${id}`);
  };
  useHotkeys({ "mod+enter": text.trim().length > 0 && (() => void submit()) });

  const mocksOf = (id: string) => (mocks ?? []).filter((m) => m.jobId === id && m.finishedAt).length;

  return (
    <div className="space-y-12">
      <header className="space-y-4">
        <Label>{tr("prepare for each interview", "prepara cada entrevista")}</Label>
        <h1 className="font-serif text-5xl tracking-tight">{tr("Jobs", "Vagas")}</h1>
        <p className="max-w-xl text-muted">
          {tr("Paste a job description and the app builds your prep: what to study, the likely questions and a staged mock interview with voice, timer and a report at the end.", "Cola a descrição de uma vaga e a app monta a preparação: o que estudar, as perguntas prováveis e uma entrevista simulada por fases, com voz, tempo e relatório no fim.")}
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-faint">{tr("Tailored prep", "Preparação à medida")}</h2>
        {packs.map((p) => (
          <Link
            key={p.id}
            href={`/jobs/job?id=${p.id}`}
            className="block space-y-3 rounded-2xl border border-accent/50 bg-accent-soft/40 p-5 transition-colors hover:border-accent"
          >
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-serif text-3xl tracking-tight">{p.company}</span>
              <span className="text-muted">{lang === "pt" ? p.pt.role : p.role}</span>
              {mocksOf(p.id) > 0 && <span className="ml-auto font-mono text-[11px] text-success">{mocksOf(p.id)} {tr("mock(s)", "simulação(ões)")}</span>}
            </div>
            <p className="text-sm">{lang === "pt" ? p.pt.summary : p.summary}</p>
            <div className="flex flex-wrap gap-1.5">
              {p.skills.map((s) => (
                <Pill key={s}>{skillLabel(s, ui)}</Pill>
              ))}
            </div>
          </Link>
        ))}
      </section>

      {!!jobs?.length && (
        <section className="space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-faint">{tr("Your jobs", "As tuas vagas")}</h2>
          <ul className="divide-y divide-border rounded-2xl border border-border bg-surface">
            {jobs.map((j) => (
              <li key={j.id} className="flex items-center gap-3 px-5 py-4">
                <Link href={`/jobs/job?id=${j.id}`} className="min-w-0 flex-1 hover:text-accent">
                  <span className="block truncate font-medium">
                    {j.company} <span className="text-muted">· {j.role}</span>
                  </span>
                  <span className="block truncate font-mono text-[11px] text-faint">
                    {j.skills.map((s) => skillLabel(s, ui)).join(" · ") || tr("no skills recognised", "sem skills reconhecidas")}
                    {mocksOf(j.id) > 0 && ` · ${mocksOf(j.id)} ${tr("mock(s)", "simulação(ões)")}`}
                  </span>
                </Link>
                {confirmDelete === j.id ? (
                  <span className="flex items-center gap-2 font-mono text-[11px]">
                    <button className="text-danger" onClick={() => void deleteJob(j.id)}>
                      {tr("delete?", "apagar?")}
                    </button>
                    <button className="text-muted hover:text-fg" onClick={() => setConfirmDelete(null)}>
                      {tr("no", "não")}
                    </button>
                  </span>
                ) : (
                  <button className="font-mono text-[11px] text-faint hover:text-danger" onClick={() => setConfirmDelete(j.id)} aria-label={tr("Delete job", "Apagar vaga")}>
                    ✕
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-faint">{tr("New job", "Nova vaga")}</h2>
        <div className="space-y-3 rounded-2xl border border-border bg-surface p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={input} placeholder={tr("Company", "Empresa")} value={company} onChange={(e) => setCompany(e.target.value)} />
            <input className={input} placeholder={tr("Role (e.g. Backend Developer)", "Cargo (ex.: Backend Developer)")} value={role} onChange={(e) => setRole(e.target.value)} />
          </div>
          <input className={input} placeholder={tr("Job link (optional, for reference only)", "Link da vaga (opcional, só para referência)")} value={url} onChange={(e) => setUrl(e.target.value)} />
          <textarea
            className={`${input} min-h-48 resize-y leading-relaxed`}
            placeholder={tr("Paste the full job description: requirements, stack, level, languages…", "Cola aqui a descrição completa da vaga: requisitos, stack, nível, idiomas…")}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <p className="text-xs text-faint">
            {tr("The app can't open the link by itself (everything runs in your browser, no server) — open the job, copy the text and paste it here.", "A app não consegue abrir o link sozinha (tudo corre no teu browser, sem servidor) — abre a vaga, copia o texto e cola aqui.")}
          </p>
          {preview && (
            <div className="space-y-2 border-t border-border pt-3">
              <Label>{tr("what I found", "o que encontrei")}</Label>
              <div className="flex flex-wrap gap-1.5">
                {preview.skills.length ? (
                  preview.skills.map(({ skill }) => (
                    <Pill key={skill.id} tone={skill.topics.length ? "accent" : "neutral"}>
                      {ui === "pt" ? skill.labelPt : skill.label}
                    </Pill>
                  ))
                ) : (
                  <span className="text-sm text-muted">{tr("No skills recognised — the interview uses the most asked topics.", "Nenhuma skill reconhecida — a entrevista usa os temas mais cobrados.")}</span>
                )}
                {preview.levels.map((l) => (
                  <Pill key={l} tone="success">
                    {l}
                  </Pill>
                ))}
                {preview.english && <Pill tone="success">{tr("English", "inglês")} {preview.english}</Pill>}
              </div>
            </div>
          )}
          <div className="flex items-center gap-3">
            <Button variant="primary" onClick={() => void submit()} disabled={!text.trim()}>
              {tr("Prepare this job", "Preparar esta vaga")} <Kbd>⌘↵</Kbd>
            </Button>
            <span className="text-xs text-faint">{tr("For an even more tailored prep, ask Claude Code for a job pack.", "Para uma preparação ainda mais à medida, pede-me um pacote no Claude Code.")}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
