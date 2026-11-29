import { C, F, L, Q, T, TF, VS, type Video } from "./_helpers";

/** Vídeos da trilha Next.js (App Router). */
export const videos: Record<string, Video[]> = {
  routing: [
    [
      T(["In the App Router, your folders are your URLs. | Let's see how matching works.", "No App Router, as tuas pastas são os teus URLs. | Vamos ver como funciona a correspondência."], ["File-based routing", "Rotas por ficheiros"], ["dynamic segments", "segmentos dinâmicos"]),
      F(["From folder to URL. | A static folder matches its name. | A folder in square brackets matches any one segment. | Its value arrives in params.", "Da pasta ao URL. | Uma pasta estática apanha o seu nome. | Uma pasta entre parênteses retos apanha qualquer segmento. | O valor chega no params."], ["`app/about/page.tsx` → /about", "`app/blog/[slug]/page.tsx` → /blog/*", "params = { slug }"], ["`app/about/page.tsx` → /about", "`app/blog/[slug]/page.tsx` → /blog/*", "params = { slug }"]),
    ],
    [
      T(["Docs sites have deep paths. | Catch-all segments grab them all.", "Os sites de documentação têm caminhos fundos. | Os segmentos catch-all apanham-nos todos."], ["[...slug]", "[...slug]"], ["catch-all routes", "rotas catch-all"]),
      VS(["Two kinds of catch-all. | Three dots needs at least one segment. | Double brackets make it optional.", "Dois tipos de catch-all. | Três pontos precisa de pelo menos um segmento. | Parênteses duplos tornam-no opcional."], ["[...slug]", ["/docs/a/b → [a, b]", "/docs → 404"]], ["[[...slug]]", ["/docs/a → [a]", "/docs → matches too"]], ["[...slug]", ["/docs/a/b → [a, b]", "/docs → 404"]], ["[[...slug]]", ["/docs/a → [a]", "/docs → também apanha"]]),
    ],
    [
      T(["Your API can live next to your pages. | Route handlers are just functions.", "A tua API pode viver ao lado das páginas. | Os route handlers são só funções."], ["Route handlers", "Route handlers"], ["route.ts", "route.ts"]),
      C(["A route file exports a function per HTTP method. It receives a standard Request and returns a standard Response. That's why we can test them without running Next.", "Um ficheiro route exporta uma função por método HTTP. Recebe um Request normal e devolve um Response normal. É por isso que os podemos testar sem correr o Next."], "// app/api/health/route.ts\nexport async function GET() {\n  return Response.json({ status: \"ok\" });\n}", [2, 3]),
      TF(["A page.tsx and a route.ts can live in the same folder.", "Um page.tsx e um route.ts podem viver na mesma pasta."], false, ["A folder is either a page or an API route. Put APIs under app slash api to keep them apart.", "Uma pasta ou é uma página ou é uma rota de API. Põe as APIs em app barra api para ficarem separadas."]),
    ],
    [
      T(["Lists must be paginated. | Query strings carry page and limit.", "As listas têm de ser paginadas. | A query string leva o page e o limit."], ["searchParams", "searchParams"], ["pagination", "paginação"]),
      C(["URL search params reads the query string. Everything comes as a string or null, so convert, set defaults and clamp the limit. Never let a client ask for a million rows.", "O URL search params lê a query string. Tudo vem como string ou null, por isso converte, põe valores por omissão e limita o limit. Nunca deixes um cliente pedir um milhão de linhas."], "const { searchParams } = new URL(request.url);\nconst limit = Math.min(50, Number(searchParams.get(\"limit\")) || 10);", [1, 2]),
      L(["Pagination options to mention. | Offset, with page and limit, is simple. | Cursor, with an id to continue from, is stable on big tables.", "Opções de paginação a mencionar. | Offset, com page e limit, é simples. | Cursor, com um id de onde continuar, é estável em tabelas grandes."], ["Offset (`page`, `limit`) — simple", "Cursor (`after=id`) — stable on big tables"], ["Offset (`page`, `limit`) — simples", "Cursor (`after=id`) — estável em tabelas grandes"]),
    ],
    [
      T(["Accepting data is where security starts. | Validate everything.", "Aceitar dados é onde começa a segurança. | Valida tudo."], ["POST + validation", "POST + validação"], ["status codes", "códigos de status"]),
      L(["The status codes to get right. | Two hundred one when something was created. | Four hundred for bad input. | Four oh one when not signed in. | Four oh three when not allowed.", "Os códigos de status a acertar. | Duzentos e um quando algo foi criado. | Quatrocentos para dados maus. | Quatrocentos e um sem sessão. | Quatrocentos e três sem permissão."], ["201 Created", "400 Bad Request — invalid input", "401 — not signed in", "403 — signed in but not allowed"], ["201 Created", "400 Bad Request — dados inválidos", "401 — sem sessão", "403 — com sessão mas sem permissão"]),
      Q(["Quick check. The body isn't valid JSON. Which status?", "Pergunta rápida. O corpo não é JSON válido. Que status?"], ["Invalid JSON body →", "Corpo com JSON inválido →"], ["500", "400", "404"], ["500", "400", "404"], 1, ["It's the client's fault, so a four hundred error. Five hundred means your server broke.", "A culpa é do cliente, por isso um erro quatrocentos. Quinhentos quer dizer que o teu servidor partiu."]),
    ],
    [
      T(["Next fifteen changed one thing everybody trips on: | params is now a Promise.", "O Next quinze mudou uma coisa em que toda a gente tropeça: | o params agora é uma Promise."], ["Async params + caching", "Params assíncronos + cache"]),
      C(["Await params before reading the id. Then set a cache control header: s maxage lets the CDN cache for a minute, and stale while revalidate serves the old copy while it refreshes.", "Faz await do params antes de ler o id. Depois põe um cabeçalho cache control: o s maxage deixa o CDN guardar um minuto, e o stale while revalidate serve a cópia antiga enquanto atualiza."], "const { id } = await params;\n\nreturn Response.json(post, {\n  headers: { \"Cache-Control\": \"public, s-maxage=60, stale-while-revalidate=300\" },\n});", [1, 4]),
    ],
  ],

  middlewareActions: [
    [
      T(["Logins are usually a cookie. | Let's read one by hand.", "Os logins costumam ser um cookie. | Vamos ler um à mão."], ["Cookies", "Cookies"]),
      L(["Cookie flags to mention in interviews. | Http only, so JavaScript can't read it. | Secure, only over HTTPS. | Same site, to limit cross-site requests.", "Flags de cookies a mencionar nas entrevistas. | Http only, para o JavaScript não o ler. | Secure, só por HTTPS. | Same site, para limitar pedidos entre sites."], ["`HttpOnly` — JS can't read it", "`Secure` — HTTPS only", "`SameSite` — limits CSRF"], ["`HttpOnly` — o JS não o lê", "`Secure` — só HTTPS", "`SameSite` — limita CSRF"]),
    ],
    [
      T(["Middleware runs before a request reaches your page. | Perfect for redirects.", "O middleware corre antes de o pedido chegar à página. | Perfeito para redirects."], ["middleware.ts", "middleware.ts"]),
      F(["The flow. | A request comes in. | Middleware checks the session cookie. | No session, redirect to login. | Otherwise, continue to the page.", "O fluxo. | Chega um pedido. | O middleware verifica o cookie de sessão. | Sem sessão, redirect para o login. | Senão, segue para a página."], ["request", "middleware checks cookie", "no session → redirect /login", "else → next()"], ["pedido", "o middleware vê o cookie", "sem sessão → redirect /login", "senão → next()"]),
      TF(["Protecting a page in middleware is enough; the API routes behind it are safe too.", "Proteger uma página no middleware chega; as rotas de API por trás ficam seguras também."], false, ["Middleware is a first gate. Always check authorization again where the data is read or written.", "O middleware é um primeiro portão. Verifica sempre a autorização outra vez onde os dados são lidos ou escritos."]),
    ],
    [
      T(["A tiny bug in path matching | can expose or block the wrong pages.", "Um pequeno bug a comparar caminhos | pode expor ou bloquear as páginas erradas."], ["Safe path matching", "Comparar caminhos com segurança"]),
      C(["Starts with dashboard also matches dashboard promo. Compare the exact path, or the path followed by a slash.", "O starts with dashboard também apanha dashboard promo. Compara o caminho exato, ou o caminho seguido de uma barra."], "\"/dashboard-promo\".startsWith(\"/dashboard\"); // true 😬\n\npath === p || path.startsWith(p + \"/\");      // ✓", [1, 3]),
    ],
    [
      T(["Server actions let forms call the server | without writing an API route.", "As server actions deixam os formulários chamar o servidor | sem escrever uma rota de API."], ["Server actions", "Server actions"], ["\"use server\" + FormData", "\"use server\" + FormData"]),
      C(["Mark the function with use server, pass it to a form's action, and it receives the form data. Return field errors so the form can show them.", "Marca a função com use server, passa-a ao action de um form, e ela recebe os dados do formulário. Devolve os erros por campo para o form os mostrar."], "async function save(formData: FormData) {\n  \"use server\";\n  const title = String(formData.get(\"title\") ?? \"\");\n}\n\n<form action={save}>…</form>", [2, 3, 6]),
      VS(["Server or client component? | Server components run only on the server and can read data directly. | Client components need use client and are for state and events.", "Server ou client component? | Os server components só correm no servidor e podem ler dados diretamente. | Os client components precisam de use client e são para estado e eventos."], ["Server component", ["Default in the App Router", "Fetch data, no JS shipped"]], ["Client component", ["`\"use client\"`", "useState, onClick, browser APIs"]], ["Server component", ["O padrão no App Router", "Buscar dados, sem JS enviado"]], ["Client component", ["`\"use client\"`", "useState, onClick, APIs do browser"]]),
    ],
    [
      T(["The security point juniors miss: | a server action is a public endpoint.", "O ponto de segurança que os juniores esquecem: | uma server action é um endpoint público."], ["Securing actions", "Proteger as actions"]),
      L(["Inside every action. | Check the session. | Check the user may do this. | Validate the input. | Take ids like the author from the session, never from the form.", "Dentro de cada action. | Verifica a sessão. | Verifica se o utilizador pode fazer isto. | Valida os dados. | Tira ids como o do autor da sessão, nunca do formulário."], ["Check the session", "Check permission", "Validate input", "Author id from the session, not the form"], ["Verificar a sessão", "Verificar a permissão", "Validar os dados", "O id do autor vem da sessão, não do form"]),
      Q(["Quick check. The edit button is hidden for non-admins. Is the action safe?", "Pergunta rápida. O botão de editar está escondido para quem não é admin. A action está segura?"], ["Hidden button = safe action?", "Botão escondido = action segura?"], ["Yes", "No — anyone can still call it"], ["Sim", "Não — qualquer um a pode chamar na mesma"], 1, ["Hiding UI is not authorization. Check the role inside the action.", "Esconder a interface não é autorização. Verifica o papel dentro da action."]),
    ],
    [
      T(["Every page deserves its own title and preview. | generateMetadata builds them.", "Cada página merece o seu título e pré-visualização. | O generateMetadata constrói-os."], ["generateMetadata", "generateMetadata"], ["SEO + Open Graph", "SEO + Open Graph"]),
      C(["Export it from a page, await params, load the data and return a metadata object. Next puts it in the head. Requests for the same data are deduplicated.", "Exporta-a de uma página, faz await do params, carrega os dados e devolve um objeto de metadata. O Next põe-no no head. Os pedidos dos mesmos dados são deduplicados."], "export async function generateMetadata({ params }) {\n  const { slug } = await params;\n  const post = await getPost(slug);\n  return { title: post.title, openGraph: { images: [post.cover] } };\n}", [2, 4]),
    ],
  ],
};
