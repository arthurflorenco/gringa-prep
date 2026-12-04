import type { ExerciseInput } from "@/lib/content/schema";

/**
 * Reunião técnica com o cliente (consultora → cliente internacional), em inglês.
 * As respostas-modelo usam um percurso de exemplo: ~3 anos full stack (React/Next, Node/TS, Postgres),
 * antes disso automação industrial, um configurador de produtos com ecrã tátil integrado com a API de
 * um fornecedor, front-end de um agente de IA e um estúdio próprio. Troca os detalhes pelos teus.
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
  tags: ["behavioral", "client-interview"],
  timeLimitSec,
  rubric: en.rubric,
  rubricKeys,
  modelAnswer: en.modelAnswer,
  pt,
});

export const exercises: ExerciseInput[] = [
  behavioral(
    "pitch",
    "pitch-client-intro",
    2,
    [
      ["full stack", "full-stack", "three years", "3 years", "tres anos"],
      ["automation", "automacao", "problem", "problema"],
      ["configurator", "configurador", "api", "integration", "integrac"],
      ["python", "back-end", "backend", "data", "dados"],
      ["this project", "este projeto", "excited", "interested", "interessa", "motiv"],
    ],
    {
      title: "\"Tell us about yourself\" — to the client team (English)",
      prompt:
        "First minute of the technical meeting with the client: **\"Nice to meet you. Could you start by telling us a bit about yourself?\"**\n\nAim for about 60–90 seconds: who you are, one or two projects, what you're good at, and why this project.",
      rubric: [
        "Who you are: full stack, ~3 years, the stack you use",
        "Where you come from (automation) and what it gave you",
        "One concrete project with a technical highlight",
        "Bridge to this role: back-end, Python, data",
        "Why this project, in one sentence",
      ],
      modelAnswer:
        "Sure. I'm a full stack developer with about three years of experience, mostly with TypeScript: React and Next.js on the front-end, Node on the back-end, and PostgreSQL.\n\nBefore software I worked for six years in industrial automation, and that's where I got into solving problems with technology.\n\nIn my current job, the main project is a touchscreen product configurator for a showroom: customers browse products, build a cart and get a quote. The hardest part was the integration with the supplier's API, which is the core of the product. I also worked on the company website with a client area where customers follow the progress of their order, and before that on the front-end of an AI assistant that integrated different LLM providers.\n\nOver the last months I've been moving more towards the back-end, and I've been working with Python and data pipelines in my own projects. That's why this project interests me: a Python back-end with data pipelines and Kubernetes is exactly where I want to grow, and I'd bring my experience with APIs, Postgres and React.",
    },
    {
      title: "\"Fala-nos de ti\" — para a equipa do cliente (inglês)",
      prompt:
        "Primeiro minuto da reunião técnica com o cliente: **\"Prazer em conhecer-te. Podes começar por falar um pouco de ti?\"**\n\nApontar para 60–90 segundos: quem és, um ou dois projetos, em que és bom e porquê este projeto.",
      rubric: [
        "Quem és: full stack, ~3 anos, a stack que usas",
        "De onde vens (automação) e o que isso te deu",
        "Um projeto concreto com um destaque técnico",
        "Ponte para esta vaga: back-end, Python, dados",
        "Porquê este projeto, numa frase",
      ],
      modelAnswer:
        "Claro. Sou developer full stack com cerca de três anos de experiência, sobretudo com TypeScript: React e Next.js no front-end, Node no back-end e PostgreSQL.\n\nAntes do software trabalhei seis anos em automação industrial, e foi aí que ganhei o gosto por resolver problemas com tecnologia.\n\nNo meu trabalho atual, o projeto principal é um configurador de produtos com ecrã tátil para um showroom: os clientes navegam pelos produtos, montam um carrinho e recebem um orçamento. A parte mais difícil foi a integração com a API do fornecedor, que é o coração do produto. Também trabalhei no site da empresa, com uma área onde os clientes acompanham o andamento da obra, e antes disso no front-end de um assistente de IA que integrava diferentes fornecedores de LLM.\n\nNos últimos meses tenho ido mais para o back-end, e tenho trabalhado com Python e pipelines de dados nos meus projetos. Por isso este projeto interessa-me: um back-end em Python com pipelines de dados e Kubernetes é exatamente onde quero crescer, e traria a minha experiência com APIs, Postgres e React.",
    },
    90,
  ),
  behavioral(
    "behavioral-star",
    "star-biggest-challenge",
    2,
    [
      ["configurator", "configurador", "showroom", "touchscreen", "ecra tatil"],
      ["supplier", "fornecedor", "api", "integration", "integrac"],
      ["i ", "eu ", "my part", "a minha parte", "i built", "construi", "i wrote", "escrevi"],
      ["mapping", "mapeamento", "cache", "test", "teste", "retry", "log"],
      ["result", "resultado", "learned", "aprendi", "now", "agora"],
    ],
    {
      title: "\"What was your biggest challenge, and why?\" (STAR)",
      prompt:
        "You were asked this in English in the HR call. The client may ask again, so prepare a stronger version: **\"What was the biggest challenge in your professional experience, and why?\"**\n\nUse **STAR** (Situation, Task, Action, Result), pick a **technical** challenge, and say what **you** did. The model answer uses the supplier-API story — replace the details with what really happened.",
      rubric: [
        "Situation: the project in one or two sentences",
        "Task: why it was hard (the supplier API integration)",
        "Action: what YOU did, with concrete technical steps",
        "Technical details: mapping, caching, tests, retries, logging",
        "Result + what you learned",
      ],
      modelAnswer:
        "The biggest technical challenge was in my current job, on a touchscreen product configurator for our showroom. Customers choose products, configure them, and get a cart and a quote right there.\n\nThe hard part was the integration with the supplier's API, because the products, options and prices all come from it. Their data didn't match the way our customers think about the products, and we couldn't make the showroom depend on the API being fast at every click.\n\nMy part was the integration layer. I wrote a mapping from the supplier's data to our own product model, so the rest of the app only talks to our model. I added caching so the configurator stays fast, and retries with logging for when the API fails, so we can see what happened. I also wrote tests for the mapping with real examples of their responses, because that's where the bugs were.\n\nAs a result, the configurator is used in the showroom, and when the supplier changes something, we fix it in one place. What I learned is to treat an external API as something that will fail and change, and to put a clear boundary around it.",
    },
    {
      title: "\"Qual foi o teu maior desafio, e porquê?\" (STAR)",
      prompt:
        "Perguntaram-te isto em inglês na chamada de RH. O cliente pode voltar a perguntar, por isso prepara uma versão mais forte: **\"Qual foi o maior desafio da tua experiência profissional, e porquê?\"**\n\nUsa **STAR** (Situação, Tarefa, Ação, Resultado), escolhe um desafio **técnico** e diz o que **tu** fizeste. A resposta-modelo usa a história da API do fornecedor — troca os detalhes pelo que aconteceu de verdade.",
      rubric: [
        "Situação: o projeto em uma ou duas frases",
        "Tarefa: porque foi difícil (a integração com a API do fornecedor)",
        "Ação: o que TU fizeste, com passos técnicos concretos",
        "Detalhes técnicos: mapeamento, cache, testes, retries, logs",
        "Resultado + o que aprendeste",
      ],
      modelAnswer:
        "O maior desafio técnico foi no meu trabalho atual, num configurador de produtos com ecrã tátil para o nosso showroom. Os clientes escolhem produtos, configuram-nos e recebem logo um carrinho e um orçamento.\n\nA parte difícil foi a integração com a API do fornecedor, porque os produtos, as opções e os preços vêm todos dela. Os dados deles não batiam com a forma como os nossos clientes pensam nos produtos, e não podíamos pôr o showroom a depender de a API ser rápida em cada clique.\n\nA minha parte foi a camada de integração. Escrevi um mapeamento dos dados do fornecedor para o nosso próprio modelo de produto, para o resto da app só falar com o nosso modelo. Acrescentei cache para o configurador continuar rápido, e retries com logs para quando a API falha, para vermos o que aconteceu. Também escrevi testes para o mapeamento com exemplos reais das respostas deles, porque era aí que estavam os bugs.\n\nComo resultado, o configurador é usado no showroom, e quando o fornecedor muda alguma coisa corrigimos num só sítio. O que aprendi foi a tratar uma API externa como algo que vai falhar e mudar, e a pôr uma fronteira clara à volta dela.",
    },
    150,
  ),
  behavioral(
    "behavioral-star",
    "star-understanding-client",
    2,
    [
      ["client", "cliente", "requirement", "requisito", "what they want", "o que querem"],
      ["question", "pergunta", "why", "porque", "problem", "problema"],
      ["prototype", "prototipo", "mockup", "early", "cedo", "demo"],
      ["written", "escrito", "confirm", "confirmar", "summary", "resumo", "acceptance", "aceitacao"],
      ["result", "resultado", "less rework", "menos retrabalho", "learned", "aprendi"],
    ],
    {
      title: "\"Tell me about understanding what a client really wants\"",
      prompt:
        "In the HR call you said your biggest challenge was **understanding exactly what clients want**. It's a good topic — if you tell it as a story with actions. Practise: **\"Tell me about a time it was hard to understand what a client or stakeholder wanted. What did you do?\"**\n\nThe model answer is an example — tell your own story with real details.",
      rubric: [
        "The situation: a client with a vague or changing request",
        "Ask about the problem behind the request (why), not just the feature",
        "Show something early: prototype/mockup/demo",
        "Confirm in writing: summary, acceptance criteria",
        "Result + what you do differently now",
      ],
      modelAnswer:
        "In my own studio I build websites for small businesses, and one client kept asking for changes after every delivery. They said they wanted the site to look nicer, but that wasn't something I could build.\n\nSo I changed how I start projects. In the first meeting I ask about the problem behind the request: who visits the site, what they should do there, and how the client will know it's working. Often \"nicer\" really meant \"customers can't find the contact form\".\n\nThen I show something early, a clickable prototype in the first days instead of a finished site after weeks, so we disagree when changes are cheap. After each meeting I send a short written summary with what we agreed and what \"done\" means, and the client confirms it.\n\nThe result was much less rework, and the client was happier because they felt heard. I do the same in teams now: before starting a ticket, I make sure I understand the problem and the acceptance criteria, and I ask early instead of guessing.",
    },
    {
      title: "\"Fala-me de perceber o que um cliente quer de verdade\"",
      prompt:
        "Na chamada de RH disseste que o teu maior desafio era **perceber exatamente o que os clientes querem**. É um bom tema — se o contares como uma história com ações. Treina: **\"Fala-me de uma vez em que foi difícil perceber o que um cliente ou stakeholder queria. O que fizeste?\"**\n\nA resposta-modelo é um exemplo — conta a tua história com detalhes reais.",
      rubric: [
        "A situação: um cliente com um pedido vago ou que muda",
        "Perguntar pelo problema por trás do pedido (porquê), não só pela funcionalidade",
        "Mostrar algo cedo: protótipo/mockup/demo",
        "Confirmar por escrito: resumo, critérios de aceitação",
        "Resultado + o que fazes diferente agora",
      ],
      modelAnswer:
        "No meu estúdio faço sites para pequenos negócios, e um cliente pedia alterações depois de cada entrega. Dizia que queria o site mais bonito, mas isso não era algo que eu conseguisse construir.\n\nEntão mudei a forma como começo os projetos. Na primeira reunião pergunto pelo problema por trás do pedido: quem visita o site, o que deve fazer lá e como é que o cliente vai saber que está a funcionar. Muitas vezes \"mais bonito\" queria dizer \"os clientes não encontram o formulário de contacto\".\n\nDepois mostro algo cedo, um protótipo clicável nos primeiros dias em vez de um site acabado ao fim de semanas, para discordarmos quando as mudanças ainda são baratas. Depois de cada reunião envio um resumo escrito curto com o que combinámos e o que quer dizer \"feito\", e o cliente confirma.\n\nO resultado foi muito menos retrabalho, e o cliente ficou mais contente porque se sentiu ouvido. Faço o mesmo em equipa: antes de começar uma tarefa, garanto que percebo o problema e os critérios de aceitação, e pergunto cedo em vez de adivinhar.",
    },
    150,
  ),
  behavioral(
    "pitch",
    "pitch-team-role",
    2,
    [
      ["team", "equipa", "three", "tres", "colleagues", "colegas"],
      ["i built", "i implemented", "i was responsible", "implementei", "fui responsavel", "construi", "my part", "a minha parte"],
      ["client area", "area de cliente", "feature", "funcionalidade", "api", "endpoint"],
      ["review", "pull request", "learn", "aprend", "decision", "decis"],
      ["next", "now", "agora", "more ownership", "mais responsabilidade", "grow", "crescer"],
    ],
    {
      title: "\"What was your role in the team?\"",
      prompt:
        "In the HR call you said: *\"I was the junior, I took tasks and did them, I didn't decide much.\"* It's honest, but it undersells you. Clients want to know **what you delivered** and **how you work with others**.\n\nPractise: **\"You built that website with two colleagues. What exactly was your role?\"**\n\nIn the model answer, swap the example feature for the ones you really built.",
      rubric: [
        "Context: team size and how work was split",
        "What YOU built — concrete features, end to end",
        "One technical detail you owned",
        "How you worked with the others (reviews, learning, proposing ideas)",
        "What you want next: more ownership",
      ],
      modelAnswer:
        "We were a team of three, and we built the company website from scratch with React, Next.js, Node and TypeScript, with PostgreSQL on Supabase. I was the most junior person, so the architecture decisions were mostly made by the more senior colleagues, and I learned a lot from that.\n\nMy part was implementing features end to end. For example, I built a large part of the client area, where customers log in and follow the progress of their order: the pages in Next.js, the API endpoints in Node, and the queries in Postgres.\n\nWe worked with pull requests and code reviews, so my code was reviewed and I also reviewed theirs, which is how I learned the codebase quickly. When I saw something that could be better, I proposed it in the review or in our planning.\n\nNow I'm ready for more ownership: I want to take a feature from the requirement to production, and that's one of the reasons I'm looking for a bigger team and project.",
    },
    {
      title: "\"Qual era o teu papel na equipa?\"",
      prompt:
        "Na chamada de RH disseste: *\"Eu era o júnior, pegava nas tarefas e fazia, não decidia muito.\"* É honesto, mas vende-te por baixo. Os clientes querem saber **o que entregaste** e **como trabalhas com os outros**.\n\nTreina: **\"Construíste esse site com dois colegas. Qual era exatamente o teu papel?\"**\n\nNa resposta-modelo, troca a funcionalidade de exemplo pelas que construíste de verdade.",
      rubric: [
        "Contexto: tamanho da equipa e como o trabalho era dividido",
        "O que TU construíste — funcionalidades concretas, de ponta a ponta",
        "Um detalhe técnico que foi teu",
        "Como trabalhavas com os outros (reviews, aprender, propor ideias)",
        "O que queres a seguir: mais responsabilidade",
      ],
      modelAnswer:
        "Éramos uma equipa de três e construímos o site da empresa do zero com React, Next.js, Node e TypeScript, com PostgreSQL no Supabase. Eu era o mais júnior, por isso as decisões de arquitetura eram tomadas sobretudo pelos colegas mais seniores, e aprendi muito com isso.\n\nA minha parte era implementar funcionalidades de ponta a ponta. Por exemplo, construí grande parte da área de cliente, onde os clientes entram e acompanham o andamento da obra: as páginas em Next.js, os endpoints da API em Node e as queries no Postgres.\n\nTrabalhávamos com pull requests e code reviews, por isso o meu código era revisto e eu também revia o deles, e foi assim que aprendi a base de código depressa. Quando via algo que podia ser melhor, propunha na review ou no planeamento.\n\nAgora estou pronto para mais responsabilidade: quero levar uma funcionalidade do requisito até à produção, e essa é uma das razões por que procuro uma equipa e um projeto maiores.",
    },
    120,
  ),
  behavioral(
    "pitch",
    "hr-python-experience",
    3,
    [
      ["honest", "honesto", "typescript", "node", "professional", "profissional"],
      ["python", "my own projects", "meus projetos", "projetos pessoais", "personal projects"],
      ["same concepts", "mesmos conceitos", "api", "sql", "postgres", "testing", "testes", "transfer"],
      ["fastapi", "pytest", "pandas", "kedro", "pipeline"],
      ["ramp up", "learn fast", "aprender depressa", "first weeks", "primeiras semanas", "pair", "review"],
    ],
    {
      title: "\"The role asks for 4+ years of Python. How much have you used it?\"",
      prompt:
        "The job ad asks for **\"4+ years of experience with Python and TypeScript\"**. The client may ask directly: **\"How much Python have you done, professionally?\"**\n\nThe goal: be honest without underselling yourself — say what transfers, what you've done in Python, and how you'll close the gap. Only mention Python tools you have really used — the exercises in this app count as practice.",
      rubric: [
        "Honest: professional experience is mostly TypeScript/Node",
        "What you've done in Python (own projects, studies) — concrete",
        "What transfers: APIs, SQL/Postgres, testing, CI, Docker",
        "Python stack you know: FastAPI, pytest, pandas, Kedro concepts",
        "Plan to ramp up quickly in their codebase",
      ],
      modelAnswer:
        "I'll be honest: professionally, most of my three years have been in TypeScript, with Node on the back-end and React on the front-end. Python I've used in my own projects and in my studies, not yet in a production team.\n\nWhat I bring is the back-end experience itself. I've built REST APIs, designed tables and written queries in Postgres, integrated external APIs, written tests and worked with CI. Those are the same concepts in Python; what changes is the syntax and the tools.\n\nIn Python I've been working with FastAPI and Pydantic for APIs, pytest for tests, and plain Python and pandas for data processing, and I've studied how Kedro organizes pipelines with nodes, pipelines and the data catalog.\n\nIn the first weeks I'd read the code and the tests, ask for reviews focused on idiomatic Python, and start with well-defined tickets. I learn fast when I'm working on a real codebase, and I'm motivated, because moving to a Python back-end is exactly the direction I want.",
    },
    {
      title: "\"A vaga pede 4+ anos de Python. Quanto o usaste?\"",
      prompt:
        "O anúncio pede **\"4+ anos de experiência com Python e TypeScript\"**. O cliente pode perguntar diretamente: **\"Quanto Python fizeste, profissionalmente?\"**\n\nO objetivo: ser honesto sem te vender por baixo — dizer o que se transfere, o que fizeste em Python e como vais fechar a diferença. Só menciona ferramentas de Python que usaste de verdade — os exercícios desta app contam como prática.",
      rubric: [
        "Honesto: a experiência profissional é sobretudo TypeScript/Node",
        "O que fizeste em Python (projetos próprios, estudo) — concreto",
        "O que se transfere: APIs, SQL/Postgres, testes, CI, Docker",
        "Stack Python que conheces: FastAPI, pytest, pandas, conceitos de Kedro",
        "Plano para arrancar depressa na base de código deles",
      ],
      modelAnswer:
        "Vou ser honesto: profissionalmente, a maior parte dos meus três anos foi em TypeScript, com Node no back-end e React no front-end. Python usei nos meus projetos e nos estudos, ainda não numa equipa em produção.\n\nO que trago é a experiência de back-end em si. Construí APIs REST, desenhei tabelas e escrevi queries no Postgres, integrei APIs externas, escrevi testes e trabalhei com CI. São os mesmos conceitos em Python; o que muda é a sintaxe e as ferramentas.\n\nEm Python tenho trabalhado com FastAPI e Pydantic para APIs, pytest para testes, e Python simples e pandas para processar dados, e estudei como o Kedro organiza os pipelines com nodes, pipelines e o catálogo de dados.\n\nNas primeiras semanas lia o código e os testes, pedia reviews focadas em Python idiomático e começava por tarefas bem definidas. Aprendo depressa quando trabalho numa base de código real, e estou motivado, porque passar para um back-end em Python é exatamente a direção que quero.",
    },
    120,
  ),
  behavioral(
    "pitch",
    "pitch-why-backend",
    1,
    [
      ["back-end", "backend", "enjoy", "gosto", "integration", "integrac", "api"],
      ["automation", "automacao", "systems", "sistemas", "logic", "logica"],
      ["python", "kubernetes", "pipeline", "this project", "este projeto"],
      ["front-end", "frontend", "react", "full stack", "both", "ambos"],
    ],
    {
      title: "\"Why do you want to move to the back-end?\"",
      prompt:
        "You told the recruiter you're moving towards back-end. The client will want to hear it with conviction: **\"You've done a lot of front-end. Why do you want a back-end role now?\"**",
      rubric: [
        "The back-end work you enjoyed most (APIs, integrations, data)",
        "Connection to your past (automation = systems, logic)",
        "Why this project: Python, data pipelines, Kubernetes",
        "Your front-end experience is still an asset (full stack view)",
      ],
      modelAnswer:
        "Looking back at my projects, the parts I enjoyed most were always on the back-end: the integration with the supplier's API, designing the data in Postgres, making things reliable when something fails. I like logic and systems more than pixels, which probably comes from my years in industrial automation.\n\nThis project is a good fit for that: a Python back-end with data pipelines and Kubernetes is the kind of work I want to do for the next years.\n\nAnd I don't see my front-end experience as lost. Knowing React well helps me design APIs that are easy to use from the UI, and the role values React, so I can help on that side when the team needs it.",
    },
    {
      title: "\"Porque queres passar para o back-end?\"",
      prompt:
        "Disseste à recrutadora que estás a passar para back-end. O cliente vai querer ouvir isso com convicção: **\"Fizeste muito front-end. Porque queres agora uma vaga de back-end?\"**",
      rubric: [
        "O trabalho de back-end de que mais gostaste (APIs, integrações, dados)",
        "Ligação ao teu passado (automação = sistemas, lógica)",
        "Porquê este projeto: Python, pipelines de dados, Kubernetes",
        "A tua experiência de front-end continua a ser uma vantagem (visão full stack)",
      ],
      modelAnswer:
        "Olhando para os meus projetos, as partes de que mais gostei foram sempre no back-end: a integração com a API do fornecedor, desenhar os dados no Postgres, tornar as coisas fiáveis quando algo falha. Gosto mais de lógica e de sistemas do que de pixels, o que provavelmente vem dos meus anos em automação industrial.\n\nEste projeto encaixa bem nisso: um back-end em Python com pipelines de dados e Kubernetes é o tipo de trabalho que quero fazer nos próximos anos.\n\nE não vejo a minha experiência de front-end como perdida. Conhecer bem o React ajuda-me a desenhar APIs fáceis de usar a partir da interface, e a vaga valoriza React, por isso posso ajudar desse lado quando a equipa precisar.",
    },
    90,
  ),
];
