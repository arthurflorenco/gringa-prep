import type { JobPackInput } from "@/lib/jobs/schema";

/**
 * Prime IT — júnior/mid com PostgreSQL, CI/CD, Kubernetes e inglês B2–C1.
 * Só usa o que a vaga pede e o processo típico de consultoras; nada inventado sobre a empresa.
 */
export const primeIt: JobPackInput = {
  id: "prime-it",
  company: "Prime IT",
  role: "Software Developer (junior/mid)",
  level: "junior/mid",
  summary: "Junior/mid developer role asking for PostgreSQL, CI/CD, Kubernetes and English B2–C1.",
  about:
    "**What the role asks for:** PostgreSQL, CI/CD, Kubernetes and English at B2–C1, at junior/mid level.\n\n**What to expect.** IT consultancies usually hire in steps: an **HR screening** (motivation, availability, salary, English), a **technical interview**, and often an **interview with the client team** you'd join. At junior/mid level they check that you **understand** the stack and can explain it, more than deep operations experience.\n\n**Before the interview:** read the company's website and LinkedIn (sectors, clients, values, recent news) and prepare one sentence on why it fits you. Ask the recruiter which client/project the role is for and what the next steps are.\n\n**Your angle:** you build with Postgres and Docker and you know how code gets from a pull request to a Kubernetes cluster. Be honest about what you've done in production versus studied — and show how you'd find out.",
  skills: ["postgres", "cicd", "kubernetes", "docker", "english", "api", "testing", "git"],
  stages: [
    {
      id: "hr",
      kind: "hr",
      lang: "pt",
      title: "HR screening (Portuguese)",
      intro: "A recruiter calls for 20–30 minutes: who you are, why this company and consultancy, availability, work model, salary and your English level.",
      timePerQuestionSec: 120,
      items: ["pitch-tell-me-about-yourself", "hr-why-consultancy", "pitch-career-change", "hr-salary-expectation", "consultancy-process-quiz"],
      pt: {
        title: "Triagem com RH (português)",
        intro: "Um recrutador liga durante 20–30 minutos: quem és, porquê esta empresa e a consultoria, disponibilidade, modelo de trabalho, salário e o teu nível de inglês.",
      },
    },
    {
      id: "english",
      kind: "english",
      lang: "en",
      title: "English check (B2–C1)",
      intro: "The interviewer switches to English. They check that you can talk about your work, a problem and a technical idea clearly — not perfect grammar. Answer out loud and record yourself.",
      timePerQuestionSec: 120,
      items: ["en-english-level", "pitch-project-deep-dive", "star-tech-problem", "star-new-codebase", "explain-k8s-non-technical"],
      pt: {
        title: "Verificação de inglês (B2–C1)",
        intro: "O entrevistador muda para inglês. Verifica se consegues falar do teu trabalho, de um problema e de uma ideia técnica com clareza — não gramática perfeita. Responde em voz alta e grava-te.",
      },
    },
    {
      id: "technical",
      kind: "technical",
      lang: "en",
      title: "Technical interview: PostgreSQL, CI/CD, Kubernetes",
      intro: "A developer from the team (or the client) asks how things work and why. Explain, give an example from your projects, and say how you'd find out what you don't know.",
      timePerQuestionSec: 180,
      items: [
        "pg-isolation-explain",
        "db-index-explain",
        "pg-zero-downtime-migration",
        "docker-explain",
        "cicd-pipeline-explain",
        "k8s-deploy-explain",
        "k8s-crashloop-explain",
        "k8s-probes-quiz",
        "cicd-migrations-quiz",
        "rest-api-explain",
        "testing-pyramid",
      ],
      pt: {
        title: "Entrevista técnica: PostgreSQL, CI/CD, Kubernetes",
        intro: "Um developer da equipa (ou do cliente) pergunta como as coisas funcionam e porquê. Explica, dá um exemplo dos teus projetos e diz como descobririas o que não sabes.",
      },
    },
    {
      id: "practice",
      kind: "practice",
      lang: "en",
      title: "Hands-on: SQL and reviewing config",
      intro: "Instead of live coding, many teams share their screen: write a query, then review a Kubernetes manifest and a CI workflow. Think out loud.",
      timePerQuestionSec: 600,
      items: ["sqlp-top-per-category", "rev-k8s-manifest", "rev-gh-actions-deploy"],
      pt: {
        title: "Prática: SQL e rever configuração",
        intro: "Em vez de live coding, muitas equipas partilham o ecrã: escrever uma query e depois rever um manifest de Kubernetes e um workflow de CI. Pensa em voz alta.",
      },
    },
    {
      id: "ask",
      kind: "ask",
      lang: "en",
      title: "Your questions",
      intro: "\"Do you have any questions for us?\" Always say yes. Pick two or three, practise saying them out loud.",
      timePerQuestionSec: 60,
      items: [],
      pt: {
        title: "As tuas perguntas",
        intro: "\"Tem alguma pergunta para nós?\" Diz sempre que sim. Escolhe duas ou três e pratica dizê-las em voz alta.",
      },
    },
  ],
  questionsToAsk: [
    "Which client and project would I be joining, and what does the team look like there?",
    "What does the stack look like in practice: how do you use Kubernetes and what runs the CI/CD pipelines?",
    "What would success look like for me in the first three months?",
    "How do you support training and certifications, for example in Kubernetes or cloud?",
    "Is the role remote, hybrid or on-site, and does that depend on the client?",
    "What are the next steps in the process?",
  ],
  tips: [
    "Say \"I haven't run that in production, but here's how I understand it and how I'd approach it\" instead of guessing.",
    "For every technical answer: explain → give an example from your projects → mention a trade-off.",
    "Have one concrete story ready for Postgres performance, one for a pipeline, one for debugging.",
    "Know the kubectl debugging flow by heart: get → describe → logs --previous → rollout undo.",
    "In the English part, speed doesn't matter: short, clear sentences beat long ones.",
  ],
  pt: {
    role: "Software Developer (júnior/mid)",
    summary: "Vaga júnior/mid que pede PostgreSQL, CI/CD, Kubernetes e inglês B2–C1.",
    about:
      "**O que a vaga pede:** PostgreSQL, CI/CD, Kubernetes e inglês B2–C1, em nível júnior/mid.\n\n**O que esperar.** As consultoras de TI costumam recrutar por fases: uma **triagem com RH** (motivação, disponibilidade, salário, inglês), uma **entrevista técnica** e, muitas vezes, uma **entrevista com a equipa do cliente** onde entrarias. Em júnior/mid verificam que **percebes** a stack e a sabes explicar, mais do que experiência profunda de operações.\n\n**Antes da entrevista:** lê o site e o LinkedIn da empresa (setores, clientes, valores, notícias recentes) e prepara uma frase sobre porque te encaixa. Pergunta ao recrutador para que cliente/projeto é a vaga e quais são os próximos passos.\n\n**O teu ângulo:** constróis com Postgres e Docker e sabes como o código vai de um pull request até um cluster de Kubernetes. Sê honesto sobre o que fizeste em produção e o que estudaste — e mostra como descobririas.",
    questionsToAsk: [
      "Em que cliente e projeto entraria, e como é a equipa lá?",
      "Como é a stack na prática: como usam o Kubernetes e o que corre os pipelines de CI/CD?",
      "Como seria o sucesso para mim nos primeiros três meses?",
      "Como apoiam a formação e as certificações, por exemplo em Kubernetes ou cloud?",
      "A vaga é remota, híbrida ou presencial, e isso depende do cliente?",
      "Quais são os próximos passos do processo?",
    ],
    tips: [
      "Diz \"Não usei isso em produção, mas é assim que o entendo e é assim que abordaria\" em vez de adivinhar.",
      "Em cada resposta técnica: explica → dá um exemplo dos teus projetos → menciona um trade-off.",
      "Tem uma história concreta pronta para performance no Postgres, uma para um pipeline e uma para depuração.",
      "Sabe de cor o fluxo de depuração com kubectl: get → describe → logs --previous → rollout undo.",
      "Na parte de inglês, a velocidade não conta: frases curtas e claras valem mais do que longas.",
    ],
  },
};
