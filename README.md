# QollanUZ — qollan.uz

Qoraqalpoq tilidagi dasturlash darsliklari va ma'lumotnomalari sayti.

| Papka | Nima |
|---|---|
| `backend/` | Laravel 13 API (PostgreSQL): ochiq API `/api/v1`, admin API `/api/admin` |
| `frontend/` | Next.js 16: ochiq sayt, `/login`, `/register`, `/admin` paneli |
| `docs/superpowers/specs/` | Loyiha dizayni (spec) |
| `docs/superpowers/plans/` | Bosqichlar rejalari |

## Serverga o'rnatish

To'liq qo'llanma: [docs/ORNATISH.md](docs/ORNATISH.md). Qisqacha:

```bash
bash scripts/check-requirements.sh      # kerakli dasturlarni tekshirish
sudo SITE_URL=https://qollan.uz API_PUBLIC_URL=https://api.qollan.uz \
     ADMIN_EMAIL=admin@qollan.uz ADMIN_PASSWORD='...' bash scripts/setup.sh prod
```

## Lokal ishga tushirish (qo'lda)

Talablar: PHP 8.3+, Composer, PostgreSQL 16, Node.js 22.

```bash
# 1. Backend
cd backend
cp .env.example .env          # DB_* ni to'ldiring; ADMIN_EMAIL va ADMIN_PASSWORD — birinchi admin
composer install
php artisan key:generate
php artisan migrate --seed    # 8 til, C++ kursi, HTML <a>, namuna maqola, student SQL jadvali
php artisan serve             # http://localhost:8000  (API hujjati: /docs/api)

# 2. Frontend (yangi terminalda)
cd frontend
npm install
API_URL=http://localhost:8000 PUBLIC_API_URL=http://localhost:8000 npm run dev   # http://localhost:3000, admin: /login
```

## Testlar

```bash
cd backend && vendor/bin/pest      # PostgreSQL'da `qollan_test` bazasi kerak
cd frontend && npm test && npm run lint && npx tsc --noEmit
```

## Muhit o'zgaruvchilari (prod)

- **backend/.env:** `APP_URL`, `FRONTEND_URL=https://qollan.uz`, `SESSION_DOMAIN=.qollan.uz`,
  `SESSION_SECURE_COOKIE=true`, `SANCTUM_STATEFUL_DOMAINS=qollan.uz`, `TRUSTED_PROXIES`,
  `FRONTEND_REVALIDATE_URL=https://qollan.uz/api/revalidate`, `FRONTEND_REVALIDATE_SECRET`.
- **backend/.env (ixtiyoriy):** `GOOGLE_CLIENT_ID/SECRET`, `YANDEX_CLIENT_ID/SECRET`, `TURNSTILE_SITE_KEY/SECRET_KEY`
  (qanday olish — [ORNATISH.md, 11-bo'lim](docs/ORNATISH.md)), `DAILY_MEDIA_LIMIT`, `DAILY_CONTENT_LIMIT`.
- **frontend:** `API_URL` (ichki manzil), `PUBLIC_API_URL=https://api.qollan.uz` (brauzer — admin panel),
  `SITE_URL=https://qollan.uz`, `REVALIDATE_SECRET` (backend'dagi `FRONTEND_REVALIDATE_SECRET` bilan bir xil).
