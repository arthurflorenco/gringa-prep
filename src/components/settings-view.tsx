"use client";

import { useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db, type TopicLevel } from "@/lib/db";
import { exportBackup, importBackup, resetAll, restartTrack, setSetting } from "@/lib/db/actions";
import { setContentLang, useContentLang } from "@/lib/use-content-lang";
import { getContent } from "@/lib/content";
import { isDay, toDay } from "@/lib/date";
import { useToday } from "@/lib/use-today";
import { Button, Label } from "@/components/ui";
import { setUiLang, useTr, useUiLang } from "@/lib/use-ui-lang";
import { topicName } from "@/lib/content/localize";
import type { Lang } from "@/lib/content/schema";

const LEVELS: { value: TopicLevel; en: string; pt: string }[] = [
  { value: "weak", en: "Weak", pt: "Fraco" },
  { value: "medium", en: "OK", pt: "Médio" },
  { value: "strong", en: "Strong", pt: "Forte" },
];

function LangPicker({ value, onChange, label }: { value: Lang; onChange: (l: Lang) => void; label: string }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label={label}>
      {(
        [
          ["en", "English"],
          ["pt", "Português"],
        ] as const
      ).map(([v, name]) => (
        <button
          key={v}
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={`rounded-full px-4 py-1.5 text-sm transition-colors ${value === v ? "bg-fg text-bg" : "border border-border text-muted hover:text-fg"}`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

export function SettingsView() {
  const { topics } = getContent();
  const today = useToday();
  const levels = useLiveQuery(async () => ((await db.settings.get("topicLevels"))?.value ?? {}) as Record<string, TopicLevel>, []);
  const startDay = useLiveQuery(async () => (await db.settings.get("startDay"))?.value as string | undefined, []);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const lang = useContentLang();
  const uiLang = useUiLang();
  const tr = useTr();
  const fileRef = useRef<HTMLInputElement>(null);

  const setLevel = async (slug: string, level: TopicLevel) => {
    const next = { ...(levels ?? {}) };
    if (next[slug] === level) delete next[slug];
    else next[slug] = level;
    await setSetting("topicLevels", next);
  };

  const download = async () => {
    const data = await exportBackup();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `gringa-prep-backup-${toDay(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const upload = async (file: File) => {
    try {
      await importBackup(JSON.parse(await file.text()));
      setMsg(tr("Backup imported.", "Backup importado."));
    } catch (e) {
      setMsg((e as Error).message);
    }
  };

  return (
    <div className="space-y-12">
      <header className="space-y-3">
        <Label>{tr("settings", "ajustes")}</Label>
        <h1 className="font-serif text-5xl tracking-tight">{tr("Settings", "Ajustes")}</h1>
      </header>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">{tr("Interface language", "Idioma da interface")}</h2>
        <p className="text-sm text-muted">{tr("Menus, buttons and feedback.", "Menus, botões e feedback.")}</p>
        <LangPicker value={uiLang} onChange={setUiLang} label={tr("Interface language", "Idioma da interface")} />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">{tr("Content language", "Idioma das perguntas")}</h2>
        <p className="text-sm text-muted">
          {tr("The language lessons, questions and videos open in. On each item you can switch with the EN | PT button or the", "O idioma em que as aulas, perguntas e vídeos abrem. Em cada item podes trocar com o botão EN | PT ou a tecla")}{" "}
          <span className="font-mono">T</span> {tr("key. The interview will be in English — keep it on English and peek at PT only when you're stuck.", "— a entrevista vai ser em inglês: mantém English e espreita o PT só quando encravares.")}
        </p>
        <LangPicker value={lang} onChange={setContentLang} label={tr("Content language", "Idioma das perguntas")} />
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-sm font-medium">{tr("Your level per topic", "O teu nível por tema")}</h2>
          <p className="text-sm text-muted">{tr("Topics marked Weak show up in your session every day, from the week the track reaches them. Only affects new sessions (from tomorrow).", "Temas marcados como Fraco entram na sessão todos os dias, a partir da semana em que a trilha chega a eles. Só afeta sessões novas (a partir de amanhã).")}</p>
        </div>
        <ul className="divide-y divide-border rounded-2xl border border-border bg-surface">
          {topics.map((t) => (
            <li key={t.slug} className="flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm">
                {topicName(t, uiLang)} <span className="font-mono text-[10px] text-faint">{tr("W", "S")}{t.week}</span>
              </span>
              <div className="flex gap-1" role="radiogroup" aria-label={topicName(t, uiLang)}>
                {LEVELS.map((l) => {
                  const on = levels?.[t.slug] === l.value;
                  const tone = l.value === "weak" ? "bg-danger-soft text-danger" : l.value === "strong" ? "bg-success-soft text-success" : "bg-surface-2 text-fg";
                  return (
                    <button
                      key={l.value}
                      role="radio"
                      aria-checked={on}
                      onClick={() => setLevel(t.slug, l.value)}
                      className={`rounded-full px-3 py-1 text-xs transition-colors ${on ? tone : "text-faint hover:text-fg"}`}
                    >
                      {uiLang === "pt" ? l.pt : l.en}
                    </button>
                  );
                })}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">{tr("Track start", "Início da trilha")}</h2>
        <p className="text-sm text-muted">{tr("Sets which week of the track you're in (week 1 starts on this day).", "Define em que semana da trilha estás (a semana 1 começa neste dia).")}</p>
        <Button
          onClick={async () => {
            if (!today) return;
            await restartTrack(today);
            setMsg(tr("Track restarted: today is day 1 of week 1. Open Today.", "Trilha recomeçada: hoje é o dia 1 da semana 1. Abre a tela Hoje."));
          }}
        >
          {tr("Restart the track from today", "Recomeçar a trilha a partir de hoje")}
        </Button>
        <input
          type="date"
          value={startDay ?? today ?? ""}
          onChange={(e) => isDay(e.target.value) && setSetting("startDay", e.target.value)}
          className="rounded-full border border-border bg-surface px-4 py-2 font-mono text-sm outline-none focus:border-border-strong"
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">{tr("Your data", "Os teus dados")}</h2>
        <p className="text-sm text-muted">{tr("Everything stays in this browser (IndexedDB). Export a backup now and then.", "Tudo fica neste navegador (IndexedDB). Exporta um backup de vez em quando.")}</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={download}>{tr("Export backup", "Exportar backup")}</Button>
          <Button onClick={() => fileRef.current?.click()}>{tr("Import backup", "Importar backup")}</Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
          />
          {!confirmReset ? (
            <Button variant="ghost" onClick={() => setConfirmReset(true)}>
              {tr("Delete everything", "Apagar tudo")}
            </Button>
          ) : (
            <Button
              variant="ghost"
              className="text-danger"
              onClick={async () => {
                await resetAll();
                setConfirmReset(false);
                setMsg(tr("Data deleted.", "Dados apagados."));
              }}
            >
              {tr("Confirm: delete all progress", "Confirmar: apagar todo o progresso")}
            </Button>
          )}
        </div>
        {msg && <p className="text-sm text-muted">{msg}</p>}
      </section>
    </div>
  );
}
