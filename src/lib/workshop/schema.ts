import { z } from "zod";
import { reelSceneSchema } from "@/lib/content/schema";

/*
 * Oficina (aprender codando, à freeCodeCamp): um projeto é uma sequência de passos pequenos.
 * Cada passo parte do código do passo anterior (`start` no primeiro), pede uma mudança e
 * verifica-a com testes. `solution` é o código completo depois do passo.
 *
 * Testes por trilha:
 * - html: corpo JS com `doc`, `$`, `$$`, `text`, `css(seletor, prop)`, `source`, `expect`;
 * - js / interview / next: como os exercícios `code` (partilham o escopo do código, `expect`, `sleep`;
 *   `Request`, `Response`, `Headers`, `URL` e `FormData` existem no worker);
 * - react: corpo TSX com `render(<App />)`, `click`, `typeInto`, `wait(ms)`, `$`, `$$`, `text`, `source`, `expect`;
 * - sql: sem testes — o resultado de `check` (ou da última instrução) tem de bater com o da `solution`.
 */

export const TRACKS = ["html", "js", "interview", "react", "next", "sql"] as const;
export type Track = (typeof TRACKS)[number];

const s = z.string().min(1);
const test = z.object({ name: s, code: s });

export const workshopStepSchema = z.object({
  /** Vídeo curto (reel narrado) que abre antes do passo: o que vamos fazer, porquê e como cai em entrevista. */
  video: z.array(reelSceneSchema).min(2).max(5),
  instructions: s,
  solution: s,
  tests: z.array(test).default([]),
  hints: z.array(s).default([]),
  /** SQL: query que compara o estado da base depois do script (ex.: information_schema). */
  check: s.optional(),
  /** SQL: a ordem das linhas conta. */
  ordered: z.boolean().default(false),
  pt: z.object({ instructions: s, tests: z.array(z.object({ name: s })).default([]), hints: z.array(s).default([]) }),
});
export type WorkshopStep = z.infer<typeof workshopStepSchema>;

export const workshopProjectSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  track: z.enum(TRACKS),
  title: s,
  /** Uma frase: o que se constrói e o que se aprende. */
  description: s,
  /** Emoji do projeto no mapa. */
  icon: s,
  /** Código antes do passo 1. */
  start: z.string().default(""),
  /** SQL: base de partida. */
  dataset: z.enum(["shop", "blog", "empty"]).optional(),
  steps: z.array(workshopStepSchema).min(3),
  pt: z.object({ title: s, description: s }),
});
export type WorkshopProject = z.infer<typeof workshopProjectSchema>;
export type WorkshopProjectInput = z.input<typeof workshopProjectSchema>;

export const TRACK_INFO: Record<Track, { label: string; icon: string; language: "html" | "ts" | "tsx" | "sql"; blurb: [string, string] }> = {
  html: { label: "HTML & CSS", icon: "🧱", language: "html", blurb: ["Build pages and see the result live.", "Constrói páginas e vê o resultado ao vivo."] },
  js: { label: "JavaScript", icon: "⚡", language: "ts", blurb: ["Real logic: arrays, functions, async.", "Lógica de verdade: arrays, funções, async."] },
  interview: { label: "Interview functions", icon: "🎯", language: "ts", blurb: ["Write from scratch what interviewers ask: utilities, promises, algorithms, classes.", "Escreve de raiz o que pedem nas entrevistas: utilitários, promises, algoritmos, classes."] },
  react: { label: "TypeScript + React", icon: "⚛️", language: "tsx", blurb: ["Types, components, state and events.", "Tipos, componentes, estado e eventos."] },
  next: { label: "Next.js (App Router)", icon: "▲", language: "ts", blurb: ["Route handlers, middleware, server actions — tested with real Request/Response.", "Route handlers, middleware, server actions — testados com Request/Response reais."] },
  sql: { label: "SQL", icon: "🗄️", language: "sql", blurb: ["Create tables and queries on Postgres in the browser.", "Cria tabelas e consultas num Postgres no browser."] },
};

/** Código antes do passo `i` (0-based). */
export const seedOf = (p: Pick<WorkshopProject, "start" | "steps">, i: number) => (i === 0 ? p.start : p.steps[i - 1].solution);
