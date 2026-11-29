/**
 * Parser de CSS mínimo para os testes da Oficina (não depende de layout nem do browser):
 * regras com seletores e declarações, incluindo as que estão dentro de @media.
 */
export interface CssRule {
  selectors: string[];
  decls: Record<string, string>;
  /** Condição do @media que contém a regra (ex.: "(max-width: 600px)"), ou null. */
  media: string | null;
}

const norm = (s: string) => s.trim().replace(/\s+/g, " ").replace(/\s*([>+~,])\s*/g, "$1");

function matchingBrace(text: string, open: number): number {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}" && --depth === 0) return i;
  }
  return text.length;
}

export function parseCss(input: string, media: string | null = null): CssRule[] {
  const text = input.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules: CssRule[] = [];
  let i = 0;
  while (i < text.length) {
    const open = text.indexOf("{", i);
    if (open < 0) break;
    const prelude = text.slice(i, open).trim();
    const close = matchingBrace(text, open);
    const body = text.slice(open + 1, close);
    if (prelude.startsWith("@media")) rules.push(...parseCss(body, prelude.replace(/^@media\s*/, "").trim()));
    else if (!prelude.startsWith("@")) {
      const decls: Record<string, string> = {};
      for (const d of body.split(";")) {
        const c = d.indexOf(":");
        if (c > 0) decls[d.slice(0, c).trim().toLowerCase()] = d.slice(c + 1).trim().replace(/\s*!important$/, "");
      }
      rules.push({ selectors: prelude.split(",").map(norm), decls, media });
    }
    i = close + 1;
  }
  return rules;
}

/**
 * Valor declarado de `prop` para exatamente `selector` (a última regra ganha).
 * `media`: só regras dentro de um @media cuja condição contém este texto; sem `media`, só regras fora de @media.
 */
export function cssValue(rules: CssRule[], selector: string, prop: string, media?: string): string | undefined {
  const sel = norm(selector);
  const want = media ? norm(media).replace(/\s/g, "") : null;
  let out: string | undefined;
  for (const r of rules) {
    const inMedia = r.media ? norm(r.media).replace(/\s/g, "") : null;
    if (want ? !inMedia?.includes(want) : inMedia) continue;
    if (r.selectors.includes(sel) && r.decls[prop] !== undefined) out = r.decls[prop];
  }
  return out;
}
