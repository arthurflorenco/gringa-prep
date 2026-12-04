import type { ExerciseInput } from "@/lib/content/schema";
import { quiz, review } from "./_helpers";

/**
 * Pipelines de dados em Python, com o Kedro como exemplo (nodes = funções puras, pipelines ligam
 * nodes pelos nomes dos datasets, DataCatalog trata do I/O, parameters em conf/).
 */

export const exercises: ExerciseInput[] = [
  {
    id: "py-kedro-node",
    kind: "code",
    topic: "data-pipelines",
    title: "Write a Kedro-style node: clean orders",
    prompt:
      "In Kedro, a **node** is a plain Python function: data in, data out, no reading or writing files inside it (the DataCatalog does the I/O). That makes nodes easy to test.\n\nImplement the node `clean_orders(orders)` that receives a list of raw order dicts and returns a **new** list of cleaned dicts `{\"id\", \"email\", \"amount\"}`:\n\n- skip rows where `id` is missing or `None`;\n- `amount` → `float` rounded to 2 decimals; skip rows where it can't be converted or is negative;\n- `email` → stripped and lower-case (`\"\"` if missing);\n- **don't modify the input**.",
    difficulty: 2,
    estimatedMin: 12,
    tags: ["python", "kedro", "data"],
    language: "python",
    starter: "def clean_orders(orders):\n    # your code here\n    pass\n",
    solution:
      'def clean_orders(orders):\n    cleaned = []\n    for order in orders:\n        if order.get("id") is None:\n            continue\n        try:\n            amount = round(float(order.get("amount")), 2)\n        except (TypeError, ValueError):\n            continue\n        if amount < 0:\n            continue\n        cleaned.append({\n            "id": order["id"],\n            "email": (order.get("email") or "").strip().lower(),\n            "amount": amount,\n        })\n    return cleaned\n',
    tests: [
      { name: "normalizes email and amount", hidden: false, code: 'eq(clean_orders([{"id": 1, "email": "  Ana@Mail.PT ", "amount": "19.999"}]), [{"id": 1, "email": "ana@mail.pt", "amount": 20.0}])' },
      {
        name: "skips invalid rows",
        hidden: false,
        code: 'rows = [{"email": "x@y.pt", "amount": 5}, {"id": 2, "amount": "abc"}, {"id": 3, "amount": -1}, {"id": 4, "amount": None}, {"id": 5, "amount": 7}]\neq([r["id"] for r in clean_orders(rows)], [5])',
      },
      { name: "missing email becomes empty string", hidden: false, code: 'eq(clean_orders([{"id": 9, "amount": 1}])[0]["email"], "")' },
      { name: "does not modify the input", hidden: true, code: 'raw = [{"id": 1, "email": " A@B.PT", "amount": "2", "extra": True}]\nclean_orders(raw)\neq(raw, [{"id": 1, "email": " A@B.PT", "amount": "2", "extra": True}])' },
    ],
    hints: [
      "Loop over the rows and use `continue` to skip the invalid ones.",
      "Wrap the conversion: `try: amount = round(float(order.get(\"amount\")), 2)` / `except (TypeError, ValueError): continue` — `float(None)` raises TypeError, `float(\"abc\")` raises ValueError.",
    ],
    explanation:
      "This is exactly what a good node looks like: a **pure function** with explicit inputs and outputs, so you can unit-test it with a few dicts and no files or database. In a real Kedro project it would usually take a pandas DataFrame, and `pipeline([node(clean_orders, inputs=\"raw_orders\", outputs=\"clean_orders\")])` wires it up; the DataCatalog decides where `raw_orders` is loaded from and where `clean_orders` is saved.",
    pt: {
      title: "Escrever um node à Kedro: limpar encomendas",
      prompt:
        "No Kedro, um **node** é uma função Python simples: dados entram, dados saem, sem ler nem escrever ficheiros lá dentro (o DataCatalog trata do I/O). Isso torna os nodes fáceis de testar.\n\nImplementa o node `clean_orders(orders)` que recebe uma lista de dicts de encomendas em bruto e devolve uma lista **nova** de dicts limpos `{\"id\", \"email\", \"amount\"}`:\n\n- ignora as linhas sem `id` ou com `id` `None`;\n- `amount` → `float` arredondado a 2 casas; ignora as linhas em que não dá para converter ou que são negativas;\n- `email` → sem espaços à volta e em minúsculas (`\"\"` se faltar);\n- **não alteres a entrada**.",
      hints: [
        "Percorre as linhas e usa `continue` para saltar as inválidas.",
        "Protege a conversão: `try: amount = round(float(order.get(\"amount\")), 2)` / `except (TypeError, ValueError): continue` — `float(None)` lança TypeError, `float(\"abc\")` lança ValueError.",
      ],
      explanation:
        "É exatamente assim que um bom node se parece: uma **função pura** com entradas e saídas explícitas, por isso podes testá-la com uns quantos dicts e sem ficheiros nem base de dados. Num projeto Kedro real recebia normalmente um DataFrame do pandas, e `pipeline([node(clean_orders, inputs=\"raw_orders\", outputs=\"clean_orders\")])` liga-o; o DataCatalog decide de onde se carrega o `raw_orders` e onde se guarda o `clean_orders`.",
    },
  },
  {
    id: "py-pipeline-order",
    kind: "code",
    topic: "data-pipelines",
    title: "Run a pipeline in the right order",
    prompt:
      "Kedro doesn't run nodes in the order you write them: it looks at each node's **inputs and outputs** and works out the order (a dependency graph). Let's build that.\n\nEach node is a dict `{\"name\", \"inputs\", \"outputs\"}`. An input that **no node produces** is a raw dataset from the catalog (or `params:...`), so it's always available.\n\nImplement `run_order(nodes)` that returns the node **names** in an order where every node runs after the nodes that produce its inputs. If that's impossible (a cycle), raise `ValueError`.",
    difficulty: 3,
    estimatedMin: 15,
    tags: ["python", "kedro", "graphs"],
    language: "python",
    starter: "def run_order(nodes):\n    # your code here\n    pass\n",
    solution:
      'def run_order(nodes):\n    produced = {out for n in nodes for out in n["outputs"]}\n    available = set()\n    order = []\n    remaining = list(nodes)\n    while remaining:\n        ready = [n for n in remaining if all(i in available or i not in produced for i in n["inputs"])]\n        if not ready:\n            raise ValueError("Cycle in pipeline")\n        for n in ready:\n            order.append(n["name"])\n            available.update(n["outputs"])\n        remaining = [n for n in remaining if n not in ready]\n    return order\n',
    tests: [
      {
        name: "a simple chain written backwards",
        hidden: false,
        code: 'nodes = [\n    {"name": "report", "inputs": ["features"], "outputs": ["report"]},\n    {"name": "features", "inputs": ["clean"], "outputs": ["features"]},\n    {"name": "clean", "inputs": ["raw_orders"], "outputs": ["clean"]},\n]\neq(run_order(nodes), ["clean", "features", "report"])',
      },
      {
        name: "a join waits for both branches",
        hidden: false,
        code: 'nodes = [\n    {"name": "join", "inputs": ["a_clean", "b_clean"], "outputs": ["joined"]},\n    {"name": "clean_a", "inputs": ["a"], "outputs": ["a_clean"]},\n    {"name": "clean_b", "inputs": ["b", "params:threshold"], "outputs": ["b_clean"]},\n]\norder = run_order(nodes)\neq(sorted(order), ["clean_a", "clean_b", "join"])\nassert order[-1] == "join", f"join must run last, got {order}"',
      },
      { name: "empty pipeline", hidden: false, code: "eq(run_order([]), [])" },
      {
        name: "a cycle raises ValueError",
        hidden: true,
        code: 'nodes = [\n    {"name": "a", "inputs": ["y"], "outputs": ["x"]},\n    {"name": "b", "inputs": ["x"], "outputs": ["y"]},\n]\ntry:\n    run_order(nodes)\n    raise AssertionError("Expected ValueError for a cycle")\nexcept ValueError:\n    pass',
      },
    ],
    hints: [
      "First collect every dataset that some node produces. An input outside that set is raw data — always available.",
      "Repeat: pick the nodes whose inputs are all available, add them to the order and mark their outputs as available. If none is ready but nodes remain, it's a cycle.",
    ],
    explanation:
      "This is a **topological sort** (Kahn's algorithm, in rounds). It's why in Kedro you only declare `inputs=` and `outputs=` names and never call nodes yourself: the pipeline builds the graph, can run independent branches in parallel (`ParallelRunner`), run just a slice (`kedro run --from-nodes ...`) and draw it in kedro-viz. The same idea is behind Airflow DAGs and build tools.",
    pt: {
      title: "Correr um pipeline pela ordem certa",
      prompt:
        "O Kedro não corre os nodes pela ordem em que os escreves: olha para as **entradas e saídas** de cada node e descobre a ordem (um grafo de dependências). Vamos construir isso.\n\nCada node é um dict `{\"name\", \"inputs\", \"outputs\"}`. Uma entrada que **nenhum node produz** é um dataset em bruto do catálogo (ou `params:...`), por isso está sempre disponível.\n\nImplementa `run_order(nodes)` que devolve os **nomes** dos nodes por uma ordem em que cada node corre depois dos nodes que produzem as suas entradas. Se for impossível (um ciclo), lança `ValueError`.",
      hints: [
        "Primeiro junta todos os datasets que algum node produz. Uma entrada fora desse conjunto são dados em bruto — sempre disponíveis.",
        "Repete: escolhe os nodes com todas as entradas disponíveis, junta-os à ordem e marca as saídas deles como disponíveis. Se nenhum estiver pronto mas ainda houver nodes, é um ciclo.",
      ],
      explanation:
        "Isto é uma **ordenação topológica** (algoritmo de Kahn, por rondas). É por isso que no Kedro só declaras os nomes em `inputs=` e `outputs=` e nunca chamas os nodes tu mesmo: o pipeline constrói o grafo, consegue correr ramos independentes em paralelo (`ParallelRunner`), correr só uma parte (`kedro run --from-nodes ...`) e desenhá-lo no kedro-viz. A mesma ideia está por trás dos DAGs do Airflow e das ferramentas de build.",
    },
  },

  quiz(
    "data-pipelines",
    "kedro-catalog-quiz",
    1,
    1,
    {
      title: "What is Kedro's DataCatalog for?",
      prompt: "In a Kedro project, what does the **DataCatalog** (`conf/base/catalog.yml`) do?",
      options: [
        "It stores the Python functions of the pipeline",
        "It maps dataset names to where and how they're loaded/saved (CSV, Parquet, SQL table, S3…), so nodes never do I/O themselves",
        "It schedules the pipeline to run every night",
        "It's the list of Python packages the project needs",
      ],
      explanation:
        "Nodes only know dataset **names** like `raw_orders`. The catalog says that `raw_orders` is, for example, a CSV on S3 and `clean_orders` a Postgres table, with credentials kept in `conf/local/credentials.yml` (not in Git). Change the storage → change YAML, not code. Scheduling is done by an orchestrator (Airflow, Argo, a cron job in Kubernetes).",
    },
    {
      title: "Para que serve o DataCatalog do Kedro?",
      prompt: "Num projeto Kedro, o que faz o **DataCatalog** (`conf/base/catalog.yml`)?",
      options: [
        "Guarda as funções Python do pipeline",
        "Liga os nomes dos datasets a onde e como são carregados/guardados (CSV, Parquet, tabela SQL, S3…), para os nodes nunca fazerem I/O eles próprios",
        "Agenda o pipeline para correr todas as noites",
        "É a lista de pacotes Python de que o projeto precisa",
      ],
      explanation:
        "Os nodes só conhecem os **nomes** dos datasets, como `raw_orders`. O catálogo diz que `raw_orders` é, por exemplo, um CSV no S3 e `clean_orders` uma tabela no Postgres, com as credenciais em `conf/local/credentials.yml` (fora do Git). Mudar o armazenamento → mudar YAML, não código. O agendamento é feito por um orquestrador (Airflow, Argo, um cron job no Kubernetes).",
    },
    ["kedro"],
  ),
  quiz(
    "data-pipelines",
    "pipeline-idempotent-quiz",
    2,
    2,
    {
      title: "Idempotent pipelines",
      prompt: "A nightly pipeline failed halfway and someone re-runs it. Which design avoids **duplicated rows** in the target table?",
      options: [
        "Always `INSERT` (append) the new rows",
        "Re-run only the nodes that failed and hope the others didn't write",
        "Make the load idempotent: overwrite the partition for that date, or `INSERT ... ON CONFLICT (id) DO UPDATE`",
        "Add a `DISTINCT` to every query that reads the table",
      ],
      explanation:
        "**Idempotent** = running it twice gives the same result as running it once. Pipelines fail and get retried, so loads should replace a date partition or upsert by a key, never blindly append. That also makes backfills (re-running past dates) safe.",
    },
    {
      title: "Pipelines idempotentes",
      prompt: "Um pipeline noturno falhou a meio e alguém o volta a correr. Que desenho evita **linhas duplicadas** na tabela de destino?",
      options: [
        "Fazer sempre `INSERT` (append) das linhas novas",
        "Voltar a correr só os nodes que falharam e esperar que os outros não tenham escrito",
        "Tornar a carga idempotente: substituir a partição dessa data, ou `INSERT ... ON CONFLICT (id) DO UPDATE`",
        "Pôr um `DISTINCT` em todas as queries que leem a tabela",
      ],
      explanation:
        "**Idempotente** = correr duas vezes dá o mesmo resultado que correr uma. Os pipelines falham e são repetidos, por isso as cargas devem substituir uma partição por data ou fazer upsert por uma chave, nunca acrescentar às cegas. Isso também torna seguros os backfills (voltar a correr datas passadas).",
    },
    ["data"],
  ),
  quiz(
    "data-pipelines",
    "batch-vs-streaming-quiz",
    1,
    0,
    {
      title: "Batch or streaming?",
      prompt: "A dashboard shows yesterday's sales per store, refreshed every morning. Which approach fits best?",
      options: [
        "A batch pipeline that runs once a day (e.g. Kedro triggered by a scheduler)",
        "A streaming system processing every sale in real time (e.g. Kafka consumers)",
        "Recomputing everything on every page view",
        "A database trigger on every insert",
      ],
      explanation:
        "Daily numbers → **batch**: simpler to build, test, re-run and debug. **Streaming** is worth its complexity only when you need results within seconds (fraud detection, live tracking). A good interview answer starts from the requirement (how fresh must the data be?) and not from the tool.",
    },
    {
      title: "Batch ou streaming?",
      prompt: "Um dashboard mostra as vendas de ontem por loja, atualizado todas as manhãs. Que abordagem encaixa melhor?",
      options: [
        "Um pipeline batch que corre uma vez por dia (ex.: Kedro chamado por um agendador)",
        "Um sistema de streaming a processar cada venda em tempo real (ex.: consumidores Kafka)",
        "Recalcular tudo em cada visita à página",
        "Um trigger na base de dados em cada insert",
      ],
      explanation:
        "Números diários → **batch**: mais simples de construir, testar, repetir e depurar. O **streaming** só compensa a complexidade quando precisas de resultados em segundos (deteção de fraude, seguimento ao vivo). Uma boa resposta de entrevista começa pelo requisito (quão frescos têm de ser os dados?) e não pela ferramenta.",
    },
    ["data"],
  ),

  {
    id: "kedro-explain",
    kind: "concept",
    topic: "data-pipelines",
    title: "What is Kedro, and how is a project organised?",
    prompt: "The job asks for Kedro: **\"Have you used Kedro? Explain how a Kedro project works.\"** (If you haven't used it in production, say so — then show you understand it.)",
    difficulty: 2,
    estimatedMin: 6,
    tags: ["interview-classic", "kedro", "python"],
    modelAnswer:
      "I haven't used Kedro in production yet, but I've studied how it works and it maps well to things I already do. Kedro is an open-source Python framework for building data pipelines that are reproducible and maintainable, with software engineering practices applied to data code.\n\nThe building block is the node: a plain Python function with inputs and outputs, for example clean_orders, which takes raw orders and returns clean ones. Nodes don't read or write files themselves, so they're easy to unit test with pytest.\n\nNodes are connected into a pipeline by the names of their inputs and outputs. Kedro builds the dependency graph from those names and works out the order, so I can run everything with kedro run, or only part of it, and see the graph in kedro-viz.\n\nThe DataCatalog, in catalog.yml, says where each dataset lives and in what format: a CSV, Parquet, a Postgres table. Settings go in parameters.yml and credentials in conf/local, which is not committed. So the same code runs locally and in production with different configuration.\n\nTo run it in production, the pipeline is packaged, built into a Docker image, and run by an orchestrator or as a job on Kubernetes, with the CI running the tests on every change.",
    rubric: [
      "Honest about experience, then explains it",
      "Nodes: pure Python functions with inputs/outputs, easy to test",
      "Pipelines: connected by dataset names → dependency graph, `kedro run`, kedro-viz",
      "DataCatalog + parameters + credentials in conf (environments)",
      "Production: package/Docker, orchestrator or Kubernetes job, CI",
    ],
    rubricKeys: [
      ["haven't used", "not in production", "nao usei", "em producao", "studied", "estudei"],
      ["node", "pure function", "funcao pura", "plain python function", "funcao python"],
      ["pipeline", "graph", "grafo", "kedro run", "kedro-viz", "kedro viz"],
      ["catalog", "catalogo", "parameters", "credentials", "credenciais", "conf"],
      ["docker", "kubernetes", "orchestrator", "orquestrador", "airflow", "ci"],
    ],
    followUp: "How would you test a Kedro pipeline?",
    pt: {
      title: "O que é o Kedro, e como se organiza um projeto?",
      prompt: "A vaga pede Kedro: **\"Já usaste o Kedro? Explica como funciona um projeto Kedro.\"** (Se não usaste em produção, di-lo — e depois mostra que o percebes.)",
      modelAnswer:
        "Ainda não usei o Kedro em produção, mas estudei como funciona e encaixa bem em coisas que já faço. O Kedro é um framework Python open source para construir pipelines de dados reprodutíveis e fáceis de manter, aplicando práticas de engenharia de software ao código de dados.\n\nA peça base é o node: uma função Python simples com entradas e saídas, por exemplo clean_orders, que recebe encomendas em bruto e devolve encomendas limpas. Os nodes não leem nem escrevem ficheiros eles próprios, por isso são fáceis de testar com pytest.\n\nOs nodes ligam-se num pipeline pelos nomes das entradas e saídas. O Kedro constrói o grafo de dependências a partir desses nomes e descobre a ordem, por isso posso correr tudo com kedro run, ou só uma parte, e ver o grafo no kedro-viz.\n\nO DataCatalog, no catalog.yml, diz onde vive cada dataset e em que formato: um CSV, Parquet, uma tabela no Postgres. As configurações vão para o parameters.yml e as credenciais para o conf/local, que não vai para o Git. Assim o mesmo código corre localmente e em produção com configurações diferentes.\n\nPara correr em produção, o pipeline é empacotado, posto numa imagem Docker e corrido por um orquestrador ou como job no Kubernetes, com o CI a correr os testes em cada alteração.",
      rubric: [
        "Honesto sobre a experiência, depois explica",
        "Nodes: funções Python puras com entradas/saídas, fáceis de testar",
        "Pipelines: ligados pelos nomes dos datasets → grafo de dependências, `kedro run`, kedro-viz",
        "DataCatalog + parameters + credenciais no conf (ambientes)",
        "Produção: pacote/Docker, orquestrador ou job no Kubernetes, CI",
      ],
      followUp: "Como testarias um pipeline Kedro?",
    },
  },
  {
    id: "pipeline-design-explain",
    kind: "concept",
    topic: "data-pipelines",
    title: "Design a pipeline that loads data into Postgres",
    prompt:
      "**\"Every night we receive a CSV export of orders from a partner. Design a pipeline that cleans it and loads it into Postgres for the dashboards.\"**",
    difficulty: 3,
    estimatedMin: 8,
    tags: ["interview-classic", "data", "postgres"],
    modelAnswer:
      "I'd start by clarifying the requirements: how big the file is, how fresh the data must be, and what happens if a row is invalid.\n\nThen I'd split it into steps, each one a small, testable function, like nodes in Kedro: extract, which loads the raw CSV as it arrived and keeps a copy; validate, which checks the schema and types and sends bad rows to a rejected table with the reason instead of failing the whole run; transform, which normalizes emails, amounts and dates and removes duplicates; and load into Postgres.\n\nThe load must be idempotent, because pipelines fail and get re-run: I'd load into a staging table and then upsert with INSERT ... ON CONFLICT on the order id, or replace that day's partition, inside a transaction. I'd also add indexes for the columns the dashboards filter on.\n\nIt runs on a schedule, for example a Kubernetes CronJob or Airflow, from a Docker image built by the CI after the tests pass. Finally, observability: logs with row counts per step, an alert if the file doesn't arrive or the rejected rows jump, and a simple check that the totals match the source.",
    rubric: [
      "Clarifies requirements first (size, freshness, bad rows)",
      "Steps: extract → validate → transform → load, as small testable functions",
      "Bad rows quarantined, not silently dropped or crashing the run",
      "Idempotent load: staging + upsert / partition replace, in a transaction",
      "Scheduling + Docker/CI + monitoring (row counts, alerts)",
    ],
    rubricKeys: [
      ["requirement", "requisito", "how big", "fresh", "clarify", "esclarec"],
      ["extract", "transform", "validate", "load", "extrair", "transformar", "validar", "carregar"],
      ["rejected", "rejeitad", "bad rows", "linhas invalidas", "quarantine", "quarentena"],
      ["idempotent", "idempotente", "upsert", "on conflict", "staging", "transaction", "transacao"],
      ["cronjob", "airflow", "schedule", "agend", "alert", "alerta", "row counts", "monitor", "logs"],
    ],
    followUp: "The file is now 50 GB. What changes?",
    pt: {
      title: "Desenhar um pipeline que carrega dados no Postgres",
      prompt:
        "**\"Todas as noites recebemos de um parceiro um CSV exportado com encomendas. Desenha um pipeline que o limpa e o carrega no Postgres para os dashboards.\"**",
      modelAnswer:
        "Começava por esclarecer os requisitos: o tamanho do ficheiro, quão frescos têm de ser os dados e o que acontece se uma linha for inválida.\n\nDepois dividia em passos, cada um uma função pequena e testável, como os nodes no Kedro: extrair, que carrega o CSV em bruto tal como chegou e guarda uma cópia; validar, que verifica o esquema e os tipos e manda as linhas inválidas para uma tabela de rejeitadas com o motivo, em vez de falhar a execução toda; transformar, que normaliza emails, valores e datas e remove duplicados; e carregar no Postgres.\n\nA carga tem de ser idempotente, porque os pipelines falham e são repetidos: carregava numa tabela de staging e depois fazia upsert com INSERT ... ON CONFLICT no id da encomenda, ou substituía a partição desse dia, dentro de uma transação. Também acrescentava índices nas colunas que os dashboards filtram.\n\nCorre de forma agendada, por exemplo um CronJob no Kubernetes ou o Airflow, a partir de uma imagem Docker construída pelo CI depois de os testes passarem. Por fim, observabilidade: logs com a contagem de linhas em cada passo, um alerta se o ficheiro não chegar ou se as linhas rejeitadas dispararem, e uma verificação simples de que os totais batem com a origem.",
      rubric: [
        "Esclarece os requisitos primeiro (tamanho, frescura, linhas inválidas)",
        "Passos: extrair → validar → transformar → carregar, como funções pequenas e testáveis",
        "Linhas inválidas em quarentena, sem as perder em silêncio nem rebentar a execução",
        "Carga idempotente: staging + upsert / substituir partição, numa transação",
        "Agendamento + Docker/CI + monitorização (contagens de linhas, alertas)",
      ],
      followUp: "Agora o ficheiro tem 50 GB. O que muda?",
    },
  },

  review(
    "data-pipelines",
    "rev-kedro-node",
    2,
    "python",
    [
      "import pandas as pd",
      "from sqlalchemy import create_engine",
      "",
      "def clean_orders(params):",
      '    orders = pd.read_csv("/Users/ana/Downloads/orders.csv")',
      '    orders = orders[orders["amount"] > 0]',
      '    engine = create_engine("postgresql://admin:S3cret@prod-db:5432/shop")',
      '    orders.to_sql("clean_orders", engine, if_exists="append")',
      "    return None",
    ],
    [
      {
        line: 4,
        kind: "readability",
        en: "A node should receive its data as an input, not fetch it. Take the DataFrame as a parameter so the pipeline wires it and the node can be unit-tested.",
        pt: "Um node deve receber os dados como entrada, não ir buscá-los. Recebe o DataFrame como parâmetro para o pipeline o ligar e o node poder ser testado.",
        fix: "def clean_orders(orders: pd.DataFrame, params: dict) -> pd.DataFrame:",
      },
      {
        line: 5,
        kind: "bug",
        en: "Hardcoded path to someone's laptop: this breaks everywhere else. The DataCatalog should load `raw_orders` (catalog.yml), per environment.",
        pt: "Caminho fixo para o portátil de alguém: isto parte em todo o lado. O DataCatalog deve carregar o `raw_orders` (catalog.yml), por ambiente.",
        fix: "    # orders is loaded by the DataCatalog (catalog.yml: raw_orders)",
      },
      {
        line: 7,
        kind: "security",
        en: "Production database credentials in the code (and in Git). They belong in `conf/local/credentials.yml` or environment variables, used by the catalog.",
        pt: "Credenciais da base de dados de produção no código (e no Git). Pertencem ao `conf/local/credentials.yml` ou a variáveis de ambiente, usadas pelo catálogo.",
        fix: "    # the connection lives in conf/local/credentials.yml and is used by the catalog",
      },
      {
        line: 8,
        kind: "bug",
        en: "Writing inside the node with `append` isn't idempotent: a re-run duplicates every row. Let the catalog save the output (e.g. a SQL table dataset that replaces/upserts).",
        pt: "Escrever dentro do node com `append` não é idempotente: repetir duplica todas as linhas. Deixa o catálogo guardar a saída (ex.: um dataset de tabela SQL que substitui/faz upsert).",
        fix: "    # saving is the catalog's job (clean_orders: SQL table dataset, replace or upsert)",
      },
      {
        line: 9,
        kind: "bug",
        en: "Returning `None` means the next nodes get nothing. Return the cleaned DataFrame as the node's output.",
        pt: "Devolver `None` faz com que os nodes seguintes não recebam nada. Devolve o DataFrame limpo como saída do node.",
        fix: "    return orders",
      },
    ],
    {
      title: "A Kedro node that does too much",
      context: "A teammate's first Kedro node. It works when they run it on their laptop, and now they want to add it to the nightly pipeline.",
    },
    {
      title: "Um node Kedro que faz demasiado",
      context: "O primeiro node Kedro de um colega. Funciona quando ele o corre no portátil, e agora quer juntá-lo ao pipeline noturno.",
    },
    ["kedro", "python"],
  ),
];
