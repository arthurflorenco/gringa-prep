"use client";

import type { Lang } from "@/lib/content/schema";
import { useUiLang } from "@/lib/use-ui-lang";

/** Strings partilhadas da interface, em inglês (principal) e português. Textos pontuais usam `tr(en, pt)`. */
const en = {
  nav: { today: "Today", library: "Library", glossary: "Glossary", jobs: "Jobs", workshop: "Workshop", progress: "Progress", settings: "Settings" },
  sections: {
    lesson: "Lesson of the day",
    review: "Review",
    terms: "Technical terms",
    learn: "Concepts",
    practice: "Code & code review",
    speak: "Speaking / writing",
  },
  sectionHints: {
    lesson: "Take your time. The questions come right after.",
    review: "Questions from previous days to keep your memory fresh.",
    terms: "Vocabulary you'll use in interviews.",
    learn: "Explain it in English, as if you were in the interview.",
    practice: "Write code or SQL and review a PR — today's interview format.",
    speak: "Answer out loud, then write the key points.",
  },
  kinds: { lesson: "Lesson", concept: "Concept", quiz: "Quiz", code: "Code", behavioral: "Behavioral", term: "Term", review: "Code review", sql: "SQL" },
  ratings: { 1: "Missed", 2: "Hard", 3: "Good", 4: "Easy" } as Record<number, string>,
  actions: {
    start: "Start",
    continue: "Continue",
    submit: "Show answer",
    run: "Run tests",
    next: "Next",
    skip: "Skip",
    reveal: "Show solution",
    hint: "Hint",
    more: "Give me one more",
  },
};

const pt: typeof en = {
  nav: { today: "Hoje", library: "Biblioteca", glossary: "Glossário", jobs: "Vagas", workshop: "Oficina", progress: "Progresso", settings: "Ajustes" },
  sections: {
    lesson: "Aula do dia",
    review: "Revisão",
    terms: "Termos técnicos",
    learn: "Conceitos",
    practice: "Código e code review",
    speak: "Fala / escrita",
  },
  sectionHints: {
    lesson: "Lê com calma. Depois vêm as perguntas sobre isto.",
    review: "Perguntas de dias anteriores para manter a memória fresca.",
    terms: "Vocabulário que vais usar em entrevista.",
    learn: "Explica em inglês, como se estivesses na entrevista.",
    practice: "Escreve código ou SQL e revê um PR — o formato das entrevistas de hoje.",
    speak: "Responde em voz alta e escreve os pontos-chave.",
  },
  kinds: { lesson: "Aula", concept: "Conceito", quiz: "Quiz", code: "Código", behavioral: "Comportamental", term: "Termo", review: "Code review", sql: "SQL" },
  ratings: { 1: "Errei", 2: "Difícil", 3: "Bom", 4: "Fácil" },
  actions: {
    start: "Começar",
    continue: "Continuar",
    submit: "Ver resposta",
    run: "Correr testes",
    next: "Próximo",
    skip: "Saltar",
    reveal: "Mostrar solução",
    hint: "Dica",
    more: "Quero mais um exercício",
  },
};

export type Ui = typeof en;
export const UI: Record<Lang, Ui> = { en, pt };

/** Dicionário da interface no idioma escolhido. */
export function useT(): Ui {
  return UI[useUiLang()];
}
