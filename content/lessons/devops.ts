import type { LessonDraftInput } from "@/lib/content/schema";

/** Semana 8 — PostgreSQL a fundo e DevOps para quem desenvolve (Docker, CI/CD, Kubernetes). */
export const lessons: LessonDraftInput[] = [
  {
    id: "lesson-postgres-advanced",
    kind: "lesson",
    topic: "postgres-advanced",
    title: "PostgreSQL beyond the basics",
    prompt: "Concurrency, isolation, JSONB, query plans, connections and safe migrations — what \"knows PostgreSQL\" means for a junior/mid.",
    difficulty: 2,
    estimatedMin: 9,
    tags: ["postgres"],
    body:
      "When a job ad says **PostgreSQL**, they expect more than SELECT and JOIN. The usual follow-ups:\n\n**Concurrency.** Postgres uses **MVCC**: every transaction sees a snapshot, so readers don't block writers. The default isolation is **READ COMMITTED**. A transaction alone doesn't stop races: two requests that read `stock = 1` and both write `0` sell twice. Fix it atomically:\n\n```sql\nUPDATE products SET stock = stock - 1\nWHERE id = $1 AND stock > 0;  -- check 1 row was updated\n```\n\nor lock the row with `SELECT … FOR UPDATE`. Lock rows in a consistent order to avoid **deadlocks**.\n\n**Performance.** Read plans with `EXPLAIN ANALYZE`: a `Seq Scan` on a big table with a selective filter means a missing index. Updates leave dead rows; **autovacuum** cleans them and `ANALYZE` refreshes statistics.\n\n**JSONB** stores flexible data and can be indexed with **GIN** — but fields you filter on all the time deserve real columns.\n\n**Connections.** Each connection is a process. Many Pods × big pools = `too many connections`. Use small pools and **PgBouncer**.\n\n**Migrations in production.** Old and new code run together during a rollout, so migrations must be backward compatible: `CREATE INDEX CONCURRENTLY`, **expand/contract** for renames, backfill in batches.\n\n**Safety.** Replicas copy mistakes too; you need **backups with point-in-time recovery** — and you need to test restores.",
    keyPoints: [
      "MVCC: snapshots, readers don't block writers; default READ COMMITTED",
      "Prevent races with atomic UPDATE … WHERE or SELECT … FOR UPDATE",
      "EXPLAIN ANALYZE → Seq Scan on a big table = missing index",
      "Small pools + PgBouncer; JSONB with GIN",
      "Backward-compatible migrations: CONCURRENTLY, expand/contract",
    ],
    pt: {
      title: "PostgreSQL além do básico",
      prompt: "Concorrência, isolamento, JSONB, planos de query, ligações e migrações seguras — o que \"sabe PostgreSQL\" quer dizer para um júnior/mid.",
      body:
        "Quando uma vaga diz **PostgreSQL**, esperam mais do que SELECT e JOIN. As perguntas habituais a seguir:\n\n**Concorrência.** O Postgres usa **MVCC**: cada transação vê uma fotografia, por isso quem lê não bloqueia quem escreve. O isolamento por omissão é **READ COMMITTED**. Uma transação sozinha não impede corridas: dois pedidos que leem `stock = 1` e escrevem os dois `0` vendem duas vezes. Corrija de forma atómica:\n\n```sql\nUPDATE products SET stock = stock - 1\nWHERE id = $1 AND stock > 0;  -- confirmar que atualizou 1 linha\n```\n\nou bloqueie a linha com `SELECT … FOR UPDATE`. Bloqueie as linhas sempre pela mesma ordem para evitar **deadlocks**.\n\n**Performance.** Leia os planos com `EXPLAIN ANALYZE`: um `Seq Scan` numa tabela grande com um filtro seletivo quer dizer que falta um índice. Os updates deixam linhas mortas; o **autovacuum** limpa-as e o `ANALYZE` atualiza as estatísticas.\n\n**JSONB** guarda dados flexíveis e pode ser indexado com **GIN** — mas campos que filtra a toda a hora merecem colunas próprias.\n\n**Ligações.** Cada ligação é um processo. Muitos Pods × pools grandes = `too many connections`. Use pools pequenos e o **PgBouncer**.\n\n**Migrações em produção.** Durante um rollout o código antigo e o novo correm juntos, por isso as migrações têm de ser compatíveis com a versão anterior: `CREATE INDEX CONCURRENTLY`, **expand/contract** para renomear, preencher em lotes.\n\n**Segurança.** As réplicas também copiam os erros; precisa de **backups com point-in-time recovery** — e de testar os restauros.",
      keyPoints: [
        "MVCC: fotografias, quem lê não bloqueia quem escreve; por omissão READ COMMITTED",
        "Evitar corridas com UPDATE … WHERE atómico ou SELECT … FOR UPDATE",
        "EXPLAIN ANALYZE → Seq Scan numa tabela grande = falta índice",
        "Pools pequenos + PgBouncer; JSONB com GIN",
        "Migrações compatíveis: CONCURRENTLY, expand/contract",
      ],
    },
  },
  {
    id: "lesson-docker",
    kind: "lesson",
    topic: "docker",
    title: "Docker for developers",
    prompt: "Images, containers, Dockerfiles, Compose — enough to talk about it confidently and write a good Dockerfile.",
    difficulty: 1,
    estimatedMin: 8,
    tags: ["docker", "devops"],
    body:
      "Docker packages your app **with its runtime and dependencies**, so it runs the same on your laptop, in CI and in production.\n\n- **Image**: a read-only template built from a **Dockerfile**, in cached **layers**.\n- **Container**: a running instance of an image. Disposable — data that must survive goes in a **volume** or an external database.\n- **vs a VM**: a container shares the host kernel, so it starts in seconds and uses less memory.\n\nA good Node Dockerfile:\n\n```dockerfile\nFROM node:22-slim AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci                 # cached until dependencies change\nCOPY . .\nRUN npm run build\n\nFROM node:22-slim\nWORKDIR /app\nCOPY --from=build /app/dist ./dist\nCOPY --from=build /app/node_modules ./node_modules\nUSER node\nCMD [\"node\", \"dist/server.js\"]\n```\n\nWhy: pinned version (no `latest`), dependencies before source (**layer cache**), **multi-stage** (small final image), **non-root** user, `RUN` at build vs `CMD` at start. Add a `.dockerignore` (`node_modules`, `.env`).\n\n**Never** put secrets in the image (`ENV API_KEY=…`): pass them at runtime.\n\n**Docker Compose** runs several containers together locally (API + Postgres). Inside a container, `localhost` is the container itself — connect to the service name, e.g. `db:5432`. `-p 8080:3000` maps host port 8080 to container port 3000.\n\nIn the pipeline: build the image once, tag it with the **commit SHA**, push to a **registry**, deploy that exact image everywhere.",
    keyPoints: [
      "Image = template; container = running instance; volumes for data",
      "Lighter than a VM: shares the host kernel",
      "Dockerfile: pin versions, deps before source, multi-stage, non-root",
      "No secrets in images; Compose service name instead of localhost",
      "Build once, tag with the commit SHA, deploy the same image",
    ],
    pt: {
      title: "Docker para quem programa",
      prompt: "Imagens, containers, Dockerfiles, Compose — o suficiente para falar com confiança e escrever um bom Dockerfile.",
      body:
        "O Docker empacota a sua app **com o runtime e as dependências**, para correr igual no portátil, no CI e em produção.\n\n- **Imagem**: um molde só de leitura construído a partir de um **Dockerfile**, em **camadas** com cache.\n- **Container**: uma instância a correr de uma imagem. Descartável — os dados que têm de sobreviver vão para um **volume** ou para uma base de dados externa.\n- **vs uma VM**: o container partilha o kernel do host, por isso arranca em segundos e gasta menos memória.\n\nUm bom Dockerfile de Node:\n\n```dockerfile\nFROM node:22-slim AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci                 # em cache até as dependências mudarem\nCOPY . .\nRUN npm run build\n\nFROM node:22-slim\nWORKDIR /app\nCOPY --from=build /app/dist ./dist\nCOPY --from=build /app/node_modules ./node_modules\nUSER node\nCMD [\"node\", \"dist/server.js\"]\n```\n\nPorquê: versão fixa (sem `latest`), dependências antes do código (**cache de camadas**), **multi-stage** (imagem final pequena), utilizador **não-root**, `RUN` no build vs `CMD` no arranque. Junte um `.dockerignore` (`node_modules`, `.env`).\n\n**Nunca** ponha segredos na imagem (`ENV API_KEY=…`): passe-os em runtime.\n\nO **Docker Compose** corre vários containers juntos localmente (API + Postgres). Dentro de um container, `localhost` é o próprio container — ligue ao nome do serviço, ex.: `db:5432`. `-p 8080:3000` liga a porta 8080 do host à 3000 do container.\n\nNo pipeline: construir a imagem uma vez, dar-lhe a tag do **SHA do commit**, enviar para um **registry** e fazer deploy dessa mesma imagem em todo o lado.",
      keyPoints: [
        "Imagem = molde; container = instância a correr; volumes para os dados",
        "Mais leve que uma VM: partilha o kernel do host",
        "Dockerfile: versões fixas, deps antes do código, multi-stage, não-root",
        "Sem segredos nas imagens; nome do serviço do Compose em vez de localhost",
        "Construir uma vez, tag com o SHA do commit, deploy da mesma imagem",
      ],
    },
  },
  {
    id: "lesson-ci-cd",
    kind: "lesson",
    topic: "ci-cd",
    title: "CI/CD pipelines",
    prompt: "From pull request to production: the stages, the rules and the release strategies you'll be asked about.",
    difficulty: 2,
    estimatedMin: 8,
    tags: ["ci-cd", "devops"],
    body:
      "**CI (continuous integration)**: every change is merged often and automatically built and tested. **Continuous delivery**: main is always releasable (deploy with a button). **Continuous deployment**: every green change goes to production automatically.\n\nA typical pipeline (GitHub Actions, GitLab CI…):\n1. On every **pull request**: install (with cache) → lint + type-check → unit and integration tests. Red = can't merge.\n2. On merge to **main**: build the Docker image **once**, tag it with the commit SHA, push to the registry.\n3. Deploy to **staging**, run **migrations** (backward compatible!) and smoke tests.\n4. **Promote the same image** to production (automatic or with approval).\n5. Watch error rate and latency; **roll back** fast if needed.\n\n```yaml\non: { pull_request: {}, push: { branches: [main] } }\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with: { node-version: 22, cache: npm }\n      - run: npm ci && npm run lint && npm test\n```\n\nRules: **secrets** live in the CI secret store (`${{ secrets.X }}`), never in YAML. Fix **flaky tests** — they kill trust in CI.\n\nRelease strategies:\n- **Rolling update**: replace instances gradually (Kubernetes default).\n- **Blue-green**: two environments, switch traffic, instant rollback.\n- **Canary**: a small % of traffic first, increase while metrics are healthy.\n- **Feature flags**: deploy code dark, release to users separately.",
    keyPoints: [
      "CI = build + test every change; delivery vs deployment",
      "PR checks → build one image (SHA) → staging + migrations → promote",
      "Secrets in the secret store; fix flaky tests",
      "Rolling, blue-green, canary, feature flags",
      "Restore service first: roll back, then debug",
    ],
    pt: {
      title: "Pipelines de CI/CD",
      prompt: "Do pull request à produção: as fases, as regras e as estratégias de lançamento sobre as quais lhe vão perguntar.",
      body:
        "**CI (integração contínua)**: cada mudança é integrada com frequência e construída e testada automaticamente. **Entrega contínua**: a main está sempre pronta a lançar (deploy num botão). **Deploy contínuo**: cada mudança verde vai para produção sozinha.\n\nUm pipeline típico (GitHub Actions, GitLab CI…):\n1. Em cada **pull request**: instalar (com cache) → lint + type-check → testes unitários e de integração. Vermelho = não pode entrar.\n2. No merge para a **main**: construir a imagem Docker **uma vez**, com a tag do SHA do commit, e enviar para o registry.\n3. Deploy em **staging**, correr as **migrações** (compatíveis com a versão anterior!) e smoke tests.\n4. **Promover a mesma imagem** para produção (automático ou com aprovação).\n5. Observar a taxa de erros e a latência; **rollback** rápido se for preciso.\n\n```yaml\non: { pull_request: {}, push: { branches: [main] } }\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with: { node-version: 22, cache: npm }\n      - run: npm ci && npm run lint && npm test\n```\n\nRegras: os **segredos** ficam no cofre de segredos do CI (`${{ secrets.X }}`), nunca no YAML. Corrija os **testes instáveis** — matam a confiança no CI.\n\nEstratégias de lançamento:\n- **Rolling update**: substituir instâncias aos poucos (o padrão do Kubernetes).\n- **Blue-green**: dois ambientes, mudar o tráfego, rollback instantâneo.\n- **Canary**: uma pequena % do tráfego primeiro, aumentar enquanto as métricas estão bem.\n- **Feature flags**: fazer deploy do código escondido e lançar para os utilizadores à parte.",
      keyPoints: [
        "CI = construir + testar cada mudança; delivery vs deployment",
        "Verificações no PR → uma imagem (SHA) → staging + migrações → promover",
        "Segredos no cofre de segredos; corrigir testes instáveis",
        "Rolling, blue-green, canary, feature flags",
        "Primeiro repor o serviço: rollback, depois depurar",
      ],
    },
  },
  {
    id: "lesson-kubernetes",
    kind: "lesson",
    topic: "kubernetes",
    title: "Kubernetes for developers",
    prompt: "The objects you'll use, how a deploy works, and how to debug a broken Pod — the junior/mid level.",
    difficulty: 2,
    estimatedMin: 9,
    tags: ["kubernetes", "devops"],
    body:
      "Kubernetes runs containers on a cluster and keeps them in the **desired state** you declare in YAML.\n\nThe objects a developer meets:\n- **Pod**: one (or a few) containers. Disposable, new IP each time.\n- **Deployment**: image + number of replicas; replaces dead Pods, does **rolling updates** and keeps revision history.\n- **Service**: stable name + load balancing to the Pods with matching labels (`http://api` inside the cluster).\n- **Ingress**: routes external HTTP(S) by host/path to Services, with TLS.\n- **ConfigMap / Secret**: configuration and sensitive values injected as env vars. Secrets are only base64 by default — protect them.\n- **Namespace**: groups resources (per team or environment).\n- **HPA**: adds/removes Pods based on CPU or other metrics.\n\nA deploy: the pipeline sets a new image tag on the Deployment → new Pods start → when the **readiness probe** passes they get traffic → old Pods are removed. The **liveness probe** restarts a stuck container. Set **requests/limits** (memory over the limit → `OOMKilled`).\n\nDebugging:\n```\nkubectl get pods -n prod\nkubectl describe pod api-7d9…     # events, exit code, probes\nkubectl logs api-7d9… --previous  # why the last run crashed\nkubectl rollout status deployment/api\nkubectl rollout undo deployment/api\n```\n- `CrashLoopBackOff`: the app starts and exits — missing env/secret, DB unreachable, wrong command, OOM.\n- `ImagePullBackOff`: wrong image name/tag or registry credentials.\n- `Pending`: not enough resources on the nodes.",
    keyPoints: [
      "Deployment (replicas, rolling update) → Pods; Service + Ingress for traffic",
      "ConfigMap for config, Secret for sensitive values (base64 ≠ encryption)",
      "Readiness = ready for traffic; liveness = restart if stuck",
      "Debug: get → describe → logs --previous → rollout undo",
      "CrashLoopBackOff vs ImagePullBackOff vs OOMKilled",
    ],
    pt: {
      title: "Kubernetes para quem programa",
      prompt: "Os objetos que vai usar, como funciona um deploy e como depurar um Pod partido — o nível júnior/mid.",
      body:
        "O Kubernetes corre containers num cluster e mantém-nos no **estado desejado** que declara em YAML.\n\nOs objetos que um developer encontra:\n- **Pod**: um (ou poucos) containers. Descartável, IP novo de cada vez.\n- **Deployment**: imagem + número de réplicas; substitui os Pods que morrem, faz **rolling updates** e guarda o histórico de revisões.\n- **Service**: nome estável + distribuição da carga pelos Pods com as labels certas (`http://api` dentro do cluster).\n- **Ingress**: encaminha o HTTP(S) de fora, por host/path, para os Services, com TLS.\n- **ConfigMap / Secret**: configuração e valores sensíveis injetados como variáveis de ambiente. Os Secrets por omissão só estão em base64 — proteja-os.\n- **Namespace**: agrupa recursos (por equipa ou ambiente).\n- **HPA**: junta/retira Pods com base na CPU ou noutras métricas.\n\nUm deploy: o pipeline põe uma tag de imagem nova no Deployment → arrancam Pods novos → quando a **readiness probe** passa recebem tráfego → os Pods antigos são removidos. A **liveness probe** reinicia um container encravado. Defina **requests/limits** (memória acima do limite → `OOMKilled`).\n\nDepurar:\n```\nkubectl get pods -n prod\nkubectl describe pod api-7d9…     # eventos, exit code, probes\nkubectl logs api-7d9… --previous  # porque é que a última execução rebentou\nkubectl rollout status deployment/api\nkubectl rollout undo deployment/api\n```\n- `CrashLoopBackOff`: a app arranca e sai — env/secret em falta, BD inacessível, comando errado, OOM.\n- `ImagePullBackOff`: nome/tag da imagem errado ou credenciais do registry.\n- `Pending`: não há recursos suficientes nos nós.",
      keyPoints: [
        "Deployment (réplicas, rolling update) → Pods; Service + Ingress para o tráfego",
        "ConfigMap para config, Secret para valores sensíveis (base64 ≠ encriptação)",
        "Readiness = pronto para tráfego; liveness = reiniciar se encravar",
        "Depurar: get → describe → logs --previous → rollout undo",
        "CrashLoopBackOff vs ImagePullBackOff vs OOMKilled",
      ],
    },
  },
];
