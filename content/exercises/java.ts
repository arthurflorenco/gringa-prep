import type { ExerciseInput } from "@/lib/content/schema";
import { quiz, review } from "./_helpers";

/**
 * Java e Spring Boot para quem vem de TypeScript/Node. Sem runtime Java na app: quizzes,
 * perguntas para explicar em voz alta e code review (ler Java e achar bugs é o que mais cai em entrevista).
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
  tags: ["interview-classic", "java"],
  modelAnswer: en.modelAnswer,
  rubric: en.rubric,
  rubricKeys,
  ...(en.followUp ? { followUp: en.followUp } : {}),
  pt: { title: pt.title, prompt: pt.prompt, modelAnswer: pt.modelAnswer, rubric: pt.rubric, ...(pt.followUp ? { followUp: pt.followUp } : {}) },
});

const T = "java-basics";

export const exercises: ExerciseInput[] = [
  quiz(T, "java-equals-quiz", 1, 1, {
    title: "Java: == vs equals()",
    prompt: "```java\nString a = new String(\"gold\");\nString b = new String(\"gold\");\nSystem.out.println(a == b);\nSystem.out.println(a.equals(b));\n```\nWhat does it print?",
    options: ["`true` then `true`", "`false` then `true`", "`true` then `false`", "It doesn't compile"],
    explanation:
      "For objects, `==` compares **references** (is it the same object in memory?), and `equals()` compares **content**. Two `new String(...)` are two different objects, so `==` is `false`. Always compare Strings (and other objects) with `equals()`. It's the opposite trap of JavaScript, where `===` on strings compares the value.",
  }, {
    title: "Java: == vs equals()",
    prompt: "```java\nString a = new String(\"gold\");\nString b = new String(\"gold\");\nSystem.out.println(a == b);\nSystem.out.println(a.equals(b));\n```\nO que imprime?",
    options: ["`true` e depois `true`", "`false` e depois `true`", "`true` e depois `false`", "Não compila"],
    explanation:
      "Para objetos, o `==` compara **referências** (é o mesmo objeto em memória?) e o `equals()` compara o **conteúdo**. Dois `new String(...)` são dois objetos diferentes, por isso o `==` dá `false`. Compara sempre Strings (e outros objetos) com `equals()`. É a armadilha oposta à do JavaScript, onde `===` em strings compara o valor.",
  }, ["java"]),
  quiz(T, "java-string-immutable-quiz", 1, 2, {
    title: "Strings are immutable",
    prompt: "```java\nString name = \"ana\";\nname.toUpperCase();\nSystem.out.println(name);\n```\nWhat does it print, and why?",
    options: ["`ANA`, because `toUpperCase()` changes the string", "It throws an exception", "`ana`, because Strings are immutable: `toUpperCase()` returns a **new** String that was ignored", "`null`"],
    explanation:
      "Java `String`s never change. Methods like `toUpperCase()`, `trim()` or `replace()` return a new String; you must assign it: `name = name.toUpperCase();`. To build a string in a loop, use `StringBuilder` instead of `+=`, which creates a new object every time.",
  }, {
    title: "As Strings são imutáveis",
    prompt: "```java\nString name = \"ana\";\nname.toUpperCase();\nSystem.out.println(name);\n```\nO que imprime, e porquê?",
    options: ["`ANA`, porque o `toUpperCase()` altera a string", "Lança uma exceção", "`ana`, porque as Strings são imutáveis: o `toUpperCase()` devolve uma **nova** String que foi ignorada", "`null`"],
    explanation:
      "As `String` em Java nunca mudam. Métodos como `toUpperCase()`, `trim()` ou `replace()` devolvem uma String nova; tens de a atribuir: `name = name.toUpperCase();`. Para construir uma string num ciclo, usa `StringBuilder` em vez de `+=`, que cria um objeto novo de cada vez.",
  }, ["java"]),
  quiz(T, "java-checked-exceptions-quiz", 2, 0, {
    title: "Checked vs unchecked exceptions",
    prompt: "What is the difference between a **checked** exception (e.g. `IOException`) and an **unchecked** one (e.g. `NullPointerException`)?",
    options: [
      "A checked exception must be caught or declared with `throws`, or the code doesn't compile; unchecked ones (`RuntimeException` and subclasses) don't have to be",
      "Checked exceptions are checked at runtime, unchecked ones at compile time",
      "Unchecked exceptions can't be caught",
      "There is no difference; it's only a naming convention",
    ],
    explanation:
      "The compiler forces you to handle **checked** exceptions (`try/catch` or `throws` in the method signature): they represent expected failures like a missing file. **Unchecked** exceptions extend `RuntimeException` and usually mean a bug (null, bad index, invalid argument). TypeScript has nothing like checked exceptions — any function can throw.",
  }, {
    title: "Exceções checked vs unchecked",
    prompt: "Qual é a diferença entre uma exceção **checked** (ex.: `IOException`) e uma **unchecked** (ex.: `NullPointerException`)?",
    options: [
      "Uma checked tem de ser apanhada ou declarada com `throws`, senão o código não compila; as unchecked (`RuntimeException` e subclasses) não têm de ser",
      "As checked são verificadas em runtime e as unchecked em compilação",
      "As unchecked não podem ser apanhadas",
      "Não há diferença; é só uma convenção de nomes",
    ],
    explanation:
      "O compilador obriga a tratar as exceções **checked** (`try/catch` ou `throws` na assinatura do método): representam falhas esperadas, como um ficheiro que não existe. As **unchecked** estendem `RuntimeException` e normalmente indicam um bug (null, índice errado, argumento inválido). O TypeScript não tem nada parecido com exceções checked — qualquer função pode lançar.",
  }, ["java"]),
  quiz(T, "java-interface-abstract-quiz", 2, 3, {
    title: "Interface vs abstract class",
    prompt: "In Java, when would you choose an **interface** instead of an **abstract class**?",
    options: [
      "Never; interfaces are deprecated since Java 8",
      "When you need to store state (fields) shared by all subclasses",
      "When you need a constructor",
      "When you only define a contract that unrelated classes can implement — a class can implement many interfaces but extend only one class",
    ],
    explanation:
      "An **interface** is a contract (methods, and since Java 8 `default` methods); a class can implement several. An **abstract class** can hold state, constructors and shared code, but a class extends only one. In Spring you'll see interfaces everywhere: `UserRepository extends JpaRepository<User, Long>`, services behind interfaces for testing.",
  }, {
    title: "Interface vs classe abstrata",
    prompt: "Em Java, quando escolherias uma **interface** em vez de uma **classe abstrata**?",
    options: [
      "Nunca; as interfaces estão obsoletas desde o Java 8",
      "Quando precisas de guardar estado (campos) partilhado por todas as subclasses",
      "Quando precisas de um construtor",
      "Quando só defines um contrato que classes sem relação podem implementar — uma classe pode implementar várias interfaces mas só estender uma classe",
    ],
    explanation:
      "Uma **interface** é um contrato (métodos e, desde o Java 8, métodos `default`); uma classe pode implementar várias. Uma **classe abstrata** pode ter estado, construtores e código partilhado, mas uma classe só estende uma. No Spring vês interfaces em todo o lado: `UserRepository extends JpaRepository<User, Long>`, services atrás de interfaces para testar.",
  }, ["java", "oop"]),
  quiz(T, "java-collections-quiz", 1, 1, {
    title: "List, ArrayList and generics",
    prompt: "Which line is the idiomatic way to create a list of names in Java?",
    options: [
      "`ArrayList names = new ArrayList();`",
      "`List<String> names = new ArrayList<>();`",
      "`String[] names = new List<String>();`",
      "`var names = [];`",
    ],
    explanation:
      "Declare the variable with the **interface** (`List`) and instantiate the implementation (`ArrayList`), so you can swap it later. `<String>` is a generic, like `string[]` or `Array<string>` in TypeScript; without it you get a raw type and lose type checking. `<>` (diamond) lets Java infer the type. Other everyday collections: `Map<K, V>` / `HashMap`, `Set` / `HashSet`.",
  }, {
    title: "List, ArrayList e generics",
    prompt: "Qual destas linhas é a forma idiomática de criar uma lista de nomes em Java?",
    options: [
      "`ArrayList names = new ArrayList();`",
      "`List<String> names = new ArrayList<>();`",
      "`String[] names = new List<String>();`",
      "`var names = [];`",
    ],
    explanation:
      "Declara a variável com a **interface** (`List`) e instancia a implementação (`ArrayList`), para a poderes trocar mais tarde. O `<String>` é um generic, como `string[]` ou `Array<string>` em TypeScript; sem ele tens um raw type e perdes a verificação de tipos. O `<>` (diamond) deixa o Java inferir o tipo. Outras coleções do dia a dia: `Map<K, V>` / `HashMap`, `Set` / `HashSet`.",
  }, ["java", "collections"]),
  quiz(T, "java-optional-quiz", 2, 2, {
    title: "Optional instead of null",
    prompt: "A Spring Data repository returns `Optional<User> findById(Long id)`. What is the best way to use it in a service?",
    options: [
      "`User u = repo.findById(id).get();` — it's always there",
      "`if (repo.findById(id) == null) { ... }`",
      "`User u = repo.findById(id).orElseThrow(() -> new UserNotFoundException(id));`",
      "Catch `NullPointerException` around the call",
    ],
    explanation:
      "`Optional` makes \"maybe there's no value\" explicit, like `User | undefined` in TypeScript. `get()` throws if it's empty, and comparing the Optional with `null` is wrong (the Optional itself is never null). Use `orElseThrow`, `orElse(default)`, `map(...)` or `ifPresent(...)`. The custom exception can then become a 404 in the controller.",
  }, {
    title: "Optional em vez de null",
    prompt: "Um repositório Spring Data devolve `Optional<User> findById(Long id)`. Qual é a melhor forma de o usar num service?",
    options: [
      "`User u = repo.findById(id).get();` — está sempre lá",
      "`if (repo.findById(id) == null) { ... }`",
      "`User u = repo.findById(id).orElseThrow(() -> new UserNotFoundException(id));`",
      "Apanhar `NullPointerException` à volta da chamada",
    ],
    explanation:
      "O `Optional` torna explícito o \"talvez não haja valor\", como `User | undefined` em TypeScript. O `get()` lança se estiver vazio, e comparar o Optional com `null` está errado (o Optional em si nunca é null). Usa `orElseThrow`, `orElse(default)`, `map(...)` ou `ifPresent(...)`. A exceção própria pode depois virar um 404 no controller.",
  }, ["java"]),
  quiz(T, "java-static-quiz", 1, 0, {
    title: "What does static mean?",
    prompt: "```java\nclass Counter {\n  static int total = 0;\n  int mine = 0;\n}\n```\nWhat is the difference between `total` and `mine`?",
    options: [
      "`total` belongs to the class and is shared by all instances; each `Counter` object has its own `mine`",
      "`total` can't be changed; `mine` can",
      "`total` is private; `mine` is public",
      "There is no difference",
    ],
    explanation:
      "`static` means \"belongs to the class, not to an object\": one copy shared by all instances, accessed as `Counter.total`. Static methods (like `Math.max`) don't need an object. Constants are `static final`. Mutable static state is a classic source of bugs in multi-threaded servers.",
  }, {
    title: "O que quer dizer static?",
    prompt: "```java\nclass Counter {\n  static int total = 0;\n  int mine = 0;\n}\n```\nQual é a diferença entre `total` e `mine`?",
    options: [
      "O `total` pertence à classe e é partilhado por todas as instâncias; cada objeto `Counter` tem o seu `mine`",
      "O `total` não pode ser alterado; o `mine` pode",
      "O `total` é privado; o `mine` é público",
      "Não há diferença",
    ],
    explanation:
      "`static` quer dizer \"pertence à classe, não a um objeto\": uma só cópia partilhada por todas as instâncias, acedida como `Counter.total`. Os métodos estáticos (como `Math.max`) não precisam de um objeto. As constantes são `static final`. Estado estático mutável é uma fonte clássica de bugs em servidores com várias threads.",
  }, ["java", "oop"]),
  quiz(T, "spring-di-quiz", 2, 1, {
    title: "Spring: @RestController and dependency injection",
    prompt: "```java\n@RestController\n@RequestMapping(\"/users\")\nclass UserController {\n  private final UserService service;\n  UserController(UserService service) { this.service = service; }\n\n  @GetMapping(\"/{id}\")\n  UserDto get(@PathVariable Long id) { return service.find(id); }\n}\n```\nWho creates the `UserService` passed to the constructor?",
    options: [
      "You must call `new UserService()` in `main`",
      "The Spring container: it finds the `@Service` bean and injects it through the constructor (dependency injection)",
      "Java creates it automatically for any class",
      "The HTTP request creates a new one",
    ],
    explanation:
      "Spring scans classes annotated with `@Service`, `@Repository`, `@Component` or `@RestController`, creates them as **beans** (singletons by default) and **injects** dependencies — constructor injection is the recommended style, with `final` fields. This makes testing easy: in a unit test you pass a mock. `@GetMapping(\"/{id}\")` + `@PathVariable` is like `app.get(\"/users/:id\")` in Express, and the returned object becomes JSON.",
  }, {
    title: "Spring: @RestController e injeção de dependências",
    prompt: "```java\n@RestController\n@RequestMapping(\"/users\")\nclass UserController {\n  private final UserService service;\n  UserController(UserService service) { this.service = service; }\n\n  @GetMapping(\"/{id}\")\n  UserDto get(@PathVariable Long id) { return service.find(id); }\n}\n```\nQuem cria o `UserService` passado ao construtor?",
    options: [
      "Tens de chamar `new UserService()` no `main`",
      "O container do Spring: encontra o bean `@Service` e injeta-o pelo construtor (injeção de dependências)",
      "O Java cria-o automaticamente para qualquer classe",
      "Cada pedido HTTP cria um novo",
    ],
    explanation:
      "O Spring procura classes anotadas com `@Service`, `@Repository`, `@Component` ou `@RestController`, cria-as como **beans** (singletons por omissão) e **injeta** as dependências — a injeção pelo construtor é o estilo recomendado, com campos `final`. Isto facilita os testes: num teste unitário passas um mock. `@GetMapping(\"/{id}\")` + `@PathVariable` é como `app.get(\"/users/:id\")` no Express, e o objeto devolvido vira JSON.",
  }, ["java", "spring"]),
  quiz(T, "spring-jpa-quiz", 2, 2, {
    title: "JPA entities and repositories",
    prompt: "```java\n@Entity\nclass Policy {\n  @Id @GeneratedValue Long id;\n  String holderName;\n}\ninterface PolicyRepository extends JpaRepository<Policy, Long> {\n  List<Policy> findByHolderName(String name);\n}\n```\nWhat does `findByHolderName` do?",
    options: [
      "Nothing until you write its SQL by hand",
      "It loads every policy into memory and filters in Java",
      "Spring Data generates the query from the method name: `SELECT ... FROM policy WHERE holder_name = ?`",
      "It only works with MongoDB",
    ],
    explanation:
      "`@Entity` maps the class to a table (JPA/Hibernate is the ORM, like Prisma or TypeORM). `JpaRepository` gives you `save`, `findById`, `findAll` and `delete` for free, and **derived queries** are generated from method names. For complex queries you use `@Query`. Classic interview follow-up: the **N+1 problem** with lazy relationships, solved with a `JOIN FETCH` or an entity graph.",
  }, {
    title: "Entidades e repositórios JPA",
    prompt: "```java\n@Entity\nclass Policy {\n  @Id @GeneratedValue Long id;\n  String holderName;\n}\ninterface PolicyRepository extends JpaRepository<Policy, Long> {\n  List<Policy> findByHolderName(String name);\n}\n```\nO que faz o `findByHolderName`?",
    options: [
      "Nada até escreveres o SQL à mão",
      "Carrega todas as apólices para memória e filtra em Java",
      "O Spring Data gera a query a partir do nome do método: `SELECT ... FROM policy WHERE holder_name = ?`",
      "Só funciona com MongoDB",
    ],
    explanation:
      "O `@Entity` mapeia a classe para uma tabela (JPA/Hibernate é o ORM, como o Prisma ou o TypeORM). O `JpaRepository` dá-te `save`, `findById`, `findAll` e `delete` de graça, e as **derived queries** são geradas a partir dos nomes dos métodos. Para queries complexas usas `@Query`. Pergunta de seguimento clássica: o **problema N+1** com relações lazy, resolvido com `JOIN FETCH` ou um entity graph.",
  }, ["java", "spring", "jpa"]),
  concept(
    T,
    "java-vs-typescript",
    2,
    [
      ["compiled", "compila", "jvm", "bytecode"],
      ["types at runtime", "tipos em runtime", "erased", "apagados", "runtime", "nominal"],
      ["class", "classe", "oop", "object", "objeto"],
      ["threads", "concurrency", "concorrencia", "event loop"],
      ["exceptions", "excec", "checked", "null", "optional"],
      ["spring", "maven", "gradle", "ecosystem", "ecossistema"],
    ],
    {
      title: "Java vs TypeScript: what changes?",
      prompt: "**\"You come from TypeScript. What are the main differences you'd expect working with Java?\"** Name 4–5 differences with a short example each.",
      rubric: [
        "Java compiles to bytecode that runs on the JVM; TS compiles to JS",
        "Types exist at runtime in Java (nominal); TS types are erased",
        "Everything lives in classes; OOP is central",
        "Concurrency with threads vs the single-threaded event loop",
        "Checked exceptions, null and Optional",
        "Ecosystem: Spring Boot, Maven/Gradle, JPA",
      ],
      modelAnswer:
        "The first difference is how the code runs: Java compiles to bytecode that runs on the JVM, while TypeScript compiles to JavaScript and the types disappear. In Java the types still exist at runtime, and they're nominal: two classes with the same fields are still different types.\n\nSecond, everything lives inside classes, so object-oriented design, with interfaces, inheritance and dependency injection, is much more central than in a typical Node project.\n\nThird, concurrency: Node has one thread and the event loop, so you think in promises. A Spring server handles each request on its own thread, so you have to be careful with shared mutable state.\n\nFourth, errors and nulls: Java has checked exceptions that the compiler forces you to handle, and Optional to make a missing value explicit, similar to `User | undefined`.\n\nAnd finally the ecosystem: Spring Boot instead of Express or Nest, Maven or Gradle instead of npm, and JPA with Hibernate instead of Prisma. The concepts, REST, SQL, tests, CI, are the same, so I'd focus on the syntax and on Spring.",
    },
    {
      title: "Java vs TypeScript: o que muda?",
      prompt: "**\"Vem de TypeScript. Quais são as principais diferenças que espera ao trabalhar com Java?\"** Diz 4–5 diferenças, com um exemplo curto em cada.",
      rubric: [
        "O Java compila para bytecode que corre na JVM; o TS compila para JS",
        "Os tipos existem em runtime em Java (nominais); os do TS são apagados",
        "Tudo vive em classes; a OOP é central",
        "Concorrência com threads vs o event loop de uma só thread",
        "Exceções checked, null e Optional",
        "Ecossistema: Spring Boot, Maven/Gradle, JPA",
      ],
      modelAnswer:
        "A primeira diferença é como o código corre: o Java compila para bytecode que corre na JVM, enquanto o TypeScript compila para JavaScript e os tipos desaparecem. Em Java os tipos continuam a existir em runtime, e são nominais: duas classes com os mesmos campos continuam a ser tipos diferentes.\n\nSegundo, tudo vive dentro de classes, por isso o design orientado a objetos, com interfaces, herança e injeção de dependências, é muito mais central do que num projeto Node típico.\n\nTerceiro, a concorrência: o Node tem uma thread e o event loop, por isso pensas em promises. Um servidor Spring trata cada pedido na sua própria thread, por isso tens de ter cuidado com estado mutável partilhado.\n\nQuarto, erros e nulls: o Java tem exceções checked que o compilador obriga a tratar, e o Optional para tornar explícito um valor em falta, parecido com `User | undefined`.\n\nE por fim o ecossistema: Spring Boot em vez de Express ou Nest, Maven ou Gradle em vez de npm, e JPA com Hibernate em vez de Prisma. Os conceitos, REST, SQL, testes, CI, são os mesmos, por isso eu focava-me na sintaxe e no Spring.",
    },
  ),
  concept(
    T,
    "spring-rest-explain",
    2,
    [
      ["controller", "@restcontroller", "getmapping", "postmapping"],
      ["service", "business", "negocio", "@service"],
      ["repository", "repositorio", "jpa", "entity", "entidade"],
      ["dto", "valid", "validation", "validac", "400"],
      ["exception", "excec", "404", "controlleradvice", "exceptionhandler"],
      ["test", "teste", "mockmvc", "mockito", "junit"],
    ],
    {
      title: "How does a Spring Boot REST endpoint work?",
      prompt: "**\"Walk me through how you'd build a `GET /policies/{id}` endpoint in Spring Boot.\"** Describe the layers, validation, errors and tests.",
      rubric: [
        "Controller: @RestController + @GetMapping, maps HTTP to Java",
        "Service: business rules, @Service, injected by constructor",
        "Repository: JPA entity + JpaRepository talks to the database",
        "DTOs and validation (@Valid → 400) instead of exposing the entity",
        "Errors: not found → 404 with @ControllerAdvice / @ExceptionHandler",
        "Tests: JUnit + Mockito for the service, MockMvc for the controller",
      ],
      modelAnswer:
        "I'd split it into three layers, like I do in Node with routes, services and a data layer.\n\nThe controller is a class with `@RestController`. A method with `@GetMapping(\"/policies/{id}\")` receives the id with `@PathVariable`, calls the service and returns a DTO, which Spring turns into JSON. For a POST I'd use `@RequestBody` with `@Valid`, so invalid input returns 400.\n\nThe service, annotated with `@Service`, holds the business rules. It gets the repository through constructor injection.\n\nThe repository is an interface that extends `JpaRepository<Policy, Long>`, and `Policy` is an `@Entity` mapped to the table. `findById` returns an Optional; if it's empty, the service throws a `PolicyNotFoundException`, and a `@ControllerAdvice` with an `@ExceptionHandler` maps it to a 404.\n\nI'd return a DTO, not the entity, so I don't leak internal fields or lazy relationships.\n\nFor tests: unit tests of the service with JUnit and Mockito, mocking the repository, and a controller test with MockMvc that checks the status codes and the JSON.",
    },
    {
      title: "Como funciona um endpoint REST em Spring Boot?",
      prompt: "**\"Explique como construiria um endpoint `GET /policies/{id}` em Spring Boot.\"** Descreve as camadas, a validação, os erros e os testes.",
      rubric: [
        "Controller: @RestController + @GetMapping, liga o HTTP ao Java",
        "Service: regras de negócio, @Service, injetado pelo construtor",
        "Repository: entidade JPA + JpaRepository falam com a base de dados",
        "DTOs e validação (@Valid → 400) em vez de expor a entidade",
        "Erros: não encontrado → 404 com @ControllerAdvice / @ExceptionHandler",
        "Testes: JUnit + Mockito para o service, MockMvc para o controller",
      ],
      modelAnswer:
        "Dividia em três camadas, como faço em Node com rotas, services e uma camada de dados.\n\nO controller é uma classe com `@RestController`. Um método com `@GetMapping(\"/policies/{id}\")` recebe o id com `@PathVariable`, chama o service e devolve um DTO, que o Spring transforma em JSON. Para um POST usava `@RequestBody` com `@Valid`, para que um input inválido devolva 400.\n\nO service, anotado com `@Service`, tem as regras de negócio. Recebe o repository por injeção no construtor.\n\nO repository é uma interface que estende `JpaRepository<Policy, Long>`, e a `Policy` é uma `@Entity` mapeada para a tabela. O `findById` devolve um Optional; se estiver vazio, o service lança uma `PolicyNotFoundException`, e um `@ControllerAdvice` com um `@ExceptionHandler` transforma-a num 404.\n\nDevolvia um DTO, não a entidade, para não expor campos internos nem relações lazy.\n\nNos testes: testes unitários do service com JUnit e Mockito, com o repository em mock, e um teste do controller com MockMvc que verifica os status codes e o JSON.",
    },
  ),
  review(
    T,
    "rev-spring-controller",
    2,
    "java",
    [
      "@RestController",
      "public class UserController {",
      "  @Autowired private JdbcTemplate jdbc;",
      "",
      "  @GetMapping(\"/users\")",
      "  public List<Map<String, Object>> byName(@RequestParam String name) {",
      "    return jdbc.queryForList(\"SELECT * FROM users WHERE name = '\" + name + \"'\");",
      "  }",
      "",
      "  @PostMapping(\"/users/{id}/role\")",
      "  public String setRole(@PathVariable Long id, @RequestParam String role) {",
      "    if (role == \"ADMIN\") {",
      "      return \"forbidden\";",
      "    }",
      "    try {",
      "      jdbc.update(\"UPDATE users SET role = ? WHERE id = ?\", role, id);",
      "    } catch (Exception e) {",
      "    }",
      "    return \"ok\";",
      "  }",
      "}",
    ],
    [
      {
        line: 6,
        kind: "security",
        en: "`SELECT *` returned as a raw map leaks every column — including the password hash — to the client. Return a DTO with only the public fields.",
        pt: "O `SELECT *` devolvido como um map cru expõe todas as colunas — incluindo o hash da password — ao cliente. Devolve um DTO só com os campos públicos.",
        fix: "  public List<UserDto> byName(@RequestParam String name) {",
      },
      {
        line: 7,
        kind: "security",
        en: "SQL built by string concatenation = SQL injection (`name = ' OR '1'='1`). Use a `?` placeholder, like line 16 already does.",
        pt: "SQL construído por concatenação = SQL injection (`name = ' OR '1'='1`). Usa um placeholder `?`, como a linha 16 já faz.",
        fix: "    return jdbc.query(\"SELECT id, name, email FROM users WHERE name = ?\", USER_DTO_MAPPER, name);",
      },
      {
        line: 12,
        kind: "bug",
        en: "`==` compares String references, not content, so this check almost never matches and anyone can become ADMIN. Use `\"ADMIN\".equals(role)` — and check permissions properly (e.g. `@PreAuthorize`).",
        pt: "O `==` compara referências de String, não o conteúdo, por isso esta verificação quase nunca bate e qualquer um pode ficar ADMIN. Usa `\"ADMIN\".equals(role)` — e verifica as permissões a sério (ex.: `@PreAuthorize`).",
        fix: "    if (\"ADMIN\".equals(role)) {",
      },
      {
        line: 17,
        kind: "bug",
        en: "Empty `catch` swallows the error: the client gets \"ok\" even when the update failed. Log it and let it propagate (or return a proper error status).",
        pt: "O `catch` vazio engole o erro: o cliente recebe \"ok\" mesmo quando o update falhou. Regista-o e deixa-o propagar (ou devolve um status de erro adequado).",
        fix: "    } catch (DataAccessException e) {\n      log.error(\"Failed to update role for user {}\", id, e);\n      throw e;",
      },
      {
        line: 3,
        kind: "readability",
        en: "Field injection with `@Autowired` hides the dependency and makes the class hard to unit test. Prefer a `final` field with constructor injection.",
        pt: "A injeção por campo com `@Autowired` esconde a dependência e torna a classe difícil de testar. Prefere um campo `final` com injeção pelo construtor.",
        fix: "  private final JdbcTemplate jdbc;\n  public UserController(JdbcTemplate jdbc) { this.jdbc = jdbc; }",
      },
    ],
    {
      title: "Review: a Spring Boot user controller (Java)",
      context: "A teammate added two endpoints to search users by name and change a user's role. The app uses Spring Boot with `JdbcTemplate` and PostgreSQL.",
    },
    {
      title: "Review: um controller de utilizadores em Spring Boot (Java)",
      context: "Um colega adicionou dois endpoints para procurar utilizadores pelo nome e mudar o papel de um utilizador. A app usa Spring Boot com `JdbcTemplate` e PostgreSQL.",
    },
    ["java", "spring"],
  ),
];
