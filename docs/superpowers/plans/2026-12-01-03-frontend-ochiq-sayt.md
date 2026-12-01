# 3-bosqich: Frontend — ochiq sayt — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `frontend/` da Next.js 16 ochiq sayt: dizayndagi sahifalar, kontentni xavfsiz render qilish, HTML/CSS/JS uchun "Ózińiz sınap kóriń" oynasi, SEO va kesh yangilash.

**Architecture:** App Router, server komponentlari Laravel `/api/v1` dan `fetch` (`next.tags` + `revalidate`) bilan o'qiydi; sahifalar `force-dynamic` (build vaqtida backend kerak emas), ma'lumot keshi tag'lar bilan. `body_html` serverda `html-react-parser` + Shiki bilan React'ga aylanadi. JS oynasi — client komponent: `sandbox="allow-scripts"` iframe, CSP, sikl himoyasi.

**Tech Stack:** Next.js 16.4, React 19, TypeScript, Tailwind CSS 4, Shiki 4, html-react-parser 6, @uiw/react-codemirror, acorn, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-01-qollan-sayt-design.md` (5.5, 5.8, 7)

## Global Constraints
- UI matnlari faqat `frontend/src/lib/i18n/kaa.ts` da (qoraqalpoq, lotin); komponentlarda qattiq yozilgan matn yo'q.
- Ranglar sokin (spec 7): aksent `#0B6E69`, matn `#0F1B2D`, ikkilamchi `#475569`, chegara `#E2E6EA`, kod foni `#0F1B2D`; yorqin moviy/sariq/qizil yo'q. Shriftlar `next/font`: Inter + JetBrains Mono, `latin-ext`.
- API manzili `API_URL` (server) env'dan, standart `http://localhost:8000`. Kesh: `revalidate: 300`, tag'lar `content`, `<type>`, `<type>:<kalit>` (backend: `lessons:<course>/<lesson>`, `reference-entries:<lang>/<entry>`, boshqalari `<type>:<slug>`).
- JS oynasi (spec 5.8): `sandbox="allow-scripts"` (boshqa flag yo'q), srcdoc ichida CSP `default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'` (`data-network="true"` bo'lsa `connect-src https:`), `postMessage` faqat `event.source === iframe.contentWindow`, konsol `textContent`, sikl limiti 3000 ms.
- Server-runner tillari (C/C++/C#/Python/PHP/Node) uchun tugma bu bosqichda "Tez arada" holatida (runner 4-bosqichda).

## Review Focus
1. Backend o'chiq yoki 500 — sahifa 500 emas, tushunarli xato sahifasi chiqishi (Task 2 testi: `apiGet` tarmoq xatosida `ApiUnavailableError`).
2. `body_html` ichida noma'lum teg/atribut — renderer uni tashlab yuborishi (backend tozalagan bo'lsa ham) (Task 3 testi).
3. Sandbox'dagi kod `parent.document` / `document.cookie` ga kirishi, `top.location` ni o'zgartirishi — iframe flag'lari va CSP buni to'sishi (Task 4 testi: srcdoc va atributlar).
4. `while(true){}` — sahifa qotmasligi (Task 4 testi: `protectLoops` vaqt o'tganda xato tashlaydi).
5. `/api/revalidate` ga noto'g'ri yoki yo'q secret — 401, tag'lar yangilanmaydi (Task 6 testi).

---

### Task 1: Loyiha, dizayn tizimi va layout
**Files:** `frontend/` (create-next-app: TS, Tailwind, ESLint, App Router, `src/`), `frontend/src/app/{layout.tsx,globals.css,not-found.tsx,error.tsx}`, `frontend/src/components/{Header,Footer,Logo,SearchBox}.tsx`, `frontend/src/lib/i18n/kaa.ts`, `frontend/vitest.config.ts`, Test `frontend/src/lib/i18n/kaa.test.ts`
**Interfaces:** `t` obyekti (`import { t } from '@/lib/i18n/kaa'`) — `t.nav.*`, `t.home.*`, `t.common.*` …; `Header({ telegramUrl })`, `Footer({ telegramUrl })`.
- [ ] **Step 1: Failing test** — `kaa.test.ts`: barcha `t` qiymatlari bo'sh bo'lmagan satr; `t.nav` da `sabaqliqlar, aniqlamaliqlar, maqalalar, amaliyat, retseptler, telegram` kalitlari bor.
- [ ] **Steps 2–4:** FAIL → scaffold + layout + i18n → PASS; `npm run build` va `npm run lint` xatosiz. Commit `feat(frontend): Next.js loyihasi, dizayn tizimi va layout`.

### Task 2: API klienti va turlar
**Files:** `frontend/src/lib/{api.ts,types.ts,paths.ts}`, Test `frontend/src/lib/{api,paths}.test.ts`
**Interfaces:** `apiGet<T>(path: string, tags: string[]): Promise<T | null>` (404 → `null`, boshqa xato yoki tarmoq → `ApiUnavailableError`); `api.home()`, `api.settings()`, `api.languages()`, `api.language(slug)`, `api.reference(lang)`, `api.referenceEntry(lang, entry)`, `api.courses(lang?)`, `api.course(slug)`, `api.lesson(course, lesson)`, `api.articles(page, lang?)`, `api.article(slug)`, `api.recipes(page)`, `api.recipe(slug)`, `api.tasks(page, difficulty?)`, `api.task(slug)`, `api.page(slug)`, `api.search(q)`. `paths.*`: `lesson(course, lesson) → /sabaqliqlar/{c}/{l}` va hokazo (backend `SearchResult.path` bilan bir xil).
- [ ] **Step 1: Failing tests** (fetch mock): `api.lesson('cpp','x')` → URL `…/api/v1/courses/cpp/lessons/x`, `next.tags` = `['content','lessons','lessons:cpp/x']`, `revalidate: 300`; 404 → `null`; 500 → `ApiUnavailableError`; fetch reject → `ApiUnavailableError`; slug'lar `encodeURIComponent` qilinadi; `paths.lesson('cpp-sabaqligi','kirispe')` → `/sabaqliqlar/cpp-sabaqligi/kirispe`.
- [ ] **Steps 2–4:** FAIL → implement → PASS. Commit `feat(frontend): API klienti`.

### Task 3: Kontent renderer
**Files:** `frontend/src/components/content/{ContentRenderer,CodeBlock,Callout}.tsx`, `frontend/src/lib/content.ts`, Test `frontend/src/lib/content.test.ts`, `frontend/src/components/content/ContentRenderer.test.tsx`
**Interfaces:** `parseCodeBlock(el) → { language: string; code: string; runnable: boolean; dataset?: string; network: boolean } | null`; `BROWSER_LANGS = ['html','css','javascript']`, `SERVER_LANGS = ['c','cpp','csharp','python','php','node']`; `<ContentRenderer html={string} />` (async server komponent): `pre>code` → `<CodeBlock>` (Shiki `github-light`/`github-dark` emas — bitta to'q tema, kod foni `#0F1B2D`), `div[data-type=output|tip|note|task]` → `<Callout kind>`, `table` → gorizontal scroll qutisi, noma'lum teglar matniga qisqaradi.
- [ ] **Step 1: Failing tests**: `parseCodeBlock` `language-cpp` + `data-runnable` → `{language:'cpp', runnable:true}`; entity'lar decode bo'ladi (`&lt;iostream&gt;` → `<iostream>`); renderer: `<script>`/`<iframe>` chiqmaydi, `data-type="tip"` → "Keńes" sarlavhasi, `language-html` + runnable → "Ózińiz sınap kóriń" tugmasi, `language-cpp` + runnable → "Tez arada" holati.
- [ ] **Steps 2–4:** FAIL → implement → PASS. Commit `feat(frontend): kontent renderer`.

### Task 4: JS oynasi (sandbox)
**Files:** `frontend/src/lib/sandbox/{document.ts,loopProtect.ts,messages.ts}`, `frontend/src/components/playground/{Playground,PlaygroundModal}.tsx`, Test `frontend/src/lib/sandbox/*.test.ts`
**Interfaces:** `buildSandboxDocument({ language: 'html'|'css'|'javascript', code: string, network: boolean }) → string`; `SANDBOX_ATTRS = { sandbox: 'allow-scripts', referrerPolicy: 'no-referrer' }`; `protectLoops(code: string, limitMs = 3000) → string` (acorn bilan `for/while/do-while` tanasiga vaqt tekshiruvi; sintaksis xatosida kodni o'zgartirmaydi); `isSandboxMessage(data) → data is { kind: 'log'|'error'|'done'; level?: string; text: string }`.
- [ ] **Step 1: Failing tests**: srcdoc'da CSP `connect-src 'none'`, `network:true` da `connect-src https:`; `allow-same-origin` hech qayerda yo'q; konsol ko'prigi `parent.postMessage` bilan; `protectLoops('while(true){}')` ni `new Function` bilan ishga tushirish ~3 s ichida `LoopLimitError` beradi; normal sikl natijasi o'zgarmaydi; noto'g'ri sintaksis → asl kod; `isSandboxMessage({kind:'log',text:'a'})` true, `{kind:'eval'}` false, `text` satr bo'lmasa false.
- [ ] **Steps 2–4:** FAIL → implement → PASS. Commit `feat(frontend): xavfsiz JS oynasi`.

### Task 5: Sahifalar
**Files:** `frontend/src/app/` ostida: `page.tsx`, `tiller/[lang]/page.tsx`, `sabaqliqlar/page.tsx`, `sabaqliqlar/[course]/page.tsx`, `sabaqliqlar/[course]/[lesson]/page.tsx`, `aniqlamaliqlar/page.tsx`, `aniqlamaliqlar/[lang]/page.tsx`, `aniqlamaliqlar/[lang]/[entry]/page.tsx`, `maqalalar/page.tsx`, `maqalalar/[slug]/page.tsx`, `retseptler/{page,[slug]/page}.tsx`, `amaliyat/{page,[slug]/page}.tsx`, `izlew/page.tsx`, `[page]/page.tsx`; komponentlar `Breadcrumbs, PrevNext, Toc, LanguageCard, Pagination, DifficultyBadge`. Test `frontend/src/components/*.test.tsx` (Breadcrumbs, Pagination, DifficultyBadge).
**Interfaces:** har bir sahifa `generateMetadata` (title `… — Qollan`, description), `null` → `notFound()`. Dizayn kanvasidagi joylashuv: bosh sahifa (hero + qidiruv + til kartalari + maqolalar + retseptlar/topshiriqlar + Telegram bandi), dars va ma'lumotnoma — 3 ustun (chap ro'yxat, kontent, "Usı bette"), telefonda bitta ustun.
- [ ] **Step 1: Failing tests**: `Pagination` 1-sahifada "Aldıńǵı" havolasi yo'q, oxirgida "Keyingi" yo'q; `DifficultyBadge` `orta` → "Orta" matni; `Breadcrumbs` oxirgi element havola emas (`aria-current="page"`).
- [ ] **Steps 2–4:** FAIL → implement → PASS; `npm run build` xatosiz; lokal backend (seed) bilan `curl` — `/`, `/sabaqliqlar/cpp-sabaqligi/ozgeriwshiler-ham-magliwmat-turleri`, `/aniqlamaliqlar/html/a`, `/izlew?q=ozgeriwshi` 200 va kutilgan matn; `/sabaqliqlar/yoq` 404. Commit `feat(frontend): ochiq sahifalar`.

### Task 6: SEO, xavfsizlik sarlavhalari va kesh yangilash
**Files:** `frontend/src/app/{sitemap.ts,robots.ts}`, `frontend/src/app/api/revalidate/route.ts`, `frontend/src/lib/security.ts`, `frontend/next.config.ts`, Test `frontend/src/app/api/revalidate/route.test.ts`, `frontend/src/lib/security.test.ts`
**Interfaces:** `POST /api/revalidate` (`X-Revalidate-Secret` = `REVALIDATE_SECRET`, tana `{tags: string[]}` ≤ 50 ta) → `200 {revalidated: tags}`, aks holda 401/400; Next 16 `revalidateTag(tag, 'max')`. `securityHeaders()` → CSP (`default-src 'self'`, `frame-src 'self'` emas — srcdoc uchun `frame-src 'self' blob:`… aniq qiymat implementatsiyada), `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS.
- [ ] **Step 1: Failing tests**: secret yo'q → 401, noto'g'ri → 401, to'g'ri → 200 va `revalidateTag` har tag uchun chaqiriladi (mock), tag'lar massiv emas → 400; `securityHeaders()` ichida `frame-ancestors 'none'` va `object-src 'none'` bor.
- [ ] **Steps 2–4:** FAIL → implement → PASS; `npm run build`, `curl -I /` da sarlavhalar. Commit `feat(frontend): SEO, xavfsizlik va kesh yangilash`.
