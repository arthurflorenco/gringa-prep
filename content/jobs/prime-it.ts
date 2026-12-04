import type { JobPackInput } from "@/lib/jobs/schema";

/**
 * Prime IT — Full Stack (Python/TS) mid, para um cliente internacional.
 * Só usa o que está no anúncio e o que a recrutadora explicou na triagem; nada inventado sobre a empresa nem o cliente.
 */
export const primeIt: JobPackInput = {
  id: "prime-it",
  company: "Prime IT",
  role: "Full Stack Developer — Python back-end (mid)",
  level: "mid",
  summary: "Back-end-focused full stack role: Python and TypeScript, Kedro data pipelines, PostgreSQL, CI/CD and Kubernetes, English B2/C1.",
  about:
    "**What the ad asks for:** 4+ years with **Python and TypeScript**, experience with **Kedro** or a similar data pipeline framework, strong **PostgreSQL**, **CI/CD, automation and Kubernetes**, and English **B2/C1** (mandatory). Mid level (3–6 years), remote from Portugal.\n\n**What the recruiter said about the project:** remote work for an international client, **focused on back-end with Python** and data pipelines, with **Kubernetes** for containers; **React** on the front-end is a plus. The client explains the goals and the stack in more detail in the next meeting.\n\n**The process has three steps:** HR screening → **technical step: a meeting with the client** (they present the project and ask technical questions to see how comfortable you are with the technologies) → contract.\n\n**Your angle:** you're a full stack developer moving to the back-end. You've built APIs, Postgres schemas and integrations with external APIs in TypeScript; the concepts carry over to Python. Be honest about how much Python you've used in production, and show that you understand Kedro's ideas (nodes, pipelines, DataCatalog) and can explain them.",
  skills: ["python", "pipelines", "typescript", "postgres", "cicd", "kubernetes", "react", "english"],
  focusTopics: ["pitch", "behavioral-star", "python-basics", "python-backend", "data-pipelines", "postgres-advanced", "ci-cd", "kubernetes"],
  status: {
    steps: [
      { label: "HR screening", state: "done" },
      { label: "Technical meeting with the client", state: "current" },
      { label: "Contract", state: "next" },
    ],
    now:
      "**You passed the HR screening (30 Nov). Next: the technical meeting with the client** — probably in English. The recruiter will give feedback within about two weeks (around 14 Dec, with the holidays in between); if you hear nothing by then, follow up by WhatsApp, LinkedIn or email.\n\n**Study in this order:**\n1. **Your stories in English** — introduction, your role in the team, your biggest challenge, why back-end, and the honest answer about your Python experience.\n2. **Python** — the Python exercises (they run here in the browser), then FastAPI, async and pytest.\n3. **Kedro and data pipelines** — nodes, pipelines, DataCatalog, idempotent loads into Postgres.\n4. **Postgres, CI/CD and Kubernetes** — review what you already practised.\n\nThen do the mock interview below, and repeat it a few days before the meeting.",
  },
  stages: [
    {
      id: "client-intro",
      kind: "english",
      lang: "en",
      title: "Meeting the client (English)",
      intro:
        "The client team introduces the project, then asks about you. Expect English from the start. Speak slowly, use short sentences, and give one concrete example per answer.",
      timePerQuestionSec: 150,
      items: ["pitch-client-intro", "pitch-team-role", "star-biggest-challenge", "pitch-why-backend", "hr-python-experience", "star-understanding-client"],
      pt: {
        title: "Conhecer o cliente (inglês)",
        intro:
          "A equipa do cliente apresenta o projeto e depois pergunta por ti. Conta com inglês desde o início. Fala devagar, usa frases curtas e dá um exemplo concreto em cada resposta.",
      },
    },
    {
      id: "technical",
      kind: "technical",
      lang: "en",
      title: "Python and back-end",
      intro:
        "They check how comfortable you are with Python on the back-end. Explain → give an example → mention a trade-off. Where you haven't used something in production, say so and explain how it works.",
      timePerQuestionSec: 180,
      items: ["python-vs-typescript", "py-rest-api-explain", "py-async-explain", "py-testing-explain", "py-mutable-default-quiz", "py-async-blocking-quiz", "py-gil-quiz"],
      pt: {
        title: "Python e back-end",
        intro:
          "Verificam quão à vontade estás com Python no back-end. Explica → dá um exemplo → menciona um trade-off. Onde não usaste algo em produção, di-lo e explica como funciona.",
      },
    },
    {
      id: "data-delivery",
      kind: "technical",
      lang: "en",
      title: "Data pipelines, Postgres and delivery",
      intro: "Kedro and data pipelines, then the rest of the ad: PostgreSQL, Docker, CI/CD and Kubernetes.",
      timePerQuestionSec: 180,
      items: ["kedro-explain", "pipeline-design-explain", "kedro-catalog-quiz", "pg-isolation-explain", "db-index-explain", "docker-explain", "cicd-pipeline-explain", "k8s-deploy-explain"],
      pt: {
        title: "Pipelines de dados, Postgres e entrega",
        intro: "Kedro e pipelines de dados, depois o resto do anúncio: PostgreSQL, Docker, CI/CD e Kubernetes.",
      },
    },
    {
      id: "practice",
      kind: "practice",
      lang: "en",
      title: "Hands-on: Python, a review and SQL",
      intro: "If they share a screen: a small Python function, a code review of a Python endpoint, and a SQL query. Think out loud in English.",
      timePerQuestionSec: 600,
      items: ["py-group-by", "py-pipeline-order", "rev-fastapi-user", "sqlp-top-per-category"],
      pt: {
        title: "Prática: Python, uma review e SQL",
        intro: "Se partilharem o ecrã: uma pequena função em Python, a review de um endpoint em Python e uma query SQL. Pensa em voz alta, em inglês.",
      },
    },
    {
      id: "ask",
      kind: "ask",
      lang: "en",
      title: "Your questions",
      intro: "\"Do you have any questions for us?\" Always say yes. Pick two or three and practise saying them out loud.",
      timePerQuestionSec: 60,
      items: [],
      pt: {
        title: "As tuas perguntas",
        intro: "\"Tem alguma pergunta para nós?\" Diz sempre que sim. Escolhe duas ou três e pratica dizê-las em voz alta.",
      },
    },
  ],
  questionsToAsk: [
    "What is the project about, and what would my first tasks be?",
    "How do you use Kedro today: what do the pipelines do, and where do they run?",
    "How is the team organised, and who would I work with day to day?",
    "How do you deploy to Kubernetes, and what does the CI/CD pipeline look like?",
    "What would success look like for me in the first three months?",
    "What are the next steps in the process?",
  ],
  tips: [
    "Be honest about your Python experience, then show what transfers: APIs, Postgres, testing, CI and Docker are the same ideas in any language.",
    "When you don't know something, say \"I haven't used that in production, but here's how I understand it\" — never guess.",
    "Connect Kedro to what you know: a node is a pure function, a pipeline is a dependency graph, the DataCatalog is configuration for I/O.",
    "Every technical answer: explain → example from your projects → trade-off.",
    "Speak slowly and in short sentences. Asking \"Could you repeat that?\" is completely fine.",
  ],
  pt: {
    role: "Full Stack Developer — back-end em Python (mid)",
    summary: "Vaga full stack focada no back-end: Python e TypeScript, pipelines de dados com Kedro, PostgreSQL, CI/CD e Kubernetes, inglês B2/C1.",
    about:
      "**O que o anúncio pede:** 4+ anos com **Python e TypeScript**, experiência com **Kedro** ou um framework de pipelines de dados semelhante, **PostgreSQL** forte, **CI/CD, automação e Kubernetes**, e inglês **B2/C1** (obrigatório). Nível mid (3–6 anos), remoto a partir de Portugal.\n\n**O que a recrutadora disse sobre o projeto:** trabalho remoto para um cliente internacional, **focado no back-end com Python** e em pipelines de dados, com **Kubernetes** para containers; **React** no front-end é uma vantagem. O cliente explica os objetivos e a stack com mais detalhe na próxima reunião.\n\n**O processo tem três fases:** triagem com RH → **fase técnica: uma reunião com o cliente** (apresentam o projeto e fazem perguntas técnicas para ver o teu à-vontade com as tecnologias) → contrato.\n\n**O teu ângulo:** és um developer full stack a passar para o back-end. Construíste APIs, esquemas em Postgres e integrações com APIs externas em TypeScript; os conceitos passam para Python. Sê honesto sobre quanto Python usaste em produção e mostra que percebes as ideias do Kedro (nodes, pipelines, DataCatalog) e as sabes explicar.",
    questionsToAsk: [
      "De que trata o projeto, e quais seriam as minhas primeiras tarefas?",
      "Como usam o Kedro hoje: o que fazem os pipelines e onde correm?",
      "Como está organizada a equipa, e com quem trabalharia no dia a dia?",
      "Como fazem deploy no Kubernetes, e como é o pipeline de CI/CD?",
      "Como seria o sucesso para mim nos primeiros três meses?",
      "Quais são os próximos passos do processo?",
    ],
    tips: [
      "Sê honesto sobre a tua experiência em Python e depois mostra o que se transfere: APIs, Postgres, testes, CI e Docker são as mesmas ideias em qualquer linguagem.",
      "Quando não sabes algo, diz \"Não usei isso em produção, mas é assim que o entendo\" — nunca adivinhes.",
      "Liga o Kedro ao que já sabes: um node é uma função pura, um pipeline é um grafo de dependências, o DataCatalog é configuração de I/O.",
      "Em cada resposta técnica: explica → exemplo dos teus projetos → trade-off.",
      "Fala devagar e em frases curtas. Perguntar \"Could you repeat that?\" é perfeitamente normal.",
    ],
    status: {
      steps: ["Triagem com RH", "Reunião técnica com o cliente", "Contrato"],
      now:
        "**Passaste a triagem de RH (30 nov). A seguir: a reunião técnica com o cliente** — provavelmente em inglês. A recrutadora dá feedback em cerca de duas semanas (por volta de 14 dez, com os feriados pelo meio); se não tiveres notícias até lá, faz follow-up por WhatsApp, LinkedIn ou email.\n\n**Estuda por esta ordem:**\n1. **As tuas histórias em inglês** — apresentação, o teu papel na equipa, o teu maior desafio, porquê back-end e a resposta honesta sobre a tua experiência em Python.\n2. **Python** — os exercícios de Python (correm aqui no browser), depois FastAPI, async e pytest.\n3. **Kedro e pipelines de dados** — nodes, pipelines, DataCatalog, cargas idempotentes no Postgres.\n4. **Postgres, CI/CD e Kubernetes** — revê o que já praticaste.\n\nDepois faz a entrevista simulada abaixo, e repete-a uns dias antes da reunião.",
    },
  },
};
