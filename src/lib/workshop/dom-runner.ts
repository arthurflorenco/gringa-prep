import * as React from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { transform } from "sucrase";
import { AssertionError, expect } from "@/lib/runner/harness";
import { cssValue, parseCss } from "./css";

/**
 * Corre os testes das trilhas HTML e React no documento atual (browser ou jsdom nos testes).
 * HTML: o código é só lido com DOMParser (nunca executado). React: o código é do próprio
 * utilizador e corre aqui, como num playground.
 */

export interface StepTestResult {
  name: string;
  passed: boolean;
  error?: string;
}
export interface StepRunResult {
  ok: boolean;
  results: StepTestResult[];
  fatal?: string;
  logs: string[];
}

interface NamedTest {
  name: string;
  code: string;
}

const errorText = (e: unknown) => (e instanceof AssertionError ? e.message : `${(e as Error)?.name ?? "Error"}: ${(e as Error)?.message ?? String(e)}`);
const clean = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();

async function runAll(fns: Array<() => unknown>, tests: NamedTest[], logs: string[], after?: () => void): Promise<StepRunResult> {
  const results: StepTestResult[] = [];
  for (let i = 0; i < tests.length; i++) {
    try {
      await fns[i]();
      results.push({ name: tests[i].name, passed: true });
    } catch (e) {
      results.push({ name: tests[i].name, passed: false, error: errorText(e) });
    } finally {
      after?.();
    }
  }
  return { ok: results.every((r) => r.passed), results, logs };
}

/* ───────────── HTML & CSS ───────────── */

export function htmlHelpers(code: string) {
  const doc = new DOMParser().parseFromString(code, "text/html");
  const rules = parseCss([...doc.querySelectorAll("style")].map((s) => s.textContent ?? "").join("\n"));
  return {
    doc,
    $: (sel: string) => doc.querySelector(sel),
    $$: (sel: string) => [...doc.querySelectorAll(sel)],
    text: (sel: string) => clean(doc.querySelector(sel)?.textContent),
    css: (selector: string, prop: string, media?: string) => cssValue(rules, selector, prop, media),
    source: code,
    expect,
  };
}

export async function runHtmlStep(code: string, tests: NamedTest[]): Promise<StepRunResult> {
  const h = htmlHelpers(code);
  const names = Object.keys(h);
  let fns: Array<() => unknown>;
  try {
    fns = tests.map((t) => new Function(...names, `return (async () => {\n${t.code}\n})();`).bind(null, ...Object.values(h)) as () => unknown);
  } catch (e) {
    return { ok: false, results: [], fatal: `Test error: ${errorText(e)}`, logs: [] };
  }
  return runAll(fns, tests, []);
}

/* ───────────── TypeScript + React ───────────── */

export const compileTsx = (source: string) =>
  transform(source, { transforms: ["typescript", "jsx", "imports"], jsxRuntime: "classic", production: true, disableESTransforms: true }).code;

const modules: Record<string, unknown> = { react: React };
const fakeRequire = (name: string) => {
  if (name in modules) return modules[name];
  throw new Error(`Only "react" can be imported here (got "${name}")`);
};

/** Avalia o código e devolve os exports (ex.: `App`). Lança em erro de compilação/execução. */
export function evalModule(source: string, logs: string[] = []): Record<string, unknown> {
  const mod = { exports: {} as Record<string, unknown> };
  const log = (...a: unknown[]) => logs.push(a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" "));
  new Function("require", "exports", "module", "React", "console", compileTsx(source))(fakeRequire, mod.exports, mod, React, { log, info: log, warn: log, error: log });
  return mod.exports;
}

/** Mostra o `App` exportado num contentor (preview). Devolve a função de limpeza. */
export function renderPreview(source: string, container: HTMLElement, onError: (msg: string) => void): () => void {
  let root: Root | null = null;
  try {
    const App = evalModule(source).App as React.ComponentType | undefined;
    if (typeof App !== "function") {
      onError("Exporta um componente chamado App (export function App() { … }).");
      return () => {};
    }
    root = createRoot(container, { onUncaughtError: (e) => onError(errorText(e)) });
    root.render(React.createElement(App));
  } catch (e) {
    onError(errorText(e));
  }
  return () => root?.unmount();
}

export async function runReactStep(code: string, tests: NamedTest[]): Promise<StepRunResult> {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const logs: string[] = [];
  const log = (...a: unknown[]) => logs.push(a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" "));
  const mounted: { root: Root; el: HTMLElement }[] = [];
  let current: HTMLElement | null = null;

  const helpers = {
    render: async (element: React.ReactElement) => {
      const el = document.createElement("div");
      document.body.appendChild(el);
      const root = createRoot(el);
      mounted.push({ root, el });
      current = el;
      await act(async () => root.render(element));
      return el;
    },
    click: async (el: Element | null) => {
      if (!el) throw new AssertionError("Element to click was not found");
      await act(async () => void el.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    },
    typeInto: async (el: Element | null, value: string) => {
      if (!el) throw new AssertionError("Input to type into was not found");
      const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      await act(async () => {
        Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(el, value);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      });
    },
    /** Espera `ms` dentro de `act` (para timers e promises atualizarem o estado). */
    wait: (ms: number) => act(async () => void (await new Promise((r) => setTimeout(r, ms)))),
    sleep: (ms: number) => new Promise<void>((r) => setTimeout(r, ms)),
    $: (sel: string) => (current ?? document).querySelector(sel),
    $$: (sel: string) => [...(current ?? document).querySelectorAll(sel)],
    text: (sel?: string) => clean(sel ? (current ?? document).querySelector(sel)?.textContent : current?.textContent),
    source: code,
    expect,
    React,
    console: { log, info: log, warn: log, error: log },
  };
  const cleanup = () => {
    for (const m of mounted.splice(0)) {
      act(() => m.root.unmount());
      m.el.remove();
    }
    current = null;
  };

  let fns: Array<() => unknown>;
  try {
    const bodies = tests.map((t, i) => `async function __test_${i}() {\n${t.code}\n}`).join("\n");
    const program = compileTsx(`${code}\n;\n${bodies}\nreturn [${tests.map((_, i) => `__test_${i}`).join(", ")}];`);
    const names = ["require", "exports", "module", ...Object.keys(helpers)];
    const mod = { exports: {} };
    fns = new Function(...names, `return (function () {\n${program}\n})();`)(fakeRequire, mod.exports, mod, ...Object.values(helpers));
  } catch (e) {
    return { ok: false, results: [], fatal: errorText(e), logs };
  }
  return runAll(fns, tests, logs, cleanup);
}
