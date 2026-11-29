import { buildContent } from "../src/lib/content";
import { localize } from "../src/lib/content/localize";
import { LANGS, type Lesson } from "../src/lib/content/schema";
import { clipFor } from "../src/lib/reel-audio";
import { pronunciationScripts } from "../src/lib/speech";
import { checkJobPacks } from "../src/lib/jobs";
import { buildWorkshop } from "../src/lib/workshop";
import { localizeScenes } from "../src/lib/content/localize";
import { askScripts, interviewerScripts } from "../src/lib/jobs/mock";

const c = buildContent();
const byKind = c.exercises.reduce<Record<string, number>>((acc, e) => ((acc[e.kind] = (acc[e.kind] ?? 0) + 1), acc), {});
const { packs, errors } = checkJobPacks(c);
if (errors.length) {
  console.error(`✗ job packs inválidos:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
const ws = buildWorkshop();
if (ws.errors.length) {
  console.error(`✗ oficina inválida:\n- ${ws.errors.join("\n- ")}`);
  process.exit(1);
}
const thin = c.topics.filter((t) => t.interviewWeight === 3 && c.exercises.filter((e) => e.topic === t.slug).length < 12);
if (thin.length) {
  console.error(`✗ temas "muito cobrados" com menos de 12 itens: ${thin.map((t) => t.slug).join(", ")}`);
  process.exit(1);
}
console.log(`✓ content ok — ${c.topics.length} topics, ${c.exercises.length} exercises ${JSON.stringify(byKind)}, ${c.terms.length} terms, ${packs.length} job packs, ${ws.projects.length} projetos na oficina (${ws.projects.reduce((n, p) => n + p.steps.length, 0)} passos)`);

/* Narração: só avisa (o CI não tem Kokoro). Sem clip, o reel usa a voz do browser. */
const missing: string[] = [];
for (const l of c.exercises.filter((e): e is Lesson => e.kind === "lesson"))
  for (const lang of LANGS)
    localize(l, lang).reel.forEach((s, i) => {
      for (const text of "why" in s ? [s.say, s.why] : [s.say]) if (!clipFor(lang, text)) missing.push(`${l.id}[${i}] ${lang}`);
    });
for (const s of [...pronunciationScripts(c), ...askScripts(packs)]) if (!clipFor("en", s)) missing.push(`pronúncia: "${s.slice(0, 30)}…"`);
for (const p of ws.projects)
  p.steps.forEach((st, i) => {
    for (const lang of LANGS)
      for (const sc of localizeScenes(st.video, lang)) for (const text of "why" in sc ? [sc.say, sc.why] : [sc.say]) if (!clipFor(lang, text)) missing.push(`${p.id} #${i + 1} ${lang}`);
  });
for (const { lang, text } of interviewerScripts(c, packs)) if (!clipFor(lang, text)) missing.push(`entrevistador ${lang}: "${text.slice(0, 30)}…"`);
if (missing.length) console.warn(`⚠ ${missing.length} reel clips sem áudio (corre \`npm run reel:audio\`): ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? "…" : ""}`);
