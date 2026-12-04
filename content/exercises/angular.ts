import type { ExerciseInput } from "@/lib/content/schema";
import { quiz, review } from "./_helpers";

/**
 * Angular para quem vem de React. O código corre no runner de TypeScript da app (sem Angular de verdade):
 * as classes imitam um Pipe e um Service, e os testes usam `expect` como no Jest.
 */
type Written = { title: string; prompt: string; rubric: string[]; modelAnswer: string; followUp?: string };
const concept = (topic: string, id: string, difficulty: 1 | 2 | 3, rubricKeys: string[][], en: Written, pt: Written): ExerciseInput => ({
  id,
  kind: "concept",
  topic,
  title: en.title,
  prompt: en.prompt,
  difficulty,
  estimatedMin: 6,
  tags: ["interview-classic", "angular"],
  modelAnswer: en.modelAnswer,
  rubric: en.rubric,
  rubricKeys,
  pt: { title: pt.title, prompt: pt.prompt, modelAnswer: pt.modelAnswer, rubric: pt.rubric },
});

const A = "angular";

export const exercises: ExerciseInput[] = [
  // ---------------- código (TypeScript) ----------------
  {
    id: "ng-truncate-pipe",
    kind: "code",
    topic: A,
    title: "Angular pipe: truncate",
    prompt:
      "In Angular, a **pipe** formats a value inside a template: `{{ policy.description | truncate:20 }}`. A pipe is a class with a `transform` method.\n\nImplement `TruncatePipe.transform(value, limit = 10, suffix = \"…\")`:\n\n- `null` or `undefined` → `\"\"`;\n- if the text fits in `limit` characters, return it unchanged;\n- otherwise cut it to `limit` characters, remove trailing spaces, and add `suffix`.\n\n```ts\nnew TruncatePipe().transform(\"Life insurance policy\", 14) // \"Life insurance…\"\n```\n\n(In a real app the class has `@Pipe({ name: \"truncate\", standalone: true })` on top; here we test only the logic, like a Jest unit test would.)",
    difficulty: 1,
    estimatedMin: 8,
    tags: ["angular", "typescript", "pipe"],
    language: "ts",
    starter:
      "export class TruncatePipe {\n  transform(value: string | null | undefined, limit = 10, suffix = \"…\"): string {\n    // your code here\n    return \"\";\n  }\n}\n",
    solution:
      "export class TruncatePipe {\n  transform(value: string | null | undefined, limit = 10, suffix = \"…\"): string {\n    if (value == null) return \"\";\n    if (value.length <= limit) return value;\n    return value.slice(0, limit).trimEnd() + suffix;\n  }\n}\n",
    hints: ["`value == null` is true for both `null` and `undefined`.", "`value.slice(0, limit).trimEnd() + suffix` cuts, removes trailing spaces and adds the suffix."],
    explanation:
      "Pipes should be **pure**: same input → same output, no side effects. Angular then only re-runs them when the input changes, which is cheap. Because the logic is a plain method, you can unit test it with Jest without rendering anything — the same reason React developers extract logic into plain functions.",
    tests: [
      { name: "short text is unchanged", code: "expect(new TruncatePipe().transform(\"Hello\", 10)).toBe(\"Hello\");" },
      { name: "long text is cut and gets the suffix", code: "expect(new TruncatePipe().transform(\"Life insurance policy\", 14)).toBe(\"Life insurance…\");" },
      { name: "null and undefined become an empty string", code: "const p = new TruncatePipe();\nexpect(p.transform(null)).toBe(\"\");\nexpect(p.transform(undefined)).toBe(\"\");" },
      { name: "default limit is 10", code: "expect(new TruncatePipe().transform(\"abcdefghijklmnop\")).toBe(\"abcdefghij…\");" },
      { name: "trailing spaces are removed before the suffix", hidden: true, code: "expect(new TruncatePipe().transform(\"Life insurance policy\", 5, \"...\")).toBe(\"Life...\");" },
    ],
    pt: {
      title: "Pipe de Angular: truncate",
      prompt:
        "Em Angular, um **pipe** formata um valor dentro de um template: `{{ policy.description | truncate:20 }}`. Um pipe é uma classe com um método `transform`.\n\nImplementa `TruncatePipe.transform(value, limit = 10, suffix = \"…\")`:\n\n- `null` ou `undefined` → `\"\"`;\n- se o texto couber em `limit` caracteres, devolve-o igual;\n- senão corta-o em `limit` caracteres, tira os espaços do fim e junta o `suffix`.\n\n```ts\nnew TruncatePipe().transform(\"Life insurance policy\", 14) // \"Life insurance…\"\n```\n\n(Numa app real a classe tem `@Pipe({ name: \"truncate\", standalone: true })` por cima; aqui testamos só a lógica, como faria um teste unitário com Jest.)",
      hints: ["`value == null` é verdadeiro tanto para `null` como para `undefined`.", "`value.slice(0, limit).trimEnd() + suffix` corta, tira os espaços do fim e junta o sufixo."],
      explanation:
        "Os pipes devem ser **puros**: o mesmo input dá o mesmo output, sem efeitos secundários. Assim o Angular só os volta a correr quando o input muda, o que é barato. Como a lógica é um método simples, podes testá-la com Jest sem renderizar nada — a mesma razão por que em React se extrai a lógica para funções simples.",
    },
  },
  {
    id: "ng-cart-service",
    kind: "code",
    topic: A,
    title: "Angular service: a cart with subscribers",
    prompt:
      "In Angular, shared state lives in a **service** (`@Injectable({ providedIn: \"root\" })`), and components **subscribe** to changes — usually with an RxJS `BehaviorSubject`. Here you'll build the same idea without RxJS.\n\nImplement `CartService`:\n\n- `add(item: { id: string; price: number })` — adds the item; if the same `id` is already there, increase its `qty`;\n- `remove(id)` — removes that item completely;\n- `total()` — the sum of `price × qty`;\n- `subscribe(fn)` — calls `fn(items)` **immediately** with the current items (like a `BehaviorSubject`) and again after every change; returns a function that **unsubscribes**.\n\n`items` are `{ id, price, qty }`.",
    difficulty: 2,
    estimatedMin: 12,
    tags: ["angular", "typescript", "service", "rxjs"],
    language: "ts",
    starter:
      "type Item = { id: string; price: number; qty: number };\n\nexport class CartService {\n  private items: Item[] = [];\n\n  add(item: { id: string; price: number }): void {\n    // your code here\n  }\n\n  remove(id: string): void {\n    // your code here\n  }\n\n  total(): number {\n    return 0;\n  }\n\n  subscribe(fn: (items: Item[]) => void): () => void {\n    return () => {};\n  }\n}\n",
    solution:
      "type Item = { id: string; price: number; qty: number };\n\nexport class CartService {\n  private items: Item[] = [];\n  private listeners = new Set<(items: Item[]) => void>();\n\n  add(item: { id: string; price: number }): void {\n    const found = this.items.find((i) => i.id === item.id);\n    this.items = found\n      ? this.items.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i))\n      : [...this.items, { ...item, qty: 1 }];\n    this.emit();\n  }\n\n  remove(id: string): void {\n    this.items = this.items.filter((i) => i.id !== id);\n    this.emit();\n  }\n\n  total(): number {\n    return this.items.reduce((sum, i) => sum + i.price * i.qty, 0);\n  }\n\n  subscribe(fn: (items: Item[]) => void): () => void {\n    this.listeners.add(fn);\n    fn(this.items);\n    return () => {\n      this.listeners.delete(fn);\n    };\n  }\n\n  private emit(): void {\n    for (const fn of this.listeners) fn(this.items);\n  }\n}\n",
    hints: [
      "Keep a `Set` of listener functions; `emit()` calls each one with `this.items`.",
      "In `subscribe`, add the function, call it once right away, and return `() => this.listeners.delete(fn)`.",
      "Replace the array instead of mutating it (`map`/`filter`/spread) — with `OnPush` Angular only notices new references.",
    ],
    explanation:
      "This is what `BehaviorSubject` gives you: a current value, an immediate emission to new subscribers, and an unsubscribe. In Angular you'd expose `items$ = this.subject.asObservable()` and use `items$ | async` in the template, which unsubscribes for you. Forgetting to unsubscribe from a long-lived service is a classic memory leak. Creating new arrays instead of mutating keeps `OnPush` change detection working.",
    tests: [
      { name: "add and total", code: "const c = new CartService();\nc.add({ id: \"a\", price: 10 });\nc.add({ id: \"b\", price: 5 });\nexpect(c.total()).toBe(15);" },
      { name: "the same id increases qty", code: "const c = new CartService();\nc.add({ id: \"a\", price: 10 });\nc.add({ id: \"a\", price: 10 });\nexpect(c.total()).toBe(20);\nlet seen: any[] = [];\nc.subscribe((items) => (seen = items));\nexpect(seen.length).toBe(1);\nexpect(seen[0].qty).toBe(2);" },
      { name: "remove", code: "const c = new CartService();\nc.add({ id: \"a\", price: 10 });\nc.add({ id: \"b\", price: 5 });\nc.remove(\"a\");\nexpect(c.total()).toBe(5);" },
      { name: "subscribe emits now and after each change", code: "const c = new CartService();\nconst calls: number[] = [];\nc.subscribe((items) => calls.push(items.length));\nc.add({ id: \"a\", price: 1 });\nc.add({ id: \"b\", price: 1 });\nexpect(calls).toEqual([0, 1, 2]);" },
      { name: "unsubscribe stops the updates", code: "const c = new CartService();\nconst calls: number[] = [];\nconst off = c.subscribe((items) => calls.push(items.length));\noff();\nc.add({ id: \"a\", price: 1 });\nexpect(calls).toEqual([0]);" },
      { name: "emits a new array (immutable updates)", hidden: true, code: "const c = new CartService();\nconst arrays: any[] = [];\nc.subscribe((items) => arrays.push(items));\nc.add({ id: \"a\", price: 1 });\nc.add({ id: \"a\", price: 1 });\nexpect(arrays[1] === arrays[2]).toBe(false);" },
    ],
    pt: {
      title: "Service de Angular: um carrinho com subscritores",
      prompt:
        "Em Angular, o estado partilhado vive num **service** (`@Injectable({ providedIn: \"root\" })`), e os componentes **subscrevem** as mudanças — normalmente com um `BehaviorSubject` do RxJS. Aqui vais construir a mesma ideia sem RxJS.\n\nImplementa `CartService`:\n\n- `add(item: { id: string; price: number })` — junta o item; se o mesmo `id` já lá estiver, aumenta a `qty`;\n- `remove(id)` — remove esse item por completo;\n- `total()` — a soma de `price × qty`;\n- `subscribe(fn)` — chama `fn(items)` **logo** com os itens atuais (como um `BehaviorSubject`) e outra vez depois de cada mudança; devolve uma função que **cancela a subscrição**.\n\nOs `items` são `{ id, price, qty }`.",
      hints: [
        "Guarda um `Set` de funções; o `emit()` chama cada uma com `this.items`.",
        "No `subscribe`, junta a função, chama-a uma vez logo, e devolve `() => this.listeners.delete(fn)`.",
        "Substitui o array em vez de o alterar (`map`/`filter`/spread) — com `OnPush` o Angular só repara em referências novas.",
      ],
      explanation:
        "É isto que o `BehaviorSubject` te dá: um valor atual, uma emissão imediata para quem subscreve e uma forma de cancelar. Em Angular expunhas `items$ = this.subject.asObservable()` e usavas `items$ | async` no template, que cancela a subscrição por ti. Esquecer o unsubscribe de um service de longa duração é um memory leak clássico. Criar arrays novos em vez de os alterar mantém a change detection `OnPush` a funcionar.",
    },
  },

  // ---------------- quizzes ----------------
  quiz(A, "ng-binding-quiz", 1, 1, {
    title: "Angular templates: the four bindings",
    prompt: "In an Angular template, which line correctly binds the `disabled` **property** and listens to the `click` **event**?",
    options: [
      "`<button disabled={isSaving} onClick={save}>`",
      "`<button [disabled]=\"isSaving\" (click)=\"save()\">`",
      "`<button {{disabled}}=\"isSaving\" @click=\"save\">`",
      "`<button bind-disabled=isSaving on-click=save()>`",
    ],
    explanation:
      "Angular has four bindings: `{{ value }}` interpolation, `[property]=\"expr\"` property binding (data in), `(event)=\"handler()\"` event binding (data out), and `[(ngModel)]` two-way binding (\"banana in a box\"). The first option is JSX (React); the third is Vue-like.",
  }, {
    title: "Templates Angular: os quatro bindings",
    prompt: "Num template Angular, que linha liga corretamente a **propriedade** `disabled` e escuta o **evento** `click`?",
    options: [
      "`<button disabled={isSaving} onClick={save}>`",
      "`<button [disabled]=\"isSaving\" (click)=\"save()\">`",
      "`<button {{disabled}}=\"isSaving\" @click=\"save\">`",
      "`<button bind-disabled=isSaving on-click=save()>`",
    ],
    explanation:
      "O Angular tem quatro bindings: `{{ valor }}` interpolação, `[propriedade]=\"expr\"` property binding (dados a entrar), `(evento)=\"handler()\"` event binding (dados a sair) e `[(ngModel)]` two-way binding (\"banana in a box\"). A primeira opção é JSX (React); a terceira parece Vue.",
  }, ["angular"]),
  quiz(A, "ng-service-di-quiz", 1, 2, {
    title: "Services and dependency injection",
    prompt: "Where should the HTTP call that loads a list of policies live in an Angular app?",
    options: [
      "Directly in the component's template",
      "In a global variable on `window`",
      "In a service (`@Injectable({ providedIn: \"root\" })`) that uses `HttpClient`, injected into the component with `inject()` or the constructor",
      "In `main.ts`",
    ],
    explanation:
      "Components handle the view; **services** hold data access and shared logic. Angular's dependency injection creates the service (a singleton with `providedIn: \"root\"`) and gives it to whoever asks — like Spring on the back-end. In tests you can replace it with a mock (`{ provide: PolicyService, useValue: mock }`). In React you'd use a custom hook or a context for the same job.",
  }, {
    title: "Services e injeção de dependências",
    prompt: "Onde deve ficar a chamada HTTP que carrega uma lista de apólices numa app Angular?",
    options: [
      "Diretamente no template do componente",
      "Numa variável global no `window`",
      "Num service (`@Injectable({ providedIn: \"root\" })`) que usa o `HttpClient`, injetado no componente com `inject()` ou pelo construtor",
      "No `main.ts`",
    ],
    explanation:
      "Os componentes tratam da vista; os **services** têm o acesso a dados e a lógica partilhada. A injeção de dependências do Angular cria o service (um singleton com `providedIn: \"root\"`) e entrega-o a quem o pede — como o Spring no back-end. Nos testes podes trocá-lo por um mock (`{ provide: PolicyService, useValue: mock }`). Em React usarias um custom hook ou um context para o mesmo papel.",
  }, ["angular"]),
  quiz(A, "ng-observable-quiz", 2, 0, {
    title: "Observable vs Promise",
    prompt: "`HttpClient.get()` returns an **Observable**, not a Promise. What is the key difference?",
    options: [
      "An Observable is lazy (nothing happens until you subscribe), can emit many values over time and can be cancelled; a Promise starts immediately and resolves once",
      "There is no difference; Observable is just Angular's name for Promise",
      "Promises can be cancelled, Observables can't",
      "Observables only work with WebSockets",
    ],
    explanation:
      "If you never `subscribe` (or use the `async` pipe), the HTTP request is **never sent**. Observables can emit many values (events, WebSocket messages, form changes) and you combine them with operators: `map`, `filter`, `switchMap` (cancels the previous request — perfect for search-as-you-type), `debounceTime`, `catchError`. `firstValueFrom(obs)` converts to a Promise when you need one.",
  }, {
    title: "Observable vs Promise",
    prompt: "O `HttpClient.get()` devolve um **Observable**, não uma Promise. Qual é a diferença principal?",
    options: [
      "Um Observable é lazy (nada acontece até subscreveres), pode emitir muitos valores ao longo do tempo e pode ser cancelado; uma Promise arranca logo e resolve uma vez",
      "Não há diferença; Observable é só o nome que o Angular dá à Promise",
      "As Promises podem ser canceladas, os Observables não",
      "Os Observables só funcionam com WebSockets",
    ],
    explanation:
      "Se nunca fizeres `subscribe` (ou usares o pipe `async`), o pedido HTTP **nunca é enviado**. Os Observables podem emitir muitos valores (eventos, mensagens de WebSocket, mudanças num formulário) e combinam-se com operadores: `map`, `filter`, `switchMap` (cancela o pedido anterior — perfeito para pesquisa enquanto escreves), `debounceTime`, `catchError`. O `firstValueFrom(obs)` converte para Promise quando precisas.",
  }, ["angular", "rxjs"]),
  quiz(A, "ng-oninit-quiz", 1, 3, {
    title: "constructor vs ngOnInit",
    prompt: "Why do Angular developers load data in `ngOnInit()` instead of the constructor?",
    options: [
      "The constructor can't receive services",
      "`ngOnInit` runs before the constructor",
      "There's no reason; it's only style",
      "The constructor (or `inject()`) is for wiring dependencies; `ngOnInit` runs after Angular has set the `@Input()` values, so the component can use them to load data",
    ],
    explanation:
      "Lifecycle order: constructor → `ngOnChanges` (inputs set/changed) → `ngOnInit` (once) → … → `ngOnDestroy` (clean up subscriptions and timers). Inputs aren't available in the constructor yet. In React terms, `ngOnInit` ≈ `useEffect(() => …, [])` and `ngOnDestroy` ≈ the effect's cleanup function.",
  }, {
    title: "constructor vs ngOnInit",
    prompt: "Porque é que os developers Angular carregam dados no `ngOnInit()` em vez de no construtor?",
    options: [
      "O construtor não pode receber services",
      "O `ngOnInit` corre antes do construtor",
      "Não há razão; é só estilo",
      "O construtor (ou o `inject()`) serve para ligar as dependências; o `ngOnInit` corre depois de o Angular definir os valores dos `@Input()`, por isso o componente já os pode usar para carregar dados",
    ],
    explanation:
      "Ordem do ciclo de vida: construtor → `ngOnChanges` (inputs definidos/alterados) → `ngOnInit` (uma vez) → … → `ngOnDestroy` (limpar subscrições e timers). No construtor os inputs ainda não estão disponíveis. Em termos de React, `ngOnInit` ≈ `useEffect(() => …, [])` e `ngOnDestroy` ≈ a função de limpeza do efeito.",
  }, ["angular"]),
  quiz(A, "ng-onpush-quiz", 3, 1, {
    title: "OnPush change detection",
    prompt: "A component uses `changeDetection: ChangeDetectionStrategy.OnPush`. The parent does `this.policy.status = \"active\"` on the same object passed as `@Input() policy`. What happens?",
    options: [
      "The child updates immediately, like with the default strategy",
      "The child does **not** re-render, because the input reference didn't change; the parent should pass a new object (`{ ...policy, status: \"active\" }`) or use signals/observables",
      "Angular throws an error",
      "The whole app reloads",
    ],
    explanation:
      "With **OnPush**, Angular checks the component only when an input **reference** changes, an event happens inside it, an `async` pipe emits or a signal it reads changes. Mutating an object keeps the same reference, so the view stays stale. It's the same rule as React's `memo` and state updates: treat data as immutable.",
  }, {
    title: "Change detection OnPush",
    prompt: "Um componente usa `changeDetection: ChangeDetectionStrategy.OnPush`. O pai faz `this.policy.status = \"active\"` no mesmo objeto passado em `@Input() policy`. O que acontece?",
    options: [
      "O filho atualiza logo, como na estratégia por omissão",
      "O filho **não** volta a renderizar, porque a referência do input não mudou; o pai deve passar um objeto novo (`{ ...policy, status: \"active\" }`) ou usar signals/observables",
      "O Angular lança um erro",
      "A app inteira recarrega",
    ],
    explanation:
      "Com **OnPush**, o Angular só verifica o componente quando a **referência** de um input muda, acontece um evento dentro dele, um pipe `async` emite ou um signal que ele lê muda. Alterar um objeto mantém a mesma referência, por isso a vista fica desatualizada. É a mesma regra do `memo` e dos updates de estado em React: trata os dados como imutáveis.",
  }, ["angular", "performance"]),
  quiz(A, "ng-signals-quiz", 2, 2, {
    title: "Signals",
    prompt: "```ts\ncount = signal(0);\ndouble = computed(() => this.count() * 2);\nincrement() { this.count.update((n) => n + 1); }\n```\nWhat are signals in modern Angular?",
    options: [
      "A replacement for HTTP requests",
      "Another name for Observables",
      "Reactive values: you read them by calling them (`count()`), change them with `set`/`update`, and Angular updates exactly the views and `computed` values that depend on them",
      "A way to send messages between browser tabs",
    ],
    explanation:
      "Signals (Angular 16+) are fine-grained reactive state, close to `useState` + `useMemo` but without dependency arrays: `computed` tracks what it reads. They work great with `OnPush` and are the direction Angular is moving (signal inputs, zoneless apps). RxJS is still used for streams of events and HTTP; `toSignal(obs$)` bridges the two.",
  }, {
    title: "Signals",
    prompt: "```ts\ncount = signal(0);\ndouble = computed(() => this.count() * 2);\nincrement() { this.count.update((n) => n + 1); }\n```\nO que são os signals no Angular moderno?",
    options: [
      "Um substituto para os pedidos HTTP",
      "Outro nome para Observables",
      "Valores reativos: lês chamando-os (`count()`), alteras com `set`/`update`, e o Angular atualiza exatamente as vistas e os `computed` que dependem deles",
      "Uma forma de enviar mensagens entre separadores do browser",
    ],
    explanation:
      "Os signals (Angular 16+) são estado reativo granular, perto de `useState` + `useMemo` mas sem arrays de dependências: o `computed` segue o que lê. Funcionam muito bem com `OnPush` e são o caminho que o Angular está a seguir (signal inputs, apps sem zone.js). O RxJS continua a ser usado para fluxos de eventos e HTTP; o `toSignal(obs$)` liga os dois.",
  }, ["angular"]),
  quiz(A, "ng-unsubscribe-quiz", 2, 0, {
    title: "Subscriptions and memory leaks",
    prompt: "A component does `this.store.policies$.subscribe(p => this.policies = p)` in `ngOnInit` and nothing else. The user opens and closes this page 50 times. What's the problem?",
    options: [
      "The subscriptions are never cancelled, so 50 callbacks keep running after the components are destroyed (memory leak, duplicated work). Use the `async` pipe, `takeUntilDestroyed()`, or `toSignal()`",
      "Nothing; Angular always unsubscribes automatically",
      "The page will show the policies 50 times",
      "`subscribe` only works once per app",
    ],
    explanation:
      "HTTP observables complete by themselves, but long-lived streams (a store, a `BehaviorSubject`, `interval`, router events) don't. Prefer the `async` pipe in the template, `takeUntilDestroyed()` from `@angular/core/rxjs-interop`, or `toSignal()` — all of them clean up when the component is destroyed. It's the same problem as a `useEffect` without a cleanup function.",
  }, {
    title: "Subscrições e memory leaks",
    prompt: "Um componente faz `this.store.policies$.subscribe(p => this.policies = p)` no `ngOnInit` e mais nada. O utilizador abre e fecha esta página 50 vezes. Qual é o problema?",
    options: [
      "As subscrições nunca são canceladas, por isso 50 callbacks continuam a correr depois de os componentes serem destruídos (memory leak, trabalho duplicado). Usa o pipe `async`, `takeUntilDestroyed()` ou `toSignal()`",
      "Nenhum; o Angular cancela sempre as subscrições automaticamente",
      "A página vai mostrar as apólices 50 vezes",
      "O `subscribe` só funciona uma vez por app",
    ],
    explanation:
      "Os observables de HTTP completam sozinhos, mas os fluxos de longa duração (uma store, um `BehaviorSubject`, `interval`, eventos do router) não. Prefere o pipe `async` no template, o `takeUntilDestroyed()` de `@angular/core/rxjs-interop` ou o `toSignal()` — todos limpam quando o componente é destruído. É o mesmo problema de um `useEffect` sem função de limpeza.",
  }, ["angular", "rxjs"]),
  quiz("testing", "test-spectator-quiz", 2, 2, {
    title: "Spectator for Angular tests",
    prompt: "The job ad mentions **Jest, Spectator and Cypress**. What is Spectator?",
    options: [
      "An end-to-end test runner that opens a real browser",
      "A replacement for Jest",
      "A library that removes the boilerplate of Angular's `TestBed`: `createComponentFactory`, then `spectator.query(\".total\")`, `spectator.click(\"button\")`, and easy service mocks",
      "A code coverage tool",
    ],
    explanation:
      "Spectator runs **inside** Jest (or Karma). It wraps `TestBed` so component tests read like React Testing Library: create the component, query the DOM, click, check the output, with `mockProvider(PolicyService)` for dependencies. Cypress is the separate tool for e2e tests in a real browser.",
  }, {
    title: "Spectator para testes em Angular",
    prompt: "O anúncio menciona **Jest, Spectator e Cypress**. O que é o Spectator?",
    options: [
      "Um runner de testes end-to-end que abre um browser real",
      "Um substituto do Jest",
      "Uma biblioteca que tira o boilerplate do `TestBed` do Angular: `createComponentFactory`, depois `spectator.query(\".total\")`, `spectator.click(\"button\")`, e mocks de services fáceis",
      "Uma ferramenta de cobertura de código",
    ],
    explanation:
      "O Spectator corre **dentro** do Jest (ou do Karma). Embrulha o `TestBed` para que os testes de componentes se leiam como o React Testing Library: criar o componente, procurar no DOM, clicar, verificar o resultado, com `mockProvider(PolicyService)` para as dependências. O Cypress é a ferramenta à parte para testes e2e num browser real.",
  }, ["angular", "testing"]),
  quiz("testing", "test-jest-vs-cypress-quiz", 1, 1, {
    title: "Jest vs Cypress",
    prompt: "You need to check that a pipe formats a date correctly, **and** that a user can log in and submit a claim form. Which tools?",
    options: [
      "Cypress for both",
      "Jest (unit) for the pipe — fast, many cases; Cypress (e2e) for the login-and-submit flow in a real browser — slower, so only for critical journeys",
      "Jest for both, with no browser",
      "Neither; test it manually before each release",
    ],
    explanation:
      "The testing pyramid: many fast **unit tests** (Jest, + Spectator for components), fewer **integration** tests, and a handful of **e2e** tests (Cypress or Playwright) for the journeys that must never break, like login and submitting a form. E2E tests are slower and more fragile, so keep them focused.",
  }, {
    title: "Jest vs Cypress",
    prompt: "Precisas de verificar que um pipe formata bem uma data, **e** que um utilizador consegue fazer login e submeter um formulário de sinistro. Que ferramentas?",
    options: [
      "Cypress para os dois",
      "Jest (unitário) para o pipe — rápido, muitos casos; Cypress (e2e) para o fluxo de login e submissão num browser real — mais lento, por isso só para os percursos críticos",
      "Jest para os dois, sem browser",
      "Nenhuma; testar à mão antes de cada release",
    ],
    explanation:
      "A pirâmide de testes: muitos **testes unitários** rápidos (Jest, + Spectator para componentes), menos testes de **integração**, e poucos testes **e2e** (Cypress ou Playwright) para os percursos que nunca podem falhar, como o login e submeter um formulário. Os e2e são mais lentos e mais frágeis, por isso mantém-nos focados.",
  }, ["angular", "testing"]),

  // ---------------- explicar em voz alta ----------------
  concept(
    A,
    "angular-for-react-dev",
    2,
    [
      ["framework", "library", "biblioteca", "opinionated", "opinativ", "batteries", "tudo incluido"],
      ["typescript"],
      ["template", "jsx", "binding"],
      ["service", "dependency injection", "injecao de dependencias", "inject"],
      ["rxjs", "observable", "signal"],
      ["router", "forms", "formularios", "httpclient", "cli"],
    ],
    {
      title: "Angular for a React developer",
      prompt: "**\"You've worked with React. How does Angular compare, and how would you get productive quickly?\"**",
      rubric: [
        "Angular is a full, opinionated framework; React is a UI library",
        "TypeScript by default",
        "HTML templates with bindings instead of JSX",
        "Services + dependency injection for shared logic and state",
        "RxJS observables and, now, signals for reactivity",
        "Built-in router, forms, HttpClient and CLI",
      ],
      modelAnswer:
        "The biggest difference is that React is a UI library, and Angular is a complete, opinionated framework. In React I choose the router, the forms library and the data fetching; Angular has them built in: the router, reactive forms, HttpClient and the CLI. That makes Angular projects look very similar to each other, which is good for big teams.\n\nAngular uses TypeScript by default, which is what I use every day. Instead of JSX, it uses HTML templates with bindings: square brackets for properties, round brackets for events.\n\nShared logic and state go into services, which Angular gives to components through dependency injection, similar to what custom hooks or context do in React.\n\nFor reactivity it uses RxJS observables, for example HttpClient returns an observable, and more recently signals, which feel close to useState and useMemo.\n\nTo get productive I'd read the existing components and services in the project, follow the team's patterns, and practise RxJS operators and testing with Jest, because the component thinking is the same as in React.",
    },
    {
      title: "Angular para um developer de React",
      prompt: "**\"Trabalhou com React. Como compara com o Angular, e como ficaria produtivo depressa?\"**",
      rubric: [
        "O Angular é um framework completo e opinativo; o React é uma biblioteca de UI",
        "TypeScript por omissão",
        "Templates HTML com bindings em vez de JSX",
        "Services + injeção de dependências para lógica e estado partilhados",
        "Observables do RxJS e, agora, signals para a reatividade",
        "Router, formulários, HttpClient e CLI incluídos",
      ],
      modelAnswer:
        "A maior diferença é que o React é uma biblioteca de UI, e o Angular é um framework completo e opinativo. Em React escolho o router, a biblioteca de formulários e o data fetching; o Angular já os traz: o router, os reactive forms, o HttpClient e a CLI. Isso faz com que os projetos Angular sejam muito parecidos entre si, o que é bom para equipas grandes.\n\nO Angular usa TypeScript por omissão, que é o que uso todos os dias. Em vez de JSX, usa templates HTML com bindings: parênteses retos para propriedades, parênteses curvos para eventos.\n\nA lógica e o estado partilhados vão para services, que o Angular entrega aos componentes por injeção de dependências, parecido com o que os custom hooks ou o context fazem em React.\n\nPara a reatividade usa observables do RxJS, por exemplo o HttpClient devolve um observable, e mais recentemente signals, que se parecem com o useState e o useMemo.\n\nPara ficar produtivo lia os componentes e services que já existem no projeto, seguia os padrões da equipa, e praticava os operadores do RxJS e os testes com Jest, porque a forma de pensar em componentes é a mesma do React.",
    },
  ),
  concept(
    A,
    "angular-testing-explain",
    2,
    [
      ["jest", "unit", "unitari"],
      ["spectator", "testbed"],
      ["mock", "mockprovider", "fake"],
      ["cypress", "e2e", "end-to-end", "end to end"],
      ["pyramid", "piramide", "critical", "critic", "fast", "rapid"],
      ["ci", "pipeline", "pull request"],
    ],
    {
      title: "How do you test an Angular app?",
      prompt: "**\"The project uses Jest, Spectator and Cypress. How would you test a component that shows a list of policies loaded from a service?\"**",
      rubric: [
        "Unit tests with Jest for pure logic (pipes, services)",
        "Component test with Spectator (wraps TestBed)",
        "Mock the service (mockProvider) to control the data",
        "Cypress e2e for the critical user journeys",
        "Pyramid: many fast unit tests, few e2e",
        "Run everything in CI on every pull request",
      ],
      modelAnswer:
        "I'd test it at three levels, following the testing pyramid.\n\nFirst, the pure logic: pipes and service methods get plain unit tests with Jest, which are fast, so I can cover many cases, like an empty list or a missing field.\n\nSecond, the component itself with Spectator, which wraps Angular's TestBed. I'd mock the policy service with `mockProvider`, return two policies, and check that the component renders two rows; then return an error and check that it shows the error message. I query the DOM and click buttons like a user would, the same idea as React Testing Library.\n\nThird, a few Cypress end-to-end tests for the critical journeys, for example log in, open the policies page and submit a form, in a real browser against a test environment. These are slower and more fragile, so I keep them few.\n\nAnd all of it runs in CI on every pull request, so a change can't be merged if it breaks a test.",
    },
    {
      title: "Como testa uma app Angular?",
      prompt: "**\"O projeto usa Jest, Spectator e Cypress. Como testaria um componente que mostra uma lista de apólices carregada de um service?\"**",
      rubric: [
        "Testes unitários com Jest para a lógica pura (pipes, services)",
        "Teste do componente com Spectator (embrulha o TestBed)",
        "Mock do service (mockProvider) para controlar os dados",
        "Cypress e2e para os percursos críticos do utilizador",
        "Pirâmide: muitos testes unitários rápidos, poucos e2e",
        "Correr tudo na CI em cada pull request",
      ],
      modelAnswer:
        "Testava em três níveis, seguindo a pirâmide de testes.\n\nPrimeiro, a lógica pura: os pipes e os métodos dos services têm testes unitários simples com Jest, que são rápidos, por isso posso cobrir muitos casos, como uma lista vazia ou um campo em falta.\n\nSegundo, o próprio componente com Spectator, que embrulha o TestBed do Angular. Fazia mock do service das apólices com `mockProvider`, devolvia duas apólices e verificava que o componente mostra duas linhas; depois devolvia um erro e verificava que mostra a mensagem de erro. Procuro no DOM e clico nos botões como um utilizador faria, a mesma ideia do React Testing Library.\n\nTerceiro, alguns testes end-to-end com Cypress para os percursos críticos, por exemplo fazer login, abrir a página das apólices e submeter um formulário, num browser real contra um ambiente de testes. São mais lentos e mais frágeis, por isso mantenho poucos.\n\nE tudo corre na CI em cada pull request, para que uma mudança não possa entrar se partir um teste.",
    },
  ),

  // ---------------- code review ----------------
  review(
    A,
    "rev-angular-component",
    2,
    "ts",
    [
      "@Component({",
      "  selector: \"app-policies\",",
      "  template: `<li *ngFor=\"let p of policies\">{{ p.holder }} — {{ calcPremium(p) }}</li>`,",
      "})",
      "export class PoliciesComponent implements OnInit {",
      "  policies: any[] = [];",
      "  constructor(private http: HttpClient, private store: PolicyStore) {}",
      "",
      "  ngOnInit() {",
      "    this.http.get(\"/api/policies\").subscribe((res: any) => (this.policies = res));",
      "    this.store.refresh$.subscribe(() => this.reload());",
      "  }",
      "",
      "  calcPremium(p: any) {",
      "    return p.coverages.reduce((sum: number, c: any) => sum + c.base * c.riskFactor, 0);",
      "  }",
      "}",
    ],
    [
      {
        line: 3,
        kind: "performance",
        en: "Calling `calcPremium(p)` in the template runs it on every change detection cycle, for every row. Compute it once when the data arrives (or use a pure pipe / `computed` signal), and add `track` / `trackBy`.",
        pt: "Chamar `calcPremium(p)` no template corre-o em cada ciclo de change detection, para cada linha. Calcula-o uma vez quando os dados chegam (ou usa um pipe puro / um signal `computed`), e junta `track` / `trackBy`.",
        fix: "  template: `@for (p of policies; track p.id) { <li>{{ p.holder }} — {{ p.premium }}</li> }`,",
      },
      {
        line: 6,
        kind: "readability",
        en: "`any[]` throws away TypeScript. Define a `Policy` interface so the template and `calcPremium` are type-checked.",
        pt: "O `any[]` deita fora o TypeScript. Define uma interface `Policy` para que o template e o `calcPremium` sejam verificados.",
        fix: "  policies: PolicyView[] = [];",
      },
      {
        line: 10,
        kind: "readability",
        en: "HTTP call made directly in the component, with no error handling. Move it into a `PolicyService` (easy to mock in tests) and handle errors with `catchError`.",
        pt: "Chamada HTTP feita diretamente no componente, sem tratamento de erros. Passa-a para um `PolicyService` (fácil de fazer mock nos testes) e trata os erros com `catchError`.",
        fix: "    this.policyService.list().subscribe({ next: (list) => (this.policies = list), error: () => (this.error = true) });",
      },
      {
        line: 11,
        kind: "bug",
        en: "Subscribing to a long-lived stream without unsubscribing: every time the page opens, another subscription keeps running after the component is destroyed (memory leak, repeated reloads). Use `takeUntilDestroyed()` or the `async` pipe.",
        pt: "Subscrever um fluxo de longa duração sem cancelar: de cada vez que a página abre, mais uma subscrição continua a correr depois de o componente ser destruído (memory leak, reloads repetidos). Usa `takeUntilDestroyed()` ou o pipe `async`.",
        fix: "    this.store.refresh$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.reload());",
      },
    ],
    {
      title: "Review: an Angular policies component",
      context: "A component that lists life insurance policies with their premium. It loads the data and reloads when the store says something changed.",
    },
    {
      title: "Review: um componente Angular de apólices",
      context: "Um componente que lista apólices de seguros de vida com o seu prémio. Carrega os dados e volta a carregar quando a store diz que algo mudou.",
    },
    ["angular"],
  ),
];
