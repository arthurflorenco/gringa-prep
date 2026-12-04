import type { ExerciseInput } from "@/lib/content/schema";
import { quiz, review } from "./_helpers";

/**
 * Python para quem já programa em JS/TS — e back-end em Python (FastAPI, Pydantic, pytest, async).
 * Os exercícios `code` com `language: "python"` correm no Pyodide: os testes são código Python
 * com `assert` ou `eq(atual, esperado)` e partilham o namespace com o código do aluno.
 */

interface PyText {
  title: string;
  prompt: string;
  hints: string[];
  explanation: string;
}
type PyTest = [name: string, code: string, hidden?: boolean];

const py = (
  topic: string,
  id: string,
  difficulty: 1 | 2 | 3,
  signature: string,
  solution: string,
  tests: PyTest[],
  en: PyText,
  pt: PyText,
  tags: string[] = [],
): ExerciseInput => ({
  id,
  kind: "code",
  topic,
  title: en.title,
  prompt: en.prompt,
  difficulty,
  estimatedMin: difficulty * 4 + 4,
  tags: ["python", ...tags],
  language: "python",
  starter: `${signature}\n    # your code here\n    pass\n`,
  solution,
  tests: tests.map(([name, code, hidden]) => ({ name, code, hidden: !!hidden })),
  hints: en.hints,
  explanation: en.explanation,
  pt: { title: pt.title, prompt: pt.prompt, hints: pt.hints, explanation: pt.explanation },
});

type Written = { title: string; prompt: string; rubric: string[]; modelAnswer: string; followUp?: string };
const concept = (topic: string, id: string, difficulty: 1 | 2 | 3, rubricKeys: string[][], en: Written, pt: Written): ExerciseInput => ({
  id,
  kind: "concept",
  topic,
  title: en.title,
  prompt: en.prompt,
  difficulty,
  estimatedMin: 6,
  tags: ["interview-classic", "python"],
  modelAnswer: en.modelAnswer,
  rubric: en.rubric,
  rubricKeys,
  ...(en.followUp ? { followUp: en.followUp } : {}),
  pt: { title: pt.title, prompt: pt.prompt, modelAnswer: pt.modelAnswer, rubric: pt.rubric, ...(pt.followUp ? { followUp: pt.followUp } : {}) },
});

export const exercises: ExerciseInput[] = [
  // ---------------- python-basics: código ----------------
  py(
    "python-basics",
    "py-group-by",
    1,
    "def group_by(items, key):",
    "def group_by(items, key):\n    groups = {}\n    for item in items:\n        groups.setdefault(item[key], []).append(item)\n    return groups\n",
    [
      ["groups rows by a key", 'rows = [{"t": "a", "v": 1}, {"t": "b", "v": 2}, {"t": "a", "v": 3}]\neq(group_by(rows, "t"), {"a": [{"t": "a", "v": 1}, {"t": "a", "v": 3}], "b": [{"t": "b", "v": 2}]})'],
      ["empty list → empty dict", 'eq(group_by([], "t"), {})'],
      ["keeps the order of first appearance", 'rows = [{"t": "b"}, {"t": "a"}, {"t": "b"}]\neq(list(group_by(rows, "t").keys()), ["b", "a"])', true],
    ],
    {
      title: "Group rows by a key (Python)",
      prompt:
        "The Python version of a classic data task. Implement `group_by(items, key)`: it receives a **list of dicts** and returns a **dict** where each value of `item[key]` maps to the list of items with that value, in their original order.\n\n```python\ngroup_by([{\"t\": \"a\"}, {\"t\": \"b\"}, {\"t\": \"a\"}], \"t\")\n# {\"a\": [{\"t\": \"a\"}, {\"t\": \"a\"}], \"b\": [{\"t\": \"b\"}]}\n```\n\nIn TypeScript you'd use `reduce` or a `Map`; in Python a plain `dict` keeps insertion order.",
      hints: ["Start with `groups = {}` and loop with `for item in items:`.", "`groups.setdefault(k, []).append(item)` creates the list the first time and appends every time."],
      explanation:
        "`dict.setdefault(key, [])` returns the existing list or inserts an empty one. `collections.defaultdict(list)` does the same. `itertools.groupby` only groups *consecutive* items, so it needs the data sorted first — a common interview trap.",
    },
    {
      title: "Agrupar linhas por uma chave (Python)",
      prompt:
        "A versão em Python de uma tarefa clássica de dados. Implementa `group_by(items, key)`: recebe uma **lista de dicts** e devolve um **dict** em que cada valor de `item[key]` aponta para a lista dos itens com esse valor, pela ordem original.\n\n```python\ngroup_by([{\"t\": \"a\"}, {\"t\": \"b\"}, {\"t\": \"a\"}], \"t\")\n# {\"a\": [{\"t\": \"a\"}, {\"t\": \"a\"}], \"b\": [{\"t\": \"b\"}]}\n```\n\nEm TypeScript usarias `reduce` ou um `Map`; em Python um `dict` normal mantém a ordem de inserção.",
      hints: ["Começa com `groups = {}` e percorre com `for item in items:`.", "`groups.setdefault(k, []).append(item)` cria a lista na primeira vez e acrescenta sempre."],
      explanation:
        "`dict.setdefault(chave, [])` devolve a lista que já existe ou insere uma vazia. `collections.defaultdict(list)` faz o mesmo. O `itertools.groupby` só agrupa itens *seguidos*, por isso precisa dos dados ordenados — uma armadilha comum em entrevistas.",
    },
    ["dict"],
  ),
  py(
    "python-basics",
    "py-word-count",
    2,
    "def top_words(text, n):",
    'import re\nfrom collections import Counter\n\n\ndef top_words(text, n):\n    words = re.findall(r"[a-z\']+", text.lower())\n    counts = Counter(words)\n    return sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))[:n]\n',
    [
      ["most common first, ties alphabetical", 'eq(top_words("the cat and the hat", 2), [("the", 2), ("and", 1)])'],
      ["ignores case and punctuation", 'eq(top_words("Hi, hi! Bye.", 5), [("hi", 2), ("bye", 1)])'],
      ["empty text", 'eq(top_words("", 3), [])'],
      ["n limits the result", 'eq(len(top_words("a b c d e", 3)), 3)', true],
    ],
    {
      title: "Top N words (Counter, sorted, lambda)",
      prompt:
        "Implement `top_words(text, n)` that returns the `n` most frequent words as a **list of `(word, count)` tuples**:\n\n- case-insensitive (`\"Hi\"` and `\"hi\"` are the same word);\n- ignore punctuation (`re.findall(r\"[a-z']+\", text.lower())` is a good start);\n- sort by **count descending**, and **alphabetically** when counts are equal.",
      hints: ["`collections.Counter(words)` counts for you.", "`sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))` — a tuple key sorts by count desc, then word asc."],
      explanation:
        "`Counter` is a dict subclass for counting; `most_common(n)` exists, but it doesn't break ties alphabetically, so a custom `key` is safer. Sorting by a tuple key `(-count, word)` is the idiomatic way to sort by several fields. Slicing `[:n]` never fails, even if `n` is larger than the list.",
    },
    {
      title: "As N palavras mais comuns (Counter, sorted, lambda)",
      prompt:
        "Implementa `top_words(text, n)` que devolve as `n` palavras mais frequentes como uma **lista de tuplos `(palavra, contagem)`**:\n\n- sem distinguir maiúsculas (`\"Hi\"` e `\"hi\"` são a mesma palavra);\n- ignora a pontuação (`re.findall(r\"[a-z']+\", text.lower())` é um bom começo);\n- ordena pela **contagem, da maior para a menor**, e **alfabeticamente** quando as contagens são iguais.",
      hints: ["`collections.Counter(words)` conta por ti.", "`sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))` — uma chave em tuplo ordena por contagem desc e depois pela palavra."],
      explanation:
        "O `Counter` é uma subclasse de dict para contar; existe `most_common(n)`, mas não desempata por ordem alfabética, por isso uma `key` própria é mais segura. Ordenar por uma chave em tuplo `(-contagem, palavra)` é a forma idiomática de ordenar por vários campos. O fatiamento `[:n]` nunca falha, mesmo que `n` seja maior que a lista.",
    },
    ["collections", "sorting"],
  ),
  py(
    "python-basics",
    "py-dedupe-keep-order",
    1,
    "def dedupe(items):",
    "def dedupe(items):\n    seen = set()\n    result = []\n    for item in items:\n        if item not in seen:\n            seen.add(item)\n            result.append(item)\n    return result\n",
    [
      ["removes duplicates, keeps first occurrence", "eq(dedupe([3, 1, 3, 2, 1]), [3, 1, 2])"],
      ["works with strings", 'eq(dedupe(["b", "a", "b"]), ["b", "a"])'],
      ["empty list", "eq(dedupe([]), [])"],
      ["does not change the input", "data = [1, 1, 2]\ndedupe(data)\neq(data, [1, 1, 2])", true],
    ],
    {
      title: "Remove duplicates, keep the order",
      prompt:
        "Implement `dedupe(items)` that returns a **new list** without duplicates, keeping the **first occurrence** of each value in its original position.\n\n```python\ndedupe([3, 1, 3, 2, 1])  # [3, 1, 2]\n```\n\n`list(set(items))` is not enough: a `set` doesn't keep the order.",
      hints: ["Keep a `seen = set()` — checking `x in seen` is O(1).", "Append to `result` only when the item isn't in `seen` yet."],
      explanation:
        "A set gives O(1) membership checks, so the whole thing is O(n). The one-liner `list(dict.fromkeys(items))` also works, because dicts keep insertion order since Python 3.7. Mention both in an interview, and that items must be hashable.",
    },
    {
      title: "Remover duplicados mantendo a ordem",
      prompt:
        "Implementa `dedupe(items)` que devolve uma **lista nova** sem duplicados, mantendo a **primeira ocorrência** de cada valor na posição original.\n\n```python\ndedupe([3, 1, 3, 2, 1])  # [3, 1, 2]\n```\n\n`list(set(items))` não chega: um `set` não mantém a ordem.",
      hints: ["Guarda um `seen = set()` — verificar `x in seen` é O(1).", "Só acrescenta a `result` quando o item ainda não está em `seen`."],
      explanation:
        "Um set verifica se um elemento existe em O(1), por isso tudo fica O(n). A linha única `list(dict.fromkeys(items))` também funciona, porque os dicts mantêm a ordem de inserção desde o Python 3.7. Menciona as duas numa entrevista, e que os itens têm de ser hashable.",
    },
    ["set"],
  ),
  py(
    "python-basics",
    "py-merge-intervals",
    2,
    "def merge(intervals):",
    "def merge(intervals):\n    result = []\n    for start, end in sorted(intervals):\n        if result and start <= result[-1][1]:\n            result[-1][1] = max(result[-1][1], end)\n        else:\n            result.append([start, end])\n    return result\n",
    [
      ["merges overlapping intervals", "eq(merge([[1, 3], [2, 6], [8, 10], [15, 18]]), [[1, 6], [8, 10], [15, 18]])"],
      ["touching intervals merge", "eq(merge([[1, 4], [4, 5]]), [[1, 5]])"],
      ["unsorted input", "eq(merge([[5, 6], [1, 2]]), [[1, 2], [5, 6]])"],
      ["empty list", "eq(merge([]), [])", true],
      ["interval inside another", "eq(merge([[1, 10], [2, 3]]), [[1, 10]])", true],
    ],
    {
      title: "Merge overlapping intervals",
      prompt:
        "Classic interview problem — think of booking slots or time ranges in a data pipeline. Implement `merge(intervals)` that receives a list of `[start, end]` pairs (not necessarily sorted) and returns the merged list, sorted by start.\n\n```python\nmerge([[1, 3], [2, 6], [8, 10]])  # [[1, 6], [8, 10]]\n```\n\nIntervals that touch (`[1, 4]` and `[4, 5]`) also merge.",
      hints: ["Sort first: `for start, end in sorted(intervals):` (lists sort by their first element).", "If `start <= result[-1][1]` it overlaps the last one: extend its end with `max(...)`; otherwise append a new `[start, end]`."],
      explanation:
        "Sorting is O(n log n), the single pass is O(n). Tuple unpacking in the `for` (`for start, end in ...`) is very Pythonic. Appending a *new* list `[start, end]` avoids changing the caller's data when we update `result[-1][1]`.",
    },
    {
      title: "Juntar intervalos sobrepostos",
      prompt:
        "Problema clássico de entrevista — pensa em horários de reservas ou intervalos de tempo num pipeline de dados. Implementa `merge(intervals)` que recebe uma lista de pares `[início, fim]` (não necessariamente ordenada) e devolve a lista juntada, ordenada pelo início.\n\n```python\nmerge([[1, 3], [2, 6], [8, 10]])  # [[1, 6], [8, 10]]\n```\n\nIntervalos que se tocam (`[1, 4]` e `[4, 5]`) também se juntam.",
      hints: ["Ordena primeiro: `for start, end in sorted(intervals):` (as listas ordenam pelo primeiro elemento).", "Se `start <= result[-1][1]` sobrepõe o último: estende o fim com `max(...)`; senão acrescenta um `[start, end]` novo."],
      explanation:
        "Ordenar é O(n log n), a passagem única é O(n). Desempacotar tuplos no `for` (`for start, end in ...`) é muito pythónico. Acrescentar uma lista *nova* `[start, end]` evita alterar os dados de quem chamou quando atualizamos `result[-1][1]`.",
    },
    ["sorting", "algorithms"],
  ),
  py(
    "python-basics",
    "py-flatten",
    2,
    "def flatten(nested):",
    "def flatten(nested):\n    result = []\n    for item in nested:\n        if isinstance(item, list):\n            result.extend(flatten(item))\n        else:\n            result.append(item)\n    return result\n",
    [
      ["flattens any depth", "eq(flatten([1, [2, [3, [4]]], 5]), [1, 2, 3, 4, 5])"],
      ["already flat", "eq(flatten([1, 2]), [1, 2])"],
      ["empty lists disappear", "eq(flatten([[], [[]], 1]), [1])"],
      ["keeps strings whole", 'eq(flatten(["ab", ["cd"]]), ["ab", "cd"])', true],
    ],
    {
      title: "Flatten a nested list (recursion)",
      prompt:
        "Implement `flatten(nested)` that turns a list with lists inside it — at **any depth** — into one flat list, keeping the order.\n\n```python\nflatten([1, [2, [3, [4]]], 5])  # [1, 2, 3, 4, 5]\n```\n\nOnly `list` values are flattened; strings stay whole.",
      hints: ["Use `isinstance(item, list)` to decide.", "Recursion: if it's a list, `result.extend(flatten(item))`, otherwise `result.append(item)`."],
      explanation:
        "Recursion mirrors the data shape. `extend` adds all items of another list, `append` adds one item. Checking for `list` (not \"iterable\") matters: strings are iterable and would be split into characters. Very deep nesting could hit Python's recursion limit (~1000); an explicit stack avoids that.",
    },
    {
      title: "Achatar uma lista aninhada (recursão)",
      prompt:
        "Implementa `flatten(nested)` que transforma uma lista com listas lá dentro — a **qualquer profundidade** — numa só lista plana, mantendo a ordem.\n\n```python\nflatten([1, [2, [3, [4]]], 5])  # [1, 2, 3, 4, 5]\n```\n\nSó os valores `list` são achatados; as strings ficam inteiras.",
      hints: ["Usa `isinstance(item, list)` para decidir.", "Recursão: se for lista, `result.extend(flatten(item))`, senão `result.append(item)`."],
      explanation:
        "A recursão segue a forma dos dados. O `extend` junta todos os itens de outra lista, o `append` junta um item. Verificar `list` (e não \"iterável\") importa: as strings são iteráveis e seriam partidas em caracteres. Aninhamentos muito fundos podem bater no limite de recursão do Python (~1000); uma pilha explícita evita isso.",
    },
    ["recursion"],
  ),
  py(
    "python-basics",
    "py-two-sum",
    2,
    "def two_sum(nums, target):",
    "def two_sum(nums, target):\n    index_of = {}\n    for i, n in enumerate(nums):\n        if target - n in index_of:\n            return [index_of[target - n], i]\n        index_of[n] = i\n    return []\n",
    [
      ["finds the pair", "eq(two_sum([2, 7, 11, 15], 9), [0, 1])"],
      ["pair not at the start", "eq(two_sum([3, 2, 4], 6), [1, 2])"],
      ["same value twice", "eq(two_sum([3, 3], 6), [0, 1])"],
      ["no pair → empty list", "eq(two_sum([1, 2], 10), [])", true],
    ],
    {
      title: "Two sum in O(n) (dict + enumerate)",
      prompt:
        "The most famous warm-up question, now in Python. Implement `two_sum(nums, target)` that returns the indexes `[i, j]` (with `i < j`) of the two numbers that add up to `target`, or `[]` if there's none.\n\nDo it in **one pass** — no nested loops.",
      hints: ["`for i, n in enumerate(nums):` gives the index and the value.", "Keep a dict `value → index` of what you've seen; check `target - n in index_of` before adding `n`."],
      explanation:
        "The nested-loop solution is O(n²). With a dict of seen values, each lookup is O(1), so the whole thing is O(n) time and O(n) memory. Checking *before* inserting handles `[3, 3]` correctly. Say the trade-off out loud: more memory for less time.",
    },
    {
      title: "Two sum em O(n) (dict + enumerate)",
      prompt:
        "A pergunta de aquecimento mais famosa, agora em Python. Implementa `two_sum(nums, target)` que devolve os índices `[i, j]` (com `i < j`) dos dois números que somam `target`, ou `[]` se não houver.\n\nFaz numa **só passagem** — sem loops aninhados.",
      hints: ["`for i, n in enumerate(nums):` dá o índice e o valor.", "Guarda um dict `valor → índice` do que já viste; verifica `target - n in index_of` antes de juntar `n`."],
      explanation:
        "A solução com loops aninhados é O(n²). Com um dict dos valores vistos, cada procura é O(1), por isso tudo fica O(n) em tempo e O(n) em memória. Verificar *antes* de inserir trata bem o `[3, 3]`. Diz o trade-off em voz alta: mais memória por menos tempo.",
    },
    ["algorithms", "dict"],
  ),

  // ---------------- python-basics: quizzes ----------------
  quiz(
    "python-basics",
    "py-mutable-default-quiz",
    2,
    1,
    {
      title: "The mutable default argument",
      prompt: "What does this print?\n\n```python\ndef add(item, items=[]):\n    items.append(item)\n    return items\n\nadd(1)\nprint(add(2))\n```",
      options: ["`[2]`", "`[1, 2]`", "`[2, 1]`", "It raises a `TypeError`"],
      explanation:
        "Default values are created **once**, when the function is defined — not on every call. Both calls share the same list, so it prints `[1, 2]`. The fix: `def add(item, items=None):` and `items = [] if items is None else items`. This bug shows up in code reviews all the time.",
    },
    {
      title: "O argumento por omissão mutável",
      prompt: "O que é que isto imprime?\n\n```python\ndef add(item, items=[]):\n    items.append(item)\n    return items\n\nadd(1)\nprint(add(2))\n```",
      options: ["`[2]`", "`[1, 2]`", "`[2, 1]`", "Lança um `TypeError`"],
      explanation:
        "Os valores por omissão são criados **uma vez**, quando a função é definida — não em cada chamada. As duas chamadas partilham a mesma lista, por isso imprime `[1, 2]`. A correção: `def add(item, items=None):` e `items = [] if items is None else items`. Este bug aparece sempre em code reviews.",
    },
    ["python", "pitfall"],
  ),
  quiz(
    "python-basics",
    "py-is-vs-eq-quiz",
    1,
    2,
    {
      title: "`is` vs `==`",
      prompt: "`a = [1, 2]` and `b = [1, 2]`. What are `a == b` and `a is b`?",
      options: ["`True` and `True`", "`False` and `False`", "`True` and `False`", "`False` and `True`"],
      explanation:
        "`==` compares **values** (like a deep equality check), `is` compares **identity** — whether both names point to the same object. Two separate lists with the same content are equal but not the same object. Use `is` only for singletons like `None`: `if x is None:`.",
    },
    {
      title: "`is` vs `==`",
      prompt: "`a = [1, 2]` e `b = [1, 2]`. Quanto valem `a == b` e `a is b`?",
      options: ["`True` e `True`", "`False` e `False`", "`True` e `False`", "`False` e `True`"],
      explanation:
        "O `==` compara **valores** (como uma comparação profunda), o `is` compara a **identidade** — se os dois nomes apontam para o mesmo objeto. Duas listas separadas com o mesmo conteúdo são iguais mas não são o mesmo objeto. Usa `is` só para singletons como `None`: `if x is None:`.",
    },
    ["python"],
  ),
  quiz(
    "python-basics",
    "py-truthiness-quiz",
    1,
    3,
    {
      title: "Truthy and falsy in Python",
      prompt: "Which of these values is **truthy** in Python?",
      options: ["`[]`", "`0`", "`\"\"`", "`\"0\"`", "`None`"],
      explanation:
        "Empty containers (`[]`, `{}`, `\"\"`, `set()`), `0`, `0.0`, `None` and `False` are falsy. A non-empty string is truthy, even `\"0\"` or `\"False\"`. Unlike JavaScript, an empty list `[]` is **falsy** in Python — so `if items:` means \"if the list isn't empty\".",
    },
    {
      title: "Truthy e falsy em Python",
      prompt: "Qual destes valores é **truthy** em Python?",
      options: ["`[]`", "`0`", "`\"\"`", "`\"0\"`", "`None`"],
      explanation:
        "Os contentores vazios (`[]`, `{}`, `\"\"`, `set()`), `0`, `0.0`, `None` e `False` são falsy. Uma string não vazia é truthy, até `\"0\"` ou `\"False\"`. Ao contrário do JavaScript, uma lista vazia `[]` é **falsy** em Python — por isso `if items:` quer dizer \"se a lista não estiver vazia\".",
    },
    ["python"],
  ),
  quiz(
    "python-basics",
    "py-list-tuple-quiz",
    1,
    1,
    {
      title: "list vs tuple",
      prompt: "Why can a `tuple` be used as a dict key, but a `list` can't?",
      options: [
        "Tuples are faster to create",
        "Tuples are immutable, so they are hashable; lists can change, so they aren't",
        "Lists can only hold one type",
        "Dict keys must be strings or tuples",
      ],
      explanation:
        "A dict key must be **hashable**: its hash can't change while it's in the dict. A tuple can't be modified (if its items are hashable too), so it can be a key — e.g. `{(lat, lng): \"Porto\"}`. A list can change, so Python refuses it. Use tuples for fixed records, lists for collections that grow.",
    },
    {
      title: "list vs tuple",
      prompt: "Porque é que um `tuple` pode ser chave de um dict e uma `list` não?",
      options: [
        "Os tuplos são mais rápidos de criar",
        "Os tuplos são imutáveis, por isso são hashable; as listas podem mudar, por isso não são",
        "As listas só podem ter um tipo",
        "As chaves de um dict têm de ser strings ou tuplos",
      ],
      explanation:
        "Uma chave de dict tem de ser **hashable**: o hash não pode mudar enquanto está no dict. Um tuplo não pode ser alterado (se os itens também forem hashable), por isso pode ser chave — ex.: `{(lat, lng): \"Porto\"}`. Uma lista pode mudar, por isso o Python recusa-a. Usa tuplos para registos fixos e listas para coleções que crescem.",
    },
    ["python"],
  ),
  quiz(
    "python-basics",
    "py-comprehension-quiz",
    1,
    0,
    {
      title: "List comprehension",
      prompt: "What is `[n * n for n in range(6) if n % 2 == 0]`?",
      options: ["`[0, 4, 16]`", "`[0, 4, 16, 36]`", "`[1, 9, 25]`", "`[4, 16, 36]`"],
      explanation:
        "`range(6)` is 0–5; the `if` keeps the even ones (0, 2, 4) and the expression squares them: `[0, 4, 16]`. It's the Python version of `.filter().map()` in JS. There are also dict comprehensions `{k: v for ...}` and generator expressions `(x for ...)` that don't build the whole list in memory.",
    },
    {
      title: "List comprehension",
      prompt: "Quanto vale `[n * n for n in range(6) if n % 2 == 0]`?",
      options: ["`[0, 4, 16]`", "`[0, 4, 16, 36]`", "`[1, 9, 25]`", "`[4, 16, 36]`"],
      explanation:
        "`range(6)` é 0–5; o `if` fica com os pares (0, 2, 4) e a expressão eleva-os ao quadrado: `[0, 4, 16]`. É a versão Python de `.filter().map()` em JS. Também há dict comprehensions `{k: v for ...}` e generator expressions `(x for ...)`, que não constroem a lista toda em memória.",
    },
    ["python"],
  ),
  quiz(
    "python-basics",
    "py-args-kwargs-quiz",
    2,
    2,
    {
      title: "*args and **kwargs",
      prompt: "```python\ndef log(*args, **kwargs):\n    print(args, kwargs)\n\nlog(1, 2, level=\"info\")\n```\n\nWhat does it print?",
      options: ["`[1, 2] {'level': 'info'}`", "`1 2 level=info`", "`(1, 2) {'level': 'info'}`", "`(1, 2, 'info') {}`"],
      explanation:
        "`*args` collects extra **positional** arguments into a **tuple**; `**kwargs` collects **keyword** arguments into a **dict**. They're how decorators and wrappers pass everything through: `return func(*args, **kwargs)`. In JS, the closest thing is rest parameters plus an options object.",
    },
    {
      title: "*args e **kwargs",
      prompt: "```python\ndef log(*args, **kwargs):\n    print(args, kwargs)\n\nlog(1, 2, level=\"info\")\n```\n\nO que é que imprime?",
      options: ["`[1, 2] {'level': 'info'}`", "`1 2 level=info`", "`(1, 2) {'level': 'info'}`", "`(1, 2, 'info') {}`"],
      explanation:
        "O `*args` junta os argumentos **posicionais** extra num **tuplo**; o `**kwargs` junta os argumentos **nomeados** num **dict**. É assim que decorators e wrappers passam tudo para a frente: `return func(*args, **kwargs)`. Em JS, o mais parecido são os rest parameters mais um objeto de opções.",
    },
    ["python"],
  ),

  // ---------------- python-basics: conceito ----------------
  concept(
    "python-basics",
    "python-vs-typescript",
    2,
    [
      ["dynamic", "runtime", "type hint", "mypy", "dinamic", "em tempo de execucao"],
      ["indentation", "indentacao", "snake_case", "pythonic", "pep 8", "pep8"],
      ["venv", "virtual environment", "pip", "poetry", "uv", "requirements", "pyproject", "ambiente virtual"],
      ["async", "asyncio", "event loop", "gil", "thread"],
      ["transfer", "same concepts", "mesmos conceitos", "already", "ja ", "api", "testing", "testes"],
    ],
    {
      title: "Python vs TypeScript: what changes for you?",
      prompt:
        "Likely in this interview: **\"Most of your experience is TypeScript. What's different when you write Python, and how would you get productive in our Python codebase?\"**",
      rubric: [
        "Typing: dynamic at runtime, type hints checked by mypy/pyright (like TS, but not enforced)",
        "Style: indentation, snake_case, PEP 8, idioms (comprehensions, context managers)",
        "Tooling: virtual environments, pip/poetry/uv, pyproject.toml",
        "Concurrency: asyncio event loop and the GIL vs Node's event loop",
        "What transfers: APIs, SQL, testing, Git/CI — and a plan to ramp up",
      ],
      modelAnswer:
        "The concepts transfer well: I already build REST APIs, write SQL against Postgres, write tests and work with Git and CI, so what changes is mostly the language and the tooling.\n\nThe biggest difference is typing. Python is dynamic at runtime, but modern Python uses type hints, and tools like mypy or pyright check them, which feels close to TypeScript, with the difference that nothing is enforced when the code runs. For data coming from outside, Pydantic validates at runtime, like Zod does in TypeScript.\n\nThe style is different too: indentation is part of the syntax, names are snake_case, and PEP 8 is the standard. Idiomatic Python uses comprehensions, context managers with `with`, and `enumerate` instead of index loops.\n\nFor tooling, each project has its own virtual environment, and dependencies live in pyproject.toml, managed with pip, Poetry or uv. For concurrency, asyncio has an event loop like Node, but blocking calls inside async code freeze it, and because of the GIL, CPU-heavy work goes to processes instead of threads.\n\nTo ramp up, I'd read the existing code and tests first, run the project locally, and pick small tickets with good test coverage, asking for reviews on idiomatic style early.",
      followUp: "How would you validate a JSON body in a Python API?",
    },
    {
      title: "Python vs TypeScript: o que muda para ti?",
      prompt:
        "Provável nesta entrevista: **\"A maior parte da tua experiência é TypeScript. O que é diferente quando escreves Python, e como ficarias produtivo na nossa base de código em Python?\"**",
      rubric: [
        "Tipos: dinâmicos em tempo de execução, type hints verificados pelo mypy/pyright (como TS, mas sem obrigar)",
        "Estilo: indentação, snake_case, PEP 8, idiomas (comprehensions, context managers)",
        "Ferramentas: ambientes virtuais, pip/poetry/uv, pyproject.toml",
        "Concorrência: event loop do asyncio e o GIL vs o event loop do Node",
        "O que se transfere: APIs, SQL, testes, Git/CI — e um plano para arrancar",
      ],
      modelAnswer:
        "Os conceitos transferem-se bem: já construo APIs REST, escrevo SQL para Postgres, escrevo testes e trabalho com Git e CI, por isso o que muda é sobretudo a linguagem e as ferramentas.\n\nA maior diferença são os tipos. O Python é dinâmico em tempo de execução, mas o Python moderno usa type hints, e ferramentas como o mypy ou o pyright verificam-nos, o que é parecido com o TypeScript, com a diferença de que nada é obrigatório quando o código corre. Para dados que vêm de fora, o Pydantic valida em tempo de execução, como o Zod em TypeScript.\n\nO estilo também é diferente: a indentação faz parte da sintaxe, os nomes são snake_case e o PEP 8 é o padrão. O Python idiomático usa comprehensions, context managers com `with` e `enumerate` em vez de loops por índice.\n\nNas ferramentas, cada projeto tem o seu ambiente virtual, e as dependências ficam no pyproject.toml, geridas com pip, Poetry ou uv. Na concorrência, o asyncio tem um event loop como o Node, mas chamadas bloqueantes dentro de código async congelam-no, e por causa do GIL o trabalho pesado de CPU vai para processos em vez de threads.\n\nPara arrancar, lia primeiro o código e os testes que existem, corria o projeto localmente e pegava em tarefas pequenas com boa cobertura de testes, pedindo reviews sobre o estilo idiomático desde cedo.",
      followUp: "Como validarias um corpo JSON numa API em Python?",
    },
  ),

  // ---------------- python-backend: código ----------------
  py(
    "python-backend",
    "py-validate-order",
    2,
    "def validate_order(body):",
    'def validate_order(body):\n    errors = {}\n    email = body.get("customer_email")\n    if not isinstance(email, str) or "@" not in email:\n        errors["customer_email"] = "Invalid email"\n    items = body.get("items")\n    if not isinstance(items, list) or len(items) == 0:\n        errors["items"] = "At least one item"\n    else:\n        for i, item in enumerate(items):\n            qty = item.get("quantity") if isinstance(item, dict) else None\n            if not isinstance(qty, int) or isinstance(qty, bool) or qty < 1:\n                errors[f"items.{i}.quantity"] = "Must be a positive integer"\n    return errors\n',
    [
      ["valid order → no errors", 'eq(validate_order({"customer_email": "ana@mail.pt", "items": [{"sku": "A1", "quantity": 2}]}), {})'],
      ["invalid email", 'eq(validate_order({"customer_email": "ana", "items": [{"quantity": 1}]}), {"customer_email": "Invalid email"})'],
      ["missing or empty items", 'eq(validate_order({"customer_email": "a@b.pt", "items": []}), {"items": "At least one item"})\neq(validate_order({"customer_email": "a@b.pt"}), {"items": "At least one item"})'],
      ["bad quantities point to the item", 'r = validate_order({"customer_email": "a@b.pt", "items": [{"quantity": 0}, {"quantity": "2"}, {"quantity": 3}]})\neq(r, {"items.0.quantity": "Must be a positive integer", "items.1.quantity": "Must be a positive integer"})'],
      ["True is not a quantity", 'eq(validate_order({"customer_email": "a@b.pt", "items": [{"quantity": True}]}), {"items.0.quantity": "Must be a positive integer"})', true],
    ],
    {
      title: "Validate an order payload (what Pydantic does for you)",
      prompt:
        "An API receives a JSON body as a dict; anything can be missing or have the wrong type. Implement `validate_order(body)` that returns a **dict of errors** (empty dict when valid):\n\n- `customer_email`: a string containing `@` → otherwise `\"Invalid email\"`\n- `items`: a non-empty list → otherwise `\"At least one item\"`\n- each item's `quantity`: an `int` ≥ 1 → otherwise key `\"items.<index>.quantity\"` with `\"Must be a positive integer\"`\n\nIn FastAPI, a Pydantic model does this for you and answers **422** — but interviewers like to see you understand what it checks.",
      hints: ["Use `body.get(\"key\")` so a missing key gives `None` instead of a `KeyError`.", "`isinstance(qty, int)` is also `True` for `True`/`False` (bool is a subclass of int) — exclude it with `isinstance(qty, bool)`."],
      explanation:
        "With Pydantic this is `class Item(BaseModel): quantity: PositiveInt` and `class Order(BaseModel): customer_email: EmailStr; items: conlist(Item, min_length=1)`. Validating at the edge of the system and reporting *where* the error is (`items.1.quantity`) is what makes an API pleasant to use. The `bool` vs `int` detail is a nice thing to mention.",
    },
    {
      title: "Validar o payload de uma encomenda (o que o Pydantic faz por ti)",
      prompt:
        "Uma API recebe um corpo JSON como dict; qualquer coisa pode faltar ou ter o tipo errado. Implementa `validate_order(body)` que devolve um **dict de erros** (dict vazio quando é válido):\n\n- `customer_email`: uma string com `@` → senão `\"Invalid email\"`\n- `items`: uma lista não vazia → senão `\"At least one item\"`\n- a `quantity` de cada item: um `int` ≥ 1 → senão a chave `\"items.<índice>.quantity\"` com `\"Must be a positive integer\"`\n\nNo FastAPI, um modelo Pydantic faz isto por ti e responde **422** — mas os entrevistadores gostam de ver que percebes o que ele verifica.",
      hints: ["Usa `body.get(\"chave\")` para que uma chave em falta dê `None` em vez de `KeyError`.", "`isinstance(qty, int)` também é `True` para `True`/`False` (bool é subclasse de int) — exclui com `isinstance(qty, bool)`."],
      explanation:
        "Com Pydantic isto é `class Item(BaseModel): quantity: PositiveInt` e `class Order(BaseModel): customer_email: EmailStr; items: conlist(Item, min_length=1)`. Validar à entrada do sistema e dizer *onde* está o erro (`items.1.quantity`) é o que torna uma API agradável de usar. O detalhe do `bool` vs `int` é bom de mencionar.",
    },
    ["validation", "api"],
  ),
  py(
    "python-backend",
    "py-retry-decorator",
    3,
    "def retry(times):",
    "import functools\n\n\ndef retry(times):\n    def decorator(func):\n        @functools.wraps(func)\n        def wrapper(*args, **kwargs):\n            last_error = None\n            for _ in range(times):\n                try:\n                    return func(*args, **kwargs)\n                except Exception as e:\n                    last_error = e\n            raise last_error\n        return wrapper\n    return decorator\n",
    [
      [
        "retries until it works",
        'calls = []\n\n@retry(3)\ndef flaky():\n    calls.append(1)\n    if len(calls) < 3:\n        raise ValueError("boom")\n    return "ok"\n\neq(flaky(), "ok")\neq(len(calls), 3)',
      ],
      [
        "re-raises after the last attempt",
        'attempts = [0]\n\n@retry(2)\ndef down():\n    attempts[0] += 1\n    raise RuntimeError("service down")\n\ntry:\n    down()\n    raise AssertionError("Expected RuntimeError to be raised")\nexcept RuntimeError:\n    pass\neq(attempts[0], 2)',
      ],
      ["passes arguments through", "@retry(1)\ndef add(a, b=1):\n    return a + b\n\neq(add(2, b=3), 5)"],
      ["keeps the function name (functools.wraps)", "@retry(2)\ndef fetch_prices():\n    return 1\n\neq(fetch_prices.__name__, \"fetch_prices\")", true],
    ],
    {
      title: "A retry decorator",
      prompt:
        "Calls to other services fail sometimes. Implement a **decorator factory** `retry(times)` so that:\n\n```python\n@retry(3)\ndef fetch_prices():\n    ...\n```\n\ncalls the function up to `times` times in total. If a call raises an exception, try again; return the first successful result. If every attempt fails, **re-raise the last exception**.\n\nKeep the original function's name with `functools.wraps`, and pass any arguments through.",
      hints: [
        "Three levels: `retry(times)` returns `decorator(func)`, which returns `wrapper(*args, **kwargs)`.",
        "Inside `wrapper`: `for _ in range(times):` with `try: return func(*args, **kwargs)` and `except Exception as e: last_error = e`; after the loop, `raise last_error`.",
      ],
      explanation:
        "Decorators are just functions that take a function and return a new one; a decorator *with arguments* adds one more level. `functools.wraps` copies `__name__` and the docstring, which matters for logs and debugging. In production you'd add a delay with exponential backoff and only retry errors that are safe to retry (timeouts, 503) — libraries like `tenacity` do this.",
    },
    {
      title: "Um decorator de retry",
      prompt:
        "As chamadas a outros serviços às vezes falham. Implementa uma **fábrica de decorators** `retry(times)` para que:\n\n```python\n@retry(3)\ndef fetch_prices():\n    ...\n```\n\nchame a função até `times` vezes no total. Se uma chamada lançar uma exceção, tenta outra vez; devolve o primeiro resultado com sucesso. Se todas as tentativas falharem, **volta a lançar a última exceção**.\n\nMantém o nome da função original com `functools.wraps` e passa todos os argumentos.",
      hints: [
        "Três níveis: `retry(times)` devolve `decorator(func)`, que devolve `wrapper(*args, **kwargs)`.",
        "Dentro do `wrapper`: `for _ in range(times):` com `try: return func(*args, **kwargs)` e `except Exception as e: last_error = e`; depois do loop, `raise last_error`.",
      ],
      explanation:
        "Os decorators são só funções que recebem uma função e devolvem uma nova; um decorator *com argumentos* acrescenta mais um nível. O `functools.wraps` copia o `__name__` e a docstring, o que importa para logs e depuração. Em produção juntavas uma espera com backoff exponencial e só repetias erros seguros de repetir (timeouts, 503) — bibliotecas como a `tenacity` fazem isto.",
    },
    ["decorators"],
  ),

  // ---------------- python-backend: quizzes ----------------
  quiz(
    "python-backend",
    "py-fastapi-422-quiz",
    1,
    2,
    {
      title: "FastAPI + Pydantic: invalid body",
      prompt:
        "```python\nclass Order(BaseModel):\n    sku: str\n    quantity: int\n\n@app.post(\"/orders\")\ndef create_order(order: Order): ...\n```\n\nA client sends `{\"sku\": \"A1\", \"quantity\": \"lots\"}`. What happens?",
      options: [
        "The function runs and `order.quantity` is the string `\"lots\"`",
        "FastAPI returns 500 Internal Server Error",
        "FastAPI returns 422 with details about the `quantity` field, before your function runs",
        "FastAPI returns 400 with an empty body",
      ],
      explanation:
        "FastAPI validates the body with the Pydantic model **before** calling your function. If it fails, it answers **422 Unprocessable Entity** with the field path and the reason. Type hints aren't just documentation here: they drive validation, serialization and the OpenAPI docs at `/docs`.",
    },
    {
      title: "FastAPI + Pydantic: corpo inválido",
      prompt:
        "```python\nclass Order(BaseModel):\n    sku: str\n    quantity: int\n\n@app.post(\"/orders\")\ndef create_order(order: Order): ...\n```\n\nUm cliente envia `{\"sku\": \"A1\", \"quantity\": \"lots\"}`. O que acontece?",
      options: [
        "A função corre e `order.quantity` é a string `\"lots\"`",
        "O FastAPI devolve 500 Internal Server Error",
        "O FastAPI devolve 422 com detalhes sobre o campo `quantity`, antes de a tua função correr",
        "O FastAPI devolve 400 com o corpo vazio",
      ],
      explanation:
        "O FastAPI valida o corpo com o modelo Pydantic **antes** de chamar a tua função. Se falhar, responde **422 Unprocessable Entity** com o caminho do campo e o motivo. Aqui os type hints não são só documentação: comandam a validação, a serialização e a documentação OpenAPI em `/docs`.",
    },
    ["fastapi"],
  ),
  quiz(
    "python-backend",
    "py-async-blocking-quiz",
    3,
    1,
    {
      title: "A blocking call inside `async def`",
      prompt:
        "```python\n@app.get(\"/report\")\nasync def report():\n    data = requests.get(SLOW_URL).json()  # takes 3 s\n    return data\n```\n\nTen users call `/report` at the same time. What's the problem?",
      options: [
        "Nothing: `async def` makes `requests` run in the background",
        "`requests` is blocking, so it freezes the event loop: requests are handled one by one (~30 s for the last user)",
        "Python raises an error because `requests` can't be used in async functions",
        "Each request gets its own thread, so all finish in ~3 s",
      ],
      explanation:
        "`async def` runs on the event loop, and `requests.get` blocks it — nothing else runs until it returns. Fixes: use an async client (`await httpx.AsyncClient().get(...)`), or declare the endpoint with plain `def`, which FastAPI runs in a thread pool. Same idea as never doing heavy sync work in Node's event loop.",
    },
    {
      title: "Uma chamada bloqueante dentro de `async def`",
      prompt:
        "```python\n@app.get(\"/report\")\nasync def report():\n    data = requests.get(SLOW_URL).json()  # demora 3 s\n    return data\n```\n\nDez utilizadores chamam `/report` ao mesmo tempo. Qual é o problema?",
      options: [
        "Nenhum: o `async def` faz o `requests` correr em segundo plano",
        "O `requests` é bloqueante, por isso congela o event loop: os pedidos são tratados um a um (~30 s para o último)",
        "O Python lança um erro porque o `requests` não pode ser usado em funções async",
        "Cada pedido tem a sua thread, por isso todos acabam em ~3 s",
      ],
      explanation:
        "O `async def` corre no event loop, e o `requests.get` bloqueia-o — nada mais corre até ele voltar. Correções: usar um cliente async (`await httpx.AsyncClient().get(...)`), ou declarar o endpoint com `def` normal, que o FastAPI corre num thread pool. É a mesma ideia de nunca fazer trabalho síncrono pesado no event loop do Node.",
    },
    ["async", "fastapi"],
  ),
  quiz(
    "python-backend",
    "py-gil-quiz",
    3,
    3,
    {
      title: "The GIL: threads or processes?",
      prompt: "You need to resize 10,000 images (CPU-heavy) in a Python job. What gives a real speed-up on a multi-core machine?",
      options: [
        "`threading` with 8 threads",
        "`asyncio` with `gather`",
        "Running it twice as fast with a bigger `for` loop",
        "`multiprocessing` / `ProcessPoolExecutor` with one process per core",
      ],
      explanation:
        "In CPython, the **GIL** lets only one thread run Python bytecode at a time, so threads don't speed up CPU-bound work. Threads and asyncio help with **I/O-bound** work (network, disk, DB), where they wait anyway. For CPU-bound work, use processes — each has its own interpreter — or libraries that release the GIL (NumPy, Pandas). (Python 3.13+ has an optional free-threaded build, but the default still has the GIL.)",
    },
    {
      title: "O GIL: threads ou processos?",
      prompt: "Precisas de redimensionar 10 000 imagens (trabalho pesado de CPU) num job em Python. O que dá um ganho real numa máquina com vários núcleos?",
      options: [
        "`threading` com 8 threads",
        "`asyncio` com `gather`",
        "Correr duas vezes mais depressa com um `for` maior",
        "`multiprocessing` / `ProcessPoolExecutor` com um processo por núcleo",
      ],
      explanation:
        "No CPython, o **GIL** deixa só uma thread correr bytecode Python de cada vez, por isso as threads não aceleram trabalho de CPU. As threads e o asyncio ajudam em trabalho de **I/O** (rede, disco, base de dados), onde de qualquer forma se espera. Para trabalho de CPU, usa processos — cada um tem o seu interpretador — ou bibliotecas que libertam o GIL (NumPy, Pandas). (O Python 3.13+ tem uma versão opcional sem GIL, mas a normal ainda o tem.)",
    },
    ["concurrency"],
  ),
  quiz(
    "python-backend",
    "py-pytest-fixture-quiz",
    2,
    0,
    {
      title: "pytest fixtures",
      prompt:
        "```python\n@pytest.fixture\ndef client():\n    app = create_app(testing=True)\n    yield TestClient(app)\n    reset_database()\n\ndef test_list_orders(client):\n    assert client.get(\"/orders\").status_code == 200\n```\n\nWhat does the fixture do here?",
      options: [
        "pytest sees the `client` parameter, runs the fixture up to `yield`, passes the client to the test, then runs the code after `yield` as cleanup",
        "It runs once for the whole test suite and is never cleaned up",
        "Nothing: the test must call `client()` itself",
        "It mocks every HTTP request in the test",
      ],
      explanation:
        "Fixtures are pytest's dependency injection: a test asks for one by **naming it as a parameter**. Code before `yield` is setup, code after is teardown — it runs even if the test fails. The `scope` argument (`function`, `module`, `session`) controls how often it's created. Shared fixtures go in `conftest.py`.",
    },
    {
      title: "Fixtures do pytest",
      prompt:
        "```python\n@pytest.fixture\ndef client():\n    app = create_app(testing=True)\n    yield TestClient(app)\n    reset_database()\n\ndef test_list_orders(client):\n    assert client.get(\"/orders\").status_code == 200\n```\n\nO que faz a fixture aqui?",
      options: [
        "O pytest vê o parâmetro `client`, corre a fixture até ao `yield`, passa o client ao teste e depois corre o código a seguir ao `yield` como limpeza",
        "Corre uma vez para todos os testes e nunca é limpa",
        "Nada: o teste tem de chamar `client()` ele próprio",
        "Simula todos os pedidos HTTP do teste",
      ],
      explanation:
        "As fixtures são a injeção de dependências do pytest: um teste pede uma **pondo o nome dela como parâmetro**. O código antes do `yield` é a preparação, o depois é a limpeza — corre mesmo que o teste falhe. O argumento `scope` (`function`, `module`, `session`) controla quantas vezes é criada. As fixtures partilhadas ficam no `conftest.py`.",
    },
    ["testing", "pytest"],
  ),

  // ---------------- python-backend: conceitos ----------------
  concept(
    "python-backend",
    "py-rest-api-explain",
    2,
    [
      ["fastapi", "django", "flask"],
      ["pydantic", "validat", "422", "type hint", "valida"],
      ["sqlalchemy", "asyncpg", "psycopg", "postgres", "alembic", "migration", "migrac"],
      ["depends", "dependency injection", "injecao de dependencias", "session", "auth", "router"],
      ["pytest", "test", "docker", "uvicorn", "openapi", "/docs"],
    ],
    {
      title: "How would you build a REST API in Python?",
      prompt: "**\"We use Python on the back-end. How would you build a REST API for, say, orders — from the framework to tests?\"**",
      rubric: [
        "Framework choice with a reason (FastAPI; Django/Flask as alternatives)",
        "Validation with Pydantic models from type hints → 422",
        "Database access: SQLAlchemy/asyncpg with Postgres, migrations with Alembic",
        "Structure: routers, dependency injection (Depends) for DB session and auth",
        "Run and test: pytest + TestClient, Uvicorn in Docker, OpenAPI docs",
      ],
      modelAnswer:
        "I'd use FastAPI, because it's built on type hints: the same models give me validation, serialization and OpenAPI docs at /docs for free. Django would make sense for a big app with an admin and its ORM, and Flask for something very small.\n\nI'd define Pydantic models for the request and the response, for example OrderCreate and OrderOut. If the body is invalid, FastAPI answers 422 before my code runs, and the response model makes sure I never return internal fields like a password hash.\n\nFor the database I'd use Postgres with SQLAlchemy, or asyncpg if the app is fully async, and Alembic for migrations, which run in the pipeline before the new version goes live.\n\nI'd split the code into routers per resource, and use Depends for dependency injection, to get the database session and the current user in each endpoint. The business logic stays in plain functions, which makes it easy to test.\n\nFor testing I'd use pytest with FastAPI's TestClient and a test database, plus unit tests for the logic. It runs with Uvicorn inside a Docker image, the same image goes through CI and is deployed to Kubernetes.",
      followUp: "When would you choose async endpoints, and when plain def?",
    },
    {
      title: "Como construirias uma API REST em Python?",
      prompt: "**\"Usamos Python no back-end. Como construirias uma API REST para, por exemplo, encomendas — do framework aos testes?\"**",
      rubric: [
        "Escolha do framework com uma razão (FastAPI; Django/Flask como alternativas)",
        "Validação com modelos Pydantic a partir dos type hints → 422",
        "Acesso à base de dados: SQLAlchemy/asyncpg com Postgres, migrações com Alembic",
        "Estrutura: routers, injeção de dependências (Depends) para sessão da BD e auth",
        "Correr e testar: pytest + TestClient, Uvicorn em Docker, documentação OpenAPI",
      ],
      modelAnswer:
        "Usava o FastAPI, porque é construído sobre type hints: os mesmos modelos dão-me validação, serialização e documentação OpenAPI em /docs de graça. O Django faria sentido para uma app grande com admin e o seu ORM, e o Flask para algo muito pequeno.\n\nDefinia modelos Pydantic para o pedido e para a resposta, por exemplo OrderCreate e OrderOut. Se o corpo for inválido, o FastAPI responde 422 antes de o meu código correr, e o modelo de resposta garante que nunca devolvo campos internos como o hash da password.\n\nPara a base de dados usava Postgres com SQLAlchemy, ou asyncpg se a app for toda async, e o Alembic para as migrações, que correm no pipeline antes de a nova versão entrar.\n\nDividia o código em routers por recurso e usava o Depends para injeção de dependências, para ter a sessão da base de dados e o utilizador atual em cada endpoint. A lógica de negócio fica em funções simples, o que a torna fácil de testar.\n\nPara testar usava pytest com o TestClient do FastAPI e uma base de dados de testes, mais testes unitários para a lógica. Corre com o Uvicorn dentro de uma imagem Docker, e a mesma imagem passa pelo CI e é publicada no Kubernetes.",
      followUp: "Quando escolherias endpoints async, e quando def normal?",
    },
  ),
  concept(
    "python-backend",
    "py-testing-explain",
    2,
    [
      ["pytest", "assert"],
      ["fixture", "conftest", "setup", "teardown"],
      ["parametrize", "edge case", "casos-limite", "casos limite"],
      ["mock", "monkeypatch", "external", "externo", "fake"],
      ["integration", "integracao", "test database", "base de dados de testes", "testclient", "ci", "coverage", "cobertura"],
    ],
    {
      title: "How do you test Python code?",
      prompt: "**\"How do you write tests in Python? Walk me through what you'd test in a data-processing function and in an API endpoint.\"**",
      rubric: [
        "pytest: plain functions with `assert`, readable failure messages",
        "Fixtures (and conftest.py) for setup/teardown",
        "Parametrize to cover edge cases",
        "Mock/monkeypatch only external things (HTTP, time, third parties)",
        "Integration tests with a real test DB / TestClient, running in CI",
      ],
      modelAnswer:
        "I'd use pytest. Tests are plain functions with assert, and pytest shows exactly what the values were when an assert fails, so they stay short and readable.\n\nFor setup I use fixtures: for example a fixture that creates a test client or loads sample data, with the cleanup after the yield. Fixtures that many files need go in conftest.py.\n\nFor a data-processing function, the most valuable tests are the edge cases: empty input, missing fields, wrong types, duplicates. pytest.mark.parametrize lets me run the same test with a table of inputs and expected outputs, which is close to what I'd do with test.each in Vitest.\n\nI mock only what's external, like an HTTP call to another service or the current time, with monkeypatch or unittest.mock. I don't mock my own code, otherwise the test doesn't prove anything.\n\nFor an API endpoint I'd write integration tests with FastAPI's TestClient against a real Postgres test database, checking status codes and the response body, including the error cases like 422 and 404. All of it runs in CI on every pull request, and I look at coverage to find untested paths, not as a target in itself.",
      followUp: "How would you test a function that calls an external API?",
    },
    {
      title: "Como testas código Python?",
      prompt: "**\"Como escreves testes em Python? Explica o que testarias numa função de processamento de dados e num endpoint de API.\"**",
      rubric: [
        "pytest: funções simples com `assert`, mensagens de falha legíveis",
        "Fixtures (e conftest.py) para preparar e limpar",
        "Parametrize para cobrir casos-limite",
        "Mock/monkeypatch só para coisas externas (HTTP, tempo, terceiros)",
        "Testes de integração com uma BD de testes real / TestClient, a correr no CI",
      ],
      modelAnswer:
        "Usava o pytest. Os testes são funções simples com assert, e o pytest mostra exatamente quais eram os valores quando um assert falha, por isso ficam curtos e legíveis.\n\nPara preparar uso fixtures: por exemplo uma fixture que cria um cliente de testes ou carrega dados de exemplo, com a limpeza a seguir ao yield. As fixtures que muitos ficheiros precisam vão para o conftest.py.\n\nNuma função de processamento de dados, os testes mais valiosos são os casos-limite: entrada vazia, campos em falta, tipos errados, duplicados. O pytest.mark.parametrize deixa-me correr o mesmo teste com uma tabela de entradas e saídas esperadas, que é parecido com o test.each do Vitest.\n\nFaço mock só do que é externo, como uma chamada HTTP a outro serviço ou a hora atual, com monkeypatch ou unittest.mock. Não faço mock do meu próprio código, senão o teste não prova nada.\n\nNum endpoint de API escrevia testes de integração com o TestClient do FastAPI contra uma base de dados de testes em Postgres, verificando os códigos de estado e o corpo da resposta, incluindo os casos de erro como 422 e 404. Tudo corre no CI em cada pull request, e olho para a cobertura para encontrar caminhos sem testes, não como uma meta em si.",
      followUp: "Como testarias uma função que chama uma API externa?",
    },
  ),
  concept(
    "python-backend",
    "py-async-explain",
    3,
    [
      ["event loop", "asyncio", "single thread", "uma thread"],
      ["await", "coroutine", "corrotina", "pause", "pausa"],
      ["i/o", "network", "rede", "database", "base de dados", "wait", "espera"],
      ["block", "bloque", "requests", "time.sleep", "httpx", "thread pool"],
      ["cpu", "gil", "process", "processo", "gather"],
    ],
    {
      title: "async/await in Python — when does it help?",
      prompt: "**\"Explain async/await in Python. When does it make an API faster, and when doesn't it?\"**",
      rubric: [
        "asyncio runs coroutines on one event loop (one thread)",
        "`await` pauses the coroutine and lets others run",
        "Helps with I/O-bound work: many requests waiting on network/DB",
        "Blocking calls (requests, time.sleep, sync drivers) freeze the loop → use async libs or a thread pool",
        "No help for CPU-bound work (GIL) → processes; `gather` for concurrent awaits",
      ],
      modelAnswer:
        "With asyncio, async functions are coroutines that run on a single event loop, in one thread, very similar to Node. When a coroutine hits an await, for example waiting for the database or an HTTP call, it pauses and the event loop runs other coroutines in the meantime.\n\nSo async helps with I/O-bound work: an API that spends most of its time waiting on the network or the database can serve many requests at once with few resources. And asyncio.gather lets me run several independent awaits concurrently instead of one after the other.\n\nThe catch is blocking code. If I call requests or time.sleep, or use a sync database driver inside an async def, the whole event loop freezes and every request waits. So inside async code I use async libraries like httpx or asyncpg, or I declare the endpoint with plain def so FastAPI runs it in a thread pool.\n\nAnd async doesn't help CPU-bound work at all: because of the GIL, heavy computation should go to separate processes or a task queue, not to the event loop.",
      followUp: "What would you use for a long-running job, like generating a big report?",
    },
    {
      title: "async/await em Python — quando ajuda?",
      prompt: "**\"Explica o async/await em Python. Quando é que torna uma API mais rápida, e quando não torna?\"**",
      rubric: [
        "O asyncio corre corrotinas num só event loop (uma thread)",
        "O `await` pausa a corrotina e deixa outras correrem",
        "Ajuda em trabalho de I/O: muitos pedidos à espera de rede/BD",
        "Chamadas bloqueantes (requests, time.sleep, drivers síncronos) congelam o loop → libs async ou thread pool",
        "Não ajuda em trabalho de CPU (GIL) → processos; `gather` para awaits em simultâneo",
      ],
      modelAnswer:
        "Com o asyncio, as funções async são corrotinas que correm num só event loop, numa thread, muito parecido com o Node. Quando uma corrotina chega a um await, por exemplo à espera da base de dados ou de uma chamada HTTP, pausa e o event loop corre outras corrotinas entretanto.\n\nPor isso o async ajuda em trabalho de I/O: uma API que passa a maior parte do tempo à espera da rede ou da base de dados consegue servir muitos pedidos ao mesmo tempo com poucos recursos. E o asyncio.gather deixa-me correr vários awaits independentes em simultâneo, em vez de um a seguir ao outro.\n\nO problema é o código bloqueante. Se chamar o requests ou o time.sleep, ou usar um driver síncrono de base de dados dentro de um async def, o event loop inteiro congela e todos os pedidos esperam. Por isso dentro de código async uso bibliotecas async como o httpx ou o asyncpg, ou declaro o endpoint com def normal para o FastAPI o correr num thread pool.\n\nE o async não ajuda nada em trabalho de CPU: por causa do GIL, a computação pesada deve ir para processos separados ou para uma fila de tarefas, não para o event loop.",
      followUp: "O que usarias para um trabalho demorado, como gerar um relatório grande?",
    },
  ),

  // ---------------- code reviews em Python ----------------
  review(
    "python-backend",
    "rev-fastapi-user",
    2,
    "python",
    [
      "from fastapi import FastAPI, HTTPException",
      "import requests",
      "",
      "app = FastAPI()",
      "",
      '@app.get("/users/{user_id}")',
      "async def get_user(user_id):",
      '    row = await db.fetch_one(f"SELECT * FROM users WHERE id = {user_id}")',
      '    profile = requests.get(f"{CRM_URL}/profiles/{user_id}").json()',
      '    return {**row, "profile": profile}',
    ],
    [
      {
        line: 7,
        kind: "bug",
        en: "`user_id` has no type, so FastAPI treats it as a string and doesn't validate it. Use `user_id: int` (→ 422 on bad input) and declare a response model.",
        pt: "O `user_id` não tem tipo, por isso o FastAPI trata-o como string e não o valida. Usa `user_id: int` (→ 422 com input inválido) e declara um modelo de resposta.",
        fix: "async def get_user(user_id: int) -> UserOut:",
      },
      {
        line: 8,
        kind: "security",
        en: "SQL built with an f-string = SQL injection. Use a bound parameter, select only the columns you need, and return 404 when the user doesn't exist.",
        pt: "SQL construído com f-string = SQL injection. Usa um parâmetro, seleciona só as colunas que precisas e devolve 404 quando o utilizador não existe.",
        fix: '    row = await db.fetch_one("SELECT id, name, email FROM users WHERE id = :id", {"id": user_id})\n    if row is None:\n        raise HTTPException(status_code=404, detail="User not found")',
      },
      {
        line: 9,
        kind: "performance",
        en: "`requests` is blocking: inside `async def` it freezes the event loop for every user. Use an async client (httpx) with a timeout.",
        pt: "O `requests` é bloqueante: dentro de `async def` congela o event loop para todos os utilizadores. Usa um cliente async (httpx) com timeout.",
        fix: '    async with httpx.AsyncClient(timeout=5) as client:\n        profile = (await client.get(f"{CRM_URL}/profiles/{user_id}")).json()',
      },
      {
        line: 10,
        kind: "security",
        en: "Spreading the whole row returns every column (password hash, internal flags). Return a response model with only the public fields.",
        pt: "Espalhar a linha inteira devolve todas as colunas (hash da password, flags internas). Devolve um modelo de resposta só com os campos públicos.",
        fix: "    return UserOut(**row, profile=profile)",
      },
    ],
    {
      title: "FastAPI endpoint: get a user",
      context: "A teammate added an endpoint that returns a user together with their profile from the CRM service. It works on their machine.",
    },
    {
      title: "Endpoint FastAPI: obter um utilizador",
      context: "Um colega acrescentou um endpoint que devolve um utilizador junto com o perfil que vem do serviço de CRM. Funciona na máquina dele.",
    },
    ["python", "fastapi"],
  ),
  review(
    "python-basics",
    "rev-python-pitfalls",
    1,
    "python",
    [
      "def add_tag(tag, tags=[]):",
      "    tags.append(tag)",
      "    return tags",
      "",
      "def load_config(path):",
      "    try:",
      "        return json.load(open(path))",
      "    except:",
      "        return {}",
      "",
      "def average(values):",
      "    return sum(values) / len(values)",
    ],
    [
      {
        line: 1,
        kind: "bug",
        en: "Mutable default argument: the same list is shared between calls, so tags leak from one call to the next. Default to `None` and create the list inside.",
        pt: "Argumento por omissão mutável: a mesma lista é partilhada entre chamadas, por isso as tags passam de uma chamada para a outra. Usa `None` por omissão e cria a lista lá dentro.",
        fix: "def add_tag(tag, tags=None):\n    tags = [] if tags is None else tags",
      },
      {
        line: 7,
        kind: "bug",
        en: "The file is never closed. Use a context manager (`with open(...)`) so it's closed even on errors.",
        pt: "O ficheiro nunca é fechado. Usa um context manager (`with open(...)`) para ser fechado mesmo com erros.",
        fix: "        with open(path) as f:\n            return json.load(f)",
      },
      {
        line: 8,
        kind: "bug",
        en: "A bare `except:` swallows everything — typos, invalid JSON, even Ctrl+C — and hides real problems. Catch only what you expect (`FileNotFoundError`).",
        pt: "Um `except:` vazio engole tudo — erros de escrita, JSON inválido, até o Ctrl+C — e esconde problemas reais. Apanha só o que esperas (`FileNotFoundError`).",
        fix: "    except FileNotFoundError:",
      },
      {
        line: 12,
        kind: "bug",
        en: "An empty list raises `ZeroDivisionError`. Decide what an empty input means and handle it explicitly.",
        pt: "Uma lista vazia lança `ZeroDivisionError`. Decide o que significa uma entrada vazia e trata-a explicitamente.",
        fix: "    return sum(values) / len(values) if values else 0.0",
      },
    ],
    {
      title: "Python pitfalls in a utils file",
      context: "A small `utils.py` from a teammate who is new to Python. The functions are used by the API and by a nightly job.",
    },
    {
      title: "Armadilhas de Python num ficheiro de utilitários",
      context: "Um pequeno `utils.py` de um colega que é novo em Python. As funções são usadas pela API e por um job noturno.",
    },
    ["python"],
  ),
];
