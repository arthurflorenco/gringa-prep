import type { WorkshopProjectInput } from "@/lib/workshop/schema";
import { withVideos, type ProjectDraft, step } from "./_helpers";
import { videos } from "./videos-next";

/*
 * Next.js App Router sem correr o Next: route handlers, middleware e server actions são funções
 * que recebem `Request`/`FormData` e devolvem `Response`/objetos — dá para os testar diretamente.
 */

const file = (...parts: string[]) => parts.join("\n\n");

/* ───────────── Rotas e route handlers ───────────── */

const MATCH_1 = `function matchRoute(pattern: string, pathname: string): Record<string, string> | null {\n  const p = pattern.split("/").filter(Boolean);\n  const u = pathname.split("/").filter(Boolean);\n  if (p.length !== u.length) return null;\n  const params: Record<string, string> = {};\n  for (let i = 0; i < p.length; i++) {\n    const dynamic = /^\\[(\\w+)\\]$/.exec(p[i]);\n    if (dynamic) params[dynamic[1]] = decodeURIComponent(u[i]);\n    else if (p[i] !== u[i]) return null;\n  }\n  return params;\n}`;
const MATCH_2 = `function matchRoute(pattern: string, pathname: string): Record<string, string | string[]> | null {\n  const p = pattern.split("/").filter(Boolean);\n  const u = pathname.split("/").filter(Boolean);\n  const params: Record<string, string | string[]> = {};\n  for (let i = 0; i < p.length; i++) {\n    const rest = /^\\[\\.\\.\\.(\\w+)\\]$/.exec(p[i]);\n    if (rest) {\n      if (i >= u.length) return null;\n      params[rest[1]] = u.slice(i).map(decodeURIComponent);\n      return params;\n    }\n    if (i >= u.length) return null;\n    const dynamic = /^\\[(\\w+)\\]$/.exec(p[i]);\n    if (dynamic) params[dynamic[1]] = decodeURIComponent(u[i]);\n    else if (p[i] !== u[i]) return null;\n  }\n  return p.length === u.length ? params : null;\n}`;
const POSTS = "// app/api/posts/route.ts — in a real app this comes from the database\nconst POSTS = Array.from({ length: 25 }, (_, i) => ({ id: i + 1, title: `Post ${i + 1}` }));";
const GET_1 = "export async function GET(request: Request) {\n  return Response.json(POSTS);\n}";
const GET_2 =
  'export async function GET(request: Request) {\n  const { searchParams } = new URL(request.url);\n  const page = Math.max(1, Number(searchParams.get("page")) || 1);\n  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 10));\n  const start = (page - 1) * limit;\n  return Response.json({ page, limit, total: POSTS.length, items: POSTS.slice(start, start + limit) });\n}';
const POST =
  'export async function POST(request: Request) {\n  let body: unknown;\n  try {\n    body = await request.json();\n  } catch {\n    return Response.json({ error: "Invalid JSON" }, { status: 400 });\n  }\n  const title = typeof body === "object" && body !== null && "title" in body ? String(body.title).trim() : "";\n  if (title.length < 3) return Response.json({ error: "Title must have at least 3 characters" }, { status: 400 });\n  // A real app would insert into the database here.\n  return Response.json({ id: POSTS.length + 1, title }, { status: 201 });\n}';
const BY_ID =
  '// app/api/posts/[id]/route.ts — in Next 15+, params is a Promise\nexport async function getPost(request: Request, { params }: { params: Promise<{ id: string }> }) {\n  const { id } = await params;\n  const post = POSTS.find((p) => p.id === Number(id));\n  if (!post) return Response.json({ error: "Not found" }, { status: 404 });\n  return Response.json(post, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });\n}';

const req = (path: string, init?: string) => `new Request("http://localhost${path}"${init ? `, ${init}` : ""})`;

const routing: ProjectDraft = {
  id: "next-routing-api",
  track: "next",
  icon: "🛣️",
  title: "Routing and route handlers",
  description: "How the App Router maps URLs to folders ([slug], [...slug]) and how to write API routes: GET with JSON, pagination with searchParams, POST with validation and status codes, async params and cache headers.",
  start: "// Next.js App Router, without running Next.\n// Route handlers are just functions: Request in, Response out.\n",
  pt: {
    title: "Rotas e route handlers",
    description: "Como o App Router liga URLs a pastas ([slug], [...slug]) e como escrever rotas de API: GET com JSON, paginação com searchParams, POST com validação e códigos de status, params assíncronos e cabeçalhos de cache.",
  },
  steps: [
    step(
      "In the App Router, folders are routes: `app/blog/[slug]/page.tsx` matches `/blog/anything`. Write `matchRoute(pattern, pathname)` that returns the params (`{ slug: \"hello\" }`) or `null`. Static segments must match exactly; `[name]` matches one segment.",
      "No App Router, as pastas são rotas: `app/blog/[slug]/page.tsx` apanha `/blog/qualquer-coisa`. Escreve `matchRoute(pattern, pathname)`, que devolve os params (`{ slug: \"hello\" }`) ou `null`. Os segmentos estáticos têm de bater exatamente; `[name]` apanha um segmento.",
      file(MATCH_1),
      [
        ["Static routes", "Rotas estáticas", `expect(matchRoute("/about", "/about")).toEqual({}); expect(matchRoute("/about", "/contact")).toBe(null);`],
        ["Dynamic segment", "Segmento dinâmico", `expect(matchRoute("/blog/[slug]", "/blog/hello-world")).toEqual({ slug: "hello-world" });`],
        ["Different length → null", "Tamanho diferente → null", `expect(matchRoute("/blog/[slug]", "/blog")).toBe(null); expect(matchRoute("/blog/[slug]", "/blog/a/b")).toBe(null);`],
        ["Decodes URL characters", "Descodifica caracteres do URL", `expect(matchRoute("/u/[name]", "/u/Jo%C3%A3o")).toEqual({ name: "João" });`],
      ],
    ),
    step(
      "Add **catch-all** segments: `[...slug]` matches one or more segments and returns an array — `/docs/[...slug]` on `/docs/a/b` gives `{ slug: [\"a\", \"b\"] }`. Return `null` if nothing is left for it.",
      "Junta segmentos **catch-all**: `[...slug]` apanha um ou mais segmentos e devolve um array — `/docs/[...slug]` em `/docs/a/b` dá `{ slug: [\"a\", \"b\"] }`. Devolve `null` se não sobrar nada para ele.",
      file(MATCH_2),
      [
        ["Catch-all returns an array", "O catch-all devolve um array", `expect(matchRoute("/docs/[...slug]", "/docs/getting-started/install")).toEqual({ slug: ["getting-started", "install"] });`],
        ["Needs at least one segment", "Precisa de pelo menos um segmento", `expect(matchRoute("/docs/[...slug]", "/docs")).toBe(null);`],
        ["Simple dynamic routes still work", "As rotas dinâmicas simples continuam a funcionar", `expect(matchRoute("/blog/[slug]", "/blog/x")).toEqual({ slug: "x" }); expect(matchRoute("/a/[b]", "/a/1/2")).toBe(null);`],
      ],
      [["`[[...slug]]` (double brackets) is the optional catch-all — it also matches `/docs`."], ["`[[...slug]]` (parênteses duplos) é o catch-all opcional — também apanha `/docs`."]],
    ),
    step(
      `A route handler lives in \`app/api/posts/route.ts\` and exports one function per HTTP method. Add the \`POSTS\` data and \`export async function GET(request: Request)\` returning \`Response.json(POSTS)\`.\n\n\`\`\`ts\n${POSTS}\n\`\`\``,
      `Um route handler vive em \`app/api/posts/route.ts\` e exporta uma função por método HTTP. Junta os dados \`POSTS\` e \`export async function GET(request: Request)\` que devolve \`Response.json(POSTS)\`.\n\n\`\`\`ts\n${POSTS}\n\`\`\``,
      file(MATCH_2, POSTS, GET_1),
      [
        ["Returns 200 with JSON", "Devolve 200 com JSON", `const res = await GET(${req("/api/posts")}); expect(res.status).toBe(200); expect(res.headers.get("content-type")).toContain("application/json");`],
        ["Returns all posts", "Devolve todos os posts", `const res = await GET(${req("/api/posts")}); expect((await res.json()).length).toBe(25);`],
      ],
    ),
    step(
      "Never return 25,000 rows at once. Read `page` and `limit` from `new URL(request.url).searchParams`: defaults `1` and `10`, `limit` clamped to `1..50`, invalid values fall back to the defaults. Return `{ page, limit, total, items }`.",
      "Nunca devolvas 25 mil linhas de uma vez. Lê `page` e `limit` de `new URL(request.url).searchParams`: por omissão `1` e `10`, `limit` limitado a `1..50`, valores inválidos voltam ao padrão. Devolve `{ page, limit, total, items }`.",
      file(MATCH_2, POSTS, GET_2),
      [
        ["Defaults to page 1, 10 items", "Por omissão página 1, 10 itens", `const body = await (await GET(${req("/api/posts")})).json(); expect([body.page, body.limit, body.total, body.items.length]).toEqual([1, 10, 25, 10]); expect(body.items[0].id).toBe(1);`],
        ["Reads page and limit", "Lê page e limit", `const body = await (await GET(${req("/api/posts?page=3&limit=10")})).json(); expect(body.items.map((p) => p.id)).toEqual([21, 22, 23, 24, 25]);`],
        ["Clamps limit and ignores junk", "Limita o limit e ignora lixo", `const a = await (await GET(${req("/api/posts?limit=1000")})).json(); const b = await (await GET(${req("/api/posts?page=abc&limit=-5")})).json(); expect(a.limit).toBe(50); expect([b.page, b.limit]).toEqual([1, 1]);`],
      ],
      [["`Number(\"abc\")` is `NaN`, and `NaN || 1` is `1`."], ["`Number(\"abc\")` é `NaN`, e `NaN || 1` dá `1`."]],
    ),
    step(
      "Add `export async function POST(request: Request)`: parse the JSON body (invalid JSON → **400** `{ error: \"Invalid JSON\" }`), require a `title` with 3+ characters (→ **400**), and answer **201** with `{ id, title }`. Never trust the client.",
      "Junta `export async function POST(request: Request)`: lê o corpo em JSON (JSON inválido → **400** `{ error: \"Invalid JSON\" }`), exige um `title` com 3+ caracteres (→ **400**) e responde **201** com `{ id, title }`. Nunca confies no cliente.",
      file(MATCH_2, POSTS, GET_2, POST),
      [
        ["Creates with 201", "Cria com 201", `const res = await POST(${req("/api/posts", `{ method: "POST", body: JSON.stringify({ title: "  Hello Next  " }) }`)}); expect(res.status).toBe(201); expect((await res.json()).title).toBe("Hello Next");`],
        ["Invalid JSON → 400", "JSON inválido → 400", `const res = await POST(${req("/api/posts", `{ method: "POST", body: "{oops" }`)}); expect(res.status).toBe(400); expect((await res.json()).error).toBe("Invalid JSON");`],
        ["Short or missing title → 400", "Título curto ou em falta → 400", `const a = await POST(${req("/api/posts", `{ method: "POST", body: JSON.stringify({ title: "Hi" }) }`)}); const b = await POST(${req("/api/posts", `{ method: "POST", body: JSON.stringify({}) }`)}); expect([a.status, b.status]).toEqual([400, 400]);`],
      ],
      [["In a real project you'd validate with Zod: `const parsed = Schema.safeParse(body)`."], ["Num projeto real validavas com o Zod: `const parsed = Schema.safeParse(body)`."]],
    ),
    step(
      "Dynamic API route `app/api/posts/[id]/route.ts`. Since **Next 15, `params` is a Promise** — `const { id } = await params`. Write `getPost(request, { params })`: **404** if missing, otherwise the post with `Cache-Control: public, s-maxage=60, stale-while-revalidate=300` so the CDN can cache it. 🎉",
      "Rota de API dinâmica `app/api/posts/[id]/route.ts`. Desde o **Next 15, o `params` é uma Promise** — `const { id } = await params`. Escreve `getPost(request, { params })`: **404** se não existir, senão o post com `Cache-Control: public, s-maxage=60, stale-while-revalidate=300` para o CDN poder guardar em cache. 🎉",
      file(MATCH_2, POSTS, GET_2, POST, BY_ID),
      [
        ["Finds the post", "Encontra o post", `const res = await getPost(${req("/api/posts/7")}, { params: Promise.resolve({ id: "7" }) }); expect(res.status).toBe(200); expect((await res.json()).title).toBe("Post 7");`],
        ["404 when missing", "404 quando não existe", `const res = await getPost(${req("/api/posts/999")}, { params: Promise.resolve({ id: "999" }) }); expect(res.status).toBe(404);`],
        ["Sets a CDN cache header", "Põe um cabeçalho de cache para o CDN", `const res = await getPost(${req("/api/posts/1")}, { params: Promise.resolve({ id: "1" }) }); expect(res.headers.get("cache-control") ?? "").toContain("s-maxage=60");`],
        ["Awaits params", "Faz await do params", `expect(/await\\s+params/.test(source)).toBe(true);`],
      ],
    ),
  ],
};

/* ───────────── Middleware, server actions e metadata ───────────── */

const COOKIE = 'function getCookie(request: Request, name: string): string | null {\n  const header = request.headers.get("cookie") ?? "";\n  for (const part of header.split(";")) {\n    const [key, ...rest] = part.trim().split("=");\n    if (key === name) return decodeURIComponent(rest.join("="));\n  }\n  return null;\n}';
const MW_1 =
  '// middleware.ts — runs before every matching request\nexport function middleware(request: Request): Response | null {\n  const { pathname } = new URL(request.url);\n  if (pathname.startsWith("/dashboard") && !getCookie(request, "session")) {\n    const login = new URL("/login", request.url);\n    login.searchParams.set("from", pathname);\n    return Response.redirect(login, 307);\n  }\n  return null; // like NextResponse.next()\n}';
const PROTECTED = 'const PROTECTED = ["/dashboard", "/settings"];\n\nfunction isProtected(pathname: string): boolean {\n  return PROTECTED.some((p) => pathname === p || pathname.startsWith(p + "/"));\n}';
const MW_2 = MW_1.replace('pathname.startsWith("/dashboard")', "isProtected(pathname)");
const ACTION =
  '// app/posts/actions.ts\n// "use server";\ntype ActionResult = { ok: true; post: { title: string; body: string } } | { ok: false; errors: Record<string, string> };\n\nexport async function createPost(formData: FormData): Promise<ActionResult> {\n  const title = String(formData.get("title") ?? "").trim();\n  const body = String(formData.get("body") ?? "").trim();\n  const errors: Record<string, string> = {};\n  if (!title) errors.title = "Title is required";\n  else if (title.length > 80) errors.title = "Title is too long";\n  if (body.length < 10) errors.body = "Write at least 10 characters";\n  if (Object.keys(errors).length) return { ok: false, errors };\n  return { ok: true, post: { title, body } };\n}';
const PROTECT =
  'type Session = { userId: string } | null;\n\n// Server actions are public POST endpoints: always check who is calling.\nexport async function createPostAs(session: Session, formData: FormData) {\n  if (!session) return { ok: false as const, errors: { form: "You must be signed in" } };\n  const result = await createPost(formData);\n  if (!result.ok) return result;\n  return { ok: true as const, post: { ...result.post, authorId: session.userId } };\n}';
const META =
  '// app/blog/[slug]/page.tsx\nconst BLOG = [{ slug: "hello-next", title: "Hello Next", excerpt: "Why we moved to the App Router." }];\n\nexport async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {\n  const { slug } = await params;\n  const post = BLOG.find((p) => p.slug === slug);\n  if (!post) return { title: "Post not found | My Blog" };\n  return { title: `${post.title} | My Blog`, description: post.excerpt, openGraph: { title: post.title } };\n}';

const form = (fields: Record<string, string>) => `(() => { const f = new FormData(); ${Object.entries(fields).map(([k, v]) => `f.set(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join(" ")} return f; })()`;
const withCookie = (path: string, cookie?: string) => `new Request("http://localhost${path}"${cookie ? `, { headers: { cookie: ${JSON.stringify(cookie)} } }` : ""})`;

const middlewareActions: ProjectDraft = {
  id: "next-middleware-actions",
  track: "next",
  icon: "🛡️",
  title: "Middleware, server actions and metadata",
  description: "Read cookies, protect routes in middleware with a redirect, match paths safely, validate a server action and secure it, and generate per-page metadata from async params.",
  start: "// Next.js App Router: middleware, server actions, metadata.\n",
  pt: {
    title: "Middleware, server actions e metadata",
    description: "Ler cookies, proteger rotas no middleware com um redirect, comparar caminhos com segurança, validar uma server action e protegê-la, e gerar metadata por página a partir de params assíncronos.",
  },
  steps: [
    step(
      "Sessions usually live in a cookie. Write `getCookie(request, name)` that reads the `cookie` header (`\"theme=dark; session=abc\"`) and returns the decoded value, or `null`. (In Next you'd use `request.cookies.get(name)` or `cookies()`.)",
      "As sessões costumam viver num cookie. Escreve `getCookie(request, name)`, que lê o cabeçalho `cookie` (`\"theme=dark; session=abc\"`) e devolve o valor descodificado, ou `null`. (No Next usavas `request.cookies.get(name)` ou `cookies()`.)",
      file(COOKIE),
      [
        ["Reads a cookie", "Lê um cookie", `expect(getCookie(${withCookie("/", "theme=dark; session=abc123")}, "session")).toBe("abc123");`],
        ["Missing → null", "Em falta → null", `expect(getCookie(${withCookie("/", "theme=dark")}, "session")).toBe(null); expect(getCookie(${withCookie("/")}, "session")).toBe(null);`],
        ["Values can contain =", "Os valores podem ter =", `expect(getCookie(${withCookie("/", "token=a=b=c")}, "token")).toBe("a=b=c");`],
      ],
    ),
    step(
      "Write `middleware(request)`: if the path starts with `/dashboard` and there's no `session` cookie, **redirect** to `/login?from=<path>` with `Response.redirect(url, 307)`. Otherwise return `null` (continue, like `NextResponse.next()`).",
      "Escreve `middleware(request)`: se o caminho começa por `/dashboard` e não há cookie `session`, faz **redirect** para `/login?from=<caminho>` com `Response.redirect(url, 307)`. Caso contrário devolve `null` (continua, como o `NextResponse.next()`).",
      file(COOKIE, MW_1),
      [
        ["Redirects signed-out users", "Redireciona quem não tem sessão", `const res = middleware(${withCookie("/dashboard/billing")}); expect(res?.status).toBe(307); const to = new URL(res.headers.get("location")); expect(to.pathname).toBe("/login"); expect(to.searchParams.get("from")).toBe("/dashboard/billing");`],
        ["Lets signed-in users through", "Deixa passar quem tem sessão", `expect(middleware(${withCookie("/dashboard", "session=abc")})).toBe(null);`],
        ["Public pages are untouched", "As páginas públicas não mudam", `expect(middleware(${withCookie("/pricing")})).toBe(null);`],
      ],
      [["307 keeps the HTTP method; 302 may turn a POST into a GET."], ["O 307 mantém o método HTTP; o 302 pode transformar um POST num GET."]],
    ),
    step(
      "`startsWith(\"/dashboard\")` also matches `/dashboard-promo`! Add `PROTECTED = [\"/dashboard\", \"/settings\"]` and `isProtected(pathname)`: true for the exact path or anything **below** it (`p + \"/\"`). Use it in the middleware.",
      "O `startsWith(\"/dashboard\")` também apanha `/dashboard-promo`! Junta `PROTECTED = [\"/dashboard\", \"/settings\"]` e `isProtected(pathname)`: true para o caminho exato ou qualquer coisa **por baixo** dele (`p + \"/\"`). Usa-o no middleware.",
      file(COOKIE, PROTECTED, MW_2),
      [
        ["Exact and nested paths", "Caminhos exatos e aninhados", `expect([isProtected("/dashboard"), isProtected("/settings/profile")]).toEqual([true, true]);`],
        ["Look-alike paths are public", "Caminhos parecidos são públicos", `expect([isProtected("/dashboard-promo"), isProtected("/settingsx"), isProtected("/")]).toEqual([false, false, false]);`],
        ["Middleware uses it", "O middleware usa-o", `expect(middleware(${withCookie("/settings")})?.status).toBe(307); expect(middleware(${withCookie("/dashboard-promo")})).toBe(null);`],
      ],
    ),
    step(
      "A **server action** is an async function marked `\"use server\"` that receives `FormData`. Write `createPost(formData)`: `title` required and ≤ 80 chars, `body` ≥ 10 chars. Return `{ ok: false, errors }` (field → message) or `{ ok: true, post }`. Forms show these errors next to each field.",
      "Uma **server action** é uma função async marcada com `\"use server\"` que recebe `FormData`. Escreve `createPost(formData)`: `title` obrigatório e ≤ 80 caracteres, `body` ≥ 10 caracteres. Devolve `{ ok: false, errors }` (campo → mensagem) ou `{ ok: true, post }`. Os formulários mostram estes erros ao lado de cada campo.",
      file(COOKIE, PROTECTED, MW_2, ACTION),
      [
        ["Valid form → ok", "Formulário válido → ok", `const r = await createPost(${form({ title: " Hello ", body: "This is long enough." })}); expect(r).toEqual({ ok: true, post: { title: "Hello", body: "This is long enough." } });`],
        ["Field errors", "Erros por campo", `const r = await createPost(${form({ title: "", body: "short" })}); expect(r.ok).toBe(false); expect(Object.keys(r.errors).sort()).toEqual(["body", "title"]);`],
        ["Title too long", "Título longo demais", `const r = await createPost(${form({ title: "x".repeat(81), body: "This is long enough." })}); expect(r.errors.title).toBe("Title is too long");`],
      ],
      [["`formData.get(\"x\")` returns `null` when the field is missing — default it with `?? \"\"`."], ["O `formData.get(\"x\")` devolve `null` quando o campo não existe — usa `?? \"\"` como padrão."]],
    ),
    step(
      "Security interview favourite: **server actions are public HTTP endpoints** — anyone can call them, even if the button is hidden. Write `createPostAs(session, formData)`: no session → `{ ok: false, errors: { form: \"You must be signed in\" } }`; otherwise validate with `createPost` and add `authorId: session.userId`.",
      "Favorita de segurança nas entrevistas: **as server actions são endpoints HTTP públicos** — qualquer um as pode chamar, mesmo que o botão esteja escondido. Escreve `createPostAs(session, formData)`: sem sessão → `{ ok: false, errors: { form: \"You must be signed in\" } }`; senão valida com `createPost` e junta `authorId: session.userId`.",
      file(COOKIE, PROTECTED, MW_2, ACTION, PROTECT),
      [
        ["Rejects anonymous calls", "Recusa chamadas anónimas", `const r = await createPostAs(null, ${form({ title: "Hello", body: "This is long enough." })}); expect(r).toEqual({ ok: false, errors: { form: "You must be signed in" } });`],
        ["Still validates", "Continua a validar", `const r = await createPostAs({ userId: "u1" }, ${form({ title: "", body: "x" })}); expect(r.ok).toBe(false);`],
        ["Attaches the author on the server", "Junta o autor no servidor", `const r = await createPostAs({ userId: "u1" }, ${form({ title: "Hello", body: "This is long enough.", authorId: "hacker" })}); expect(r.ok && r.post.authorId).toBe("u1");`],
      ],
    ),
    step(
      "Each blog post page needs its own `<title>` for SEO and link previews. Write `generateMetadata({ params })` (params is a Promise): `\"Hello Next | My Blog\"` with `description` and `openGraph.title`, or `\"Post not found | My Blog\"`. 🎉",
      "Cada página de post precisa do seu próprio `<title>` para SEO e pré-visualizações de links. Escreve `generateMetadata({ params })` (o params é uma Promise): `\"Hello Next | My Blog\"` com `description` e `openGraph.title`, ou `\"Post not found | My Blog\"`. 🎉",
      file(COOKIE, PROTECTED, MW_2, ACTION, PROTECT, META),
      [
        ["Metadata from the post", "Metadata a partir do post", `const m = await generateMetadata({ params: Promise.resolve({ slug: "hello-next" }) }); expect(m.title).toBe("Hello Next | My Blog"); expect(m.description).toBe("Why we moved to the App Router."); expect(m.openGraph.title).toBe("Hello Next");`],
        ["Not found title", "Título de não encontrado", `const m = await generateMetadata({ params: Promise.resolve({ slug: "nope" }) }); expect(m.title).toBe("Post not found | My Blog");`],
      ],
    ),
  ],
};

export const projects: WorkshopProjectInput[] = [withVideos(routing, videos.routing), withVideos(middlewareActions, videos.middlewareActions)];
