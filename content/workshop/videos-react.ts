import { C, F, L, Q, T, TF, VS, type Video } from "./_helpers";

/** Vídeos dos passos de TypeScript + React. */
export const videos: Record<string, Video[]> = {
  tsApi: [
    [
      T(["TypeScript starts with describing your data. | Types are a contract for the rest of the code.", "O TypeScript começa por descrever os dados. | Os tipos são um contrato para o resto do código."], ["Object and union types", "Tipos de objeto e unions"]),
      C(["A union type lists the only values allowed. An object type lists the fields and their types. Now a typo like status equals actve is caught before it ships.", "Um union type lista os únicos valores permitidos. Um tipo de objeto lista os campos e os tipos deles. Agora um erro como status igual a actve é apanhado antes de ir para produção."], 'type Role = "admin" | "member";\n\ntype Account = {\n  id: string;\n  role: Role;\n};', [1, 5]),
    ],
    [
      T(["Typed functions document themselves. | Parameters in, return type out.", "Funções tipadas documentam-se sozinhas. | Parâmetros a entrar, tipo de retorno a sair."], ["Typing functions", "Tipar funções"]),
      C(["Annotate each parameter and the return type. If you return something else by mistake, the compiler tells you.", "Anota cada parâmetro e o tipo de retorno. Se por engano devolveres outra coisa, o compilador avisa."], "function isAdmin(account: Account): boolean {\n  return account.role === \"admin\";\n}", [1]),
    ],
    [
      T(["Every API call can succeed or fail. | Let's put both cases in the type.", "Cada chamada à API pode correr bem ou mal. | Vamos pôr os dois casos no tipo."], ["Generics + discriminated unions", "Generics + discriminated unions"]),
      L(["Two ideas in one line. | A generic, T, is a type placeholder. | A discriminated union has a shared field, ok, that tells the cases apart.", "Duas ideias numa linha. | Um generic, T, é um marcador de tipo. | Um discriminated union tem um campo comum, ok, que distingue os casos."], ["Generic `T` = type placeholder", "Shared `ok` field tells cases apart"], ["Generic `T` = marcador de tipo", "O campo comum `ok` distingue os casos"]),
      C(["Result of number, result of User, the same shape works for any data.", "Result de number, result de User, a mesma forma serve para qualquer dado."], "type Result<T> = { ok: true; value: T } | { ok: false; reason: string };\n\nconst r: Result<number> = { ok: true, value: 42 };", [1, 3]),
    ],
    [
      T(["With the union in place, | checking one field narrows the type.", "Com o union pronto, | verificar um campo faz narrowing do tipo."], ["Narrowing", "Narrowing"]),
      C(["Inside the if, TypeScript knows ok is false, so only reason exists. After the if, it knows value exists. No casts needed.", "Dentro do if, o TypeScript sabe que ok é false, por isso só existe reason. Depois do if, sabe que value existe. Sem casts."], "function read<T>(r: Result<T>): T {\n  if (!r.ok) throw new Error(r.reason); // r: { ok: false; reason }\n  return r.value;                       // r: { ok: true; value }\n}", [2, 3]),
    ],
    [
      T(["Here's what juniors often miss: | types disappear at runtime.", "Aqui está o que os juniores muitas vezes esquecem: | os tipos desaparecem em runtime."], ["Validating unknown data", "Validar dados unknown"]),
      VS(["Any versus unknown. | Any turns off checking. | Unknown forces you to check before using it.", "Any versus unknown. | O any desliga as verificações. | O unknown obriga-te a verificar antes de usar."], ["any", ["Anything goes", "Bugs slip through"]], ["unknown", ["Must narrow first", "typeof / in / schema"]], ["any", ["Vale tudo", "Os bugs passam"]], ["unknown", ["Tens de fazer narrowing", "typeof / in / schema"]]),
      TF(["If a function says it returns User, the JSON from the API is guaranteed to be a User.", "Se uma função diz que devolve User, o JSON da API é garantidamente um User."], false, ["TypeScript only checks your code, not the network. Validate at the boundary, with typeof checks or a library like Zod.", "O TypeScript só verifica o teu código, não a rede. Valida na fronteira, com typeof ou uma biblioteca como o Zod."]),
    ],
    [
      T(["Functions can be passed around like values. | Typed arrays keep that safe.", "As funções podem ser passadas como valores. | Os arrays tipados mantêm isso seguro."], ["Typed arrays", "Arrays tipados"]),
      C(["User array in, string array out. Passing isActive straight to filter works because its signature matches.", "Array de User a entrar, array de string a sair. Passar o isActive direto ao filter funciona porque a assinatura bate certo."], "const admins: Account[] = accounts.filter(isAdmin);\nconst ids: string[] = admins.map((a) => a.id);", [1, 2]),
    ],
    [
      T(["Your first React component. | Just a function that returns JSX.", "O teu primeiro componente React. | Só uma função que devolve JSX."], ["Typed components", "Componentes tipados"], ["Props", "Props"]),
      C(["Props are the component's parameters. Type them like any object. Use class name, not class, in JSX. Every item in a mapped list needs a key.", "As props são os parâmetros do componente. Tipa-as como qualquer objeto. Usa className, não class, em JSX. Cada item de uma lista com map precisa de uma key."], "function Avatar({ name }: { name: string }) {\n  return <span className=\"avatar\">{name[0]}</span>;\n}\n\nexport function App() {\n  return <div>{names.map((n) => <Avatar key={n} name={n} />)}</div>;\n}", [1, 2, 6]),
    ],
  ],

  contactsApp: [
    [
      T(["Let's build a real React app. | It starts with one component.", "Vamos construir uma app React a sério. | Começa com um componente."], ["JSX", "JSX"]),
      L(["JSX in three rules. | Return one parent element. | Use curly braces for JavaScript. | Close every tag.", "JSX em três regras. | Devolve um único elemento pai. | Usa chavetas para JavaScript. | Fecha todas as tags."], ["One parent element", "`{ }` for JavaScript", "Close every tag"], ["Um elemento pai", "`{ }` para JavaScript", "Fecha todas as tags"]),
    ],
    [
      T(["Lists are everywhere in apps. | In React, you render them with map.", "As listas estão em todo o lado nas apps. | Em React, mostram-se com map."], ["Rendering lists", "Mostrar listas"], ["and why keys matter", "e porque é que as keys importam"]),
      C(["Map turns each item into an element. The key must be stable and unique, like an id, so React knows which item is which when the list changes.", "O map transforma cada item num elemento. A key tem de ser estável e única, como um id, para o React saber que item é qual quando a lista muda."], "<ul>\n  {items.map((item) => (\n    <li key={item.id}>{item.label}</li>\n  ))}\n</ul>", [3]),
      Q(["Quick check. Why not use the array index as the key?", "Pergunta rápida. Porque não usar o índice do array como key?"], ["key={index} is risky when…", "key={index} é arriscado quando…"], ["the list is long", "items can be added, removed or reordered", "it's always fine"], ["a lista é longa", "se podem juntar, remover ou reordenar itens", "não faz mal nunca"], 1, ["When items move, indexes shift and React reuses the wrong elements, so input values and state end up on the wrong row.", "Quando os itens mudam de lugar, os índices mudam e o React reutiliza os elementos errados, e os valores e o estado ficam na linha errada."]),
    ],
    [
      T(["Big components get hard to read. | Split them and pass data down as props.", "Componentes grandes ficam difíceis de ler. | Divide-os e passa os dados por props."], ["Extracting a component", "Extrair um componente"]),
      C(["The parent owns the data and passes each item to a small child component. The child only knows what it receives.", "O pai é dono dos dados e passa cada item a um componente filho pequeno. O filho só sabe o que recebe."], "function Row({ item }: { item: Item }) {\n  return <li>{item.label}</li>;\n}\n\n{items.map((i) => <Row key={i.id} item={i} />)}", [1, 5]),
    ],
    [
      T(["Now the app reacts to the user. | useState gives a component memory.", "Agora a app reage ao utilizador. | O useState dá memória a um componente."], ["useState + controlled inputs", "useState + inputs controlados"]),
      C(["UseState returns the value and a setter. A controlled input takes its value from state and updates it on change. Then derive the filtered list during render, no extra state.", "O useState devolve o valor e um setter. Um input controlado tira o valor do state e atualiza-o no change. Depois deriva a lista filtrada durante o render, sem state extra."], 'const [text, setText] = useState("");\n\n<input value={text} onChange={(e) => setText(e.target.value)} />\n\nconst shown = items.filter((i) => i.label.includes(text));', [1, 3, 5]),
      TF(["You should keep the filtered list in its own useState.", "Deves guardar a lista filtrada no seu próprio useState."], false, ["It's derived state: compute it from the list and the query on every render. Storing it twice means keeping two things in sync.", "É estado derivado: calcula-o a partir da lista e da pesquisa em cada render. Guardá-lo duas vezes obriga a manter duas coisas sincronizadas."]),
    ],
    [
      T(["Empty states matter for real users. | Conditional rendering handles them.", "Os estados vazios importam para utilizadores reais. | A renderização condicional trata deles."], ["Conditional rendering", "Renderização condicional"]),
      C(["Use a ternary to choose between two elements, or double ampersand to show something only when a condition is true.", "Usa um ternário para escolher entre dois elementos, ou duplo e comercial para mostrar algo só quando uma condição é verdadeira."], "{shown.length === 0 ? <p>Nothing here</p> : <ul>…</ul>}\n\n{isAdmin && <button>Delete</button>}", [1, 3]),
    ],
    [
      T(["Two components need the same data. | Lift the state up to their parent.", "Dois componentes precisam dos mesmos dados. | Levanta o estado para o pai deles."], ["Lifting state up", "Levantar o estado"], ["props down, events up", "props para baixo, eventos para cima"]),
      L(["The pattern interviewers expect. | The parent owns the state. | It passes values down as props. | Children call callbacks to ask for changes.", "O padrão que os entrevistadores esperam. | O pai é dono do estado. | Passa valores por props. | Os filhos chamam callbacks para pedir mudanças."], ["Parent owns the state", "Values go down as props", "Children call callbacks (`onToggle`)"], ["O pai é dono do estado", "Os valores descem por props", "Os filhos chamam callbacks (`onToggle`)"]),
      C(["Use the function form of the setter when the new value depends on the old one.", "Usa a forma de função do setter quando o valor novo depende do antigo."], "setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));", [1]),
    ],
    [
      T(["The list itself becomes state | so users can add to it.", "A própria lista passa a ser state | para os utilizadores poderem juntar itens."], ["Adding items", "Juntar itens"]),
      C(["Never push into state. Create a new array with the new item, then reset the input.", "Nunca faças push no state. Cria um array novo com o item novo, e depois limpa o input."], "const add = () => {\n  setItems([...items, { id: crypto.randomUUID(), label: text }]);\n  setText(\"\");\n};", [2, 3]),
    ],
    [
      T(["Good UX prevents bad input | before it happens.", "Boa UX evita dados maus | antes de acontecerem."], ["Disabling buttons", "Desativar botões"]),
      C(["Disabled is derived from state too. Trim the text so a name of only spaces doesn't count. Still validate on the server: the client can be bypassed.", "O disabled também é derivado do state. Faz trim ao texto para um nome só com espaços não contar. Valida na mesma no servidor: o cliente pode ser contornado."], "<button onClick={add} disabled={!text.trim()}>Add</button>", [1]),
    ],
  ],

  customHooks: [
    [
      T(["Custom hooks are how React teams reuse logic. | Interviewers ask you to write them live.", "Os hooks próprios são a forma de as equipas React reutilizarem lógica. | Os entrevistadores pedem para os escrever ao vivo."], ["Custom hooks", "Hooks próprios"], ["useToggle", "useToggle"]),
      L(["The rules of hooks. | The name starts with use. | Call hooks only at the top level, never inside ifs or loops. | Call them only from components or other hooks.", "As regras dos hooks. | O nome começa por use. | Chama hooks só no topo, nunca dentro de ifs ou loops. | Chama-os só em componentes ou noutros hooks."], ["Name starts with `use`", "Top level only — no ifs/loops", "Only in components or hooks"], ["O nome começa por `use`", "Só no topo — sem ifs/loops", "Só em componentes ou hooks"]),
    ],
    [
      T(["State that survives a page reload. | Sync it with localStorage.", "Estado que sobrevive a um reload. | Sincroniza-o com o localStorage."], ["useLocalStorage", "useLocalStorage"], ["lazy init + effect", "init preguiçoso + effect"]),
      C(["Passing a function to useState runs it only on the first render, so you read storage once. The effect writes back whenever the value changes.", "Passar uma função ao useState corre-a só no primeiro render, por isso lês o storage uma vez. O effect volta a escrever sempre que o valor muda."], "const [v, setV] = useState(() => read(key)); // runs once\n\nuseEffect(() => {\n  localStorage.setItem(key, JSON.stringify(v));\n}, [key, v]);", [1, 4]),
      TF(["localStorage works the same during server-side rendering in Next.js.", "O localStorage funciona igual durante o server-side rendering no Next.js."], false, ["There's no window on the server. Read storage only in client components, after mount, or guard with typeof window.", "No servidor não há window. Lê o storage só em client components, depois de montar, ou protege com typeof window."]),
    ],
    [
      T(["The hook version of debounce. | Perfect for search inputs.", "A versão hook do debounce. | Perfeita para pesquisas."], ["useDebounce", "useDebounce"], ["effect cleanup", "cleanup do effect"]),
      C(["Every time value changes, the effect starts a timer. Before the next run, React calls the cleanup, which clears the old timer. Only a quiet period lets it fire.", "Sempre que o value muda, o effect arranca um timer. Antes da próxima execução, o React chama o cleanup, que limpa o timer antigo. Só um período de silêncio o deixa disparar."], "useEffect(() => {\n  const t = setTimeout(() => setDebounced(value), ms);\n  return () => clearTimeout(t); // cleanup\n}, [value, ms]);", [2, 3]),
    ],
    [
      T(["Fetching data in an effect looks simple. | Then the race condition bites.", "Ir buscar dados num effect parece simples. | Depois a race condition morde."], ["useFetch", "useFetch"], ["loading, error, cancel", "loading, erro, cancelar"]),
      F(["The race. | You search for slow, then fast. | Fast answers first. | Slow answers later and overwrites it. | A cancelled flag in the cleanup ignores slow.", "A corrida. | Pesquisas por lento, depois por rápido. | O rápido responde primeiro. | O lento responde depois e escreve por cima. | Uma flag cancelled no cleanup ignora o lento."], ["request A (slow)", "request B (fast) → shown", "A arrives late → must be ignored", "`cancelled = true` in cleanup"], ["pedido A (lento)", "pedido B (rápido) → mostrado", "A chega atrasado → tem de ser ignorado", "`cancelled = true` no cleanup"]),
      Q(["Quick check. In a real app, what else should the cleanup do?", "Pergunta rápida. Numa app real, que mais deve fazer o cleanup?"], ["The cleanup should also…", "O cleanup também deve…"], ["reload the page", "abort the request with AbortController", "nothing"], ["recarregar a página", "cancelar o pedido com o AbortController", "nada"], 1, ["Aborting saves bandwidth and stops work you no longer need. Libraries like TanStack Query do this for you.", "Cancelar poupa rede e para trabalho de que já não precisas. Bibliotecas como o TanStack Query fazem isto por ti."]),
    ],
    [
      T(["Compare this render with the last one. | Refs remember without re-rendering.", "Compara este render com o anterior. | As refs lembram-se sem fazer re-render."], ["usePrevious", "usePrevious"], ["useRef", "useRef"]),
      VS(["State or ref? | State triggers a re-render when it changes. | A ref holds a value quietly.", "State ou ref? | O state provoca um re-render quando muda. | Uma ref guarda um valor em silêncio."], ["useState", ["Change → re-render", "What the UI shows"]], ["useRef", ["Change → nothing", "Timers, DOM nodes, previous values"]], ["useState", ["Mudança → re-render", "O que a UI mostra"]], ["useRef", ["Mudança → nada", "Timers, nós do DOM, valores anteriores"]]),
    ],
  ],
};
