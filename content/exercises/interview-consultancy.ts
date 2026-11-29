import type { ExerciseInput } from "@/lib/content/schema";
import { quiz } from "./_helpers";

/**
 * Entrevistas em consultoras / outsourcing (comum em Portugal: triagem de RH → técnica → cliente)
 * e verificação de inglês B2–C1. Respostas-modelo usam a história de exemplo (ex-apoio ao cliente,
 * app de reservas) — adapta à tua.
 */
type Beh = { title: string; prompt: string; rubric: string[]; modelAnswer: string };
const behavioral = (topic: string, id: string, difficulty: 1 | 2 | 3, rubricKeys: string[][], en: Beh, pt: Beh, timeLimitSec = 120): ExerciseInput => ({
  id,
  kind: "behavioral",
  topic,
  title: en.title,
  prompt: en.prompt,
  difficulty,
  estimatedMin: 5,
  tags: ["behavioral", "junior", "consultancy"],
  timeLimitSec,
  rubric: en.rubric,
  rubricKeys,
  modelAnswer: en.modelAnswer,
  pt,
});

export const exercises: ExerciseInput[] = [
  behavioral("pitch", "hr-why-consultancy", 2, [
    ["different projects", "variety", "clients", "industries", "projetos diferentes", "clientes", "setores", "variedade"],
    ["learn", "grow", "aprender", "crescer", "mentor", "training", "formacao"],
    ["postgres", "kubernetes", "ci/cd", "stack", "tecnolog"],
    ["adapt", "adaptar", "communicat", "comunica", "client", "cliente"],
  ], {
    title: "Why a consultancy like ours?",
    prompt: "HR screening at a consultancy: **\"Why do you want to work with us? You know you may be placed on a client project, right?\"**",
    rubric: [
      "Positive about consultancy: variety of projects, clients and industries",
      "Growth: learning fast, mentoring/training",
      "Connects to the role's stack (Postgres, CI/CD, Kubernetes)",
      "Shows you're ready to work with clients: adaptable, good communication",
    ],
    modelAnswer:
      "Yes, and that's actually one of the reasons I applied. At this stage of my career I want to work on different projects and with different clients and industries, because that's the fastest way to learn how real teams build and run software.\n\nI also like that the role asks for PostgreSQL, CI/CD and Kubernetes. I've been working with Postgres and Docker in my own projects and I've been studying Kubernetes and pipelines, so it's exactly the stack I want to grow in, and a consultancy usually has people and training to help with that.\n\nMy background in customer support helps here: I'm used to adapting to different people, listening to what they really need and explaining technical things clearly, which I think matters a lot when you represent the company at a client.",
  }, {
    title: "Porquê uma consultora como a nossa?",
    prompt: "Triagem de RH numa consultora: **\"Porque quer trabalhar connosco? Sabe que pode ser alocado a um projeto num cliente, certo?\"**",
    rubric: [
      "Positivo sobre consultoria: variedade de projetos, clientes e setores",
      "Crescimento: aprender depressa, mentoria/formação",
      "Liga à stack da vaga (Postgres, CI/CD, Kubernetes)",
      "Mostra que está pronto para trabalhar com clientes: adaptável, boa comunicação",
    ],
    modelAnswer:
      "Sim, e essa é justamente uma das razões por que me candidatei. Nesta fase da carreira quero trabalhar em projetos diferentes, com clientes e setores diferentes, porque é a forma mais rápida de aprender como as equipas reais constroem e mantêm software.\n\nTambém gosto de a vaga pedir PostgreSQL, CI/CD e Kubernetes. Tenho trabalhado com Postgres e Docker nos meus projetos e tenho estudado Kubernetes e pipelines, por isso é exatamente a stack em que quero crescer, e uma consultora costuma ter pessoas e formação para ajudar nisso.\n\nA minha experiência em apoio ao cliente ajuda aqui: estou habituado a adaptar-me a pessoas diferentes, perceber o que elas precisam de verdade e explicar coisas técnicas com clareza, o que acho que conta muito quando se representa a empresa num cliente.",
  }, 90),
  behavioral("pitch", "hr-salary-expectation", 2, [
    ["research", "pesquis", "market", "mercado", "glassdoor", "levels"],
    ["range", "faixa", "between", "entre", "gross", "bruto", "per year", "anual"],
    ["flexible", "flexivel", "package", "pacote", "benefits", "beneficios", "meal", "refeicao", "insurance", "seguro"],
    ["question", "pergunta", "budget", "orcamento", "what's the range", "qual e a faixa"],
  ], {
    title: "Salary expectations (out loud)",
    prompt: "HR screening: **\"What are your salary expectations?\"** Answer out loud, calmly, in under a minute.",
    rubric: [
      "Based on research of the market",
      "A range, gross per year (how it's discussed in Portugal)",
      "Flexible / considers the whole package (meal allowance, insurance, remote, training)",
      "Asks their range or budget back",
    ],
    modelAnswer:
      "Based on my research of the market for junior to mid-level developers in Portugal, and on this stack, I'm looking for something between X and Y thousand euros gross per year.\n\nI'm flexible, because the whole package matters to me too: the meal allowance, health insurance, the hybrid model and the training budget. Could you share the range you have for this role? Then we can see if we're aligned.",
  }, {
    title: "Expectativa salarial (em voz alta)",
    prompt: "Triagem de RH: **\"Qual é a sua expectativa salarial?\"** Responda em voz alta, com calma, em menos de um minuto.",
    rubric: [
      "Com base numa pesquisa de mercado",
      "Uma faixa, em bruto anual (como se fala em Portugal)",
      "Flexível / considera o pacote todo (subsídio de refeição, seguro, remoto, formação)",
      "Devolve a pergunta: qual é a faixa ou o orçamento deles",
    ],
    modelAnswer:
      "Com base na pesquisa que fiz do mercado para developers júnior a mid em Portugal, e para esta stack, procuro algo entre X e Y mil euros brutos por ano.\n\nSou flexível, porque o pacote todo também conta para mim: o subsídio de refeição, o seguro de saúde, o modelo híbrido e o orçamento para formação. Pode partilhar a faixa que têm para esta vaga? Assim vemos se estamos alinhados.",
  }, 60),
  behavioral("pitch", "en-english-level", 1, [
    ["b2", "c1", "comfortable", "confortavel", "fluent", "fluente", "level", "nivel"],
    ["documentation", "documentacao", "meetings", "reunioes", "every day", "todos os dias", "work in english", "trabalho em ingles"],
    ["improve", "practice", "practise", "melhorar", "pratico", "podcast", "speaking", "falar"],
  ], {
    title: "How is your English?",
    prompt: "The interviewer switches to English: **\"Let's continue in English. How would you describe your English, and how do you use it day to day?\"**",
    rubric: [
      "Honest level (B2/C1) said with confidence",
      "Concrete use: documentation, courses, meetings, written communication",
      "How you keep improving (speaking practice)",
    ],
    modelAnswer:
      "Sure. I'd say my English is around B2, close to C1: I'm comfortable in technical conversations and I read and write in English every day.\n\nAll the documentation I use, Postgres, Kubernetes, Next.js, is in English, and I write my commit messages, pull requests and notes in English. I've also done my courses and a lot of my study in English.\n\nSpeaking is what I practise most right now. I do mock interviews out loud, I record myself and compare with native speakers, and I listen to tech podcasts. I'm happy to have the rest of this interview in English.",
  }, {
    title: "Como é o seu inglês?",
    prompt: "O entrevistador muda para inglês: **\"Vamos continuar em inglês. Como descreveria o seu inglês, e como o usa no dia a dia?\"**",
    rubric: [
      "Nível honesto (B2/C1) dito com confiança",
      "Uso concreto: documentação, cursos, reuniões, comunicação escrita",
      "Como continua a melhorar (prática de fala)",
    ],
    modelAnswer:
      "Claro. Diria que o meu inglês está à volta de B2, perto de C1: sinto-me à vontade em conversas técnicas e leio e escrevo em inglês todos os dias.\n\nToda a documentação que uso, Postgres, Kubernetes, Next.js, está em inglês, e escrevo as mensagens de commit, os pull requests e as notas em inglês. Também fiz os cursos e grande parte do estudo em inglês.\n\nFalar é o que mais pratico agora. Faço entrevistas simuladas em voz alta, gravo-me e comparo com falantes nativos, e oiço podcasts de tecnologia. Estou à vontade para fazer o resto desta entrevista em inglês.",
  }, 90),
  behavioral("behavioral-star", "star-tech-problem", 2, [
    ["situation", "project", "projeto", "app", "production", "producao"],
    ["slow", "lento", "error", "erro", "bug", "failing", "falhava"],
    ["explain analyze", "index", "indice", "logs", "investigat", "investig", "measured", "medi"],
    ["result", "resultado", "ms", "seconds", "segundos", "%", "faster", "mais rapido", "learned", "aprendi"],
  ], {
    title: "A technical problem you solved",
    prompt: "In English: **\"Tell me about a technical problem you solved recently. What did you do, step by step?\"** Use STAR.",
    rubric: [
      "Situation: the project and context",
      "Task: the concrete problem (error, slowness)",
      "Action: how you investigated (logs, EXPLAIN, measuring) and fixed it",
      "Result with a number + what you learned",
    ],
    modelAnswer:
      "In my booking app, the page that lists a business's bookings started to get slow, around three seconds, once one client had a few thousand bookings.\n\nMy task was to find out why and fix it without changing the product. I measured first: I checked the server logs and ran EXPLAIN ANALYZE on the main query in Postgres. It was doing a sequential scan on the bookings table, filtering by business and date, and the API was also loading the customer of each booking in a separate query, a classic N plus one.\n\nI added a composite index on business id and date, replaced the loop with a single query using a join, and added pagination. The page went from about three seconds to under two hundred milliseconds. I learned to always measure before optimizing, and now I check the query plan for any new list endpoint.",
  }, {
    title: "Um problema técnico que resolveu",
    prompt: "Em inglês: **\"Fale-me de um problema técnico que resolveu recentemente. O que fez, passo a passo?\"** Use STAR.",
    rubric: [
      "Situação: o projeto e o contexto",
      "Tarefa: o problema concreto (erro, lentidão)",
      "Ação: como investigou (logs, EXPLAIN, medir) e corrigiu",
      "Resultado com um número + o que aprendeu",
    ],
    modelAnswer:
      "Na minha app de reservas, a página que lista as reservas de um negócio começou a ficar lenta, uns três segundos, quando um cliente passou a ter alguns milhares de reservas.\n\nA minha tarefa era descobrir porquê e corrigir sem mudar o produto. Primeiro medi: vi os logs do servidor e corri EXPLAIN ANALYZE na query principal no Postgres. Estava a fazer um sequential scan na tabela de reservas, a filtrar por negócio e data, e a API ainda carregava o cliente de cada reserva numa query à parte, um N+1 clássico.\n\nCriei um índice composto em business id e data, troquei o loop por uma única query com join e juntei paginação. A página passou de uns três segundos para menos de duzentos milissegundos. Aprendi a medir sempre antes de otimizar, e agora vejo o plano da query de qualquer endpoint novo de listagem.",
  }, 150),
  behavioral("behavioral-star", "star-new-codebase", 2, [
    ["readme", "run it locally", "correr localmente", "setup", "docker compose"],
    ["small", "pequen", "first ticket", "primeiro ticket", "bug"],
    ["ask", "pergunt", "questions", "perguntas", "pair", "colega", "notes", "notas"],
    ["document", "document", "onboarding", "improve", "melhor"],
  ], {
    title: "Getting up to speed on a new project",
    prompt: "Consultancy favourite: **\"You join a client project with a big, unfamiliar codebase. How do you get up to speed?\"**",
    rubric: [
      "Run it locally first (README, Docker Compose, tests)",
      "Start with a small ticket / bug to learn the flow end to end",
      "Ask good questions, pair with someone, take notes",
      "Leave it better: update the onboarding docs",
    ],
    modelAnswer:
      "First I get it running locally, following the README, usually with Docker Compose for the database and services, and I run the tests and the pipeline so I know what green looks like.\n\nThen I ask for a small ticket or a bug. Following one real change from the API to the database and through the CI/CD pipeline teaches me the architecture faster than reading everything. I read the code around it, the tests and recent pull requests.\n\nI ask questions early, but I try first and bring what I found, and I like to pair with someone for the first days. I keep notes of everything that wasn't obvious, and at the end I update the onboarding docs, so the next person has an easier start. On a client project that also shows the client we add value quickly.",
  }, {
    title: "Entrar num projeto novo",
    prompt: "Favorita das consultoras: **\"Entra num projeto de um cliente com um código grande e desconhecido. Como se põe a par?\"**",
    rubric: [
      "Primeiro pô-lo a correr localmente (README, Docker Compose, testes)",
      "Começar por um ticket / bug pequeno para aprender o fluxo de ponta a ponta",
      "Fazer boas perguntas, trabalhar em par com alguém, tirar notas",
      "Deixar melhor: atualizar a documentação de onboarding",
    ],
    modelAnswer:
      "Primeiro ponho-o a correr localmente, seguindo o README, normalmente com Docker Compose para a base de dados e os serviços, e corro os testes e o pipeline para saber como é o verde.\n\nDepois peço um ticket pequeno ou um bug. Seguir uma mudança real da API à base de dados e pelo pipeline de CI/CD ensina-me a arquitetura mais depressa do que ler tudo. Leio o código à volta, os testes e os pull requests recentes.\n\nFaço perguntas cedo, mas tento primeiro e levo o que descobri, e gosto de trabalhar em par com alguém nos primeiros dias. Tomo notas de tudo o que não era óbvio e, no fim, atualizo a documentação de onboarding, para a próxima pessoa começar mais facilmente. Num projeto de cliente isso também mostra ao cliente que acrescentamos valor depressa.",
  }, 120),
  {
    id: "explain-k8s-non-technical",
    kind: "concept",
    topic: "kubernetes",
    title: "Explain Kubernetes to a non-technical person",
    prompt: "Communication test (often in English): **\"Imagine I'm the client's product manager and not technical. Explain what Docker and Kubernetes do for us and why we pay for them.\"**",
    difficulty: 2,
    estimatedMin: 4,
    tags: ["interview-classic", "communication", "devops"],
    modelAnswer:
      "Think of Docker as a shipping container for our software. We pack the application with everything it needs, so it runs the same way on a developer's laptop, in testing and in production. That means fewer surprises when we release.\n\nKubernetes is like the port manager for those containers. We tell it what we want, for example three copies of the app always running, and it takes care of it: if one copy crashes, it starts another one; if traffic grows in the evening, it can add more copies; and when we release a new version, it switches gradually so users don't see downtime.\n\nFor the business, that means more reliable releases, less downtime and the ability to handle more users without someone doing it manually at night.",
    rubric: [
      "Simple analogy, no jargon (e.g. shipping container)",
      "Docker: packs the app → runs the same everywhere",
      "Kubernetes: keeps it running, restarts, scales, releases without downtime",
      "Business value: reliability, less downtime, handles growth",
    ],
    rubricKeys: [
      ["like", "think of", "imagine", "como", "container", "port", "porto"],
      ["same way", "mesma forma", "everything it needs", "tudo o que precisa", "laptop", "portatil"],
      ["crash", "restart", "copies", "copias", "scale", "traffic", "trafego", "gradual"],
      ["reliab", "fiave", "downtime", "users", "utilizadores", "business", "negocio"],
    ],
    pt: {
      title: "Explicar Kubernetes a alguém não técnico",
      prompt: "Teste de comunicação (muitas vezes em inglês): **\"Imagine que eu sou o product manager do cliente e não sou técnico. Explique o que o Docker e o Kubernetes fazem por nós e porque pagamos por eles.\"**",
      modelAnswer:
        "Pense no Docker como um contentor de transporte para o nosso software. Empacotamos a aplicação com tudo o que precisa, para correr da mesma forma no portátil de um developer, nos testes e em produção. Isso significa menos surpresas quando lançamos.\n\nO Kubernetes é como o gestor do porto para esses contentores. Dizemos-lhe o que queremos, por exemplo três cópias da app sempre a correr, e ele trata disso: se uma cópia falha, arranca outra; se o tráfego cresce à noite, pode juntar mais cópias; e quando lançamos uma versão nova, faz a troca aos poucos para os utilizadores não verem downtime.\n\nPara o negócio, isso quer dizer lançamentos mais fiáveis, menos downtime e capacidade para mais utilizadores sem alguém a fazer isso à mão de noite.",
      rubric: [
        "Analogia simples, sem jargão (ex.: contentor de transporte)",
        "Docker: empacota a app → corre igual em todo o lado",
        "Kubernetes: mantém a correr, reinicia, escala, lança sem downtime",
        "Valor para o negócio: fiabilidade, menos downtime, aguenta crescimento",
      ],
    },
  },
  quiz("pitch", "consultancy-process-quiz", 1, 2, {
    title: "How consultancy hiring usually works",
    prompt: "In many Portuguese IT consultancies, what does the process usually look like for a role on a client project?",
    options: [
      "One 5-minute call and you start tomorrow",
      "Only a written exam",
      "HR screening (motivation, availability, salary, English) → technical interview → often an interview with the client team → offer",
      "The client never talks to you",
    ],
    explanation: "Prepare for the client interview too: it's usually technical + \"would we like working with this person?\". Ask which client/project and which stage you're in.",
  }, {
    title: "Como costuma ser o recrutamento numa consultora",
    prompt: "Em muitas consultoras de TI em Portugal, como costuma ser o processo para uma vaga num projeto de cliente?",
    options: [
      "Uma chamada de 5 minutos e começa amanhã",
      "Só um exame escrito",
      "Triagem de RH (motivação, disponibilidade, salário, inglês) → entrevista técnica → muitas vezes uma entrevista com a equipa do cliente → proposta",
      "O cliente nunca fala consigo",
    ],
    explanation: "Prepare-se também para a entrevista com o cliente: costuma ser técnica + \"gostaríamos de trabalhar com esta pessoa?\". Pergunte qual é o cliente/projeto e em que fase está.",
  }),
  quiz("pitch", "consultancy-questions-quiz", 2, 0, {
    title: "Good questions for a consultancy",
    prompt: "At the end of a consultancy interview they ask \"Any questions?\". Which set is the most useful?",
    options: [
      "Which client and project would I join, what's the team and stack there, is it remote/hybrid/on-site, and how do you support training and career growth between projects?",
      "How many holidays, and can I leave early on Fridays?",
      "No questions, everything is clear",
      "What does your company do?",
    ],
    explanation: "Shows you're thinking about the actual work and growth. Also good: \"What does success look like in the first 3 months?\"",
  }, {
    title: "Boas perguntas para uma consultora",
    prompt: "No fim de uma entrevista numa consultora perguntam \"Tem alguma pergunta?\". Que conjunto é o mais útil?",
    options: [
      "Em que cliente e projeto entraria, como é a equipa e a stack lá, é remoto/híbrido/presencial, e como apoiam a formação e a progressão entre projetos?",
      "Quantos dias de férias, e posso sair mais cedo às sextas?",
      "Nenhuma pergunta, está tudo claro",
      "O que faz a vossa empresa?",
    ],
    explanation: "Mostra que está a pensar no trabalho real e no crescimento. Também é boa: \"Como é o sucesso nos primeiros 3 meses?\"",
  }),
  quiz("pitch", "english-b2-c1-quiz", 1, 3, {
    title: "What B2–C1 English means in an interview",
    prompt: "The role asks for **English B2–C1**. What will they most likely check?",
    options: [
      "A grammar exam with no mistakes allowed",
      "Your accent sounds native",
      "Only your written CV",
      "That you can hold a technical conversation: explain your work, a decision and a problem clearly, understand questions and ask for clarification",
    ],
    explanation: "Fluency and clarity beat perfect grammar. Useful phrases: \"Could you rephrase that?\", \"Let me think for a second\", \"What I mean is…\".",
  }, {
    title: "O que significa inglês B2–C1 numa entrevista",
    prompt: "A vaga pede **inglês B2–C1**. O que é mais provável que verifiquem?",
    options: [
      "Um exame de gramática sem erros permitidos",
      "Que o seu sotaque parece nativo",
      "Só o seu CV escrito",
      "Que consegue ter uma conversa técnica: explicar o seu trabalho, uma decisão e um problema com clareza, perceber as perguntas e pedir esclarecimentos",
    ],
    explanation: "Fluência e clareza valem mais do que gramática perfeita. Frases úteis: \"Could you rephrase that?\", \"Let me think for a second\", \"What I mean is…\".",
  }),
];
