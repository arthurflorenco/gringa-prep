import type { ReelSceneInput } from "@/lib/content/schema";

/** Reels de PostgreSQL a fundo e DevOps (Docker, CI/CD, Kubernetes). */
export const reels: Record<string, ReelSceneInput[]> = {
  "lesson-postgres-advanced": [
    {
      type: "title",
      say: "The job says PostgreSQL. | So they'll ask about concurrency, query plans and safe migrations.",
      headline: "PostgreSQL beyond SELECT",
      sub: "What mid-level questions look like",
      pt: {
        say: "A vaga diz PostgreSQL. | Então vão perguntar sobre concorrência, planos de query e migrações seguras.",
        headline: "PostgreSQL além do SELECT",
        sub: "Como são as perguntas de nível mid",
      },
    },
    {
      type: "code",
      say: "Two buyers, one item left. Reading the stock in Node and writing it back sells it twice. | Do it in one atomic update, and check that one row changed.",
      code: "-- race: read in Node, write back\nSELECT stock FROM products WHERE id = 1;\nUPDATE products SET stock = 0 WHERE id = 1;\n\n-- safe: one atomic statement\nUPDATE products SET stock = stock - 1\nWHERE id = 1 AND stock > 0;",
      highlight: [6, 7],
      pt: { say: "Dois compradores, um artigo. Ler o stock no Node e escrevê-lo de volta vende duas vezes. | Faça num único update atómico, e confirme que mudou uma linha." },
    },
    {
      type: "list",
      say: "Four things to say about Postgres. | MVCC, so readers don't block writers. | Read committed is the default. | Explain analyze shows the real plan. | And PgBouncer when there are too many connections.",
      items: ["MVCC — snapshots, readers don't block writers", "Default isolation: READ COMMITTED", "EXPLAIN ANALYZE — Seq Scan = missing index?", "Small pools + PgBouncer"],
      pt: {
        say: "Quatro coisas para dizer sobre o Postgres. | MVCC, quem lê não bloqueia quem escreve. | Read committed é o padrão. | O explain analyze mostra o plano real. | E o PgBouncer quando há ligações a mais.",
        items: ["MVCC — fotografias, quem lê não bloqueia quem escreve", "Isolamento por omissão: READ COMMITTED", "EXPLAIN ANALYZE — Seq Scan = falta índice?", "Pools pequenos + PgBouncer"],
      },
    },
    {
      type: "order",
      say: "Your turn. Put the expand and contract steps for renaming a column in order.",
      question: "Rename a column with zero downtime:",
      items: ["Add the new column", "Write to both columns", "Backfill old rows in batches", "Switch reads to the new column", "Drop the old column in a later deploy"],
      why: "Old and new code run together during a rollout, so every step must work with both versions.",
      pt: {
        say: "Sua vez. Ponha na ordem os passos de expand e contract para renomear uma coluna.",
        question: "Renomear uma coluna sem downtime:",
        items: ["Adicionar a coluna nova", "Escrever nas duas colunas", "Preencher as linhas antigas em lotes", "Passar as leituras para a coluna nova", "Apagar a coluna antiga num deploy seguinte"],
        why: "Durante um rollout o código antigo e o novo correm juntos, por isso cada passo tem de funcionar com as duas versões.",
      },
    },
    {
      type: "quiz",
      say: "Quick check. You need an index on a table with fifty million rows in production. What do you run?",
      question: "Index a huge table in production:",
      options: ["CREATE INDEX", "CREATE INDEX CONCURRENTLY", "DROP TABLE, then recreate it"],
      answerIndex: 1,
      why: "A plain CREATE INDEX blocks writes while it builds. CONCURRENTLY doesn't, but it can't run inside a transaction.",
      pt: {
        say: "Pergunta rápida. Precisa de um índice numa tabela com cinquenta milhões de linhas em produção. O que corre?",
        question: "Indexar uma tabela enorme em produção:",
        options: ["CREATE INDEX", "CREATE INDEX CONCURRENTLY", "DROP TABLE e criar de novo"],
        why: "Um CREATE INDEX simples bloqueia as escritas enquanto constrói. O CONCURRENTLY não, mas não pode correr dentro de uma transação.",
      },
    },
    {
      type: "truefalse",
      say: "True or false?",
      statement: "A read replica protects you if someone runs DELETE without a WHERE.",
      answer: false,
      why: "The replica copies the delete too. You need backups with point-in-time recovery, and you need to test restores.",
      pt: {
        say: "Verdadeiro ou falso?",
        statement: "Uma réplica de leitura protege-o se alguém correr um DELETE sem WHERE.",
        why: "A réplica também copia o delete. Precisa de backups com point-in-time recovery, e de testar os restauros.",
      },
    },
  ],

  "lesson-docker": [
    {
      type: "title",
      say: "It works on my machine. | Docker exists so that sentence stops mattering.",
      headline: "Docker in 3 minutes",
      sub: "Images, containers, Dockerfiles",
      pt: {
        say: "Na minha máquina funciona. | O Docker existe para essa frase deixar de importar.",
        headline: "Docker em 3 minutos",
        sub: "Imagens, containers, Dockerfiles",
      },
    },
    {
      type: "compare",
      say: "Two words interviewers love. | The image is the template. | The container is the running instance.",
      left: { label: "Image", items: ["Read-only template", "Built from a Dockerfile", "Stored in a registry"] },
      right: { label: "Container", items: ["Running instance", "Disposable", "Data goes in volumes"] },
      pt: {
        say: "Duas palavras que os entrevistadores adoram. | A imagem é o molde. | O container é a instância a correr.",
        left: { label: "Imagem", items: ["Molde só de leitura", "Construída de um Dockerfile", "Guardada num registry"] },
        right: { label: "Container", items: ["Instância a correr", "Descartável", "Dados vão para volumes"] },
      },
    },
    {
      type: "code",
      say: "A good Dockerfile. Copy the package files and install first, so that layer stays cached. | Then a slim final stage, running as a normal user.",
      code: "FROM node:22-slim AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM node:22-slim\nCOPY --from=build /app/dist ./dist\nUSER node\nCMD [\"node\", \"dist/server.js\"]",
      highlight: [3, 4, 8, 10],
      pt: { say: "Um bom Dockerfile. Copie os ficheiros de pacotes e instale primeiro, para essa camada ficar em cache. | Depois um estágio final pequeno, a correr com um utilizador normal." },
    },
    {
      type: "fill",
      say: "Fill the gap. Inside the API container, what host reaches the Postgres service called db?",
      question: "docker-compose: the API connects to…",
      code: "DATABASE_URL=postgres://app:secret@___:5432/app",
      choices: ["localhost", "db", "127.0.0.1"],
      answerIndex: 1,
      why: "Inside a container, localhost is the container itself. Compose gives each service a hostname: its name.",
      pt: {
        say: "Complete. Dentro do container da API, que host chega ao serviço de Postgres chamado db?",
        question: "docker-compose: a API liga a…",
        why: "Dentro de um container, localhost é o próprio container. O Compose dá a cada serviço um hostname: o seu nome.",
      },
    },
    {
      type: "quiz",
      say: "Quick check. A teammate put the Stripe key in the Dockerfile with ENV. What's wrong?",
      question: "ENV STRIPE_KEY=sk_live_… in the Dockerfile",
      options: ["Nothing, ENV is encrypted", "The secret is baked into the image for anyone who can pull it", "ENV only works in Compose"],
      answerIndex: 1,
      why: "Images get pushed and shared. Secrets come from the environment at runtime, and a leaked key must be rotated.",
      pt: {
        say: "Pergunta rápida. Um colega pôs a chave do Stripe no Dockerfile com ENV. O que está errado?",
        question: "ENV STRIPE_KEY=sk_live_… no Dockerfile",
        options: ["Nada, o ENV é encriptado", "O segredo fica gravado na imagem para quem a puder descarregar", "O ENV só funciona no Compose"],
        why: "As imagens são enviadas e partilhadas. Os segredos vêm do ambiente em runtime, e uma chave que vazou tem de ser trocada.",
      },
    },
    {
      type: "truefalse",
      say: "True or false?",
      statement: "Containers are lighter than virtual machines because they share the host's kernel.",
      answer: true,
      why: "A VM boots a whole guest operating system. A container is an isolated process, so it starts in seconds.",
      pt: {
        say: "Verdadeiro ou falso?",
        statement: "Os containers são mais leves que as máquinas virtuais porque partilham o kernel do host.",
        why: "Uma VM arranca um sistema operativo inteiro. Um container é um processo isolado, por isso arranca em segundos.",
      },
    },
  ],

  "lesson-ci-cd": [
    {
      type: "title",
      say: "Every company you'll interview with has a pipeline. | They want to know you can explain it.",
      headline: "CI/CD pipelines",
      sub: "From pull request to production",
      pt: {
        say: "Todas as empresas onde vai a entrevistas têm um pipeline. | Querem saber se o consegue explicar.",
        headline: "Pipelines de CI/CD",
        sub: "Do pull request à produção",
      },
    },
    {
      type: "flow",
      say: "Here's the flow. | Checks on every pull request. | Build one image, tagged with the commit. | Deploy to staging and run migrations. | Promote the same image to production. | Watch, and roll back if needed.",
      steps: ["PR: lint, types, tests", "Build image (SHA)", "Staging + migrations", "Promote to prod", "Monitor / roll back"],
      pt: {
        say: "Este é o fluxo. | Verificações em cada pull request. | Construir uma imagem, com a tag do commit. | Deploy em staging e correr as migrações. | Promover a mesma imagem para produção. | Observar, e fazer rollback se for preciso.",
        steps: ["PR: lint, tipos, testes", "Construir imagem (SHA)", "Staging + migrações", "Promover para prod", "Monitorizar / rollback"],
      },
    },
    {
      type: "compare",
      say: "Two release strategies. | Blue-green switches all traffic between two environments. | Canary sends a small slice of traffic first.",
      left: { label: "Blue-green", items: ["Two identical environments", "Switch all traffic at once", "Instant rollback"] },
      right: { label: "Canary", items: ["Small % of real traffic", "Grow while metrics are healthy", "Limits the blast radius"] },
      pt: {
        say: "Duas estratégias de lançamento. | O blue-green muda todo o tráfego entre dois ambientes. | O canary manda primeiro uma pequena fatia do tráfego.",
        left: { label: "Blue-green", items: ["Dois ambientes iguais", "Muda o tráfego todo de uma vez", "Rollback instantâneo"] },
        right: { label: "Canary", items: ["Pequena % do tráfego real", "Aumenta enquanto as métricas estão bem", "Limita o estrago"] },
      },
    },
    {
      type: "order",
      say: "Put the pipeline steps in order.",
      question: "A pipeline after merging to main:",
      items: ["Lint and tests", "Build the Docker image", "Push to the registry", "Deploy to staging", "Deploy to production"],
      why: "Cheap checks first, build one artifact, then promote that same artifact through the environments.",
      pt: {
        say: "Ponha os passos do pipeline na ordem.",
        question: "Um pipeline depois do merge na main:",
        items: ["Lint e testes", "Construir a imagem Docker", "Enviar para o registry", "Deploy em staging", "Deploy em produção"],
        why: "Verificações baratas primeiro, construir um artefacto, e depois promover esse mesmo artefacto pelos ambientes.",
      },
    },
    {
      type: "quiz",
      say: "Quick check. Production breaks right after a deploy. What do you do first?",
      question: "Production broke after the deploy:",
      options: ["Hotfix directly on the server", "Roll back to the previous image, then investigate", "Wait for more user reports"],
      answerIndex: 1,
      why: "Restore service first, debug second. Immutable image tags make the rollback one command.",
      pt: {
        say: "Pergunta rápida. Produção parte logo a seguir a um deploy. O que faz primeiro?",
        question: "Produção partiu depois do deploy:",
        options: ["Hotfix direto no servidor", "Rollback para a imagem anterior, depois investigar", "Esperar mais relatos dos utilizadores"],
        why: "Primeiro repor o serviço, depois depurar. Tags de imagem imutáveis tornam o rollback um só comando.",
      },
    },
    {
      type: "truefalse",
      say: "True or false?",
      statement: "If the repository is private, it's fine to keep the deploy password in the workflow YAML.",
      answer: false,
      why: "Private repos still leak through forks, laptops and old accounts. Use the CI secret store, ideally with short-lived credentials.",
      pt: {
        say: "Verdadeiro ou falso?",
        statement: "Se o repositório é privado, não faz mal guardar a password de deploy no YAML do workflow.",
        why: "Repositórios privados também vazam, por forks, portáteis e contas antigas. Use o cofre de segredos do CI, idealmente com credenciais de curta duração.",
      },
    },
  ],

  "lesson-kubernetes": [
    {
      type: "title",
      say: "Kubernetes sounds scary. | As a developer, you need about six objects and five commands.",
      headline: "Kubernetes for developers",
      sub: "Objects, deploys, debugging",
      pt: {
        say: "Kubernetes parece assustador. | Como developer, precisa de uns seis objetos e cinco comandos.",
        headline: "Kubernetes para quem programa",
        sub: "Objetos, deploys, depuração",
      },
    },
    {
      type: "visual",
      kind: "request",
      say: "Follow a request. | It enters through the Ingress, | goes to the Service, | which picks one of the Pods, | managed by a Deployment.",
      labels: ["Browser", "Ingress", "Service", "Pod"],
      pt: {
        say: "Siga um pedido. | Entra pelo Ingress, | vai para o Service, | que escolhe um dos Pods, | geridos por um Deployment.",
        labels: ["Browser", "Ingress", "Service", "Pod"],
      },
    },
    {
      type: "reveal",
      say: "Flip the cards to see what each object does.",
      cards: [
        { front: "Deployment", back: "Image + replicas, rolling updates, replaces dead Pods" },
        { front: "Service", back: "Stable name, load-balances to Pods" },
        { front: "ConfigMap / Secret", back: "Config and sensitive values as env vars" },
        { front: "Readiness probe", back: "No traffic until the Pod is ready" },
      ],
      why: "Deployment runs it, Service finds it, ConfigMap and Secret configure it, probes keep deploys safe.",
      pt: {
        say: "Vire as cartas para ver o que faz cada objeto.",
        cards: [
          { front: "Deployment", back: "Imagem + réplicas, rolling updates, substitui Pods mortos" },
          { front: "Service", back: "Nome estável, distribui a carga pelos Pods" },
          { front: "ConfigMap / Secret", back: "Configuração e valores sensíveis como env vars" },
          { front: "Readiness probe", back: "Sem tráfego até o Pod estar pronto" },
        ],
        why: "O Deployment corre, o Service encontra, o ConfigMap e o Secret configuram, as probes tornam os deploys seguros.",
      },
    },
    {
      type: "code",
      say: "A Pod is in crash loop back off. Describe shows events and the exit code. | Logs with previous shows why the last run crashed. If users are affected, roll back.",
      code: "kubectl get pods -n prod\nkubectl describe pod api-7d9f\nkubectl logs api-7d9f --previous\nkubectl rollout undo deployment/api",
      highlight: [2, 3],
      pt: { say: "Um Pod está em crash loop back off. O describe mostra os eventos e o exit code. | O logs com previous mostra porque é que a última execução rebentou. Se os utilizadores sofrem, faça rollback." },
    },
    {
      type: "quiz",
      say: "Quick check. A Pod restarts with the reason OOMKilled. What happened?",
      question: "Reason: OOMKilled",
      options: ["The image couldn't be pulled", "It used more memory than its limit", "The readiness probe failed"],
      answerIndex: 1,
      why: "Over the memory limit, the container is killed. Look for a leak or set realistic requests and limits.",
      pt: {
        say: "Pergunta rápida. Um Pod reinicia com o motivo OOMKilled. O que aconteceu?",
        question: "Motivo: OOMKilled",
        options: ["Não se conseguiu descarregar a imagem", "Usou mais memória do que o limite", "A readiness probe falhou"],
        why: "Acima do limite de memória, o container é morto. Procure uma fuga ou defina requests e limits realistas.",
      },
    },
    {
      type: "truefalse",
      say: "True or false?",
      statement: "Kubernetes Secrets are strongly encrypted by default, so they're safe to commit to Git.",
      answer: false,
      why: "By default they're only base64 encoded. Restrict access, enable encryption at rest, or use an external secret manager.",
      pt: {
        say: "Verdadeiro ou falso?",
        statement: "Os Secrets do Kubernetes são fortemente encriptados por omissão, por isso podem ir para o Git.",
        why: "Por omissão só estão em base64. Limite o acesso, ative a encriptação em repouso, ou use um gestor de segredos externo.",
      },
    },
  ],
};
