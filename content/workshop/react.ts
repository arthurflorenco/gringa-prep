import type { WorkshopProjectInput } from "@/lib/workshop/schema";
import { withVideos, type ProjectDraft, step, upTo } from "./_helpers";
import { videos } from "./videos-react";

/* ───────────── Projeto 1: tipar uma API (TypeScript) ───────────── */

const api = [
  `type Status = "active" | "suspended";\n\ntype User = {\n  id: number;\n  name: string;\n  email: string;\n  status: Status;\n};`,
  `function isActive(user: User): boolean {\n  return user.status === "active";\n}`,
  `type ApiResponse<T> = { ok: true; data: T } | { ok: false; error: string };`,
  `function unwrap<T>(res: ApiResponse<T>): T {\n  if (!res.ok) throw new Error(res.error);\n  return res.data;\n}`,
  `function parseUser(input: unknown): User {\n  if (typeof input !== "object" || input === null) throw new Error("Invalid user");\n  const u = input as Record<string, unknown>;\n  if (typeof u.id !== "number" || typeof u.name !== "string" || typeof u.email !== "string") throw new Error("Invalid user");\n  if (u.status !== "active" && u.status !== "suspended") throw new Error("Invalid status");\n  return { id: u.id, name: u.name, email: u.email, status: u.status };\n}`,
  `function activeNames(users: User[]): string[] {\n  return users.filter(isActive).map((u) => u.name);\n}`,
  `const users: User[] = [\n  { id: 1, name: "Ana", email: "ana@example.com", status: "active" },\n  { id: 2, name: "Bruno", email: "bruno@example.com", status: "suspended" },\n];\n\nfunction UserBadge({ user }: { user: User }) {\n  return <span className={isActive(user) ? "badge active" : "badge"}>{user.name}</span>;\n}\n\nexport function App() {\n  return (\n    <div>\n      {users.map((u) => (\n        <UserBadge key={u.id} user={u} />\n      ))}\n    </div>\n  );\n}`,
];

const SAMPLE = `const ana = { id: 1, name: "Ana", email: "ana@example.com", status: "active" };`;

const tsApi: ProjectDraft = {
  id: "ts-typed-api",
  track: "react",
  icon: "🔷",
  title: "Type a users API",
  description: "Union types, object types, typed functions, generics, discriminated unions, narrowing `unknown` — and your first typed React component.",
  start: "// Types and helpers for a users API.\n",
  pt: {
    title: "Tipa uma API de utilizadores",
    description: "Union types, tipos de objeto, funções tipadas, generics, discriminated unions, narrowing de `unknown` — e o teu primeiro componente React tipado.",
  },
  steps: [
    step(
      "Describe the data first. Create a union type `Status` (`\"active\"` or `\"suspended\"`) and an object type `User` with `id: number`, `name: string`, `email: string` and `status: Status`.",
      "Descreve primeiro os dados. Cria um union type `Status` (`\"active\"` ou `\"suspended\"`) e um tipo de objeto `User` com `id: number`, `name: string`, `email: string` e `status: Status`.",
      upTo(api, 1),
      [
        ["Status is a union of the two values", "Status é um union dos dois valores", `expect(/type\\s+Status\\s*=/.test(source) && source.includes('"active"') && source.includes('"suspended"')).toBe(true);`],
        ["User has id, name, email and status", "User tem id, name, email e status", `expect(/type\\s+User\\s*=|interface\\s+User/.test(source)).toBe(true); for (const f of ["id: number", "name: string", "email: string", "status: Status"]) expect(source.replace(/\\s+/g, " ")).toContain(f);`],
      ],
      [["`type` and `interface` both work for objects; unions need `type`."], ["`type` e `interface` servem para objetos; unions precisam de `type`."]],
    ),
    step(
      "Write a typed function `isActive(user: User): boolean`.",
      "Escreve uma função tipada `isActive(user: User): boolean`.",
      upTo(api, 2),
      [
        ["Typed parameter and return", "Parâmetro e retorno tipados", `expect(/function\\s+isActive\\s*\\(\\s*user\\s*:\\s*User\\s*\\)\\s*:\\s*boolean/.test(source)).toBe(true);`],
        ["Works", "Funciona", `${SAMPLE}\nexpect(isActive(ana)).toBe(true); expect(isActive({ ...ana, status: "suspended" })).toBe(false);`],
      ],
    ),
    step(
      "APIs either succeed or fail. Model it with a **generic discriminated union**:\n\n```ts\ntype ApiResponse<T> = { ok: true; data: T } | { ok: false; error: string };\n```\n\n`T` is a placeholder: `ApiResponse<User>`, `ApiResponse<User[]>`…",
      "As APIs ou correm bem ou falham. Modela isso com um **discriminated union genérico**:\n\n```ts\ntype ApiResponse<T> = { ok: true; data: T } | { ok: false; error: string };\n```\n\n`T` é um marcador: `ApiResponse<User>`, `ApiResponse<User[]>`…",
      upTo(api, 3),
      [
        ["ApiResponse is generic", "ApiResponse é genérico", `expect(/type\\s+ApiResponse\\s*<\\s*T\\s*>/.test(source)).toBe(true);`],
        ["It has an ok: true and an ok: false branch", "Tem um ramo ok: true e um ok: false", `const s = source.replace(/\\s+/g, ""); expect(s.includes("ok:true") && s.includes("ok:false")).toBe(true);`],
      ],
    ),
    step(
      "Write `unwrap<T>(res: ApiResponse<T>): T`. Checking `res.ok` **narrows** the type: after `if (!res.ok) throw new Error(res.error)`, TypeScript knows `res.data` exists.",
      "Escreve `unwrap<T>(res: ApiResponse<T>): T`. Verificar `res.ok` faz **narrowing** do tipo: depois de `if (!res.ok) throw new Error(res.error)`, o TypeScript sabe que `res.data` existe.",
      upTo(api, 4),
      [
        ["Generic signature", "Assinatura genérica", `expect(/function\\s+unwrap\\s*<\\s*T\\s*>/.test(source)).toBe(true);`],
        ["Returns data when ok", "Devolve data quando ok", `expect(unwrap({ ok: true, data: 42 })).toBe(42);`],
        ["Throws the error otherwise", "Lança o erro caso contrário", `expect(() => unwrap({ ok: false, error: "Not found" })).toThrow("Not found");`],
      ],
    ),
    step(
      "Data from the network is `unknown` — types don't exist at runtime! Write `parseUser(input: unknown): User` that checks every field with `typeof` and throws `\"Invalid user\"` (or `\"Invalid status\"`) when something is wrong.",
      "Dados da rede são `unknown` — os tipos não existem em runtime! Escreve `parseUser(input: unknown): User`, que verifica cada campo com `typeof` e lança `\"Invalid user\"` (ou `\"Invalid status\"`) quando algo está mal.",
      upTo(api, 5),
      [
        ["Accepts a valid user", "Aceita um utilizador válido", `${SAMPLE}\nexpect(parseUser(ana)).toEqual(ana);`],
        ["Rejects a missing field", "Rejeita um campo em falta", `expect(() => parseUser({ id: 1, name: "Ana" })).toThrow("Invalid");`],
        ["Rejects an unknown status", "Rejeita um status desconhecido", `${SAMPLE}\nexpect(() => parseUser({ ...ana, status: "deleted" })).toThrow("Invalid status");`],
        ["Rejects null and strings", "Rejeita null e strings", `expect(() => parseUser(null)).toThrow("Invalid"); expect(() => parseUser("ana")).toThrow("Invalid");`],
      ],
      [["In real projects a library like Zod does this for you: `UserSchema.parse(json)`."], ["Em projetos reais, uma biblioteca como o Zod faz isto por ti: `UserSchema.parse(json)`."]],
    ),
    step(
      "Write `activeNames(users: User[]): string[]` — the names of active users. You can pass `isActive` straight to `filter`.",
      "Escreve `activeNames(users: User[]): string[]` — os nomes dos utilizadores ativos. Podes passar o `isActive` diretamente ao `filter`.",
      upTo(api, 6),
      [
        ["Typed array parameter and return", "Parâmetro e retorno de arrays tipados", `expect(/activeNames\\s*\\(\\s*users\\s*:\\s*User\\[\\]\\s*\\)\\s*:\\s*string\\[\\]/.test(source)).toBe(true);`],
        ["Only active names", "Só os nomes ativos", `${SAMPLE}\nexpect(activeNames([ana, { ...ana, id: 2, name: "Bruno", status: "suspended" }])).toEqual(["Ana"]);`],
      ],
    ),
    step(
      "Your first React component! Create `const users: User[]` with two users, a `UserBadge({ user }: { user: User })` that returns `<span className=\"badge active\">` for active users (just `\"badge\"` otherwise) with the name, and `export function App()` rendering a badge per user (`key={u.id}`). Check the preview. 🎉",
      "O teu primeiro componente React! Cria `const users: User[]` com dois utilizadores, um `UserBadge({ user }: { user: User })` que devolve `<span className=\"badge active\">` para os ativos (só `\"badge\"` nos outros) com o nome, e `export function App()` que mostra um badge por utilizador (`key={u.id}`). Vê o preview. 🎉",
      upTo(api, 7),
      [
        ["App renders one badge per user", "App mostra um badge por utilizador", `await render(<App />); expect($$(".badge").length).toBe(users.length);`],
        ["Active users get the active class", "Utilizadores ativos têm a classe active", `await render(<App />); expect($$(".badge.active").length).toBe(users.filter((u) => u.status === "active").length);`],
        ["Props are typed", "As props estão tipadas", `expect(/UserBadge\\s*\\(\\s*\\{\\s*user\\s*\\}\\s*:\\s*\\{\\s*user\\s*:\\s*User\\s*\\}\\s*\\)/.test(source)).toBe(true);`],
      ],
    ),
  ],
};

/* ───────────── Projeto 2: app de contactos (React) ───────────── */

const IMPORT = `import { useState } from "react";`;
const DATA = `type Contact = { id: number; name: string; email: string };\n\nconst initialContacts: Contact[] = [\n  { id: 1, name: "Ana Silva", email: "ana@example.com" },\n  { id: 2, name: "Bruno Costa", email: "bruno@example.com" },\n  { id: 3, name: "Carla Dias", email: "carla@example.com" },\n];`;
const DATA_UNTYPED = `const initialContacts = [\n  { id: 1, name: "Ana Silva", email: "ana@example.com" },\n  { id: 2, name: "Bruno Costa", email: "bruno@example.com" },\n  { id: 3, name: "Carla Dias", email: "carla@example.com" },\n];`;
const CARD = `function ContactCard({ contact }: { contact: Contact }) {\n  return (\n    <li>\n      <strong>{contact.name}</strong> <span>{contact.email}</span>\n    </li>\n  );\n}`;
const CARD_FAV = `function ContactCard({ contact, isFavorite, onToggle }: { contact: Contact; isFavorite: boolean; onToggle: () => void }) {\n  return (\n    <li>\n      <strong>{contact.name}</strong> <span>{contact.email}</span>\n      <button onClick={onToggle}>{isFavorite ? "★" : "☆"}</button>\n    </li>\n  );\n}`;
const LIST = `      <ul>\n        {visible.map((c) => (\n          <ContactCard key={c.id} contact={c} />\n        ))}\n      </ul>`;
const LIST_FAV = `        <ul>\n          {visible.map((c) => (\n            <ContactCard key={c.id} contact={c} isFavorite={favorites.includes(c.id)} onToggle={() => toggleFavorite(c.id)} />\n          ))}\n        </ul>`;
const SEARCH = `      <input placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} />`;
const FILTER = (from: string) => `  const visible = ${from}.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()));`;
const EMPTY = (list: string) => `      {visible.length === 0 ? (\n        <p>No contacts found</p>\n      ) : (\n${list}\n      )}`;
const FAV_STATE = `  const [favorites, setFavorites] = useState<number[]>([]);\n  const toggleFavorite = (id: number) =>\n    setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));`;
const ADD_STATE = `  const [contacts, setContacts] = useState<Contact[]>(initialContacts);\n  const [name, setName] = useState("");\n  const add = () => {\n    setContacts([...contacts, { id: contacts.length + 1, name: name.trim(), email: "" }]);\n    setName("");\n  };`;
const ADD_FORM = (disabled: boolean) =>
  `      <div>\n        <input placeholder="New contact name" value={name} onChange={(e) => setName(e.target.value)} />\n        <button onClick={add}${disabled ? " disabled={!name.trim()}" : ""}>Add</button>\n      </div>`;
const app = (state: string[], body: string[]) => `export function App() {\n${state.join("\n")}${state.length ? "\n" : ""}  return (\n    <main>\n      <h1>Contacts</h1>\n${body.join("\n")}\n    </main>\n  );\n}`;
const file = (...parts: string[]) => parts.join("\n\n");

const S1 = file(IMPORT, app([], []));
const S2 = file(IMPORT, DATA_UNTYPED, app([], [`      <ul>\n        {initialContacts.map((c) => (\n          <li key={c.id}>{c.name}</li>\n        ))}\n      </ul>`]));
const S3 = file(IMPORT, DATA, CARD, app([], [LIST.replace("visible.map", "initialContacts.map")]));
const S4 = file(IMPORT, DATA, CARD, app([`  const [query, setQuery] = useState("");`, FILTER("initialContacts")], [SEARCH, LIST]));
const S5 = file(IMPORT, DATA, CARD, app([`  const [query, setQuery] = useState("");`, FILTER("initialContacts")], [SEARCH, EMPTY(LIST.replace(/^ {6}/gm, "        "))]));
const FAV_P = `      <p>{favorites.length} favorite(s)</p>`;
const S6 = file(IMPORT, DATA, CARD_FAV, app([`  const [query, setQuery] = useState("");`, FAV_STATE, FILTER("initialContacts")], [FAV_P, SEARCH, EMPTY(LIST_FAV)]));
const S7 = file(IMPORT, DATA, CARD_FAV, app([ADD_STATE, `  const [query, setQuery] = useState("");`, FAV_STATE, FILTER("contacts")], [FAV_P, ADD_FORM(false), SEARCH, EMPTY(LIST_FAV)]));
const S8 = file(IMPORT, DATA, CARD_FAV, app([ADD_STATE, `  const [query, setQuery] = useState("");`, FAV_STATE, FILTER("contacts")], [FAV_P, ADD_FORM(true), SEARCH, EMPTY(LIST_FAV)]));

const addBtn = `$$("button").find((b) => b.textContent === "Add")`;

const contactsApp: ProjectDraft = {
  id: "react-contacts",
  track: "react",
  icon: "📇",
  title: "Build a contacts app in React",
  description: "Components and props, rendering lists with keys, useState, controlled inputs, derived state, conditional rendering, lifting state up and immutable updates.",
  start: `${IMPORT}\n\nexport function App() {\n  return <main></main>;\n}`,
  pt: {
    title: "Cria uma app de contactos em React",
    description: "Componentes e props, listas com keys, useState, inputs controlados, estado derivado, renderização condicional, levantar o estado e atualizações imutáveis.",
  },
  steps: [
    step(
      "A component is a function that returns JSX. Inside `<main>`, add an `<h1>` with the text `Contacts`. Watch the preview on the right.",
      "Um componente é uma função que devolve JSX. Dentro do `<main>`, acrescenta um `<h1>` com o texto `Contacts`. Olha para o preview à direita.",
      S1,
      [["App renders an h1 \"Contacts\"", "App mostra um h1 \"Contacts\"", `await render(<App />); expect(text("h1")).toBe("Contacts");`]],
    ),
    step(
      "Create `initialContacts` (outside the component) with three `{ id, name, email }` objects, and render them as a `<ul>` with one `<li>` per contact using `map`. Every item needs a **`key`** — use the id.",
      "Cria `initialContacts` (fora do componente) com três objetos `{ id, name, email }` e mostra-os num `<ul>` com um `<li>` por contacto, usando `map`. Cada item precisa de uma **`key`** — usa o id.",
      S2,
      [
        ["Renders 3 list items", "Mostra 3 itens", `await render(<App />); expect($$("li")).toHaveLength(3);`],
        ["Shows the names", "Mostra os nomes", `await render(<App />); expect(text("ul")).toContain(initialContacts[0].name);`],
        ["Uses a key", "Usa uma key", `expect(/key=\\{/.test(source)).toBe(true);`],
      ],
      [["Keys let React know which item is which when the list changes. Don't use the array index when items can move."], ["As keys deixam o React saber que item é qual quando a lista muda. Não uses o índice do array se os itens puderem mudar de lugar."]],
    ),
    step(
      "Split it up: add `type Contact = { id: number; name: string; email: string }`, type the array as `Contact[]`, and create a `ContactCard({ contact }: { contact: Contact })` component that renders the `<li>` with the name in `<strong>` and the email in `<span>`. Use it in the `map`.",
      "Divide em partes: acrescenta `type Contact = { id: number; name: string; email: string }`, tipa o array como `Contact[]` e cria um componente `ContactCard({ contact }: { contact: Contact })` que mostra o `<li>` com o nome em `<strong>` e o email em `<span>`. Usa-o no `map`.",
      S3,
      [
        ["There is a typed ContactCard component", "Há um componente ContactCard tipado", `expect(/function\\s+ContactCard\\s*\\(\\s*\\{\\s*contact\\s*\\}\\s*:\\s*\\{\\s*contact\\s*:\\s*Contact\\s*\\}/.test(source)).toBe(true);`],
        ["Each li shows name and email", "Cada li mostra nome e email", `await render(<App />); expect($$("li strong")).toHaveLength(3); expect(text("li span")).toContain("@");`],
      ],
    ),
    step(
      "Add a search box. Keep the text in state with `useState(\"\")`, make the input **controlled** (`value` + `onChange`), and compute `visible` = contacts whose name includes the query (case-insensitive). Render `visible` instead.\n\n```tsx\n<input placeholder=\"Search\" value={query} onChange={(e) => setQuery(e.target.value)} />\n```",
      "Acrescenta uma caixa de pesquisa. Guarda o texto no state com `useState(\"\")`, torna o input **controlado** (`value` + `onChange`) e calcula `visible` = contactos cujo nome inclui a pesquisa (sem distinguir maiúsculas). Mostra o `visible`.\n\n```tsx\n<input placeholder=\"Search\" value={query} onChange={(e) => setQuery(e.target.value)} />\n```",
      S4,
      [
        ["There is a search input", "Há um input de pesquisa", `await render(<App />); expect($("input[placeholder='Search']")).toBeTruthy();`],
        ["Typing filters the list", "Escrever filtra a lista", `await render(<App />); await typeInto($("input[placeholder='Search']"), "ana"); expect($$("li")).toHaveLength(1);`],
        ["It's case-insensitive", "Não distingue maiúsculas", `await render(<App />); await typeInto($("input[placeholder='Search']"), "BRUNO"); expect($$("li")).toHaveLength(1);`],
      ],
      [["`visible` is **derived** state: compute it during render, don't store it in another useState."], ["O `visible` é estado **derivado**: calcula-o durante o render, não o guardes noutro useState."]],
    ),
    step(
      "When nothing matches, show `<p>No contacts found</p>` instead of the list (conditional rendering with `? :`).",
      "Quando nada corresponde, mostra `<p>No contacts found</p>` em vez da lista (renderização condicional com `? :`).",
      S5,
      [
        ["Shows the empty message", "Mostra a mensagem de vazio", `await render(<App />); await typeInto($("input[placeholder='Search']"), "zzz"); expect(text()).toContain("No contacts found"); expect($("ul")).toBe(null);`],
        ["No message when there are results", "Sem mensagem quando há resultados", `await render(<App />); expect(text().includes("No contacts found")).toBe(false);`],
      ],
    ),
    step(
      "Favorites! Keep `favorites` (an array of ids) in `App` and pass `isFavorite` and `onToggle` to each `ContactCard`, which renders a `<button>` (`★` or `☆`). Show `<p>{favorites.length} favorite(s)</p>` under the title.\n\nThis is **lifting state up**: the parent owns the state, children get props and callbacks.",
      "Favoritos! Guarda `favorites` (um array de ids) no `App` e passa `isFavorite` e `onToggle` a cada `ContactCard`, que mostra um `<button>` (`★` ou `☆`). Mostra `<p>{favorites.length} favorite(s)</p>` por baixo do título.\n\nIsto é **levantar o estado**: o pai é dono do estado, os filhos recebem props e callbacks.",
      S6,
      [
        ["Each contact has a button", "Cada contacto tem um botão", `await render(<App />); expect($$("li button")).toHaveLength(3);`],
        ["Clicking marks a favorite", "Clicar marca um favorito", `await render(<App />); await click($("li button")); expect(text()).toContain("1 favorite"); expect($("li button").textContent).toBe("★");`],
        ["Clicking again removes it", "Clicar de novo tira-o", `await render(<App />); await click($("li button")); await click($("li button")); expect(text()).toContain("0 favorite");`],
      ],
      [["Update arrays immutably: `[...f, id]` to add, `f.filter(x => x !== id)` to remove."], ["Atualiza arrays sem os alterar: `[...f, id]` para juntar, `f.filter(x => x !== id)` para tirar."]],
    ),
    step(
      "Let users add contacts. Move the list into state: `useState<Contact[]>(initialContacts)` (and filter `contacts`). Add an input with `placeholder=\"New contact name\"` and a `<button>Add</button>` that appends `{ id: contacts.length + 1, name, email: \"\" }` and clears the input.",
      "Deixa adicionar contactos. Passa a lista para o state: `useState<Contact[]>(initialContacts)` (e filtra `contacts`). Junta um input com `placeholder=\"New contact name\"` e um `<button>Add</button>` que acrescenta `{ id: contacts.length + 1, name, email: \"\" }` e limpa o input.",
      S7,
      [
        ["Adding a name adds a contact", "Escrever um nome e adicionar junta um contacto", `await render(<App />); await typeInto($("input[placeholder='New contact name']"), "Diego"); await click(${addBtn}); expect($$("li")).toHaveLength(4); expect(text("ul")).toContain("Diego");`],
        ["The input is cleared after adding", "O input fica vazio depois de adicionar", `await render(<App />); await typeInto($("input[placeholder='New contact name']"), "Diego"); await click(${addBtn}); expect($("input[placeholder='New contact name']").value).toBe("");`],
      ],
    ),
    step(
      "Don't allow empty names: disable the Add button while the trimmed name is empty — `disabled={!name.trim()}`. 🎉",
      "Não permitas nomes vazios: desativa o botão Add enquanto o nome sem espaços estiver vazio — `disabled={!name.trim()}`. 🎉",
      S8,
      [
        ["Add is disabled when empty", "Add está desativado quando vazio", `await render(<App />); expect(${addBtn}.disabled).toBe(true);`],
        ["Add is enabled after typing", "Add fica ativo depois de escrever", `await render(<App />); await typeInto($("input[placeholder='New contact name']"), "Eva"); expect(${addBtn}.disabled).toBe(false);`],
        ["Spaces only still disabled", "Só espaços continua desativado", `await render(<App />); await typeInto($("input[placeholder='New contact name']"), "   "); expect(${addBtn}.disabled).toBe(true);`],
      ],
    ),
  ],
};

/* ───────────── Projeto 3: hooks próprios ───────────── */

const HOOK_IMPORT = `import { useEffect, useRef, useState } from "react";`;
const hooks = [
  `export function useToggle(initial = false) {\n  const [on, setOn] = useState(initial);\n  const toggle = () => setOn((v) => !v);\n  return [on, toggle] as const;\n}`,
  `export function useLocalStorage<T>(key: string, initial: T) {\n  const [value, setValue] = useState<T>(() => {\n    const raw = localStorage.getItem(key);\n    if (raw === null) return initial;\n    try {\n      return JSON.parse(raw) as T;\n    } catch {\n      return initial;\n    }\n  });\n  useEffect(() => {\n    localStorage.setItem(key, JSON.stringify(value));\n  }, [key, value]);\n  return [value, setValue] as const;\n}`,
  `export function useDebounce<T>(value: T, ms: number): T {\n  const [debounced, setDebounced] = useState(value);\n  useEffect(() => {\n    const t = setTimeout(() => setDebounced(value), ms);\n    return () => clearTimeout(t);\n  }, [value, ms]);\n  return debounced;\n}`,
  `type FetchState<T> = { data: T | null; error: string | null; loading: boolean };\n\nexport function useFetch<T>(url: string, fetcher: (url: string) => Promise<T>): FetchState<T> {\n  const [state, setState] = useState<FetchState<T>>({ data: null, error: null, loading: true });\n  useEffect(() => {\n    let cancelled = false;\n    setState({ data: null, error: null, loading: true });\n    fetcher(url).then(\n      (data) => !cancelled && setState({ data, error: null, loading: false }),\n      (e) => !cancelled && setState({ data: null, error: e instanceof Error ? e.message : String(e), loading: false }),\n    );\n    return () => {\n      cancelled = true;\n    };\n  }, [url, fetcher]);\n  return state;\n}`,
  `export function usePrevious<T>(value: T): T | undefined {\n  const ref = useRef<T | undefined>(undefined);\n  useEffect(() => {\n    ref.current = value;\n  }, [value]);\n  return ref.current;\n}`,
];
const hooksUpTo = (n: number) => `${HOOK_IMPORT}\n\n${upTo(hooks, n)}`;

const FETCH_FAKES = `const later = (ms, v, fail) => new Promise((res, rej) => setTimeout(() => (fail ? rej(new Error(v)) : res(v)), ms));`;

const customHooks: ProjectDraft = {
  id: "react-custom-hooks",
  track: "react",
  icon: "🪝",
  title: "Write your own React hooks",
  description: "useToggle, useLocalStorage, useDebounce, useFetch (loading, errors and race conditions) and usePrevious — the hooks interviewers ask you to write live.",
  start: `${HOOK_IMPORT}\n\n// Custom hooks. Each step adds one.\n`,
  pt: {
    title: "Escreve os teus próprios hooks de React",
    description: "useToggle, useLocalStorage, useDebounce, useFetch (loading, erros e race conditions) e usePrevious — os hooks que os entrevistadores pedem para escrever ao vivo.",
  },
  steps: [
    step(
      "A custom hook is a function whose name starts with `use` and that calls other hooks. Write `useToggle(initial = false)` returning `[on, toggle]` (use `as const` so TypeScript keeps the tuple types).",
      "Um hook próprio é uma função cujo nome começa por `use` e que chama outros hooks. Escreve `useToggle(initial = false)`, que devolve `[on, toggle]` (usa `as const` para o TypeScript manter os tipos do tuplo).",
      hooksUpTo(1),
      [
        ["Starts with the initial value", "Começa com o valor inicial", `function C() { const [on] = useToggle(true); return <p>{String(on)}</p>; } await render(<C />); expect(text("p")).toBe("true");`],
        ["toggle flips it", "toggle inverte-o", `function C() { const [on, toggle] = useToggle(); return <button onClick={toggle}>{String(on)}</button>; } await render(<C />); await click($("button")); expect(text("button")).toBe("true"); await click($("button")); expect(text("button")).toBe("false");`],
      ],
      [["Use the function form `setOn((v) => !v)` so rapid clicks don't read a stale value."], ["Usa a forma de função `setOn((v) => !v)` para cliques rápidos não lerem um valor antigo."]],
    ),
    step(
      "Write `useLocalStorage<T>(key, initial)`: like `useState`, but starts from the saved JSON in `localStorage` (or `initial`) and saves on every change with `useEffect`. Read storage in the **lazy initializer** `useState(() => …)` so it runs only once.",
      "Escreve `useLocalStorage<T>(key, initial)`: como o `useState`, mas começa pelo JSON guardado no `localStorage` (ou pelo `initial`) e guarda em cada mudança com `useEffect`. Lê o storage no **inicializador preguiçoso** `useState(() => …)` para correr só uma vez.",
      hooksUpTo(2),
      [
        ["Reads the saved value", "Lê o valor guardado", `localStorage.setItem("ws-test-name", JSON.stringify("Ana")); function C() { const [v] = useLocalStorage("ws-test-name", "x"); return <p>{v}</p>; } await render(<C />); expect(text("p")).toBe("Ana"); localStorage.removeItem("ws-test-name");`],
        ["Falls back to the initial value", "Usa o valor inicial quando não há nada", `localStorage.removeItem("ws-test-none"); function C() { const [v] = useLocalStorage("ws-test-none", 7); return <p>{v}</p>; } await render(<C />); expect(text("p")).toBe("7"); localStorage.removeItem("ws-test-none");`],
        ["Saves changes as JSON", "Guarda as mudanças em JSON", `localStorage.removeItem("ws-test-n"); function C() { const [n, setN] = useLocalStorage("ws-test-n", 0); return <button onClick={() => setN(n + 1)}>{n}</button>; } await render(<C />); await click($("button")); expect(localStorage.getItem("ws-test-n")).toBe("1"); localStorage.removeItem("ws-test-n");`],
      ],
      [["Wrap `JSON.parse` in try/catch — users (and old versions of your app) can leave garbage in storage."], ["Envolve o `JSON.parse` em try/catch — os utilizadores (e versões antigas da app) podem deixar lixo no storage."]],
    ),
    step(
      "Write `useDebounce(value, ms)`: returns `value`, but only after it stopped changing for `ms`. Set a timeout in `useEffect` and **clear it in the cleanup** — that's the whole trick.",
      "Escreve `useDebounce(value, ms)`: devolve o `value`, mas só depois de ele parar de mudar durante `ms`. Põe um timeout no `useEffect` e **limpa-o no cleanup** — é esse o truque todo.",
      hooksUpTo(3),
      [
        ["Waits before updating", "Espera antes de atualizar", `function C() { const [q, setQ] = useState(""); const d = useDebounce(q, 40); return <div><input value={q} onChange={(e) => setQ(e.target.value)} /><span>{d}</span></div>; } await render(<C />); await typeInto($("input"), "react"); expect(text("span")).toBe(""); await wait(80); expect(text("span")).toBe("react");`],
        ["Only the last value lands", "Só o último valor chega", `function C() { const [q, setQ] = useState(""); const d = useDebounce(q, 50); return <div><input value={q} onChange={(e) => setQ(e.target.value)} /><span>{d}</span></div>; } await render(<C />); await typeInto($("input"), "a"); await wait(20); await typeInto($("input"), "ab"); await wait(20); expect(text("span")).toBe(""); await wait(70); expect(text("span")).toBe("ab");`],
      ],
    ),
    step(
      "Write `useFetch(url, fetcher)` returning `{ data, error, loading }`. Start loading, then set data or the error message. **Race condition:** if `url` changes before the old request finishes, ignore the old result — set a `cancelled` flag in the cleanup.",
      "Escreve `useFetch(url, fetcher)`, que devolve `{ data, error, loading }`. Começa em loading, depois põe os dados ou a mensagem de erro. **Race condition:** se o `url` mudar antes de o pedido antigo acabar, ignora o resultado antigo — marca uma flag `cancelled` no cleanup.",
      hooksUpTo(4),
      [
        ["Loading, then data", "Loading e depois os dados", `${FETCH_FAKES}\nconst f = (u) => later(10, "hello " + u); function C() { const { data, loading } = useFetch("ana", f); return <p>{loading ? "loading" : data}</p>; } await render(<C />); expect(text("p")).toBe("loading"); await wait(40); expect(text("p")).toBe("hello ana");`],
        ["Shows the error", "Mostra o erro", `${FETCH_FAKES}\nconst f = () => later(10, "Not found", true); function C() { const { error, loading } = useFetch("x", f); return <p>{loading ? "loading" : error}</p>; } await render(<C />); await wait(40); expect(text("p")).toBe("Not found");`],
        ["Ignores a stale response", "Ignora uma resposta antiga", `${FETCH_FAKES}\nconst f = (u) => later(u === "slow" ? 80 : 10, u); function C() { const [url, setUrl] = useState("slow"); const { data } = useFetch(url, f); return <button onClick={() => setUrl("fast")}>{data ?? "…"}</button>; } await render(<C />); await click($("button")); await wait(130); expect(text("button")).toBe("fast");`],
      ],
      [["In a real app use `AbortController` to cancel the request too — and libraries like TanStack Query handle all of this."], ["Numa app real usa também o `AbortController` para cancelar o pedido — e bibliotecas como o TanStack Query tratam disto tudo."]],
    ),
    step(
      "Last one: `usePrevious(value)` returns the value from the **previous** render (`undefined` on the first). Keep it in a `useRef` and update it in `useEffect`, which runs after render. 🎉",
      "Último: `usePrevious(value)` devolve o valor do render **anterior** (`undefined` no primeiro). Guarda-o num `useRef` e atualiza-o no `useEffect`, que corre depois do render. 🎉",
      hooksUpTo(5),
      [
        ["undefined on the first render", "undefined no primeiro render", `function C() { const p = usePrevious(1); return <p>{String(p)}</p>; } await render(<C />); expect(text("p")).toBe("undefined");`],
        ["Returns the previous value", "Devolve o valor anterior", `function C() { const [n, setN] = useState(0); const prev = usePrevious(n); return <button onClick={() => setN(n + 1)}>{n}|{String(prev)}</button>; } await render(<C />); await click($("button")); expect(text("button")).toBe("1|0"); await click($("button")); expect(text("button")).toBe("2|1");`],
      ],
    ),
  ],
};

export const projects: WorkshopProjectInput[] = [withVideos(tsApi, videos.tsApi), withVideos(contactsApp, videos.contactsApp), withVideos(customHooks, videos.customHooks)];
