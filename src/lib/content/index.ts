import { rawContent } from "@content/index";
import { checkScenes } from "./check-scenes";
import { exerciseSchema, termSchema, topicSchema, type Exercise, type StudyItem, type Term, type Topic } from "./schema";

export { checkScenes };

export interface Content {
  topics: Topic[];
  exercises: Exercise[];
  terms: Term[];
  topicBySlug: Map<string, Topic>;
  itemById: Map<string, StudyItem>;
}

/** Valida e indexa o conteúdo. Lança um erro legível se algo estiver inválido. */
export function buildContent(raw = rawContent): Content {
  const errors: string[] = [];
  const topics = raw.topics.map((t) => topicSchema.parse(t));
  const topicBySlug = new Map(topics.map((t) => [t.slug, t]));

  const exercises: Exercise[] = [];
  for (const e of raw.exercises) {
    const r = exerciseSchema.safeParse(e);
    if (!r.success) {
      errors.push(`exercise "${(e as { id?: string }).id}": ${r.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
      continue;
    }
    const ex = r.data;
    if (!topicBySlug.has(ex.topic)) errors.push(`exercise "${ex.id}": unknown topic "${ex.topic}"`);
    if (ex.kind === "quiz" && ex.answerIndex >= ex.options.length) errors.push(`exercise "${ex.id}": answerIndex out of range`);
    if (ex.kind === "lesson") errors.push(...checkScenes(ex.reel, `lesson "${ex.id}" reel`));
    if (ex.kind === "review") {
      const lines = ex.code.split("\n").length;
      if (ex.issues.some((i) => i.line > lines)) errors.push(`exercise "${ex.id}": issue line out of range`);
      if (ex.pt.issues.length !== ex.issues.length) errors.push(`exercise "${ex.id}": pt.issues has ${ex.pt.issues.length}, en has ${ex.issues.length}`);
      if (new Set(ex.issues.map((i) => i.line)).size !== ex.issues.length) errors.push(`exercise "${ex.id}": two issues on the same line`);
      const codeLines = ex.code.split("\n");
      const issueLines = new Set(ex.issues.map((i) => i.line));
      for (const iss of ex.issues) {
        if (iss.fix === undefined) errors.push(`exercise "${ex.id}": issue on line ${iss.line} has no fix`);
        else if (iss.fix === codeLines.slice(iss.line - 1, iss.line - 1 + iss.fixSpan).join("\n")) errors.push(`exercise "${ex.id}": fix for line ${iss.line} is the same as the original`);
        if (iss.line - 1 + iss.fixSpan > codeLines.length) errors.push(`exercise "${ex.id}": fix span on line ${iss.line} goes past the end`);
        for (let l = iss.line + 1; l < iss.line + iss.fixSpan; l++) if (issueLines.has(l)) errors.push(`exercise "${ex.id}": fix span on line ${iss.line} overlaps the issue on line ${l}`);
      }
    }
    if ((ex.kind === "concept" || ex.kind === "behavioral") && ex.rubricKeys?.length !== ex.rubric.length)
      errors.push(`exercise "${ex.id}": rubricKeys has ${ex.rubricKeys?.length ?? "no"} entries, rubric has ${ex.rubric.length}`);
    exercises.push(ex);
  }

  const terms: Term[] = [];
  for (const t of raw.terms) {
    const r = termSchema.safeParse(t);
    if (!r.success) {
      errors.push(`term "${t.id}": ${r.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
      continue;
    }
    if (!topicBySlug.has(r.data.topic)) errors.push(`term "${r.data.id}": unknown topic "${r.data.topic}"`);
    terms.push(r.data);
  }

  const itemById = new Map<string, StudyItem>();
  for (const exercise of exercises) {
    if (itemById.has(exercise.id)) errors.push(`duplicate id "${exercise.id}"`);
    itemById.set(exercise.id, { type: "exercise", id: exercise.id, exercise });
  }
  for (const term of terms) {
    if (itemById.has(term.id)) errors.push(`duplicate id "${term.id}"`);
    itemById.set(term.id, { type: "term", id: term.id, term });
  }

  if (errors.length) throw new Error(`Invalid content:\n- ${errors.join("\n- ")}`);
  return { topics, exercises, terms, topicBySlug, itemById };
}

let cached: Content | undefined;
export function getContent(): Content {
  return (cached ??= buildContent());
}
