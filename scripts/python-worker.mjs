// Worker de módulo para o Python (copiado para public/pyodide/worker.mjs por copy-pyodide.mjs).
// Fica fora do bundler de propósito: o Pyodide só arranca em workers de módulo, e o worker
// gerado pelo Turbopack é clássico. Recebe o harness (src/lib/python/engine.ts) na 1ª mensagem.
import { loadPyodide } from "./pyodide.mjs";

let py = null;
let harnessLoaded = false;

self.onmessage = async (e) => {
  const { id, source, tests, harness } = e.data;
  const started = Date.now();
  try {
    py ??= loadPyodide({ indexURL: new URL("./", import.meta.url).href });
    const p = await py;
    if (!harnessLoaded) {
      p.runPython(harness);
      harnessLoaded = true;
    }
    const fn = p.globals.get("__gp_run");
    const raw = fn(source, tests);
    fn.destroy?.();
    self.postMessage({ id, raw, durationMs: Date.now() - started });
  } catch (err) {
    self.postMessage({ id, error: err instanceof Error ? err.message : String(err), durationMs: Date.now() - started });
  }
};
