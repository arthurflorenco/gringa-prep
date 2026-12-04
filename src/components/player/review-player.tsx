"use client";

import { useState } from "react";
import type { ReviewExercise } from "@/lib/content/schema";
import { gradeReview, type ReviewGrade } from "@/lib/grading/review";
import { Md } from "@/components/md";
import { Button, Kbd, Label, Pill } from "@/components/ui";
import { SpeakAlong } from "@/components/speak-along";
import { useHotkeys } from "@/lib/use-hotkeys";
import { getContent } from "@/lib/content";
import { AutoResult } from "./auto-result";
import type { PlayerProps } from "./types";
import { useTr } from "@/lib/use-ui-lang";

const KIND_LABEL: Record<ReviewExercise["issues"][number]["kind"], [string, string]> = {
  bug: ["bug", "bug"],
  security: ["security", "segurança"],
  performance: ["performance", "performance"],
  readability: ["readability", "legibilidade"],
};

/** Diff de uma correção: a linha errada a vermelho, o código certo a verde. */
function FixDiff({ before, fix }: { before: string; fix: string }) {
  const tr = useTr();
  const after = fix === "" ? [] : fix.split("\n");
  return (
    <div className="mt-2 overflow-x-auto rounded-md border border-border font-mono text-[12px] leading-[1.6]">
      {before.split("\n").map((b, i) => (
        <div key={`b${i}`} className="whitespace-pre bg-danger-soft px-2 text-danger">
          <span className="mr-2 select-none opacity-60">-</span>
          {b || " "}
        </div>
      ))}
      {after.length ? (
        after.map((l, i) => (
          <div key={i} className="whitespace-pre bg-success-soft px-2 text-success">
            <span className="mr-2 select-none opacity-60">+</span>
            {l || " "}
          </div>
        ))
      ) : (
        <div className="bg-success-soft px-2 font-sans text-success">{tr("(remove this line)", "(apagar esta linha)")}</div>
      )}
    </div>
  );
}

/** O ficheiro inteiro corrigido: linhas trocadas a verde, as originais a vermelho e riscadas. */
function FixedFile({ lines, fixes }: { lines: string[]; fixes: Map<number, { fix: string; span: number }> }) {
  // Linhas cobertas por uma correção de várias linhas (a partir da linha da issue).
  const covered = new Map<number, number>();
  for (const [line, f] of fixes) for (let l = line; l < line + f.span; l++) covered.set(l, line);
  return (
    <div className="overflow-x-auto rounded-2xl bg-code-bg py-3 font-mono text-[13px] leading-[1.7] text-code-fg">
      {lines.map((l, i) => {
        const owner = covered.get(i + 1);
        const isStart = owner === i + 1;
        const fix = isStart ? fixes.get(i + 1)!.fix : undefined;
        if (owner !== undefined && !isStart)
          return (
            <div key={i} className="whitespace-pre bg-danger/25 px-3 line-through decoration-danger/70">
              <span className="mr-3 inline-block w-4 select-none text-right opacity-70">-</span>
              {l || " "}
            </div>
          );
        if (fix === undefined)
          return (
            <div key={i} className="whitespace-pre px-3">
              <span className="mr-3 inline-block w-4 select-none text-right opacity-40"> </span>
              {l || " "}
            </div>
          );
        return (
          <div key={i}>
            <div className="whitespace-pre bg-danger/25 px-3 line-through decoration-danger/70">
              <span className="mr-3 inline-block w-4 select-none text-right opacity-70">-</span>
              {l || " "}
            </div>
            {fix.split("\n").map((f, j) =>
              fix === "" ? null : (
                <div key={j} className="whitespace-pre bg-success/25 px-3">
                  <span className="mr-3 inline-block w-4 select-none text-right opacity-70">+</span>
                  {f || " "}
                </div>
              ),
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Code review: clica nas linhas com problema; depois vê o que achou, o que faltou e o comentário a dizer. */
export function ReviewPlayer({ data, itemId, day, onDone, onRetry, lang }: PlayerProps<ReviewExercise>) {
  const tr = useTr();
  const [flagged, setFlagged] = useState<number[]>([]);
  const [grade, setGrade] = useState<ReviewGrade | null>(null);
  const [showFixed, setShowFixed] = useState(false);
  const lines = data.code.split("\n");
  const issueAt = new Map(data.issues.map((i) => [i.line, i]));
  // Comentários sempre também em inglês (é o que se diz na entrevista).
  const enIssues = (getContent().itemById.get(itemId) as { exercise: ReviewExercise } | undefined)?.exercise.issues ?? data.issues;

  const toggle = (n: number) => !grade && setFlagged((f) => (f.includes(n) ? f.filter((x) => x !== n) : [...f, n]));
  const submit = () => setGrade(gradeReview(flagged, data.issues.map((i) => i.line)));
  useHotkeys({ "mod+enter": !grade && flagged.length > 0 && submit });

  return (
    <div className="space-y-6">
      <div data-enter className="space-y-3">
        <Md className="text-[17px]">{data.prompt}</Md>
        <div className="rounded-xl border-l-2 border-accent bg-surface-2/50 px-4 py-3 text-sm text-muted">
          <Md className="text-sm">{data.context}</Md>
        </div>
        {!grade && (
          <p className="text-xs text-faint">
            {tr("Click the lines you'd comment on in the PR", "Clica nas linhas que comentarias no PR")} ({data.issues.length} {data.issues.length === 1 ? tr("hidden issue", "problema escondido") : tr("hidden issues", "problemas escondidos")}). {tr("Flagging good lines costs points.", "Marcar linhas boas tira pontos.")}
          </p>
        )}
      </div>

      <div data-enter className="overflow-hidden rounded-2xl bg-code-bg py-3 font-mono text-[13px] leading-[1.7] text-code-fg">
        {lines.map((l, i) => {
          const n = i + 1;
          const mark = flagged.includes(n);
          const issue = issueAt.get(n);
          const state = !grade ? (mark ? "flag" : "") : issue ? (mark ? "found" : "missed") : mark ? "false" : "";
          const bg =
            state === "flag"
              ? "bg-accent/25"
              : state === "found"
                ? "bg-success/25"
                : state === "missed"
                  ? "bg-accent/20"
                  : state === "false"
                    ? "bg-danger/25"
                    : "hover:bg-white/5";
          return (
            <div key={n}>
              <button onClick={() => toggle(n)} disabled={!!grade} className={`flex w-full px-3 text-left transition-colors ${bg} ${grade ? "cursor-default" : "cursor-pointer"}`}>
                <span className="mr-3 w-5 shrink-0 select-none text-right opacity-40">{n}</span>
                <span className="w-4 shrink-0 select-none">{state === "found" ? "✓" : state === "missed" ? "⚠" : state === "false" ? "✗" : mark ? "●" : ""}</span>
                <span className="flex-1 whitespace-pre-wrap break-words">{l || " "}</span>
              </button>
              {grade && issue && (
                <div className="mx-3 my-1.5 rounded-lg bg-bg/90 px-3 py-2 font-sans text-[13px] leading-relaxed text-fg">
                  <Pill tone={issue.kind === "security" ? "danger" : issue.kind === "bug" ? "accent" : "neutral"}>{tr(...KIND_LABEL[issue.kind])}</Pill>{" "}
                  <Md className="mt-1 text-[13px]">{issue.comment}</Md>
                  {issue.fix !== undefined && <FixDiff before={lines.slice(n - 1, n - 1 + issue.fixSpan).join("\n")} fix={issue.fix} />}
                </div>
              )}
              {grade && state === "false" && <div className="mx-3 my-1 font-sans text-xs text-danger">{tr("This line was fine.", "Esta linha estava boa.")}</div>}
            </div>
          );
        })}
      </div>

      {!grade ? (
        <div data-enter className="flex items-center gap-3">
          <Button variant="primary" onClick={submit} disabled={!flagged.length}>
            {tr("Submit review", "Enviar revisão")} <Kbd>⌘↵</Kbd>
          </Button>
          <span className="text-xs text-faint">{flagged.length} {tr("lines flagged", "linhas marcadas")}</span>
        </div>
      ) : (
        <div className="space-y-4">
          <div data-enter className="text-sm">
            {tr("You found", "Achaste")} <strong>{grade.found.length}</strong> {tr("of", "de")} {data.issues.length}
            {grade.falsePositives.length > 0 && <span className="text-danger"> · {grade.falsePositives.length} {tr("good line(s) flagged", "linha(s) boa(s) marcada(s)")}</span>}
          </div>
          <div data-enter className="space-y-2">
            <Button variant="ghost" onClick={() => setShowFixed((v) => !v)}>
              {showFixed ? tr("Hide corrected code", "Esconder código corrigido") : tr("View corrected code", "Ver código corrigido")}
            </Button>
            {showFixed && <FixedFile lines={lines} fixes={new Map(data.issues.filter((i) => i.fix !== undefined).map((i) => [i.line, { fix: i.fix!, span: i.fixSpan }]))} />}
          </div>
          <div data-enter className="space-y-2">
            <Label>{tr("say the comment in English, as you would in the PR / interview", "diz o comentário em inglês, como farias no PR / na entrevista")}</Label>
            {enIssues.map((iss) => (
              <SpeakAlong key={iss.line} text={iss.comment} label={`${tr("line", "linha")} ${iss.line}`} compact />
            ))}
          </div>
          <AutoResult
            itemId={itemId}
            day={day}
            rating={grade.rating}
            onContinue={() => onDone({ rating: grade.rating, correct: grade.score >= 0.6, answer: flagged.join(",") })}
            onRetry={onRetry && (() => onRetry({ rating: grade.rating, correct: grade.score >= 0.6, answer: flagged.join(",") }))}
          />
          {lang === "pt" && <p className="text-xs text-faint">{tr("The comments above are in English on purpose — practise saying them.", "Os comentários acima estão em inglês de propósito — treina a dizê-los.")}</p>}
        </div>
      )}
    </div>
  );
}
