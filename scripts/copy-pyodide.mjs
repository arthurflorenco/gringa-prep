// Copia o runtime do Pyodide (node_modules/pyodide) para public/pyodide, servido pela própria app.
// Corre sozinho antes de `dev`/`build` e depois de `npm install`. public/pyodide está no .gitignore.
import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "node_modules", "pyodide");
const out = join(root, "public", "pyodide");
const files = ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"];

if (!existsSync(src)) {
  console.warn("[pyodide] node_modules/pyodide not found — run npm install");
  process.exit(0);
}
mkdirSync(out, { recursive: true });
for (const f of files) {
  const from = join(src, f);
  const to = join(out, f);
  if (existsSync(to) && statSync(to).size === statSync(from).size) continue;
  copyFileSync(from, to);
}
copyFileSync(join(root, "scripts", "python-worker.mjs"), join(out, "worker.mjs"));
console.log("[pyodide] runtime ready in public/pyodide");
