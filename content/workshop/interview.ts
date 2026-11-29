import type { WorkshopProjectInput } from "@/lib/workshop/schema";
import { withVideos, type ProjectDraft, step, upTo } from "./_helpers";
import { videos } from "./videos-interview";

/*
 * Funções que se pedem em entrevistas lá fora (frontend / full-stack júnior-mid), escritas de raiz.
 * Cada passo acrescenta uma função; os testes chamam-nas pelo nome.
 */

/* ───────────── Utilitários de raiz ───────────── */

const utils = [
  `function once(fn) {\n  let called = false;\n  let result;\n  return (...args) => {\n    if (!called) {\n      called = true;\n      result = fn(...args);\n    }\n    return result;\n  };\n}`,
  `function memoize(fn) {\n  const cache = new Map();\n  return (...args) => {\n    const key = JSON.stringify(args);\n    if (!cache.has(key)) cache.set(key, fn(...args));\n    return cache.get(key);\n  };\n}`,
  `function debounce(fn, ms) {\n  let timer;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), ms);\n  };\n}`,
  `function throttle(fn, ms) {\n  let last = 0;\n  return (...args) => {\n    const now = Date.now();\n    if (now - last >= ms) {\n      last = now;\n      fn(...args);\n    }\n  };\n}`,
  `function curry(fn) {\n  return function curried(...args) {\n    if (args.length >= fn.length) return fn(...args);\n    return (...more) => curried(...args, ...more);\n  };\n}`,
  `function pipe(...fns) {\n  return (x) => fns.reduce((acc, f) => f(acc), x);\n}\n\nfunction compose(...fns) {\n  return (x) => fns.reduceRight((acc, f) => f(acc), x);\n}`,
  `function deepClone(value) {\n  if (value === null || typeof value !== "object") return value;\n  if (value instanceof Date) return new Date(value.getTime());\n  if (Array.isArray(value)) return value.map(deepClone);\n  const out = {};\n  for (const key of Object.keys(value)) out[key] = deepClone(value[key]);\n  return out;\n}`,
  `function flatten(arr, depth = Infinity) {\n  return arr.reduce((acc, item) => {\n    if (Array.isArray(item) && depth > 0) return acc.concat(flatten(item, depth - 1));\n    return acc.concat([item]);\n  }, []);\n}`,
  `function groupBy(items, keyFn) {\n  const groups = {};\n  for (const item of items) {\n    const key = String(keyFn(item));\n    (groups[key] ??= []).push(item);\n  }\n  return groups;\n}`,
];

const utilities: ProjectDraft = {
  id: "interview-utilities",
  track: "interview",
  icon: "🧰",
  title: "Build your own utility library",
  description: "The \"implement lodash\" round: once, memoize, debounce, throttle, curry, pipe/compose, deepClone, flatten and groupBy — closures, timers and recursion.",
  start: "// Your own mini lodash. Each step adds one function.\n",
  pt: {
    title: "Cria a tua própria biblioteca de utilitários",
    description: "A ronda \"implementa o lodash\": once, memoize, debounce, throttle, curry, pipe/compose, deepClone, flatten e groupBy — closures, timers e recursão.",
  },
  steps: [
    step(
      "Write `once(fn)`: it returns a new function that calls `fn` **only the first time**. Later calls return the first result without calling `fn` again.",
      "Escreve `once(fn)`: devolve uma função nova que chama `fn` **só da primeira vez**. As chamadas seguintes devolvem o primeiro resultado sem voltar a chamar `fn`.",
      upTo(utils, 1),
      [
        ["Calls fn only once", "Chama fn só uma vez", `let n = 0; const f = once(() => ++n); f(); f(); f(); expect(n).toBe(1);`],
        ["Returns the first result every time", "Devolve sempre o primeiro resultado", `const add = once((a, b) => a + b); expect(add(1, 2)).toBe(3); expect(add(5, 5)).toBe(3);`],
      ],
      [["Keep `called` and `result` in the outer function — the returned function closes over them."], ["Guarda `called` e `result` na função de fora — a função devolvida fecha sobre elas (closure)."]],
    ),
    step(
      "Write `memoize(fn)`: cache results by arguments so the same call never runs twice. Use a `Map` and `JSON.stringify(args)` as the key.",
      "Escreve `memoize(fn)`: guarda os resultados pelos argumentos, para a mesma chamada nunca correr duas vezes. Usa um `Map` e `JSON.stringify(args)` como chave.",
      upTo(utils, 2),
      [
        ["Same args → computed once", "Mesmos args → calcula uma vez", `let n = 0; const sq = memoize((x) => (n++, x * x)); expect(sq(4)).toBe(16); expect(sq(4)).toBe(16); expect(n).toBe(1);`],
        ["Different args are cached separately", "Args diferentes ficam em cache à parte", `let n = 0; const add = memoize((a, b) => (n++, a + b)); add(1, 2); add(2, 1); add(1, 2); expect(n).toBe(2);`],
      ],
    ),
    step(
      "Write `debounce(fn, ms)`: calls `fn` only after `ms` milliseconds **without new calls**, with the latest arguments. Think search box: wait until the user stops typing.",
      "Escreve `debounce(fn, ms)`: chama `fn` só depois de `ms` milissegundos **sem novas chamadas**, com os últimos argumentos. Pensa numa caixa de pesquisa: espera que o utilizador pare de escrever.",
      upTo(utils, 3),
      [
        ["Waits for the pause", "Espera pela pausa", `const calls = []; const d = debounce((x) => calls.push(x), 30); d(1); d(2); d(3); expect(calls).toEqual([]); await sleep(60); expect(calls).toEqual([3]);`],
        ["Each burst calls once", "Cada rajada chama uma vez", `const calls = []; const d = debounce((x) => calls.push(x), 20); d("a"); await sleep(40); d("b"); d("c"); await sleep(40); expect(calls).toEqual(["a", "c"]);`],
      ],
      [["`clearTimeout(timer)` then `timer = setTimeout(...)` on every call."], ["Em cada chamada: `clearTimeout(timer)` e depois `timer = setTimeout(...)`."]],
    ),
    step(
      "Write `throttle(fn, ms)`: calls `fn` **at most once every `ms`** (the first call goes through right away, the rest in that window are ignored). Think scroll or resize handlers.",
      "Escreve `throttle(fn, ms)`: chama `fn` **no máximo uma vez a cada `ms`** (a primeira chamada passa logo, as outras nessa janela são ignoradas). Pensa em handlers de scroll ou resize.",
      upTo(utils, 4),
      [
        ["First call runs immediately", "A primeira chamada corre logo", `let n = 0; const t = throttle(() => n++, 50); t(); expect(n).toBe(1);`],
        ["Calls inside the window are dropped", "Chamadas dentro da janela são ignoradas", `let n = 0; const t = throttle(() => n++, 50); t(); t(); t(); expect(n).toBe(1); await sleep(70); t(); expect(n).toBe(2);`],
      ],
    ),
    step(
      "Write `curry(fn)`: lets you pass arguments one (or more) at a time until `fn` has all of them. `fn.length` tells you how many it expects.",
      "Escreve `curry(fn)`: deixa passar os argumentos um (ou mais) de cada vez até `fn` ter todos. O `fn.length` diz quantos espera.",
      upTo(utils, 5),
      [
        ["One at a time", "Um de cada vez", `const c = curry((a, b, c) => a + b + c); expect(c(1)(2)(3)).toBe(6);`],
        ["Several at a time", "Vários de cada vez", `const c = curry((a, b, c) => a + b + c); expect(c(1, 2)(3)).toBe(6); expect(c(1)(2, 3)).toBe(6); expect(c(1, 2, 3)).toBe(6);`],
      ],
      [["Return a function that collects args; when you have `fn.length`, call `fn`."], ["Devolve uma função que junta args; quando tiveres `fn.length`, chama `fn`."]],
    ),
    step(
      "Write `pipe(...fns)` (left to right) and `compose(...fns)` (right to left). `pipe(f, g)(x)` is `g(f(x))`. With no functions, return the input unchanged.",
      "Escreve `pipe(...fns)` (da esquerda para a direita) e `compose(...fns)` (da direita para a esquerda). `pipe(f, g)(x)` é `g(f(x))`. Sem funções, devolve a entrada sem mudar.",
      upTo(utils, 6),
      [
        ["pipe goes left to right", "pipe vai da esquerda para a direita", `expect(pipe((x) => x + 1, (x) => x * 2)(3)).toBe(8);`],
        ["compose goes right to left", "compose vai da direita para a esquerda", `expect(compose((x) => x + 1, (x) => x * 2)(3)).toBe(7);`],
        ["No functions → identity", "Sem funções → identidade", `expect(pipe()(5)).toBe(5);`],
      ],
    ),
    step(
      "Write `deepClone(value)` for plain objects, arrays, `Date` and primitives. Changing the copy must never change the original. (Bonus talk: `structuredClone` exists today.)",
      "Escreve `deepClone(value)` para objetos simples, arrays, `Date` e primitivos. Mudar a cópia nunca pode mudar o original. (Para a conversa: hoje existe o `structuredClone`.)",
      upTo(utils, 7),
      [
        ["Nested objects are independent", "Objetos aninhados ficam independentes", `const a = { user: { name: "Ana", tags: ["x"] } }; const b = deepClone(a); b.user.name = "Bia"; b.user.tags.push("y"); expect(a.user.name).toBe("Ana"); expect(a.user.tags).toEqual(["x"]);`],
        ["Dates are copied, not shared", "As datas são copiadas, não partilhadas", `const d = new Date(2020, 0, 1); const c = deepClone({ d }).d; expect(c instanceof Date).toBe(true); expect(c === d).toBe(false); expect(c.getTime()).toBe(d.getTime());`],
        ["Primitives come back as they are", "Os primitivos voltam como estão", `expect(deepClone(5)).toBe(5); expect(deepClone(null)).toBe(null); expect(deepClone("hi")).toBe("hi");`],
      ],
      [["Recursion: clone each key; arrays with `map(deepClone)`."], ["Recursão: clona cada chave; arrays com `map(deepClone)`."]],
    ),
    step(
      "Write `flatten(arr, depth = Infinity)` without using `Array.prototype.flat`. `flatten([1, [2, [3]]], 1)` is `[1, 2, [3]]`.",
      "Escreve `flatten(arr, depth = Infinity)` sem usar `Array.prototype.flat`. `flatten([1, [2, [3]]], 1)` dá `[1, 2, [3]]`.",
      upTo(utils, 8),
      [
        ["Flattens everything by default", "Achata tudo por omissão", `expect(flatten([1, [2, [3, [4]]]])).toEqual([1, 2, 3, 4]);`],
        ["Respects the depth", "Respeita a profundidade", `expect(flatten([1, [2, [3, [4]]]], 1)).toEqual([1, 2, [3, [4]]]);`],
        ["Doesn't use .flat()", "Não usa .flat()", `expect(/\\.flat\\(/.test(flatten.toString())).toBe(false);`],
      ],
    ),
    step(
      "Last one: `groupBy(items, keyFn)` returns an object where each key is `String(keyFn(item))` and each value is the array of items with that key. 🎉",
      "Último: `groupBy(items, keyFn)` devolve um objeto em que cada chave é `String(keyFn(item))` e cada valor é o array dos itens com essa chave. 🎉",
      upTo(utils, 9),
      [
        ["Groups by the key function", "Agrupa pela função de chave", `expect(groupBy(["one", "two", "three"], (s) => s.length)).toEqual({ 3: ["one", "two"], 5: ["three"] });`],
        ["Empty input → empty object", "Entrada vazia → objeto vazio", `expect(groupBy([], (x) => x)).toEqual({});`],
      ],
    ),
  ],
};

/* ───────────── Promises por dentro ───────────── */

const prom = [
  `function sleep(ms) {\n  return new Promise((resolve) => setTimeout(resolve, ms));\n}`,
  `function withTimeout(promise, ms) {\n  return new Promise((resolve, reject) => {\n    const timer = setTimeout(() => reject(new Error("Timeout")), ms);\n    promise.then(\n      (value) => { clearTimeout(timer); resolve(value); },\n      (err) => { clearTimeout(timer); reject(err); },\n    );\n  });\n}`,
  `function promiseAll(items) {\n  return new Promise((resolve, reject) => {\n    const results = [];\n    let pending = items.length;\n    if (pending === 0) return resolve([]);\n    items.forEach((item, i) => {\n      Promise.resolve(item).then((value) => {\n        results[i] = value;\n        if (--pending === 0) resolve(results);\n      }, reject);\n    });\n  });\n}`,
  `function promiseAllSettled(items) {\n  return promiseAll(\n    items.map((item) =>\n      Promise.resolve(item).then(\n        (value) => ({ status: "fulfilled", value }),\n        (reason) => ({ status: "rejected", reason }),\n      ),\n    ),\n  );\n}`,
  `async function retry(fn, { retries = 3, delay = 100 } = {}) {\n  for (let attempt = 0; ; attempt++) {\n    try {\n      return await fn();\n    } catch (err) {\n      if (attempt >= retries) throw err;\n      await sleep(delay * 2 ** attempt);\n    }\n  }\n}`,
  `async function mapLimit(items, limit, fn) {\n  const results = new Array(items.length);\n  let next = 0;\n  async function worker() {\n    while (next < items.length) {\n      const i = next++;\n      results[i] = await fn(items[i], i);\n    }\n  }\n  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));\n  return results;\n}`,
  `function createRateLimiter(limit, windowMs) {\n  let hits = [];\n  return {\n    tryAcquire() {\n      const now = Date.now();\n      hits = hits.filter((t) => now - t < windowMs);\n      if (hits.length >= limit) return false;\n      hits.push(now);\n      return true;\n    },\n  };\n}`,
];

const promises: ProjectDraft = {
  id: "interview-promises",
  track: "interview",
  icon: "⏳",
  title: "Promises from the inside",
  description: "Implement sleep, a timeout wrapper, your own Promise.all and allSettled, retry with exponential backoff, a concurrency limit and a rate limiter.",
  start: "// Async utilities. Each step adds one function.\n",
  pt: {
    title: "Promises por dentro",
    description: "Implementa sleep, um timeout, o teu próprio Promise.all e allSettled, retry com backoff exponencial, um limite de concorrência e um rate limiter.",
  },
  steps: [
    step(
      "Write `sleep(ms)` that returns a Promise resolving after `ms` milliseconds — wrap `setTimeout` in `new Promise`.",
      "Escreve `sleep(ms)`, que devolve uma Promise que resolve depois de `ms` milissegundos — envolve o `setTimeout` num `new Promise`.",
      upTo(prom, 1),
      [
        ["You wrote your own sleep", "Escreveste o teu próprio sleep", `expect(/(function\\s+sleep|const\\s+sleep\\s*=)/.test(source)).toBe(true);`],
        ["Returns a Promise", "Devolve uma Promise", `expect(sleep(1) instanceof Promise).toBe(true);`],
        ["Waits roughly ms", "Espera mais ou menos ms", `const t = Date.now(); await sleep(40); expect(Date.now() - t >= 35).toBe(true);`],
      ],
    ),
    step(
      "Write `withTimeout(promise, ms)`: resolves/rejects like `promise`, but rejects with `new Error(\"Timeout\")` if it takes longer than `ms`. Clear the timer when it settles.",
      "Escreve `withTimeout(promise, ms)`: resolve/rejeita como a `promise`, mas rejeita com `new Error(\"Timeout\")` se demorar mais do que `ms`. Limpa o timer quando terminar.",
      upTo(prom, 2),
      [
        ["Fast promise wins", "A promise rápida ganha", `expect(await withTimeout(sleep(5).then(() => "ok"), 100)).toBe("ok");`],
        ["Slow promise times out", "A promise lenta dá timeout", `let msg = ""; try { await withTimeout(sleep(100), 20); } catch (e) { msg = e.message; } expect(msg).toBe("Timeout");`],
        ["Rejections pass through", "As rejeições passam", `const failing = Promise.reject(new Error("boom")); failing.catch(() => {}); let msg = ""; try { await withTimeout(failing, 50); } catch (e) { msg = e.message; } expect(msg).toBe("boom");`],
      ],
      [["`Promise.race([promise, timeoutPromise])` is another way — but remember to clear the timer."], ["`Promise.race([promise, timeoutPromise])` é outra forma — mas lembra-te de limpar o timer."]],
    ),
    step(
      "The interview classic: implement `promiseAll(items)` **without** `Promise.all`. Keep results **in input order**, reject as soon as one rejects, resolve `[]` for an empty array, and accept plain values too.",
      "O clássico de entrevista: implementa `promiseAll(items)` **sem** `Promise.all`. Mantém os resultados **pela ordem da entrada**, rejeita logo que uma rejeitar, resolve `[]` para um array vazio e aceita valores simples também.",
      upTo(prom, 3),
      [
        ["Keeps input order", "Mantém a ordem da entrada", `const r = await promiseAll([sleep(30).then(() => "a"), sleep(5).then(() => "b"), "c"]); expect(r).toEqual(["a", "b", "c"]);`],
        ["Empty array → []", "Array vazio → []", `expect(await promiseAll([])).toEqual([]);`],
        ["Rejects on the first failure", "Rejeita na primeira falha", `let msg = ""; try { await promiseAll([sleep(50), Promise.reject(new Error("nope"))]); } catch (e) { msg = e.message; } expect(msg).toBe("nope");`],
        ["Doesn't use Promise.all", "Não usa Promise.all", `expect(/Promise\\.all\\b/.test(promiseAll.toString())).toBe(false);`],
      ],
      [["Store each result at its index `results[i]` and count how many are still pending."], ["Guarda cada resultado no seu índice `results[i]` e conta quantas ainda faltam."]],
    ),
    step(
      "Write `promiseAllSettled(items)`: never rejects; resolves to `{ status: \"fulfilled\", value }` or `{ status: \"rejected\", reason }` for each item, in order. Reuse your `promiseAll`.",
      "Escreve `promiseAllSettled(items)`: nunca rejeita; resolve com `{ status: \"fulfilled\", value }` ou `{ status: \"rejected\", reason }` para cada item, por ordem. Reutiliza o teu `promiseAll`.",
      upTo(prom, 4),
      [
        ["Reports both outcomes", "Mostra os dois resultados", `const err = new Error("x"); const r = await promiseAllSettled([Promise.resolve(1), Promise.reject(err)]); expect(r).toEqual([{ status: "fulfilled", value: 1 }, { status: "rejected", reason: err }]);`],
        ["Never rejects", "Nunca rejeita", `const p = Promise.reject(new Error("a")); p.catch(() => {}); const r = await promiseAllSettled([p]); expect(r[0].status).toBe("rejected");`],
      ],
    ),
    step(
      "Write `retry(fn, { retries = 3, delay = 100 })`: call the async `fn`; on failure wait `delay * 2 ** attempt` (exponential backoff) and try again, up to `retries` extra times; then rethrow.",
      "Escreve `retry(fn, { retries = 3, delay = 100 })`: chama a `fn` assíncrona; se falhar, espera `delay * 2 ** attempt` (backoff exponencial) e tenta de novo, até `retries` vezes extra; depois volta a lançar.",
      upTo(prom, 5),
      [
        ["Succeeds after failures", "Consegue depois de falhar", `let n = 0; const r = await retry(async () => { if (++n < 3) throw new Error("x"); return "ok"; }, { retries: 3, delay: 5 }); expect(r).toBe("ok"); expect(n).toBe(3);`],
        ["Backs off exponentially", "Espera cada vez mais", `let n = 0; const t = Date.now(); await retry(async () => { if (++n < 3) throw new Error("x"); }, { retries: 3, delay: 20 }); expect(Date.now() - t >= 55).toBe(true);`],
        ["Gives up and rethrows", "Desiste e volta a lançar", `let n = 0; let msg = ""; try { await retry(async () => { n++; throw new Error("down"); }, { retries: 2, delay: 1 }); } catch (e) { msg = e.message; } expect(msg).toBe("down"); expect(n).toBe(3);`],
      ],
    ),
    step(
      "Write `mapLimit(items, limit, fn)`: like `Promise.all(items.map(fn))`, but **never more than `limit` calls running at once**. Results stay in input order. (Real use: don't hit an API with 500 requests at the same time.)",
      "Escreve `mapLimit(items, limit, fn)`: como `Promise.all(items.map(fn))`, mas **nunca com mais de `limit` chamadas ao mesmo tempo**. Os resultados ficam pela ordem da entrada. (Uso real: não mandar 500 pedidos de uma vez a uma API.)",
      upTo(prom, 6),
      [
        ["Results in input order", "Resultados pela ordem da entrada", `const r = await mapLimit([30, 5, 15], 2, async (ms) => { await sleep(ms); return ms; }); expect(r).toEqual([30, 5, 15]);`],
        ["Respects the limit", "Respeita o limite", `let running = 0; let max = 0; await mapLimit([1, 2, 3, 4, 5, 6], 2, async () => { running++; max = Math.max(max, running); await sleep(10); running--; }); expect(max).toBe(2);`],
      ],
      [["Start `limit` workers; each one keeps taking the next index until none are left."], ["Arranca `limit` workers; cada um vai buscando o índice seguinte até não haver mais."]],
    ),
    step(
      "Last one: `createRateLimiter(limit, windowMs)` returns `{ tryAcquire() }`, which returns `true` at most `limit` times in any `windowMs` window (sliding window), `false` otherwise. 🎉",
      "Último: `createRateLimiter(limit, windowMs)` devolve `{ tryAcquire() }`, que devolve `true` no máximo `limit` vezes em qualquer janela de `windowMs` (janela deslizante) e `false` caso contrário. 🎉",
      upTo(prom, 7),
      [
        ["Allows up to the limit", "Deixa até ao limite", `const rl = createRateLimiter(2, 100); expect([rl.tryAcquire(), rl.tryAcquire(), rl.tryAcquire()]).toEqual([true, true, false]);`],
        ["Frees up after the window", "Liberta depois da janela", `const rl = createRateLimiter(1, 40); rl.tryAcquire(); expect(rl.tryAcquire()).toBe(false); await sleep(60); expect(rl.tryAcquire()).toBe(true);`],
      ],
    ),
  ],
};

/* ───────────── Algoritmos clássicos ───────────── */

const algo = [
  `function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return null;\n}`,
  `function isAnagram(a, b) {\n  const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");\n  const x = clean(a);\n  const y = clean(b);\n  if (x.length !== y.length) return false;\n  const counts = new Map();\n  for (const ch of x) counts.set(ch, (counts.get(ch) ?? 0) + 1);\n  for (const ch of y) {\n    if (!counts.get(ch)) return false;\n    counts.set(ch, counts.get(ch) - 1);\n  }\n  return true;\n}`,
  `function isValidParentheses(s) {\n  const pairs = { ")": "(", "]": "[", "}": "{" };\n  const stack = [];\n  for (const ch of s) {\n    if (ch === "(" || ch === "[" || ch === "{") stack.push(ch);\n    else if (ch in pairs && stack.pop() !== pairs[ch]) return false;\n  }\n  return stack.length === 0;\n}`,
  `function firstUniqueChar(s) {\n  const counts = new Map();\n  for (const ch of s) counts.set(ch, (counts.get(ch) ?? 0) + 1);\n  for (let i = 0; i < s.length; i++) if (counts.get(s[i]) === 1) return i;\n  return -1;\n}`,
  `function mergeIntervals(intervals) {\n  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);\n  const out = [];\n  for (const [start, end] of sorted) {\n    const last = out[out.length - 1];\n    if (last && start <= last[1]) last[1] = Math.max(last[1], end);\n    else out.push([start, end]);\n  }\n  return out;\n}`,
  `function binarySearch(sorted, target) {\n  let lo = 0;\n  let hi = sorted.length - 1;\n  while (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (sorted[mid] === target) return mid;\n    if (sorted[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}`,
  `class LRUCache {\n  constructor(capacity) {\n    this.capacity = capacity;\n    this.map = new Map();\n  }\n  get(key) {\n    if (!this.map.has(key)) return undefined;\n    const value = this.map.get(key);\n    this.map.delete(key);\n    this.map.set(key, value);\n    return value;\n  }\n  put(key, value) {\n    this.map.delete(key);\n    this.map.set(key, value);\n    if (this.map.size > this.capacity) this.map.delete(this.map.keys().next().value);\n  }\n}`,
];

const algorithms: ProjectDraft = {
  id: "interview-algorithms",
  track: "interview",
  icon: "🧮",
  title: "Classic algorithm questions",
  description: "The junior/mid classics with their Big O: two sum with a hash map, anagrams, valid parentheses with a stack, first unique character, merge intervals, binary search and an LRU cache.",
  start: "// Classic interview algorithms. Each step adds one function.\n",
  pt: {
    title: "Perguntas clássicas de algoritmos",
    description: "Os clássicos de júnior/mid com o seu Big O: two sum com hash map, anagramas, parênteses válidos com pilha, primeiro carácter único, merge intervals, binary search e uma LRU cache.",
  },
  steps: [
    step(
      "**Two Sum.** Given `nums` and `target`, return the indices `[i, j]` of two numbers that add up to `target` (or `null`). Do it in **O(n)** with a `Map` of value → index, not with two loops.",
      "**Two Sum.** Dados `nums` e `target`, devolve os índices `[i, j]` de dois números que somam `target` (ou `null`). Faz em **O(n)** com um `Map` de valor → índice, não com dois loops.",
      upTo(algo, 1),
      [
        ["Finds the pair", "Encontra o par", `expect(twoSum([2, 7, 11, 15], 9)).toEqual([0, 1]);`],
        ["Works anywhere in the array", "Funciona em qualquer posição", `expect(twoSum([3, 2, 4], 6)).toEqual([1, 2]);`],
        ["No pair → null", "Sem par → null", `expect(twoSum([1, 2], 10)).toBe(null);`],
        ["Linear time on a big input", "Tempo linear numa entrada grande", `const big = Array.from({ length: 200000 }, (_, i) => i); const t = Date.now(); expect(twoSum(big, 399997)).toEqual([199998, 199999]); expect(Date.now() - t < 500).toBe(true);`],
      ],
      [["For each number, ask the Map: have I already seen `target - num`?"], ["Para cada número, pergunta ao Map: já vi `target - num`?"]],
    ),
    step(
      "**Valid Anagram.** `isAnagram(a, b)` returns true if both strings use the same letters the same number of times, ignoring case, spaces and punctuation. Count characters with a `Map` — O(n).",
      "**Anagrama válido.** `isAnagram(a, b)` devolve true se as duas strings usam as mesmas letras o mesmo número de vezes, ignorando maiúsculas, espaços e pontuação. Conta os caracteres com um `Map` — O(n).",
      upTo(algo, 2),
      [
        ["Detects anagrams", "Deteta anagramas", `expect(isAnagram("listen", "silent")).toBe(true);`],
        ["Ignores case and spaces", "Ignora maiúsculas e espaços", `expect(isAnagram("Dormitory", "dirty room")).toBe(true);`],
        ["Counts repeated letters", "Conta letras repetidas", `expect(isAnagram("aab", "abb")).toBe(false);`],
      ],
    ),
    step(
      "**Valid Parentheses.** `isValidParentheses(s)` returns true if every `(`, `[`, `{` is closed by the right bracket in the right order. Use a **stack**.",
      "**Parênteses válidos.** `isValidParentheses(s)` devolve true se cada `(`, `[`, `{` é fechado pelo parêntese certo na ordem certa. Usa uma **pilha**.",
      upTo(algo, 3),
      [
        ["Balanced and nested", "Equilibrados e aninhados", `expect(isValidParentheses("({[]})")).toBe(true); expect(isValidParentheses("()[]{}")).toBe(true);`],
        ["Wrong order fails", "Ordem errada falha", `expect(isValidParentheses("(]")).toBe(false); expect(isValidParentheses("([)]")).toBe(false);`],
        ["Unclosed fails", "Por fechar falha", `expect(isValidParentheses("((")).toBe(false); expect(isValidParentheses(")")).toBe(false);`],
      ],
      [["Push openers; on a closer, pop and check it's the matching opener. At the end the stack must be empty."], ["Empilha as aberturas; num fecho, tira do topo e confirma que é a abertura certa. No fim a pilha tem de estar vazia."]],
    ),
    step(
      "**First Unique Character.** `firstUniqueChar(s)` returns the index of the first character that appears only once, or `-1`. Two passes: count, then find.",
      "**Primeiro carácter único.** `firstUniqueChar(s)` devolve o índice do primeiro carácter que aparece só uma vez, ou `-1`. Duas passagens: contar e depois procurar.",
      upTo(algo, 4),
      [
        ["Finds the first unique", "Encontra o primeiro único", `expect(firstUniqueChar("leetcode")).toBe(0); expect(firstUniqueChar("loveleetcode")).toBe(2);`],
        ["None → -1", "Nenhum → -1", `expect(firstUniqueChar("aabb")).toBe(-1);`],
      ],
    ),
    step(
      "**Merge Intervals.** `mergeIntervals([[1,3],[2,6],[8,10]])` → `[[1,6],[8,10]]`. Sort by start (on a **copy**), then merge overlapping ones. O(n log n) because of the sort.",
      "**Merge Intervals.** `mergeIntervals([[1,3],[2,6],[8,10]])` → `[[1,6],[8,10]]`. Ordena pelo início (numa **cópia**) e depois junta os que se sobrepõem. O(n log n) por causa do sort.",
      upTo(algo, 5),
      [
        ["Merges overlaps", "Junta sobreposições", `expect(mergeIntervals([[1, 3], [2, 6], [8, 10], [15, 18]])).toEqual([[1, 6], [8, 10], [15, 18]]);`],
        ["Handles unsorted input and touching ends", "Aceita entrada desordenada e pontas a tocar", `expect(mergeIntervals([[4, 5], [1, 4]])).toEqual([[1, 5]]);`],
        ["Doesn't mutate the input", "Não altera a entrada", `const input = [[2, 3], [1, 2]]; mergeIntervals(input); expect(input).toEqual([[2, 3], [1, 2]]);`],
      ],
    ),
    step(
      "**Binary Search.** In a sorted array, find `target`'s index in **O(log n)** by halving the range each time; return `-1` if missing.",
      "**Binary Search.** Num array ordenado, encontra o índice do `target` em **O(log n)**, dividindo o intervalo ao meio de cada vez; devolve `-1` se não existir.",
      upTo(algo, 6),
      [
        ["Finds values", "Encontra valores", `expect(binarySearch([1, 3, 5, 7, 9, 11], 7)).toBe(3); expect(binarySearch([1, 3, 5], 1)).toBe(0); expect(binarySearch([1, 3, 5], 5)).toBe(2);`],
        ["Missing → -1", "Ausente → -1", `expect(binarySearch([1, 3, 5], 4)).toBe(-1); expect(binarySearch([], 1)).toBe(-1);`],
        ["Doesn't scan the whole array", "Não percorre o array todo", `let reads = 0; const arr = new Proxy(Array.from({ length: 1024 }, (_, i) => i), { get(t, k) { if (typeof k === "string" && /^\\d+$/.test(k)) reads++; return Reflect.get(t, k); } }); binarySearch(arr, 700); expect(reads < 30).toBe(true);`],
      ],
    ),
    step(
      "**LRU Cache.** A `class LRUCache` with `capacity`, `get(key)` and `put(key, value)`. When full, `put` evicts the **least recently used** key. A `Map` keeps insertion order — re-insert on access. Both operations O(1). 🎉",
      "**LRU Cache.** Uma `class LRUCache` com `capacity`, `get(key)` e `put(key, value)`. Quando está cheia, o `put` remove a chave **usada há mais tempo**. Um `Map` mantém a ordem de inserção — volta a inserir quando acedes. As duas operações em O(1). 🎉",
      upTo(algo, 7),
      [
        ["Stores and reads", "Guarda e lê", `const c = new LRUCache(2); c.put("a", 1); expect(c.get("a")).toBe(1); expect(c.get("x")).toBe(undefined);`],
        ["Evicts the least recently used", "Remove o usado há mais tempo", `const c = new LRUCache(2); c.put("a", 1); c.put("b", 2); c.get("a"); c.put("c", 3); expect(c.get("b")).toBe(undefined); expect(c.get("a")).toBe(1); expect(c.get("c")).toBe(3);`],
        ["Updating a key refreshes it", "Atualizar uma chave renova-a", `const c = new LRUCache(2); c.put("a", 1); c.put("b", 2); c.put("a", 10); c.put("c", 3); expect(c.get("a")).toBe(10); expect(c.get("b")).toBe(undefined);`],
      ],
      [["`map.keys().next().value` is the oldest key."], ["`map.keys().next().value` é a chave mais antiga."]],
    ),
  ],
};

/* ───────────── EventEmitter ───────────── */

const ee = [
  `class EventEmitter {\n  listeners = new Map();\n\n  on(event, fn) {\n    if (!this.listeners.has(event)) this.listeners.set(event, []);\n    this.listeners.get(event).push(fn);\n  }\n\n  emit(event, ...args) {\n    for (const fn of this.listeners.get(event) ?? []) fn(...args);\n  }\n}`,
  `class EventEmitter {\n  listeners = new Map();\n\n  on(event, fn) {\n    if (!this.listeners.has(event)) this.listeners.set(event, []);\n    this.listeners.get(event).push(fn);\n    return () => this.off(event, fn);\n  }\n\n  off(event, fn) {\n    this.listeners.set(event, (this.listeners.get(event) ?? []).filter((f) => f !== fn));\n  }\n\n  emit(event, ...args) {\n    for (const fn of this.listeners.get(event) ?? []) fn(...args);\n  }\n}`,
  `class EventEmitter {\n  listeners = new Map();\n\n  on(event, fn) {\n    if (!this.listeners.has(event)) this.listeners.set(event, []);\n    this.listeners.get(event).push(fn);\n    return () => this.off(event, fn);\n  }\n\n  off(event, fn) {\n    this.listeners.set(event, (this.listeners.get(event) ?? []).filter((f) => f !== fn));\n  }\n\n  once(event, fn) {\n    const off = this.on(event, (...args) => {\n      off();\n      fn(...args);\n    });\n    return off;\n  }\n\n  emit(event, ...args) {\n    for (const fn of [...(this.listeners.get(event) ?? [])]) fn(...args);\n  }\n}`,
  `class EventEmitter {\n  listeners = new Map();\n\n  on(event, fn) {\n    if (!this.listeners.has(event)) this.listeners.set(event, []);\n    this.listeners.get(event).push(fn);\n    return () => this.off(event, fn);\n  }\n\n  off(event, fn) {\n    this.listeners.set(event, (this.listeners.get(event) ?? []).filter((f) => f !== fn));\n  }\n\n  once(event, fn) {\n    const off = this.on(event, (...args) => {\n      off();\n      fn(...args);\n    });\n    return off;\n  }\n\n  listenerCount(event) {\n    return (this.listeners.get(event) ?? []).length;\n  }\n\n  emit(event, ...args) {\n    const fns = [...(this.listeners.get(event) ?? [])];\n    for (const fn of fns) fn(...args);\n    return fns.length > 0;\n  }\n}`,
  `type Handler<T> = (payload: T) => void;\n\nclass TypedEmitter<Events extends Record<string, unknown>> {\n  private listeners: { [K in keyof Events]?: Handler<Events[K]>[] } = {};\n\n  on<K extends keyof Events>(event: K, fn: Handler<Events[K]>): () => void {\n    (this.listeners[event] ??= []).push(fn);\n    return () => {\n      this.listeners[event] = (this.listeners[event] ?? []).filter((f) => f !== fn);\n    };\n  }\n\n  emit<K extends keyof Events>(event: K, payload: Events[K]): void {\n    for (const fn of [...(this.listeners[event] ?? [])]) fn(payload);\n  }\n}`,
];

const emitter: ProjectDraft = {
  id: "interview-event-emitter",
  track: "interview",
  icon: "📡",
  title: "Build an EventEmitter",
  description: "A favourite \"design a small class\" question: on, emit, unsubscribe, off, once, listener counts — then a type-safe version with TypeScript generics.",
  start: "// A tiny pub/sub. Each step improves the class.\n",
  pt: {
    title: "Cria um EventEmitter",
    description: "Uma pergunta favorita de \"desenha uma classe pequena\": on, emit, unsubscribe, off, once, contagem de listeners — e depois uma versão segura com generics de TypeScript.",
  },
  steps: [
    step(
      "Create `class EventEmitter` with a `listeners` Map, `on(event, fn)` to register a listener and `emit(event, ...args)` to call every listener of that event **in order**.",
      "Cria `class EventEmitter` com um Map `listeners`, `on(event, fn)` para registar um listener e `emit(event, ...args)` para chamar todos os listeners desse evento **por ordem**.",
      ee[0],
      [
        ["Calls listeners with the args", "Chama os listeners com os args", `const e = new EventEmitter(); const got = []; e.on("msg", (a, b) => got.push(a + b)); e.emit("msg", 1, 2); expect(got).toEqual([3]);`],
        ["Several listeners, in order", "Vários listeners, por ordem", `const e = new EventEmitter(); const got = []; e.on("x", () => got.push(1)); e.on("x", () => got.push(2)); e.emit("x"); expect(got).toEqual([1, 2]);`],
        ["Unknown event does nothing", "Evento desconhecido não faz nada", `const e = new EventEmitter(); e.emit("nobody");`],
      ],
    ),
    step(
      "Add `off(event, fn)` and make `on` **return an unsubscribe function** (`() => this.off(event, fn)`) — the pattern React's `useEffect` cleanup and most libraries use.",
      "Acrescenta `off(event, fn)` e faz o `on` **devolver uma função para cancelar** (`() => this.off(event, fn)`) — o padrão que o cleanup do `useEffect` do React e a maioria das bibliotecas usam.",
      ee[1],
      [
        ["off removes the listener", "off remove o listener", `const e = new EventEmitter(); let n = 0; const f = () => n++; e.on("x", f); e.off("x", f); e.emit("x"); expect(n).toBe(0);`],
        ["on returns an unsubscribe", "on devolve um unsubscribe", `const e = new EventEmitter(); let n = 0; const stop = e.on("x", () => n++); e.emit("x"); stop(); e.emit("x"); expect(n).toBe(1);`],
      ],
    ),
    step(
      "Add `once(event, fn)`: the listener runs on the next `emit` only, then removes itself. Careful: removing a listener **while** emitting must not skip the next one — iterate over a copy.",
      "Acrescenta `once(event, fn)`: o listener corre só no próximo `emit` e depois remove-se. Cuidado: remover um listener **durante** o emit não pode saltar o seguinte — percorre uma cópia.",
      ee[2],
      [
        ["Runs only once", "Corre só uma vez", `const e = new EventEmitter(); let n = 0; e.once("x", () => n++); e.emit("x"); e.emit("x"); expect(n).toBe(1);`],
        ["Doesn't skip the next listener", "Não salta o listener seguinte", `const e = new EventEmitter(); const got = []; e.once("x", () => got.push("a")); e.on("x", () => got.push("b")); e.emit("x"); expect(got).toEqual(["a", "b"]);`],
      ],
    ),
    step(
      "Add `listenerCount(event)` and make `emit` return **whether anyone was listening** (`true`/`false`), like Node's EventEmitter.",
      "Acrescenta `listenerCount(event)` e faz o `emit` devolver **se havia alguém a ouvir** (`true`/`false`), como o EventEmitter do Node.",
      ee[3],
      [
        ["Counts listeners", "Conta os listeners", `const e = new EventEmitter(); const stop = e.on("x", () => {}); e.on("x", () => {}); expect(e.listenerCount("x")).toBe(2); stop(); expect(e.listenerCount("x")).toBe(1); expect(e.listenerCount("y")).toBe(0);`],
        ["emit reports listeners", "emit diz se havia listeners", `const e = new EventEmitter(); e.on("x", () => {}); expect(e.emit("x")).toBe(true); expect(e.emit("y")).toBe(false);`],
      ],
    ),
    step(
      "Make it type-safe: replace the file with `class TypedEmitter<Events extends Record<string, unknown>>` where `on<K extends keyof Events>(event: K, fn: (payload: Events[K]) => void)` returns an unsubscribe, and `emit<K>(event: K, payload: Events[K])`. Now `emit(\"login\", 42)` is a compile error when login expects a user. 🎉",
      "Torna-o seguro: troca o ficheiro por `class TypedEmitter<Events extends Record<string, unknown>>` em que `on<K extends keyof Events>(event: K, fn: (payload: Events[K]) => void)` devolve um unsubscribe, e `emit<K>(event: K, payload: Events[K])`. Agora `emit(\"login\", 42)` é um erro de compilação quando o login espera um utilizador. 🎉",
      ee[4],
      [
        ["Generic over an events map", "Genérico sobre um mapa de eventos", `expect(/class\\s+TypedEmitter\\s*<\\s*Events\\s+extends\\s+Record<\\s*string\\s*,\\s*unknown\\s*>\\s*>/.test(source)).toBe(true);`],
        ["on/emit are typed by event name", "on/emit tipados pelo nome do evento", `expect(/on\\s*<\\s*K\\s+extends\\s+keyof\\s+Events\\s*>/.test(source) && /emit\\s*<\\s*K\\s+extends\\s+keyof\\s+Events\\s*>/.test(source) && /Events\\[K\\]/.test(source)).toBe(true);`],
        ["Still works at runtime", "Continua a funcionar em runtime", `const e = new TypedEmitter(); let got = null; const stop = e.on("login", (p) => (got = p)); e.emit("login", { id: 1 }); expect(got).toEqual({ id: 1 }); stop(); e.emit("login", { id: 2 }); expect(got).toEqual({ id: 1 });`],
      ],
    ),
  ],
};

export const projects: WorkshopProjectInput[] = [
  withVideos(utilities, videos.utilities),
  withVideos(promises, videos.promises),
  withVideos(algorithms, videos.algorithms),
  withVideos(emitter, videos.emitter),
];
