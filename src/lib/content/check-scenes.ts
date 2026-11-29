import { splitBeats } from "@/lib/reel-audio";
import { beatsProblem } from "@/lib/reel";
import type { ReelScene } from "./schema";

/** O PT de cada cena tem de ter o mesmo nº de passos/itens/opções/beats que o EN. */
export function checkScenes(scenes: ReelScene[], where: string): string[] {
  const errs: string[] = [];
  scenes.forEach((sc, i) => {
    const at = `${where}[${i}]`;
    const same = (a: unknown[], b: unknown[], what: string) => a.length !== b.length && errs.push(`${at}: pt.${what} has ${b.length} items, en has ${a.length}`);
    if (sc.type === "flow") same(sc.steps, sc.pt.steps, "steps");
    if (sc.type === "list") same(sc.items, sc.pt.items, "items");
    if (sc.type === "compare") {
      same(sc.left.items, sc.pt.left.items, "left.items");
      same(sc.right.items, sc.pt.right.items, "right.items");
    }
    if (sc.type === "quiz") {
      same(sc.options, sc.pt.options, "options");
      if (sc.answerIndex >= sc.options.length) errs.push(`${at}: answerIndex out of range`);
    }
    if (sc.type === "visual") same(sc.labels, sc.pt.labels, "labels");
    if (sc.type === "order") same(sc.items, sc.pt.items, "items");
    if (sc.type === "reveal") same(sc.cards, sc.pt.cards, "cards");
    if (sc.type === "fill") {
      for (const [code, where] of [[sc.code, "code"], [sc.pt.code, "pt.code"]] as const)
        if (code !== undefined && code.split("___").length !== 2) errs.push(`${at}: ${where} must have exactly one ___`);
      if (sc.answerIndex >= sc.choices.length) errs.push(`${at}: answerIndex out of range`);
    }
    if (splitBeats(sc.say).length !== splitBeats(sc.pt.say).length) errs.push(`${at}: pt.say has a different number of | beats`);
    const bp = beatsProblem(sc);
    if (bp) errs.push(`${at}: ${bp}`);
    if (sc.type === "code") {
      const lines = sc.code.split("\n").length;
      if (sc.highlight.some((h) => h > lines)) errs.push(`${at}: highlight line out of range`);
      if (sc.pt.code && sc.pt.code.split("\n").length !== lines) errs.push(`${at}: pt.code has a different number of lines`);
    }
  });
  return errs;
}
