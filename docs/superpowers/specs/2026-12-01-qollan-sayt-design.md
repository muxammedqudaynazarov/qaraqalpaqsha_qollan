# qollan.uz — loyiha dizayni

Sana: 2026-12-01 · Holat: tasdiqlash kutilmoqda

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

**Maqsad emas (1-versiyada yo'q)**
- Forum (o'rniga Telegram havolasi).
- O'quvchilar uchun ro'yxatdan o'tish, progress saqlash, izohlar. Login faqat xodimlar uchun.
- PHP/C#/C++/Python kodini serverda ishga tushirish (muallif yozgan "Nátiyje" ko'rsatiladi).
- Kirill yozuvi (UI matnlari bitta faylda yig'iladi, keyin qo'shish oson bo'ladi).
- Mobil ilovaning o'zi, to'lovlar, reklama, kontentni fayldan ommaviy import qilish.

**Anti-maqsadlar (texnik ishlasa ham muvaffaqiyatsizlik hisoblanadi)**
- Volontyor yozgan kontent tekshiruvsiz nashr bo'lishi.
- Volontyor kiritgan HTML orqali XSS.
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

## 5. Arxitektura

```
repo/
  backend/    Laravel 12, PHP 8.3+, PostgreSQL
  frontend/   Next.js (App Router), TypeScript, Tailwind CSS
  docker/     docker-compose (dev va prod), Caddy/Nginx konfiguratsiyasi
  docs/       dizayn va rejalar
```

```
Brauzer ──► qollan.uz (Next.js) ──server-side fetch──► api.qollan.uz/api/v1 (Laravel) ──► PostgreSQL
   │                                                          ▲
   └── /admin (React, brauzerda) ──cookie (Sanctum SPA)───────┘ /api/admin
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

Hisoblar: ochiq ro'yxatdan o'tish yo'q — volontyor va muharrir hisoblarini admin yaratadi
(vaqtinchalik parol, birinchi kirishda almashtiriladi).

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
```

Admin API (`/api/admin`): login/logout/me, har bir kontent turi uchun CRUD, `submit`,
`approve`, `reject`, `unpublish` amallari, `media` yuklash, `revisions` ko'rish/tiklash,
`users` va `settings` (faqat admin), dashboard (tekshiruvdagi kontent soni).

### 5.5 Frontend (Next.js)

**Ochiq sahifalar** (server komponentlari, `fetch` + `revalidate` + tag'lar):

```
/                                         Bas bet
/tiller/[lang]                            til sahifasi (kurslar, ma'lumotnoma, maqolalar)
/sabaqliqlar  ·  /sabaqliqlar/[course]  ·  /sabaqliqlar/[course]/[lesson]
/aniqlamaliqlar  ·  /aniqlamaliqlar/[lang]  ·  /aniqlamaliqlar/[lang]/[entry]
/maqalalar  ·  /maqalalar/[slug]
/retseptler  ·  /retseptler/[slug]
/amaliyat  ·  /amaliyat/[slug]
/izlew?q=
/[page]                                   statik sahifalar (haqqinda, jardem…)
/sitemap.xml  ·  /robots.txt  ·  /api/revalidate
```

- Kontent HTML'i `html-react-parser` bilan React'ga aylantiriladi: kod bloklari serverda
  **Shiki** bilan ranglanadi (brauzerga JS yuborilmaydi); `data-runnable` belgili HTML/CSS/JS
  bloklari yoniga "Ózińiz sınap kóriń" tugmasi qo'yiladi → modal: CodeMirror muharriri +
  `<iframe sandbox="allow-scripts" srcdoc>` natija. `div[data-type="output"]` — "Nátiyje" bloki.
- Barcha UI matnlari bitta faylda (`frontend/src/lib/i18n/kaa.ts`) — qoraqalpoq tilini biluvchi
  odam tekshirishi va keyin Kirill qo'shilishi oson bo'ladi.

**Admin panel** `/admin/*` (brauzerda render, SEO kerak emas):
login, dashboard ("Tekshiruvdagi"), har bir kontent turi ro'yxati (filtr: holat, til, muallif)
va tahrirlash sahifasi, tekshiruv navbati, versiyalar tarixi, media kutubxonasi,
foydalanuvchilar, sozlamalar. Ma'lumot olish: TanStack Query.

**TipTap muharriri**: sarlavhalar, ro'yxatlar, havola, qalin/kursiv/inline code, jadval, rasm
(media kutubxonasidan), kod bloki (til tanlash + "ishga tushiriladigan" belgisi),
"Nátiyje" bloki, "Eskertpe"/"Keńes" bloklari, "Tapsırma" bloki (yechimi `<details>` ichida
yashirin). Natija HTML ko'rinishida backend'ga yuboriladi.

Bosh sahifadagi "Kóp izlenetuǵın" havolalari va Telegram manzili `settings` dan olinadi.

## 6. Deploy va xavfsizlik
- Docker Compose: `postgres`, `backend` (php-fpm + nginx), `frontend` (Next.js standalone),
  `caddy` (avtomatik HTTPS, qollan.uz → frontend, api.qollan.uz → backend).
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
  rollar va policy'lar, holat o'tishlari, HTML tozalash (XSS urinishlari), qidiruv normallashtirish.
- Frontend: Vitest — slug/normallashtirish va kontent parser'i; build va typecheck CI'da.

## 10. Quruvchiga qoldirilgan qarorlar
Paketlarning aniq versiyalari, Docker image tafsilotlari, limit raqamlari, admin panel UI
komponentlarining ichki tuzilishi, Tailwind konfiguratsiyasi tafsilotlari.
