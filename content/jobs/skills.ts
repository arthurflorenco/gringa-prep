import type { Skill } from "@/lib/jobs/schema";

/**
 * Catálogo de skills que a aba "Vagas" procura numa descrição de vaga (EN e PT).
 * `topics` vazio = a app ainda não tem conteúdo para isso (aparece como "estudar à parte").
 */
export const SKILLS: Skill[] = [
  { id: "postgres", label: "PostgreSQL", labelPt: "PostgreSQL", patterns: ["postgres(ql)?", "\\bpsql\\b", "pgsql", "supabase"], topics: ["postgres-advanced", "sql-transactions", "db-indexes", "sql-joins", "data-modeling", "rls"] },
  { id: "sql", label: "SQL / databases", labelPt: "SQL / bases de dados", patterns: ["\\bsql\\b", "mysql", "mariadb", "sql server", "oracle", "bases? de dados", "databases?", "rdbms", "relacion"], topics: ["sql-joins", "data-modeling", "db-indexes", "sql-transactions"] },
  { id: "cicd", label: "CI/CD", labelPt: "CI/CD", patterns: ["ci\\s*/\\s*cd", "continuous (integration|delivery|deployment)", "integra[çc][ãa]o cont[íi]nua", "pipelines?", "github actions", "gitlab( ci)?", "jenkins", "azure devops", "argo ?cd"], topics: ["ci-cd", "git-ci", "testing"] },
  { id: "kubernetes", label: "Kubernetes", labelPt: "Kubernetes", patterns: ["kubernetes", "\\bk8s\\b", "\\bhelm\\b", "openshift", "\\b(aks|eks|gke)\\b"], topics: ["kubernetes", "docker", "ci-cd"] },
  { id: "docker", label: "Docker / containers", labelPt: "Docker / containers", patterns: ["docker", "containers?", "contentores?", "podman"], topics: ["docker"] },
  { id: "cloud", label: "Cloud (AWS/Azure/GCP)", labelPt: "Cloud (AWS/Azure/GCP)", patterns: ["\\baws\\b", "amazon web services", "azure", "\\bgcp\\b", "google cloud", "\\bcloud\\b"], topics: ["docker", "ci-cd", "kubernetes"] },
  { id: "javascript", label: "JavaScript", labelPt: "JavaScript", patterns: ["javascript", "(?<![.\\w])js\\b", "ecmascript", "es6"], topics: ["js-event-loop", "js-closures-scope", "js-data-structures", "js-functions"] },
  { id: "typescript", label: "TypeScript", labelPt: "TypeScript", patterns: ["typescript", "\\bts\\b"], topics: ["typescript"] },
  { id: "react", label: "React", labelPt: "React", patterns: ["react(\\.js|js)?", "redux"], topics: ["react-hooks"] },
  { id: "nextjs", label: "Next.js", labelPt: "Next.js", patterns: ["next\\.?js"], topics: ["nextjs-rendering"] },
  { id: "node", label: "Node.js", labelPt: "Node.js", patterns: ["node(\\.js|js)?\\b", "express", "nest\\.?js", "fastify"], topics: ["node-api", "js-event-loop"] },
  { id: "api", label: "REST APIs / HTTP", labelPt: "APIs REST / HTTP", patterns: ["rest(ful)?", "\\bapis?\\b", "\\bhttp\\b", "graphql", "microservi[çc]os|microservices"], topics: ["rest-http", "node-api", "authn-authz"] },
  { id: "testing", label: "Testing", labelPt: "Testes", patterns: ["test(s|ing)?\\b", "testes", "jest", "vitest", "cypress", "playwright", "spectator", "karma", "\\btdd\\b", "qualidade"], topics: ["testing"] },
  { id: "git", label: "Git / code review", labelPt: "Git / code review", patterns: ["\\bgit\\b", "github", "bitbucket", "code reviews?", "pull requests?"], topics: ["git-ci", "terminal-git", "ai-safety"] },
  { id: "security", label: "Security / auth", labelPt: "Segurança / auth", patterns: ["security", "seguran[çc]a", "owasp", "oauth", "\\bjwt\\b", "authentica", "autentica"], topics: ["authn-authz", "web-security", "rls"] },
  { id: "ai", label: "AI / LLMs", labelPt: "IA / LLMs", patterns: ["\\bai\\b", "\\bia\\b", "\\bllms?\\b", "openai", "\\bgpt", "claude", "genai", "machine learning", "\\brag\\b", "intelig[êe]ncia artificial", "artificial intelligence"], topics: ["ai-llm-basics", "ai-product", "ai-rag", "ai-safety"] },
  { id: "frontend", label: "HTML/CSS", labelPt: "HTML/CSS", patterns: ["\\bhtml", "\\bcss", "tailwind", "sass"], topics: ["css-layout", "css-basics", "html", "web-performance"] },
  { id: "agile", label: "Agile / Scrum", labelPt: "Agile / Scrum", patterns: ["agile", "[áa]gil", "scrum", "kanban", "jira"], topics: ["behavioral-star"] },
  { id: "english", label: "English", labelPt: "Inglês", patterns: ["ingl[êe]s", "english", "\\b(b1|b2|c1|c2)\\b"], topics: ["pitch", "behavioral-star"] },
  { id: "java", label: "Java / Spring", labelPt: "Java / Spring", patterns: ["\\bjava\\b", "spring( boot)?", "kotlin"], topics: ["java-basics"] },
  { id: "angular", label: "Angular", labelPt: "Angular", patterns: ["angular", "rxjs", "ngrx"], topics: ["angular", "typescript", "testing"] },
  { id: "python", label: "Python", labelPt: "Python", patterns: ["python", "django", "fastapi", "flask", "pytest", "pandas"], topics: ["python-basics", "python-backend", "data-pipelines"] },
  { id: "pipelines", label: "Data pipelines (Kedro/Airflow)", labelPt: "Pipelines de dados (Kedro/Airflow)", patterns: ["kedro", "airflow", "dagster", "prefect", "\\betl\\b", "data pipelines?", "pipelines? de dados"], topics: ["data-pipelines", "postgres-advanced"] },
  { id: "dotnet", label: ".NET / C#", labelPt: ".NET / C#", patterns: ["\\.net\\b", "c#", "dotnet"], topics: [] },
  { id: "linux", label: "Linux / bash", labelPt: "Linux / bash", patterns: ["linux", "\\bbash\\b", "shell"], topics: ["terminal-git"] },
];
