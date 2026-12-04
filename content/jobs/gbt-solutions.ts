import type { JobPackInput } from "@/lib/jobs/schema";

/**
 * GBT Solutions — Full Stack Engineer (Java + Angular), híbrido no Porto.
 * Só usa o que está no anúncio; nada inventado sobre a empresa nem o processo.
 */
export const gbtSolutions: JobPackInput = {
  id: "gbt-solutions",
  company: "GBT Solutions",
  role: "Full Stack Engineer — Java + Angular",
  level: "mid–senior",
  summary: "Full stack role on a life insurance web platform: Java on the back-end, Angular on the front-end, unit and e2e tests, English mandatory.",
  about:
    "**What the ad says:** GBT Solutions is a Portuguese technology company founded in 2018, part of the HFA Group. The role is to join the **\"E-Per\" project**, in the back-end web team for **life insurance**, working on the **Java** component. Full-time, **hybrid in Porto**, mid to senior level.\n\n**Requirements:** 7+ years of **Java**, 7+ years of **Angular**, experience with **unit and e2e testing** (Jest, Spectator, Cypress), **English** mandatory, **French** is a plus.\n\n**Your angle:** you don't have seven years of Java and Angular — say so honestly. You're a full stack developer with TypeScript, React, Node and PostgreSQL: Angular is TypeScript with the same component ideas, and Java is a typed, object-oriented language for the same back-end concepts you already use (REST APIs, SQL, tests). Show that you're already studying both and that you learn a new stack fast.\n\n**The process:** not described in the ad. This first call is the HR screening; ask the recruiter what the next steps are.",
  skills: ["java", "angular", "typescript", "testing", "api", "english"],
  focusTopics: ["pitch", "behavioral-star", "java-basics", "angular", "testing", "typescript"],
  status: {
    steps: [
      { label: "Application", state: "done" },
      { label: "HR screening", state: "current" },
      { label: "Technical interview (to confirm)", state: "next" },
      { label: "Offer", state: "next" },
    ],
    now:
      "**Next: the HR screening.** Expect Portuguese with a switch to English. They will check your motivation, your experience against the 7+ years asked, the hybrid model in Porto, your availability and your salary expectations.\n\n**Study in this order:**\n1. **The gap answer** — \"you don't have 7 years of Java and Angular\": honest, what transfers, what you're already studying.\n2. **Your pitch and why this role** — in Portuguese and in English.\n3. **Hybrid in Porto, start date, salary** — have clear answers (the salary is in the ad; check it before the call).\n4. **Java and Angular basics** — enough to talk about them with confidence: Java vs TypeScript, Spring layers, Angular for a React developer, and how you'd test it.\n\nThen do the mock interview below. At the end of the call, ask what the next steps are.",
  },
  stages: [
    {
      id: "hr",
      kind: "hr",
      lang: "pt",
      title: "HR screening (Portuguese)",
      intro: "A friendly first call with the recruiter. Be clear and honest about your experience, and show motivation for this project.",
      timePerQuestionSec: 90,
      items: ["pitch-tell-me-about-yourself", "pitch-why-java-angular", "hr-years-gap", "hr-hybrid-porto", "hr-why-consultancy", "hr-salary-expectation"],
      pt: {
        title: "Triagem de RH (português)",
        intro: "Uma primeira conversa com a recrutadora. Sê claro e honesto sobre a tua experiência e mostra motivação por este projeto.",
      },
    },
    {
      id: "english",
      kind: "english",
      lang: "en",
      title: "Switch to English",
      intro: "English is mandatory, so expect part of the call in English. Speak slowly, use short sentences and give one concrete example per answer.",
      timePerQuestionSec: 120,
      items: ["en-english-level", "pitch-project-deep-dive", "star-new-codebase", "star-learn-fast"],
      pt: {
        title: "Mudança para inglês",
        intro: "O inglês é obrigatório, por isso conta com parte da conversa em inglês. Fala devagar, usa frases curtas e dá um exemplo concreto em cada resposta.",
      },
    },
    {
      id: "technical",
      kind: "technical",
      lang: "en",
      title: "First technical questions",
      intro: "Some recruiters ask a few technical questions to filter. Show what you know, and say clearly where you're still learning.",
      timePerQuestionSec: 150,
      items: ["java-vs-typescript", "spring-rest-explain", "angular-for-react-dev", "angular-testing-explain", "java-equals-quiz", "ng-observable-quiz", "test-spectator-quiz"],
      pt: {
        title: "Primeiras perguntas técnicas",
        intro: "Algumas recrutadoras fazem umas perguntas técnicas para filtrar. Mostra o que sabes e diz com clareza onde ainda estás a aprender.",
      },
    },
    {
      id: "practice",
      kind: "practice",
      lang: "en",
      title: "Hands-on: Angular and code review",
      intro: "For the technical step later: a small Angular pipe in TypeScript, and two code reviews — a Spring controller in Java and an Angular component.",
      timePerQuestionSec: 600,
      items: ["ng-truncate-pipe", "rev-spring-controller", "rev-angular-component"],
      pt: {
        title: "Prática: Angular e code review",
        intro: "Para a fase técnica mais tarde: um pequeno pipe de Angular em TypeScript e duas code reviews — um controller Spring em Java e um componente Angular.",
      },
    },
    {
      id: "ask",
      kind: "ask",
      lang: "en",
      title: "Your questions",
      intro: "\"Do you have any questions for us?\" Always say yes. Pick two or three and practise them out loud.",
      timePerQuestionSec: 60,
      items: [],
      pt: {
        title: "As tuas perguntas",
        intro: "\"Tem alguma pergunta para nós?\" Diz sempre que sim. Escolhe duas ou três e pratica-as em voz alta.",
      },
    },
  ],
  questionsToAsk: [
    "Could you tell me more about the E-Per project and the team I would join?",
    "How is the work split between Java and Angular in this role?",
    "How many days per week are in the office in Porto?",
    "How does onboarding work for someone new to the project?",
    "What are the next steps in the process?",
  ],
  tips: [
    "Don't hide the gap: \"I don't have seven years of Java and Angular, but…\" followed by what transfers and what you're studying.",
    "Angular is TypeScript and Java is typed OOP: connect every answer to something you've already built.",
    "Have short, clear answers for the hybrid model, your start date and your salary range.",
    "When you switch to English, slow down and use short sentences.",
    "Finish by asking about the next steps, so you know what to prepare.",
  ],
  pt: {
    role: "Full Stack Engineer — Java + Angular",
    summary: "Vaga full stack numa plataforma web de seguros de vida: Java no back-end, Angular no front-end, testes unitários e e2e, inglês obrigatório.",
    about:
      "**O que diz o anúncio:** a GBT Solutions é uma empresa portuguesa de tecnologia fundada em 2018, do HFA Group. A vaga é para integrar o **projeto \"E-Per\"**, na equipa de back-end web de **seguros de vida**, na componente **Java**. Tempo inteiro, **híbrido no Porto**, nível mid a sénior.\n\n**Requisitos:** 7+ anos de **Java**, 7+ anos de **Angular**, experiência com **testes unitários e e2e** (Jest, Spectator, Cypress), **inglês** obrigatório e **francês** como vantagem.\n\n**O teu ângulo:** não tens sete anos de Java e Angular — di-lo com honestidade. És um developer full stack com TypeScript, React, Node e PostgreSQL: o Angular é TypeScript com as mesmas ideias de componentes, e o Java é uma linguagem tipada e orientada a objetos para os mesmos conceitos de back-end que já usas (APIs REST, SQL, testes). Mostra que já estás a estudar os dois e que aprendes uma stack nova depressa.\n\n**O processo:** não está descrito no anúncio. Esta primeira chamada é a triagem de RH; pergunta à recrutadora quais são os próximos passos.",
    questionsToAsk: [
      "Pode contar-me mais sobre o projeto E-Per e a equipa em que eu entraria?",
      "Como se divide o trabalho entre Java e Angular nesta vaga?",
      "Quantos dias por semana são no escritório do Porto?",
      "Como funciona o onboarding para quem é novo no projeto?",
      "Quais são os próximos passos do processo?",
    ],
    tips: [
      "Não escondas a lacuna: \"Não tenho sete anos de Java e Angular, mas…\" e depois o que se transfere e o que estás a estudar.",
      "O Angular é TypeScript e o Java é OOP tipada: liga cada resposta a algo que já construíste.",
      "Tem respostas curtas e claras para o modelo híbrido, a data de início e a tua faixa salarial.",
      "Quando passares para inglês, abranda e usa frases curtas.",
      "Termina a perguntar pelos próximos passos, para saberes o que preparar.",
    ],
    status: {
      steps: ["Candidatura", "Triagem de RH", "Entrevista técnica (a confirmar)", "Proposta"],
      now:
        "**A seguir: a triagem de RH.** Conta com português e uma passagem para inglês. Vão ver a tua motivação, a tua experiência face aos 7+ anos pedidos, o modelo híbrido no Porto, a tua disponibilidade e a tua expectativa salarial.\n\n**Estuda por esta ordem:**\n1. **A resposta sobre a lacuna** — \"não tem 7 anos de Java e Angular\": honesta, o que se transfere, o que já estás a estudar.\n2. **O teu pitch e porquê esta vaga** — em português e em inglês.\n3. **Híbrido no Porto, data de início, salário** — tem respostas claras (o salário está no anúncio; confirma-o antes da chamada).\n4. **Bases de Java e Angular** — o suficiente para falar delas com confiança: Java vs TypeScript, camadas do Spring, Angular para quem vem de React, e como o testarias.\n\nDepois faz a entrevista simulada abaixo. No fim da chamada, pergunta quais são os próximos passos.",
    },
  },
};
