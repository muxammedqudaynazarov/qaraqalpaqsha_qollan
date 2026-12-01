# 1-bosqich: Backend asosi va ochiq API — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Laravel 13 + PostgreSQL backend: barcha kontent jadvallari, qoraqalpoq matn normallashtirish, qidiruv va faqat-o'qish ochiq API `/api/v1`.

**Architecture:** `backend/` papkasida Laravel API-only ilova. Kontent modellari umumiy `HasContentStatus` trait'idan foydalanadi (holat, `search_text`). Ochiq controller'lar faqat nashr qilingan (va ota-onasi ham nashr qilingan) kontentni API Resource orqali qaytaradi.

**Tech Stack:** PHP 8.3, Laravel 13, PostgreSQL 16 (`pg_trgm`), Pest, dedoc/scramble.

**Spec:** `docs/superpowers/specs/2026-12-01-qollan-sayt-design.md`

## Yo'l xaritasi (keyingi bosqichlar — alohida rejalar)
1. **Backend asosi va ochiq API** — shu reja.
2. Admin API: Sanctum SPA auth, rollar/policy, CRUD, holat o'tishlari, HTML tozalash, revisions, media, users, settings.
3. Runner servisi + MySQL SQL sandbox + `/api/v1/run`, `/api/v1/sql/*` (Laravel tomoni bilan).
4. Frontend (ochiq sayt): Next.js, dizayn, sahifalar, Shiki, JS oynasi, run/SQL modallari, SEO.
5. Admin panel (Next.js `/admin`): TipTap, ro'yxatlar, tekshiruv navbati, media, users.
6. Deploy: Docker Compose, Caddy, gVisor, zaxira, GitHub Actions.

## Global Constraints
- PHP ≥ 8.3, Laravel 13, PostgreSQL 16; testlar PostgreSQL'da (`qollan_test` baza), SQLite emas.
- Ochiq API prefiksi: `/api/v1`; javoblar Laravel API Resource (`{"data": …}`), ro'yxatlar sahifalangan (`per_page` ≤ 50, standart 20).
- Kontent holatlari: `draft` | `in_review` | `published`. Rollar: `admin` | `editor` | `volunteer`. Qiyinlik: `ansat` | `orta` | `quramali`.
- Ochiq API faqat `status = published` va `published_at <= now()` kontentni, ota-onasi (`languages.is_published`, `courses.is_published`) ham nashr qilingan bo'lsa qaytaradi; aks holda 404.
- Slug'lar ASCII, kichik harf, `-` bilan; qoraqalpoq harflari: á→a, ǵ→g, ı/í→i, ń→n, ó→o, ú→u; `C++`→`cpp`, `C#`→`csharp`.
- UI/seed matnlari qoraqalpoq tilida (lotin).

## Review Focus
1. Qidiruvda bosh harfli qoraqalpoq harflari (`Í`, `Ǵ`, `Ń`, `Ó`, `Ú`, `Á`) — kichik harfdagi kabi topilishi kerak (Task 2 testi).
2. Kurs/til nashrdan olingan, lekin dars `published` — dars API'da 404 bo'lishi kerak (Task 5 testi).
3. Bir kurs ichida bir xil sarlavhali ikki dars — slug avtomatik `-2` qo'shimchasini olishi kerak (Task 3 testi).
4. Qidiruvda `%`, `_`, `\` belgilar — wildcard sifatida emas, oddiy belgi sifatida ishlashi; bo'sh yoki 1 belgili so'rov → 422 (Task 4 testi).
5. `per_page=1000` yoki `page=-1` — xato emas, `per_page` 50 ga cheklanadi (Task 5 testi).

---

### Task 1: Laravel loyihasi, PostgreSQL va health endpoint

**Files:**
- Create: `backend/` (`composer create-project laravel/laravel backend`), `backend/.env.example`, `backend/phpunit.xml` (pgsql test baza), `backend/routes/api.php`
- Test: `backend/tests/Feature/HealthTest.php`

**Interfaces:**
- Produces: `GET /api/v1/health` → `200 {"status":"ok"}`; Pest + pgsql test muhiti.

- [ ] **Step 1:** `composer create-project laravel/laravel backend`, `php artisan install:api` (Sanctum + `routes/api.php`), Pest o'rnatish (`pestphp/pest`, `pestphp/pest-plugin-laravel`).
- [ ] **Step 2:** `.env.example`: `DB_CONNECTION=pgsql`, `DB_DATABASE=qollan`, `APP_LOCALE=kaa`; `phpunit.xml`: `DB_CONNECTION=pgsql`, `DB_DATABASE=qollan_test`.
- [ ] **Step 3: Failing test** — `it('returns ok')`: `getJson('/api/v1/health')->assertOk()->assertExactJson(['status' => 'ok'])`.
- [ ] **Step 4:** `routes/api.php` ichida `Route::prefix('v1')` guruhi va health route.
- [ ] **Step 5:** `php artisan test` → PASS. Commit: `feat(backend): Laravel 13 loyihasi va health endpoint`.

### Task 2: Qoraqalpoq matn yordamchilari

**Files:**
- Create: `backend/app/Support/Kaa.php`
- Test: `backend/tests/Unit/KaaTest.php`

**Interfaces:**
- Produces: `Kaa::normalize(string $text): string`, `Kaa::slug(string $text): string`.

- [ ] **Step 1: Failing tests**
```php
expect(Kaa::normalize('Ózgeriwshiler hám maǵlıwmat túrleri'))->toBe('ozgeriwshiler ham magliwmat turleri');
expect(Kaa::normalize('ÁǴÍŃÓÚ'))->toBe('aginou');
expect(Kaa::normalize("o'zgaruvchi g‘alaba"))->toBe('ozgaruvchi galaba');
expect(Kaa::normalize("  Kóp   bos\tjoy "))->toBe('kop bos joy');
expect(Kaa::slug('Ózgeriwshiler hám maǵlıwmat túrleri'))->toBe('ozgeriwshiler-ham-magliwmat-turleri');
expect(Kaa::slug('C++ sabaqlıǵı'))->toBe('cpp-sabaqligi');
expect(Kaa::slug('C# tilinde LINQ'))->toBe('csharp-tilinde-linq');
expect(Kaa::slug('<a> tegi'))->toBe('a-tegi');
```
- [ ] **Step 2:** Run → FAIL (class not found).
- [ ] **Step 3:** `normalize`: `mb_strtolower` → harf xaritasi (á à→a, ǵ→g, ı í→i, ń→n, ó→o, ú→u) → apostroflar (`'` `’` `‘` `ʻ` `ʼ` `` ` ``) olib tashlanadi → bo'shliqlar bitta. `slug`: `C++`/`C#` almashtirish → `normalize` → `Str::slug`.
- [ ] **Step 4:** Run → PASS. Commit: `feat(backend): qoraqalpoq matn normallashtirish va slug`.

### Task 3: Migratsiyalar, modellar va kontent trait'i

**Files:**
- Create: `backend/database/migrations/*` (spec 5.2 dagi barcha jadvallar + `users.role`, `users.is_active`), `backend/app/Enums/{ContentStatus,Role,Difficulty}.php`, `backend/app/Models/Concerns/HasContentStatus.php`, `backend/app/Models/{Language,Course,Lesson,ReferenceGroup,ReferenceEntry,Article,Recipe,Task,Page,Media,Revision,Setting,SqlDataset,CodeRun}.php`, factory'lar.
- Test: `backend/tests/Feature/Models/ContentStatusTest.php`

**Interfaces:**
- Produces: enum `ContentStatus: string {Draft='draft', InReview='in_review', Published='published'}`; `Role {Admin, Editor, Volunteer}`; `Difficulty {Ansat='ansat', Orta='orta', Quramali='quramali'}`.
- `HasContentStatus` trait: `scopePublished(Builder $q): Builder` (status published va `published_at <= now()`); `saving` hodisasida `search_text = Kaa::normalize(implode(' ', $this->searchableText()))` va bo'sh slug bo'lsa `slug = uniqueSlug(Kaa::slug(title))`; model `searchableText(): array` metodini beradi (title, summary/excerpt, `strip_tags(body_html)`).
- Slug unikalligi: `lessons (course_id, slug)`, `reference_entries (language_id, slug)`, qolganlari global `slug`. To'qnashuvda `-2`, `-3`…
- `reference_entries` da `language_id` ham bor (unikallik uchun) va `group_id`.
- Munosabatlar: `Language hasMany Course, ReferenceGroup, ReferenceEntry, Recipe, Task`; `Course hasMany Lesson (orderBy position)`; `Article belongsToMany Language`; `ReferenceEntry belongsToMany ReferenceEntry as related` (`reference_entry_related`).
- `CREATE EXTENSION IF NOT EXISTS pg_trgm` + har kontent jadvalida `search_text` ustuniga `gin_trgm_ops` indeks.

- [ ] **Step 1: Failing tests**
  - `published scope faqat published va vaqti kelganini qaytaradi` — 3 dars (draft, published o'tmishda, published kelajakda) → `Lesson::published()->count() === 1`.
  - `search_text saqlashda to'ldiriladi` — title `Ózgeriwshiler`, body `<p>Mısal</p>` → `search_text` `ozgeriwshiler` va `misal` ni o'z ichiga oladi, `<p>` yo'q.
  - `bir kursda bir xil sarlavha slug -2 oladi` → ikkinchi dars slug `ozgeriwshiler-2`; boshqa kursda esa `ozgeriwshiler`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Migratsiyalar, enum'lar, trait, modellar, factory'lar.
- [ ] **Step 4:** `php artisan migrate:fresh` (dev baza) va testlar → PASS. Commit: `feat(backend): ma'lumotlar modeli va migratsiyalar`.

### Task 4: Qidiruv servisi

**Files:**
- Create: `backend/app/Services/Search/SearchService.php`, `backend/app/Services/Search/SearchResult.php`
- Test: `backend/tests/Feature/SearchServiceTest.php`

**Interfaces:**
- Consumes: Task 3 modellari, `Kaa::normalize`.
- Produces: `SearchService::search(string $query, ?string $type = null, int $limit = 20): array<SearchResult>`; `SearchResult {string $type; string $title; string $snippet; string $path}`; `type` ∈ `lesson|reference|article|recipe|task`; `path` — frontend yo'li: `/sabaqliqlar/{course}/{lesson}`, `/aniqlamaliqlar/{lang}/{entry}`, `/maqalalar/{slug}`, `/retseptler/{slug}`, `/amaliyat/{slug}`.

- [ ] **Step 1: Failing tests**
  - `ozgeriwshi` so'rovi `Ózgeriwshiler hám…` darsini topadi, `path` = `/sabaqliqlar/cpp-sabaqligi/ozgeriwshiler-ham-magliwmat-turleri`.
  - `ÓZGERIWSHI` (katta harf) ham topadi.
  - draft dars va nashrdan olingan kursdagi dars topilmaydi.
  - `100%` so'rovi `%` ni wildcard deb hisoblamaydi (faqat `100%` matni bor yozuv topiladi).
  - `type: 'article'` faqat maqolalarni qaytaradi.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Har tur uchun `published()` + ota-ona filtri + `search_text ILIKE ? ESCAPE '\'` (`%`, `_`, `\` ekranlangan) + `ORDER BY similarity(search_text, ?) DESC`; natijalar birlashtirilib `limit` gacha kesiladi; `snippet` — `summary`/`excerpt` yoki body'ning 160 belgisi.
- [ ] **Step 4:** Run → PASS. Commit: `feat(backend): qidiruv servisi`.

### Task 5: Ochiq API v1 endpoint'lari

**Files:**
- Create: `backend/app/Http/Controllers/Api/V1/{HomeController,SettingsController,LanguageController,ReferenceController,CourseController,LessonController,ArticleController,RecipeController,TaskController,PageController,SearchController}.php`, `backend/app/Http/Resources/V1/*`
- Modify: `backend/routes/api.php`
- Test: `backend/tests/Feature/Api/V1/*Test.php`

**Interfaces (JSON `data` shakllari — frontend va mobil ilova shularga tayanadi):**
- `LanguageResource`: `slug, name, short_description, category_label, sample_snippet`
- `GET /languages/{lang}`: + `courses[{slug,title,description,level,lessons_count}]`, `reference_groups[{slug,title,entries_count}]`
- `GET /languages/{lang}/reference`: `language{slug,name}, groups[{slug,title,entries[{slug,title,summary}]}]`
- `GET /languages/{lang}/reference/{entry}`: `slug,title,summary,syntax,body_html,browser_support,group{slug,title},language{slug,name},related[{slug,title}],prev{slug,title}|null,next|null` (alifbo/`sort_order` bo'yicha til ichida)
- `GET /courses?language=`: `[{slug,title,description,level,language{slug,name},lessons_count}]`
- `GET /courses/{course}`: + `lessons[{slug,position,title,summary}]`
- `GET /courses/{course}/lessons/{lesson}`: `slug,position,title,summary,body_html,published_at,course{slug,title,lessons_count,language{slug,name}},prev{slug,title,position}|null,next|null`
- `GET /articles?language=&page=&per_page=`: `[{slug,title,excerpt,published_at,cover_url,languages[{slug,name}]}]` + `meta`; `GET /articles/{slug}`: + `body_html`
- `GET /recipes?language=`, `/recipes/{slug}`: `slug,title,language{slug,name}` (+ `body_html` detalda)
- `GET /tasks?language=&difficulty=`, `/tasks/{slug}`: `slug,title,difficulty,language{slug,name}` (+ `body_html, solution_html` detalda)
- `GET /pages/{slug}`: `slug,title,body_html`
- `GET /settings`: `telegram_url, site_description, popular_searches[{label,path}]`
- `GET /home`: `languages[], latest_articles[4], recipes[5], tasks[5], settings{}`
- `GET /search?q=&type=`: `query, results[{type,title,snippet,path}]`; `q` 2–100 belgi, aks holda 422.

- [ ] **Step 1: Failing tests** (har endpoint uchun): 200 va yuqoridagi kalitlar (`assertJsonStructure`); draft → 404; nashrdan olingan kurs ichidagi published dars → 404; nashrdan olingan til → `/languages/{lang}` 404 va `/languages` ro'yxatida yo'q; `per_page=1000` → `meta.per_page === 50`; `page=-1` → 200; `/search?q=a` → 422; dars `prev/next` to'g'ri (1-darsda `prev === null`).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Controller'lar (faqat `published()` scope + ota-ona filtri, `firstOrFail`), Resource'lar, route'lar.
- [ ] **Step 4:** Run → PASS. Commit: `feat(backend): ochiq API v1`.

### Task 6: Limit, CORS, kesh sarlavhalari va OpenAPI

**Files:**
- Modify: `backend/bootstrap/app.php`, `backend/app/Providers/AppServiceProvider.php`, `backend/config/cors.php`
- Create: `backend/app/Http/Middleware/PublicCacheHeaders.php`
- Test: `backend/tests/Feature/Api/V1/HttpPolicyTest.php`

**Interfaces:**
- Produces: `RateLimiter::for('public-api')` — IP bo'yicha `config('qollan.public_api_per_minute', 120)`; `/api/v1/*` GET javoblarida `Cache-Control: public, max-age=60` va `ETag`; CORS `GET` uchun `*`; `GET /docs/api` (Scramble).

- [ ] **Step 1: Failing tests**: limit 3 ga sozlanganda 4-so'rov → 429; javobda `Cache-Control` `max-age=60` bor; bir xil so'rov `If-None-Match` bilan → 304; `Origin: https://example.com` bilan `Access-Control-Allow-Origin: *`; `/docs/api.json` → 200 va `openapi` kaliti.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** `config/qollan.php`, rate limiter, middleware (ETag = javob tanasi `md5`), `composer require dedoc/scramble`.
- [ ] **Step 4:** Run → PASS. Commit: `feat(backend): limit, kesh, CORS va OpenAPI hujjati`.

### Task 7: Boshlang'ich ma'lumotlar (seed)

**Files:**
- Create: `backend/database/seeders/{LanguageSeeder,SampleContentSeeder,SettingsSeeder,SqlDatasetSeeder,AdminUserSeeder}.php`
- Modify: `backend/database/seeders/DatabaseSeeder.php`
- Test: `backend/tests/Feature/SeedTest.php`

**Interfaces:**
- Produces: 8 til (`html, css, javascript, php, csharp, cpp, python, sql`, dizayndagi nom, tavsif, `category_label`, `sample_snippet`); C++ kursi `cpp-sabaqligi` (10 dars sarlavhasi, 4-dars to'liq matn bilan published, qolganlari draft); HTML `HTML tegleri` guruhi va `<a>` yozuvi (slug `a`, published); 1 maqola; `settings`: `telegram_url` (standart `https://t.me/`, admin keyin o'zgartiradi), `popular_searches`; `sql_datasets`: `student` (`id, ati, familiyasi, tuwilgan_jili, topari, ortasha_ball` — 8 qator); admin foydalanuvchi `ADMIN_EMAIL`/`ADMIN_PASSWORD` env'dan (bo'lmasa yaratilmaydi).

- [ ] **Step 1: Failing test**: `seed()` → `/api/v1/home` 8 ta til; `/api/v1/courses/cpp-sabaqligi/lessons/ozgeriwshiler-ham-magliwmat-turleri` → 200; `/api/v1/languages/html/reference/a` → 200; `SqlDataset::where('slug','student')->exists()`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Seeder'lar (idempotent: `updateOrCreate`).
- [ ] **Step 4:** Run → PASS; `php artisan migrate:fresh --seed` xatosiz. Commit: `feat(backend): boshlang'ich ma'lumotlar`.
