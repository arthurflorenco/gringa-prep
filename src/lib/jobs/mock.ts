import type { Content } from "@/lib/content";
import { localize } from "@/lib/content/localize";
import type { Exercise, Lang } from "@/lib/content/schema";
import { speechScript } from "@/lib/speech";
import { topicsForSkills } from "./match";
import type { JobPack, StageKind } from "./schema";

/**
 * Plano de uma entrevista simulada: fases com perguntas (ids de exercícios). Com pacote, vem do
 * pacote; sem pacote, é montado a partir das skills detetadas na descrição. Puro e determinístico.
 */

export interface MockStagePlan {
  id: string;
  kind: StageKind;
  lang: Lang;
  timePerQuestionSec: number;
  items: string[];
  text: Record<Lang, { title: string; intro: string }>;
}

export interface MockPlan {
  stages: MockStagePlan[];
  questionsToAsk: Record<Lang, string[]>;
}

export const GENERIC_QUESTIONS: Record<Lang, string[]> = {
  en: [
    "What does a typical week look like for the team I'd join?",
    "What would success look like for me in the first three months?",
    "How do you do code review and deploys here?",
    "How do you support learning and growth for junior and mid-level developers?",
    "What are the next steps in the process?",
  ],
  pt: [
    "Como é uma semana típica da equipa onde eu entraria?",
    "Como seria o sucesso para mim nos primeiros três meses?",
    "Como fazem code review e deploys aqui?",
    "Como apoiam a aprendizagem e o crescimento de developers júnior e mid?",
    "Quais são os próximos passos do processo?",
  ],
};

export function planFromPack(pack: JobPack): MockPlan {
  return {
    stages: pack.stages.map((s) => ({
      id: s.id,
      kind: s.kind,
      lang: s.lang,
      timePerQuestionSec: s.timePerQuestionSec,
      items: s.items,
      text: { en: { title: s.title, intro: s.intro }, pt: s.pt },
    })),
    questionsToAsk: { en: pack.questionsToAsk, pt: pack.pt.questionsToAsk },
  };
}

/** Hash estável (FNV-1a) para rodar as escolhas por vaga. */
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return h;
}
const rotate = <T>(list: T[], seed: number) => (list.length ? [...list.slice(seed % list.length), ...list.slice(0, seed % list.length)] : list);

const SQL_TOPICS = new Set(["sql-joins", "sql-transactions", "data-modeling", "db-indexes", "postgres-advanced", "rls"]);
const DEFAULT_TOPICS = ["rest-http", "js-event-loop", "sql-joins", "testing", "react-hooks"];
const HR_ITEMS = ["pitch-tell-me-about-yourself", "pitch-why-company", "pitch-career-change", "hr-salary-expectation"];
const ENGLISH_ITEMS = ["en-english-level", "pitch-project-deep-dive", "star-tech-problem"];
const TECH_TARGET = 8;

const STAGE_TEXT: Record<StageKind, Record<Lang, { title: string; intro: string }>> = {
  hr: {
    en: { title: "HR screening", intro: "A recruiter checks your motivation, availability, salary expectations and communication." },
    pt: { title: "Triagem com RH", intro: "Um recrutador verifica a tua motivação, disponibilidade, expectativa salarial e comunicação." },
  },
  english: {
    en: { title: "English check", intro: "The interviewer switches to English. Talk about your work and a problem you solved — clearly, not perfectly." },
    pt: { title: "Verificação de inglês", intro: "O entrevistador muda para inglês. Fala do teu trabalho e de um problema que resolveste — com clareza, não com perfeição." },
  },
  technical: {
    en: { title: "Technical interview", intro: "Questions about the stack in the job description. Explain, give an example, mention a trade-off." },
    pt: { title: "Entrevista técnica", intro: "Perguntas sobre a stack da descrição da vaga. Explica, dá um exemplo, menciona um trade-off." },
  },
  practice: {
    en: { title: "Hands-on", intro: "A practical task instead of live coding: write code or SQL and review a pull request. Think out loud." },
    pt: { title: "Prática", intro: "Uma tarefa prática em vez de live coding: escrever código ou SQL e rever um pull request. Pensa em voz alta." },
  },
  ask: {
    en: { title: "Your questions", intro: "\"Do you have any questions for us?\" Always say yes." },
    pt: { title: "As tuas perguntas", intro: "\"Tem alguma pergunta para nós?\" Diz sempre que sim." },
  },
};

/** Entrevista para uma vaga sem pacote: modelo de 5 fases preenchido com os temas das skills detetadas. */
export function buildGenericPlan(jobId: string, skillIds: string[], content: Content): MockPlan {
  const seed = hash(jobId);
  const exists = (id: string) => content.itemById.has(id);
  const byTopic = (topic: string, kinds: Exercise["kind"][]) =>
    content.exercises.filter((e) => e.topic === topic && kinds.includes(e.kind)).sort((a, b) => a.id.localeCompare(b.id));

  let topics = topicsForSkills(skillIds).filter((t) => content.exercises.some((e) => e.topic === t && e.kind !== "lesson"));
  const careerOnly = topics.every((t) => t === "pitch" || t === "behavioral-star");
  if (careerOnly) topics = [...DEFAULT_TOPICS, ...topics];
  const techTopics = topics.filter((t) => t !== "pitch" && t !== "behavioral-star").slice(0, 6);

  // Técnica: 1 conceito por tema, depois quizzes (mais difíceis primeiro) em rodízio até TECH_TARGET.
  const tech: string[] = [];
  const pools = techTopics.map((t) => [
    ...rotate(byTopic(t, ["concept"]), seed).map((e) => e.id),
    ...rotate(byTopic(t, ["quiz"]).sort((a, b) => b.difficulty - a.difficulty), seed).map((e) => e.id),
  ]);
  for (let round = 0; tech.length < TECH_TARGET && pools.some((p) => p.length > round); round++)
    for (const p of pools) if (p[round] && tech.length < TECH_TARGET && !tech.includes(p[round])) tech.push(p[round]);

  // Prática: SQL se a vaga mexe com bases de dados, senão código; mais um code review.
  const wantsSql = techTopics.some((t) => SQL_TOPICS.has(t));
  const pick = (kind: Exercise["kind"]) => {
    const fromTopics = techTopics.flatMap((t) => byTopic(t, [kind]));
    const pool = fromTopics.length ? fromTopics : content.exercises.filter((e) => e.kind === kind).sort((a, b) => a.id.localeCompare(b.id));
    const hard = pool.filter((e) => e.difficulty >= 2);
    return rotate(hard.length ? hard : pool, seed)[0]?.id;
  };
  const practice = [pick(wantsSql ? "sql" : "code"), pick("review")].filter((x): x is string => !!x);

  const stage = (kind: StageKind, lang: Lang, timePerQuestionSec: number, items: string[]): MockStagePlan => ({
    id: kind,
    kind,
    lang,
    timePerQuestionSec,
    items,
    text: STAGE_TEXT[kind],
  });
  return {
    stages: [
      stage("hr", "pt", 120, HR_ITEMS.filter(exists)),
      stage("english", "en", 120, ENGLISH_ITEMS.filter(exists)),
      stage("technical", "en", 180, tech),
      stage("practice", "en", 600, practice),
      stage("ask", "en", 60, []),
    ],
    questionsToAsk: GENERIC_QUESTIONS,
  };
}

/* ───────────── O que o entrevistador diz ───────────── */

const FIXED: Record<"sql" | "review" | "code", Record<Lang, string>> = {
  sql: { en: "Let's do something hands-on. Can you write this query for me, and talk me through it?", pt: "Vamos fazer algo prático. Consegue escrever esta query e explicar-me o que está a fazer?" },
  review: { en: "Here's a pull request from a teammate. Which lines would you comment on, and why?", pt: "Aqui está um pull request de um colega. Que linhas comentaria, e porquê?" },
  code: { en: "Let's do a short coding exercise. Think out loud while you write it.", pt: "Vamos fazer um exercício curto de código. Pense em voz alta enquanto escreve." },
};

/** A pergunta como o entrevistador a diria (sem "Interview classic:" nem markdown). Texto simples, sem beats. */
export function interviewerLine(exercise: Exercise, lang: Lang): string {
  if (exercise.kind === "sql" || exercise.kind === "review" || exercise.kind === "code") return FIXED[exercise.kind][lang];
  const ex = localize(exercise, lang);
  const bold = /\*\*([^*]+)\*\*/.exec(ex.prompt)?.[1];
  // Prompts antigos em PT trazem a pergunta em inglês com a tradução entre parênteses: **"Tell me…"** (Fale…).
  const paren = lang === "pt" ? /\*\*[^*]+\*\*\s*\(([^)]+)\)/.exec(ex.prompt)?.[1] : undefined;
  const raw = exercise.kind === "quiz" || !bold ? ex.prompt : (paren ?? bold);
  return speechScript(raw.replace(/^["“]|["”]$/g, "")).split(" | ").join(" ").replace(/["“”]/g, "");
}

/** Todas as falas do entrevistador a pré-gerar com Kokoro: perguntas orais do conteúdo, itens dos pacotes e as frases fixas. */
export function interviewerScripts(content: Content, packs: JobPack[]): { lang: Lang; text: string }[] {
  const out = new Map<string, { lang: Lang; text: string }>();
  const add = (lang: Lang, text: string) => text && out.set(`${lang}\0${text}`, { lang, text });
  const packItems = new Set(packs.flatMap((p) => p.stages.flatMap((s) => s.items)));
  for (const e of content.exercises) {
    if (e.kind === "lesson") continue;
    if (e.kind === "concept" || e.kind === "behavioral" || packItems.has(e.id)) for (const lang of ["en", "pt"] as const) add(lang, interviewerLine(e, lang));
  }
  for (const k of Object.values(FIXED)) for (const lang of ["en", "pt"] as const) add(lang, k[lang]);
  return [...out.values()];
}

/** Texto das perguntas para fazer no fim, uma por linha (é o que o SpeakAlong recebe). */
export const askText = (questions: string[]) => questions.join("\n");

/** Scripts de pronúncia das perguntas para fazer no fim (EN), um por lista. */
export function askScripts(packs: JobPack[]): string[] {
  return [GENERIC_QUESTIONS.en, ...packs.map((p) => p.questionsToAsk)].map((qs) => speechScript(askText(qs)));
}
