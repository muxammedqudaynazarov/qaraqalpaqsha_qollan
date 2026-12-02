# qollan.uz — loyiha dizayni

Sana: 2026-12-01 · Holat: tasdiqlangan (kod ishga tushirish, MySQL sandbox va JS xavfsizligi qo'shilgan holda)

## 1. Maqsad va nima uchun

qollan.uz — qoraqalpoq tilidagi dasturlash darsliklari va ma'lumotnomalari sayti
(htmlbook.ru ga o'xshash, lekin faqat HTML emas: HTML, CSS, JavaScript, PHP, C#, C++,
Python, SQL va boshqa tillar). Maqsad: qoraqalpoq tilida so'zlashuvchilar dasturlashni ona
tilida o'rgana olishi. Kontentni admin va volontyorlar admin panel orqali kiritadi.
Kelajakda mobil ilova ham bo'lishi mumkin, shuning uchun sayt ochiq API orqali ishlaydi.

Vizual dizayn: Design kanvasidagi 3 sahifa (Bas bet, Anıqlamalıq, Sabaq) asos bo'ladi,
ranglari sokinroq qilinadi (7-bo'lim).

## 2. Maqsadlar, maqsad emaslar, anti-maqsadlar

**Maqsadlar (1-versiya)**
- Ochiq sayt: bosh sahifa, til sahifasi, darsliklar (kurs → darslar), ma'lumotnomalar
  (til → guruh → yozuv, masalan HTML tegleri / `<a>`), maqolalar, retseptlar (savol-javob),
  amaliy topshiriqlar, qidiruv, statik sahifalar (Biz haqqımızda, Járdem…), Telegram guruh havolasi.
- Admin panel: barcha kontent turlarini yaratish/tahrirlash, TipTap matn muharriri (kod bloklari,
  rasmlar, jadvallar), rollar va tekshiruv jarayoni, foydalanuvchilar va sozlamalar boshqaruvi.
- Ochiq, faqat o'qish uchun REST API (`/api/v1`), OpenAPI hujjati bilan — mobil ilova uchun.
- SEO: sahifalar serverda render qilinadi, `sitemap.xml`, `robots.txt`, meta va OpenGraph teglar,
  ASCII slug'lar.
- HTML/CSS/JS misollari uchun brauzer ichida "Ózińiz sınap kóriń" (xavfsiz iframe).
- C, C++, C#, Python, PHP, Node.js kodini serverda haqiqiy ishga tushirish (izolyatsiyalangan
  "runner" servisi, 5.6-bo'lim).
- SQL so'rovlarini haqiqiy MySQL'da bajarib ko'rish (alohida SQL sandbox, 5.7-bo'lim).
  Saytning o'z ma'lumotlari PostgreSQL'da qoladi — bu ikki baza bir-biriga ulanmaydi.

**Maqsad emas (1-versiyada yo'q)**
- Forum (o'rniga Telegram havolasi).
- O'quvchilar uchun ro'yxatdan o'tish, progress saqlash, izohlar. Login faqat xodimlar uchun.
- Foydalanuvchi kodini havola orqali ulashish (share link) — 1-versiyada yo'q, chunki bu
  playground'ni XSS/fishing uchun ishlatish yo'lini ochadi (keyin alohida domen bilan qo'shiladi).
- Kodni avtomatik baholash (online judge: testlar bilan tekshirish) — keyingi versiyada.
- Kirill yozuvi (UI matnlari bitta faylda yig'iladi, keyin qo'shish oson bo'ladi).
- Mobil ilovaning o'zi, to'lovlar, reklama, kontentni fayldan ommaviy import qilish.

**Anti-maqsadlar (texnik ishlasa ham muvaffaqiyatsizlik hisoblanadi)**
- Volontyor yozgan kontent tekshiruvsiz nashr bo'lishi.
- Volontyor kiritgan HTML orqali XSS.
- Foydalanuvchi kodi (server runner, SQL sandbox, JS oynasi) orqali serverga, bazaga, boshqa
  foydalanuvchilarga yoki sayt sessiyalariga kirish; serverni bepul hisoblash resursi sifatida suiiste'mol qilish.
- Kontentning yo'qolishi (tahrir tarixi saqlanmasligi).
- Sahifalar Google'da indekslanmasligi yoki sekin ochilishi.

## 3. Cheklovlar va qabul qilingan qarorlar

| Qaror | Kim qaror qildi |
|---|---|
| Frontend: Next.js (React, TypeScript, App Router) | Foydalanuvchi (React) + SEO sababli Next.js — kelishildi |
| Backend: Laravel (PHP) API | Foydalanuvchi tanladi (A variant) |
| Ma'lumotlar bazasi: PostgreSQL | Foydalanuvchi |
| Kontent faqat admin panel orqali, admin + volontyorlar | Foydalanuvchi |
| Matn muharriri: TipTap (MIT) | Mening taklifim, CKEditor GPL/tijoriy litsenziyasi sababli |
| Forum yo'q, Telegram havolasi | Foydalanuvchi |
| Sokin ranglar | Foydalanuvchi |
| Domen: qollan.uz (sayt), api.qollan.uz (API) | Domen — foydalanuvchi; subdomen — mening taklifim |
| Hammasi Docker Compose'da, istalgan VPS'ga | Mening taklifim |
| C, C++, C#, Python (va PHP, Node.js) kodini serverda ishga tushirish | Foydalanuvchi |
| SQL mashqlari uchun alohida MySQL | Foydalanuvchi |
| C# uchun Mono o'rniga .NET SDK | Mening taklifim: Mono'ning `mcs` kompilyatori faqat C# 6 gacha to'liq, C# 7 qisman; Mono 2024-yilda WineHQ'ga topshirilgan. .NET — zamonaviy C# |
| Runner: o'zimizning kichik servis + Docker + gVisor (`runsc`) | Mening taklifim (4-bo'lim, runner yondashuvlari) |
| JS oynasi: `sandbox` iframe + CSP + sikl himoyasi | Foydalanuvchi xavfsizlikni talab qildi; tafsilotlar — mening taklifim |

UI tili: qoraqalpoq (lotin): á, ǵ, ı, ń, ó, ú harflari bilan. Shriftlar `latin-ext` subset bilan yuklanadi.

## 4. Yondashuvlar (ko'rib chiqilgan)

1. **Next.js + Laravel API + PostgreSQL** — tanlandi. Laravel avtorizatsiya, rollar (policy),
   validatsiya, migratsiya, fayl saqlashni tayyor beradi; Next.js SEO uchun server render beradi;
   API alohida bo'lgani uchun mobil ilova o'sha API'dan foydalanadi.
2. **Next.js + NestJS (TypeScript) API** — butun loyiha bitta tilda, lekin admin uchun kerakli
   ko'p narsani o'zimiz yig'amiz. Rad etildi: foydalanuvchi A ni tanladi.
3. **Oddiy React SPA (Vite) + API** — eng sodda, lekin sahifalar Google'da yomon indekslanadi.
   Rad etildi: sayt trafikni asosan qidiruvdan oladi.
4. **Markdown fayllar + statik generator** — rad etildi: kontentni volontyorlar admin panel orqali kiritadi.

**Kodni ishga tushirish (runner) yondashuvlari**
1. **O'zimizning runner servisi + Docker + gVisor** — tanlandi. Har bir run uchun yangi
   konteyner gVisor (foydalanuvchi maydonidagi yadro) ostida, tarmoqsiz, limitlar bilan.
   Imtiyozli (privileged) konteyner kerak emas, tillar konfiguratsiya orqali qo'shiladi.
2. **Piston (MIT)** — tayyor, lekin `isolate` uchun API konteyneri privileged rejimda ishlaydi
   (konteyner buzilsa, xost xavf ostida), MySQL qo'llamaydi, loyiha faolligi past.
3. **Judge0** — kuchli, lekin GPL-3, og'ir (bir nechta servis) va bizga kerak bo'lmagan
   online-judge funksiyalari ko'p.
4. **Brauzerda (WebAssembly: Pyodide, sql.js)** — server xavfi yo'q, lekin MySQL dialekti,
   C#/C++ to'liq kompilyatorlari yo'q. Rad etildi: foydalanuvchi haqiqiy MySQL/gcc/C# so'radi.

## 5. Arxitektura

```
repo/
  backend/    Laravel 13, PHP 8.3+, PostgreSQL
  frontend/   Next.js (App Router), TypeScript, Tailwind CSS
  runner/     kod ishga tushirish servisi (Node.js/TypeScript) + til image'lari
  docker/     docker-compose (dev va prod), Caddy/Nginx konfiguratsiyasi
  docs/       dizayn va rejalar
```

```
Brauzer ──► qollan.uz (Next.js) ──server-side fetch──► api.qollan.uz/api/v1 (Laravel) ──► PostgreSQL
   │                                                          ▲
   ├── /admin (React, brauzerda) ──cookie (Sanctum SPA)───────┘ /api/admin
   ├── JS oynasi: <iframe sandbox> (faqat brauzerda, serverga tegmaydi)
   └── "Iske túsiriw" ──► POST /api/v1/run ──► Laravel (limit, Turnstile, navbat)
                                                    │ ichki tarmoq + maxfiy kalit
                                                    ▼
                                    runner servisi (alohida xost tavsiya etiladi)
                                     ├── har run: yangi konteyner, gVisor, tarmoqsiz
                                     └── SQL: alohida MySQL (faqat runner ko'radi)
Mobil ilova (kelajakda) ───────────────────────────────────► /api/v1
Laravel (kontent nashr qilinganda) ──POST /api/revalidate──► Next.js (kesh yangilanadi)
```

### 5.1 Backend (Laravel)
- **Ochiq API** `/api/v1/*`: faqat GET, faqat nashr qilingan kontent, avtorizatsiyasiz,
  IP bo'yicha limit (≈120 so'rov/daqiqa), CORS ochiq, `Cache-Control`/`ETag`.
  Javoblar Laravel API Resource formatida, ro'yxatlar sahifalangan.
- **Admin API** `/api/admin/*`: Laravel Sanctum SPA (cookie + CSRF) avtorizatsiyasi.
  qollan.uz va api.qollan.uz bitta asosiy domenda bo'lgani uchun cookie ishlaydi.
- **OpenAPI hujjati**: `dedoc/scramble` orqali avtomatik, `api.qollan.uz/docs/api` manzilida.
- **HTML tozalash**: kontent saqlanishidan oldin HTMLPurifier (allowlist) orqali tozalanadi:
  ruxsat etilgan teglar — p, h2–h4, ul/ol/li, a, strong/em/code, pre/code (`class="language-*"`),
  blockquote, table, img (faqat o'z serverimizdagi rasmlar), details/summary,
  maxsus bloklar uchun `div[data-type]`.
  `script`, `style`, `on*` atributlar, `javascript:` havolalar olib tashlanadi.
- **Rasmlar**: admin orqali yuklanadi, tur (jpg/png/webp/gif/svg emas) va hajm (≤5 MB) tekshiriladi,
  tasodifiy nom bilan `storage/app/public/media` ga saqlanadi, `media` jadvalida qayd qilinadi.
- **Qidiruv**: PostgreSQL full-text (`simple` konfiguratsiya) + `pg_trgm`. Har bir kontentda
  `search_text` ustuni: kichik harf va qoraqalpoq harflari normallashtirilgan (á→a, ǵ→g, ı→i,
  ń→n, ó→o, ú→u, shuningdek o'/g' yozilishi). Shunda "ozgeriwshi" so'rovi "Ózgeriwshi" ni topadi.
- **Keshni yangilash**: kontent nashr/o'zgartirilganda Laravel Next.js'ning `/api/revalidate`
  manziliga maxfiy kalit bilan tag'larni yuboradi.

### 5.2 Ma'lumotlar modeli (PostgreSQL)

Umumiy "kontent" maydonlari (darslar, ma'lumotnoma yozuvlari, maqolalar, retseptlar,
topshiriqlar, statik sahifalar): `status` (`draft` | `in_review` | `published`),
`review_note`, `author_id`, `reviewed_by`, `published_at`, `search_text`, `created_at`, `updated_at`.

| Jadval | Asosiy maydonlar |
|---|---|
| `users` | name, email, password, role (`admin` / `editor` / `volunteer`), is_active |
| `languages` | slug (html, css, javascript, php, csharp, cpp, python, sql…), name, short_description, category_label (Frontend, Backend…), sample_snippet, sort_order, is_published |
| `courses` | language_id, slug, title, description, level, sort_order, is_published |
| `lessons` | course_id, slug, position, title, summary, body_html + umumiy maydonlar |
| `reference_groups` | language_id, slug, title (masalan "HTML tegleri", "CSS qásiyetleri"), sort_order |
| `reference_entries` | group_id, slug (`a`, `color`, `array-map`…), title (`<a>`), summary ("Silteme"), syntax, body_html, browser_support (JSONB, ixtiyoriy) + umumiy maydonlar |
| `reference_entry_related` | entry_id, related_entry_id ("Baylanıslı tegler") |
| `articles` | slug, title, excerpt, body_html, cover_media_id + umumiy maydonlar |
| `article_language` | article_id, language_id (maqola teglari) |
| `recipes` | language_id, slug, title (savol), body_html (javob) + umumiy |
| `tasks` | language_id, slug, title, difficulty (`ansat`/`orta`/`quramali`), body_html, solution_html + umumiy |
| `pages` | slug, title, body_html + umumiy (Biz haqqımızda, Járdem, Materiallardı paydalanıw…) |
| `media` | path, original_name, mime, size, width, height, uploaded_by |
| `revisions` | polimorf (revisionable_type, revisionable_id), snapshot (JSONB), user_id, created_at — har saqlashda yoziladi |
| `settings` | key, value (telegram_url, sayt tavsifi, bosh sahifa matnlari) |
| `sql_datasets` | slug, title, description, setup_sql (MySQL uchun CREATE TABLE + INSERT), is_active — har bir mavzu uchun jadval(lar), masalan `student` |
| `code_runs` | language, ip_hash, status, duration_ms, created_at — faqat statistika va suiiste'molni kuzatish uchun (kodning o'zi saqlanmaydi) |

Slug'lar: unikal (kurs ichida dars, til ichida yozuv), qoraqalpoq harflari ASCII'ga o'giriladi.

### 5.3 Rollar va tekshiruv jarayoni

| Amal | Volontyor | Muharrir | Admin |
|---|---|---|---|
| Kontent yaratish (qoralama) | ✓ | ✓ | ✓ |
| O'z qoralamasini tahrirlash/o'chirish | ✓ | ✓ | ✓ |
| Tekshiruvga yuborish | ✓ | ✓ | ✓ |
| Istalgan kontentni tahrirlash | — | ✓ | ✓ |
| Nashr qilish / rad etish (izoh bilan) / nashrdan olish | — | ✓ | ✓ |
| Tillar, kurslar, guruhlar tuzilmasini boshqarish | — | ✓ | ✓ |
| Rasm yuklash | ✓ | ✓ | ✓ |
| Foydalanuvchilar, sozlamalar | — | — | ✓ |

Hisoblar (foydalanuvchi qarori 2026-12-02, 11-bo'limga qarang): ochiq ro'yxatdan o'tish bor —
`/register` yoki Google/Yandex orqali kirgan yangi foydalanuvchi darhol faol volontyor bo'ladi;
admin istalgan hisobni bloklaydi. Admin o'zi yaratgan hisoblar avvalgidek vaqtinchalik parol bilan
(birinchi kirishda almashtiriladi).

Holatlar: `draft` → (yuborish) → `in_review` → (tasdiq) → `published`; rad etilsa → `draft` +
`review_note`. Nashr qilingan kontentni faqat muharrir/admin tahrirlaydi (1-versiyada volontyor
nashr qilingan matnga o'zgartirish taklif qila olmaydi). Har saqlash `revisions` ga yoziladi,
admin panelda oldingi versiyani ko'rish va tiklash mumkin.

### 5.4 Ochiq API v1 (asosiy endpoint'lar)

```
GET /api/v1/home                                   bosh sahifa uchun yig'ma ma'lumot
GET /api/v1/settings                               telegram_url va boshqalar
GET /api/v1/languages
GET /api/v1/languages/{lang}                       til + kurslar + ma'lumotnoma guruhlari
GET /api/v1/languages/{lang}/reference             guruhlar va yozuvlar ro'yxati
GET /api/v1/languages/{lang}/reference/{entry}     bitta yozuv (+ oldingi/keyingi, bog'liqlar)
GET /api/v1/courses?language=
GET /api/v1/courses/{course}                       kurs + darslar ro'yxati
GET /api/v1/courses/{course}/lessons/{lesson}      dars (+ oldingi/keyingi)
GET /api/v1/articles?language=&page=
GET /api/v1/articles/{slug}
GET /api/v1/recipes?language=  ·  GET /api/v1/recipes/{slug}
GET /api/v1/tasks?language=&difficulty=  ·  GET /api/v1/tasks/{slug}
GET /api/v1/pages/{slug}
GET /api/v1/search?q=&type=
GET  /api/v1/run/languages                         ishga tushirish mumkin bo'lgan tillar va versiyalar
POST /api/v1/run          {language, code, stdin, turnstile_token}
POST /api/v1/sql/run      {dataset, sql, sandbox_token?, turnstile_token} → natija + sandbox_token
POST /api/v1/sql/reset    {sandbox_token}                       nusxani asl holiga qaytarish
GET  /api/v1/sql/datasets/{slug}                   jadvallar tuzilmasi (o'quvchiga ko'rsatish uchun)
```

`/run` va `/sql/run` — yagona yozish endpoint'lari: IP bo'yicha qattiq limit, Turnstile tekshiruvi
(prod'da yoqilgan, mobil ilova uchun keyin alohida kalit), javob sinxron (navbatda kutib, natijani qaytaradi).

Admin API (`/api/admin`): login/logout/me, har bir kontent turi uchun CRUD, `submit`,
`approve`, `reject`, `unpublish` amallari, `media` yuklash, `revisions` ko'rish/tiklash,
`users` va `settings` (faqat admin), dashboard (tekshiruvdagi kontent soni).

### 5.5 Frontend (Next.js)

**Ochiq sahifalar** (manzillar inglizcha, matnlar qoraqalpoqcha — foydalanuvchi qarori 2026-12-01):

```
/                                         Bas bet
/languages/[lang]                         til sahifasi
/tutorials  ·  /tutorials/[course]  ·  /tutorials/[course]/[lesson]
/reference  ·  /reference/[lang]  ·  /reference/[lang]/[entry]
/articles  ·  /articles/[slug]
/recipes  ·  /recipes/[slug]
/practice  ·  /practice/[slug]
/search?q=
/authors/[slug]                           muallif sahifasi (admin panel bosqichi)
/login  ·  /register  ·  /admin/*         (admin panel bosqichi)
/editor                                   kod redaktori (runner bosqichi)
/[page]                                   statik sahifalar (about, help, terms)
/sitemap.xml  ·  /robots.txt  ·  /api/revalidate  ·  /sandbox
```

Eski qoraqalpoqcha manzillar (`/sabaqliqlar`, `/aniqlamaliqlar`, …) yangilariga 308 bilan yo'naltiriladi.

- Kontent HTML'i `html-react-parser` bilan React'ga aylantiriladi: kod bloklari serverda
  **Shiki** bilan ranglanadi (brauzerga JS yuborilmaydi); `data-runnable` belgili HTML/CSS/JS
  bloklari yoniga "Ózińiz sınap kóriń" tugmasi qo'yiladi → modal: CodeMirror muharriri +
  `<iframe sandbox="allow-scripts" srcdoc>` natija (5.8). `div[data-type="output"]` — "Nátiyje" bloki.
- `data-runnable` belgili C/C++/C#/Python/PHP/Node.js bloklari: "Iske túsiriw" → modal:
  CodeMirror (kodni o'zgartirish mumkin) + stdin maydoni + natija paneli → `POST /api/v1/run`.
- `language-sql` + `data-dataset="student"` bloklari: "Sorawdı orınlaw" → jadval tuzilmasi
  ko'rinadi, natija jadval ko'rinishida → `POST /api/v1/sql/run`.
- Alohida "Kod redaktorı" sahifasi `/redaktor` (til tanlash, bo'sh muharrir, xuddi shu runner).
- Barcha UI matnlari bitta faylda (`frontend/src/lib/i18n/kaa.ts`) — qoraqalpoq tilini biluvchi
  odam tekshirishi va keyin Kirill qo'shilishi oson bo'ladi.

**Admin panel** `/admin/*` (brauzerda render, SEO kerak emas):
login, dashboard ("Tekshiruvdagi"), har bir kontent turi ro'yxati (filtr: holat, til, muallif)
va tahrirlash sahifasi, tekshiruv navbati, versiyalar tarixi, media kutubxonasi,
foydalanuvchilar, sozlamalar. Ma'lumot olish: TanStack Query.

**TipTap muharriri**: sarlavhalar, ro'yxatlar, havola, qalin/kursiv/inline code, jadval, rasm
(media kutubxonasidan), kod bloki (til tanlash + "ishga tushiriladigan" belgisi + SQL uchun
dataset tanlash + JS uchun "tarmoqqa ruxsat" belgisi),
"Nátiyje" bloki, "Eskertpe"/"Keńes" bloklari, "Tapsırma" bloki (yechimi `<details>` ichida
yashirin). Natija HTML ko'rinishida backend'ga yuboriladi.

Bosh sahifadagi "Kóp izlenetuǵın" havolalari va Telegram manzili `settings` dan olinadi.

### 5.6 Server kodni ishga tushirish (runner)

**Tillar (1-versiya)** — har biri alohida Docker image, konfiguratsiya fayli orqali:

| Til | Image ichidagi vosita | Kompilyatsiya / ishga tushirish |
|---|---|---|
| C | gcc | `gcc -O2 -std=c17 main.c -o main -lm` → `./main` |
| C++ | g++ | `g++ -O2 -std=c++20 main.cpp -o main` → `./main` |
| C# | .NET SDK (LTS) | Roslyn `csc` bilan bitta faylni kompilyatsiya → `dotnet main.dll` |
| Python | python3 | `python3 -B main.py` |
| PHP | php-cli | `php main.php` |
| JavaScript | Node.js (LTS) | `node main.js` |

**Bitta run qanday ishlaydi**
1. Laravel so'rovni tekshiradi (til ro'yxatda bormi, kod ≤ 64 KB, stdin ≤ 16 KB, limit, Turnstile)
   va runner'ga ichki tarmoq orqali maxfiy kalit (HMAC) bilan yuboradi.
2. Runner navbatga qo'yadi (bir vaqtda ko'pi bilan N ta run, navbat to'lsa — "band" javobi).
3. Har run uchun **yangi konteyner**: `--runtime=runsc` (gVisor), `--network=none`,
   `--read-only` root, `/tmp` va ish papkasi `tmpfs` (≤ 64 MB, `noexec` emas faqat ish papkasida),
   `--memory=256m` (swap yo'q), `--cpus=0.5`, `--pids-limit=64`, `--cap-drop=ALL`,
   `--security-opt=no-new-privileges`, `--user=65534` (nobody), `ulimit` (fayl hajmi, ochiq fayllar).
4. Vaqt limiti: kompilyatsiya ≤ 10 s, ishga tushirish ≤ 5 s (wall), oshsa — konteyner o'ldiriladi.
5. stdout/stderr har biri ≤ 64 KB gacha kesiladi; javob: stdout, stderr, exit code, vaqt,
   "vaqt tugadi" / "xotira yetmadi" belgilari.
6. Konteyner va uning fayllari darhol o'chiriladi. Kod saqlanmaydi (faqat `code_runs` statistikasi).

**Izolyatsiya darajalari**: gVisor (xost yadrosiga to'g'ridan-to'g'ri syscall yo'q) → tarmoqsiz
konteyner → resurs limitlari → runner servisining o'zi foydalanuvchi kodini bajarmaydi, faqat
konteyner ochadi → runner xosti alohida VPS bo'lishi tavsiya etiladi (unda saytning bazasi va
maxfiy kalitlari yo'q). Runner faqat ichki tarmoqdan yoki IP allowlist + HMAC orqali qabul qiladi.
Dev muhitida gVisor bo'lmasa `runc` bilan ishlaydi va ogohlantirish chiqaradi.

### 5.7 SQL sandbox (MySQL)
- Alohida MySQL 8.4 konteyneri, faqat runner ko'radi; internetga va PostgreSQL'ga ulanmaydi.
- Har bir mavzuning o'z jadvali bor (masalan `student`): uning asl tavsifi (`setup_sql`)
  **PostgreSQL**'dagi `sql_datasets` jadvalida saqlanadi. MySQL'da hech qanday doimiy ma'lumot yo'q.
- **O'quvchi sessiyasi**: birinchi so'rovda admin ulanishi `s_<tasodifiy>` bazasini va
  `u_<tasodifiy>` foydalanuvchisini yaratadi (faqat shu bazaga: SELECT, INSERT, UPDATE, DELETE,
  CREATE, DROP, ALTER, INDEX, CREATE VIEW, SHOW VIEW, CREATE TEMPORARY TABLES) va dataset'ni
  yuklaydi; brauzerga tasodifiy `sandbox_token` qaytadi. Keyingi so'rovlar (shu token bilan)
  o'sha nusxada ishlaydi — o'quvchi `student` ustida xohlagan amalni bajaradi, lekin faqat
  o'z nusxasini o'zgartiradi. "Qayta tiklaw" — nusxani asl holiga qaytaradi.
  15 daqiqa harakatsizlikdan keyin baza va foydalanuvchi avtomatik o'chiriladi.
  Bir IP uchun bir vaqtda ko'pi bilan 3 ta sessiya.
- Taqiqlangan imtiyozlar: FILE, PROCESS, SUPER, CREATE USER, CREATE ROUTINE, EVENT, TRIGGER.
  Server sozlamalari: `local_infile=0`, `secure_file_priv=NULL` (fayl o'qish/yozish o'chiq).
- Limitlar: `max_execution_time=3000`, umumiy wall vaqt 5 s (oshsa `KILL`), har bir natija
  ≤ 500 qator, `cte_max_recursion_depth=1000`, foydalanuvchiga `MAX_USER_CONNECTIONS 1`,
  MySQL konteyneriga xotira/CPU limiti, eskirgan `s_*` bazalarni tozalovchi fon vazifasi.
- Natija: har bir so'rov uchun ustunlar + qatorlar yoki "N qator o'zgardi" yoki xato matni.

### 5.8 JS oynasi ("Ózińiz sınap kóriń") xavfsizligi
- Kod faqat `<iframe sandbox="allow-scripts" srcdoc>` ichida ishlaydi. `allow-same-origin`
  **berilmaydi** → iframe "opaque" origin'da: qollan.uz cookie'lari, localStorage, admin sessiyasi,
  asosiy sahifa DOM'iga kirish yo'q. `allow-top-navigation`, `allow-popups`, `allow-forms`,
  `allow-modals`, `allow-downloads` berilmaydi (sahifani boshqa saytga yo'naltirish, oyna ochish,
  fishing imkoni yo'q). `alert/confirm/prompt` va `console` o'zimizning konsol paneliga yo'naltiriladi.
- iframe ichida CSP: `default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline';
  img-src data: blob:; connect-src 'none'` — tashqariga so'rov yo'q. `fetch()` darslari uchun
  muharrir blokni `data-network="true"` deb belgilasa, faqat `connect-src https:` ochiladi.
- iframe'dan kelgan `postMessage` faqat `event.source === iframe.contentWindow` bo'lsa qabul
  qilinadi, sxema tekshiriladi, konsol chiqishi faqat matn sifatida (`textContent`) ko'rsatiladi.
- Cheksiz sikl himoyasi: kod ishga tushishdan oldin `for/while/do` sikllariga vaqt tekshiruvi
  qo'shiladi (acorn parser bilan); 3 s dan oshsa to'xtatiladi; "Toqtatıw" tugmasi iframe'ni butunlay qayta yaratadi.
- Foydalanuvchi kodi havola orqali ulashilmaydi (1-versiya) → saqlangan/yansitilgan XSS yo'li yo'q.
- Asosiy saytda xavfsizlik sarlavhalari: CSP (nonce bilan `script-src`, `object-src 'none'`,
  `base-uri 'self'`, `frame-ancestors 'none'`), `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (kamera, mikrofon,
  geolokatsiya o'chiq), HSTS.

## 6. Deploy va xavfsizlik
- Docker Compose: `postgres`, `redis` (navbat, kesh, limitlar), `backend` (php-fpm + nginx),
  `frontend` (Next.js standalone), `caddy` (avtomatik HTTPS, qollan.uz → frontend,
  api.qollan.uz → backend). Runner uchun alohida compose: `runner` + `mysql-sandbox` + til image'lari;
  runner xostida Docker + gVisor (`runsc`) o'rnatilgan bo'lishi kerak.
- Bitta VPS'da ham ishlaydi (runner gVisor bilan), lekin prod uchun runner'ni ikkinchi kichik VPS'ga
  qo'yish tavsiya etiladi.
- Kundalik `pg_dump` zaxira nusxasi alohida volume'ga; tiklash yo'riqnomasi README'da.
- Cloudflare: DNS uchun ishlatiladi. Proksi (DDoS himoyasi) server chet elda bo'lsa yoqiladi;
  server O'zbekistonda (TAS-IX) bo'lsa, faqat hujum paytida yoqiladi. Hosting joyi deploy paytida hal qilinadi.
- Admin login: parol hash (bcrypt), login urinishlariga limit, sessiya cookie `HttpOnly`+`Secure`.
- GitHub Actions: backend testlari (Pest, PostgreSQL servisi bilan), frontend lint + typecheck +
  vitest + build.

## 7. Vizual dizayn
Kanvasdagi tuzilma saqlanadi (header, kartalar, 3 ustunli ma'lumotnoma/dars sahifalari).
O'zgarishlar: yorqin moviy (#5EEAD4), sariq va qizil belgilar olib tashlanadi; bitta xira firuza
aksent (#0B6E69) va neytral kulrang/to'q ko'k ranglar qoladi; qiyinlik darajalari rang bilan emas,
matn va to'q-ochlik bilan farqlanadi. Shriftlar: Inter (matn), JetBrains Mono (kod), `latin-ext`.

## 8. Boshlang'ich ma'lumotlar (seed)
8 ta til (HTML, CSS, JavaScript, PHP, C#, C++, Python, SQL), bitta namuna kurs (C++, dizayndagi
4-dars), bitta namuna ma'lumotnoma yozuvi (HTML `<a>`), bitta namuna maqola, statik sahifalar
qoralamasi, `.env` dagi ma'lumotlar bilan birinchi admin foydalanuvchi.

## 9. Testlar
- Backend: Pest feature testlari — har bir ochiq endpoint (faqat nashr qilingan kontent qaytadi),
  rollar va policy'lar, holat o'tishlari, HTML tozalash (XSS urinishlari), qidiruv normallashtirish,
  `/run` limitlari va validatsiyasi (runner soxta HTTP bilan).
- Runner: Vitest + haqiqiy Docker bilan integratsion testlar — har bir til "salom dunyo",
  cheksiz sikl (vaqt tugashi), fork-bomba (pids limiti), katta xotira, tarmoqqa ulanish urinishi,
  fayl tizimiga yozish urinishi, katta chiqish (kesilishi); SQL: `INTO OUTFILE`, `LOAD DATA`,
  boshqa bazaga kirish, `SLEEP()` — hammasi rad etilishi/to'xtatilishi kerak.
- Frontend: Vitest — slug/normallashtirish, kontent parser'i, sikl himoyasi transformatsiyasi;
  build va typecheck CI'da.

## 10. Quruvchiga qoldirilgan qarorlar
Paketlarning aniq versiyalari, Docker image tafsilotlari, limit raqamlari, admin panel UI
komponentlarining ichki tuzilishi, Tailwind konfiguratsiyasi tafsilotlari.

## 11. Admin panel bosqichi qarorlari (2026-12-02)

Foydalanuvchi qarorlari: login sahifasi hamma ko'radigan joyda; Google va Yandex orqali kirish;
ro'yxatdan o'tgan yoki birinchi marta OAuth bilan kirgan odam darhol faol volontyor bo'ladi (C varianti),
spam bo'lsa admin bloklaydi; kontentga muallif biriktiriladi va u kontent sahifasida hamda bosh sahifada
ko'rinadi; manzillar inglizcha; dizayn keyin tuzatiladi (avval ishlaydigan panel).

- **Kirish:** `/login` (email+parol, "Google arqalı kiriw", "Yandex arqalı kiriw"), `/register`
  (ism, email, parol). Header'da "Kiriw" havolasi. OAuth tugmalari faqat backend `.env` da shu provayder
  kalitlari bo'lsa ko'rinadi (`GET /api/admin/auth/config`).
- **OAuth** (Laravel Socialite + SocialiteProviders/Yandex): `api.qollan.uz/auth/{google|yandex}/redirect`
  va `/callback` (`web` middleware — sessiya doim ochiq). Bog'lash tartibi: avval `social_accounts`
  (provider + provider id), keyin provayder tasdiqlagan email bo'yicha mavjud hisob, aks holda yangi
  volontyor (parolsiz). Bloklangan hisob → `/login?error=banned`. Muvaffaqiyat → `FRONTEND_URL/admin`.
- **Botlardan himoya:** ro'yxatdan o'tishda Cloudflare Turnstile (kalit berilgan bo'lsa), IP bo'yicha
  soatiga 5 ta ro'yxatdan o'tish; admin sozlamalarda ro'yxatdan o'tishni yopishi mumkin
  (`registration_open`, standart — ochiq; OAuth orqali yangi hisob ham shunga bo'ysunadi).
- **Volontyor kunlik limitlari** (oxirgi 24 soat): 20 ta rasm yuklash, 50 ta yangi kontent → 429.
- **Bloklash:** `users.is_active=false` (mavjud), admin panelda bitta tugma; foydalanuvchilar ro'yxati
  sahifalangan, qidiruv va filtr bilan.
- **Mualliflar:** `authors` (user_id — ixtiyoriy, slug, name, bio, avatar: OAuth rasmi yoki media,
  links: website/github/telegram) va `authorables` (polimorf ko'p-ko'p, tartib bilan). Har bir
  foydalanuvchiga avtomatik muallif profili; sayt xodimi bo'lmagan muallifni muharrir qo'shadi.
  Darslar, ma'lumotnoma yozuvlari, maqolalar, retseptlar va topshiriqlarga (statik sahifalardan
  tashqari) bir nechta muallif; yaratishda standart — yaratuvchining o'zi. Ochiq API: kontent
  javoblarida `authors`, `GET /api/v1/authors`, `GET /api/v1/authors/{slug}`, bosh sahifada
  `authors` bloki. Hech bo'lmasa bitta nashr qilingan kontenti bo'lmagan muallif ochiq saytda
  ko'rinmaydi (spam hisoblar ochiq sahifa olmaydi).
- **Admin UI:** Next.js `/admin/*` brauzerda render, TanStack Query, TipTap v3. Brauzer `api.qollan.uz`
  ga to'g'ridan-to'g'ri (Sanctum SPA cookie, mavjud AdminCors) murojaat qiladi; CSP `connect-src`
  ga ochiq API manzili (`PUBLIC_API_URL`) va Turnstile qo'shiladi. Ochiq sahifalar `(site)` route
  guruhiga ko'chadi (manzillar o'zgarmaydi), admin o'z layout'iga ega.

**Nomlash (foydalanuvchi qarori 2026-12-02):** sayt nomi **QollanUZ**; asosiy menyu — Sabaqlıqlar, Qollanbalar
(avvalgi "Anıqlamalıqlar"), Maqalalar, Tapsırmalar; "Veb" emas "Web"; bosh sahifa sarlavhasi
"Programmalastırıwdı qaraqalpaq tilinde úyreniń"; "Sorawıńız bar ma?" bloki yo'q — Telegram toparı pastki o'ng
burchakdagi doimiy tugma. Retseptler menyudan va bosh sahifadan olindi (sahifalar ishlaydi; taqdiri foydalanuvchi qaroriga qoldi).
