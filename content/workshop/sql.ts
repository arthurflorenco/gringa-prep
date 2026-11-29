import type { WorkshopProjectInput } from "@/lib/workshop/schema";
import { withVideos, type ProjectDraft, step } from "./_helpers";
import { videos } from "./videos-sql";

/*
 * SQL: o código de cada passo é o script inteiro (corre numa transação desfeita no fim).
 * Compara-se o resultado de `check` — ou da última instrução — com o da solução.
 */

/* ───────────── Projeto 1: base de dados de uma biblioteca ───────────── */

const AUTHORS = "CREATE TABLE authors (\n  id serial PRIMARY KEY,\n  name text NOT NULL\n);";
const BOOKS = "CREATE TABLE books (\n  id serial PRIMARY KEY,\n  title text NOT NULL,\n  author_id integer NOT NULL REFERENCES authors (id),\n  published_year integer\n);";
const INSERTS =
  "INSERT INTO authors (name) VALUES ('Clarice Lispector'), ('José Saramago'), ('Fernando Pessoa');\n\nINSERT INTO books (title, author_id, published_year) VALUES\n  ('A Hora da Estrela', 1, 1977),\n  ('Ensaio sobre a Cegueira', 2, 1995),\n  ('O Evangelho segundo Jesus Cristo', 2, 1991),\n  ('Todos os Nomes', 2, 1997),\n  ('A Paixão segundo G.H.', 1, 1964);";
const AUTHOR_LATE = "INSERT INTO authors (name) VALUES ('Sophia de Mello Breyner');";
const CHECK = "ALTER TABLE books ADD CONSTRAINT books_year_check CHECK (published_year > 1400);";
const INDEX = "CREATE INDEX books_author_id_idx ON books (author_id);";
const Q_RECENT = "SELECT title, published_year\nFROM books\nWHERE published_year > 1990\nORDER BY published_year;";
const Q_JOIN = "SELECT b.title, a.name AS author\nFROM books b\nJOIN authors a ON a.id = b.author_id\nORDER BY b.title;";
const Q_COUNT = "SELECT a.name, COUNT(b.id) AS books\nFROM authors a\nLEFT JOIN books b ON b.author_id = a.id\nGROUP BY a.name\nORDER BY books DESC, a.name;";
const script = (...parts: string[]) => parts.join("\n\n");

const COLS = (table: string) =>
  `SELECT column_name || ':' || data_type || ':' || is_nullable AS info FROM information_schema.columns WHERE table_name = '${table}'`;
const FKS = (table: string) =>
  `SELECT 'fk:' || kcu.column_name || '->' || ccu.table_name FROM information_schema.table_constraints tc JOIN information_schema.key_column_usage kcu ON kcu.constraint_name = tc.constraint_name JOIN information_schema.constraint_column_usage ccu ON ccu.constraint_name = tc.constraint_name WHERE tc.table_name = '${table}' AND tc.constraint_type = 'FOREIGN KEY'`;
const PK = (table: string) =>
  `SELECT 'pk:' || kcu.column_name FROM information_schema.table_constraints tc JOIN information_schema.key_column_usage kcu ON kcu.constraint_name = tc.constraint_name WHERE tc.table_name = '${table}' AND tc.constraint_type = 'PRIMARY KEY'`;

const library: ProjectDraft = {
  id: "sql-library",
  track: "sql",
  icon: "📚",
  dataset: "empty",
  title: "Design a library database",
  description: "CREATE TABLE with primary and foreign keys, INSERT, WHERE, JOIN, LEFT JOIN + GROUP BY, CHECK constraints and indexes — from an empty Postgres.",
  start: "-- An empty PostgreSQL database. Each step adds to this script.\n",
  pt: {
    title: "Desenha a base de dados de uma biblioteca",
    description: "CREATE TABLE com chaves primárias e estrangeiras, INSERT, WHERE, JOIN, LEFT JOIN + GROUP BY, constraints CHECK e índices — a partir de um Postgres vazio.",
  },
  steps: [
    step(
      `Create the \`authors\` table: an auto-incrementing \`id\` primary key and a required \`name\`.\n\n\`\`\`sql\n${AUTHORS}\n\`\`\``,
      `Cria a tabela \`authors\`: um \`id\` chave primária que se incrementa sozinho e um \`name\` obrigatório.\n\n\`\`\`sql\n${AUTHORS}\n\`\`\``,
      script(AUTHORS),
      [],
      [["`NOT NULL` makes the column required. `serial` = an integer filled from a sequence."], ["`NOT NULL` torna a coluna obrigatória. `serial` = um inteiro preenchido por uma sequência."]],
      { check: `${COLS("authors")} UNION ALL ${PK("authors")}` },
    ),
    step(
      "Create `books`: `id` (serial primary key), `title` (text, required), `author_id` (integer, required, **foreign key** to `authors(id)`) and `published_year` (integer, optional).",
      "Cria `books`: `id` (serial, chave primária), `title` (text, obrigatório), `author_id` (integer, obrigatório, **chave estrangeira** para `authors(id)`) e `published_year` (integer, opcional).",
      script(AUTHORS, BOOKS),
      [],
      [["`author_id integer NOT NULL REFERENCES authors (id)` — the database then refuses books with an author that doesn't exist."], ["`author_id integer NOT NULL REFERENCES authors (id)` — a base passa a recusar livros com um autor que não existe."]],
      { check: `${COLS("books")} UNION ALL ${PK("books")} UNION ALL ${FKS("books")}` },
    ),
    step(
      `Add data. Copy these two INSERTs to the end of the script (the authors get ids 1, 2, 3 in this order):\n\n\`\`\`sql\n${INSERTS}\n\`\`\``,
      `Junta dados. Copia estes dois INSERT para o fim do script (os autores ficam com os ids 1, 2, 3 por esta ordem):\n\n\`\`\`sql\n${INSERTS}\n\`\`\``,
      script(AUTHORS, BOOKS, INSERTS),
      [],
      [[], []],
      { check: "SELECT a.name, b.title, b.published_year FROM books b JOIN authors a ON a.id = b.author_id" },
    ),
    step(
      "Now query. At the end of the script write a `SELECT` returning `title` and `published_year` of books published **after 1990**, oldest first.",
      "Agora consulta. No fim do script escreve um `SELECT` que devolva `title` e `published_year` dos livros publicados **depois de 1990**, do mais antigo para o mais recente.",
      script(AUTHORS, BOOKS, INSERTS, Q_RECENT),
      [],
      [["The last statement's result is what gets checked."], ["É o resultado da última instrução que é verificado."]],
      { ordered: true },
    ),
    step(
      "Replace the last query: list every book's `title` with its author's name as `author`, ordered by title. You need a `JOIN`.",
      "Troca a última query: lista o `title` de cada livro com o nome do autor como `author`, ordenado por título. Precisas de um `JOIN`.",
      script(AUTHORS, BOOKS, INSERTS, Q_JOIN),
      [],
      [["`JOIN authors a ON a.id = b.author_id` — the ON clause says how the rows match."], ["`JOIN authors a ON a.id = b.author_id` — o ON diz como as linhas correspondem."]],
      { ordered: true },
    ),
    step(
      `Add a fourth author with no books (paste this before your query):\n\n\`\`\`sql\n${AUTHOR_LATE}\n\`\`\`\n\nThen replace the query: each author's \`name\` and how many \`books\` they have — **including 0** — most books first, then by name.`,
      `Junta uma quarta autora sem livros (cola isto antes da tua query):\n\n\`\`\`sql\n${AUTHOR_LATE}\n\`\`\`\n\nDepois troca a query: o \`name\` de cada autor e quantos \`books\` tem — **incluindo 0** — primeiro quem tem mais, depois por nome.`,
      script(AUTHORS, BOOKS, INSERTS, AUTHOR_LATE, Q_COUNT),
      [],
      [["An INNER JOIN drops authors without books. Use `LEFT JOIN` and `COUNT(b.id)` (not `COUNT(*)`)."], ["Um INNER JOIN deixa de fora os autores sem livros. Usa `LEFT JOIN` e `COUNT(b.id)` (não `COUNT(*)`)."]],
      { ordered: true },
    ),
    step(
      `Protect the data: add a CHECK constraint so \`published_year\` must be greater than 1400.\n\n\`\`\`sql\n${CHECK}\n\`\`\``,
      `Protege os dados: acrescenta uma constraint CHECK para o \`published_year\` ter de ser maior que 1400.\n\n\`\`\`sql\n${CHECK}\n\`\`\``,
      script(AUTHORS, BOOKS, INSERTS, AUTHOR_LATE, CHECK, Q_COUNT),
      [],
      [["Constraints are the last line of defence: they hold even if the app has a bug."], ["As constraints são a última defesa: valem mesmo que a app tenha um bug."]],
      { check: "SELECT count(*) FROM pg_constraint WHERE conrelid = 'books'::regclass AND contype = 'c'" },
    ),
    step(
      `Postgres creates indexes for primary keys, but **not** for foreign keys. Joins and lookups by author will scan the whole table — add an index on \`books (author_id)\`. 🎉\n\n\`\`\`sql\n${INDEX}\n\`\`\``,
      `O Postgres cria índices para as chaves primárias, mas **não** para as chaves estrangeiras. Joins e buscas por autor vão ler a tabela toda — cria um índice em \`books (author_id)\`. 🎉\n\n\`\`\`sql\n${INDEX}\n\`\`\``,
      script(AUTHORS, BOOKS, INSERTS, AUTHOR_LATE, CHECK, INDEX, Q_COUNT),
      [],
      [["Interview favourite: \"Does Postgres index foreign keys automatically?\" — No."], ["Favorita das entrevistas: \"O Postgres indexa as chaves estrangeiras sozinho?\" — Não."]],
      { check: "SELECT count(*) FROM pg_indexes WHERE tablename = 'books' AND indexdef LIKE '%(author_id)%'" },
    ),
  ],
};

/* ───────────── Projeto 2: relatório de vendas (base shop) ───────────── */

const R1 = "SELECT id, created_at\nFROM orders\nWHERE status = 'paid'\nORDER BY created_at;";
const R2 = "SELECT o.id, o.created_at, SUM(oi.quantity * oi.unit_price) AS total\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.id\nWHERE o.status = 'paid'\nGROUP BY o.id, o.created_at\nORDER BY o.created_at;";
const R3 = "SELECT o.id, u.name, o.created_at, SUM(oi.quantity * oi.unit_price) AS total\nFROM orders o\nJOIN users u ON u.id = o.user_id\nJOIN order_items oi ON oi.order_id = o.id\nWHERE o.status = 'paid'\nGROUP BY o.id, u.name, o.created_at\nORDER BY o.created_at;";
const R4 = "SELECT date_trunc('month', o.created_at)::date AS month,\n       COUNT(DISTINCT o.id) AS orders,\n       SUM(oi.quantity * oi.unit_price) AS revenue\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.id\nWHERE o.status = 'paid'\nGROUP BY month\nORDER BY month;";
const R5 = R4.replace("GROUP BY month\n", "GROUP BY month\nHAVING COUNT(DISTINCT o.id) >= 2\n");
const R6 = "WITH spent AS (\n  SELECT o.user_id, SUM(oi.quantity * oi.unit_price) AS total\n  FROM orders o\n  JOIN order_items oi ON oi.order_id = o.id\n  WHERE o.status = 'paid'\n  GROUP BY o.user_id\n)\nSELECT u.name, s.total\nFROM spent s\nJOIN users u ON u.id = s.user_id\nORDER BY s.total DESC\nLIMIT 3;";
const R7 = "SELECT p.name,\n       SUM(oi.quantity * oi.unit_price) AS revenue,\n       RANK() OVER (ORDER BY SUM(oi.quantity * oi.unit_price) DESC) AS position\nFROM products p\nJOIN order_items oi ON oi.product_id = p.id\nJOIN orders o ON o.id = oi.order_id\nWHERE o.status = 'paid'\nGROUP BY p.name\nORDER BY position, p.name;";

const report: ProjectDraft = {
  id: "sql-sales-report",
  track: "sql",
  icon: "📈",
  dataset: "shop",
  title: "Build a sales report",
  description: "Grow one query step by step: filters, joins, aggregates, monthly buckets with date_trunc, HAVING, a CTE for top customers and a ranking with a window function.",
  start: "-- Tables: users, products, orders, order_items. Write your query below.\n",
  pt: {
    title: "Monta um relatório de vendas",
    description: "Faz crescer uma query passo a passo: filtros, joins, agregados, meses com date_trunc, HAVING, um CTE para os melhores clientes e um ranking com window function.",
  },
  steps: [
    step(
      "Start simple: the `id` and `created_at` of **paid** orders (`status = 'paid'`), oldest first.",
      "Começa simples: o `id` e o `created_at` dos pedidos **pagos** (`status = 'paid'`), do mais antigo para o mais recente.",
      R1,
      [],
      [[], []],
      { ordered: true },
    ),
    step(
      "Add each order's `total` = sum of `quantity * unit_price` from `order_items`. You'll need a `JOIN` and `GROUP BY o.id, o.created_at`.",
      "Junta o `total` de cada pedido = soma de `quantity * unit_price` da `order_items`. Precisas de um `JOIN` e de `GROUP BY o.id, o.created_at`.",
      R2,
      [],
      [["Every selected column that isn't aggregated must be in the GROUP BY."], ["Cada coluna selecionada que não é agregada tem de estar no GROUP BY."]],
      { ordered: true },
    ),
    step(
      "Show who bought it: add the customer's `name` (from `users`) right after the id — columns `id, name, created_at, total`.",
      "Mostra quem comprou: junta o `name` do cliente (da `users`) logo a seguir ao id — colunas `id, name, created_at, total`.",
      R3,
      [],
      [[], []],
      { ordered: true },
    ),
    step(
      "Turn it into a **monthly** report: `month` (`date_trunc('month', o.created_at)::date`), number of `orders` (`COUNT(DISTINCT o.id)`) and `revenue`, by month.",
      "Transforma-o num relatório **mensal**: `month` (`date_trunc('month', o.created_at)::date`), número de `orders` (`COUNT(DISTINCT o.id)`) e `revenue`, por mês.",
      R4,
      [],
      [["Why DISTINCT? After the join, an order with 2 items appears in 2 rows."], ["Porquê DISTINCT? Depois do join, um pedido com 2 itens aparece em 2 linhas."]],
      { ordered: true },
    ),
    step(
      "Keep only months with **at least 2** paid orders. `WHERE` filters rows before grouping; to filter groups use `HAVING`.",
      "Fica só com os meses com **pelo menos 2** pedidos pagos. O `WHERE` filtra linhas antes de agrupar; para filtrar grupos usa `HAVING`.",
      R5,
      [],
      [["`HAVING COUNT(DISTINCT o.id) >= 2` goes right after GROUP BY."], ["`HAVING COUNT(DISTINCT o.id) >= 2` vem logo a seguir ao GROUP BY."]],
      { ordered: true },
    ),
    step(
      "New question: the **top 3 customers** by money spent on paid orders — `name` and `total`. Write it with a CTE (`WITH spent AS (…)`) that sums per `user_id`, then join `users`.",
      "Pergunta nova: os **3 melhores clientes** pelo dinheiro gasto em pedidos pagos — `name` e `total`. Escreve com um CTE (`WITH spent AS (…)`) que soma por `user_id`, e depois faz join com `users`.",
      R6,
      [],
      [["`ORDER BY s.total DESC LIMIT 3`."], ["`ORDER BY s.total DESC LIMIT 3`."]],
      { ordered: true },
    ),
    step(
      "Last one: rank products by revenue from paid orders — `name`, `revenue` and `position` using `RANK() OVER (ORDER BY … DESC)`, ordered by position then name. Products never sold don't appear. 🎉",
      "Último: faz o ranking dos produtos pela receita dos pedidos pagos — `name`, `revenue` e `position` com `RANK() OVER (ORDER BY … DESC)`, ordenado pela posição e depois pelo nome. Produtos nunca vendidos não aparecem. 🎉",
      R7,
      [],
      [["A window function can use an aggregate: `RANK() OVER (ORDER BY SUM(...) DESC)`."], ["Uma window function pode usar um agregado: `RANK() OVER (ORDER BY SUM(...) DESC)`."]],
      { ordered: true },
    ),
  ],
};

export const projects: WorkshopProjectInput[] = [withVideos(library, videos.library), withVideos(report, videos.report)];
