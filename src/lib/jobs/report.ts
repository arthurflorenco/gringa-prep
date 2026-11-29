import type { Content } from "@/lib/content";
import { localize } from "@/lib/content/localize";
import type { Lang } from "@/lib/content/schema";
import type { MockResultRow } from "@/lib/db";
import { gradeWritten } from "@/lib/grading/written";
import { Rating } from "@/lib/srs";
import type { MockPlan } from "./mock";

/** Nota 0–1 de uma resposta que não é escrita (quiz, SQL, review, código), a partir da avaliação. */
export const scoreFromRating = (rating: number) => (rating >= Rating.Easy ? 1 : rating === Rating.Good ? 0.75 : rating === Rating.Hard ? 0.4 : 0);

export interface StageReport {
  id: string;
  title: string;
  answered: number;
  total: number;
  /** 0–1, média das respostas dadas; null se nenhuma. */
  score: number | null;
  overTime: number;
}

export interface MockReport {
  score: number | null;
  stages: StageReport[];
  /** Pontos da rubrica que faltaram, por pergunta. */
  missed: { itemId: string; title: string; points: string[] }[];
  /** Dicas repetidas (muletas, STAR, idioma, tamanho), com quantas vezes apareceram. */
  tips: { text: string; count: number }[];
  /** Perguntas a rever (nota < 60%), da pior para a melhor. */
  weakest: { itemId: string; title: string; score: number }[];
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/** Relatório de uma simulação. Puro: recorrige as respostas escritas para saber o que faltou. */
export function buildReport(plan: MockPlan, results: MockResultRow[], content: Content, lang: Lang): MockReport {
  const byId = new Map(results.map((r) => [r.itemId, r]));
  const stages: StageReport[] = plan.stages
    .filter((s) => s.items.length)
    .map((s) => {
      const rs = s.items.map((id) => byId.get(id)).filter((r): r is MockResultRow => !!r);
      return {
        id: s.id,
        title: s.text[lang].title,
        answered: rs.length,
        total: s.items.length,
        score: avg(rs.map((r) => r.score)),
        overTime: rs.filter((r) => r.durationSec > s.timePerQuestionSec).length,
      };
    });

  const missed: MockReport["missed"] = [];
  const tipCount = new Map<string, number>();
  for (const r of results) {
    const it = content.itemById.get(r.itemId);
    if (it?.type !== "exercise") continue;
    const ex = localize(it.exercise, lang);
    if ((ex.kind === "concept" || ex.kind === "behavioral") && r.answer) {
      const g = gradeWritten({ answer: r.answer, rubric: ex.rubric, rubricKeys: ex.rubricKeys ?? [], kind: ex.kind, lang: plan.stages.find((s) => s.id === r.stage)?.lang ?? "en" });
      const points = ex.rubric.filter((_, i) => !g.covered[i]);
      if (points.length) missed.push({ itemId: r.itemId, title: ex.title, points });
      for (const tip of g.tips) if (tip.kind !== "missing") tipCount.set(tip.kind, (tipCount.get(tip.kind) ?? 0) + 1);
    }
  }
  const TIP_TEXT: Record<string, [string, string]> = {
    length: ["Adjust the length: too short doesn't convince, too long loses the interviewer (1–2 min).", "Ajusta o tamanho: respostas curtas demais não convencem, longas demais perdem o entrevistador (1–2 min)."],
    filler: ["Cut the fillers (\"I think\", \"basically\"): say it directly.", "Corta as muletas (\"I think\", \"basically\", \"tipo\"): afirma direto."],
    language: ["Some answers in the English part came out in Portuguese — practise them in English, even simply.", "Algumas respostas da parte em inglês saíram em português — treina-as em inglês, mesmo simples."],
    example: ["Add a concrete example from your projects to technical answers.", "Junta um exemplo concreto dos teus projetos às respostas técnicas."],
    star: ["In stories, follow STAR: context → what **you** did → result with a number.", "Nas histórias, segue STAR: contexto → o que **tu** fizeste → resultado com um número."],
  };
  const tips = [...tipCount].map(([k, count]) => ({ text: TIP_TEXT[k]?.[lang === "pt" ? 1 : 0] ?? k, count })).sort((a, b) => b.count - a.count);

  const weakest = results
    .filter((r) => r.score < 0.6)
    .sort((a, b) => a.score - b.score)
    .map((r) => {
      const it = content.itemById.get(r.itemId);
      return { itemId: r.itemId, title: it?.type === "exercise" ? localize(it.exercise, lang).title : r.itemId, score: r.score };
    });

  return { score: avg(results.map((r) => r.score)), stages, missed, tips, weakest };
}
