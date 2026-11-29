import { C, F, L, Q, T, TF, VS, type Video } from "./_helpers";

/** Vídeos dos projetos "Funções de entrevista". */
export const videos: Record<string, Video[]> = {
  utilities: [
    [
      T(["Interviewers love asking you to rebuild small library functions. | They're really testing closures.", "Os entrevistadores adoram pedir para reconstruir pequenas funções de biblioteca. | O que testam mesmo são closures."], ["once()", "once()"], ["your first closure", "a tua primeira closure"]),
      C(["A closure is a function that remembers variables from where it was created. Here, count lives on between calls, but nobody outside can touch it.", "Uma closure é uma função que se lembra das variáveis de onde foi criada. Aqui, o count continua a existir entre chamadas, mas ninguém de fora lhe consegue mexer."], "function counter() {\n  let count = 0;\n  return () => ++count;\n}\nconst next = counter();\nnext(); // 1\nnext(); // 2", [2, 3]),
      L(["Where once is used for real. | Initializing a connection. | Sending an analytics event a single time. | Lazy setup that must not repeat.", "Onde o once se usa a sério. | Inicializar uma ligação. | Enviar um evento de analytics uma única vez. | Configuração preguiçosa que não pode repetir."], ["Init a DB/SDK connection", "Fire an analytics event once", "Lazy setup"], ["Inicializar uma ligação à BD/SDK", "Disparar um evento de analytics uma vez", "Configuração preguiçosa"]),
    ],
    [
      T(["Some functions are slow but pure. | Remember their answers.", "Algumas funções são lentas mas puras. | Lembra-te das respostas delas."], ["memoize()", "memoize()"], ["caching", "cache"]),
      C(["A Map stores each result under a key made from the arguments. Next time, return the cached value instead of computing again.", "Um Map guarda cada resultado com uma chave feita a partir dos argumentos. Da próxima vez, devolve o valor em cache em vez de calcular de novo."], "const cache = new Map();\nconst key = JSON.stringify(args);\nif (cache.has(key)) return cache.get(key);", [2, 3]),
      TF(["It's safe to memoize a function that reads the current time.", "É seguro fazer memoize de uma função que lê a hora atual."], false, ["Memoize only pure functions: same input, same output. Otherwise you return stale answers. Also mention that the cache grows forever unless you limit it.", "Só faças memoize de funções puras: mesma entrada, mesma saída. Senão devolves respostas velhas. Diz também que a cache cresce para sempre se não a limitares."]),
    ],
    [
      T(["A search box that calls the API on every keystroke? | Debounce fixes that.", "Uma caixa de pesquisa que chama a API a cada tecla? | O debounce resolve isso."], ["debounce()", "debounce()"], ["the most asked frontend function", "a função de frontend mais pedida"]),
      F(["How debounce works. | A call starts a timer. | Another call cancels it and starts a new one. | Only when the user stops does the function run.", "Como funciona o debounce. | Uma chamada arranca um timer. | Outra chamada cancela-o e arranca um novo. | Só quando o utilizador para é que a função corre."], ["call → start timer", "call again → reset timer", "quiet for ms → run once"], ["chamada → arranca timer", "nova chamada → recomeça o timer", "silêncio durante ms → corre uma vez"]),
      C(["The timer variable lives in the closure so every call can clear the previous one.", "A variável do timer vive na closure para cada chamada poder limpar a anterior."], "let timer;\nreturn (...args) => {\n  clearTimeout(timer);\n  timer = setTimeout(() => fn(...args), ms);\n};", [3, 4]),
    ],
    [
      T(["Debounce's sibling. | Throttle runs at a steady rate instead of waiting.", "O irmão do debounce. | O throttle corre a um ritmo fixo em vez de esperar."], ["throttle()", "throttle()"]),
      VS(["Interviewers often ask the difference. | Debounce waits for silence. | Throttle limits how often it runs.", "Os entrevistadores perguntam muitas vezes a diferença. | O debounce espera pelo silêncio. | O throttle limita a frequência."], ["debounce", ["Runs after the pause", "Search input, autosave"]], ["throttle", ["At most once per interval", "Scroll, resize, mouse move"]], ["debounce", ["Corre depois da pausa", "Pesquisa, autosave"]], ["throttle", ["No máximo uma vez por intervalo", "Scroll, resize, mouse move"]]),
    ],
    [
      T(["Curry turns f of a, b, c | into f of a, then b, then c.", "O curry transforma f de a, b, c | em f de a, depois b, depois c."], ["curry()", "curry()"], ["arity and recursion", "aridade e recursão"]),
      C(["Function length is how many parameters it declares. Keep collecting arguments until you have that many, then call the original.", "O length de uma função é quantos parâmetros declara. Vai juntando argumentos até teres esses todos, e depois chama a original."], "const add = (a, b, c) => a + b + c;\nadd.length; // 3\n\ncurry(add)(1)(2)(3); // 6", [2, 4]),
    ],
    [
      T(["Pipe and compose chain small functions | into one.", "O pipe e o compose encadeiam funções pequenas | numa só."], ["pipe() & compose()", "pipe() e compose()"]),
      C(["Reduce carries the value through each function. Pipe reads left to right. Compose goes right to left, like math.", "O reduce leva o valor por cada função. O pipe lê-se da esquerda para a direita. O compose vai da direita para a esquerda, como na matemática."], "const slugify = pipe(\n  (s) => s.trim(),\n  (s) => s.toLowerCase(),\n  (s) => s.replace(/\\s+/g, \"-\"),\n);\nslugify(\"  Hello World \"); // \"hello-world\"", [1, 6]),
    ],
    [
      T(["Copying objects is trickier than it looks. | Spread only goes one level deep.", "Copiar objetos é mais complicado do que parece. | O spread só vai um nível."], ["deepClone()", "deepClone()"], ["shallow vs deep", "shallow vs deep"]),
      C(["With a shallow copy, nested objects are still shared. Change one and you change both.", "Com uma cópia superficial, os objetos aninhados continuam partilhados. Mudas um e mudas os dois."], "const a = { user: { name: \"Ana\" } };\nconst b = { ...a };\nb.user.name = \"Bia\";\na.user.name; // \"Bia\" 😱", [2, 4]),
      L(["What to mention in the interview. | Recursion for objects and arrays. | Special cases like Date. | Circular references would loop forever. | Today, structured clone does this natively.", "O que mencionar na entrevista. | Recursão para objetos e arrays. | Casos especiais como Date. | Referências circulares ficavam em loop infinito. | Hoje, o structured clone faz isto nativamente."], ["Recurse into objects/arrays", "Special-case `Date`", "Circular refs → infinite loop", "`structuredClone` exists natively"], ["Recursão em objetos/arrays", "Caso especial para `Date`", "Referências circulares → loop infinito", "`structuredClone` existe nativamente"]),
    ],
    [
      T(["Nested arrays everywhere? | Flatten them, without the built-in.", "Arrays aninhados por todo o lado? | Achata-os, sem a função nativa."], ["flatten()", "flatten()"], ["recursion with a depth", "recursão com profundidade"]),
      C(["For each item: if it's an array and you still have depth, flatten it with depth minus one. Otherwise keep it as it is.", "Para cada item: se for um array e ainda tiveres profundidade, achata-o com profundidade menos um. Senão mantém-no como está."], "[1, [2, [3]]]\n// depth 1 → [1, 2, [3]]\n// depth ∞ → [1, 2, 3]", [2, 3]),
    ],
    [
      T(["Grouping data for a report or a UI | is everyday work.", "Agrupar dados para um relatório ou uma UI | é trabalho de todos os dias."], ["groupBy()", "groupBy()"]),
      C(["Loop once, compute the key, push into that bucket. Nullish assignment creates the bucket the first time. One pass, so O of n.", "Percorre uma vez, calcula a chave, junta ao balde dessa chave. A atribuição nullish cria o balde da primeira vez. Uma passagem, portanto O de n."], "const byStatus = groupBy(orders, (o) => o.status);\n// { paid: [...], pending: [...] }", [1]),
      Q(["Quick check. What's the time complexity of groupBy?", "Pergunta rápida. Qual é a complexidade do groupBy?"], ["groupBy is…", "O groupBy é…"], ["O(1)", "O(n)", "O(n²)"], ["O(1)", "O(n)", "O(n²)"], 1, ["One pass over the items, and each object key lookup is constant time on average.", "Uma passagem pelos itens, e cada acesso a uma chave do objeto é tempo constante em média."]),
    ],
  ],

  promises: [
    [
      T(["To understand promises, | build them yourself.", "Para perceber promises, | constrói-as tu."], ["sleep()", "sleep()"], ["new Promise", "new Promise"]),
      C(["The Promise constructor gives you resolve and reject. Call resolve when the work is done. Here, the work is just waiting.", "O construtor de Promise dá-te o resolve e o reject. Chama o resolve quando o trabalho acaba. Aqui, o trabalho é só esperar."], "const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\nawait wait(500);", [1]),
    ],
    [
      T(["APIs sometimes hang. | Never wait forever.", "As APIs às vezes ficam penduradas. | Nunca esperes para sempre."], ["withTimeout()", "withTimeout()"]),
      C(["Start a timer that rejects. Whichever finishes first wins. Clear the timer either way so it doesn't leak.", "Arranca um timer que rejeita. O que acabar primeiro ganha. Limpa o timer em qualquer caso para não ficar pendurado."], "const timer = setTimeout(() => reject(new Error(\"Timeout\")), ms);\npromise.then(\n  (v) => { clearTimeout(timer); resolve(v); },\n  (e) => { clearTimeout(timer); reject(e); },\n);", [1, 3, 4]),
    ],
    [
      T(["Implement Promise all. | It's asked in a lot of frontend interviews.", "Implementa o Promise all. | Pedem-no em muitas entrevistas de frontend."], ["promiseAll()", "promiseAll()"]),
      L(["The details they check. | Results keep the input order, not the finish order. | Reject as soon as one fails. | An empty array resolves right away. | Plain values count as resolved.", "Os detalhes que verificam. | Os resultados mantêm a ordem da entrada, não a de chegada. | Rejeita logo que uma falha. | Um array vazio resolve logo. | Valores simples contam como resolvidos."], ["Keep input order", "Reject on first failure", "`[]` resolves immediately", "Wrap values with `Promise.resolve`"], ["Manter a ordem da entrada", "Rejeitar na primeira falha", "`[]` resolve logo", "Envolver valores com `Promise.resolve`"]),
      Q(["Quick check. Promises finish in the order b, then a. What does promise all return?", "Pergunta rápida. As promises acabam pela ordem b, depois a. O que devolve o promise all?"], ["[slowA, fastB] →", "[lentoA, rápidoB] →"], ['["b", "a"]', '["a", "b"]'], ['["b", "a"]', '["a", "b"]'], 1, ["Each result goes into its own index, so order follows the input.", "Cada resultado vai para o seu índice, por isso a ordem segue a entrada."]),
    ],
    [
      T(["Sometimes you want every result, | even the failures.", "Às vezes queres todos os resultados, | até as falhas."], ["promiseAllSettled()", "promiseAllSettled()"]),
      C(["Turn each promise into one that always fulfils with a status object. Then a normal promise all can't reject.", "Transforma cada promise numa que resolve sempre com um objeto de estado. Assim um promise all normal não pode rejeitar."], "p.then(\n  (value) => ({ status: \"fulfilled\", value }),\n  (reason) => ({ status: \"rejected\", reason }),\n)", [2, 3]),
    ],
    [
      T(["Flaky networks need retries, | with growing pauses.", "Redes instáveis precisam de novas tentativas, | com pausas cada vez maiores."], ["retry() with backoff", "retry() com backoff"]),
      C(["Exponential backoff doubles the wait each time. It gives an overloaded service room to recover. In production, also add random jitter so clients don't retry in sync.", "O backoff exponencial duplica a espera de cada vez. Dá margem a um serviço sobrecarregado para recuperar. Em produção, junta também um jitter aleatório para os clientes não tentarem todos ao mesmo tempo."], "// delay = 100 → waits 100, 200, 400, 800 ms\nawait sleep(delay * 2 ** attempt);", [2]),
      TF(["It's fine to retry a payment request automatically.", "Não faz mal repetir automaticamente um pedido de pagamento."], false, ["Only retry idempotent operations, or use an idempotency key, otherwise you might charge twice.", "Só repitas operações idempotentes, ou usa uma idempotency key, senão podes cobrar duas vezes."]),
    ],
    [
      T(["Five hundred requests at once | can take down an API.", "Quinhentos pedidos de uma vez | podem deitar abaixo uma API."], ["mapLimit()", "mapLimit()"], ["a concurrency pool", "uma pool de concorrência"]),
      C(["Start a few workers. Each one takes the next index, awaits it, and takes another, until the list is empty. At most limit are running at any time.", "Arranca alguns workers. Cada um pega no índice seguinte, espera por ele e pega noutro, até a lista acabar. No máximo limit correm ao mesmo tempo."], "async function worker() {\n  while (next < items.length) {\n    const i = next++;\n    results[i] = await fn(items[i]);\n  }\n}", [2, 3, 4]),
    ],
    [
      T(["Protect your own API from abuse. | A rate limiter says no politely.", "Protege a tua API de abusos. | Um rate limiter diz que não com educação."], ["Rate limiting", "Rate limiting"], ["sliding window", "janela deslizante"]),
      L(["How to talk about it. | Keep the timestamps of recent requests. | Drop the ones older than the window. | Allow if under the limit. | In production, store this in Redis and answer 429.", "Como falar disto. | Guarda os timestamps dos pedidos recentes. | Descarta os mais antigos do que a janela. | Deixa passar se estiver abaixo do limite. | Em produção, guarda isto no Redis e responde 429."], ["Keep recent timestamps", "Drop the old ones", "Allow if under the limit", "Prod: Redis + HTTP 429"], ["Guardar os timestamps recentes", "Descartar os antigos", "Deixar passar se abaixo do limite", "Produção: Redis + HTTP 429"]),
    ],
  ],

  algorithms: [
    [
      T(["The most famous interview question. | And the trick is a hash map.", "A pergunta de entrevista mais famosa. | E o truque é um hash map."], ["Two Sum", "Two Sum"], ["O(n²) → O(n)", "O(n²) → O(n)"]),
      VS(["Two ways to solve it. | Brute force checks every pair. | A map remembers what you've seen.", "Duas formas de resolver. | A força bruta verifica todos os pares. | Um map lembra-se do que já viste."], ["Two loops", ["Every pair", "O(n²) time"]], ["Hash map", ["One pass", "O(n) time, O(n) space"]], ["Dois loops", ["Todos os pares", "Tempo O(n²)"]], ["Hash map", ["Uma passagem", "Tempo O(n), espaço O(n)"]]),
      L(["How to present it. | Say the brute force first. | Explain why it's slow. | Then optimize with the map. | State the time and space complexity.", "Como apresentar. | Diz primeiro a força bruta. | Explica porque é lenta. | Depois otimiza com o map. | Diz a complexidade de tempo e de espaço."], ["Brute force first", "Why it's slow", "Optimize with a Map", "Time + space complexity"], ["Força bruta primeiro", "Porque é lenta", "Otimizar com um Map", "Complexidade de tempo + espaço"]),
    ],
    [
      T(["Anagrams use the same letters. | Counting beats sorting.", "Os anagramas usam as mesmas letras. | Contar ganha a ordenar."], ["Valid Anagram", "Anagrama válido"]),
      VS(["Two solutions. | Sort both and compare, n log n. | Count letters with a map, linear.", "Duas soluções. | Ordenar as duas e comparar, n log n. | Contar letras com um map, linear."], ["Sort", ["Simple", "O(n log n)"]], ["Count", ["One map", "O(n)"]], ["Ordenar", ["Simples", "O(n log n)"]], ["Contar", ["Um map", "O(n)"]]),
    ],
    [
      T(["Brackets must close in the right order. | Last opened, first closed.", "Os parênteses têm de fechar pela ordem certa. | O último a abrir é o primeiro a fechar."], ["Valid Parentheses", "Parênteses válidos"], ["a stack", "uma pilha"]),
      C(["A stack is last in, first out. Push every opener. On a closer, the top of the stack must be its partner.", "Uma pilha é último a entrar, primeiro a sair. Empilha cada abertura. Num fecho, o topo da pilha tem de ser o seu par."], "\"( [ ] )\"\npush (  → [ ( ]\npush [  → [ (, [ ]\n]  pop [ ✓ → [ ( ]\n)  pop ( ✓ → [ ]   valid!", [4, 5]),
      Q(["Quick check. What does this string give?", "Pergunta rápida. O que dá esta string?"], ["isValidParentheses(\"([)]\")", "isValidParentheses(\"([)]\")"], ["true", "false"], ["true", "false"], 1, ["When the closing round bracket comes, the top of the stack is a square bracket, so it fails.", "Quando chega o parêntese curvo a fechar, o topo da pilha é um parêntese reto, por isso falha."]),
    ],
    [
      T(["Find the first character that appears once. | Two passes beat a nested loop.", "Encontra o primeiro carácter que aparece uma vez. | Duas passagens ganham a um loop dentro de outro."], ["First Unique Character", "Primeiro carácter único"]),
      F(["The pattern. | First pass counts. | Second pass finds the first count of one. | Linear time.", "O padrão. | A primeira passagem conta. | A segunda encontra a primeira contagem igual a um. | Tempo linear."], ["Pass 1: count", "Pass 2: first with count 1", "O(n)"], ["Passagem 1: contar", "Passagem 2: primeiro com contagem 1", "O(n)"]),
    ],
    [
      T(["Calendars, bookings, time ranges. | Overlaps need merging.", "Calendários, reservas, intervalos de tempo. | As sobreposições precisam de ser juntas."], ["Merge Intervals", "Merge Intervals"], ["sort first", "ordenar primeiro"]),
      C(["After sorting by start, an interval overlaps the last merged one only if it starts before that one ends. Then extend the end.", "Depois de ordenar pelo início, um intervalo sobrepõe-se ao último juntado só se começar antes de esse acabar. Aí estende o fim."], "[[1,3],[2,6],[8,10]]\n 1──3\n  2────6     → [1,6]\n         8──10 → [8,10]", [3, 4]),
    ],
    [
      T(["Searching a sorted list? | Don't scan it. Cut it in half.", "A procurar numa lista ordenada? | Não a percorras. Corta-a ao meio."], ["Binary Search", "Binary Search"], ["O(log n)", "O(log n)"]),
      L(["Why it's so fast. | A thousand items, about ten steps. | A million items, about twenty steps. | It only works if the data is sorted.", "Porque é tão rápido. | Mil itens, uns dez passos. | Um milhão de itens, uns vinte passos. | Só funciona se os dados estiverem ordenados."], ["1,000 items → ~10 steps", "1,000,000 items → ~20 steps", "Requires sorted data"], ["1.000 itens → ~10 passos", "1.000.000 itens → ~20 passos", "Precisa de dados ordenados"]),
      TF(["Database indexes use a similar idea to find rows fast.", "Os índices das bases de dados usam uma ideia parecida para encontrar linhas depressa."], true, ["B-tree indexes keep keys sorted, so lookups take logarithmic time instead of scanning the table.", "Os índices B-tree mantêm as chaves ordenadas, por isso as buscas demoram tempo logarítmico em vez de lerem a tabela toda."]),
    ],
    [
      T(["The classic design question: | an LRU cache with O of one operations.", "A pergunta clássica de design: | uma LRU cache com operações O de um."], ["LRU Cache", "LRU Cache"]),
      C(["A JavaScript Map remembers insertion order. To mark a key as recently used, delete it and set it again. The first key is then always the least recently used.", "Um Map de JavaScript lembra-se da ordem de inserção. Para marcar uma chave como usada agora, apaga-a e volta a pô-la. A primeira chave passa a ser sempre a usada há mais tempo."], "map.delete(key);\nmap.set(key, value);          // now the newest\n\nconst oldest = map.keys().next().value;\nmap.delete(oldest);           // evict", [1, 2, 4, 5]),
      L(["Where LRU shows up. | Browser and CDN caches. | Database buffer pools. | API response caches.", "Onde aparece a LRU. | Caches do browser e de CDN. | Buffer pools de bases de dados. | Caches de respostas de APIs."], ["Browser / CDN caches", "Database buffer pools", "API response caches"], ["Caches do browser / CDN", "Buffer pools de bases de dados", "Caches de respostas de APIs"]),
    ],
  ],

  emitter: [
    [
      T(["Events are how parts of an app talk | without knowing each other.", "Os eventos são a forma de as partes de uma app falarem | sem se conhecerem."], ["EventEmitter", "EventEmitter"], ["publish / subscribe", "publicar / subscrever"]),
      C(["A map from event name to an array of listener functions. On adds to the array. Emit calls each one with the arguments.", "Um map do nome do evento para um array de funções listener. O on junta ao array. O emit chama cada uma com os argumentos."], "const bus = new EventEmitter();\nbus.on(\"order:paid\", (id) => sendEmail(id));\nbus.emit(\"order:paid\", 42);", [2, 3]),
    ],
    [
      T(["Subscribing is easy. | Unsubscribing is where memory leaks hide.", "Subscrever é fácil. | É no cancelar que se escondem as fugas de memória."], ["off() + unsubscribe", "off() + unsubscribe"]),
      C(["Returning a cleanup function from on is the modern pattern. React effects use exactly this to remove listeners when a component unmounts.", "Devolver uma função de limpeza no on é o padrão moderno. Os efeitos do React usam exatamente isto para remover listeners quando um componente desmonta."], "useEffect(() => {\n  const stop = bus.on(\"message\", setLast);\n  return stop; // cleanup on unmount\n}, []);", [2, 3]),
    ],
    [
      T(["Once runs a listener a single time. | It hides a subtle bug.", "O once corre um listener uma única vez. | Esconde um bug subtil."], ["once()", "once()"], ["mutating while iterating", "alterar enquanto percorres"]),
      TF(["Removing an item from an array while looping over it with for of is always safe.", "Remover um item de um array enquanto o percorres com for of é sempre seguro."], false, ["The indexes shift and the loop skips the next item. Loop over a copy instead.", "Os índices mudam e o loop salta o item seguinte. Percorre uma cópia em vez disso."]),
    ],
    [
      T(["Node's EventEmitter has a few extras. | Let's add two.", "O EventEmitter do Node tem alguns extras. | Vamos juntar dois."], ["listenerCount + emit result", "listenerCount + resultado do emit"]),
      L(["Questions to expect next. | What if a listener throws? | Should emit be synchronous? | How do you avoid leaks with many listeners?", "Perguntas a esperar a seguir. | E se um listener lançar um erro? | O emit deve ser síncrono? | Como evitas fugas com muitos listeners?"], ["A listener throws?", "Sync or async emit?", "Too many listeners → leak warning"], ["Um listener lança erro?", "Emit síncrono ou assíncrono?", "Listeners a mais → aviso de fuga"]),
    ],
    [
      T(["Now make it type-safe. | The event name decides the payload type.", "Agora torna-o seguro. | O nome do evento decide o tipo do payload."], ["Typed events", "Eventos tipados"], ["keyof + indexed access", "keyof + acesso indexado"]),
      C(["Events is a map type from names to payloads. K extends keyof Events limits the names. Events of K picks the matching payload. A wrong payload becomes a compile error.", "Events é um tipo de mapa de nomes para payloads. O K extends keyof Events limita os nomes. O Events de K escolhe o payload certo. Um payload errado passa a ser erro de compilação."], "type AppEvents = { login: { id: number }; logout: undefined };\nconst bus = new TypedEmitter<AppEvents>();\n\nbus.emit(\"login\", { id: 1 }); // ✓\nbus.emit(\"login\", 42);        // ✗ compile error", [1, 4, 5]),
    ],
  ],
};
