# gringa-prep

**Free, local, daily practice for developers who want a tech job abroad.**
Study from zero to junior/mid level, practise the interview formats companies actually use today (code review, SQL, take-home style functions), and train your technical English out loud — all in your browser, with no account and no server.

> *"Gringa"* is Brazilian slang for "abroad". This started as my own prep for interviews in Portugal and the rest of Europe, and I'm opening it up so anyone on the same path can use it — and help make it better.

<p align="center">
  <img src="docs/screenshots/today.jpg" width="49%" alt="Today: a daily session built from your track and your reviews" />
  <img src="docs/screenshots/step-video.jpg" width="49%" alt="Every Workshop step opens with a short narrated video" />
</p>

---

## What's inside

| | |
| --- | --- |
| 🗓️ **Daily session** | ~45 min a day, built from an 8-week track (web basics → React, Next.js, SQL, auth, testing, DevOps, AI) plus spaced-repetition reviews ([FSRS](https://github.com/open-spaced-repetition/ts-fsrs), the algorithm behind modern Anki). |
| 🎬 **Lessons as reels** | Short vertical videos with animated scenes synced to a natural voice (generated offline with the open-source [Kokoro](https://github.com/hexgrad/kokoro) TTS), interactive steps (order, fill the code, true/false, flip cards, quizzes), XP and combos. Switch **EN ↔ PT** mid-video. |
| 🛠️ **Workshop** | Learn by coding, freeCodeCamp-style: **15 projects / 111 steps**, each opening with a short narrated video (*what* you'll do, *why*, and how it comes up in interviews). Edit the code, hit **Check**, tests tell you what's wrong. |
| 🎯 **Interview functions** | Write from scratch what interviewers ask: `debounce`, `throttle`, `memoize`, your own `Promise.all`, retry with backoff, a concurrency pool, Two Sum, valid parentheses, an LRU cache, a typed EventEmitter — with Big O explained. |
| ▲ **Next.js track** | Route handlers, pagination, validation and status codes, async `params`, middleware redirects, server actions (and why they're public endpoints), `generateMetadata` — tested with real `Request`/`Response`. |
| 🔍 **Code review** | The format replacing live coding: review a PR (often "AI-written"), click the lines you'd comment on, see what you found, missed or flagged wrongly — then practise *saying* the comment in English. |
| 🗄️ **Real SQL** | Queries run on a real PostgreSQL in your browser ([PGlite](https://github.com/electric-sql/pglite)): joins, GROUP BY/HAVING, CTEs, window functions, and building a schema from `CREATE TABLE`. |
| 💼 **Jobs & mock interviews** | Paste a job description: the app detects the stack, level and English requirement, shows what to study, and runs a **staged mock interview** (HR screening, English check, technical, hands-on, your questions) with a spoken interviewer, a timer, voice recording and a report. |
| 🗣️ **Pronunciation** | Every model answer, interview sentence and review comment has natural English audio — listen sentence by sentence, record yourself and compare. |
| ✅ **Auto-grading, locally** | Written answers are graded against interview rubrics (key points, length, fillers, STAR structure, answering in the wrong language) — no AI calls, nothing leaves your machine. |

**Content today:** 456 exercises · 29 lessons · 113 technical terms · 39 topics · 6 Workshop tracks — all in **English first, with a Portuguese translation** you can toggle per item (`T`).

---

## Screenshots

### Workshop — learn by building

| Short video before each step | Tests tell you exactly what's wrong |
| --- | --- |
| ![Step video](docs/screenshots/step-video.jpg) | ![Failing tests with expected vs received](docs/screenshots/workshop-tests.jpg) |

| Live preview + XP | Real Postgres in the browser |
| --- | --- |
| ![HTML step with live preview](docs/screenshots/workshop-preview.jpg) | ![SQL step with results table](docs/screenshots/sql.jpg) |

![Workshop map with tracks, levels and badges](docs/screenshots/workshop-map.jpg)

### Lessons, code review and pronunciation

| Lesson reel (interactive cards) | Code review a Kubernetes manifest |
| --- | --- |
| ![Lesson reel](docs/screenshots/lesson-reel.jpg) | ![Code review](docs/screenshots/code-review.jpg) |

| Say the review comment out loud | Library with your progress |
| --- | --- |
| ![Pronunciation practice](docs/screenshots/pronunciation.jpg) | ![Library](docs/screenshots/library.jpg) |

### Jobs and mock interviews

| Paste a job → skills detected | What to study for that job |
| --- | --- |
| ![Paste a job description](docs/screenshots/jobs-paste.jpg) | ![Job prep page](docs/screenshots/job-prep.jpg) |

| A spoken interviewer, timer and recording | Instant feedback on your answer |
| --- | --- |
| ![Mock interview](docs/screenshots/mock-interview.jpg) | ![Grading feedback](docs/screenshots/grading.jpg) |

---

## Getting started

You need **Node.js 20+**.

```bash
git clone https://github.com/arthurflorenco/gringa-prep.git
cd gringa-prep
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run check      # typecheck + lint + content validation + tests
npm run build      # production build
```

Tip: simulate another day with `?date=YYYY-MM-DD` (e.g. `/?date=2026-12-01`) to see reviews come back.

### Privacy

Everything runs **on your machine**. Progress lives in your browser (IndexedDB) and can be exported/imported as JSON in **Settings**. There is no account, no analytics and no server-side storage.

---

## Make it yours with your own AI assistant

The app itself never calls an AI. Instead, it's built so **your own coding assistant** (e.g. [Claude Code](https://claude.com/claude-code)) can extend it for you — [`CLAUDE.md`](CLAUDE.md) has the recipes it follows. Ask it things like:

- *"Here's a job description from &lt;company&gt;. Create a job pack with the interview questions they're likely to ask."* → a tailored mock interview in **Jobs**.
- *"Add a Workshop project on Python/Django basics with a video per step."*
- *"Add a lesson about OAuth with a reel, and 12 quizzes."*

After adding lessons or videos, generate the voice offline:

```bash
brew install uv espeak-ng ffmpeg   # once
npm run reel:audio                 # Kokoro TTS → public/reel-audio/*.m4a
```

Without generated audio, the app falls back to your browser's voice.

---

## How it works

| Piece | Where |
| --- | --- |
| Content (topics, exercises, lessons + reels, glossary) — plain TypeScript validated with Zod | `content/` |
| Workshop projects, step videos and sandboxes | `content/workshop/`, `src/lib/workshop/` |
| Jobs: skill detection, mock interview plan, report | `content/jobs/`, `src/lib/jobs/` |
| Daily session builder (pure, deterministic) | `src/lib/daily/build-session.ts` |
| Spaced repetition | `src/lib/srs/` |
| Local grading (rubrics, code review, SQL comparison) | `src/lib/grading/`, `src/lib/sql/` |
| Code runner (Web Worker + mini `expect`) | `src/lib/runner/` |
| Local database + backup | `src/lib/db/` |

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4 · GSAP · Dexie (IndexedDB) · ts-fsrs · PGlite · CodeMirror 6 · Sucrase · Zod · Vitest · Kokoro TTS (offline)

### Security notes

This is a local study tool, but it still follows a few rules:

- JavaScript/TypeScript exercises run in a **Web Worker with a timeout**; SQL runs in **PGlite inside a worker**, and every query is rolled back.
- HTML previews render in a **sandboxed iframe with scripts disabled**.
- Content is rendered with React (no raw HTML injection); user-entered links only accept `http(s)`.
- Basic security headers are set (`nosniff`, `Referrer-Policy`, `X-Frame-Options`). There's no strict CSP because the code playground needs `new Function`.
- The React preview runs **your own code** in the page, like any playground — an infinite loop can freeze the tab (just reload).

---

## Contributing — help wanted 🙌

If you're preparing for interviews abroad too, or you've been through them, your experience is exactly what this project needs:

- **Interview questions & content** — quizzes, code reviews, SQL exercises, lessons, behavioral questions from real interviews (see the recipes in [`CLAUDE.md`](CLAUDE.md)).
- **Job packs** for common roles and companies (without inventing facts about the company).
- **New Workshop tracks** — Python, Java/Spring, Go, system design basics.
- **English review** — native speakers checking model answers and narration scripts.
- **Translations** — the content is EN + PT; more languages are welcome.
- **Testing** — Playwright end-to-end tests are on the roadmap.

Workflow: fork → branch → `npm run check` → pull request. The checks guarantee every Workshop solution passes its tests and every starting point fails them.

## Roadmap

- [x] Daily session, FSRS review, lessons as narrated reels
- [x] Code review, SQL in the browser, local auto-grading
- [x] Workshop (6 tracks, videos per step), jobs & mock interviews
- [x] English-first UI with Portuguese toggle
- [ ] Playwright e2e tests
- [ ] More tracks (Python, Java) and more job packs
- [ ] Optional AI feedback on written answers (bring your own key)

## License

[MIT](LICENSE) © Arthur Florenço
