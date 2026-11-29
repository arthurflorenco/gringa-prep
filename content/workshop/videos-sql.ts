import { C, F, L, Q, T, TF, VS, type Video } from "./_helpers";

/** Vídeos dos passos de SQL. */
export const videos: Record<string, Video[]> = {
  library: [
    [
      T(["We'll design a database from an empty Postgres. | First, a table.", "Vamos desenhar uma base de dados a partir de um Postgres vazio. | Primeiro, uma tabela."], ["CREATE TABLE", "CREATE TABLE"], ["primary keys", "chaves primárias"]),
      L(["Every table needs a primary key. | It's unique. | It's never null. | It's how other tables point to a row.", "Cada tabela precisa de uma chave primária. | É única. | Nunca é nula. | É como as outras tabelas apontam para uma linha."], ["Unique", "Never NULL", "Other tables reference it"], ["Única", "Nunca NULL", "As outras tabelas apontam para ela"]),
      C(["Serial auto-increments. Not null makes a column required. Text is the usual type for strings in Postgres.", "O serial incrementa sozinho. O not null torna uma coluna obrigatória. O text é o tipo habitual para strings no Postgres."], "CREATE TABLE tags (\n  id serial PRIMARY KEY,\n  label text NOT NULL\n);", [2, 3]),
    ],
    [
      T(["A book belongs to an author. | That link is a foreign key.", "Um livro pertence a um autor. | Essa ligação é uma chave estrangeira."], ["Foreign keys", "Chaves estrangeiras"], ["one-to-many", "um-para-muitos"]),
      C(["References tells Postgres that author id must exist in authors. Insert a book with author id ninety-nine and the database refuses. That's integrity the app can't break.", "O references diz ao Postgres que o author id tem de existir em authors. Insere um livro com author id noventa e nove e a base recusa. É integridade que a app não consegue partir."], "CREATE TABLE posts (\n  id serial PRIMARY KEY,\n  user_id integer NOT NULL REFERENCES users (id)\n);", [3]),
      TF(["With a foreign key, one author can have many books.", "Com uma chave estrangeira, um autor pode ter muitos livros."], true, ["The many side holds the foreign key. Many-to-many needs a join table in the middle.", "O lado dos muitos guarda a chave estrangeira. Muitos-para-muitos precisa de uma tabela de ligação no meio."]),
    ],
    [
      T(["Tables need rows. | INSERT adds them.", "As tabelas precisam de linhas. | O INSERT junta-as."], ["INSERT", "INSERT"]),
      C(["List the columns, then the values. You can insert many rows in one statement. Leave out id: serial fills it.", "Lista as colunas e depois os valores. Podes inserir várias linhas numa instrução. Deixa o id de fora: o serial preenche-o."], "INSERT INTO tags (label) VALUES ('sql'), ('react'), ('career');", [1]),
    ],
    [
      T(["Now the fun part: questions to the data. | SELECT with WHERE and ORDER BY.", "Agora a parte divertida: perguntas aos dados. | SELECT com WHERE e ORDER BY."], ["Filtering and sorting", "Filtrar e ordenar"]),
      F(["SQL runs in a different order than you write it. | From picks the table. | Where filters rows. | Select picks columns. | Order by sorts.", "O SQL corre por uma ordem diferente da que escreves. | O from escolhe a tabela. | O where filtra as linhas. | O select escolhe as colunas. | O order by ordena."], ["FROM", "WHERE", "SELECT", "ORDER BY"], ["FROM", "WHERE", "SELECT", "ORDER BY"]),
      TF(["Without ORDER BY, Postgres returns rows in insertion order.", "Sem ORDER BY, o Postgres devolve as linhas pela ordem de inserção."], false, ["Without ORDER BY the order is not guaranteed. If order matters, always say so.", "Sem ORDER BY a ordem não é garantida. Se a ordem importa, diz sempre."]),
    ],
    [
      T(["The data lives in two tables. | JOIN puts it back together.", "Os dados vivem em duas tabelas. | O JOIN volta a juntá-los."], ["JOIN", "JOIN"]),
      C(["On says how rows match: the book's author id equals the author's id. Aliases like b and a keep it short.", "O on diz como as linhas correspondem: o author id do livro é igual ao id do autor. Os aliases como b e a deixam a query curta."], "SELECT p.title, u.name\nFROM posts p\nJOIN users u ON u.id = p.user_id;", [3]),
    ],
    [
      T(["How many books per author, | including authors with none?", "Quantos livros por autor, | incluindo autores sem nenhum?"], ["LEFT JOIN + GROUP BY", "LEFT JOIN + GROUP BY"]),
      VS(["The most asked join question. | Inner join keeps only matches. | Left join keeps every row from the left, with nulls when nothing matches.", "A pergunta de joins mais feita. | O inner join só mantém as correspondências. | O left join mantém todas as linhas da esquerda, com nulls quando nada corresponde."], ["INNER JOIN", ["Only matching rows", "Authors with 0 books vanish"]], ["LEFT JOIN", ["Every left row", "NULL where no match"]], ["INNER JOIN", ["Só as correspondências", "Autores sem livros desaparecem"]], ["LEFT JOIN", ["Todas as linhas da esquerda", "NULL quando não há"]]),
      Q(["Quick check. After a left join, which count gives zero for authors without books?", "Pergunta rápida. Depois de um left join, que count dá zero para autores sem livros?"], ["Zero for authors without books:", "Zero para autores sem livros:"], ["COUNT(*)", "COUNT(b.id)"], ["COUNT(*)", "COUNT(b.id)"], 1, ["Count star counts the row itself, so it gives one. Count of a column skips nulls.", "O count asterisco conta a própria linha, por isso dá um. O count de uma coluna ignora os nulls."]),
    ],
    [
      T(["Apps have bugs. | Constraints keep bad data out anyway.", "As apps têm bugs. | As constraints mantêm os dados maus de fora na mesma."], ["CHECK constraints", "Constraints CHECK"]),
      C(["A check constraint is a rule the database enforces on every insert and update, no matter which app writes.", "Uma check constraint é uma regra que a base aplica em cada insert e update, seja qual for a app que escreve."], "ALTER TABLE products\n  ADD CONSTRAINT price_positive CHECK (price > 0);", [2]),
    ],
    [
      T(["Last step: speed. | Indexes make lookups fast.", "Último passo: velocidade. | Os índices tornam as buscas rápidas."], ["Indexes", "Índices"], ["and the foreign key trap", "e a armadilha das chaves estrangeiras"]),
      L(["What to say about indexes. | They make reads by that column fast. | They make writes a bit slower. | Postgres indexes primary keys, not foreign keys. | Check with explain analyze.", "O que dizer sobre índices. | Tornam rápidas as leituras por essa coluna. | Deixam as escritas um pouco mais lentas. | O Postgres indexa as chaves primárias, não as estrangeiras. | Confirma com explain analyze."], ["Faster reads on that column", "Slightly slower writes", "PKs indexed, FKs not", "Verify with `EXPLAIN ANALYZE`"], ["Leituras mais rápidas nessa coluna", "Escritas um pouco mais lentas", "PKs indexadas, FKs não", "Confirmar com `EXPLAIN ANALYZE`"]),
    ],
  ],

  report: [
    [
      T(["We'll grow one query into a full sales report. | Start with a filter.", "Vamos fazer crescer uma query até um relatório de vendas. | Começa com um filtro."], ["A sales report", "Um relatório de vendas"], ["step by step", "passo a passo"]),
      C(["Strings in SQL use single quotes. Double quotes are for column and table names.", "As strings em SQL usam plicas. As aspas duplas são para nomes de colunas e tabelas."], "SELECT id, name\nFROM users\nWHERE country = 'PT'\nORDER BY name;", [3]),
    ],
    [
      T(["An order's total lives in its items. | We need to aggregate.", "O total de um pedido vive nos itens. | Precisamos de agregar."], ["SUM + GROUP BY", "SUM + GROUP BY"]),
      C(["Group by collapses rows into one per group. Aggregates like sum, count and average work on each group. Every other selected column must be in the group by.", "O group by junta as linhas numa por grupo. Agregados como sum, count e average trabalham em cada grupo. Todas as outras colunas selecionadas têm de estar no group by."], "SELECT category, COUNT(*) AS products, AVG(price) AS avg_price\nFROM products\nGROUP BY category;", [1, 3]),
    ],
    [
      T(["Reports need names, not ids. | Add one more join.", "Os relatórios precisam de nomes, não de ids. | Junta mais um join."], ["Joining three tables", "Juntar três tabelas"]),
      F(["Follow the keys. | Orders point to users. | Order items point to orders. | Join along those arrows.", "Segue as chaves. | Os pedidos apontam para os utilizadores. | Os itens apontam para os pedidos. | Faz join ao longo dessas setas."], ["users", "orders", "order_items"], ["users", "orders", "order_items"]),
    ],
    [
      T(["Managers think in months. | date_trunc rounds dates down.", "Os gestores pensam em meses. | O date_trunc arredonda as datas para baixo."], ["Monthly buckets", "Agrupar por mês"]),
      C(["Date trunc month turns any day into the first of its month, so you can group by it. Count distinct avoids counting the same order twice after a join.", "O date trunc month transforma qualquer dia no primeiro do mês, para poderes agrupar. O count distinct evita contar o mesmo pedido duas vezes depois de um join."], "SELECT date_trunc('month', created_at)::date AS month,\n       COUNT(DISTINCT id) AS orders\nFROM orders\nGROUP BY month\nORDER BY month;", [1, 2]),
    ],
    [
      T(["Only the busy months, please. | Filtering groups needs HAVING.", "Só os meses com movimento, por favor. | Filtrar grupos precisa de HAVING."], ["WHERE vs HAVING", "WHERE vs HAVING"]),
      VS(["A very common interview question. | Where filters rows before grouping. | Having filters groups after.", "Uma pergunta muito comum em entrevistas. | O where filtra linhas antes de agrupar. | O having filtra grupos depois."], ["WHERE", ["Before GROUP BY", "Filters rows"]], ["HAVING", ["After GROUP BY", "Filters groups, can use COUNT/SUM"]], ["WHERE", ["Antes do GROUP BY", "Filtra linhas"]], ["HAVING", ["Depois do GROUP BY", "Filtra grupos, pode usar COUNT/SUM"]]),
    ],
    [
      T(["Complex queries get hard to read. | A CTE gives a step a name.", "Queries complexas ficam difíceis de ler. | Um CTE dá nome a um passo."], ["CTEs (WITH)", "CTEs (WITH)"], ["top customers", "melhores clientes"]),
      C(["With creates a named temporary result you can select from below. It reads top to bottom, like code. Interviewers like it for clarity.", "O with cria um resultado temporário com nome que podes usar em baixo. Lê-se de cima para baixo, como código. Os entrevistadores gostam pela clareza."], "WITH totals AS (\n  SELECT user_id, COUNT(*) AS n FROM orders GROUP BY user_id\n)\nSELECT u.name, t.n\nFROM totals t JOIN users u ON u.id = t.user_id\nORDER BY t.n DESC\nLIMIT 3;", [1, 4]),
    ],
    [
      T(["Rankings without losing rows. | Window functions.", "Rankings sem perder linhas. | Window functions."], ["RANK() OVER", "RANK() OVER"]),
      C(["A window function computes over a set of rows but keeps every row. Rank over order by gives positions, and ties share a rank.", "Uma window function calcula sobre um conjunto de linhas mas mantém todas as linhas. O rank over order by dá posições, e os empates partilham posição."], "SELECT name, price,\n       RANK() OVER (ORDER BY price DESC) AS position\nFROM products;", [2]),
      TF(["Window functions collapse rows like GROUP BY.", "As window functions juntam linhas como o GROUP BY."], false, ["They keep every row and add a computed column. Group by collapses.", "Mantêm todas as linhas e juntam uma coluna calculada. O group by é que junta."]),
    ],
  ],
};
