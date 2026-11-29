import type { ExerciseInput } from "@/lib/content/schema";
import { quiz, review, sqlEx } from "./_helpers";

/**
 * PostgreSQL além do básico (nível júnior/mid em vagas que pedem "PostgreSQL"): concorrência,
 * isolamento, JSONB, índices, EXPLAIN, pooling e migrações sem downtime. SQL corre em PGlite.
 */
export const exercises: ExerciseInput[] = [
  quiz("postgres-advanced", "pg-mvcc-quiz", 2, 1, {
    title: "MVCC",
    prompt: "In PostgreSQL, a long report query is reading the `orders` table while other transactions update it. What does the report see?",
    options: [
      "It blocks all updates until it finishes",
      "A consistent snapshot: thanks to MVCC, readers don't block writers and writers don't block readers",
      "A mix of old and new rows, randomly",
      "An error",
    ],
    explanation: "Multi-Version Concurrency Control keeps old row versions so each transaction sees a snapshot. The cost: dead row versions that VACUUM must clean up.",
  }, {
    title: "MVCC",
    prompt: "No PostgreSQL, uma query longa de relatório está a ler a tabela `orders` enquanto outras transações a atualizam. O que vê o relatório?",
    options: [
      "Bloqueia todas as atualizações até acabar",
      "Uma fotografia consistente: graças ao MVCC, quem lê não bloqueia quem escreve e quem escreve não bloqueia quem lê",
      "Uma mistura aleatória de linhas antigas e novas",
      "Um erro",
    ],
    explanation: "O Multi-Version Concurrency Control guarda versões antigas das linhas para cada transação ver uma fotografia. O custo: versões mortas que o VACUUM tem de limpar.",
  }),
  quiz("postgres-advanced", "pg-isolation-default-quiz", 2, 0, {
    title: "Default isolation level",
    prompt: "What is PostgreSQL's **default** transaction isolation level?",
    options: ["READ COMMITTED", "READ UNCOMMITTED", "SERIALIZABLE", "There is no isolation"],
    explanation: "Each statement sees data committed before it started. REPEATABLE READ and SERIALIZABLE are stricter (and SERIALIZABLE may abort transactions you must retry).",
  }, {
    title: "Nível de isolamento por omissão",
    prompt: "Qual é o nível de isolamento de transações **por omissão** no PostgreSQL?",
    options: ["READ COMMITTED", "READ UNCOMMITTED", "SERIALIZABLE", "Não há isolamento"],
    explanation: "Cada instrução vê os dados que estavam commitados quando começou. REPEATABLE READ e SERIALIZABLE são mais estritos (e o SERIALIZABLE pode abortar transações que tem de repetir).",
  }),
  quiz("postgres-advanced", "pg-lost-update-quiz", 3, 3, {
    title: "Lost update",
    prompt: "Two requests run at the same time: both `SELECT stock FROM products WHERE id = 1` (gets 5), compute `5 - 1` in Node and `UPDATE products SET stock = 4`. One sale is lost. Best fix?",
    options: [
      "Add an index on `stock`",
      "Retry the request",
      "Run the SELECT twice",
      "Do it atomically in SQL: `UPDATE products SET stock = stock - 1 WHERE id = 1 AND stock > 0` (or lock the row with `SELECT … FOR UPDATE` inside a transaction)",
    ],
    explanation: "Read-modify-write in the application is a race. Let the database do the arithmetic, or lock the row so the second transaction waits.",
  }, {
    title: "Atualização perdida",
    prompt: "Dois pedidos correm ao mesmo tempo: os dois fazem `SELECT stock FROM products WHERE id = 1` (dá 5), calculam `5 - 1` no Node e fazem `UPDATE products SET stock = 4`. Perde-se uma venda. Melhor correção?",
    options: [
      "Criar um índice em `stock`",
      "Repetir o pedido",
      "Correr o SELECT duas vezes",
      "Fazer tudo de forma atómica em SQL: `UPDATE products SET stock = stock - 1 WHERE id = 1 AND stock > 0` (ou bloquear a linha com `SELECT … FOR UPDATE` dentro de uma transação)",
    ],
    explanation: "Ler-modificar-escrever na aplicação é uma corrida. Deixe a base de dados fazer a conta, ou bloqueie a linha para a segunda transação esperar.",
  }),
  quiz("postgres-advanced", "pg-deadlock-quiz", 3, 2, {
    title: "Deadlocks",
    prompt: "Transaction A locks account 1 then 2; transaction B locks account 2 then 1. Postgres reports `deadlock detected`. How do you prevent it?",
    options: [
      "Use a bigger server",
      "Turn off transactions",
      "Always lock rows in the same order (e.g. by id), keep transactions short, and retry the aborted one",
      "Add more indexes",
    ],
    explanation: "Postgres detects the cycle and aborts one transaction. Consistent lock ordering avoids the cycle.",
  }, {
    title: "Deadlocks",
    prompt: "A transação A bloqueia a conta 1 e depois a 2; a B bloqueia a 2 e depois a 1. O Postgres diz `deadlock detected`. Como se evita?",
    options: [
      "Usar um servidor maior",
      "Desligar as transações",
      "Bloquear as linhas sempre pela mesma ordem (ex.: por id), manter as transações curtas e repetir a que foi abortada",
      "Criar mais índices",
    ],
    explanation: "O Postgres deteta o ciclo e aborta uma das transações. Uma ordem de bloqueio consistente evita o ciclo.",
  }),
  quiz("postgres-advanced", "pg-vacuum-quiz", 2, 1, {
    title: "VACUUM",
    prompt: "A table with many UPDATEs and DELETEs keeps growing on disk and queries get slower. What is related?",
    options: [
      "The table has too many columns",
      "Dead row versions left by MVCC; **autovacuum** reclaims them — check it's keeping up (bloat), and `ANALYZE` keeps planner statistics fresh",
      "Postgres never deletes data",
      "The indexes are encrypted",
    ],
    explanation: "Updates create new row versions. VACUUM marks the old ones reusable; ANALYZE updates statistics the planner uses.",
  }, {
    title: "VACUUM",
    prompt: "Uma tabela com muitos UPDATEs e DELETEs não para de crescer no disco e as queries ficam mais lentas. O que tem a ver?",
    options: [
      "A tabela tem colunas a mais",
      "Versões mortas de linhas deixadas pelo MVCC; o **autovacuum** recupera-as — veja se está a acompanhar (bloat), e o `ANALYZE` mantém as estatísticas do planner atualizadas",
      "O Postgres nunca apaga dados",
      "Os índices estão encriptados",
    ],
    explanation: "Os updates criam versões novas das linhas. O VACUUM marca as antigas como reutilizáveis; o ANALYZE atualiza as estatísticas que o planner usa.",
  }),
  quiz("postgres-advanced", "pg-jsonb-quiz", 2, 2, {
    title: "JSONB",
    prompt: "You store user preferences in a `jsonb` column and often query `WHERE prefs @> '{\"newsletter\": true}'`. What helps?",
    options: [
      "Store it as `text` instead",
      "Use `json` instead of `jsonb`",
      "A **GIN** index on the `jsonb` column",
      "Nothing can index JSON",
    ],
    explanation: "`jsonb` is stored parsed (fast to query, supports GIN indexes); `json` keeps the raw text. Still: fields you filter and join on all the time usually deserve real columns.",
  }, {
    title: "JSONB",
    prompt: "Guarda as preferências do utilizador numa coluna `jsonb` e consulta muitas vezes `WHERE prefs @> '{\"newsletter\": true}'`. O que ajuda?",
    options: [
      "Guardar como `text`",
      "Usar `json` em vez de `jsonb`",
      "Um índice **GIN** na coluna `jsonb`",
      "Não há forma de indexar JSON",
    ],
    explanation: "O `jsonb` é guardado já interpretado (rápido de consultar, aceita índices GIN); o `json` guarda o texto bruto. Mesmo assim: campos que filtra e junta a toda a hora costumam merecer colunas próprias.",
  }),
  quiz("postgres-advanced", "pg-explain-quiz", 2, 0, {
    title: "Reading EXPLAIN ANALYZE",
    prompt: "`EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_email = $1` shows `Seq Scan on orders … rows=1 … actual time=850ms` on a 5M-row table. What does it suggest?",
    options: [
      "Postgres reads the whole table to find one row — an index on `customer_email` would likely turn it into an Index Scan",
      "The query is optimal",
      "The network is slow",
      "You need `SELECT DISTINCT`",
    ],
    explanation: "EXPLAIN shows the plan; ANALYZE actually runs it with real timings. Seq Scan on a big table for a selective filter = missing index.",
  }, {
    title: "Ler o EXPLAIN ANALYZE",
    prompt: "`EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_email = $1` mostra `Seq Scan on orders … rows=1 … actual time=850ms` numa tabela de 5 milhões de linhas. O que sugere?",
    options: [
      "O Postgres lê a tabela toda para encontrar uma linha — um índice em `customer_email` provavelmente transformava isto num Index Scan",
      "A query é ótima",
      "A rede está lenta",
      "Precisa de `SELECT DISTINCT`",
    ],
    explanation: "O EXPLAIN mostra o plano; o ANALYZE corre-o mesmo, com tempos reais. Seq Scan numa tabela grande para um filtro seletivo = falta um índice.",
  }),
  quiz("postgres-advanced", "pg-pooling-quiz", 2, 3, {
    title: "Too many connections",
    prompt: "After scaling the API to 30 Pods, Postgres starts failing with `too many connections`. What's the usual fix?",
    options: [
      "Set `max_connections = 100000`",
      "Open a new connection per query",
      "Restart Postgres every hour",
      "Limit each app's pool size and put a connection pooler like **PgBouncer** in front of Postgres",
    ],
    explanation: "Each Postgres connection is a process using memory. 30 Pods × a pool of 20 = 600 connections. A pooler multiplexes many clients onto few server connections.",
  }, {
    title: "Ligações a mais",
    prompt: "Depois de escalar a API para 30 Pods, o Postgres começa a falhar com `too many connections`. Qual é a correção habitual?",
    options: [
      "Pôr `max_connections = 100000`",
      "Abrir uma ligação nova por query",
      "Reiniciar o Postgres de hora a hora",
      "Limitar o tamanho do pool de cada app e pôr um connection pooler como o **PgBouncer** à frente do Postgres",
    ],
    explanation: "Cada ligação ao Postgres é um processo que gasta memória. 30 Pods × um pool de 20 = 600 ligações. Um pooler junta muitos clientes em poucas ligações ao servidor.",
  }),
  quiz("postgres-advanced", "pg-index-concurrently-quiz", 3, 1, {
    title: "Indexing a big table in production",
    prompt: "You need a new index on a 50M-row `orders` table in production. What should you watch out for?",
    options: [
      "Nothing, indexes are instant",
      "A plain `CREATE INDEX` blocks writes while it builds; use `CREATE INDEX CONCURRENTLY` (outside a transaction) and check it finished valid",
      "Indexes can only be created at night",
      "You must drop the table first",
    ],
    explanation: "CONCURRENTLY takes longer but doesn't block inserts/updates. If it fails it leaves an INVALID index to drop and retry.",
  }, {
    title: "Indexar uma tabela grande em produção",
    prompt: "Precisa de um índice novo numa tabela `orders` de 50 milhões de linhas em produção. Com o que deve ter cuidado?",
    options: [
      "Nada, os índices são instantâneos",
      "Um `CREATE INDEX` simples bloqueia as escritas enquanto constrói; use `CREATE INDEX CONCURRENTLY` (fora de uma transação) e confirme que terminou válido",
      "Os índices só podem ser criados à noite",
      "Tem de apagar a tabela primeiro",
    ],
    explanation: "O CONCURRENTLY demora mais mas não bloqueia inserts/updates. Se falhar deixa um índice INVALID que tem de apagar e tentar de novo.",
  }),
  quiz("postgres-advanced", "pg-replica-quiz", 2, 2, {
    title: "Read replicas",
    prompt: "You send reads to a **read replica** to offload the primary. A user saves their profile and the next page still shows the old name. Why?",
    options: [
      "The write failed",
      "Replicas can't be read",
      "Replication lag: the replica is slightly behind. Read-your-own-writes should go to the primary (at least right after a write)",
      "The browser cache is full",
    ],
    explanation: "Async replication is eventually consistent. Route reads that must be fresh to the primary.",
  }, {
    title: "Réplicas de leitura",
    prompt: "Manda as leituras para uma **réplica de leitura** para aliviar a primária. Um utilizador guarda o perfil e a página seguinte ainda mostra o nome antigo. Porquê?",
    options: [
      "A escrita falhou",
      "As réplicas não podem ser lidas",
      "Atraso de replicação: a réplica está um pouco atrás. Ler o que se acabou de escrever deve ir à primária (pelo menos logo a seguir a uma escrita)",
      "A cache do browser está cheia",
    ],
    explanation: "A replicação assíncrona é eventualmente consistente. Encaminhe para a primária as leituras que têm de estar frescas.",
  }),
  quiz("postgres-advanced", "pg-backup-quiz", 2, 0, {
    title: "Backups",
    prompt: "Someone runs `DELETE FROM orders` without a WHERE at 14:05. What lets you recover the data as it was at 14:04?",
    options: [
      "Point-in-time recovery (base backup + WAL archive), which managed Postgres services offer — and you should test restores regularly",
      "A read replica (it already replicated the delete)",
      "`ROLLBACK` the next day",
      "VACUUM",
    ],
    explanation: "Replicas copy mistakes too. Backups you never restored are only a hope — practice restores.",
  }, {
    title: "Backups",
    prompt: "Alguém corre `DELETE FROM orders` sem WHERE às 14:05. O que permite recuperar os dados como estavam às 14:04?",
    options: [
      "Point-in-time recovery (backup base + arquivo de WAL), que os serviços de Postgres geridos oferecem — e deve testar restauros com regularidade",
      "Uma réplica de leitura (já replicou o delete)",
      "Fazer `ROLLBACK` no dia seguinte",
      "VACUUM",
    ],
    explanation: "As réplicas também copiam os erros. Backups que nunca restaurou são só uma esperança — pratique os restauros.",
  }),
  {
    id: "pg-isolation-explain",
    kind: "concept",
    topic: "postgres-advanced",
    title: "Transactions, isolation and concurrency in Postgres",
    prompt: "Interview question: **Two users buy the last item at the same time. How do transactions and isolation levels in PostgreSQL help you avoid overselling?**",
    difficulty: 3,
    estimatedMin: 6,
    tags: ["interview-classic", "postgres"],
    modelAnswer:
      "A transaction groups statements so they all succeed or all fail, which is the atomicity in ACID. But a transaction alone doesn't stop a race: if both requests read stock equals one and then write zero, we sell the item twice.\n\nPostgres uses MVCC, so each transaction works on a snapshot and readers don't block writers. The default isolation level is read committed, where each statement sees data committed before it started. Stricter levels are repeatable read and serializable; with serializable Postgres may abort one of the transactions with a serialization error, and the application must retry.\n\nIn practice the simplest fix is an atomic conditional update: update products set stock to stock minus one where id matches and stock is greater than zero, and check that one row was updated. Another option is select for update to lock the row inside the transaction. I'd also add a check constraint so stock can never go below zero, keep transactions short, and lock rows in a consistent order to avoid deadlocks.",
    rubric: [
      "Transaction = all or nothing (ACID), but doesn't prevent a race by itself",
      "MVCC / snapshots; default READ COMMITTED; REPEATABLE READ / SERIALIZABLE (+ retry)",
      "Fix: atomic conditional UPDATE or SELECT … FOR UPDATE",
      "Extra safety: CHECK constraint, short transactions, lock order / deadlocks",
    ],
    rubricKeys: [
      ["atomic", "all or nothing", "tudo ou nada", "acid", "race", "corrida", "twice", "duas vezes"],
      ["mvcc", "snapshot", "read committed", "repeatable read", "serializable", "isolation", "isolamento"],
      ["for update", "stock - 1", "stock minus one", "conditional update", "update condicional", "lock the row", "bloque"],
      ["check constraint", "constraint", "short", "curtas", "deadlock", "order", "ordem"],
    ],
    pt: {
      title: "Transações, isolamento e concorrência no Postgres",
      prompt: "Pergunta de entrevista: **Dois utilizadores compram o último artigo ao mesmo tempo. Como é que as transações e os níveis de isolamento do PostgreSQL ajudam a não vender a mais?**",
      modelAnswer:
        "Uma transação agrupa instruções para todas terem sucesso ou todas falharem, que é a atomicidade do ACID. Mas uma transação sozinha não impede uma corrida: se os dois pedidos leem stock igual a um e depois escrevem zero, vendemos o artigo duas vezes.\n\nO Postgres usa MVCC, por isso cada transação trabalha sobre uma fotografia e quem lê não bloqueia quem escreve. O nível de isolamento por omissão é read committed, em que cada instrução vê os dados commitados antes de começar. Os níveis mais estritos são repeatable read e serializable; com serializable o Postgres pode abortar uma das transações com um erro de serialização, e a aplicação tem de repetir.\n\nNa prática a correção mais simples é um update condicional atómico: update products set stock = stock - 1 where id bate certo e stock maior que zero, e verificar que foi atualizada uma linha. Outra opção é select for update para bloquear a linha dentro da transação. Também juntava uma check constraint para o stock nunca ficar abaixo de zero, mantinha as transações curtas e bloqueava as linhas sempre pela mesma ordem para evitar deadlocks.",
      rubric: [
        "Transação = tudo ou nada (ACID), mas sozinha não impede uma corrida",
        "MVCC / fotografias; por omissão READ COMMITTED; REPEATABLE READ / SERIALIZABLE (+ repetir)",
        "Correção: UPDATE condicional atómico ou SELECT … FOR UPDATE",
        "Segurança extra: CHECK constraint, transações curtas, ordem dos bloqueios / deadlocks",
      ],
    },
  },
  {
    id: "pg-zero-downtime-migration",
    kind: "concept",
    topic: "postgres-advanced",
    title: "Changing a big table without downtime",
    prompt: "Interview question: **You need to add a column and an index to a large table in production, and later rename a column. How do you do it without downtime?**",
    difficulty: 3,
    estimatedMin: 6,
    tags: ["interview-classic", "postgres", "devops"],
    modelAnswer:
      "First, migrations run in the pipeline and during a rolling deploy the old and the new version of the app run at the same time, so every migration must be backward compatible.\n\nAdding a nullable column, or one with a constant default, is fast in modern Postgres. For the index I'd use create index concurrently, which doesn't block writes; it can't run inside a transaction and I'd check it finished valid. I'd also set a lock timeout so a migration waiting for a lock doesn't block all the traffic behind it.\n\nFor the rename I'd use expand and contract: add the new column, make the code write to both, backfill the old rows in small batches, switch the reads to the new column, and only in a later deploy remove the old column. Before running anything on production I test it on a copy with realistic data and make sure there's a recent backup.",
    rubric: [
      "Old and new app versions run together → migrations must be backward compatible",
      "CREATE INDEX CONCURRENTLY / avoid long locks (lock_timeout)",
      "Expand/contract for renames: add, dual-write, backfill in batches, switch reads, drop later",
      "Test on realistic data + backup",
    ],
    rubricKeys: [
      ["backward compatible", "compativel", "old and the new", "antiga e a nova", "rolling"],
      ["concurrently", "lock", "bloque"],
      ["expand", "contract", "backfill", "both", "duas", "batches", "lotes"],
      ["test", "testo", "copy", "copia", "backup", "realistic", "realista"],
    ],
    pt: {
      title: "Mudar uma tabela grande sem downtime",
      prompt: "Pergunta de entrevista: **Precisa de adicionar uma coluna e um índice a uma tabela grande em produção, e mais tarde renomear uma coluna. Como faz isso sem downtime?**",
      modelAnswer:
        "Primeiro, as migrações correm no pipeline e durante um rolling deploy a versão antiga e a nova da app correm ao mesmo tempo, por isso cada migração tem de ser compatível com a versão anterior.\n\nAdicionar uma coluna que aceita null, ou com um default constante, é rápido no Postgres moderno. Para o índice usava create index concurrently, que não bloqueia as escritas; não pode correr dentro de uma transação e confirmava que terminou válido. Também definia um lock timeout para uma migração à espera de um bloqueio não travar todo o tráfego atrás dela.\n\nPara renomear usava expand e contract: adicionar a coluna nova, pôr o código a escrever nas duas, preencher as linhas antigas em lotes pequenos, passar as leituras para a coluna nova, e só num deploy seguinte remover a coluna antiga. Antes de correr algo em produção testo numa cópia com dados realistas e garanto que há um backup recente.",
      rubric: [
        "Versões antiga e nova correm juntas → migrações compatíveis com a anterior",
        "CREATE INDEX CONCURRENTLY / evitar bloqueios longos (lock_timeout)",
        "Expand/contract para renomear: adicionar, escrever nas duas, preencher em lotes, mudar leituras, apagar depois",
        "Testar com dados realistas + backup",
      ],
    },
  },
  review("postgres-advanced", "rev-pg-migration", 2, "sql", [
    "-- migration 2025_11_20_orders_cleanup.sql",
    "BEGIN;",
    "ALTER TABLE users RENAME COLUMN name TO full_name;",
    "ALTER TABLE orders ADD COLUMN note text;",
    "CREATE INDEX idx_orders_user_id ON orders (user_id);",
    "UPDATE orders SET status = 'archived';",
    "COMMIT;",
  ], [
    { line: 3, kind: "bug", en: "Renaming in one step breaks the pods still running the old code during the rollout. Use expand/contract: add `full_name`, backfill, switch the code, drop `name` later.", pt: "Renomear de uma vez parte os pods que ainda correm o código antigo durante o rollout. Use expand/contract: adicionar `full_name`, preencher, mudar o código, apagar `name` depois." },
    { line: 5, kind: "performance", en: "On a big table this blocks writes while the index builds. Use `CREATE INDEX CONCURRENTLY` in its own migration (it can't run inside `BEGIN`).", pt: "Numa tabela grande isto bloqueia as escritas enquanto o índice é construído. Use `CREATE INDEX CONCURRENTLY` numa migração à parte (não pode correr dentro do `BEGIN`)." },
    { line: 6, kind: "bug", en: "No `WHERE` — this archives every order, including paid and pending ones. Add the intended condition (e.g. `WHERE created_at < now() - interval '2 years'`) and run it in batches.", pt: "Sem `WHERE` — isto arquiva todos os pedidos, incluindo os pagos e pendentes. Junte a condição pretendida (ex.: `WHERE created_at < now() - interval '2 years'`) e corra em lotes." },
  ], {
    title: "Migration: orders cleanup",
    context: "A migration that runs automatically in the CI/CD pipeline before the new version is rolled out to Kubernetes. The `orders` table has 40M rows.",
  }, {
    title: "Migração: limpeza de pedidos",
    context: "Uma migração que corre automaticamente no pipeline de CI/CD antes de a versão nova ser lançada no Kubernetes. A tabela `orders` tem 40 milhões de linhas.",
  }, ["postgres", "migrations"]),

  // ───────────── SQL digitado (PGlite) ─────────────
  sqlEx("postgres-advanced", "sqlp-top-per-category", 3, "shop",
    "SELECT category, name, price FROM (SELECT category, name, price, ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC) AS rn FROM products) p WHERE rn = 1 ORDER BY category;", {
      title: "Most expensive product per category",
      prompt: "Return the **single most expensive** product of each category: `category`, `name`, `price`, ordered by category.",
      hints: ["`ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC)` numbers rows inside each category.", "Wrap it in a subquery (or CTE) and keep `WHERE rn = 1`."],
      explanation: "\"Top N per group\" is a classic: window function in a subquery, then filter. You can't use a window function directly in WHERE.",
    }, {
      title: "Produto mais caro de cada categoria",
      prompt: "Devolva o produto **mais caro** de cada categoria: `category`, `name`, `price`, ordenado por categoria.",
      hints: ["`ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC)` numera as linhas dentro de cada categoria.", "Ponha isso numa subquery (ou CTE) e fique com `WHERE rn = 1`."],
      explanation: "\"Top N por grupo\" é um clássico: window function numa subquery, depois filtrar. Não se pode usar uma window function diretamente no WHERE.",
    }, { ordered: true }),
  sqlEx("postgres-advanced", "sqlp-running-revenue", 3, "shop",
    "WITH t AS (SELECT o.id, o.created_at, SUM(oi.quantity * oi.unit_price) AS total FROM orders o JOIN order_items oi ON oi.order_id = o.id WHERE o.status = 'paid' GROUP BY o.id, o.created_at) SELECT id, created_at, total, SUM(total) OVER (ORDER BY created_at) AS running_total FROM t ORDER BY created_at;", {
      title: "Running revenue",
      prompt: "For **paid** orders, return `id`, `created_at`, the order `total` (quantity × unit_price) and a `running_total` (cumulative revenue up to that order), ordered by date.",
      hints: ["First a CTE with the total per paid order (`GROUP BY o.id, o.created_at`).", "Then `SUM(total) OVER (ORDER BY created_at)`."],
      explanation: "An aggregate with `OVER (ORDER BY …)` becomes cumulative. Window functions keep every row, unlike GROUP BY.",
    }, {
      title: "Receita acumulada",
      prompt: "Para os pedidos **pagos** (`paid`), devolva `id`, `created_at`, o `total` do pedido (quantity × unit_price) e um `running_total` (receita acumulada até esse pedido), ordenado por data.",
      hints: ["Primeiro um CTE com o total de cada pedido pago (`GROUP BY o.id, o.created_at`).", "Depois `SUM(total) OVER (ORDER BY created_at)`."],
      explanation: "Um agregado com `OVER (ORDER BY …)` fica acumulado. As window functions mantêm todas as linhas, ao contrário do GROUP BY.",
    }, { ordered: true }),
  sqlEx("postgres-advanced", "sqlp-days-between-orders", 3, "shop",
    "SELECT user_id, id, created_at, created_at - LAG(created_at) OVER (PARTITION BY user_id ORDER BY created_at) AS days_since_previous FROM orders ORDER BY user_id, created_at;", {
      title: "Days since the previous order",
      prompt: "For every order return `user_id`, `id`, `created_at` and `days_since_previous`: days since **the same user's** previous order (NULL for their first). Order by user, then date.",
      hints: ["`LAG(created_at) OVER (PARTITION BY user_id ORDER BY created_at)` gives the previous date.", "In Postgres, `date - date` is a number of days."],
      explanation: "`LAG`/`LEAD` read the previous/next row in the window — useful for churn, retention and \"time between events\" questions.",
    }, {
      title: "Dias desde o pedido anterior",
      prompt: "Para cada pedido devolva `user_id`, `id`, `created_at` e `days_since_previous`: dias desde o pedido anterior **do mesmo utilizador** (NULL no primeiro). Ordene por utilizador e depois por data.",
      hints: ["`LAG(created_at) OVER (PARTITION BY user_id ORDER BY created_at)` dá a data anterior.", "No Postgres, `date - date` é um número de dias."],
      explanation: "`LAG`/`LEAD` leem a linha anterior/seguinte da janela — úteis para perguntas de churn, retenção e \"tempo entre eventos\".",
    }, { ordered: true }),
  sqlEx("postgres-advanced", "sqlp-category-share", 3, "shop",
    "SELECT name, category, price, ROUND(100 * price / SUM(price) OVER (PARTITION BY category), 1) AS pct_of_category FROM products ORDER BY category, pct_of_category DESC;", {
      title: "Share of the category",
      prompt: "Return `name`, `category`, `price` and `pct_of_category`: the product's price as a percentage of the sum of prices in its category, rounded to 1 decimal. Order by category, then percentage (highest first).",
      hints: ["`SUM(price) OVER (PARTITION BY category)` gives the category total on every row.", "`ROUND(100 * price / …, 1)`."],
      explanation: "Window aggregates let you compare a row with its group without a self-join or subquery.",
    }, {
      title: "Peso na categoria",
      prompt: "Devolva `name`, `category`, `price` e `pct_of_category`: o preço do produto em percentagem da soma dos preços da sua categoria, arredondado a 1 casa. Ordene por categoria e depois pela percentagem (maior primeiro).",
      hints: ["`SUM(price) OVER (PARTITION BY category)` dá o total da categoria em cada linha.", "`ROUND(100 * price / …, 1)`."],
      explanation: "Os agregados de janela deixam comparar uma linha com o seu grupo sem self-join nem subquery.",
    }, { ordered: true }),
  sqlEx("postgres-advanced", "sqlp-upsert", 2, "shop",
    "INSERT INTO products (id, name, category, price) VALUES (2, 'Mug', 'home', 9.50) ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price RETURNING id, name, price;", {
      title: "Upsert with ON CONFLICT",
      prompt: "Insert product `(2, 'Mug', 'home', 9.50)`. If a product with that `id` already exists, **update its price** instead. Return `id`, `name`, `price` of the affected row.",
      hints: ["`INSERT … ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price`.", "`RETURNING id, name, price` returns the row."],
      explanation: "Upsert is atomic — no \"select then insert\" race. `EXCLUDED` is the row you tried to insert. (Your change is rolled back after each run here.)",
    }, {
      title: "Upsert com ON CONFLICT",
      prompt: "Insira o produto `(2, 'Mug', 'home', 9.50)`. Se já existir um produto com esse `id`, **atualize o preço** em vez disso. Devolva `id`, `name`, `price` da linha afetada.",
      hints: ["`INSERT … ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price`.", "`RETURNING id, name, price` devolve a linha."],
      explanation: "O upsert é atómico — sem a corrida de \"select e depois insert\". `EXCLUDED` é a linha que tentou inserir. (Aqui a alteração é desfeita depois de cada execução.)",
    }),
];
