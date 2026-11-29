import { C, L, Q, T, TF, VS, type Video } from "./_helpers";

/** Vídeos dos passos de HTML & CSS (um por passo, pela ordem). */
export const videos: Record<string, Video[]> = {
  profileCard: [
    [
      T(["Every web page is a tree of elements. | We'll build a profile card, one element at a time.", "Toda a página web é uma árvore de elementos. | Vamos construir um cartão de perfil, um elemento de cada vez."], ["Your first element", "O teu primeiro elemento"], ["Headings with h1", "Títulos com h1"]),
      C(["An element has an opening tag, content and a closing tag. Anything visible goes inside body. The h1 is the main heading of the page, and search engines and screen readers rely on it.", "Um elemento tem uma tag de abertura, conteúdo e uma tag de fecho. Tudo o que se vê vai dentro do body. O h1 é o título principal da página, e os motores de busca e os leitores de ecrã dependem dele."], "<body>\n  <h1>Main title</h1>\n</body>", [2]),
      TF(["A page should usually have exactly one h1.", "Uma página deve normalmente ter só um h1."], true, ["One h1 for the main topic, then h2 and h3 for sections, in order. It helps accessibility and SEO.", "Um h1 para o tema principal, depois h2 e h3 para as secções, por ordem. Ajuda a acessibilidade e o SEO."]),
    ],
    [
      T(["Now some text under the heading. | Paragraphs are the most common element on the web.", "Agora um texto por baixo do título. | Os parágrafos são o elemento mais comum da web."], ["Paragraphs", "Parágrafos"], ["The p element", "O elemento p"]),
      C(["Elements placed one after another are siblings. The plus selector in CSS, h1 plus p, means the p that comes right after the h1. The tests use exactly that to check your order.", "Elementos postos um a seguir ao outro são irmãos. O seletor mais em CSS, h1 mais p, quer dizer o p que vem logo a seguir ao h1. Os testes usam exatamente isso para verificar a ordem."], "<h1>Title</h1>\n<p>A short sentence about it.</p>", [2]),
    ],
    [
      T(["Images need two things: | where the file is, and a description.", "As imagens precisam de duas coisas: | onde está o ficheiro, e uma descrição."], ["Images and alt text", "Imagens e texto alternativo"], ["Accessibility starts here", "A acessibilidade começa aqui"]),
      L(["Why alt matters. | Screen readers read it aloud. | It shows when the image fails to load. | Search engines use it. | Decorative images get an empty alt.", "Porque é que o alt importa. | Os leitores de ecrã leem-no em voz alta. | Aparece quando a imagem não carrega. | Os motores de busca usam-no. | Imagens decorativas levam um alt vazio."], ["Read aloud by screen readers", "Shown when the image fails", "Used by search engines", 'Decorative image → `alt=""`'], ["Lido pelos leitores de ecrã", "Aparece quando a imagem falha", "Usado pelos motores de busca", 'Imagem decorativa → `alt=""`']),
      Q(["Quick check. Which alt is best for a profile photo?", "Pergunta rápida. Qual é o melhor alt para uma foto de perfil?"], ["Best alt for a profile photo:", "Melhor alt para uma foto de perfil:"], ['alt="image"', 'alt="Portrait of Ana Silva"', "no alt at all"], ['alt="image"', 'alt="Retrato da Ana Silva"', "sem alt nenhum"], 1, ["Describe what the image shows and why it's there. Image or photo adds nothing.", "Descreve o que a imagem mostra e porque está ali. Imagem ou foto não acrescenta nada."]),
    ],
    [
      T(["Time to group things. | A container gives the card a name we can style.", "Hora de agrupar. | Um contentor dá ao cartão um nome que podemos estilizar."], ["Containers and classes", "Contentores e classes"], ["main and class", "main e class"]),
      VS(["Semantic elements say what something is. | A div says nothing. | Main says this is the main content.", "Os elementos semânticos dizem o que algo é. | Uma div não diz nada. | O main diz que é o conteúdo principal."], ["div", ["No meaning", "Just a box"]], ["main", ["Main content of the page", "Helps screen readers jump to it"]], ["div", ["Sem significado", "Só uma caixa"]], ["main", ["Conteúdo principal da página", "Ajuda os leitores de ecrã a saltar para lá"]]),
      C(["A class is a label you choose. In CSS, a dot plus the class name selects every element with that class.", "Uma classe é uma etiqueta que tu escolhes. Em CSS, um ponto mais o nome da classe seleciona todos os elementos com essa classe."], '<main class="card">\n  …\n</main>\n\n/* CSS */\n.card { padding: 24px; }', [1, 6]),
    ],
    [
      T(["Lists for things that belong together. | Your skills are a perfect example.", "Listas para coisas que andam juntas. | As tuas skills são o exemplo perfeito."], ["Lists", "Listas"], ["ul and li", "ul e li"]),
      VS(["Two kinds of list. | Unordered, when order doesn't matter. | Ordered, when it does, like steps of a recipe.", "Dois tipos de lista. | Não ordenada, quando a ordem não importa. | Ordenada, quando importa, como os passos de uma receita."], ["ul", ["Bullets", "Order doesn't matter"]], ["ol", ["Numbers", "Order matters"]], ["ul", ["Marcadores", "A ordem não importa"]], ["ol", ["Números", "A ordem importa"]]),
    ],
    [
      T(["Links connect the web. | Opening one in a new tab has a security catch.", "Os links ligam a web. | Abrir um num separador novo tem um detalhe de segurança."], ["Links", "Links"], ["href, target and rel", "href, target e rel"]),
      C(["Href is where the link goes. Target blank opens a new tab. Rel noopener stops the new page from controlling yours through window opener. Interviewers like this detail.", "O href é para onde vai o link. O target blank abre um separador novo. O rel noopener impede que a página nova controle a tua através do window opener. Os entrevistadores gostam deste detalhe."], '<a href="https://github.com/you"\n   target="_blank"\n   rel="noopener noreferrer">GitHub</a>', [2, 3]),
    ],
    [
      T(["HTML is the structure. | CSS is how it looks.", "O HTML é a estrutura. | O CSS é o aspeto."], ["Your first CSS rule", "A tua primeira regra de CSS"], ["selector, property, value", "seletor, propriedade, valor"]),
      C(["A rule has a selector, then properties and values in braces. Putting a style element in the head is the simplest way to start. Later you'd move it to a separate file.", "Uma regra tem um seletor e depois propriedades e valores entre chavetas. Pôr um elemento style no head é a forma mais simples de começar. Mais tarde passavas para um ficheiro à parte."], "<style>\n  p {\n    color: #333;\n    line-height: 1.6;\n  }\n</style>", [2, 3, 4]),
    ],
    [
      T(["Now style the card itself. | Every element is a box.", "Agora estiliza o próprio cartão. | Cada elemento é uma caixa."], ["The box model", "O box model"], ["padding, border, margin", "padding, border, margin"]),
      L(["The box model, from inside out. | Content. | Padding, space inside the border. | Border. | Margin, space outside.", "O box model, de dentro para fora. | Conteúdo. | Padding, espaço dentro da borda. | Borda. | Margin, espaço fora."], ["Content", "Padding — inside the border", "Border", "Margin — outside"], ["Conteúdo", "Padding — dentro da borda", "Border", "Margin — fora"]),
      TF(["Padding adds space outside the border.", "O padding acrescenta espaço fora da borda."], false, ["Padding is inside the border; margin is outside. A classic interview question.", "O padding é dentro da borda; a margin é fora. Uma pergunta clássica de entrevista."]),
    ],
    [
      T(["Centering things is a famous CSS meme. | With flexbox it's three lines.", "Centrar coisas é um meme famoso do CSS. | Com flexbox são três linhas."], ["Center with flexbox", "Centrar com flexbox"], ["justify-content and align-items", "justify-content e align-items"]),
      C(["Display flex turns the parent into a flex container. Justify content aligns along the main axis, horizontal by default. Align items aligns on the cross axis. The parent needs height for vertical centering.", "O display flex transforma o pai num contentor flex. O justify content alinha no eixo principal, horizontal por omissão. O align items alinha no eixo cruzado. O pai precisa de altura para centrar na vertical."], ".parent {\n  display: flex;\n  justify-content: center; /* main axis */\n  align-items: center;     /* cross axis */\n  min-height: 100vh;\n}", [2, 3, 4]),
    ],
    [
      T(["Last touch: a round photo. | And a selector that targets elements inside others.", "Último toque: uma foto redonda. | E um seletor que apanha elementos dentro de outros."], ["Descendant selectors", "Seletores descendentes"], [".card img", ".card img"]),
      C(["A space between selectors means inside. Card space img selects images inside the card only. Border radius fifty percent on a square image makes a circle.", "Um espaço entre seletores quer dizer dentro de. Card espaço img seleciona só as imagens dentro do cartão. Border radius cinquenta por cento numa imagem quadrada faz um círculo."], ".card img {\n  width: 120px;\n  border-radius: 50%;\n}", [1, 3]),
    ],
  ],

  portfolio: [
    [
      T(["A portfolio page, built the way professionals do: | semantic HTML first.", "Uma página de portfólio, feita como fazem os profissionais: | HTML semântico primeiro."], ["Semantic layout", "Layout semântico"], ["header and nav", "header e nav"]),
      L(["The main landmarks of a page. | Header for the top. | Nav for navigation links. | Main for the content. | Footer for the bottom.", "Os principais marcos de uma página. | Header para o topo. | Nav para os links de navegação. | Main para o conteúdo. | Footer para o fundo."], ["`header` — top of the page", "`nav` — navigation links", "`main` — the content", "`footer` — bottom"], ["`header` — topo da página", "`nav` — links de navegação", "`main` — o conteúdo", "`footer` — fundo"]),
      C(["Links that start with a hash jump to the element with that id on the same page.", "Os links que começam com cardinal saltam para o elemento com esse id na mesma página."], '<a href="#about">About</a>\n…\n<section id="about">…</section>', [1, 3]),
    ],
    [
      T(["Sections split the content. | Each one gets a heading.", "As secções dividem o conteúdo. | Cada uma tem um título."], ["Sections", "Secções"], ["section, id and h2", "section, id e h2"]),
      TF(["You can skip from h1 straight to h4 if you like the size.", "Podes saltar do h1 diretamente para o h4 se gostares do tamanho."], false, ["Headings describe structure, not size. Use h2 under h1, then h3, and change the size with CSS.", "Os títulos descrevem estrutura, não tamanho. Usa h2 por baixo do h1, depois h3, e muda o tamanho com CSS."]),
    ],
    [
      T(["Your projects deserve their own blocks. | Article is for self-contained content.", "Os teus projetos merecem blocos próprios. | O article é para conteúdo independente."], ["Articles in a grid", "Articles numa grelha"], ["article and a wrapper div", "article e uma div à volta"]),
      VS(["Section or article? | A section is a part of the page. | An article makes sense on its own, like a card or a blog post.", "Section ou article? | Uma section é uma parte da página. | Um article faz sentido sozinho, como um cartão ou um post."], ["section", ["A part of the page", "Has a heading"]], ["article", ["Stands on its own", "Card, post, project"]], ["section", ["Uma parte da página", "Tem um título"]], ["article", ["Faz sentido sozinho", "Cartão, post, projeto"]]),
    ],
    [
      T(["Forms are where accessibility bugs hide. | Every input needs a label.", "É nos formulários que se escondem os bugs de acessibilidade. | Cada input precisa de uma label."], ["Accessible forms", "Formulários acessíveis"], ["label for + input id", "label for + input id"]),
      C(["The label's for must match the input's id. Then screen readers announce the label, and clicking it focuses the field. Type email gives the right keyboard on phones and basic validation. Required blocks empty submits.", "O for da label tem de bater com o id do input. Assim os leitores de ecrã anunciam a label e clicar nela foca o campo. O type email dá o teclado certo nos telemóveis e validação básica. O required bloqueia envios vazios."], '<label for="phone">Phone</label>\n<input type="tel" id="phone" name="phone" required />', [1, 2]),
      Q(["Quick check. Why not just use a placeholder instead of a label?", "Pergunta rápida. Porque não usar só um placeholder em vez de uma label?"], ["Placeholder instead of label?", "Placeholder em vez de label?"], ["It's fine", "It disappears when you type and screen readers may skip it", "Placeholders are deprecated"], ["Não faz mal", "Desaparece quando escreves e os leitores de ecrã podem ignorá-lo", "Os placeholders estão obsoletos"], 1, ["A placeholder is a hint, not a label. Keep a visible label.", "Um placeholder é uma dica, não uma label. Mantém uma label visível."]),
    ],
    [
      T(["Finish the form. | A textarea for longer text, and a real button.", "Termina o formulário. | Uma textarea para texto longo e um botão a sério."], ["Textarea and submit", "Textarea e submit"], ["button type submit", "button type submit"]),
      TF(["A div with a click handler is as good as a button.", "Uma div com um click handler vale tanto como um botão."], false, ["A button is focusable, works with Enter and Space, and is announced as a button. A div needs a lot of extra work to match that.", "Um botão é focável, funciona com Enter e Espaço e é anunciado como botão. Uma div precisa de muito trabalho extra para chegar lá."]),
    ],
    [
      T(["Every page ends somewhere. | The footer closes the layout.", "Toda a página acaba em algum lado. | O footer fecha o layout."], ["The footer", "O footer"]),
      C(["Our page skeleton is complete: header, main with sections, and footer. Now it's all about CSS.", "O esqueleto da página está completo: header, main com secções e footer. Agora é tudo CSS."], "<header>…</header>\n<main>\n  <section id=\"about\">…</section>\n  <section id=\"projects\">…</section>\n  <section id=\"contact\">…</section>\n</main>\n<footer>…</footer>", [1, 2, 7]),
    ],
    [
      T(["Links stacked on top of each other look broken. | Flexbox puts them in a row.", "Links uns em cima dos outros parecem partidos. | O flexbox põe-nos em linha."], ["A flex nav", "Um nav com flex"], ["display flex and gap", "display flex e gap"]),
      C(["Gap adds space between flex items without margins on each one. It works in grid too.", "O gap acrescenta espaço entre os itens flex sem margens em cada um. Também funciona em grid."], "nav {\n  display: flex;\n  gap: 16px;\n}", [2, 3]),
    ],
    [
      T(["Rows and columns at the same time? | That's what CSS Grid is for.", "Linhas e colunas ao mesmo tempo? | É para isso que serve o CSS Grid."], ["CSS Grid", "CSS Grid"], ["repeat and fr", "repeat e fr"]),
      VS(["Flexbox or grid? | Flexbox lays out in one direction. | Grid lays out in two.", "Flexbox ou grid? | O flexbox organiza numa direção. | O grid organiza em duas."], ["Flexbox", ["One direction", "Nav bars, toolbars"]], ["Grid", ["Rows and columns", "Cards, page layouts"]], ["Flexbox", ["Uma direção", "Barras de navegação"]], ["Grid", ["Linhas e colunas", "Cartões, layouts de página"]]),
      C(["Repeat three, one fr, means three equal columns. Fr is a fraction of the free space.", "Repeat três, um fr, quer dizer três colunas iguais. O fr é uma fração do espaço livre."], ".grid {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  gap: 16px;\n}", [3]),
    ],
    [
      T(["Without one tag, | phones pretend to be desktops and zoom out.", "Sem uma tag, | os telemóveis fingem ser computadores e afastam o zoom."], ["The viewport meta tag", "A meta tag de viewport"]),
      C(["Width equals device width tells the phone to use its real width. Without it, your media queries won't kick in the way you expect.", "Width igual a device width diz ao telemóvel para usar a largura real. Sem isto, as tuas media queries não funcionam como esperas."], '<meta name="viewport"\n      content="width=device-width, initial-scale=1" />', [2]),
    ],
    [
      T(["Three columns don't fit on a phone. | Media queries change styles by screen size.", "Três colunas não cabem num telemóvel. | As media queries mudam o estilo pelo tamanho do ecrã."], ["Responsive design", "Design responsivo"], ["@media", "@media"]),
      C(["Inside the media query, rules only apply when the condition is true. Here, on screens up to six hundred pixels, the grid becomes one column.", "Dentro da media query, as regras só se aplicam quando a condição é verdadeira. Aqui, em ecrãs até seiscentos píxeis, a grelha passa a uma coluna."], "@media (max-width: 600px) {\n  .grid {\n    grid-template-columns: 1fr;\n  }\n}", [1, 3]),
      L(["Two ways to write responsive CSS. | Desktop first, with max width. | Mobile first, with min width, which many teams prefer.", "Duas formas de escrever CSS responsivo. | Desktop primeiro, com max width. | Mobile primeiro, com min width, que muitas equipas preferem."], ["Desktop-first → `max-width`", "Mobile-first → `min-width`"], ["Desktop primeiro → `max-width`", "Mobile primeiro → `min-width`"]),
    ],
  ],
};
