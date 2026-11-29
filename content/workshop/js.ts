import type { WorkshopProjectInput } from "@/lib/workshop/schema";
import { withVideos, type ProjectDraft, step, upTo } from "./_helpers";
import { videos } from "./videos-js";

/* ───────────── Projeto 1: carrinho de compras ───────────── */

const cart = [
  `const products = [\n  { id: 1, name: "Coffee beans", price: 12.5 },\n  { id: 2, name: "Mug", price: 8 },\n  { id: 3, name: "Notebook", price: 4.5 },\n];`,
  `function findProduct(id) {\n  return products.find((p) => p.id === id);\n}`,
  `function addToCart(cart, productId, quantity = 1) {\n  const existing = cart.find((item) => item.productId === productId);\n  if (existing) {\n    return cart.map((item) =>\n      item.productId === productId ? { ...item, quantity: item.quantity + quantity } : item,\n    );\n  }\n  return [...cart, { productId, quantity }];\n}`,
  `function removeFromCart(cart, productId) {\n  return cart.filter((item) => item.productId !== productId);\n}`,
  `function cartTotal(cart) {\n  const total = cart.reduce((sum, item) => sum + findProduct(item.productId).price * item.quantity, 0);\n  return Math.round(total * 100) / 100;\n}`,
  `function applyDiscount(total, code) {\n  if (code === "WELCOME10") return Math.round(total * 0.9 * 100) / 100;\n  return total;\n}`,
  `function formatEUR(amount) {\n  return new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(amount);\n}`,
  `function summary(cart, code) {\n  const items = cart.reduce((n, item) => n + item.quantity, 0);\n  return { items, total: formatEUR(applyDiscount(cartTotal(cart), code)) };\n}`,
];

const shoppingCart: ProjectDraft = {
  id: "js-shopping-cart",
  track: "js",
  icon: "🛒",
  title: "Build a shopping cart",
  description: "Arrays of objects, find / map / filter / reduce, immutability, default parameters and number formatting — the logic behind every checkout.",
  start: "// Shopping cart logic. Each step adds one piece.\n",
  pt: {
    title: "Cria um carrinho de compras",
    description: "Arrays de objetos, find / map / filter / reduce, imutabilidade, parâmetros por omissão e formatação de números — a lógica por trás de qualquer checkout.",
  },
  steps: [
    step(
      "Create a `const products` array with three objects, each with `id` (number), `name` (string) and `price` (number):\n\n```js\nconst products = [\n  { id: 1, name: \"Coffee beans\", price: 12.5 },\n  …\n];\n```\n\nUse ids **1, 2 and 3** — the next steps use them.",
      "Cria um array `const products` com três objetos, cada um com `id` (número), `name` (string) e `price` (número):\n\n```js\nconst products = [\n  { id: 1, name: \"Coffee beans\", price: 12.5 },\n  …\n];\n```\n\nUsa os ids **1, 2 e 3** — os passos seguintes usam-nos.",
      upTo(cart, 1),
      [
        ["products is an array of 3", "products é um array de 3", `expect(Array.isArray(products)).toBe(true); expect(products).toHaveLength(3);`],
        ["Each product has id, name and a numeric price", "Cada produto tem id, name e price numérico", `for (const p of products) { expect(typeof p.id).toBe("number"); expect(typeof p.name).toBe("string"); expect(typeof p.price).toBe("number"); }`],
        ["The ids are 1, 2 and 3", "Os ids são 1, 2 e 3", `expect(products.map((p) => p.id)).toEqual([1, 2, 3]);`],
      ],
    ),
    step(
      "Write `findProduct(id)` that returns the product with that id, or `undefined` if there isn't one. Use the array method `find`.",
      "Escreve `findProduct(id)`, que devolve o produto com esse id, ou `undefined` se não existir. Usa o método `find` dos arrays.",
      upTo(cart, 2),
      [
        ["findProduct(2) returns product 2", "findProduct(2) devolve o produto 2", `expect(findProduct(2).id).toBe(2);`],
        ["Unknown id → undefined", "Id desconhecido → undefined", `expect(findProduct(99)).toBe(undefined);`],
      ],
      [["`find` returns the first element for which the callback returns true."], ["O `find` devolve o primeiro elemento em que o callback devolve true."]],
    ),
    step(
      "Write `addToCart(cart, productId, quantity = 1)`. A cart is an array of `{ productId, quantity }`.\n- If the product is already there, increase its quantity.\n- Otherwise add a new item.\n\n**Don't mutate** `cart`: return a new array (React state depends on this!).",
      "Escreve `addToCart(cart, productId, quantity = 1)`. Um carrinho é um array de `{ productId, quantity }`.\n- Se o produto já lá está, aumenta a quantidade.\n- Senão, acrescenta um item novo.\n\n**Não alteres** o `cart`: devolve um array novo (o state do React depende disto!).",
      upTo(cart, 3),
      [
        ["Adds a new item with quantity 1 by default", "Acrescenta um item novo com quantidade 1 por omissão", `expect(addToCart([], 1)).toEqual([{ productId: 1, quantity: 1 }]);`],
        ["Increases the quantity of an existing item", "Aumenta a quantidade de um item que já existe", `expect(addToCart([{ productId: 1, quantity: 1 }], 1, 2)).toEqual([{ productId: 1, quantity: 3 }]);`],
        ["Does not mutate the original cart", "Não altera o carrinho original", `const c = [{ productId: 1, quantity: 1 }]; const next = addToCart(c, 1); expect(c[0].quantity).toBe(1); expect(next === c).toBe(false);`],
      ],
      [["Spread copies: `[...cart, item]` and `{ ...item, quantity: … }`."], ["O spread copia: `[...cart, item]` e `{ ...item, quantity: … }`."]],
    ),
    step(
      "Write `removeFromCart(cart, productId)` that returns a new cart without that product. Use `filter`.",
      "Escreve `removeFromCart(cart, productId)`, que devolve um carrinho novo sem esse produto. Usa `filter`.",
      upTo(cart, 4),
      [
        ["Removes the product", "Remove o produto", `expect(removeFromCart([{ productId: 1, quantity: 1 }, { productId: 2, quantity: 1 }], 1)).toEqual([{ productId: 2, quantity: 1 }]);`],
        ["Missing product → same items", "Produto ausente → mesmos itens", `expect(removeFromCart([{ productId: 2, quantity: 1 }], 3)).toEqual([{ productId: 2, quantity: 1 }]);`],
      ],
    ),
    step(
      "Write `cartTotal(cart)`: the sum of `price × quantity` for every item, **rounded to 2 decimals**. Use `reduce` and `findProduct`.\n\nWhy round? `0.1 + 0.2` is `0.30000000000000004` in JavaScript.",
      "Escreve `cartTotal(cart)`: a soma de `price × quantity` de todos os itens, **arredondada a 2 casas**. Usa `reduce` e `findProduct`.\n\nPorquê arredondar? `0.1 + 0.2` dá `0.30000000000000004` em JavaScript.",
      upTo(cart, 5),
      [
        ["Empty cart → 0", "Carrinho vazio → 0", `expect(cartTotal([])).toBe(0);`],
        ["2 × 12.5 + 1 × 8 = 33", "2 × 12.5 + 1 × 8 = 33", `expect(cartTotal([{ productId: 1, quantity: 2 }, { productId: 2, quantity: 1 }])).toBe(33);`],
        ["Rounded to cents", "Arredondado aos cêntimos", `expect(cartTotal([{ productId: 3, quantity: 3 }])).toBe(13.5);`],
      ],
      [["`Math.round(x * 100) / 100` rounds to 2 decimals. In real apps, store money in cents (integers)."], ["`Math.round(x * 100) / 100` arredonda a 2 casas. Em apps reais, guarda dinheiro em cêntimos (inteiros)."]],
    ),
    step(
      "Write `applyDiscount(total, code)`: the code `\"WELCOME10\"` takes 10% off (rounded to cents); any other code returns the total unchanged.",
      "Escreve `applyDiscount(total, code)`: o código `\"WELCOME10\"` tira 10% (arredondado aos cêntimos); qualquer outro código devolve o total sem mudar.",
      upTo(cart, 6),
      [
        ["WELCOME10 gives 10% off", "WELCOME10 dá 10% de desconto", `expect(applyDiscount(33, "WELCOME10")).toBe(29.7);`],
        ["Other codes do nothing", "Outros códigos não fazem nada", `expect(applyDiscount(33, "FREE")).toBe(33); expect(applyDiscount(33)).toBe(33);`],
      ],
    ),
    step(
      "Write `formatEUR(amount)` using `Intl.NumberFormat` with the `pt-PT` locale, `style: \"currency\"` and `currency: \"EUR\"`. `formatEUR(12.5)` should look like `12,50 €`.",
      "Escreve `formatEUR(amount)` com `Intl.NumberFormat`, locale `pt-PT`, `style: \"currency\"` e `currency: \"EUR\"`. `formatEUR(12.5)` deve ficar `12,50 €`.",
      upTo(cart, 7),
      [
        ["Uses the euro sign", "Usa o símbolo do euro", `expect(formatEUR(12.5)).toContain("€");`],
        ["Portuguese decimal comma with 2 decimals", "Vírgula decimal portuguesa com 2 casas", `expect(formatEUR(12.5)).toContain("12,50");`],
      ],
    ),
    step(
      "Put it together: `summary(cart, code)` returns `{ items, total }` — `items` is the total **quantity** and `total` is the formatted price after the discount. 🎉",
      "Junta tudo: `summary(cart, code)` devolve `{ items, total }` — `items` é a **quantidade** total e `total` é o preço formatado depois do desconto. 🎉",
      upTo(cart, 8),
      [
        ["Counts quantities, not lines", "Conta quantidades, não linhas", `expect(summary([{ productId: 1, quantity: 2 }, { productId: 2, quantity: 1 }]).items).toBe(3);`],
        ["Formatted total with the discount", "Total formatado com desconto", `expect(summary([{ productId: 1, quantity: 2 }, { productId: 2, quantity: 1 }], "WELCOME10").total).toContain("29,70");`],
      ],
    ),
  ],
};

/* ───────────── Projeto 2: tarefas + async ───────────── */

const todo = [
  `let nextId = 1;\n\nfunction createTodo(title) {\n  const clean = title.trim();\n  if (!clean) throw new Error("Title is required");\n  return { id: nextId++, title: clean, done: false };\n}`,
  `function toggleTodo(todos, id) {\n  return todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));\n}`,
  `function filterTodos(todos, status) {\n  if (status === "done") return todos.filter((t) => t.done);\n  if (status === "open") return todos.filter((t) => !t.done);\n  return todos;\n}`,
  `function sortByTitle(todos) {\n  return [...todos].sort((a, b) => a.title.localeCompare(b.title));\n}`,
  `function serialize(todos) {\n  return JSON.stringify(todos);\n}\n\nfunction deserialize(json) {\n  try {\n    const data = JSON.parse(json);\n    return Array.isArray(data) ? data : [];\n  } catch {\n    return [];\n  }\n}`,
  `async function loadTodos(fetchFn) {\n  const res = await fetchFn("/api/todos");\n  if (!res.ok) throw new Error("HTTP " + res.status);\n  return res.json();\n}`,
  `async function loadWithRetry(fetchFn, retries = 2) {\n  for (let attempt = 0; ; attempt++) {\n    try {\n      return await loadTodos(fetchFn);\n    } catch (err) {\n      if (attempt >= retries) throw err;\n    }\n  }\n}`,
  `async function loadAll(fetchers) {\n  const lists = await Promise.all(fetchers.map((f) => loadWithRetry(f)));\n  return lists.flat();\n}`,
];

const FAKE = `const ok = (data) => async () => ({ ok: true, status: 200, json: async () => data });\nconst fail = (status) => async () => ({ ok: false, status, json: async () => null });`;

const todos: ProjectDraft = {
  id: "js-todos-async",
  track: "js",
  icon: "✅",
  title: "Build a to-do list with async loading",
  description: "Validation with errors, immutable updates, sorting without mutating, JSON, then async/await, HTTP errors, retries and Promise.all.",
  start: "// To-do list logic. Each step adds one piece.\n",
  pt: {
    title: "Cria uma lista de tarefas com carregamento async",
    description: "Validação com erros, atualizações imutáveis, ordenar sem alterar, JSON e depois async/await, erros HTTP, novas tentativas e Promise.all.",
  },
  steps: [
    step(
      "Write `createTodo(title)` returning `{ id, title, done: false }`.\n- Trim the title.\n- If it's empty, `throw new Error(\"Title is required\")`.\n- Ids come from a counter: `let nextId = 1;` and `nextId++`.",
      "Escreve `createTodo(title)`, que devolve `{ id, title, done: false }`.\n- Tira os espaços do título (`trim`).\n- Se ficar vazio, `throw new Error(\"Title is required\")`.\n- Os ids vêm de um contador: `let nextId = 1;` e `nextId++`.",
      upTo(todo, 1),
      [
        ["Creates an open to-do with a trimmed title", "Cria uma tarefa aberta com título sem espaços", `const t = createTodo("  Buy milk "); expect(t.title).toBe("Buy milk"); expect(t.done).toBe(false);`],
        ["Ids increase", "Os ids aumentam", `const a = createTodo("a"); const b = createTodo("b"); expect(b.id).toBe(a.id + 1);`],
        ["Empty title throws", "Título vazio lança erro", `expect(() => createTodo("   ")).toThrow("Title is required");`],
      ],
    ),
    step(
      "Write `toggleTodo(todos, id)` returning a **new** array where that to-do's `done` is flipped. Use `map` and spread.",
      "Escreve `toggleTodo(todos, id)`, que devolve um array **novo** com o `done` dessa tarefa invertido. Usa `map` e spread.",
      upTo(todo, 2),
      [
        ["Flips done", "Inverte o done", `expect(toggleTodo([{ id: 1, title: "a", done: false }], 1)[0].done).toBe(true);`],
        ["Leaves the original untouched", "Não mexe no original", `const list = [{ id: 1, title: "a", done: false }]; toggleTodo(list, 1); expect(list[0].done).toBe(false);`],
      ],
    ),
    step(
      "Write `filterTodos(todos, status)` where status is `\"all\"`, `\"done\"` or `\"open\"`.",
      "Escreve `filterTodos(todos, status)`, em que status é `\"all\"`, `\"done\"` ou `\"open\"`.",
      upTo(todo, 3),
      [
        ["done → only finished", "done → só as concluídas", `const l = [{ id: 1, done: true }, { id: 2, done: false }]; expect(filterTodos(l, "done").map((t) => t.id)).toEqual([1]);`],
        ["open → only pending", "open → só as pendentes", `const l = [{ id: 1, done: true }, { id: 2, done: false }]; expect(filterTodos(l, "open").map((t) => t.id)).toEqual([2]);`],
        ["all → everything", "all → todas", `expect(filterTodos([{ id: 1, done: true }], "all")).toHaveLength(1);`],
      ],
    ),
    step(
      "Write `sortByTitle(todos)` returning a sorted **copy** (A→Z). Careful: `array.sort()` mutates! Copy first with `[...todos]`, compare with `localeCompare`.",
      "Escreve `sortByTitle(todos)`, que devolve uma **cópia** ordenada (A→Z). Cuidado: o `array.sort()` altera o array! Copia primeiro com `[...todos]` e compara com `localeCompare`.",
      upTo(todo, 4),
      [
        ["Sorts A→Z", "Ordena A→Z", `expect(sortByTitle([{ title: "b" }, { title: "a" }]).map((t) => t.title)).toEqual(["a", "b"]);`],
        ["Doesn't mutate the input", "Não altera o original", `const l = [{ title: "b" }, { title: "a" }]; sortByTitle(l); expect(l[0].title).toBe("b");`],
      ],
    ),
    step(
      "To save to `localStorage` you need strings. Write `serialize(todos)` (JSON.stringify) and `deserialize(json)`, which returns `[]` if the JSON is invalid or not an array (use `try/catch`).",
      "Para guardar no `localStorage` precisas de strings. Escreve `serialize(todos)` (JSON.stringify) e `deserialize(json)`, que devolve `[]` se o JSON for inválido ou não for um array (usa `try/catch`).",
      upTo(todo, 5),
      [
        ["Round trip works", "Ida e volta funciona", `const l = [{ id: 1, title: "a", done: false }]; expect(deserialize(serialize(l))).toEqual(l);`],
        ["Invalid JSON → []", "JSON inválido → []", `expect(deserialize("{oops")).toEqual([]);`],
        ["Not an array → []", "Não é um array → []", `expect(deserialize('{"a":1}')).toEqual([]);`],
      ],
    ),
    step(
      `Now async. Write \`async function loadTodos(fetchFn)\` that calls \`await fetchFn("/api/todos")\`.\n- If \`res.ok\` is false, throw \`new Error("HTTP " + res.status)\` — fetch does **not** throw on 404/500!\n- Otherwise return \`res.json()\`.\n\nThe tests pass a fake fetch:\n\n\`\`\`js\n${FAKE}\n\`\`\``,
      `Agora async. Escreve \`async function loadTodos(fetchFn)\`, que chama \`await fetchFn("/api/todos")\`.\n- Se \`res.ok\` for false, lança \`new Error("HTTP " + res.status)\` — o fetch **não** lança erro em 404/500!\n- Senão devolve \`res.json()\`.\n\nOs testes passam um fetch falso:\n\n\`\`\`js\n${FAKE}\n\`\`\``,
      upTo(todo, 6),
      [
        ["Returns the JSON on success", "Devolve o JSON quando corre bem", `${FAKE}\nexpect(await loadTodos(ok([{ id: 1 }]))).toEqual([{ id: 1 }]);`],
        ["Throws on HTTP 500", "Lança erro em HTTP 500", `${FAKE}\nlet msg = ""; try { await loadTodos(fail(500)); } catch (e) { msg = e.message; } expect(msg).toBe("HTTP 500");`],
      ],
      [["`async` functions always return a Promise; `await` waits for it."], ["Funções `async` devolvem sempre uma Promise; o `await` espera por ela."]],
    ),
    step(
      "Networks fail. Write `loadWithRetry(fetchFn, retries = 2)`: call `loadTodos`; if it throws, try again, up to `retries` extra times; then rethrow the last error.",
      "As redes falham. Escreve `loadWithRetry(fetchFn, retries = 2)`: chama `loadTodos`; se lançar erro, tenta de novo, até `retries` vezes extra; depois volta a lançar o último erro.",
      upTo(todo, 7),
      [
        ["Succeeds after two failures", "Consegue depois de duas falhas", `let calls = 0; const flaky = async () => (++calls < 3 ? { ok: false, status: 503 } : { ok: true, status: 200, json: async () => ["ok"] }); expect(await loadWithRetry(flaky)).toEqual(["ok"]); expect(calls).toBe(3);`],
        ["Gives up after the retries", "Desiste depois das tentativas", `let calls = 0; const down = async () => { calls++; return { ok: false, status: 500 }; }; let msg = ""; try { await loadWithRetry(down, 1); } catch (e) { msg = e.message; } expect(msg).toBe("HTTP 500"); expect(calls).toBe(2);`],
      ],
      [["In production you'd also wait longer between attempts (exponential backoff)."], ["Em produção também esperarias mais entre tentativas (backoff exponencial)."]],
    ),
    step(
      "Last step: `loadAll(fetchers)` loads several lists **in parallel** with `Promise.all` and returns one flat array. 🎉",
      "Último passo: `loadAll(fetchers)` carrega várias listas **em paralelo** com `Promise.all` e devolve um único array. 🎉",
      upTo(todo, 8),
      [
        ["Merges all lists", "Junta todas as listas", `${FAKE}\nexpect(await loadAll([ok([1, 2]), ok([3])])).toEqual([1, 2, 3]);`],
        ["Runs in parallel, not one after another", "Corre em paralelo, não uma a seguir à outra", `const slow = async () => { await sleep(150); return { ok: true, status: 200, json: async () => [1] }; }; const t = Date.now(); await loadAll([slow, slow, slow]); expect(Date.now() - t < 400).toBe(true);`],
      ],
      [["Sequential `await` in a loop takes the sum of the times; `Promise.all` takes the longest one."], ["`await` em sequência num loop demora a soma dos tempos; o `Promise.all` demora o mais lento."]],
    ),
  ],
};

export const projects: WorkshopProjectInput[] = [withVideos(shoppingCart, videos.shoppingCart), withVideos(todos, videos.todos)];
