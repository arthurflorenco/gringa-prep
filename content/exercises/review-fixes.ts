/**
 * Correção de cada issue dos code reviews: o código que substitui a linha errada
 * (pode ter várias linhas; "" = apagar a linha). Mostrado a verde depois de enviar a revisão.
 * Reviews novos podem trazer o `fix` inline na issue; este ficheiro cobre os existentes.
 */
/** `[código, n]` quando a correção substitui `n` linhas a partir da linha da issue. */
export type Fix = string | [string, number];

export const reviewFixes: Record<string, Record<number, Fix>> = {
  "rev-invoice-idor": {
    7: "  const invoice = await db.invoice.findFirst({ where: { id, userId: user.id } });",
  },
  "rev-search-sql-injection": {
    4: "    \"SELECT id, name, price FROM products WHERE name ILIKE $1 ORDER BY name LIMIT 20\",\n    [`%${q}%`],",
    6: "  res.json(rows.rows); // + page/cursor param, max 20 rows per request",
  },
  "rev-missing-await": {
    2: "  const parsed = OrderSchema.safeParse(await req.json());\n  if (!parsed.success) return Response.json({ error: parsed.error.flatten() }, { status: 400 });\n  const body = parsed.data;",
    5: "  try {\n    await sendConfirmationEmail(order.customerEmail, order.id);\n  } catch (err) {\n    logger.error({ err, orderId: order.id }, \"confirmation email failed\");\n  }",
    7: "  return Response.json(order, { status: 201 });",
  },
  "rev-useeffect-fetch": {
    8: "  }, [userId]);",
    10: "  if (!user) return <Spinner />;\n  return <h1>{user.name}</h1>;",
  },
  "rev-state-mutation": {
    5: ["    const todo = { id: crypto.randomUUID(), title, done: false };\n    setTodos((prev) => [...prev, todo]);", 2],
    11: "      {todos.map((t) => <TodoItem key={t.id} todo={t} />)}",
  },
  "rev-n-plus-one": {
    2: "  const posts = await db.query(\n    `SELECT p.*, u.name AS author_name\n       FROM posts p JOIN users u ON u.id = p.user_id\n      ORDER BY p.created_at DESC LIMIT 20`,\n  );",
    5: ["    post.authorName = post.author_name; // from the JOIN above — no query per post", 2],
  },
  "rev-llm-key-client": {
    4: "// The client calls our own route; the key stays on the server:\n// const res = await fetch('/api/summarize', { method: 'POST', body: JSON.stringify({ text }) });",
    10: "      max_tokens: 300,",
    13: "    const block = msg.content.find((b) => b.type === 'text');\n    setSummary(block ? block.text : 'No summary');",
  },
  "rev-llm-json-trust": {
    4: "    prompt: `Classify the ticket inside <ticket> tags. Category: billing | bug | other. Priority: low | normal | high.\\n<ticket>${ticket.body}</ticket>`,",
    6: "  const result = TicketSchema.parse(answer.json); // structured output + Zod enum validation",
  },
  "rev-agent-tool-permissions": {
    2: "  searchOrders: (userId: string, q: string) => db.order.findMany({ where: { userId, note: { contains: q } } }),",
    3: "  requestRefund: (userId: string, orderId: string) => refunds.createPendingRequest({ userId, orderId }), // a human approves",
    4: "",
  },
  "rev-foreach-async": {
    3: "  const results = await Promise.allSettled(userIds.map((id) => sendPush(id)));",
    4: ["  sent = results.filter((r) => r.status === 'fulfilled').length; // log/retry the rejected ones", 3],
  },
  "rev-error-leak": {
    4: "    if (!user) return res.status(401).json({ error: 'Invalid email or password' });",
    9: "    logger.error(err);\n    res.status(500).json({ error: 'Something went wrong' });",
  },
  "rev-stock-transaction": {
    3: ["  const updated = await tx.product.updateMany({\n    where: { id: productId, stock: { gte: qty } },\n    data: { stock: { decrement: qty } },\n  });\n  if (updated.count === 0) throw new Error('Out of stock');", 3],
    6: "  await tx.order.create({ data: { userId, productId, qty, total: product.price * qty } }); // same db.$transaction as the update",
  },
  "rev-rls-policy": {
    7: "  FOR INSERT WITH CHECK (user_id = auth.uid());",
    10: "  FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());",
  },
  "rev-server-action-auth": {
    4: "  const user = await getSessionUser();\n  if (!user) throw new Error('Unauthorized');\n  await db.project.deleteMany({ where: { id: projectId, ownerId: user.id } });",
  },
  "rev-use-client-secret": {
    1: "// Server Component (no 'use client'): reads the DB on the server",
    3: "import { db } from '@/lib/db'; // fine here: this file only runs on the server\nimport { StatsTabs } from './stats-tabs'; // small 'use client' component with the tab state",
  },
  "rev-ts-any-cast": {
    4: "  const res = await fetch(`${API}/payments/${id}`);\n  if (!res.ok) throw new Error(`Payment ${id}: HTTP ${res.status}`);",
    6: "  return PaymentSchema.parse(data);",
  },
  "rev-sort-mutation": {
    3: "    .toSorted((a, b) => b.sales - a.sales)",
  },
  "rev-stale-interval": {
    5: "    const id = setInterval(() => {",
    6: ["      setSeconds((s) => s + 1);\n    }, 1000);\n    return () => clearInterval(id);", 2],
  },
  "rev-useless-test": {
    5: "  expect(result).toBe(80);",
    9: "  expect(() => calculateDiscount(-5, 'VIP')).toThrow();",
  },
  "rev-jwt-localstorage": {
    4: "    headers: { 'Content-Type': 'application/json' },\n    body: JSON.stringify({ email, password }),\n    credentials: 'include', // the server sets an HttpOnly cookie",
    7: "  if (!res.ok) throw new Error('Login failed'); // no token in localStorage",
    8: "  window.location.href = '/dashboard';",
  },
  "rev-ai-scope-creep": {
    2: "",
    6: "  return new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(value);",
    10: "  // removed: deleting carts is out of scope for this PR",
  },
  "rev-rag-retrieval": {
    4: "    SELECT content FROM doc_chunks\n    WHERE org_id = ${orgId}",
    5: "    ORDER BY embedding <-> ${qVec} LIMIT 5`;",
    7: "  return llm.complete(\n    `Answer ONLY from the context. If it isn't there, say you don't know. Cite the sources.\\n<context>${context}</context>\\nQ: ${question}`,\n  );",
  },
  "rev-schema-design": {
    3: "  customer_id integer NOT NULL REFERENCES customers (id),",
    4: "  -- items live in order_items(order_id, product_id, quantity, unit_price)",
    5: "  total numeric(10,2) NOT NULL,",
  },
  "rev-sequential-awaits": {
    2: ["  const [profile, orders, notifications] = await Promise.all([\n    getProfile(userId),\n    getOrders(userId),\n    getNotifications(userId),\n  ]);", 3],
  },
  "rev-env-and-cors": {
    5: "app.use(cors({ origin: ['https://app.example.com'], credentials: true }));",
    8: "const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!); // rotate the leaked key",
  },
  "rev-dockerfile": {
    1: "FROM node:22-slim",
    3: ["COPY package*.json ./\nRUN npm ci\nCOPY . .", 2],
    5: "# secrets are injected at runtime (env / secret manager), never baked in",
    8: "USER node\nCMD [\"node\", \"dist/server.js\"]",
  },
  "rev-gh-actions-deploy": {
    10: "      - uses: actions/setup-node@v4\n        with: { node-version: 22, cache: npm }\n      - run: npm ci && npm run lint && npm test",
    11: "      - run: docker build -t registry.example.com/api:${{ github.sha }} .",
    12: "      - run: echo \"${{ secrets.REGISTRY_PASSWORD }}\" | docker login -u ${{ secrets.REGISTRY_USER }} --password-stdin registry.example.com",
    14: "      - run: kubectl set image deployment/api api=registry.example.com/api:${{ github.sha }} -n staging\n      - run: kubectl rollout status deployment/api -n staging --timeout=120s",
  },
  "rev-k8s-manifest": {
    6: "  replicas: 2",
    15: "          image: registry.example.com/api:3f9c2ab # commit SHA from the pipeline",
    16: "          ports: [{ containerPort: 3000 }]\n          readinessProbe: { httpGet: { path: /health, port: 3000 } }\n          livenessProbe: { httpGet: { path: /health, port: 3000 } }\n          resources:\n            requests: { cpu: 100m, memory: 128Mi }\n            limits: { memory: 256Mi }",
    19: "              valueFrom: { secretKeyRef: { name: api-secrets, key: DATABASE_URL } }",
  },
  "rev-pg-migration": {
    3: "ALTER TABLE users ADD COLUMN full_name text; -- expand: backfill, switch code, drop `name` later",
    5: "-- moved to its own migration, outside BEGIN:\n-- CREATE INDEX CONCURRENTLY idx_orders_user_id ON orders (user_id);",
    6: "UPDATE orders SET status = 'archived' WHERE created_at < now() - interval '2 years'; -- in batches",
  },
};
