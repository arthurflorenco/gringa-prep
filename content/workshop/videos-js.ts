import { C, L, Q, T, TF, VS, type Video } from "./_helpers";

/** Vídeos dos passos de JavaScript. */
export const videos: Record<string, Video[]> = {
  shoppingCart: [
    [
      T(["Every checkout starts with data. | Arrays of objects are how most app data looks.", "Todo o checkout começa com dados. | Arrays de objetos são a forma da maioria dos dados de uma app."], ["Arrays of objects", "Arrays de objetos"], ["Your product catalog", "O teu catálogo de produtos"]),
      C(["An object groups related values under names. An array keeps a list of them. Use const: the variable can't be reassigned, but the array can still be read and copied.", "Um objeto agrupa valores relacionados com nomes. Um array guarda uma lista deles. Usa const: a variável não pode ser reatribuída, mas o array continua a poder ser lido e copiado."], 'const users = [\n  { id: 1, name: "Ana", active: true },\n  { id: 2, name: "Bruno", active: false },\n];', [2, 3]),
      TF(["Writing price as \"4.5\" with quotes is the same as 4.5.", "Escrever price como \"4.5\" com aspas é o mesmo que 4.5."], false, ["With quotes it's a string. Then 4.5 plus 1 becomes \"4.51\". Types matter, even in JavaScript.", "Com aspas é uma string. Aí 4.5 mais 1 dá \"4.51\". Os tipos importam, mesmo em JavaScript."]),
    ],
    [
      T(["Finding one item in a list | is something you'll write every day.", "Encontrar um item numa lista | é algo que vais escrever todos os dias."], ["Array.find", "Array.find"]),
      C(["Find calls your function on each element and returns the first one where it returns true. If nothing matches, you get undefined, so always handle that case.", "O find chama a tua função em cada elemento e devolve o primeiro em que ela devolve true. Se nada bater, recebes undefined, por isso trata sempre esse caso."], "const user = users.find((u) => u.name === \"Ana\");\n// → { id: 1, name: \"Ana\", … }\n\nusers.find((u) => u.id === 99); // → undefined", [1, 4]),
    ],
    [
      T(["Adding to a cart sounds easy. | The interview trap is mutation.", "Adicionar ao carrinho parece fácil. | A armadilha da entrevista é a mutação."], ["Immutable updates", "Atualizações imutáveis"], ["Return a new array", "Devolver um array novo"]),
      VS(["Two ways to change data. | Mutating changes the original. | Immutable returns a new copy, which React needs to detect changes.", "Duas formas de mudar dados. | Mutar altera o original. | Imutável devolve uma cópia nova, que o React precisa para detetar mudanças."], ["Mutate", ["`cart.push(item)`", "`item.quantity++`"]], ["Immutable", ["`[...cart, item]`", "`{ ...item, quantity: n }`"]], ["Mutar", ["`cart.push(item)`", "`item.quantity++`"]], ["Imutável", ["`[...cart, item]`", "`{ ...item, quantity: n }`"]]),
      C(["Map with a condition updates just one element and keeps the rest. Spread copies the object and overrides one field.", "Um map com uma condição atualiza só um elemento e mantém os outros. O spread copia o objeto e substitui um campo."], "const next = users.map((u) =>\n  u.id === 2 ? { ...u, active: true } : u,\n);", [2]),
    ],
    [
      T(["Removing is the easy one. | Filter keeps what passes the test.", "Remover é o fácil. | O filter mantém o que passa no teste."], ["Array.filter", "Array.filter"]),
      C(["Filter returns a new array with the elements for which your function returns true. To remove something, keep everything that is not it.", "O filter devolve um array novo com os elementos em que a tua função devolve true. Para remover algo, mantém tudo o que não é isso."], "const others = users.filter((u) => u.id !== 2);", [1]),
    ],
    [
      T(["The total is where reduce shines. | And where floating point bites.", "O total é onde o reduce brilha. | E onde os números decimais mordem."], ["Array.reduce", "Array.reduce"], ["Sum with care", "Somar com cuidado"]),
      C(["Reduce walks the array carrying an accumulator. Start it at zero. Each step returns the new running total.", "O reduce percorre o array a carregar um acumulador. Começa em zero. Cada passo devolve o novo total."], "const total = [2, 3, 5].reduce((sum, n) => sum + n, 0);\n// 0 → 2 → 5 → 10", [1]),
      Q(["Quick check. What does zero point one plus zero point two give in JavaScript?", "Pergunta rápida. Quanto dá zero vírgula um mais zero vírgula dois em JavaScript?"], ["0.1 + 0.2 === ?", "0.1 + 0.2 === ?"], ["0.3", "0.30000000000000004", "An error"], ["0.3", "0.30000000000000004", "Um erro"], 1, ["Binary floating point can't represent some decimals exactly. Round for display, or store money in cents.", "O vírgula flutuante binário não representa alguns decimais exatamente. Arredonda para mostrar, ou guarda dinheiro em cêntimos."]),
    ],
    [
      T(["Business rules are just functions. | A discount code is a nice small one.", "As regras de negócio são só funções. | Um código de desconto é uma pequena."], ["Pure functions", "Funções puras"]),
      L(["Why interviewers love pure functions. | Same input, same output. | No side effects. | Trivial to test.", "Porque é que os entrevistadores adoram funções puras. | Mesma entrada, mesma saída. | Sem efeitos secundários. | Triviais de testar."], ["Same input → same output", "No side effects", "Easy to test"], ["Mesma entrada → mesma saída", "Sem efeitos secundários", "Fáceis de testar"]),
    ],
    [
      T(["Showing money to people | means formatting it for their country.", "Mostrar dinheiro às pessoas | quer dizer formatá-lo para o país delas."], ["Intl.NumberFormat", "Intl.NumberFormat"]),
      C(["Don't build currency strings by hand. Intl number format knows the symbol, the decimal separator and where the symbol goes for each locale.", "Não montes strings de dinheiro à mão. O Intl number format sabe o símbolo, o separador decimal e onde vai o símbolo em cada locale."], 'new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(9.5);\n// → "£9.50"\n\nnew Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(9.5);\n// → "9,50 €"', [1, 4]),
    ],
    [
      T(["Last step: compose the small functions | into one useful summary.", "Último passo: compõe as funções pequenas | num resumo útil."], ["Composition", "Composição"]),
      C(["Small functions that do one thing combine into bigger features. That's what you'd say in an interview when they ask how you structure code.", "Funções pequenas que fazem uma coisa combinam-se em features maiores. É o que dirias numa entrevista quando perguntam como estruturas código."], "const label = (cart) => formatEUR(applyDiscount(cartTotal(cart), code));", [1]),
    ],
  ],

  todos: [
    [
      T(["Good functions refuse bad input. | Throwing an error is how you say no.", "Boas funções recusam entradas más. | Lançar um erro é como se diz não."], ["Validation and errors", "Validação e erros"]),
      C(["Trim removes spaces at both ends. If the result is empty, throw an Error with a clear message. The caller decides how to show it.", "O trim tira os espaços das pontas. Se o resultado ficar vazio, lança um Error com uma mensagem clara. Quem chama decide como mostrar."], 'function setName(name) {\n  const clean = name.trim();\n  if (!clean) throw new Error("Name is required");\n  return clean;\n}', [3]),
    ],
    [
      T(["Toggling done or not done | is another immutable update.", "Marcar como feita ou não | é outra atualização imutável."], ["Toggle with map", "Alternar com map"]),
      TF(["Using todos.map to change one item mutates the original array.", "Usar todos.map para mudar um item altera o array original."], false, ["Map always returns a new array. Just don't mutate the objects inside it — spread them.", "O map devolve sempre um array novo. Só não alteres os objetos lá dentro — faz spread deles."]),
    ],
    [
      T(["Tabs like all, done and open | are just filters over the same data.", "Separadores como todas, feitas e abertas | são só filtros sobre os mesmos dados."], ["Filtering by status", "Filtrar por estado"]),
      C(["Keep one source of truth, the full list, and derive what you show. Never store the filtered list separately: it gets out of sync.", "Mantém uma única fonte de verdade, a lista completa, e deriva o que mostras. Nunca guardes a lista filtrada à parte: fica dessincronizada."], 'const visible = status === "done" ? todos.filter((t) => t.done) : todos;', [1]),
    ],
    [
      T(["Sorting has a famous gotcha: | sort changes the array in place.", "Ordenar tem uma armadilha famosa: | o sort altera o próprio array."], ["Sort without mutating", "Ordenar sem alterar"]),
      C(["Copy first with spread, then sort. Compare strings with locale compare so accents and case sort correctly.", "Copia primeiro com spread e depois ordena. Compara strings com locale compare para os acentos e as maiúsculas ficarem bem ordenados."], "const sorted = [...names].sort((a, b) => a.localeCompare(b));\n// newer JS: names.toSorted(...)", [1, 2]),
    ],
    [
      T(["Saving data means turning it into text. | Loading it means not trusting that text.", "Guardar dados é transformá-los em texto. | Carregá-los é não confiar nesse texto."], ["JSON safely", "JSON com segurança"]),
      C(["JSON parse throws on invalid input. Wrap it in try and catch, and check the shape before you use it.", "O JSON parse lança erro com texto inválido. Envolve-o em try e catch, e confirma o formato antes de usar."], "try {\n  const data = JSON.parse(text);\n  return Array.isArray(data) ? data : [];\n} catch {\n  return [];\n}", [2, 4]),
    ],
    [
      T(["Now we talk to a server. | And fetch has a surprise.", "Agora falamos com um servidor. | E o fetch tem uma surpresa."], ["async / await", "async / await"], ["HTTP errors", "Erros HTTP"]),
      C(["Await pauses the async function until the promise settles. Fetch only rejects on network failure. A 404 or 500 still resolves, so check res dot ok yourself.", "O await pausa a função async até a promise terminar. O fetch só rejeita em falhas de rede. Um 404 ou 500 resolve na mesma, por isso confirma o res ponto ok."], 'async function getUser(id) {\n  const res = await fetch(`/api/users/${id}`);\n  if (!res.ok) throw new Error("HTTP " + res.status);\n  return res.json();\n}', [2, 3]),
      Q(["Quick check. The server answers 500. What does fetch do?", "Pergunta rápida. O servidor responde 500. O que faz o fetch?"], ["Server returns 500. fetch…", "O servidor devolve 500. O fetch…"], ["Rejects the promise", "Resolves with ok false", "Retries automatically"], ["Rejeita a promise", "Resolve com ok false", "Tenta de novo sozinho"], 1, ["Only network errors reject. You decide what counts as an error by checking ok and status.", "Só os erros de rede rejeitam. Tu decides o que conta como erro verificando o ok e o status."]),
    ],
    [
      T(["Networks fail for a moment. | Retrying is a classic interview function.", "As redes falham por um momento. | Tentar de novo é uma função clássica de entrevista."], ["Retry", "Retry"]),
      L(["A good retry. | Catches the error. | Tries again a limited number of times. | Waits longer each time. | Rethrows if it keeps failing.", "Um bom retry. | Apanha o erro. | Tenta de novo um número limitado de vezes. | Espera mais de cada vez. | Volta a lançar se continuar a falhar."], ["Catch the error", "Limited attempts", "Wait longer each time (backoff)", "Rethrow at the end"], ["Apanhar o erro", "Tentativas limitadas", "Esperar mais de cada vez (backoff)", "Voltar a lançar no fim"]),
    ],
    [
      T(["Three requests one after another | take three times as long.", "Três pedidos um a seguir ao outro | demoram três vezes mais."], ["Promise.all", "Promise.all"], ["Run in parallel", "Correr em paralelo"]),
      VS(["Sequential or parallel? | Await in a loop waits for each one. | Promise all starts them together and waits once.", "Em sequência ou em paralelo? | Await num loop espera por cada um. | O Promise all começa todos juntos e espera uma vez."], ["await in a loop", ["Total = sum of times", "Only if each needs the previous"]], ["Promise.all", ["Total = the slowest", "Rejects if any fails"]], ["await num loop", ["Total = soma dos tempos", "Só se cada um precisa do anterior"]], ["Promise.all", ["Total = o mais lento", "Rejeita se algum falhar"]]),
    ],
  ],
};
