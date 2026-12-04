import type { Topic } from "@/lib/content/schema";

/**
 * Trilha "do zero ao nível de entrevista" — 8 semanas.
 * A ordem dentro de cada semana é a ordem das aulas.
 * Para contribuir: adicione um tema aqui e crie aulas/exercícios em content/.
 */
export const topics: Topic[] = [
  // Semana 1 — Como a web funciona, HTML, CSS, terminal e Git
  { slug: "web-basics", name: "How the web works", namePt: "Como a web funciona", area: "fundamentals", interviewWeight: 2, week: 1 },
  { slug: "html", name: "HTML: page structure", namePt: "HTML: estrutura de uma página", area: "fundamentals", interviewWeight: 2, week: 1 },
  { slug: "css-basics", name: "CSS basics: selectors, box model, flexbox", namePt: "CSS básico: seletores, box model, flexbox", area: "fundamentals", interviewWeight: 2, week: 1 },
  { slug: "terminal-git", name: "Terminal and Git basics", namePt: "Terminal e Git básico", area: "fundamentals", interviewWeight: 2, week: 1 },
  { slug: "pitch", name: "Your pitch and your projects", namePt: "Pitch pessoal e dos projetos", area: "career", interviewWeight: 3, week: 1 },
  { slug: "behavioral-star", name: "Behavioral questions (STAR)", namePt: "Perguntas comportamentais (STAR)", area: "career", interviewWeight: 3, week: 1 },

  // Semana 2 — JavaScript do zero
  { slug: "js-basics", name: "JavaScript: variables, types and operators", namePt: "JavaScript: variáveis, tipos e operadores", area: "fundamentals", interviewWeight: 3, week: 2 },
  { slug: "js-control-flow", name: "JavaScript: if, else and loops", namePt: "JavaScript: if, else e loops", area: "fundamentals", interviewWeight: 3, week: 2 },
  { slug: "js-functions", name: "JavaScript: functions", namePt: "JavaScript: funções", area: "fundamentals", interviewWeight: 3, week: 2 },

  // Semana 3 — Arrays, objetos, DOM
  { slug: "js-data-structures", name: "JavaScript: arrays, objects and immutability", namePt: "JavaScript: arrays, objetos e imutabilidade", area: "frontend", interviewWeight: 3, week: 3 },
  { slug: "js-closures-scope", name: "JavaScript: scope, closures and this", namePt: "JavaScript: escopo, closures e this", area: "frontend", interviewWeight: 3, week: 3 },
  { slug: "dom-events", name: "DOM and events", namePt: "DOM e eventos", area: "frontend", interviewWeight: 2, week: 3 },

  // Semana 4 — Assíncrono e HTTP
  { slug: "js-event-loop", name: "Async JavaScript: promises, async/await, event loop", namePt: "JavaScript assíncrono: promises, async/await, event loop", area: "frontend", interviewWeight: 3, week: 4 },
  { slug: "rest-http", name: "HTTP, REST APIs and status codes", namePt: "HTTP, APIs REST e códigos de status", area: "backend", interviewWeight: 3, week: 4 },
  { slug: "node-api", name: "Node.js: building an API (routes, middleware, validation)", namePt: "Node.js: criar uma API (rotas, middleware, validação)", area: "backend", interviewWeight: 3, week: 4 },

  // Semana 5 — TypeScript e React
  { slug: "typescript", name: "TypeScript basics", namePt: "TypeScript básico", area: "frontend", interviewWeight: 3, week: 5 },
  { slug: "react-hooks", name: "React: components, props, state and hooks", namePt: "React: componentes, props, state e hooks", area: "frontend", interviewWeight: 3, week: 5 },

  // Semana 6 — Next.js e layout
  { slug: "nextjs-rendering", name: "Next.js: server vs client, SSR and SSG", namePt: "Next.js: server vs client, SSR e SSG", area: "frontend", interviewWeight: 3, week: 6 },
  { slug: "angular", name: "Angular for React developers", namePt: "Angular para quem vem de React", area: "frontend", interviewWeight: 2, week: 6 },
  { slug: "css-layout", name: "Tailwind and responsive layout", namePt: "Tailwind e layout responsivo", area: "frontend", interviewWeight: 2, week: 6 },

  // Semana 7 — Dados, back-end e segurança
  { slug: "sql-joins", name: "SQL basics and joins", namePt: "SQL básico e joins", area: "backend", interviewWeight: 3, week: 7 },
  { slug: "sql-transactions", name: "SQL: keys, constraints and transactions (ACID)", namePt: "SQL: chaves, constraints e transações (ACID)", area: "backend", interviewWeight: 3, week: 7 },
  { slug: "data-modeling", name: "Data modeling (1:N, N:N)", namePt: "Modelagem de dados (1:N, N:N)", area: "backend", interviewWeight: 3, week: 7 },
  { slug: "authn-authz", name: "Authentication vs authorization", namePt: "Autenticação vs autorização", area: "security", interviewWeight: 3, week: 7 },
  { slug: "rls", name: "Row Level Security (Postgres/Supabase)", namePt: "Row Level Security (Postgres/Supabase)", area: "security", interviewWeight: 3, week: 7 },
  { slug: "web-security", name: "Web security (OWASP, tokens, secrets)", namePt: "Segurança web (OWASP, tokens, segredos)", area: "security", interviewWeight: 2, week: 7 },
  { slug: "db-indexes", name: "Indexes, pagination and EXPLAIN", namePt: "Índices, paginação e EXPLAIN", area: "backend", interviewWeight: 3, week: 7 },
  { slug: "python-basics", name: "Python for JS/TS developers", namePt: "Python para quem vem de JS/TS", area: "backend", interviewWeight: 3, week: 7 },
  { slug: "java-basics", name: "Java and Spring for TS developers", namePt: "Java e Spring para quem vem de TS", area: "backend", interviewWeight: 2, week: 7 },
  { slug: "python-backend", name: "Python back-end: FastAPI, Pydantic, async, pytest", namePt: "Back-end em Python: FastAPI, Pydantic, async, pytest", area: "backend", interviewWeight: 2, week: 7 },

  // Semana 8 — Qualidade, arquitetura e IA
  { slug: "testing", name: "Testing (unit, integration, e2e)", namePt: "Testes (unitário, integração, e2e)", area: "quality", interviewWeight: 3, week: 8 },
  { slug: "git-ci", name: "Pull requests and CI/CD", namePt: "Pull requests e CI/CD", area: "quality", interviewWeight: 2, week: 8 },
  { slug: "web-performance", name: "Web performance and accessibility", namePt: "Performance e acessibilidade web", area: "frontend", interviewWeight: 2, week: 8 },
  { slug: "tradeoffs", name: "Technical decisions and trade-offs", namePt: "Decisões técnicas e trade-offs", area: "architecture", interviewWeight: 3, week: 8 },
  { slug: "soft-delete-audit", name: "Soft delete and audit logs", namePt: "Soft delete e log de auditoria", area: "architecture", interviewWeight: 3, week: 8 },
  { slug: "ai-safety", name: "AI in development: reviewing generated code", namePt: "IA no desenvolvimento: rever código gerado", area: "ai", interviewWeight: 3, week: 8 },
  { slug: "ai-llm-basics", name: "LLMs in a product: tokens, context, hallucination, cost", namePt: "LLMs no produto: tokens, contexto, alucinação, custo", area: "ai", interviewWeight: 3, week: 8 },
  { slug: "ai-rag", name: "RAG: embeddings and vector search", namePt: "RAG: embeddings e busca vetorial", area: "ai", interviewWeight: 3, week: 8 },
  { slug: "ai-product", name: "Building AI features: prompts, tools, evals, guardrails", namePt: "Construir features de IA: prompts, tools, evals, guardrails", area: "ai", interviewWeight: 3, week: 8 },
  { slug: "postgres-advanced", name: "PostgreSQL in depth: MVCC, isolation, JSONB, migrations", namePt: "PostgreSQL a fundo: MVCC, isolamento, JSONB, migrações", area: "backend", interviewWeight: 3, week: 8 },
  { slug: "docker", name: "Docker: images, containers and Dockerfiles", namePt: "Docker: imagens, containers e Dockerfile", area: "devops", interviewWeight: 3, week: 8 },
  { slug: "ci-cd", name: "CI/CD: pipelines, GitHub Actions and deploys", namePt: "CI/CD: pipelines, GitHub Actions e deploy", area: "devops", interviewWeight: 3, week: 8 },
  { slug: "kubernetes", name: "Kubernetes: pods, deployments, services and debugging", namePt: "Kubernetes: pods, deployments, services e debug", area: "devops", interviewWeight: 3, week: 8 },
  { slug: "data-pipelines", name: "Data pipelines: Kedro, ETL and idempotent loads", namePt: "Pipelines de dados: Kedro, ETL e cargas idempotentes", area: "backend", interviewWeight: 2, week: 8 },
];
