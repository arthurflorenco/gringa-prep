import type { ExerciseInput } from "@/lib/content/schema";
import { quiz } from "./_helpers";

/**
 * Triagem de RH quando a vaga pede uma stack que ainda não dominas (ex.: Java + Angular vindo de TS/React/Node).
 * As respostas-modelo são honestas: não inventam anos de experiência. Usam o mesmo percurso de exemplo de
 * career-client.ts (~3 anos full stack em TS, antes automação industrial) — troca os detalhes pelos teus.
 */
type Beh = { title: string; prompt: string; rubric: string[]; modelAnswer: string };
const behavioral = (topic: string, id: string, difficulty: 1 | 2 | 3, rubricKeys: string[][], en: Beh, pt: Beh, timeLimitSec = 90): ExerciseInput => ({
  id,
  kind: "behavioral",
  topic,
  title: en.title,
  prompt: en.prompt,
  difficulty,
  estimatedMin: 4,
  tags: ["behavioral", "hr-screening"],
  timeLimitSec,
  rubric: en.rubric,
  rubricKeys,
  modelAnswer: en.modelAnswer,
  pt,
});

export const exercises: ExerciseInput[] = [
  behavioral(
    "pitch",
    "hr-years-gap",
    2,
    [
      ["honest", "honesto", "don't have", "nao tenho", "not seven", "nao sete", "years", "anos"],
      ["typescript", "angular is", "o angular e", "react", "node"],
      ["java", "oop", "object", "objetos", "typed", "tipad", "spring"],
      ["learn", "aprend", "studying", "estudar", "estou a", "course", "curso", "already", "ja "],
      ["example", "exemplo", "python", "automation", "automacao", "new stack", "nova stack"],
    ],
    {
      title: "\"The role asks for 7+ years of Java and Angular\"",
      prompt:
        "HR screening: **\"This role asks for more than seven years of Java and Angular. You don't have that. Why should we move forward with you?\"**\n\nDon't apologise and don't exaggerate: be honest, show what transfers, and give one example of how fast you learn.",
      rubric: [
        "Honest: says clearly what experience you have (and don't)",
        "What transfers: TypeScript, components (React → Angular)",
        "Java: typed OOP and back-end concepts you already use (APIs, SQL, tests)",
        "What you are already doing to close the gap",
        "One concrete example of learning a new stack fast",
      ],
      modelAnswer:
        "I'll be honest: I don't have seven years with Java and Angular. I have about three years as a full stack developer with TypeScript, React, Node and PostgreSQL.\n\nBut a lot of it transfers. Angular is written in TypeScript, which I use every day, and the ideas are the same as in React: components, inputs and outputs, services and tests. On the back-end, Java is a typed, object-oriented language, and I already build REST APIs, design Postgres schemas and write tests, so the concepts are familiar; what's new is the syntax and the Spring ecosystem.\n\nI'm already studying both: Java with Spring Boot, and Angular with services, RxJS and testing with Jest.\n\nAnd I've done this before: I came from six years in industrial automation, learned web development, and I'm now working in production with a stack I didn't know three years ago. I learn fast when I'm on a real project with a good team.",
    },
    {
      title: "\"A vaga pede 7+ anos de Java e Angular\"",
      prompt:
        "Triagem de RH: **\"Esta vaga pede mais de sete anos de Java e Angular. Não tem isso. Porque devemos avançar consigo?\"**\n\nNão peças desculpa nem exageres: sê honesto, mostra o que se transfere e dá um exemplo de como aprendes depressa.",
      rubric: [
        "Honesto: diz claramente a experiência que tem (e a que não tem)",
        "O que se transfere: TypeScript, componentes (React → Angular)",
        "Java: OOP tipada e conceitos de back-end que já usa (APIs, SQL, testes)",
        "O que já está a fazer para fechar a lacuna",
        "Um exemplo concreto de aprender uma stack nova depressa",
      ],
      modelAnswer:
        "Vou ser honesto: não tenho sete anos de Java e Angular. Tenho cerca de três anos como developer full stack com TypeScript, React, Node e PostgreSQL.\n\nMas muito disso transfere-se. O Angular é escrito em TypeScript, que uso todos os dias, e as ideias são as mesmas do React: componentes, inputs e outputs, services e testes. No back-end, o Java é uma linguagem tipada e orientada a objetos, e eu já construo APIs REST, desenho esquemas em Postgres e escrevo testes, por isso os conceitos são familiares; o que é novo é a sintaxe e o ecossistema Spring.\n\nJá estou a estudar os dois: Java com Spring Boot, e Angular com services, RxJS e testes com Jest.\n\nE já fiz isto antes: vim de seis anos em automação industrial, aprendi desenvolvimento web e hoje trabalho em produção com uma stack que não conhecia há três anos. Aprendo depressa quando estou num projeto real com uma boa equipa.",
    },
  ),
  behavioral(
    "pitch",
    "pitch-why-java-angular",
    2,
    [
      ["back-end", "backend", "java"],
      ["angular", "typescript", "front-end", "frontend"],
      ["full stack", "full-stack", "both", "os dois", "ambos"],
      ["insurance", "seguros", "e-per", "enterprise", "large", "grande", "domain", "dominio"],
      ["grow", "crescer", "learn", "aprender", "team", "equipa"],
    ],
    {
      title: "\"Why this role, with Java and Angular?\"",
      prompt:
        "HR screening: **\"Your background is React and Node. Why are you interested in a Java and Angular role?\"**\n\nAbout 45–60 seconds. Connect it to what you want to learn and to their project.",
      rubric: [
        "Wants to go deeper into the back-end, and Java is the enterprise standard",
        "Angular is TypeScript: a natural step from React",
        "Wants to stay full stack",
        "Interest in their context: a large project / the insurance domain",
        "Wants to grow inside a team with experienced developers",
      ],
      modelAnswer:
        "Two reasons. First, I want to go deeper into the back-end, and Java with Spring is the standard for large enterprise systems, like insurance platforms. Learning it in a real project is the best way to grow as a back-end developer.\n\nSecond, I want to stay full stack, and Angular is a natural step for me: it's TypeScript, and the ideas of components, services and testing are the same ones I use with React.\n\nI also like that it's a large, long-term project in a domain like life insurance, where quality and testing really matter. And I'd be joining a team with experienced Java and Angular developers, which is exactly the environment where I learn fastest.",
    },
    {
      title: "\"Porquê esta vaga, com Java e Angular?\"",
      prompt:
        "Triagem de RH: **\"O seu percurso é React e Node. Porque tem interesse numa vaga de Java e Angular?\"**\n\nCerca de 45–60 segundos. Liga ao que queres aprender e ao projeto deles.",
      rubric: [
        "Quer ir mais fundo no back-end, e o Java é o padrão empresarial",
        "O Angular é TypeScript: um passo natural vindo do React",
        "Quer continuar full stack",
        "Interesse no contexto deles: um projeto grande / o domínio dos seguros",
        "Quer crescer numa equipa com developers experientes",
      ],
      modelAnswer:
        "Por duas razões. Primeiro, quero ir mais fundo no back-end, e o Java com Spring é o padrão para grandes sistemas empresariais, como plataformas de seguros. Aprendê-lo num projeto real é a melhor forma de crescer como developer back-end.\n\nSegundo, quero continuar full stack, e o Angular é um passo natural para mim: é TypeScript, e as ideias de componentes, services e testes são as mesmas que uso com React.\n\nTambém gosto de ser um projeto grande e de longo prazo num domínio como os seguros de vida, onde a qualidade e os testes contam mesmo. E ia juntar-me a uma equipa com developers experientes em Java e Angular, que é exatamente o ambiente onde aprendo mais depressa.",
    },
  ),
  behavioral(
    "pitch",
    "hr-hybrid-porto",
    1,
    [
      ["porto", "office", "escritorio", "hybrid", "hibrido"],
      ["days", "dias", "per week", "por semana", "how many", "quantos"],
      ["available", "disponivel", "start", "comecar", "notice", "aviso previo", "january", "janeiro"],
    ],
    {
      title: "\"The role is hybrid in Porto — does that work for you?\"",
      prompt:
        "HR screening: **\"The role is hybrid, at our office in Porto. Does that work for you? And when could you start?\"**\n\n_Adapt the model answer to your real situation (where you live, how you'd commute, your notice period)._",
      rubric: [
        "A clear yes (or the honest condition) about working from Porto",
        "Asks how many days per week are in the office",
        "Availability: when you could start / notice period",
      ],
      modelAnswer:
        "Yes, that works for me. I'm happy to be in the office in Porto; I actually like having some days with the team in person, especially when I'm joining a new project.\n\nHow many days per week are you expecting in the office?\n\nAs for the start date, I could start in January. [Replace with your real availability and notice period.]",
    },
    {
      title: "\"A vaga é híbrida no Porto — funciona para si?\"",
      prompt:
        "Triagem de RH: **\"A vaga é híbrida, no nosso escritório do Porto. Funciona para si? E quando poderia começar?\"**\n\n_Adapta a resposta-modelo à tua situação real (onde vives, como te deslocavas, o teu aviso prévio)._",
      rubric: [
        "Um sim claro (ou a condição honesta) sobre trabalhar no Porto",
        "Pergunta quantos dias por semana são no escritório",
        "Disponibilidade: quando pode começar / aviso prévio",
      ],
      modelAnswer:
        "Sim, funciona para mim. Estou à vontade para ir ao escritório no Porto; aliás, gosto de ter alguns dias presenciais com a equipa, sobretudo quando entro num projeto novo.\n\nQuantos dias por semana esperam no escritório?\n\nQuanto à data de início, poderia começar em janeiro. [Troca pela tua disponibilidade e aviso prévio reais.]",
    },
    60,
  ),
  quiz(
    "pitch",
    "hr-gap-honesty-quiz",
    1,
    2,
    {
      title: "You don't meet a requirement",
      prompt: "The ad asks for 7+ years of Java. You have none in production. The recruiter asks: **\"How much Java experience do you have?\"** What's the best answer?",
      options: [
        "\"Quite a lot, I use it all the time.\" — they won't check.",
        "\"None, sorry.\" — and stop there.",
        "\"Not in production. I've been studying it with Spring Boot, and my back-end experience with TypeScript and Postgres transfers: APIs, SQL, tests.\"",
        "Change the subject to React, which you know well.",
      ],
      explanation:
        "Recruiters check, and the technical interview will expose an exaggeration. Saying \"none\" and stopping wastes the chance to show what transfers. The best answer is **honest + what you're doing about it + what transfers**. Many ads list an ideal profile; the recruiter is checking whether you could grow into it.",
    },
    {
      title: "Não cumpres um requisito",
      prompt: "O anúncio pede 7+ anos de Java. Não tens nenhum em produção. A recrutadora pergunta: **\"Quanta experiência tem com Java?\"** Qual é a melhor resposta?",
      options: [
        "\"Bastante, uso-o sempre.\" — não vão confirmar.",
        "\"Nenhuma, desculpe.\" — e parar aí.",
        "\"Em produção, não. Tenho estado a estudá-lo com Spring Boot, e a minha experiência de back-end com TypeScript e Postgres transfere-se: APIs, SQL, testes.\"",
        "Mudar de assunto para React, que conheces bem.",
      ],
      explanation:
        "Os recrutadores confirmam, e a entrevista técnica expõe um exagero. Dizer \"nenhuma\" e parar desperdiça a oportunidade de mostrar o que se transfere. A melhor resposta é **honesta + o que estás a fazer em relação a isso + o que se transfere**. Muitos anúncios descrevem um perfil ideal; a recrutadora está a ver se podes crescer até lá.",
    },
    ["hr-screening"],
  ),
  quiz(
    "pitch",
    "hr-french-quiz",
    1,
    1,
    {
      title: "\"French is a plus\"",
      prompt: "The ad says English is mandatory and **French is a plus**. You don't speak French. The recruiter asks about languages. What do you say?",
      options: [
        "Say you speak some French, since it's only a plus.",
        "Give your English level with an example of how you use it, and say plainly that you don't speak French (and that you're open to learning it if the project needs it).",
        "Don't mention French at all, even if they ask.",
        "Say French is not important for a developer.",
      ],
      explanation:
        "\"Nice to have\" means they will hire without it. Be clear about what's mandatory (your English, with a concrete example) and honest about the extra. Showing openness to learn is a good signal; arguing that it doesn't matter is not.",
    },
    {
      title: "\"Francês é uma vantagem\"",
      prompt: "O anúncio diz que o inglês é obrigatório e que o **francês é uma vantagem**. Não falas francês. A recrutadora pergunta pelas línguas. O que dizes?",
      options: [
        "Dizer que falas algum francês, já que é só uma vantagem.",
        "Dar o teu nível de inglês com um exemplo de como o usas e dizer com naturalidade que não falas francês (e que estás aberto a aprendê-lo se o projeto precisar).",
        "Não mencionar o francês, mesmo que perguntem.",
        "Dizer que o francês não é importante para um developer.",
      ],
      explanation:
        "\"Nice to have\" quer dizer que contratam sem isso. Sê claro no que é obrigatório (o teu inglês, com um exemplo concreto) e honesto no extra. Mostrar abertura para aprender é um bom sinal; argumentar que não importa não é.",
    },
    ["hr-screening"],
  ),
];
