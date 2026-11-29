import type { WorkshopProjectInput } from "@/lib/workshop/schema";

type StepInput = WorkshopProjectInput["steps"][number];
/** Passo sem vídeo: os vídeos juntam-se depois com `withVideos`. */
type StepDraft = Omit<StepInput, "video">;
/** [nome EN, nome PT, corpo do teste] */
export type T = [string, string, string];

/** Passo compacto: instruções EN/PT, código completo depois do passo, testes e dicas EN/PT. */
export function step(en: string, pt: string, solution: string, tests: T[], hints: [string[], string[]] = [[], []], extra: Partial<Pick<StepInput, "check" | "ordered">> = {}): StepDraft {
  return {
    instructions: en,
    solution,
    tests: tests.map(([name, , code]) => ({ name, code })),
    hints: hints[0],
    ...extra,
    pt: { instructions: pt, tests: tests.map(([, name]) => ({ name })), hints: hints[1] },
  };
}

const indent = (s: string, n: number) =>
  s
    .split("\n")
    .map((l) => (l ? " ".repeat(n) + l : l))
    .join("\n");

/** Documento HTML completo a partir do corpo, do CSS e de linhas extra no <head>. */
export function page(title: string, body: string, css = "", head = ""): string {
  return [
    "<!DOCTYPE html>",
    '<html lang="en">',
    "  <head>",
    '    <meta charset="UTF-8" />',
    ...(head ? [indent(head, 4)] : []),
    `    <title>${title}</title>`,
    ...(css ? ["    <style>", indent(css, 6), "    </style>"] : []),
    "  </head>",
    "  <body>",
    ...(body ? [indent(body, 4)] : []),
    "  </body>",
    "</html>",
  ].join("\n");
}

/** Junta os primeiros `n` blocos de código (passos que acrescentam). */
export const upTo = (blocks: string[], n: number) => blocks.slice(0, n).join("\n\n");

/* ───────────── vídeos dos passos (reels curtos) ───────────── */

type Scene = StepInput["video"][number];
type Pair = [string, string];

/** Título: o que vamos fazer. `say` com `|` para revelar o subtítulo no 2.º beat. */
export const T = (say: Pair, headline: Pair, sub?: Pair): Scene => ({
  type: "title",
  say: say[0],
  headline: headline[0],
  ...(sub ? { sub: sub[0] } : {}),
  pt: { say: say[1], headline: headline[1], ...(sub ? { sub: sub[1] } : {}) },
});

/** Código de exemplo (o conceito — não a solução do passo). `highlight` = linhas que acendem. */
export const C = (say: Pair, code: string, highlight: number[] = []): Scene => ({ type: "code", say: say[0], code, highlight, pt: { say: say[1] } });

/** Lista revelada item a item (um beat `|` por item). */
export const L = (say: Pair, en: string[], pt: string[]): Scene => ({ type: "list", say: say[0], items: en, pt: { say: say[1], items: pt } });

/** Passos ligados por setas. */
export const F = (say: Pair, en: string[], pt: string[]): Scene => ({ type: "flow", say: say[0], steps: en, pt: { say: say[1], steps: pt } });

/** Comparação lado a lado. */
export const VS = (say: Pair, left: [string, string[]], right: [string, string[]], leftPt: [string, string[]], rightPt: [string, string[]]): Scene => ({
  type: "compare",
  say: say[0],
  left: { label: left[0], items: left[1] },
  right: { label: right[0], items: right[1] },
  pt: { say: say[1], left: { label: leftPt[0], items: leftPt[1] }, right: { label: rightPt[0], items: rightPt[1] } },
});

/** Pergunta rápida dentro do vídeo. */
export const Q = (say: Pair, question: Pair, en: string[], pt: string[], answer: number, why: Pair, code?: string): Scene => ({
  type: "quiz",
  say: say[0],
  question: question[0],
  ...(code ? { code } : {}),
  options: en,
  answerIndex: answer,
  why: why[0],
  pt: { say: say[1], question: question[1], options: pt, why: why[1] },
});

/** Verdadeiro ou falso. */
export const TF = (statement: Pair, answer: boolean, why: Pair): Scene => ({
  type: "truefalse",
  say: "True or false?",
  statement: statement[0],
  answer,
  why: why[0],
  pt: { say: "Verdadeiro ou falso?", statement: statement[1], why: why[1] },
});

export type Video = Scene[];
/** Projeto escrito sem os vídeos (ficam num ficheiro à parte, `videos-<trilha>.ts`). */
export type ProjectDraft = Omit<WorkshopProjectInput, "steps"> & { steps: StepDraft[] };

/** Junta os vídeos aos passos (um vídeo por passo, pela ordem). */
export function withVideos(project: ProjectDraft, videos: Video[] | undefined): WorkshopProjectInput {
  if (!videos || videos.length !== project.steps.length) throw new Error(`workshop "${project.id}": ${videos?.length ?? 0} videos for ${project.steps.length} steps`);
  return { ...project, steps: project.steps.map((s, i) => ({ ...s, video: videos[i] })) };
}
