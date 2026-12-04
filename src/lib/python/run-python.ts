import type { CodeTest } from "@/lib/content/schema";
import type { RunResult } from "@/lib/runner/harness";
import { HARNESS, parseRun, testsJson } from "./engine";

/**
 * Cliente do worker de Python (public/pyodide/worker.mjs, um worker de módulo fora do bundler).
 * O 1º uso descarrega o Pyodide (~13 MB, servido pela própria app e depois em cache do browser);
 * se o código passar do tempo (loop infinito), o worker é terminado e recriado na próxima vez.
 */
let worker: Worker | null = null;
let loaded = false;
let seq = 0;

export const pythonLoaded = () => loaded;

export function runPythonInWorker(source: string, tests: CodeTest[], timeoutMs = 5000): Promise<RunResult> {
  worker ??= new Worker("/pyodide/worker.mjs", { type: "module" });
  const w = worker;
  const id = ++seq;
  const limit = loaded ? timeoutMs : timeoutMs + 30000;
  const started = Date.now();
  const fail = (fatal: string): RunResult => ({ ok: false, results: [], logs: [], fatal, durationMs: Date.now() - started });
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      w.terminate();
      if (worker === w) worker = null;
      loaded = false;
      resolve(fail(`Execution stopped after ${Math.round(limit / 1000)}s — infinite loop?`));
    }, limit);
    const onMsg = (e: MessageEvent<{ id: number; raw?: string; error?: string; durationMs: number }>) => {
      if (e.data.id !== id) return;
      clearTimeout(timer);
      w.removeEventListener("message", onMsg);
      if (e.data.raw === undefined) return resolve(fail(e.data.error ?? "Python failed to start"));
      loaded = true;
      resolve(parseRun(e.data.raw, e.data.durationMs));
    };
    w.addEventListener("message", onMsg);
    w.postMessage({ id, source, tests: testsJson(tests), harness: HARNESS });
  });
}
