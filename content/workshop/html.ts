import type { WorkshopProjectInput } from "@/lib/workshop/schema";
import { withVideos, type ProjectDraft, page, step } from "./_helpers";
import { videos } from "./videos-html";

/* ───────────── Projeto 1: cartão de perfil ───────────── */

const IMG = '<img src="/workshop/avatar.svg" alt="Portrait of Ana Silva" />';
const H1 = "<h1>Ana Silva</h1>";
const P = "<p>Junior full-stack developer from Lisbon.</p>";
const UL = "<ul>\n  <li>HTML &amp; CSS</li>\n  <li>JavaScript</li>\n  <li>PostgreSQL</li>\n</ul>";
const A = '<a href="https://github.com/ana-silva" target="_blank" rel="noopener noreferrer">GitHub</a>';
const card = (inner: string[]) => `<main class="card">\n${inner.map((l) => l.replace(/^/gm, "  ")).join("\n")}\n</main>`;

const CSS_BODY = "body {\n  font-family: system-ui, sans-serif;\n  background-color: #f4efe8;\n}";
const CSS_BODY_FLEX = "body {\n  font-family: system-ui, sans-serif;\n  background-color: #f4efe8;\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  min-height: 100vh;\n  margin: 0;\n}";
const CSS_CARD = ".card {\n  max-width: 320px;\n  padding: 24px;\n  background-color: white;\n  border-radius: 16px;\n  text-align: center;\n}";
const CSS_IMG = ".card img {\n  width: 120px;\n  border-radius: 50%;\n}";
const T1 = "Profile card";

const profileCard: ProjectDraft = {
  id: "html-profile-card",
  track: "html",
  icon: "🪪",
  title: "Build a profile card",
  description: "Your first page: headings, paragraphs, images with alt text, lists, links — then style it with CSS and center it with flexbox.",
  start: page(T1, ""),
  pt: {
    title: "Cria um cartão de perfil",
    description: "A tua primeira página: títulos, parágrafos, imagens com texto alternativo, listas e links — e depois estilo com CSS e centrar com flexbox.",
  },
  steps: [
    step(
      "Everything you see on a page lives inside `<body>`. Add an `<h1>` element with your name inside the `body`.\n\n```html\n<h1>Ana Silva</h1>\n```",
      "Tudo o que se vê numa página fica dentro do `<body>`. Acrescenta um elemento `<h1>` com o teu nome dentro do `body`.\n\n```html\n<h1>Ana Silva</h1>\n```",
      page(T1, H1),
      [
        ["There is an h1 inside the body", "Há um h1 dentro do body", `expect($("body h1")).toBeTruthy();`],
        ["The h1 has text", "O h1 tem texto", `expect(text("h1").length > 0).toBe(true);`],
      ],
      [["Elements have an opening and a closing tag: `<h1>…</h1>`."], ["Os elementos têm uma tag de abertura e uma de fecho: `<h1>…</h1>`."]],
    ),
    step(
      "Below the `h1`, add a `<p>` (paragraph) that says what you do, e.g. *Junior full-stack developer from Lisbon.*",
      "Por baixo do `h1`, acrescenta um `<p>` (parágrafo) a dizer o que fazes, ex.: *Junior full-stack developer from Lisbon.*",
      page(T1, `${H1}\n${P}`),
      [
        ["A p comes right after the h1", "Há um p logo a seguir ao h1", `expect($("h1 + p")).toBeTruthy();`],
        ["The paragraph has some text", "O parágrafo tem texto", `expect(text("p").length >= 5).toBe(true);`],
      ],
    ),
    step(
      "Add an image **above** the `h1`:\n\n```html\n<img src=\"/workshop/avatar.svg\" alt=\"Portrait of Ana Silva\" />\n```\n\n`img` has no closing tag. The `alt` text describes the image for screen readers and when it fails to load — interviewers love asking about it.",
      "Acrescenta uma imagem **por cima** do `h1`:\n\n```html\n<img src=\"/workshop/avatar.svg\" alt=\"Portrait of Ana Silva\" />\n```\n\nO `img` não tem tag de fecho. O texto `alt` descreve a imagem para leitores de ecrã e quando ela não carrega — os entrevistadores adoram perguntar isto.",
      page(T1, `${IMG}\n${H1}\n${P}`),
      [
        ["There is an img with a src", "Há um img com src", `expect($("img")?.getAttribute("src")).toBeTruthy();`],
        ["The img has a descriptive alt (3+ characters)", "O img tem um alt descritivo (3+ caracteres)", `expect(($("img")?.getAttribute("alt") ?? "").trim().length >= 3).toBe(true);`],
        ["The img comes before the h1", "O img vem antes do h1", `expect($("img + h1")).toBeTruthy();`],
      ],
    ),
    step(
      "Group the card's content: wrap the `img`, `h1` and `p` in a `<main class=\"card\">` element. `main` is the main content of the page; the `class` lets us style it later.",
      "Agrupa o conteúdo do cartão: envolve o `img`, o `h1` e o `p` num elemento `<main class=\"card\">`. O `main` é o conteúdo principal da página; a `class` deixa-nos estilizá-lo depois.",
      page(T1, card([IMG, H1, P])),
      [
        ["There is a main with class card", "Há um main com a classe card", `expect($("main.card")).toBeTruthy();`],
        ["The img, h1 and p are inside it", "O img, o h1 e o p estão lá dentro", `expect($$("main.card img, main.card h1, main.card p")).toHaveLength(3);`],
      ],
    ),
    step(
      "Inside the card, after the paragraph, add an **unordered list** `<ul>` with at least three `<li>` items: your skills.",
      "Dentro do cartão, depois do parágrafo, acrescenta uma **lista não ordenada** `<ul>` com pelo menos três itens `<li>`: as tuas skills.",
      page(T1, card([IMG, H1, P, UL])),
      [
        ["There is a ul inside the card", "Há um ul dentro do cartão", `expect($("main.card ul")).toBeTruthy();`],
        ["The list has at least 3 li", "A lista tem pelo menos 3 li", `expect($$("main.card ul > li").length >= 3).toBe(true);`],
      ],
      [["`&` must be written as `&amp;` in HTML."], ["O `&` escreve-se `&amp;` em HTML."]],
    ),
    step(
      "Add a link to your GitHub after the list. Links opening in a new tab should have `rel=\"noopener noreferrer\"` (security!):\n\n```html\n<a href=\"https://github.com/…\" target=\"_blank\" rel=\"noopener noreferrer\">GitHub</a>\n```",
      "Acrescenta um link para o teu GitHub depois da lista. Links que abrem num separador novo devem ter `rel=\"noopener noreferrer\"` (segurança!):\n\n```html\n<a href=\"https://github.com/…\" target=\"_blank\" rel=\"noopener noreferrer\">GitHub</a>\n```",
      page(T1, card([IMG, H1, P, UL, A])),
      [
        ["There is a link with an https href", "Há um link com href https", `expect($("main.card a[href^='https://']")).toBeTruthy();`],
        ["It opens in a new tab", "Abre num separador novo", `expect($("main.card a")?.getAttribute("target")).toBe("_blank");`],
        ["It has rel noopener", "Tem rel noopener", `expect(($("main.card a")?.getAttribute("rel") ?? "").includes("noopener")).toBe(true);`],
        ["The link has visible text", "O link tem texto visível", `expect(text("main.card a").length > 0).toBe(true);`],
      ],
    ),
    step(
      "Time for CSS. Inside `<head>`, add a `<style>` element with a rule for `body`: set `font-family` to `system-ui, sans-serif` and a `background-color`.\n\n```css\nbody {\n  font-family: system-ui, sans-serif;\n  background-color: #f4efe8;\n}\n```",
      "Hora do CSS. Dentro do `<head>`, acrescenta um elemento `<style>` com uma regra para `body`: define `font-family` como `system-ui, sans-serif` e uma `background-color`.\n\n```css\nbody {\n  font-family: system-ui, sans-serif;\n  background-color: #f4efe8;\n}\n```",
      page(T1, card([IMG, H1, P, UL, A]), CSS_BODY),
      [
        ["There is a style element in the head", "Há um elemento style no head", `expect($("head style")).toBeTruthy();`],
        ["body has a font-family", "O body tem font-family", `expect(css("body", "font-family")).toBeTruthy();`],
        ["body has a background color", "O body tem cor de fundo", `expect(css("body", "background-color") ?? css("body", "background")).toBeTruthy();`],
      ],
    ),
    step(
      "Style the card with a `.card` rule (the dot selects a class): `max-width: 320px`, `padding: 24px`, `background-color: white`, `border-radius: 16px` and `text-align: center`.",
      "Estiliza o cartão com uma regra `.card` (o ponto seleciona uma classe): `max-width: 320px`, `padding: 24px`, `background-color: white`, `border-radius: 16px` e `text-align: center`.",
      page(T1, card([IMG, H1, P, UL, A]), `${CSS_BODY}\n\n${CSS_CARD}`),
      [
        [".card has a max-width", ".card tem max-width", `expect(css(".card", "max-width")).toBeTruthy();`],
        [".card has padding", ".card tem padding", `expect(css(".card", "padding")).toBeTruthy();`],
        [".card has rounded corners", ".card tem cantos arredondados", `expect(css(".card", "border-radius")).toBeTruthy();`],
        [".card centers its text", ".card centra o texto", `expect(css(".card", "text-align")).toBe("center");`],
      ],
      [["The box model: content → padding → border → margin."], ["O box model: conteúdo → padding → border → margin."]],
    ),
    step(
      "Center the card on the screen with **flexbox**. In the `body` rule add `display: flex`, `justify-content: center`, `align-items: center`, `min-height: 100vh` and `margin: 0`.",
      "Centra o cartão no ecrã com **flexbox**. Na regra do `body` junta `display: flex`, `justify-content: center`, `align-items: center`, `min-height: 100vh` e `margin: 0`.",
      page(T1, card([IMG, H1, P, UL, A]), `${CSS_BODY_FLEX}\n\n${CSS_CARD}`),
      [
        ["body uses flexbox", "O body usa flexbox", `expect(css("body", "display")).toBe("flex");`],
        ["Centered horizontally", "Centrado na horizontal", `expect(css("body", "justify-content")).toBe("center");`],
        ["Centered vertically", "Centrado na vertical", `expect(css("body", "align-items")).toBe("center");`],
        ["body fills the screen height", "O body ocupa a altura do ecrã", `expect(css("body", "min-height")).toBe("100vh");`],
      ],
      [["`justify-content` works on the main axis (row = horizontal), `align-items` on the cross axis."], ["O `justify-content` atua no eixo principal (row = horizontal), o `align-items` no eixo cruzado."]],
    ),
    step(
      "Last touch: make the photo round. Add a rule `.card img` (an `img` inside `.card`) with `width: 120px` and `border-radius: 50%`. 🎉",
      "Último toque: deixa a foto redonda. Acrescenta uma regra `.card img` (um `img` dentro de `.card`) com `width: 120px` e `border-radius: 50%`. 🎉",
      page(T1, card([IMG, H1, P, UL, A]), `${CSS_BODY_FLEX}\n\n${CSS_CARD}\n\n${CSS_IMG}`),
      [
        [".card img has a width", ".card img tem largura", `expect(css(".card img", "width")).toBeTruthy();`],
        [".card img is round (border-radius: 50%)", ".card img é redonda (border-radius: 50%)", `expect(css(".card img", "border-radius")).toBe("50%");`],
      ],
    ),
  ],
};

/* ───────────── Projeto 2: landing page de portfólio ───────────── */

const T2 = "Portfolio";
const VIEWPORT = '<meta name="viewport" content="width=device-width, initial-scale=1" />';
const HEADER = '<header>\n  <nav>\n    <a href="#about">About</a>\n    <a href="#projects">Projects</a>\n    <a href="#contact">Contact</a>\n  </nav>\n</header>';
const ABOUT = '  <section id="about">\n    <h2>About me</h2>\n    <p>I build fast, accessible web apps with React and PostgreSQL.</p>\n  </section>';
const PROJECTS =
  '  <section id="projects">\n    <h2>Projects</h2>\n    <div class="grid">\n      <article class="project"><h3>Booking app</h3></article>\n      <article class="project"><h3>Expense tracker</h3></article>\n      <article class="project"><h3>Recipe search</h3></article>\n    </div>\n  </section>';
const FORM_1 = '      <label for="email">Email</label>\n      <input type="email" id="email" name="email" required />';
const FORM_2 = '      <label for="message">Message</label>\n      <textarea id="message" name="message"></textarea>\n      <button type="submit">Send</button>';
const contact = (inner: string) => `  <section id="contact">\n    <h2>Contact</h2>\n    <form>\n${inner}\n    </form>\n  </section>`;
const FOOTER = "<footer>\n  <p>© 2026 Ana Silva</p>\n</footer>";
const mainOf = (sections: string[]) => `<main>\n${sections.join("\n")}\n</main>`;
const FULL = [HEADER, mainOf([ABOUT, PROJECTS, contact(`${FORM_1}\n${FORM_2}`)]), FOOTER].join("\n");
const CSS_NAV = "nav {\n  display: flex;\n  gap: 16px;\n}";
const CSS_GRID = ".grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 16px;\n}";
const CSS_MEDIA = "@media (max-width: 600px) {\n  .grid {\n    grid-template-columns: 1fr;\n  }\n}";

const portfolio: ProjectDraft = {
  id: "html-portfolio",
  track: "html",
  icon: "🗂️",
  title: "Build a portfolio landing page",
  description: "Semantic HTML (header, nav, main, section, footer), an accessible form, CSS Grid and a responsive media query.",
  start: page(T2, ""),
  pt: {
    title: "Cria a landing page do teu portfólio",
    description: "HTML semântico (header, nav, main, section, footer), um formulário acessível, CSS Grid e uma media query responsiva.",
  },
  steps: [
    step(
      "Semantic tags tell browsers and screen readers what each part is. Add a `<header>` with a `<nav>` containing three links to `#about`, `#projects` and `#contact`.",
      "As tags semânticas dizem ao browser e aos leitores de ecrã o que é cada parte. Acrescenta um `<header>` com um `<nav>` que tenha três links para `#about`, `#projects` e `#contact`.",
      page(T2, HEADER),
      [
        ["There is a nav inside a header", "Há um nav dentro de um header", `expect($("header nav")).toBeTruthy();`],
        ["The nav has 3 links", "O nav tem 3 links", `expect($$("nav a")).toHaveLength(3);`],
        ["Links point to the sections", "Os links apontam para as secções", `expect($$("nav a").map((a) => a.getAttribute("href"))).toEqual(["#about", "#projects", "#contact"]);`],
      ],
    ),
    step(
      "After the header, add a `<main>` with a `<section id=\"about\">` containing an `<h2>` and a `<p>`. The `id` is what `#about` jumps to.",
      "Depois do header, acrescenta um `<main>` com uma `<section id=\"about\">` que tenha um `<h2>` e um `<p>`. O `id` é para onde o `#about` salta.",
      page(T2, `${HEADER}\n${mainOf([ABOUT])}`),
      [
        ["There is a main after the header", "Há um main depois do header", `expect($("header + main")).toBeTruthy();`],
        ["section#about has an h2 and a p", "A section#about tem um h2 e um p", `expect($("main section#about h2") && $("main section#about p")).toBeTruthy();`],
      ],
      [["Use one `h1` per page and `h2` for sections — headings should go in order."], ["Usa um `h1` por página e `h2` para as secções — os títulos devem ir por ordem."]],
    ),
    step(
      "Add `<section id=\"projects\">` with an `<h2>` and a `<div class=\"grid\">` holding three `<article class=\"project\">`, each with an `<h3>` title.",
      "Acrescenta `<section id=\"projects\">` com um `<h2>` e uma `<div class=\"grid\">` com três `<article class=\"project\">`, cada um com um título `<h3>`.",
      page(T2, `${HEADER}\n${mainOf([ABOUT, PROJECTS])}`),
      [
        ["section#projects exists inside main", "A section#projects existe dentro do main", `expect($("main section#projects")).toBeTruthy();`],
        ["It has a .grid with 3 articles", "Tem uma .grid com 3 articles", `expect($$("#projects .grid > article.project")).toHaveLength(3);`],
        ["Each project has an h3", "Cada projeto tem um h3", `expect($$("article.project h3")).toHaveLength(3);`],
      ],
    ),
    step(
      "Add `<section id=\"contact\">` with an `<h2>` and a `<form>`. Inside the form add an email field **with a label** linked by `for`/`id`:\n\n```html\n<label for=\"email\">Email</label>\n<input type=\"email\" id=\"email\" name=\"email\" required />\n```",
      "Acrescenta `<section id=\"contact\">` com um `<h2>` e um `<form>`. Dentro do form põe um campo de email **com label** ligada por `for`/`id`:\n\n```html\n<label for=\"email\">Email</label>\n<input type=\"email\" id=\"email\" name=\"email\" required />\n```",
      page(T2, `${HEADER}\n${mainOf([ABOUT, PROJECTS, contact(FORM_1)])}`),
      [
        ["There is a form in section#contact", "Há um form na section#contact", `expect($("section#contact form")).toBeTruthy();`],
        ["The input has type email and is required", "O input é type email e required", `const i = $("form input#email"); expect(i?.getAttribute("type")).toBe("email"); expect(i?.hasAttribute("required")).toBe(true);`],
        ["A label is linked to the input", "Uma label está ligada ao input", `expect($("label[for='email']")).toBeTruthy();`],
      ],
      [["A linked label makes the field accessible and clicking the label focuses the input."], ["Uma label ligada torna o campo acessível e clicar na label foca o input."]],
    ),
    step(
      "Finish the form: a `<label for=\"message\">` + `<textarea id=\"message\">`, and a `<button type=\"submit\">Send</button>`.",
      "Termina o formulário: uma `<label for=\"message\">` + `<textarea id=\"message\">`, e um `<button type=\"submit\">Send</button>`.",
      page(T2, `${HEADER}\n${mainOf([ABOUT, PROJECTS, contact(`${FORM_1}\n${FORM_2}`)])}`),
      [
        ["There is a textarea with a linked label", "Há uma textarea com label ligada", `expect($("textarea#message") && $("label[for='message']")).toBeTruthy();`],
        ["There is a submit button", "Há um botão submit", `expect($("form button[type='submit']")).toBeTruthy();`],
      ],
    ),
    step(
      "After `main`, add a `<footer>` with a `<p>` containing ©, the year and your name.",
      "Depois do `main`, acrescenta um `<footer>` com um `<p>` com ©, o ano e o teu nome.",
      page(T2, FULL),
      [
        ["There is a footer after main", "Há um footer depois do main", `expect($("main + footer")).toBeTruthy();`],
        ["The footer has text", "O footer tem texto", `expect(text("footer").length > 0).toBe(true);`],
      ],
    ),
    step(
      "Add a `<style>` in the `head` and lay out the nav links in a row: `nav { display: flex; gap: 16px; }`.",
      "Acrescenta um `<style>` no `head` e põe os links do nav em linha: `nav { display: flex; gap: 16px; }`.",
      page(T2, FULL, CSS_NAV),
      [
        ["nav uses flexbox", "O nav usa flexbox", `expect(css("nav", "display")).toBe("flex");`],
        ["nav has a gap", "O nav tem gap", `expect(css("nav", "gap")).toBeTruthy();`],
      ],
    ),
    step(
      "Show the projects in three columns with **CSS Grid**:\n\n```css\n.grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 16px;\n}\n```\n\n`1fr` = one fraction of the free space.",
      "Mostra os projetos em três colunas com **CSS Grid**:\n\n```css\n.grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 16px;\n}\n```\n\n`1fr` = uma fração do espaço livre.",
      page(T2, FULL, `${CSS_NAV}\n\n${CSS_GRID}`),
      [
        [".grid uses CSS Grid", ".grid usa CSS Grid", `expect(css(".grid", "display")).toBe("grid");`],
        ["It has 3 columns", "Tem 3 colunas", `expect((css(".grid", "grid-template-columns") ?? "").replace(/\\s/g, "")).toMatch(/repeat\\(3,1fr\\)|^1fr1fr1fr$/);`],
      ],
      [["Flexbox = one direction (row or column). Grid = rows and columns at the same time."], ["Flexbox = uma direção (linha ou coluna). Grid = linhas e colunas ao mesmo tempo."]],
    ),
    step(
      "For phones to render the page at the right size, add the viewport meta tag in the `head` (above the title):\n\n```html\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />\n```",
      "Para os telemóveis mostrarem a página no tamanho certo, acrescenta a meta tag de viewport no `head` (por cima do título):\n\n```html\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />\n```",
      page(T2, FULL, `${CSS_NAV}\n\n${CSS_GRID}`, VIEWPORT),
      [["There is a viewport meta with width=device-width", "Há uma meta viewport com width=device-width", `expect(($("meta[name='viewport']")?.getAttribute("content") ?? "").includes("width=device-width")).toBe(true);`]],
    ),
    step(
      "Make it responsive: on screens up to 600px wide, the grid should have **one** column.\n\n```css\n@media (max-width: 600px) {\n  .grid {\n    grid-template-columns: 1fr;\n  }\n}\n```",
      "Torna-a responsiva: em ecrãs até 600px de largura, a grelha deve ter **uma** coluna.\n\n```css\n@media (max-width: 600px) {\n  .grid {\n    grid-template-columns: 1fr;\n  }\n}\n```",
      page(T2, FULL, `${CSS_NAV}\n\n${CSS_GRID}\n\n${CSS_MEDIA}`, VIEWPORT),
      [
        ["There is a max-width: 600px media query for .grid", "Há uma media query max-width: 600px para .grid", `expect(css(".grid", "grid-template-columns", "(max-width: 600px)")).toBeTruthy();`],
        ["Inside it, the grid has one column", "Lá dentro, a grelha tem uma coluna", `expect(css(".grid", "grid-template-columns", "(max-width: 600px)")).toBe("1fr");`],
        ["Outside it, still 3 columns", "Fora dela, continuam 3 colunas", `expect((css(".grid", "grid-template-columns") ?? "").replace(/\\s/g, "")).toMatch(/repeat\\(3,1fr\\)|^1fr1fr1fr$/);`],
      ],
      [["Mobile-first is the other way round: one column by default and `min-width` queries for bigger screens."], ["Mobile-first é ao contrário: uma coluna por omissão e queries `min-width` para ecrãs maiores."]],
    ),
  ],
};

export const projects: WorkshopProjectInput[] = [withVideos(profileCard, videos.profileCard), withVideos(portfolio, videos.portfolio)];
